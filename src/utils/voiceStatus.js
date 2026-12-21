import path from "path";
import { Routes } from "discord.js";
import { safeReadJSON, safeWriteJSON } from "./atomicFile.js";

const dbPath = path.join(process.cwd(), "data", "voiceStatus.json");

let memoryStatuses = null;
const activeMusicStatuses = new Map(); // key: channelId, value: songTitle
const guildActiveVoiceMap = new Map(); // key: guildId, value: channelId

export function loadVoiceStatuses() {
  if (!memoryStatuses) {
    memoryStatuses = safeReadJSON(dbPath, {});
  }
  return memoryStatuses;
}

export function getManualStatus(channelId) {
  const db = loadVoiceStatuses();
  return db[channelId]?.manualStatus || null;
}

export async function setManualStatus(guildId, channelId, statusText) {
  const db = loadVoiceStatuses();
  db[channelId] = {
    guildId,
    channelId,
    manualStatus: statusText,
    updatedAt: Date.now()
  };
  await safeWriteJSON(dbPath, db);
  return db[channelId];
}

export async function clearManualStatus(channelId) {
  const db = loadVoiceStatuses();
  if (db[channelId]) {
    delete db[channelId];
    await safeWriteJSON(dbPath, db);
  }
}

export async function applyVoiceStatus(client, channelId) {
  if (!client || !channelId) return;

  let targetStatus = "";
  if (activeMusicStatuses.has(channelId)) {
    const songName = activeMusicStatuses.get(channelId);
    targetStatus = `🎶 ${songName}`.slice(0, 500);
  } else {
    const manual = getManualStatus(channelId);
    targetStatus = manual ? manual.slice(0, 500) : "";
  }

  try {
    await client.rest.put(Routes.channelVoiceStatus(channelId), {
      body: { status: targetStatus }
    });
  } catch (err) {
    console.warn(`[VoiceStatus] Không thể cập nhật trạng thái cho kênh ${channelId}:`, err.message);
  }
}

export async function setMusicVoiceStatus(client, guildId, channelId, songTitle) {
  if (!channelId) return;
  guildActiveVoiceMap.set(guildId, channelId);
  activeMusicStatuses.set(channelId, songTitle);
  await applyVoiceStatus(client, channelId);
}

export async function clearMusicVoiceStatus(client, guildId, channelId = null) {
  const targetChannelId = channelId || guildActiveVoiceMap.get(guildId);
  if (!targetChannelId) return;

  activeMusicStatuses.delete(targetChannelId);
  guildActiveVoiceMap.delete(guildId);
  await applyVoiceStatus(client, targetChannelId);
}

export async function restoreVoiceStatuses(client) {
  try {
    const db = loadVoiceStatuses();
    for (const [channelId, config] of Object.entries(db)) {
      if (config.manualStatus) {
        const channel = client.channels.cache.get(channelId);
        if (channel && channel.isVoiceBased()) {
          await applyVoiceStatus(client, channelId);
          console.log(`[VoiceStatus] Đã khôi phục trạng thái cho kênh ${channel.name}: "${config.manualStatus}"`);
        }
      }
    }
  } catch (err) {
    console.error("[VoiceStatus] Lỗi khi khôi phục trạng thái kênh thoại:", err);
  }
}
