import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("owotips")
  .setDescription("Tổng hợp các mẹo và chiến thuật hoàn thành tất cả nhiệm vụ OwO nhanh nhất.");

export async function execute(interaction) {
  try {
    const embed = new EmbedBuilder()
      .setColor(0xe67e22)
      .setTitle("💡 Bí kíp & Chiến thuật hoàn thành mọi nhiệm vụ OwO siêu tốc")
      .setDescription("Dưới đây là những mẹo quan trọng nhất được đúc kết từ những người chơi OwO kỳ cựu giúp bạn tối ưu hóa thời gian và tài nguyên:")
      .addFields(
        {
          name: "1. 🎲 Mẹo làm nhiệm vụ Cờ bạc (Gamble) không lo mất tiền",
          value:
            "• Khi nhiệm vụ yêu cầu: _'Chơi Coinflip/Slots X lần'_, bạn tuyệt đối **KHÔNG** cược số tiền lớn.\n" +
            "• Hãy luôn cược số tiền tối thiểu là **1 Cowoncy** (`owocf 1` hoặc `owos 1`).\n" +
            "• Bạn vừa hoàn thành 100% nhiệm vụ mà ví tiền của bạn vẫn an toàn nguyên vẹn!"
        },
        {
          name: "2. 🏹 Mẹo Săn bắt thú (Hunt) nhanh gấp 3 lần",
          value:
            "• Kiểm tra kho đồ bằng lệnh `owo inv` để xem các viên Gem đang có.\n" +
            "• Kích hoạt **Hunting Gem** (`owo use 051`): Mỗi lần `owoh` sẽ bắt được thêm từ 1 - 7 con thú.\n" +
            "• Kích hoạt thêm **Lucky Gem** (`owo use 065`): Tăng tỷ lệ bắt được thú quý hiếm cho các quest yêu cầu phẩm chất cao."
        },
        {
          name: "3. 📜 Mẹo Reroll & Khóa nhiệm vụ (Quest Lock / Reroll)",
          value:
            "• Mỗi ngày bạn được **1 lượt đổi nhiệm vụ miễn phí**: `owo quest rr <1|2|3>`.\n" +
            "• Nếu gặp nhiệm vụ quá tốn tiền (như _Thắng 100,000 Cowoncy cờ bạc_), hãy dùng ngay lệnh Reroll.\n" +
            "• Nếu gặp nhiệm vụ dễ và thưởng cao, dùng `owo quest lock <slot>` để khóa lại, tránh lỡ tay bấm đổi mất."
        },
        {
          name: "4. ⚔️ Mẹo làm nhiệm vụ Chiến đấu (Battle)",
          value:
            "• Xây dựng đội hình 3 con thú mạnh nhất bằng lệnh: `owo team add <tên_thú>`.\n" +
            "• Trang bị vũ khí xịn từ rương bằng lệnh: `owo equip <id>`.\n" +
            "• Nếu nhiệm vụ chỉ yêu cầu 'Tham gia chiến đấu X lần', bạn chỉ cần canh hồi chiêu 15s gõ `owob` liên tục là hoàn thành!"
        },
        {
          name: "5. 💖 Mẹo làm nhiệm vụ Cầu nguyện & Tặng bánh (Pray, Curse, Cookie)",
          value:
            "• Các lệnh này có thời gian hồi chiêu là 5 phút.\n" +
            "• Hãy bật tính năng tự động nhắc nhở của bot (`/oworemind toggle`) để bot ping nhắc bạn ngay khi vừa hết 5 phút!"
        }
      )
      .setFooter({ text: "Bot OwO Quest Helper • Chúc bạn nhanh chóng chinh phục toàn bộ nhiệm vụ!" })
      .setTimestamp();

    return await interaction.reply({
      embeds: [embed],
      flags: MessageFlags.Ephemeral
    });
  } catch (error) {
    console.error("Error in /owotips:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: `Có lỗi xảy ra: ${error.message}` }).catch(() => {});
    } else {
      await interaction.reply({ content: `Có lỗi xảy ra: ${error.message}`, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
