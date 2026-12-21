import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";
import { setAFK, getAFK, clearAFK } from "../../utils/afk.js";

export const data = new SlashCommandBuilder()
  .setName("afk")
  .setDescription("Set or clear your AFK status so the bot notifies people who mention you.")
  .addStringOption(opt =>
    opt
      .setName("reason")
      .setDescription("Reason for being AFK (optional).")
      .setRequired(false)
      .setMaxLength(200)
  );

export async function execute(interaction) {
  try {
    const guildId = interaction.guildId;
    const userId = interaction.user.id;
    const reasonInput = interaction.options.getString("reason")?.trim();

    const current = getAFK(guildId, userId);
    if (current && !reasonInput) {
      await clearAFK(guildId, userId);
      return await interaction.reply({
        content: "✅ Đã tắt trạng thái **AFK** của bạn. Chào mừng bạn quay lại!",
        flags: MessageFlags.Ephemeral,
      });
    }

    const reason = reasonInput || "Đang bận (AFK)";
    await setAFK(guildId, userId, reason);

    const embed = new EmbedBuilder()
      .setColor("#FEE75C")
      .setTitle("💤 Đã bật trạng thái AFK")
      .setDescription(`**Lý do:** ${reason}\n\n_Khi có người tag bạn, bot sẽ tự động báo cho họ biết. Trạng thái AFK sẽ tự tắt khi bạn gửi tin nhắn mới._`)
      .setTimestamp();

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  } catch (error) {
    console.error("Error in /afk:", error);
    await interaction.reply({
      content: `❌ Đã xảy ra lỗi: \`${error.message}\``,
      flags: MessageFlags.Ephemeral,
    }).catch(() => {});
  }
}
