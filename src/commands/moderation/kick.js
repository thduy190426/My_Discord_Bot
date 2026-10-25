import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } from "discord.js";
import { sendModLog } from "../../utils/modlog.js";

export const data = new SlashCommandBuilder()
  .setName("kick")
  .setDescription("Kick a member from the server.")
  .addUserOption(option =>
    option.setName("member")
      .setDescription("Select a member to kick.")
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName("reason")
      .setDescription("Reason (optional)")
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const member = interaction.options.getMember("member");
    const reason = interaction.options.getString("reason") || "No reason provided";

    if (!member) {
      return await interaction.editReply("❌ **Không thể tìm thấy thành viên!**");
    }

    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.KickMembers)) {
      return await interaction.editReply("❌ **Bot không có quyền kick thành viên!**");
    }

    if (member.id === interaction.guild.ownerId) {
      return await interaction.editReply("❌ **Không thể kick chủ server!**");
    }

    if (member.id === interaction.user.id) {
      return await interaction.editReply("❌ **Bạn không thể tự kick chính mình!**");
    }

    if (!member.kickable) {
      return await interaction.editReply("❌ **Không thể kick người này vì role của họ cao hơn hoặc bằng role của bot!**");
    }

    if (interaction.member.roles.highest.position <= member.roles.highest.position) {
      return await interaction.editReply("❌ **Bạn không thể kick người có role cao hơn hoặc bằng role của mình!**");
    }

    try {
      await member.send(
        `Bạn đã bị kick khỏi **${interaction.guild.name}**.\n` +
        `**Lý do:** ${reason}`
      );
    } catch {
      console.log(`Could not DM ${member.user.tag}`);
    }

    await member.kick(`Kicked by ${interaction.user.tag} | ${reason}`);
    
    await interaction.editReply(
      `✅ **Đã kick thành công ${member.user.tag}!**\n` +
      `**Lý do:** ${reason}`
    );

    const logEmbed = new EmbedBuilder()
      .setTitle("👢 Member Kicked")
      .setColor("#FEE75C")
      .addFields(
        { name: "User", value: `${member.user.tag} (${member.id})`, inline: true },
        { name: "Moderator", value: interaction.user.tag, inline: true },
        { name: "Reason", value: reason }
      )
      .setTimestamp();
    await sendModLog(interaction.client, interaction.guild.id, logEmbed);
  } catch (error) {
    console.error("Error in /kick:", error);
    const errorMsg = "❌ **Đã xảy ra lỗi khi gọi lệnh kick!**";
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(errorMsg);
    } else {
      await interaction.reply({ content: errorMsg, flags: MessageFlags.Ephemeral });
    }
  }
}
