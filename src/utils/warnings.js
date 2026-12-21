import path from "path";
import { safeReadJSON, safeWriteJSON } from "./atomicFile.js";

const warningsPath = path.join(process.cwd(), "data", "warnings.json");

let memoryWarnings = null;

export function loadWarnings() {
  if (!memoryWarnings) {
    memoryWarnings = safeReadJSON(warningsPath, {});
  }
  return memoryWarnings;
}

export async function saveWarnings(warnings) {
  memoryWarnings = warnings;
  await safeWriteJSON(warningsPath, memoryWarnings);
}

export function addWarning(guildId, userId, reason, moderatorId) {
  const warnings = loadWarnings();
  
  if (!warnings[guildId]) {
    warnings[guildId] = {};
  }
  if (!warnings[guildId][userId]) {
    warnings[guildId][userId] = [];
  }
  
  const userWarnings = warnings[guildId][userId];
  const maxId = userWarnings.reduce((max, w) => Math.max(max, Number(w.id) || 0), 0);
  const newId = maxId + 1;

  userWarnings.push({
    id: newId,
    reason: reason,
    moderatorId: moderatorId,
    timestamp: Date.now()
  });
  
  saveWarnings(warnings).catch(err => console.error("[Warnings] Failed to save:", err));
  return userWarnings.length;
}

export function clearWarnings(guildId, userId) {
  const warnings = loadWarnings();
  
  if (!warnings[guildId]) {
    return false;
  }
  if (!warnings[guildId][userId]) {
    return false;
  }
  
  delete warnings[guildId][userId];
  saveWarnings(warnings).catch(err => console.error("[Warnings] Failed to save:", err));
  return true;
}

export function getWarnings(guildId, userId) {
  const warnings = loadWarnings();
  if (warnings[guildId] && warnings[guildId][userId]) {
    return warnings[guildId][userId];
  }
  return [];
}
