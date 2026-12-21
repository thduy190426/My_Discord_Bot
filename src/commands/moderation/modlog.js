import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags, EmbedBuilder } from "discord.js";
import { getModlogConfig, saveModlogConfig } from "../../utils/modlog.js";

export const data = new SlashCommandBuilder()
  .setName("modlog")
  .setDescription("View or disable the moderation log channel configuration.")
  .addSubcommand(sub =>
    sub.setName("status").setDescription("Show the currently configured modlog channel.")
  )
  .addSubcommand(sub =>
    sub.setName("disable").setDescription("Disable moderation logging for this server.")
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);

export async function execute(interaction) {
  try {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guildId;
    const config = getModlogConfig();

    if (sub === "status") {
      const channelId = config[guildId];
      const embed = new EmbedBuilder()
        .setColor(channelId ? "#57F287" : "#99AAB5")
        .setTitle("📋 Cấu hình Modlog")
        .setDescription(
          channelId
            ? `✅ Kênh ghi nhật ký hiện tại: <#${channelId}>\n_Dùng \`/setmodlog\` để đổi kênh hoặc \`/modlog disable\` để tắt._`
            : "ℹ️ Server chưa cấu hình kênh Modlog.\n_Dùng `/setmodlog channel:<#kênh>` để bật._"
        )
        .setTimestamp();
      return await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }

    if (sub === "disable") {
      if (!config[guildId]) {
        return await interaction.reply({
          content: "ℹ️ Modlog hiện chưa được bật cho server này.",
          flags: MessageFlags.Ephemeral,
        });
      }
      delete config[guildId];
      await saveModlogConfig(config);
      return await interaction.reply({
        content: "✅ Đã **tắt** kênh nhật ký Modlog cho server này.",
        flags: MessageFlags.Ephemeral,
      });
    }
  } catch (error) {
    console.error("Error in /modlog:", error);
    await interaction.reply({
      content: `❌ Lỗi: \`${error.message}\``,
      flags: MessageFlags.Ephemeral,
    }).catch(() => {});
  }
}
