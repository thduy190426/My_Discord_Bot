import path from "path";
import { safeReadJSON, safeWriteJSON } from "./atomicFile.js";

const configPath = path.join(process.cwd(), "data", "welcome-config.json");

let memoryConfig = null;

export function loadWelcomeConfig() {
  if (!memoryConfig) {
    memoryConfig = safeReadJSON(configPath, {});
  }
  return memoryConfig;
}

export async function saveWelcomeConfig(config) {
  memoryConfig = config;
  await safeWriteJSON(configPath, memoryConfig);
}
