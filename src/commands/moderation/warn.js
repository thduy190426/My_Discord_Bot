import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } from "discord.js";
import { sendModLog } from "../../utils/modlog.js";
import { addWarning } from "../../utils/warnings.js";

export const data = new SlashCommandBuilder()
  .setName("warn")
  .setDescription("Warn a member for violating server rules.")
  .addUserOption(option =>
    option.setName("member")
      .setDescription("Select a member to warn")
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName("reason")
      .setDescription("Reason for the warning")
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const member = interaction.options.getMember("member");
    const reason = interaction.options.getString("reason");

    if (!member) {
      return await interaction.editReply("❌ **Không thể tìm thấy thành viên!**");
    }

    if (member.id === interaction.guild.ownerId) {
      return await interaction.editReply("❌ **Không thể cảnh cáo chủ server!**");
    }

    if (member.id === interaction.user.id) {
      return await interaction.editReply("❌ **Bạn không thể tự cảnh cáo chính mình!**");
    }

    if (member.user.bot) {
      return await interaction.editReply("❌ **Không thể cảnh cáo bot!**");
    }

    if (interaction.member.roles.highest.position <= member.roles.highest.position) {
      return await interaction.editReply("❌ **Bạn không thể cảnh cáo người có role cao hơn hoặc bằng role của mình!**");
    }

    const warnCount = addWarning(interaction.guild.id, member.id, reason, interaction.user.id);

    try {
      await member.send(
        `Bạn đã nhận một cảnh cáo trong **${interaction.guild.name}**.\n` +
        `**Lý do:** ${reason}\n` +
        `Đây là cảnh cáo thứ **#${warnCount}** của bạn.`
      );
    } catch {
      console.log(`Could not DM ${member.user.tag}`);
    }

    const embed = new EmbedBuilder()
      .setTitle("⚠️ Warning Issued")
      .setColor("#FFA500")
      .setDescription(`**${member.user.tag}** đã bị cảnh cáo.`)
      .addFields(
        { name: "Số lần cảnh cáo", value: `${warnCount}`, inline: true },
        { name: "Lý do", value: reason, inline: false },
        { name: "Người thực hiện", value: interaction.user.tag, inline: true },
        { name: "Ngày giờ", value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
      )
      .setFooter({ text: `User ID: ${member.id}` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
    await sendModLog(interaction.client, interaction.guild.id, embed);

  } catch (error) {
    console.error("Error in /warn:", error);

    const errorMsg = "❌ **Đã xảy ra lỗi khi cảnh cáo thành viên!**";
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: errorMsg, embeds: [] });
    } else {
      await interaction.reply({ content: errorMsg, flags: MessageFlags.Ephemeral });
    }
  }
}
