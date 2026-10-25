import { SlashCommandBuilder, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("resume")
  .setDescription("Resume the paused song.");

export async function execute(interaction) {
  try {
    const voiceChannel = interaction.member.voice.channel;

    if (!voiceChannel) {
      return await interaction.reply({ content: "➥ _ʏᴏᴜ ᴍᴜꜱᴛ ʙᴇ ɪɴ ᴀ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ ᴛᴏ ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ!_", flags: MessageFlags.Ephemeral });
    }

    const queue = interaction.client.distube.getQueue(interaction);
    if (!queue) {
      return await interaction.reply({ content: "➥ _ᴛʜᴇʀᴇ ɪꜱ ɴᴏ ᴍᴜꜱɪᴄ ᴘʟᴀʏɪɴɢ ʀɪɢʜᴛ ɴᴏᴡ!_", flags: MessageFlags.Ephemeral });
    }

    if (!queue.paused) {
      return await interaction.reply({ content: "➥ _ᴛʜᴇ ᴍᴜꜱɪᴄ ɪꜱ ɴᴏᴛ ᴘᴀᴜꜱᴇᴅ!_", flags: MessageFlags.Ephemeral });
    }

    queue.resume();
    await interaction.reply("➥ _ᴍᴜꜱɪᴄ ʀᴇꜱᴜᴍᴇᴅ!_");
  } catch (error) {
    console.error("Error in /resume:", error);
    await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_", flags: MessageFlags.Ephemeral });
  }
}
