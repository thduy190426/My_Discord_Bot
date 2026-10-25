import { MessageFlags, ChannelType, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";

export default {
  name: "interactionCreate",
  async execute(interaction) {
    if (interaction.isChatInputCommand()) {
      const command = interaction.client.commands.get(interaction.commandName);
      if (!command) {
        return interaction.reply({
          content: "**Không tìm thấy lệnh này!**",
          flags: MessageFlags.Ephemeral
        });
      }

      try {
        await command.execute(interaction);
      } catch (err) {
        console.error(err);
        const errorMsg = "**Đã xảy ra lỗi khi thực thi lệnh này!**";
        if (interaction.deferred || interaction.replied) {
          await interaction.followUp({
            content: errorMsg,
            flags: MessageFlags.Ephemeral
          });
        } else {
          await interaction.reply({
            content: errorMsg,
            flags: MessageFlags.Ephemeral
          });
        }
      }
    } else if (interaction.isButton()) {
      if (interaction.customId === "ticket_open") {
        const ticketChannelName = `ticket-${interaction.user.username}`;
        
        const existingChannel = interaction.guild.channels.cache.find(c => c.name === ticketChannelName);
        if (existingChannel) {
          return interaction.reply({ content: `**Bạn đã có một ticket đang mở tại <#${existingChannel.id}>!**`, flags: MessageFlags.Ephemeral });
        }

        try {
          const channel = await interaction.guild.channels.create({
            name: ticketChannelName,
            type: ChannelType.GuildText,
            permissionOverwrites: [
              {
                id: interaction.guild.id,
                deny: [PermissionFlagsBits.ViewChannel],
              },
              {
                id: interaction.user.id,
                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
              }
            ],
          });

          await interaction.reply({ content: `**Đã tạo ticket: <#${channel.id}>**`, flags: MessageFlags.Ephemeral });

          const embed = new EmbedBuilder()
            .setColor("#2B2D31")
            .setTitle("Ticket Mới")
            .setDescription(`Xin chào <@${interaction.user.id}>, vui lòng mô tả vấn đề của bạn ở đây.\nĐội ngũ quản trị viên sẽ hỗ trợ bạn sớm nhất có thể.`);

          const closeButton = new ButtonBuilder()
            .setCustomId("ticket_close")
            .setLabel("Đóng Ticket")
            .setStyle(ButtonStyle.Danger);

          const row = new ActionRowBuilder().addComponents(closeButton);

          await channel.send({ content: `<@${interaction.user.id}>`, embeds: [embed], components: [row] });
        } catch (err) {
          console.error("Error creating ticket channel:", err);
          await interaction.reply({ content: "**Đã xảy ra lỗi khi tạo ticket!**", flags: MessageFlags.Ephemeral });
        }
      } else if (interaction.customId === "ticket_close") {
        try {
          await interaction.reply({ content: "**Đang đóng ticket trong 3 giây...**" });
          setTimeout(() => {
            interaction.channel.delete().catch(console.error);
          }, 3000);
        } catch (err) {
          console.error("Error closing ticket channel:", err);
        }
      }
    }
  }
};
