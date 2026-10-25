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
  
  warnings[guildId][userId].push({
    id: warnings[guildId][userId].length + 1,
    reason: reason,
    moderatorId: moderatorId,
    timestamp: Date.now()
  });
  
  saveWarnings(warnings);
  return warnings[guildId][userId].length;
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
  saveWarnings(warnings);
  return true;
}

export function getWarnings(guildId, userId) {
  const warnings = loadWarnings();
  if (warnings[guildId] && warnings[guildId][userId]) {
    return warnings[guildId][userId];
  }
  return [];
}
