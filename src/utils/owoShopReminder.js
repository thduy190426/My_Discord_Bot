import path from "path";
import { EmbedBuilder } from "discord.js";
import { safeReadJSON, safeWriteJSON } from "./atomicFile.js";

const dbPath = path.join(process.cwd(), "data", "owoShopReminder.json");
const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000; // UTC+7 (no DST)
const DAY_MS = 24 * 60 * 60 * 1000;

export const DEFAULT_RESET_HOUR = 15; // 15:00 UTC+7 = 08:00 UTC = 00:00 PST
export const DEFAULT_RESET_MINUTE = 0;

let memoryDB = null;
const activeTimers = new Map(); // guildId -> Timeout

function loadDB() {
  if (!memoryDB) {
    memoryDB = safeReadJSON(dbPath, {});
  }
  return memoryDB;
}

export function parseHourMinute(input) {
  if (typeof input !== "string") return null;
  const match = input.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return null;
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return { hour, minute };
}

export function formatHourMinute(hour, minute) {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/**
 * Compute the next UTC epoch timestamp (ms) when wall-clock time in UTC+7
 * equals hour:minute (strictly greater than nowMs).
 */
export function getNextShopResetTimestamp(hour = DEFAULT_RESET_HOUR, minute = DEFAULT_RESET_MINUTE, nowMs = Date.now()) {
  const vnNow = new Date(nowMs + VIETNAM_OFFSET_MS);
  const year = vnNow.getUTCFullYear();
  const month = vnNow.getUTCMonth();
  const day = vnNow.getUTCDate();

  let targetUtcMs = Date.UTC(year, month, day, hour, minute, 0, 0) - VIETNAM_OFFSET_MS;
  if (targetUtcMs <= nowMs) {
    targetUtcMs += DAY_MS;
  }
  return targetUtcMs;
}

export function getShopReminder(guildId) {
  const db = loadDB();
  return db[guildId] || null;
}

function clearShopTimer(guildId) {
  if (activeTimers.has(guildId)) {
    clearTimeout(activeTimers.get(guildId));
    activeTimers.delete(guildId);
  }
}

async function sendShopResetNotification(client, guildId, config) {
  const timeStr = formatHourMinute(config.hour, config.minute);
  const embed = new EmbedBuilder()
    .setColor("#E67E22")
    .setTitle("⚔️ Shop vũ khí OwO đã Reset!")
    .setDescription(
      `Đã đến **${timeStr} (UTC+7)** — shop vũ khí của bot **OwO** vừa làm mới!\n\n` +
      "Vào kiểm tra ngay bằng lệnh:\n" +
      "> `owo shop` hoặc `owo crate` / `owo weapon`"
    )
    .setFooter({ text: "OwO Shop Reset Reminder • Lặp lại mỗi ngày" })
    .setTimestamp();

  const mentions = [];
  if (config.roleId) mentions.push(`<@&${config.roleId}>`);
  if (config.userId) mentions.push(`<@${config.userId}>`);
  const content = mentions.length > 0 ? mentions.join(" ") : undefined;

  if (config.useDM && config.userId) {
    try {
      const user = await client.users.fetch(config.userId);
      await user.send({ content, embeds: [embed] });
      return;
    } catch (err) {
      console.warn(`[OwOShopReminder] Không thể gửi DM cho ${config.userId}, thử gửi về kênh:`, err.message);
    }
  }

  if (config.channelId) {
    try {
      const channel = client.channels.cache.get(config.channelId) || await client.channels.fetch(config.channelId).catch(() => null);
      if (channel && channel.isTextBased()) {
        await channel.send({ content, embeds: [embed] });
      }
    } catch (err) {
      console.warn(`[OwOShopReminder] Không thể gửi thông báo tới kênh ${config.channelId}:`, err.message);
    }
  }
}

export function scheduleShopReminder(client, guildId, config) {
  clearShopTimer(guildId);
  if (!client || !config || !config.enabled) return null;

  const nextAt = getNextShopResetTimestamp(config.hour, config.minute);
  const delay = Math.max(1000, nextAt - Date.now());

  const timer = setTimeout(async () => {
    activeTimers.delete(guildId);
    const latest = getShopReminder(guildId);
    if (!latest || !latest.enabled) return;

    try {
      await sendShopResetNotification(client, guildId, latest);
    } catch (err) {
      console.error(`[OwOShopReminder] Lỗi khi gửi nhắc reset shop cho guild ${guildId}:`, err);
    } finally {
      // Automatically reschedule for the next day
      const refreshed = getShopReminder(guildId);
      if (refreshed && refreshed.enabled) {
        scheduleShopReminder(client, guildId, refreshed);
      }
    }
  }, delay);

  activeTimers.set(guildId, timer);
  return nextAt;
}

export async function setShopReminder(client, guildId, { channelId, userId = null, roleId = null, hour = DEFAULT_RESET_HOUR, minute = DEFAULT_RESET_MINUTE, useDM = false }) {
  const db = loadDB();
  const config = {
    enabled: true,
    channelId,
    userId,
    roleId,
    hour,
    minute,
    useDM: Boolean(useDM),
    updatedAt: Date.now(),
  };

  db[guildId] = config;
  await safeWriteJSON(dbPath, db);

  const nextAt = client
    ? scheduleShopReminder(client, guildId, config)
    : getNextShopResetTimestamp(hour, minute);

  return { config, nextAt };
}

export async function disableShopReminder(guildId) {
  const db = loadDB();
  clearShopTimer(guildId);
  if (!db[guildId]) return false;
  delete db[guildId];
  await safeWriteJSON(dbPath, db);
  return true;
}

export function restoreShopReminders(client) {
  const db = loadDB();
  let restored = 0;
  for (const [guildId, config] of Object.entries(db)) {
    if (config && config.enabled) {
      const nextAt = scheduleShopReminder(client, guildId, config);
      restored += 1;
      console.log(
        `[OwOShopReminder] Đã khôi phục lịch nhắc reset shop lúc ${formatHourMinute(config.hour, config.minute)} UTC+7 cho guild ${guildId} (lần tới: ${new Date(nextAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })})`
      );
    }
  }
  return restored;
}
