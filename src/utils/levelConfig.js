import path from "path";
import { safeReadJSON, safeWriteJSON } from "./atomicFile.js";

const dbPath = path.join(process.cwd(), "data", "levelConfig.json");

let memoryDB = null;

function loadDB() {
  if (!memoryDB) {
    memoryDB = safeReadJSON(dbPath, {});
  }
  return memoryDB;
}

export function getLevelConfig(guildId) {
  const db = loadDB();
  const saved = db[guildId] || {};
  return {
    roles: Array.isArray(saved.roles) ? saved.roles : [], // [{ level, roleId }]
    ignoredChannels: Array.isArray(saved.ignoredChannels) ? saved.ignoredChannels : [],
  };
}

async function saveGuildConfig(guildId, cfg) {
  const db = loadDB();
  db[guildId] = cfg;
  await safeWriteJSON(dbPath, db);
  return cfg;
}

export async function setLevelRole(guildId, level, roleId) {
  const cfg = getLevelConfig(guildId);
  const filtered = cfg.roles.filter(r => r.level !== level);
  filtered.push({ level, roleId });
  filtered.sort((a, b) => a.level - b.level);
  cfg.roles = filtered;
  return await saveGuildConfig(guildId, cfg);
}

export async function removeLevelRole(guildId, level) {
  const cfg = getLevelConfig(guildId);
  const before = cfg.roles.length;
  cfg.roles = cfg.roles.filter(r => r.level !== level);
  if (cfg.roles.length === before) return false;
  await saveGuildConfig(guildId, cfg);
  return true;
}

export async function toggleIgnoredXPChannel(guildId, channelId) {
  const cfg = getLevelConfig(guildId);
  let added = false;
  if (cfg.ignoredChannels.includes(channelId)) {
    cfg.ignoredChannels = cfg.ignoredChannels.filter(id => id !== channelId);
  } else {
    cfg.ignoredChannels.push(channelId);
    added = true;
  }
  await saveGuildConfig(guildId, cfg);
  return added;
}

export function isXPChannelIgnored(guildId, channelId) {
  const cfg = getLevelConfig(guildId);
  return cfg.ignoredChannels.includes(channelId);
}

export async function grantEligibleLevelRoles(member, newLevel) {
  if (!member || !member.guild) return [];
  const cfg = getLevelConfig(member.guild.id);
  const botHighest = member.guild.members.me?.roles?.highest;
  const granted = [];

  for (const entry of cfg.roles) {
    if (entry.level <= newLevel && !member.roles.cache.has(entry.roleId)) {
      const role = member.guild.roles.cache.get(entry.roleId);
      if (role && !role.managed && botHighest && botHighest.comparePositionTo(role) > 0) {
        try {
          await member.roles.add(role, `Reached Level ${entry.level}`);
          granted.push(role);
        } catch (err) {
          console.warn(`[LevelRoles] Không thể gán role ${role.name}:`, err.message);
        }
      }
    }
  }
  return granted;
}
