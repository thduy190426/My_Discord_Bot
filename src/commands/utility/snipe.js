import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";
import { getSnipedMessage } from "../../utils/snipe.js";

export const data = new SlashCommandBuilder()
  .setName("snipe")
  .setDescription("Show the most recently deleted message in this channel.");

export async function execute(interaction) {
  try {
    const sniped = getSnipedMessage(interaction.channelId);
    if (!sniped) {
      return await interaction.reply({
        content: "ℹ️ Không có tin nhắn bị xóa nào được ghi nhận gần đây trong kênh này.",
        flags: MessageFlags.Ephemeral,
      });
    }

    const embed = new EmbedBuilder()
      .setColor("#ED4245")
      .setAuthor({
        name: sniped.authorTag,
        iconURL: sniped.authorAvatar || undefined,
      })
      .setTitle("🕵️ Tin nhắn vừa bị xóa")
      .setDescription(sniped.content ? sniped.content.slice(0, 4000) : "*[Không có nội dung văn bản]*")
      .addFields({
        name: "Thời điểm xóa",
        value: `<t:${Math.floor(sniped.deletedAt / 1000)}:R>`,
        inline: true,
      })
      .setFooter({ text: `Requested by ${interaction.user.tag}` })
      .setTimestamp(sniped.deletedAt);

    if (sniped.attachments && sniped.attachments.length > 0) {
      const firstImage = sniped.attachments.find(a => a.contentType?.startsWith("image/"));
      if (firstImage) {
        embed.setImage(firstImage.url);
      }
      embed.addFields({
        name: "Tệp đính kèm",
        value: sniped.attachments.map(a => `[${a.name || "attachment"}](${a.url})`).join("\n").slice(0, 1024),
        inline: false,
      });
    }

    await interaction.reply({ embeds: [embed] });
  } catch (error) {
    console.error("Error in /snipe:", error);
    await interaction.reply({
      content: `❌ Đã xảy ra lỗi: \`${error.message}\``,
      flags: MessageFlags.Ephemeral,
    }).catch(() => {});
  }
}
