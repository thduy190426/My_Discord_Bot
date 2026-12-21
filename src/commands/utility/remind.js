import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";
import ms from "ms";
import { addReminder, getUserReminders, cancelReminder } from "../../utils/reminders.js";

const MIN_DELAY_MS = 10 * 1000; // 10 seconds
const MAX_DELAY_MS = 365 * 24 * 60 * 60 * 1000; // 1 year
const MAX_ACTIVE_PER_USER = 10;

export const data = new SlashCommandBuilder()
  .setName("remind")
  .setDescription("Set, list, or cancel personal reminders.")
  .addSubcommand(sub =>
    sub
      .setName("set")
      .setDescription("Schedule a reminder (e.g. 10m, 2h, 1d).")
      .addStringOption(opt =>
        opt
          .setName("time")
          .setDescription("Time until reminder (e.g. 30s, 15m, 2h, 1d).")
          .setRequired(true)
      )
      .addStringOption(opt =>
        opt
          .setName("message")
          .setDescription("What should I remind you about?")
          .setRequired(true)
          .setMaxLength(500)
      )
      .addBooleanOption(opt =>
        opt
          .setName("dm")
          .setDescription("Send the reminder via Direct Message (default: current channel).")
          .setRequired(false)
      )
  )
  .addSubcommand(sub =>
    sub
      .setName("list")
      .setDescription("View all of your active reminders.")
  )
  .addSubcommand(sub =>
    sub
      .setName("cancel")
      .setDescription("Cancel an active reminder by its ID.")
      .addStringOption(opt =>
        opt
          .setName("id")
          .setDescription("Reminder ID (from /remind list).")
          .setRequired(true)
      )
  );

export async function execute(interaction) {
  try {
    const sub = interaction.options.getSubcommand();
    const userId = interaction.user.id;

    if (sub === "set") {
      const timeStr = interaction.options.getString("time").trim();
      const message = interaction.options.getString("message").trim();
      const useDM = interaction.options.getBoolean("dm") ?? false;

      const delayMs = ms(timeStr);
      if (typeof delayMs !== "number" || Number.isNaN(delayMs) || delayMs < MIN_DELAY_MS || delayMs > MAX_DELAY_MS) {
        return await interaction.reply({
          content: "❌ Thời gian không hợp lệ! Hãy nhập từ `10s` đến `365d` (ví dụ: `30s`, `15m`, `2h`, `1d`).",
          flags: MessageFlags.Ephemeral,
        });
      }

      const existing = getUserReminders(userId);
      if (existing.length >= MAX_ACTIVE_PER_USER) {
        return await interaction.reply({
          content: `❌ Bạn chỉ có thể đặt tối đa **${MAX_ACTIVE_PER_USER}** lời nhắc cùng lúc. Dùng \`/remind list\` hoặc \`/remind cancel\` để quản lý.`,
          flags: MessageFlags.Ephemeral,
        });
      }

      const reminder = await addReminder(interaction.client, {
        userId,
        guildId: interaction.guildId,
        channelId: interaction.channelId,
        message,
        delayMs,
        useDM,
      });

      const ts = Math.floor(reminder.remindAt / 1000);
      const embed = new EmbedBuilder()
        .setColor("#57F287")
        .setTitle("⏰ Đã đặt lời nhắc!")
        .setDescription(`**Nội dung:** ${message}`)
        .addFields(
          { name: "Thời gian", value: `<t:${ts}:F> (<t:${ts}:R>)`, inline: false },
          { name: "Nơi nhận", value: useDM ? "Tin nhắn riêng (DM)" : `<#${interaction.channelId}>`, inline: true },
          { name: "Mã ID", value: `\`${reminder.id}\``, inline: true }
        )
        .setFooter({ text: "Dùng /remind cancel id:<mã> để hủy lời nhắc này." })
        .setTimestamp();

      return await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }

    if (sub === "list") {
      const list = getUserReminders(userId);
      if (list.length === 0) {
        return await interaction.reply({
          content: "ℹ️ Bạn hiện không có lời nhắc nào đang chờ.",
          flags: MessageFlags.Ephemeral,
        });
      }

      const embed = new EmbedBuilder()
        .setColor("#5865F2")
        .setTitle(`⏰ Lời nhắc đang chờ (${list.length})`)
        .setDescription(
          list
            .map(r => {
              const ts = Math.floor(r.remindAt / 1000);
              const target = r.useDM ? "DM" : `<#${r.channelId}>`;
              const preview = r.message.length > 80 ? `${r.message.slice(0, 77)}...` : r.message;
              return `• **ID \`${r.id}\`** — <t:${ts}:R> (${target})\n  > ${preview}`;
            })
            .join("\n\n")
        )
        .setFooter({ text: "Dùng /remind cancel id:<mã> để hủy." })
        .setTimestamp();

      return await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }

    if (sub === "cancel") {
      const id = interaction.options.getString("id").trim().toLowerCase();
      const removed = await cancelReminder(userId, id);
      if (!removed) {
        return await interaction.reply({
          content: `❌ Không tìm thấy lời nhắc có mã \`${id}\` thuộc về bạn.`,
          flags: MessageFlags.Ephemeral,
        });
      }

      return await interaction.reply({
        content: `✅ Đã hủy lời nhắc \`${removed.id}\` (**${removed.message.slice(0, 100)}**).`,
        flags: MessageFlags.Ephemeral,
      });
    }
  } catch (error) {
    console.error("Error in /remind:", error);
    const msg = `❌ Đã xảy ra lỗi: \`${error.message}\``;
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: msg }).catch(() => {});
    } else {
      await interaction.reply({ content: msg, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
