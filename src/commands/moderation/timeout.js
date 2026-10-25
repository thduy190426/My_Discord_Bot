import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } from "discord.js";
import { sendModLog } from "../../utils/modlog.js";

export const data = new SlashCommandBuilder()
  .setName("timeout")
  .setDescription("Put a member in timeout (temporarily disable their ability to interact).")
  .addUserOption(option =>
    option.setName("member")
      .setDescription("Select a member to timeout")
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName("duration")
      .setDescription("Duration of the timeout")
      .setRequired(true)
      .addChoices(
        { name: "60 seconds", value: "60" },
        { name: "5 minutes", value: "300" },
        { name: "10 minutes", value: "600" },
        { name: "1 hour", value: "3600" },
        { name: "1 day", value: "86400" },
        { name: "1 week", value: "604800" }
      )
  )
  .addStringOption(option =>
    option.setName("reason")
      .setDescription("Reason for the timeout")
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const member = interaction.options.getMember("member");
    const duration = parseInt(interaction.options.getString("duration"));
    const reason = interaction.options.getString("reason") || "No reason provided";

    if (!member) {
      return await interaction.editReply("❌ **Không thể tìm thấy thành viên!**");
    }

    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      return await interaction.editReply("❌ **Bot không có quyền timeout thành viên!**");
    }

    if (member.id === interaction.guild.ownerId) {
      return await interaction.editReply("❌ **Không thể timeout chủ server!**");
    }

    if (member.id === interaction.user.id) {
      return await interaction.editReply("❌ **Bạn không thể tự timeout chính mình!**");
    }

    if (member.user.bot) {
      return await interaction.editReply("❌ **Không thể timeout bot!**");
    }

    if (interaction.member.roles.highest.position <= member.roles.highest.position) {
      return await interaction.editReply("❌ **Bạn không thể timeout người có role cao hơn hoặc bằng role của mình!**");
    }

    if (member.isCommunicationDisabled()) {
      return await interaction.editReply(`❌ **${member.user.tag}** hiện đang bị timeout rồi!`);
    }

    const msDuration = duration * 1000;
    
    const durationText = {
      60: "60 giây",
      300: "5 phút",
      600: "10 phút",
      3600: "1 giờ",
      86400: "1 ngày",
      604800: "1 tuần"
    }[duration];

    try {
      await member.send(
        `Bạn đã bị timeout trong **${interaction.guild.name}**.\n` +
        `**Thời gian:** ${durationText}\n` +
        `**Lý do:** ${reason}\n` +
        `**Hết hạn:** <t:${Math.floor((Date.now() + msDuration) / 1000)}:F>`
      );
    } catch {
      console.log(`Could not DM ${member.user.tag}`);
    }

    await member.timeout(msDuration, `Timeout by ${interaction.user.tag} | ${reason}`);

    const embed = new EmbedBuilder()
      .setTitle("⏳ Timeout Issued")
      .setColor("#FFA500")
      .setDescription(`**${member.user.tag}** đã bị timeout.`)
      .addFields(
        { name: "Thời gian", value: durationText, inline: true },
        { name: "Lý do", value: reason, inline: true },
        { name: "Người thực hiện", value: interaction.user.tag, inline: true },
        { name: "Hết hạn", value: `<t:${Math.floor((Date.now() + msDuration) / 1000)}:R>`, inline: true }
      )
      .setFooter({ text: `User ID: ${member.id}` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
    await sendModLog(interaction.client, interaction.guild.id, embed);

  } catch (error) {
    console.error("Error in /timeout:", error);
    const errorMsg = "❌ **Đã xảy ra lỗi khi thực hiện lệnh timeout!**";
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: errorMsg, embeds: [] });
    } else {
      await interaction.reply({ content: errorMsg, flags: MessageFlags.Ephemeral });
    }
  }
}
