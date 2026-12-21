import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  ChannelType,
  MessageFlags,
} from "discord.js";
import {
  getLevelConfig,
  setLevelRole,
  removeLevelRole,
  toggleIgnoredXPChannel,
} from "../../utils/levelConfig.js";

export const data = new SlashCommandBuilder()
  .setName("levelrole")
  .setDescription("Manage automatic role rewards on level-up and XP ignored channels.")
  .addSubcommand(sub =>
    sub
      .setName("add")
      .setDescription("Assign a role reward when a member reaches a level.")
      .addIntegerOption(opt =>
        opt.setName("level").setDescription("Target level.").setRequired(true).setMinValue(1).setMaxValue(1000)
      )
      .addRoleOption(opt =>
        opt.setName("role").setDescription("Role to reward.").setRequired(true)
      )
  )
  .addSubcommand(sub =>
    sub
      .setName("remove")
      .setDescription("Remove a level role reward.")
      .addIntegerOption(opt =>
        opt.setName("level").setDescription("Level to remove reward from.").setRequired(true).setMinValue(1)
      )
  )
  .addSubcommand(sub =>
    sub.setName("list").setDescription("List all configured level role rewards and ignored XP channels.")
  )
  .addSubcommand(sub =>
    sub
      .setName("ignorechannel")
      .setDescription("Toggle ignoring a channel from earning XP.")
      .addChannelOption(opt =>
        opt
          .setName("channel")
          .setDescription("Channel to ignore/unignore for XP.")
          .addChannelTypes(ChannelType.GuildText, ChannelType.GuildVoice)
          .setRequired(true)
      )
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles);

export async function execute(interaction) {
  try {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guildId;

    if (sub === "add") {
      const level = interaction.options.getInteger("level");
      const role = interaction.options.getRole("role");
      const botMember = interaction.guild.members.me;

      if (role.managed || role.id === guildId) {
        return await interaction.reply({
          content: "❌ Không thể dùng role `@everyone` hoặc role tích hợp!",
          flags: MessageFlags.Ephemeral,
        });
      }
      if (botMember.roles.highest.comparePositionTo(role) <= 0) {
        return await interaction.reply({
          content: "❌ Role này cao hơn hoặc bằng role cao nhất của bot!",
          flags: MessageFlags.Ephemeral,
        });
      }

      await setLevelRole(guildId, level, role.id);
      return await interaction.reply({
        content: `✅ Thành viên đạt **Cấp độ ${level}** sẽ tự động nhận role ${role}!`,
        flags: MessageFlags.Ephemeral,
      });
    }

    if (sub === "remove") {
      const level = interaction.options.getInteger("level");
      const removed = await removeLevelRole(guildId, level);
      return await interaction.reply({
        content: removed
          ? `✅ Đã xóa phần thưởng role cho **Cấp độ ${level}**.`
          : `❌ Không tìm thấy phần thưởng role nào ở **Cấp độ ${level}**.`,
        flags: MessageFlags.Ephemeral,
      });
    }

    if (sub === "ignorechannel") {
      const channel = interaction.options.getChannel("channel");
      const added = await toggleIgnoredXPChannel(guildId, channel.id);
      return await interaction.reply({
        content: added
          ? `✅ Đã **tắt tính XP** trong kênh ${channel}.`
          : `✅ Đã **bật lại tính XP** trong kênh ${channel}.`,
        flags: MessageFlags.Ephemeral,
      });
    }

    if (sub === "list") {
      const cfg = getLevelConfig(guildId);
      const roleLines = cfg.roles.length
        ? cfg.roles.map(r => `• **Level ${r.level}** → <@&${r.roleId}>`).join("\n")
        : "_Chưa cấu hình role thưởng nào._";
      const chanLines = cfg.ignoredChannels.length
        ? cfg.ignoredChannels.map(id => `<#${id}>`).join(", ")
        : "_Không có kênh nào bị chặn XP._";

      const embed = new EmbedBuilder()
        .setColor("#FFD700")
        .setTitle("⭐ Cấu hình Level Role & Kênh XP")
        .addFields(
          { name: "Phần thưởng Role theo cấp", value: roleLines.slice(0, 1024), inline: false },
          { name: "Kênh không tính XP", value: chanLines.slice(0, 1024), inline: false }
        )
        .setTimestamp();
      return await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }
  } catch (error) {
    console.error("Error in /levelrole:", error);
    await interaction.reply({
      content: `❌ Lỗi: \`${error.message}\``,
      flags: MessageFlags.Ephemeral,
    }).catch(() => {});
  }
}
