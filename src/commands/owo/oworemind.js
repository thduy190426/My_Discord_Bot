import {
  SlashCommandBuilder,
  EmbedBuilder,
  ChannelType,
  PermissionFlagsBits,
  MessageFlags,
} from "discord.js";
import {
  getUserOwoSettings,
  setUserOwoSettings,
  getActiveUserCooldowns,
  getOwoRemindChannel,
  setOwoRemindChannel,
} from "../../utils/owoReminder.js";
import {
  DEFAULT_RESET_HOUR,
  DEFAULT_RESET_MINUTE,
  parseHourMinute,
  formatHourMinute,
  getNextShopResetTimestamp,
  getShopReminder,
  setShopReminder,
  disableShopReminder,
} from "../../utils/owoShopReminder.js";

export const data = new SlashCommandBuilder()
  .setName("oworemind")
  .setDescription("Cài đặt nhắc hồi chiêu nhiệm vụ và lịch reset shop vũ khí OwO.")
  .addSubcommand(sub =>
    sub
      .setName("status")
      .setDescription("Xem các nhiệm vụ OwO đang trong thời gian đếm ngược hồi chiêu của bạn.")
  )
  .addSubcommand(sub =>
    sub
      .setName("toggle")
      .setDescription("Bật hoặc tắt tính năng bot tự động nhắc khi bạn gõ lệnh OwO trong kênh.")
  )
  .addSubcommand(sub =>
    sub
      .setName("shop_set")
      .setDescription("Bật nhắc hằng ngày khi shop vũ khí OwO reset (mặc định 15:00 UTC+7).")
      .addChannelOption(opt =>
        opt
          .setName("channel")
          .setDescription("Kênh nhận thông báo (mặc định là kênh hiện tại).")
          .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
          .setRequired(false)
      )
      .addStringOption(opt =>
        opt
          .setName("time")
          .setDescription("Giờ reset theo UTC+7 dạng HH:MM (mặc định: 15:00).")
          .setRequired(false)
      )
      .addRoleOption(opt =>
        opt
          .setName("role")
          .setDescription("Role cần tag khi shop reset (tùy chọn).")
          .setRequired(false)
      )
      .addBooleanOption(opt =>
        opt
          .setName("dm")
          .setDescription("Gửi thông báo qua DM thay vì kênh chat (mặc định: False).")
          .setRequired(false)
      )
  )
  .addSubcommand(sub =>
    sub
      .setName("shop_status")
      .setDescription("Xem lịch nhắc reset shop vũ khí OwO hiện tại.")
  )
  .addSubcommand(sub =>
    sub
      .setName("shop_disable")
      .setDescription("Tắt thông báo nhắc reset shop vũ khí OwO.")
  )
  .addSubcommand(sub =>
    sub
      .setName("setchannel")
      .setDescription("Đặt kênh chung để gửi toàn bộ nhắc nhở hồi chiêu OwO.")
      .addChannelOption(opt =>
        opt
          .setName("channel")
          .setDescription("Kênh nhận nhắc nhở hồi chiêu OwO (mặc định là kênh hiện tại).")
          .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
          .setRequired(false)
      )
      .addBooleanOption(opt =>
        opt
          .setName("clear")
          .setDescription("Đặt True để quay về gửi nhắc tại kênh vừa gõ lệnh OwO.")
          .setRequired(false)
      )
  );

