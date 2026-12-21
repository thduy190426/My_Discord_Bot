import {
  MessageFlags,
  ChannelType,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} from "discord.js";
import {
  sanitizeTicketSlug,
  registerTicket,
  unregisterTicket,
  canCloseTicket,
  archiveTicketTranscript,
} from "../utils/tickets.js";

export default {
  name: "interactionCreate",
  async execute(interaction) {
    if (interaction.isAutocomplete()) {
      const command = interaction.client.commands.get(interaction.commandName);
      if (command && typeof command.autocomplete === "function") {
        try {
          await command.autocomplete(interaction);
        } catch (err) {
          console.error(`Error in autocomplete for /${interaction.commandName}:`, err);
        }
      }
      return;
    }

    if (interaction.isChatInputCommand()) {
      const command = interaction.client.commands.get(interaction.commandName);
      if (!command) {
        return interaction.reply({
          content: "**Không tìm thấy lệnh này!**",
          flags: MessageFlags.Ephemeral,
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
            flags: MessageFlags.Ephemeral,
          }).catch(() => {});
        } else {
          await interaction.reply({
            content: errorMsg,
            flags: MessageFlags.Ephemeral,
          }).catch(() => {});
        }
      }
      return;
    }

    if (interaction.isButton()) {
      // Self-role panel buttons
      if (interaction.customId.startsWith("selfrole_")) {
        const roleId = interaction.customId.replace("selfrole_", "");
        try {
          const role = interaction.guild.roles.cache.get(roleId);
          if (!role) {
            return await interaction.reply({
              content: "❌ Vai trò này không còn tồn tại trong server.",
              flags: MessageFlags.Ephemeral,
            });
          }

          const botMember = interaction.guild.members.me;
          if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles) || botMember.roles.highest.comparePositionTo(role) <= 0) {
            return await interaction.reply({
              content: "❌ Bot hiện không đủ quyền để gán/gỡ vai trò này.",
              flags: MessageFlags.Ephemeral,
            });
          }

          const member = interaction.member;
          if (member.roles.cache.has(roleId)) {
            await member.roles.remove(role, "Self-role panel toggle");
            return await interaction.reply({
              content: `✅ Đã **gỡ** vai trò ${role} khỏi bạn.`,
              flags: MessageFlags.Ephemeral,
            });
          } else {
            await member.roles.add(role, "Self-role panel toggle");
            return await interaction.reply({
              content: `✅ Đã **nhận** vai trò ${role}!`,
              flags: MessageFlags.Ephemeral,
            });
          }
        } catch (err) {
          console.error("Error in selfrole button:", err);
          return await interaction.reply({
            content: `❌ Không thể cập nhật vai trò: \`${err.message}\``,
            flags: MessageFlags.Ephemeral,
          }).catch(() => {});
        }
      }

      if (interaction.customId === "ticket_open") {
        const slug = sanitizeTicketSlug(interaction.user.username);
        const ticketChannelName = `ticket-${slug}`;

        const existingChannel = interaction.guild.channels.cache.find(
          c => c.topic?.includes(`[TICKET:${interaction.user.id}]`) || c.name === ticketChannelName
        );
        if (existingChannel) {
          return interaction.reply({
            content: `**Bạn đã có một ticket đang mở tại <#${existingChannel.id}>!**`,
            flags: MessageFlags.Ephemeral,
          });
        }

        try {
          const channel = await interaction.guild.channels.create({
            name: ticketChannelName,
            type: ChannelType.GuildText,
            topic: `Support ticket for ${interaction.user.tag} [TICKET:${interaction.user.id}]`,
            permissionOverwrites: [
              {
                id: interaction.guild.id,
                deny: [PermissionFlagsBits.ViewChannel],
              },
              {
                id: interaction.user.id,
                allow: [
                  PermissionFlagsBits.ViewChannel,
                  PermissionFlagsBits.SendMessages,
                  PermissionFlagsBits.ReadMessageHistory,
                ],
              },
            ],
          });

          await registerTicket(channel.id, {
            guildId: interaction.guild.id,
            ownerId: interaction.user.id,
          });

          await interaction.reply({
            content: `**Đã tạo ticket: <#${channel.id}>**`,
            flags: MessageFlags.Ephemeral,
          });

          const embed = new EmbedBuilder()
            .setColor("#2B2D31")
            .setTitle("Ticket Mới")
            .setDescription(
              `Xin chào <@${interaction.user.id}>, vui lòng mô tả vấn đề của bạn ở đây.\nĐội ngũ quản trị viên sẽ hỗ trợ bạn sớm nhất có thể.`
            );

          const closeButton = new ButtonBuilder()
            .setCustomId("ticket_close")
            .setLabel("Đóng Ticket")
            .setStyle(ButtonStyle.Danger);

          const row = new ActionRowBuilder().addComponents(closeButton);

          await channel.send({
            content: `<@${interaction.user.id}>`,
            embeds: [embed],
            components: [row],
          });
        } catch (err) {
          console.error("Error creating ticket channel:", err);
          await interaction.reply({
            content: "**Đã xảy ra lỗi khi tạo ticket!**",
            flags: MessageFlags.Ephemeral,
          }).catch(() => {});
        }
      } else if (interaction.customId === "ticket_close") {
        if (!canCloseTicket(interaction.member, interaction.channel)) {
          return interaction.reply({
            content: "❌ **Chỉ chủ ticket hoặc Quản trị viên (có quyền Quản lý kênh) mới có thể đóng ticket này!**",
            flags: MessageFlags.Ephemeral,
          });
        }

        try {
          await interaction.reply({ content: "**Đang lưu transcript và đóng ticket trong 3 giây...**" });
          await archiveTicketTranscript(interaction.client, interaction.channel, interaction.user);
          await unregisterTicket(interaction.channel.id);

          setTimeout(() => {
            interaction.channel.delete().catch(console.error);
          }, 3000);
        } catch (err) {
          console.error("Error closing ticket channel:", err);
        }
      }
    }
  },
};
