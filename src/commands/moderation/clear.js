import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } from "discord.js";
import { sendModLog } from "../../utils/modlog.js";

const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

export const data = new SlashCommandBuilder()
  .setName("clear")
  .setDescription("Delete messages from the channel.")
  .addSubcommand(sub =>
    sub
      .setName("amount")
      .setDescription("Delete a specified number of recent messages (1-100).")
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
  )
  .addSubcommand(sub =>
    sub
      .setName("all")
      .setDescription("Delete ALL messages in this channel from start to end.")
      .addUserOption(option =>
        option
          .setName("user")
          .setDescription("Only delete messages from this user (optional).")
          .setRequired(false)
      )
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages);

export async function clearAllMessages(channel, targetUser = null, onProgress = null) {
  let totalDeleted = 0;
  let lastId = null;
  let lastReported = 0;

  while (true) {
    const fetchOptions = { limit: 100 };
    if (lastId) fetchOptions.before = lastId;

    const fetched = await channel.messages.fetch(fetchOptions);
    if (!fetched || fetched.size === 0) break;

    lastId = fetched.last().id;

    const candidates = targetUser
      ? fetched.filter(msg => msg.author?.id === targetUser.id)
      : fetched;

    if (candidates.size === 0) {
      if (fetched.size < 100) break;
      continue;
    }

    const now = Date.now();
    const recentMessages = candidates.filter(msg => now - msg.createdTimestamp < FOURTEEN_DAYS_MS);
    const oldMessages = candidates.filter(msg => now - msg.createdTimestamp >= FOURTEEN_DAYS_MS);

    if (recentMessages.size >= 2) {
      const deleted = await channel.bulkDelete(recentMessages, true);
      totalDeleted += deleted.size;
    } else if (recentMessages.size === 1) {
      const msg = recentMessages.first();
      try {
        await msg.delete();
        totalDeleted += 1;
      } catch (err) {
        console.warn(`[Clear] Không thể xóa tin nhắn ${msg.id}:`, err.message);
      }
    }

    for (const msg of oldMessages.values()) {
      try {
        await msg.delete();
        totalDeleted += 1;
        if (onProgress && totalDeleted - lastReported >= 25) {
          lastReported = totalDeleted;
          await onProgress(totalDeleted);
        }
      } catch (err) {
        console.warn(`[Clear] Không thể xóa tin nhắn cũ ${msg.id}:`, err.message);
      }
    }

    if (onProgress && totalDeleted - lastReported >= 25) {
      lastReported = totalDeleted;
      await onProgress(totalDeleted);
    }

    if (fetched.size < 100) break;
  }

  return totalDeleted;
}

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const subcommand = interaction.options.getSubcommand();
    const clearAll = subcommand === "all";
    const amount = clearAll ? null : interaction.options.getInteger("amount");
    const targetUser = interaction.options.getUser("user");

    const botPerms = interaction.channel.permissionsFor(interaction.guild.members.me);
    if (!botPerms?.has(PermissionFlagsBits.ManageMessages) || !botPerms?.has(PermissionFlagsBits.ReadMessageHistory)) {
      return await interaction.editReply("❌ **Bot không có quyền Quản lý tin nhắn (Manage Messages) hoặc Đọc lịch sử tin nhắn (Read Message History) trong kênh này!**");
    }

    let messagesToDelete = null;
    if (!clearAll) {
      const fetchLimit = targetUser ? 100 : amount;
      let messages = await interaction.channel.messages.fetch({ limit: fetchLimit });

      if (targetUser) {
        messages = messages.filter(msg => msg.author.id === targetUser.id);
      }

      const now = Date.now();
      messages = messages.filter(msg => now - msg.createdTimestamp < FOURTEEN_DAYS_MS);

      if (messages.size > amount) {
        const limited = [...messages.values()].slice(0, amount);
        messages = messages.filter(msg => limited.some(m => m.id === msg.id));
      }

      if (messages.size === 0) {
        return await interaction.editReply("❌ **Không tìm thấy tin nhắn nào để xóa! (Tin nhắn phải mới hơn 14 ngày, hoặc hãy chọn `all: True` để xóa cả tin nhắn cũ)**");
      }

      messagesToDelete = messages;
    }

    const confirmButton = new ButtonBuilder()
      .setCustomId("confirm_clear")
      .setLabel(clearAll ? "Xác nhận XÓA TẤT CẢ" : "Xác nhận Xóa")
      .setStyle(ButtonStyle.Danger);

    const cancelButton = new ButtonBuilder()
      .setCustomId("cancel_clear")
      .setLabel("Hủy")
      .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder().addComponents(confirmButton, cancelButton);

    const confirmText = clearAll
      ? `⚠️ Bạn có chắc chắn muốn **XÓA TOÀN BỘ** tin nhắn trong kênh <#${interaction.channel.id}>${targetUser ? ` từ **${targetUser.tag}**` : ""} (bao gồm cả tin nhắn cũ hơn 14 ngày)?\n_Hành động này không thể hoàn tác!_`
      : `⚠️ Bạn có chắc chắn muốn xóa **${messagesToDelete.size}** tin nhắn${targetUser ? ` từ **${targetUser.tag}**` : ""} không?`;

    const response = await interaction.editReply({
      content: confirmText,
      components: [row]
    });

    const collector = response.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 15000
    });

    collector.on("collect", async i => {
      if (i.user.id !== interaction.user.id) {
        await i.reply({ content: "Bạn không thể sử dụng nút này!", flags: MessageFlags.Ephemeral });
        return;
      }

      collector.stop("handled");

      if (i.customId === "confirm_clear") {
        try {
          let deletedCount = 0;

          if (clearAll) {
            await i.update({
              content: `⏳ **Đang tiến hành xóa toàn bộ tin nhắn trong <#${interaction.channel.id}>... Vui lòng chờ.**`,
              components: []
            });

            deletedCount = await clearAllMessages(interaction.channel, targetUser, async count => {
              await interaction.editReply({
                content: `⏳ **Đang xóa tin nhắn trong <#${interaction.channel.id}>... Đã xóa ${count} tin nhắn.**`,
                components: []
              }).catch(() => {});
            });

            await interaction.editReply({
              content: deletedCount > 0
                ? `✅ **Đã xóa xong! Tổng cộng đã xóa ${deletedCount} tin nhắn${targetUser ? ` từ ${targetUser.tag}` : ""} trong kênh <#${interaction.channel.id}>.**`
                : `ℹ️ **Không có tin nhắn nào${targetUser ? ` từ ${targetUser.tag}` : ""} để xóa trong kênh <#${interaction.channel.id}>.**`,
              components: []
            });
          } else {
            const deletedMessages = await interaction.channel.bulkDelete(messagesToDelete, true);
            deletedCount = deletedMessages.size;

            await i.update({
              content: targetUser
                ? `✅ **Đã xóa thành công ${deletedCount} tin nhắn từ ${targetUser.tag}!**`
                : `✅ **Đã xóa thành công ${deletedCount} tin nhắn!**`,
              components: []
            });
          }

          if (deletedCount > 0) {
            const logEmbed = new EmbedBuilder()
              .setTitle("🧹 Messages Cleared")
              .setColor("#3498DB")
              .addFields(
                { name: "Channel", value: `<#${interaction.channel.id}>`, inline: true },
                { name: "Moderator", value: interaction.user.tag, inline: true },
                { name: "Amount", value: clearAll ? `${deletedCount} messages (All)` : `${deletedCount} messages` }
              )
              .setTimestamp();
            if (targetUser) logEmbed.addFields({ name: "Target User", value: `${targetUser.tag}` });
            await sendModLog(interaction.client, interaction.guild.id, logEmbed);
          }
        } catch (error) {
          console.error(error);
          if (clearAll) {
            await interaction.editReply({ content: "❌ **Đã xảy ra lỗi khi xóa tin nhắn!**", components: [] }).catch(() => {});
          } else {
            await i.update({ content: "❌ **Đã xảy ra lỗi khi xóa tin nhắn!**", components: [] }).catch(() => {});
          }
        }
      } else if (i.customId === "cancel_clear") {
        await i.update({ content: "✅ **Đã hủy thao tác xóa tin nhắn.**", components: [] });
      }
    });

    collector.on("end", async (collected, reason) => {
      if (reason === "time") {
        await interaction.editReply({ content: "⏳ **Hết thời gian xác nhận, lệnh xóa tin nhắn đã bị hủy.**", components: [] }).catch(() => {});
      }
    });

  } catch (error) {
    console.error("Error in /clear:", error);
    const errorMsg = "❌ **Đã xảy ra lỗi khi thực hiện lệnh xóa tin nhắn!**";
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: errorMsg, components: [] }).catch(() => {});
    } else {
      await interaction.reply({ content: errorMsg, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
