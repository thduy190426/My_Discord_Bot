import path from "path";
import { safeReadJSON, safeWriteJSON } from "./atomicFile.js";

const dbPath = path.join(process.cwd(), "data", "automod.json");

export const DEFAULT_BAD_WORDS = [
  "đù", "đm", "địt", "lồn", "cặc", "chó đẻ", "phò", "đĩ", "cứt", "vcl", "vl", "đéo", "cc"
];

export const DEFAULT_SCAM_LINKS = [
  "discord-nitro", "free-nitro", "nitro-gift", "steam-free", "discord.gift/", "gift-nitro"
];

let memoryDB = null;

function loadDB() {
  if (!memoryDB) {
    memoryDB = safeReadJSON(dbPath, {});
  }
  return memoryDB;
}

function getDefaultGuildConfig() {
  return {
    badWordsEnabled: true,
    scamLinksEnabled: true,
    antiSpamEnabled: true,
    spamLimit: 5,
    spamWindowMs: 5000,
    timeoutMs: 5 * 60 * 1000,
    badWords: [...DEFAULT_BAD_WORDS],
    scamLinks: [...DEFAULT_SCAM_LINKS],
    ignoredChannels: [],
    ignoredRoles: [],
  };
}

export function getAutomodConfig(guildId) {
  const db = loadDB();
  const base = getDefaultGuildConfig();
  const saved = db[guildId];
  if (!saved) return base;
  return {
    ...base,
    ...saved,
    badWords: Array.isArray(saved.badWords) ? saved.badWords : base.badWords,
    scamLinks: Array.isArray(saved.scamLinks) ? saved.scamLinks : base.scamLinks,
    ignoredChannels: Array.isArray(saved.ignoredChannels) ? saved.ignoredChannels : [],
    ignoredRoles: Array.isArray(saved.ignoredRoles) ? saved.ignoredRoles : [],
  };
}

export async function updateAutomodConfig(guildId, updater) {
  const db = loadDB();
  const current = getAutomodConfig(guildId);
  const next = typeof updater === "function" ? updater(current) : { ...current, ...updater };
  db[guildId] = next;
  await safeWriteJSON(dbPath, db);
  return next;
}

export function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function containsBadWord(content, badWords) {
  if (!content || !Array.isArray(badWords) || badWords.length === 0) return false;
  return badWords.some(word => {
    const trimmed = String(word).trim();
    if (!trimmed) return false;
    const regex = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegex(trimmed)}(?=$|[^\\p{L}\\p{N}])`, "iu");
    return regex.test(content);
  });
}

export function isMemberIgnored(config, channelId, member) {
  if (config.ignoredChannels.includes(channelId)) return true;
  if (member?.roles?.cache) {
    for (const roleId of config.ignoredRoles) {
      if (member.roles.cache.has(roleId)) return true;
    }
  }
  return false;
}
