import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";
import { getEditSnipedMessage } from "../../utils/snipe.js";

export const data = new SlashCommandBuilder()
  .setName("editsnipe")
  .setDescription("Show the most recently edited message in this channel.");

export async function execute(interaction) {
  try {
    const sniped = getEditSnipedMessage(interaction.channelId);
    if (!sniped) {
      return await interaction.reply({
        content: "ℹ️ Không có tin nhắn bị chỉnh sửa nào được ghi nhận gần đây trong kênh này.",
        flags: MessageFlags.Ephemeral,
      });
    }

    const embed = new EmbedBuilder()
      .setColor("#FEE75C")
      .setAuthor({
        name: sniped.authorTag,
        iconURL: sniped.authorAvatar || undefined,
      })
      .setTitle("✏️ Tin nhắn vừa bị chỉnh sửa")
      .setDescription(sniped.url ? `[Đi tới tin nhắn](${sniped.url})` : null)
      .addFields(
        { name: "Trước khi sửa", value: (sniped.oldContent || "*[Không có nội dung]*").slice(0, 1024) },
        { name: "Sau khi sửa", value: (sniped.newContent || "*[Trống]*").slice(0, 1024) },
        { name: "Thời điểm sửa", value: `<t:${Math.floor(sniped.editedAt / 1000)}:R>`, inline: true }
      )
      .setFooter({ text: `Requested by ${interaction.user.tag}` })
      .setTimestamp(sniped.editedAt);

    await interaction.reply({ embeds: [embed] });
  } catch (error) {
    console.error("Error in /editsnipe:", error);
    await interaction.reply({
      content: `❌ Đã xảy ra lỗi: \`${error.message}\``,
      flags: MessageFlags.Ephemeral,
    }).catch(() => {});
  }
}
