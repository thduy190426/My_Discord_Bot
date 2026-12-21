import path from "path";
import { safeReadJSON, safeWriteJSON } from "./atomicFile.js";
import { OWO_COOLDOWNS } from "./owoData.js";

const settingsPath = path.join(process.cwd(), "data", "owoSettings.json");
const guildSettingsPath = path.join(process.cwd(), "data", "owoGuildSettings.json");
const checklistPath = path.join(process.cwd(), "data", "owoChecklist.json");
const remindersPath = path.join(process.cwd(), "data", "owoReminders.json");

let memorySettings = null;
let memoryGuildSettings = null;
let memoryChecklist = null;
let memoryOwoTimers = null;

function loadOwoGuildSettings() {
  if (!memoryGuildSettings) {
    memoryGuildSettings = safeReadJSON(guildSettingsPath, {});
  }
  return memoryGuildSettings;
}

export function getOwoRemindChannel(guildId) {
  if (!guildId) return null;
  const db = loadOwoGuildSettings();
  return db[guildId]?.channelId || null;
}

export async function setOwoRemindChannel(guildId, channelId) {
  const db = loadOwoGuildSettings();
  if (!channelId) {
    delete db[guildId];
  } else {
    db[guildId] = {
      channelId,
      updatedAt: Date.now()
    };
  }
  await safeWriteJSON(guildSettingsPath, db);
  return db[guildId]?.channelId || null;
}

const activeTimers = new Map(); // key: `${userId}:${type}` -> { timeoutId, expiresAt, type, userId, channelId }

function loadOwoTimers() {
  if (!memoryOwoTimers) {
    memoryOwoTimers = safeReadJSON(remindersPath, {});
  }
  return memoryOwoTimers;
}

function saveOwoTimers() {
  if (!memoryOwoTimers) return;
  safeWriteJSON(remindersPath, memoryOwoTimers).catch(err => {
    console.warn("[OwOReminder] Không thể lưu timers:", err.message);
  });
}

export function loadOwoSettings() {
  if (!memorySettings) {
    memorySettings = safeReadJSON(settingsPath, {});
  }
  return memorySettings;
}

export function getUserOwoSettings(userId) {
  const settings = loadOwoSettings();
  return settings[userId] || { autoRemind: true, dm: false };
}

export async function setUserOwoSettings(userId, newSettings) {
  const settings = loadOwoSettings();
  settings[userId] = {
    ...getUserOwoSettings(userId),
    ...newSettings,
    updatedAt: Date.now()
  };
  await safeWriteJSON(settingsPath, settings);
  return settings[userId];
}

function scheduleOwoTimer(client, { userId, channelId, type, expiresAt }) {
  const cooldownInfo = OWO_COOLDOWNS[type];
  if (!cooldownInfo) return;

  const timerKey = `${userId}:${type}`;
  if (activeTimers.has(timerKey)) {
    clearTimeout(activeTimers.get(timerKey).timeoutId);
    activeTimers.delete(timerKey);
  }

  const delay = Math.max(0, expiresAt - Date.now());
  const timeoutId = setTimeout(async () => {
    activeTimers.delete(timerKey);
    const persisted = loadOwoTimers();
    if (persisted[timerKey]) {
      delete persisted[timerKey];
      saveOwoTimers();
    }

    try {
      const channel = client?.channels?.cache?.get(channelId) || await client?.channels?.fetch(channelId).catch(() => null);
      if (channel && channel.isTextBased()) {
        await channel.send({
          content: `⏰ <@${userId}> ơi! Đã hết thời gian hồi chiêu **${cooldownInfo.name}**! Gõ \`${cooldownInfo.cmd}\` để tiếp tục nhiệm vụ nào! ✨`
        });
      }
    } catch (err) {
      console.warn(`[OwOReminder] Không thể gửi tin nhắn nhắc cho user ${userId}:`, err.message);
    }
  }, delay);

  activeTimers.set(timerKey, { timeoutId, expiresAt, type, userId, channelId });
}

export function triggerOwoCooldown(client, userId, channel, type) {
  const cooldownInfo = OWO_COOLDOWNS[type];
  if (!cooldownInfo) return;

  const userSettings = getUserOwoSettings(userId);
  if (!userSettings.autoRemind) return;

  const configuredChannelId = channel?.guild?.id ? getOwoRemindChannel(channel.guild.id) : null;
  const channelId = configuredChannelId || channel?.id;
  if (!channelId) return;

  const timerKey = `${userId}:${type}`;
  const expiresAt = Date.now() + cooldownInfo.duration;

  const persisted = loadOwoTimers();
  persisted[timerKey] = { userId, channelId, type, expiresAt };
  saveOwoTimers();

  scheduleOwoTimer(client, { userId, channelId, type, expiresAt });
}

export function restoreOwoReminders(client) {
  const persisted = loadOwoTimers();
  const now = Date.now();
  let restored = 0;
  let pruned = false;

  for (const [key, entry] of Object.entries(persisted)) {
    if (!entry || !entry.expiresAt || entry.expiresAt <= now) {
      delete persisted[key];
      pruned = true;
      continue;
    }
    scheduleOwoTimer(client, entry);
    restored += 1;
  }

  if (pruned) saveOwoTimers();
  if (restored > 0) {
    console.log(`[OwOReminder] Đã khôi phục ${restored} bộ đếm hồi chiêu OwO.`);
  }
  return restored;
}

export function getActiveUserCooldowns(userId) {
  const now = Date.now();
  const results = [];
  for (const [key, val] of activeTimers.entries()) {
    if (key.startsWith(`${userId}:`)) {
      const remainingSec = Math.max(0, Math.ceil((val.expiresAt - now) / 1000));
      results.push({
        type: val.type,
        name: OWO_COOLDOWNS[val.type]?.name || val.type,
        cmd: OWO_COOLDOWNS[val.type]?.cmd || "",
        remainingSec
      });
    }
  }
  return results;
}

// Checklist logic
export function loadOwoChecklists() {
  if (!memoryChecklist) {
    memoryChecklist = safeReadJSON(checklistPath, {});
  }
  return memoryChecklist;
}

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function getUserChecklist(userId) {
  const db = loadOwoChecklists();
  const today = getTodayKey();

  if (!db[userId] || db[userId].date !== today) {
    db[userId] = {
      date: today,
      tasks: {
        daily: false,
        vote: false,
        cookie: false,
        pray: false,
        hunt: false,
        battle: false,
        quests: false
      }
    };
  }
  return db[userId].tasks;
}

export async function toggleChecklistItem(userId, itemKey) {
  const db = loadOwoChecklists();
  const tasks = getUserChecklist(userId);
  if (tasks[itemKey] !== undefined) {
    tasks[itemKey] = !tasks[itemKey];
  }
  await safeWriteJSON(checklistPath, db);
  return tasks;
}

export async function resetUserChecklist(userId) {
  const db = loadOwoChecklists();
  const today = getTodayKey();
  db[userId] = {
    date: today,
    tasks: {
      daily: false,
      vote: false,
      cookie: false,
      pray: false,
      hunt: false,
      battle: false,
      quests: false
    }
  };
  await safeWriteJSON(checklistPath, db);
  return db[userId].tasks;
}
