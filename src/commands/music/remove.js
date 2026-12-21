import { SlashCommandBuilder, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("remove")
  .setDescription("Remove a specific song from the music queue by its position.")
  .addIntegerOption(opt =>
    opt
      .setName("position")
      .setDescription("Song number in /queue (starts at 1 for the next upcoming song).")
      .setRequired(true)
      .setMinValue(1)
  );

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
        content: "➥ _Không có bài hát nào đang chờ trong hàng đợi để xóa! (Dùng `/skip` để bỏ qua bài đang phát)._",
        flags: MessageFlags.Ephemeral,
      });
    }

    const position = interaction.options.getInteger("position");
    if (position >= queue.songs.length) {
      return await interaction.reply({
        content: `➥ _Vị trí không hợp lệ! Hàng đợi hiện chỉ có **${queue.songs.length - 1}** bài đang chờ (nhập từ \`1\` đến \`${queue.songs.length - 1}\`)._`,
        flags: MessageFlags.Ephemeral,
      });
    }

    const [removed] = queue.songs.splice(position, 1);
    await interaction.reply(
      `➥ _Đã xóa bài ở vị trí #${position} khỏi hàng đợi:_ **${removed.name}** - \`${removed.formattedDuration}\``
    );
  } catch (error) {
    console.error("Error in /remove:", error);
    await interaction.reply({
      content: `➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ:_ \`${error.message}\``,
      flags: MessageFlags.Ephemeral,
    }).catch(() => {});
  }
}
