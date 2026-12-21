import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  MessageFlags,
} from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("rolepanel")
  .setDescription("Post a self-role button panel so members can pick or remove roles (1-5 roles).")
  .addStringOption(opt =>
    opt.setName("title").setDescription("Panel title.").setRequired(true).setMaxLength(200)
  )
  .addRoleOption(opt =>
    opt.setName("role1").setDescription("Role 1.").setRequired(true)
  )
  .addRoleOption(opt =>
    opt.setName("role2").setDescription("Role 2 (optional).").setRequired(false)
  )
  .addRoleOption(opt =>
    opt.setName("role3").setDescription("Role 3 (optional).").setRequired(false)
  )
  .addRoleOption(opt =>
    opt.setName("role4").setDescription("Role 4 (optional).").setRequired(false)
  )
  .addRoleOption(opt =>
    opt.setName("role5").setDescription("Role 5 (optional).").setRequired(false)
  )
  .addStringOption(opt =>
    opt.setName("description").setDescription("Optional description text.").setRequired(false).setMaxLength(1000)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles);

export async function execute(interaction) {
  try {
    const botMember = interaction.guild.members.me;
    if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return await interaction.reply({
        content: "❌ Bot không có quyền **Quản lý vai trò (Manage Roles)**!",
        flags: MessageFlags.Ephemeral,
      });
    }

    const title = interaction.options.getString("title");
    const description =
      interaction.options.getString("description") ||
      "Nhấn vào các nút bên dưới để **nhận** hoặc **gỡ** vai trò tương ứng.";

    const rawRoles = [
      interaction.options.getRole("role1"),
      interaction.options.getRole("role2"),
      interaction.options.getRole("role3"),
      interaction.options.getRole("role4"),
      interaction.options.getRole("role5"),
    ].filter(Boolean);

    // Deduplicate by role ID
    const roles = [];
    const seen = new Set();
    for (const r of rawRoles) {
      if (seen.has(r.id)) continue;
      seen.add(r.id);
      if (r.managed || r.id === interaction.guildId) {
        return await interaction.reply({
          content: `❌ Không thể đưa role **${r.name}** (@everyone hoặc role tích hợp) vào bảng chọn!`,
          flags: MessageFlags.Ephemeral,
        });
      }
      if (botMember.roles.highest.comparePositionTo(r) <= 0) {
        return await interaction.reply({
          content: `❌ Role **${r.name}** cao hơn hoặc bằng role cao nhất của bot!`,
          flags: MessageFlags.Ephemeral,
        });
      }
      roles.push(r);
    }

    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle(`🎭 ${title}`)
      .setDescription(`${description}\n\n${roles.map(r => `• ${r}`).join("\n")}`)
      .setFooter({ text: "Nhấn lại cùng một nút để gỡ role." })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      roles.map(r =>
        new ButtonBuilder()
          .setCustomId(`selfrole_${r.id}`)
          .setLabel(r.name.slice(0, 80))
          .setStyle(ButtonStyle.Secondary)
      )
    );

    await interaction.channel.send({ embeds: [embed], components: [row] });
    await interaction.reply({
      content: `✅ Đã tạo bảng tự chọn vai trò với **${roles.length}** role!`,
      flags: MessageFlags.Ephemeral,
    });
  } catch (error) {
    console.error("Error in /rolepanel:", error);
    await interaction.reply({
      content: `❌ Không thể tạo bảng role: \`${error.message}\``,
      flags: MessageFlags.Ephemeral,
    }).catch(() => {});
  }
}
