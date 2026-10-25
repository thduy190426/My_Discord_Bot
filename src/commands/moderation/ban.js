import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } from "discord.js";
import { sendModLog } from "../../utils/modlog.js";

export const data = new SlashCommandBuilder()
  .setName("ban")
  .setDescription("Ban a member from the server.")
  .addUserOption(option =>
    option.setName("member")
      .setDescription("Select a member to ban")
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName("reason")
      .setDescription("Reason (optional)")
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const member = interaction.options.getMember("member");
    const reason = interaction.options.getString("reason") || "No reason provided";

    if (!member) {
      return await interaction.editReply("❌ **Không thể tìm thấy thành viên!**");
    }

    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.BanMembers)) {
      return await interaction.editReply("❌ **Bot không có quyền ban thành viên!**");
    }

    if (member.id === interaction.guild.ownerId) {
      return await interaction.editReply("❌ **Không thể ban chủ server!**");
    }

    if (member.id === interaction.user.id) {
      return await interaction.editReply("❌ **Bạn không thể tự ban chính mình!**");
    }

    if (!member.bannable) {
      return await interaction.editReply("❌ **Không thể ban người này vì role của họ cao hơn hoặc bằng role của bot!**");
    }

    if (interaction.member.roles.highest.position <= member.roles.highest.position) {
      return await interaction.editReply("❌ **Bạn không thể ban người có role cao hơn hoặc bằng role của mình!**");
    }

    const confirmButton = new ButtonBuilder()
      .setCustomId('confirm_ban')
      .setLabel('Xác nhận Ban')
      .setStyle(ButtonStyle.Danger);

    const cancelButton = new ButtonBuilder()
      .setCustomId('cancel_ban')
      .setLabel('Hủy')
      .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder().addComponents(confirmButton, cancelButton);

    const response = await interaction.editReply({
      content: `⚠️ Bạn có chắc chắn muốn ban **${member.user.tag}**?\n**Lý do:** ${reason}`,
      components: [row]
    });

    const collector = response.createMessageComponentCollector({ 
      componentType: ComponentType.Button, 
      time: 15000 
    });

    collector.on('collect', async i => {
      if (i.user.id !== interaction.user.id) {
        await i.reply({ content: 'Bạn không thể sử dụng nút này!', flags: MessageFlags.Ephemeral });
        return;
      }

      if (i.customId === 'confirm_ban') {
        try {
          await member.send(
            `Bạn đã bị ban khỏi **${interaction.guild.name}**.\n` +
            `**Lý do:** ${reason}`
          ).catch(() => console.log(`Could not DM ${member.user.tag}`));

          await member.ban({ reason: `Banned by ${interaction.user.tag} | ${reason}` });
          
          await i.update({
            content: `✅ **Đã ban thành công ${member.user.tag}!**\n**Lý do:** ${reason}`,
            components: []
          });

          const logEmbed = new EmbedBuilder()
            .setTitle("🔨 Member Banned")
            .setColor("#ED4245")
            .addFields(
              { name: "User", value: `${member.user.tag} (${member.id})`, inline: true },
              { name: "Moderator", value: interaction.user.tag, inline: true },
              { name: "Reason", value: reason }
            )
            .setTimestamp();
          await sendModLog(interaction.client, interaction.guild.id, logEmbed);
        } catch (error) {
          console.error(error);
          await i.update({ content: '❌ **Đã xảy ra lỗi khi thực hiện lệnh ban!**', components: [] });
        }
      } else if (i.customId === 'cancel_ban') {
        await i.update({ content: '✅ **Đã hủy thao tác ban.**', components: [] });
      }
    });

    collector.on('end', async (collected, reason) => {
      if (reason === 'time') {
        await interaction.editReply({ content: '⏳ **Hết thời gian xác nhận, lệnh ban đã bị hủy.**', components: [] }).catch(() => {});
      }
    });

  } catch (error) {
    console.error("Error in /ban:", error);
    const errorMsg = "❌ **Đã xảy ra lỗi khi gọi lệnh ban!**";
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: errorMsg, components: [] });
    } else {
      await interaction.reply({ content: errorMsg, flags: MessageFlags.Ephemeral });
    }
  }
}