export async function execute(interaction) {
  try {
    const subcommand = interaction.options.getSubcommand();
    const userId = interaction.user.id;
    const guildId = interaction.guildId;

    if (subcommand === "toggle") {
      const currentSettings = getUserOwoSettings(userId);
      const newStatus = !currentSettings.autoRemind;
      await setUserOwoSettings(userId, { autoRemind: newStatus });

      return await interaction.reply({
        content: `➥ _Tính năng tự động nhắc hồi chiêu nhiệm vụ OwO hiện đã được: **${newStatus ? "BẬT (ON) 🔔" : "TẮT (OFF) 🔕"}**._\n${
          newStatus
            ? "Mỗi khi bạn chat các lệnh OwO (`owoh`, `owob`, `owop`, `owodaily`, `owovote`...), bot sẽ tự động hẹn giờ và ping nhắc bạn khi hết hồi chiêu!"
            : "Bot sẽ không gửi tin nhắn ping nhắc bạn khi hết hồi chiêu nữa."
        }`,
        flags: MessageFlags.Ephemeral,
      });
    }

    if (subcommand === "status") {
      const userSettings = getUserOwoSettings(userId);
      const activeCooldowns = getActiveUserCooldowns(userId);
      const remindChannelId = getOwoRemindChannel(guildId);

      const embed = new EmbedBuilder()
        .setColor(0xf1c40f)
        .setTitle("⏱️ Trạng thái hồi chiêu nhiệm vụ OwO của bạn")
        .setDescription(
          `Trạng thái tự động nhắc nhở: **${userSettings.autoRemind ? "Đang BẬT 🔔" : "Đang TẮT 🔕"}**\n` +
          `Kênh nhận nhắc hồi chiêu: ${remindChannelId ? `<#${remindChannelId}>` : "_Kênh vừa gõ lệnh OwO_"}\n` +
          `_Dùng \`/oworemind toggle\` để bật/tắt hoặc \`/oworemind setchannel\` để đổi kênh._\n\n` +
          "**Các nhiệm vụ đang đếm ngược:**"
        )
        .setFooter({ text: "Bot OwO Reminder" })
        .setTimestamp();

      if (activeCooldowns.length === 0) {
        embed.addFields({
          name: "✨ Hiện tại không có nhiệm vụ nào đang hồi chiêu!",
          value: "Tất cả các lệnh `owoh`, `owob`, `owop`, `owodaily` của bạn đều đã sẵn sàng thực hiện!",
        });
      } else {
        activeCooldowns.forEach(c => {
          embed.addFields({
            name: `${c.name} (\`${c.cmd}\`)`,
            value: `⏳ Còn lại: **${c.remainingSec} giây** nữa sẽ hoàn tất.`,
          });
        });
      }

      return await interaction.reply({
        embeds: [embed],
        flags: MessageFlags.Ephemeral,
      });
    }

    if (subcommand === "shop_set") {
      const targetChannel = interaction.options.getChannel("channel") || interaction.channel;
      const timeInput = interaction.options.getString("time")?.trim();
      const role = interaction.options.getRole("role");
      const useDM = interaction.options.getBoolean("dm") ?? false;

      if (role && !interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return await interaction.reply({
          content: "❌ Bạn cần quyền **Quản lý máy chủ (Manage Server)** để cấu hình tag role!",
          flags: MessageFlags.Ephemeral,
        });
      }

      let hour = DEFAULT_RESET_HOUR;
      let minute = DEFAULT_RESET_MINUTE;
      if (timeInput) {
        const parsed = parseHourMinute(timeInput);
        if (!parsed) {
          return await interaction.reply({
            content: "❌ Định dạng giờ không hợp lệ! Hãy nhập dạng `HH:MM` (ví dụ: `15:00` hoặc `14:00`).",
            flags: MessageFlags.Ephemeral,
          });
        }
        hour = parsed.hour;
        minute = parsed.minute;
      }

      if (!useDM) {
        const botPerms = targetChannel.permissionsFor(interaction.guild.members.me);
        if (!botPerms?.has(PermissionFlagsBits.SendMessages) || !botPerms?.has(PermissionFlagsBits.EmbedLinks)) {
          return await interaction.reply({
            content: `❌ Bot không có quyền gửi tin nhắn hoặc nhúng Embed trong kênh ${targetChannel}!`,
            flags: MessageFlags.Ephemeral,
          });
        }
      }

      const { nextAt } = await setShopReminder(interaction.client, guildId, {
        channelId: targetChannel.id,
        userId,
        roleId: role?.id || null,
        hour,
        minute,
        useDM,
      });

      const ts = Math.floor(nextAt / 1000);
      const timeStr = formatHourMinute(hour, minute);
      const embed = new EmbedBuilder()
        .setColor("#57F287")
        .setTitle("⚔️ Đã bật nhắc reset shop vũ khí OwO!")
        .addFields(
          { name: "Giờ nhắc hằng ngày", value: `**${timeStr} (UTC+7)**`, inline: true },
          { name: "Nơi nhận", value: useDM ? "Tin nhắn riêng (DM)" : `<#${targetChannel.id}>`, inline: true },
          { name: "Người/Role nhận ping", value: role ? `<@&${role.id}> & <@${userId}>` : `<@${userId}>`, inline: true },
          { name: "Lần nhắc tiếp theo", value: `<t:${ts}:F> (<t:${ts}:R>)`, inline: false }
        )
        .setFooter({ text: "Dùng /oworemind shop_status để xem hoặc /oworemind shop_disable để tắt." })
        .setTimestamp();

      return await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }

    if (subcommand === "shop_status") {
      const cfg = getShopReminder(guildId);
      if (!cfg || !cfg.enabled) {
        return await interaction.reply({
          content:
            "ℹ️ Hiện **chưa bật** nhắc reset shop vũ khí OwO cho server này.\n" +
            "Dùng `/oworemind shop_set` (mặc định **15:00 UTC+7** = `00:00 PST`) để bật nhé!",
          flags: MessageFlags.Ephemeral,
        });
      }

      const nextAt = getNextShopResetTimestamp(cfg.hour, cfg.minute);
      const ts = Math.floor(nextAt / 1000);
      const embed = new EmbedBuilder()
        .setColor("#E67E22")
        .setTitle("⚔️ Lịch nhắc reset shop vũ khí OwO")
        .addFields(
          { name: "Trạng thái", value: "✅ Đang bật", inline: true },
          { name: "Giờ reset", value: `**${formatHourMinute(cfg.hour, cfg.minute)} (UTC+7)**`, inline: true },
          { name: "Nơi nhận", value: cfg.useDM ? "DM" : `<#${cfg.channelId}>`, inline: true },
          { name: "Lần nhắc tiếp theo", value: `<t:${ts}:F> (<t:${ts}:R>)`, inline: false }
        )
        .setTimestamp();

      return await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }

    if (subcommand === "shop_disable") {
      const disabled = await disableShopReminder(guildId);
      return await interaction.reply({
        content: disabled
          ? "✅ Đã **tắt** thông báo nhắc reset shop vũ khí OwO."
          : "ℹ️ Server hiện chưa bật nhắc reset shop vũ khí OwO.",
        flags: MessageFlags.Ephemeral,
      });
    }

    if (subcommand === "setchannel") {
      const clear = interaction.options.getBoolean("clear") ?? false;
      if (clear) {
        await setOwoRemindChannel(guildId, null);
        return await interaction.reply({
          content: "✅ Đã xóa kênh cố định. Nhắc nhở hồi chiêu OwO sẽ gửi tại kênh bạn vừa gõ lệnh.",
          flags: MessageFlags.Ephemeral,
        });
      }

      const targetChannel = interaction.options.getChannel("channel") || interaction.channel;
      const botPerms = targetChannel.permissionsFor(interaction.guild.members.me);
      if (!botPerms?.has(PermissionFlagsBits.SendMessages)) {
        return await interaction.reply({
          content: `❌ Bot không có quyền gửi tin nhắn trong kênh ${targetChannel}!`,
          flags: MessageFlags.Ephemeral,
        });
      }

      await setOwoRemindChannel(guildId, targetChannel.id);
      return await interaction.reply({
        content: `✅ Đã đặt kênh nhận **toàn bộ nhắc nhở hồi chiêu OwO** sang <#${targetChannel.id}>!`,
        flags: MessageFlags.Ephemeral,
      });
    }
  } catch (error) {
    console.error("Error in /oworemind:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: `Có lỗi xảy ra: ${error.message}` }).catch(() => {});
    } else {
      await interaction.reply({ content: `Có lỗi xảy ra: ${error.message}`, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
