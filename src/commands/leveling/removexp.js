import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } from "discord.js";
import { removeXP, resetXP } from "../../utils/leveling.js";

export const data = new SlashCommandBuilder()
  .setName("removexp")
  .setDescription("Remove XP from a user or reset their level to 0 (Admin only).")
  .addUserOption(opt =>
    opt
      .setName("user")
      .setDescription("Member whose XP you want to remove or reset.")
      .setRequired(true)
  )
  .addIntegerOption(opt =>
    opt
      .setName("amount")
      .setDescription("Amount of XP to subtract (leave empty if using reset: True).")
      .setRequired(false)
      .setMinValue(1)
  )
  .addBooleanOption(opt =>
    opt
      .setName("reset")
      .setDescription("Set True to reset this member's XP and Level completely to 0.")
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

export async function execute(interaction) {
  try {
    if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return await interaction.reply({
        content: "❌ Bạn không có quyền sử dụng lệnh này!",
        flags: MessageFlags.Ephemeral,
      });
    }

    const targetUser = interaction.options.getUser("user");
    const amount = interaction.options.getInteger("amount");
    const reset = interaction.options.getBoolean("reset") ?? false;

    if (targetUser.bot) {
      return await interaction.reply({
        content: "❌ Không thể chỉnh sửa XP của bot!",
        flags: MessageFlags.Ephemeral,
      });
    }

    if (!reset && !amount) {
      return await interaction.reply({
        content: "❌ Vui lòng nhập số `amount` XP muốn trừ hoặc chọn `reset: True`!",
        flags: MessageFlags.Ephemeral,
      });
    }

    const guildId = interaction.guildId;
    const updated = reset
      ? resetXP(guildId, targetUser.id)
      : removeXP(guildId, targetUser.id, amount);

    const embed = new EmbedBuilder()
      .setColor(reset ? "#ED4245" : "#FEE75C")
      .setTitle(reset ? "🔄 Đã đặt lại XP!" : "➖ Đã trừ XP!")
      .setDescription(
        reset
          ? `✅ Đã đặt lại toàn bộ cấp độ và XP của ${targetUser} về **0**.`
          : `✅ Đã trừ **${amount} XP** của ${targetUser}.`
      )
      .addFields(
        { name: "Cấp độ hiện tại", value: `${updated.level}`, inline: true },
        { name: "XP hiện tại", value: `${updated.xp}`, inline: true }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  } catch (error) {
    console.error("Error in /removexp:", error);
    await interaction.reply({
      content: `❌ Có lỗi xảy ra khi cập nhật XP: \`${error.message}\``,
      flags: MessageFlags.Ephemeral,
    }).catch(() => {});
  }
}
