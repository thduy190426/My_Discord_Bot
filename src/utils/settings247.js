import path from "path";
import { safeReadJSON, safeWriteJSON } from "./atomicFile.js";

const configPath = path.join(process.cwd(), "data", "settings247.json");

let memorySettings = null;

export function load247Settings() {
  if (!memorySettings) {
    memorySettings = safeReadJSON(configPath, {});
  }
  return memorySettings;
}

export function is247(guildId) {
  const settings = load247Settings();
  return Boolean(settings[guildId]?.enabled);
}

export function get247Config(guildId) {
  const settings = load247Settings();
  return settings[guildId] || { enabled: false, voiceChannelId: null, textChannelId: null };
}

export async function set247(guildId, enabled, voiceChannelId = null, textChannelId = null) {
  const settings = load247Settings();
  settings[guildId] = {
    enabled,
    voiceChannelId,
    textChannelId,
    updatedAt: Date.now()
  };
  await safeWriteJSON(configPath, settings);
  return settings[guildId];
}

export function getAll247() {
  return load247Settings();
}
