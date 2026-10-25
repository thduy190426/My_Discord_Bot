import { getAll247 } from "../utils/settings247.js";

export default {
  name: "clientReady",
  once: true,
  async execute(client) {
    const startTime = new Date();
    
    console.log("\n╔══════════════════════════════════════════════════════════════╗");
    console.log("║                    ʙᴏᴛ ꜱᴛᴀʀᴛᴇᴅ ꜱᴜᴄᴄᴇꜱꜱꜰᴜʟʟʏ                   ║");
    console.log("╚══════════════════════════════════════════════════════════════╝\n");
    
    console.log("   ʙᴏᴛ ɪɴꜰᴏʀᴍᴀᴛɪᴏɴ:");
    console.log(`   ├─ ɴᴀᴍᴇ: ${client.user.tag}`);
    console.log(`   ├─ ɪᴅ: ${client.user.id}`);
    console.log(`   ├─ ꜱᴇʀᴠᴇʀꜱ: ${client.guilds.cache.size}`);
    console.log(`   ├─ ᴜꜱᴇʀꜱ: ${client.users.cache.size}`);
    console.log(`   └─ ꜱᴛᴀʀᴛᴇᴅ ᴀᴛ: ${startTime.toLocaleString('vi-VN')}`);
    
    console.log("\n" + "─".repeat(70));
    console.log("   ʙᴏᴛ ɪꜱ ɴᴏᴡ ᴏɴʟɪɴᴇ ᴀɴᴅ ʀᴇᴀᴅʏ ᴛᴏ ʀᴇᴄᴇɪᴠᴇ ᴄᴏᴍᴍᴀɴᴅꜱ!");
    console.log("─".repeat(70) + "\n");

    try {
      const all247 = getAll247();
      for (const [guildId, config] of Object.entries(all247)) {
        if (config.enabled && config.voiceChannelId) {
          const channel = client.channels.cache.get(config.voiceChannelId);
          if (channel && channel.isVoiceBased()) {
            client.distube.voices.join(channel).then(() => {
              console.log(`[24/7] Auto-reconnected to ${channel.name} (${guildId})`);
            }).catch(e => {
              console.warn(`[24/7] Could not reconnect to voice in ${guildId}:`, e.message);
            });
          }
        }
      }
    } catch (err) {
      console.error("[24/7] Error restoring voice connections:", err);
    }
  }
};
