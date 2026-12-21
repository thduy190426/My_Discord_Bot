import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";
import { OWO_QUEST_CATEGORIES } from "../../utils/owoData.js";

export const data = new SlashCommandBuilder()
  .setName("owocommands")
  .setDescription("Tra cứu toàn bộ cú pháp câu lệnh cần thiết cho tất cả nhiệm vụ OwO.")
  .addStringOption(option =>
    option
      .setName("category")
      .setDescription("Chọn nhóm nhiệm vụ bạn muốn tra cứu.")
      .setRequired(false)
      .addChoices(
        { name: "🏹 Săn bắt thú (Hunting)", value: "hunting" },
        { name: "⚔️ Chiến đấu & Đội hình (Battle)", value: "battle" },
        { name: "🎲 Cờ bạc & May rủi (Gambling)", value: "gambling" },
        { name: "💖 Tâm linh & Bạn bè (Pray, Curse, Cookie)", value: "social" },
        { name: "🎁 Điểm danh & Rương (Daily, Vote, Crates)", value: "daily_crates" },
        { name: "📜 Quản lý nhiệm vụ (Quest, Checklist)", value: "quest_management" },
        { name: "🌟 Xem tất cả danh mục", value: "all" }
      )
  );

export async function execute(interaction) {
  try {
    const selectedCategory = interaction.options.getString("category") || "all";

    const embed = new EmbedBuilder()
      .setColor(0x00bcd4)
      .setTitle("📋 Bảng tổng hợp câu lệnh cho các nhiệm vụ OwO")
      .setFooter({ text: "Sử dụng các lệnh này trực tiếp trong kênh bot OwO của bạn." })
      .setTimestamp();

    if (selectedCategory === "all") {
      embed.setDescription("Dưới đây là danh sách toàn bộ các câu lệnh phân loại theo từng nhóm nhiệm vụ trong OwO:");

      OWO_QUEST_CATEGORIES.forEach(cat => {
        const cmdList = cat.commands.map(c => `• \`${c.cmd}\` - ${c.desc}`).join("\n");
        embed.addFields({
          name: `${cat.name}`,
          value: cmdList,
          inline: false
        });
      });
    } else {
      const cat = OWO_QUEST_CATEGORIES.find(c => c.id === selectedCategory);
      if (cat) {
        embed.setTitle(`${cat.emoji} Lệnh nhiệm vụ: ${cat.name}`);
        embed.setDescription(`${cat.description}\n\n💡 **Mẹo:** _${cat.tips}_\n\n**Danh sách câu lệnh:**`);

        cat.commands.forEach(c => {
          embed.addFields({
            name: `\`${c.cmd}\``,
            value: `📝 ${c.desc}\n⏱️ Hồi chiêu: **${c.cooldown}**`,
            inline: false
          });
        });
      }
    }

    return await interaction.reply({
      embeds: [embed],
      flags: MessageFlags.Ephemeral
    });
  } catch (error) {
    console.error("Error in /owocommands:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: `Có lỗi xảy ra: ${error.message}` }).catch(() => {});
    } else {
      await interaction.reply({ content: `Có lỗi xảy ra: ${error.message}`, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
