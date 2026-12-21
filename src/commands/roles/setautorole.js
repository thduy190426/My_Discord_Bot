import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";
import { getAutoRole, setAutoRole } from "../../utils/autorole.js";

export const data = new SlashCommandBuilder()
  .setName("setautorole")
  .setDescription("Automatically assign a role when new members join the server.")
  .addRoleOption(opt =>
    opt
      .setName("role")
      .setDescription("Role to auto-assign (leave empty with disable: True to turn off).")
      .setRequired(false)
  )
  .addBooleanOption(opt =>
    opt
      .setName("disable")
      .setDescription("Set True to disable auto-role for this server.")
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles);

export async function execute(interaction) {
  try {
    const guildId = interaction.guildId;
    const disable = interaction.options.getBoolean("disable") ?? false;
    const role = interaction.options.getRole("role");

    if (disable) {
      await setAutoRole(guildId, null);
      return await interaction.reply({
        content: "✅ Đã **tắt** chức năng tự động gán role (Auto-Role).",
        flags: MessageFlags.Ephemeral,
      });
    }

    if (!role) {
      const currentId = getAutoRole(guildId);
      return await interaction.reply({
        content: currentId
          ? `ℹ️ Auto-Role hiện tại: <@&${currentId}>. (Chọn \`role\` mới để đổi hoặc \`disable: True\` để tắt).`
          : "ℹ️ Server chưa bật Auto-Role. Hãy chọn `role` để bật.",
        flags: MessageFlags.Ephemeral,
      });
    }

    const botMember = interaction.guild.members.me;
    if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return await interaction.reply({
        content: "❌ Bot không có quyền **Quản lý vai trò (Manage Roles)**!",
        flags: MessageFlags.Ephemeral,
      });
    }

    if (role.managed || role.id === interaction.guildId) {
      return await interaction.reply({
        content: "❌ Không thể chọn role `@everyone` hoặc role được quản lý bởi bot/tích hợp!",
        flags: MessageFlags.Ephemeral,
      });
    }

    if (botMember.roles.highest.comparePositionTo(role) <= 0) {
      return await interaction.reply({
        content: "❌ Role này cao hơn hoặc bằng role cao nhất của bot! Hãy kéo role của bot lên trên role này.",
        flags: MessageFlags.Ephemeral,
      });
    }

    await setAutoRole(guildId, role.id);
    await interaction.reply({
      content: `✅ Đã đặt Auto-Role thành ${role}. Thành viên mới vào server sẽ tự động nhận role này!`,
      flags: MessageFlags.Ephemeral,
    });
  } catch (error) {
    console.error("Error in /setautorole:", error);
    await interaction.reply({
      content: `❌ Lỗi: \`${error.message}\``,
      flags: MessageFlags.Ephemeral,
    }).catch(() => {});
  }
}
