import path from "path";
import { safeReadJSON, safeWriteJSON } from "./atomicFile.js";

const configPath = path.join(process.cwd(), "data", "modlog-config.json");

let memoryConfig = null;

export function getModlogConfig() {
  if (!memoryConfig) {
    memoryConfig = safeReadJSON(configPath, {});
  }
  return memoryConfig;
}

export async function saveModlogConfig(config) {
  memoryConfig = config;
  await safeWriteJSON(configPath, memoryConfig);
}

export async function sendModLog(client, guildId, embed) {
  const config = getModlogConfig();
  const channelId = config[guildId];

  if (!channelId) return; 

  try {
    const channel = await client.channels.fetch(channelId);
    if (channel && channel.isTextBased()) {
      await channel.send({ embeds: [embed] });
    }
  } catch (error) {
    console.error(`Failed to send modlog for guild ${guildId}:`, error);
  }
}
