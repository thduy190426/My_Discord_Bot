import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";
import { OWO_GEMS } from "../../utils/owoData.js";

export const data = new SlashCommandBuilder()
  .setName("owogems")
  .setDescription("Bảng tra cứu danh sách các loại Gem tăng cường giúp làm nhiệm vụ OwO nhanh nhất.");

export async function execute(interaction) {
  try {
    const embed = new EmbedBuilder()
      .setColor(0x9b59b6)
      .setTitle("💎 Cẩm nang sử dụng Gem trong bot OwO")
      .setDescription(
        "Gem là các viên ngọc tăng sức mạnh tạm thời cho tài khoản của bạn, đặc biệt hiệu quả để hoàn thành các nhiệm vụ **Săn bắt thú (Hunt)** và **Tăng kinh nghiệm (EXP)** nhanh gấp nhiều lần.\n\n" +
        "📌 **Cách kích hoạt:** Gõ lệnh `owo use <Mã_Gem>` (ví dụ: `owo use 051`)\n" +
        "📌 **Cách kiểm tra Gem đang có:** Gõ lệnh `owo inv` (hoặc `owo my`)\n\n" +
        "**Danh sách các loại Gem phổ biến:**"
      )
      .setFooter({ text: "Bot OwO Quest Helper • Sử dụng Gem thông minh để tối ưu nhiệm vụ" })
      .setTimestamp();

    OWO_GEMS.forEach(gem => {
      embed.addFields({
        name: `🔮 ${gem.name} (Mã ID: \`${gem.id}\`)`,
        value: `✨ **Tác dụng:** ${gem.desc}`,
        inline: false
      });
    });

    embed.addFields({
      name: "💡 Mẹo làm nhiệm vụ nhanh nhất",
      value: "Khi bạn nhận được nhiệm vụ yêu cầu bắt 50 hay 100 con thú, hãy dùng ngay 1 viên **Hunting Gem (Mã 051-057)** kết hợp với **Lucky Gem (Mã 065-071)**. Mỗi lượt `owoh` bạn sẽ bắt được từ 2-4 con thú hiếm, tiết kiệm 50% - 70% thời gian cày cuốc!",
      inline: false
    });

    return await interaction.reply({
      embeds: [embed],
      flags: MessageFlags.Ephemeral
    });
  } catch (error) {
    console.error("Error in /owogems:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: `Có lỗi xảy ra: ${error.message}` }).catch(() => {});
    } else {
      await interaction.reply({ content: `Có lỗi xảy ra: ${error.message}`, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
