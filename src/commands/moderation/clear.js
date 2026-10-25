import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } from "discord.js";
import { sendModLog } from "../../utils/modlog.js";

export const data = new SlashCommandBuilder()
  .setName("clear")
  .setDescription("Delete a specified number of messages from the channel.")
  .addIntegerOption(option =>
    option
      .setName("amount")
      .setDescription("Number of messages to delete (1-100).")
      .setRequired(true)
      .setMinValue(1)
      .setMaxValue(100)
  )
  .addUserOption(option =>
    option
      .setName("user")
      .setDescription("Only delete messages from this user (optional).")
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const amount = interaction.options.getInteger("amount");
    const targetUser = interaction.options.getUser("user");

    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageMessages)) {
      return await interaction.editReply("❌ **Bot không có quyền quản lý tin nhắn!**");
    }

    let messages = await interaction.channel.messages.fetch({ limit: amount + 1 });

    if (targetUser) {
      messages = messages.filter(msg => msg.author.id === targetUser.id);
    }

    messages = messages.filter(msg => {
      const messageAge = Date.now() - msg.createdTimestamp;
      const fourteenDays = 14 * 24 * 60 * 60 * 1000;
      return messageAge < fourteenDays;
    });

    if (messages.size === 0) {
      return await interaction.editReply("❌ **Không tìm thấy tin nhắn nào để xóa! (Tin nhắn phải mới hơn 14 ngày)**");
    }

    const confirmButton = new ButtonBuilder()
      .setCustomId('confirm_clear')
      .setLabel('Xác nhận Xóa')
      .setStyle(ButtonStyle.Danger);

    const cancelButton = new ButtonBuilder()
      .setCustomId('cancel_clear')
      .setLabel('Hủy')
      .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder().addComponents(confirmButton, cancelButton);

    const response = await interaction.editReply({
      content: `⚠️ Bạn có chắc chắn muốn xóa **${messages.size}** tin nhắn${targetUser ? ` từ **${targetUser.tag}**` : ''} không?`,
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

      if (i.customId === 'confirm_clear') {
        try {
          const deletedMessages = await interaction.channel.bulkDelete(messages, true);

          if (targetUser) {
            await i.update({
              content: `✅ **Đã xóa thành công ${deletedMessages.size} tin nhắn từ ${targetUser.tag}!**`,
              components: []
            });
          } else {
            await i.update({
              content: `✅ **Đã xóa thành công ${deletedMessages.size} tin nhắn!**`,
              components: []
            });
          }

          const logEmbed = new EmbedBuilder()
            .setTitle("🧹 Messages Cleared")
            .setColor("#3498DB")
            .addFields(
              { name: "Channel", value: `<#${interaction.channel.id}>`, inline: true },
              { name: "Moderator", value: interaction.user.tag, inline: true },
              { name: "Amount", value: `${deletedMessages.size} messages` }
            )
            .setTimestamp();
          if (targetUser) logEmbed.addFields({ name: "Target User", value: `${targetUser.tag}` });
          await sendModLog(interaction.client, interaction.guild.id, logEmbed);

        } catch (error) {
          console.error(error);
          await i.update({ content: '❌ **Đã xảy ra lỗi khi xóa tin nhắn!**', components: [] });
        }
      } else if (i.customId === 'cancel_clear') {
        await i.update({ content: '✅ **Đã hủy thao tác xóa tin nhắn.**', components: [] });
      }
    });

    collector.on('end', async (collected, reason) => {
      if (reason === 'time') {
        await interaction.editReply({ content: '⏳ **Hết thời gian xác nhận, lệnh xóa tin nhắn đã bị hủy.**', components: [] }).catch(() => {});
      }
    });

  } catch (error) {
    console.error("Error in /clear:", error);
    const errorMsg = "❌ **Đã xảy ra lỗi khi thực hiện lệnh xóa tin nhắn!**";
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: errorMsg, components: [] });
    } else {
      await interaction.reply({ content: errorMsg, flags: MessageFlags.Ephemeral });
    }
  }
}
