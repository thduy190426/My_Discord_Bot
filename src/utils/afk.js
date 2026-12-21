import path from "path";
import { safeReadJSON, safeWriteJSON } from "./atomicFile.js";

const dbPath = path.join(process.cwd(), "data", "afk.json");

let memoryAFK = null;

function loadDB() {
  if (!memoryAFK) {
    memoryAFK = safeReadJSON(dbPath, {});
  }
  return memoryAFK;
}

export function getAFK(guildId, userId) {
  const db = loadDB();
  return db[guildId]?.[userId] || null;
}

export async function setAFK(guildId, userId, reason = "AFK") {
  const db = loadDB();
  if (!db[guildId]) db[guildId] = {};
  db[guildId][userId] = {
    reason: reason.slice(0, 200),
    since: Date.now(),
  };
  await safeWriteJSON(dbPath, db);
  return db[guildId][userId];
}

export async function clearAFK(guildId, userId) {
  const db = loadDB();
  if (!db[guildId]?.[userId]) return null;
  const old = db[guildId][userId];
  delete db[guildId][userId];
  await safeWriteJSON(dbPath, db);
  return old;
}
