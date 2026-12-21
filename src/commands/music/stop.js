import { SlashCommandBuilder, MessageFlags } from "discord.js";
import { clearMusicVoiceStatus } from "../../utils/voiceStatus.js";

export const data = new SlashCommandBuilder()
  .setName("stop")
  .setDescription("Stop the music and clear the queue.");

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

    await interaction.client.distube.stop(interaction);
    clearMusicVoiceStatus(interaction.client, interaction.guild.id, voiceChannel.id).catch(() => {});
    await interaction.reply("➥ _ᴍᴜꜱɪᴄ ꜱᴛᴏᴘᴘᴇᴅ ᴀɴᴅ ǫᴜᴇᴜᴇ ᴄʟᴇᴀʀᴇᴅ!_");
  } catch (error) {
    console.error("Error in /stop:", error);
    await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_", flags: MessageFlags.Ephemeral });
  }
}
