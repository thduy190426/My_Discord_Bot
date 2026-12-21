import path from "path";
import { safeReadJSON, safeWriteJSON } from "./atomicFile.js";

const dbPath = path.join(process.cwd(), "data", "autorole.json");

let memoryDB = null;

function loadDB() {
  if (!memoryDB) {
    memoryDB = safeReadJSON(dbPath, {});
  }
  return memoryDB;
}

export function getAutoRole(guildId) {
  const db = loadDB();
  return db[guildId] || null;
}

export async function setAutoRole(guildId, roleId) {
  const db = loadDB();
  if (!roleId) {
    delete db[guildId];
  } else {
    db[guildId] = roleId;
  }
  await safeWriteJSON(dbPath, db);
  return db[guildId] || null;
}
