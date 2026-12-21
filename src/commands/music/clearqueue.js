import { SlashCommandBuilder, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("clearqueue")
  .setDescription("Clear all upcoming songs in the queue while keeping the current song playing.");

export async function execute(interaction) {
  try {
    const voiceChannel = interaction.member.voice?.channel;
    if (!voiceChannel) {
      return await interaction.reply({
        content: "➥ _ʏᴏᴜ ᴍᴜꜱᴛ ʙᴇ ɪɴ ᴀ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ ᴛᴏ ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ!_",
        flags: MessageFlags.Ephemeral,
      });
    }

    const botVoiceChannel = interaction.guild.members.me?.voice?.channel;
    if (botVoiceChannel && botVoiceChannel.id !== voiceChannel.id) {
      return await interaction.reply({
        content: "➥ _ʏᴏᴜ ᴍᴜꜱᴛ ʙᴇ ɪɴ ᴛʜᴇ ꜱᴀᴍᴇ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ ᴀꜱ ᴛʜᴇ ʙᴏᴛ!_",
        flags: MessageFlags.Ephemeral,
      });
    }

    const queue = interaction.client.distube.getQueue(interaction);
    if (!queue || queue.songs.length <= 1) {
      return await interaction.reply({
        content: "➥ _Không có bài hát nào đang chờ trong hàng đợi để xóa!_",
        flags: MessageFlags.Ephemeral,
      });
    }

    const removedCount = queue.songs.length - 1;
    queue.songs.splice(1);
    await interaction.reply(`➥ _Đã xóa **${removedCount}** bài hát đang chờ trong hàng đợi (vẫn giữ bài đang phát)!_`);
  } catch (error) {
    console.error("Error in /clearqueue:", error);
    await interaction.reply({
      content: `➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ:_ \`${error.message}\``,
      flags: MessageFlags.Ephemeral,
    }).catch(() => {});
  }
}
