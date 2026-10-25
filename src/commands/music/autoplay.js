import { SlashCommandBuilder, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("autoplay")
  .setDescription("Toggle autoplay mode to automatically play related songs when the queue ends.");

export async function execute(interaction) {
  try {
    const voiceChannel = interaction.member.voice?.channel;

    if (!voiceChannel) {
      return await interaction.reply({
        content: "➥ _ʏᴏᴜ ᴍᴜꜱᴛ ʙᴇ ɪɴ ᴀ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ ᴛᴏ ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ!_",
        flags: MessageFlags.Ephemeral
      });
    }

    const botVoiceChannel = interaction.guild.members.me?.voice?.channel;
    if (botVoiceChannel && botVoiceChannel.id !== voiceChannel.id) {
      return await interaction.reply({
        content: "➥ _ɪ ᴀᴍ ᴀʟʀᴇᴀᴅʏ ᴘʟᴀʏɪɴɢ ɪɴ ᴀɴᴏᴛʜᴇʀ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ!_",
        flags: MessageFlags.Ephemeral
      });
    }

    const queue = interaction.client.distube.getQueue(interaction);
    if (!queue) {
      return await interaction.reply({
        content: "➥ _ᴛʜᴇʀᴇ ɪꜱ ɴᴏ ᴍᴜꜱɪᴄ ᴘʟᴀʏɪɴɢ ʀɪɢʜᴛ ɴᴏᴡ!_",
        flags: MessageFlags.Ephemeral
      });
    }

    const autoplayMode = queue.toggleAutoplay();

    await interaction.reply(
      `➥ _ᴀᴜᴛᴏᴘʟᴀʏ ᴍᴏᴅᴇ ɪꜱ ɴᴏᴡ **${autoplayMode ? "ENABLED" : "DISABLED"}**!_`
    );
  } catch (error) {
    console.error("Error in /autoplay:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: `➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ:_ \`${error.message}\`` }).catch(() => {});
    } else {
      await interaction.reply({ content: `➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ:_ \`${error.message}\``, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
