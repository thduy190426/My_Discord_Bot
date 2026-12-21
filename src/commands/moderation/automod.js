import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  ChannelType,
  MessageFlags,
} from "discord.js";
import { getAutomodConfig, updateAutomodConfig } from "../../utils/automod.js";

export const data = new SlashCommandBuilder()
  .setName("automod")
  .setDescription("Configure Auto-Moderation (bad words, scam links, anti-spam, whitelist).")
  .addSubcommand(sub =>
    sub.setName("status").setDescription("View current AutoMod settings for this server.")
  )
  .addSubcommand(sub =>
    sub
      .setName("toggle")
      .setDescription("Enable or disable an AutoMod module.")
      .addStringOption(opt =>
        opt
          .setName("feature")
          .setDescription("Feature to toggle.")
          .setRequired(true)
          .addChoices(
            { name: "Bad Words Filter", value: "badWordsEnabled" },
            { name: "Scam Links Filter", value: "scamLinksEnabled" },
            { name: "Anti-Spam Timeout", value: "antiSpamEnabled" }
          )
      )
      .addBooleanOption(opt =>
        opt.setName("enabled").setDescription("True to enable, False to disable.").setRequired(true)
      )
  )
  .addSubcommand(sub =>
    sub
      .setName("addword")
      .setDescription("Add a word/phrase to the bad words filter.")
      .addStringOption(opt =>
        opt.setName("word").setDescription("Word or phrase to ban.").setRequired(true).setMaxLength(50)
      )
  )
  .addSubcommand(sub =>
    sub
      .setName("removeword")
      .setDescription("Remove a word/phrase from the bad words filter.")
      .addStringOption(opt =>
        opt.setName("word").setDescription("Word or phrase to remove.").setRequired(true).setMaxLength(50)
      )
  )
  .addSubcommand(sub =>
    sub
      .setName("ignorechannel")
      .setDescription("Toggle ignoring a channel from AutoMod checks.")
      .addChannelOption(opt =>
        opt
          .setName("channel")
          .setDescription("Channel to whitelist/unwhitelist.")
          .addChannelTypes(ChannelType.GuildText, ChannelType.GuildVoice)
          .setRequired(true)
      )
  )
  .addSubcommand(sub =>
    sub
      .setName("ignorerole")
      .setDescription("Toggle ignoring a role from AutoMod checks.")
      .addRoleOption(opt =>
        opt.setName("role").setDescription("Role to whitelist/unwhitelist.").setRequired(true)
      )
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);

export async function execute(interaction) {
  try {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guildId;

    if (sub === "status") {
      const cfg = getAutomodConfig(guildId);
      const embed = new EmbedBuilder()
        .setColor("#5865F2")
        .setTitle("🛡️ Cấu hình AutoMod hiện tại")
        .addFields(
          { name: "Lọc từ cấm", value: cfg.badWordsEnabled ? "✅ Bật" : "❌ Tắt", inline: true },
          { name: "Lọc link lừa đảo", value: cfg.scamLinksEnabled ? "✅ Bật" : "❌ Tắt", inline: true },
          { name: "Chống spam", value: cfg.antiSpamEnabled ? `✅ Bật (${cfg.spamLimit} tin/${cfg.spamWindowMs / 1000}s)` : "❌ Tắt", inline: true },
          {
            name: `Từ cấm (${cfg.badWords.length})`,
            value: cfg.badWords.length ? cfg.badWords.map(w => `\`${w}\``).join(", ").slice(0, 1024) : "_Không có_",
            inline: false,
          },
          {
            name: "Kênh miễn trừ",
            value: cfg.ignoredChannels.length ? cfg.ignoredChannels.map(id => `<#${id}>`).join(", ").slice(0, 1024) : "_Không có_",
            inline: true,
          },
          {
            name: "Role miễn trừ",
            value: cfg.ignoredRoles.length ? cfg.ignoredRoles.map(id => `<@&${id}>`).join(", ").slice(0, 1024) : "_Không có_",
            inline: true,
          }
        )
        .setTimestamp();
      return await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }

    if (sub === "toggle") {
      const feature = interaction.options.getString("feature");
      const enabled = interaction.options.getBoolean("enabled");
      await updateAutomodConfig(guildId, cfg => ({ ...cfg, [feature]: enabled }));
      const label =
        feature === "badWordsEnabled" ? "Lọc từ cấm" : feature === "scamLinksEnabled" ? "Lọc link lừa đảo" : "Chống spam";
      return await interaction.reply({
        content: `✅ Đã **${enabled ? "BẬT" : "TẮT"}** tính năng **${label}**.`,
        flags: MessageFlags.Ephemeral,
      });
    }

    if (sub === "addword") {
      const word = interaction.options.getString("word").trim().toLowerCase();
      if (!word) {
        return await interaction.reply({ content: "❌ Từ cấm không được để trống!", flags: MessageFlags.Ephemeral });
      }
      let existed = false;
      await updateAutomodConfig(guildId, cfg => {
        if (cfg.badWords.includes(word)) {
          existed = true;
          return cfg;
        }
        return { ...cfg, badWords: [...cfg.badWords, word] };
      });
      return await interaction.reply({
        content: existed ? `ℹ️ Từ \`${word}\` đã có sẵn trong danh sách cấm.` : `✅ Đã thêm từ \`${word}\` vào danh sách cấm.`,
        flags: MessageFlags.Ephemeral,
      });
    }

    if (sub === "removeword") {
      const word = interaction.options.getString("word").trim().toLowerCase();
      let removed = false;
      await updateAutomodConfig(guildId, cfg => {
        const next = cfg.badWords.filter(w => w !== word);
        removed = next.length !== cfg.badWords.length;
        return { ...cfg, badWords: next };
      });
      return await interaction.reply({
        content: removed ? `✅ Đã xóa từ \`${word}\` khỏi danh sách cấm.` : `❌ Không tìm thấy từ \`${word}\` trong danh sách cấm.`,
        flags: MessageFlags.Ephemeral,
      });
    }

    if (sub === "ignorechannel") {
      const channel = interaction.options.getChannel("channel");
      let added = false;
      await updateAutomodConfig(guildId, cfg => {
        if (cfg.ignoredChannels.includes(channel.id)) {
          return { ...cfg, ignoredChannels: cfg.ignoredChannels.filter(id => id !== channel.id) };
        }
        added = true;
        return { ...cfg, ignoredChannels: [...cfg.ignoredChannels, channel.id] };
      });
      return await interaction.reply({
        content: added
          ? `✅ Đã **miễn trừ AutoMod** cho kênh ${channel}.`
          : `✅ Đã **bỏ miễn trừ AutoMod** cho kênh ${channel}.`,
        flags: MessageFlags.Ephemeral,
      });
    }

    if (sub === "ignorerole") {
      const role = interaction.options.getRole("role");
      let added = false;
      await updateAutomodConfig(guildId, cfg => {
        if (cfg.ignoredRoles.includes(role.id)) {
          return { ...cfg, ignoredRoles: cfg.ignoredRoles.filter(id => id !== role.id) };
        }
        added = true;
        return { ...cfg, ignoredRoles: [...cfg.ignoredRoles, role.id] };
      });
      return await interaction.reply({
        content: added
          ? `✅ Đã **miễn trừ AutoMod** cho role ${role}.`
          : `✅ Đã **bỏ miễn trừ AutoMod** cho role ${role}.`,
        flags: MessageFlags.Ephemeral,
      });
    }
  } catch (error) {
    console.error("Error in /automod:", error);
    await interaction.reply({ content: `❌ Lỗi: \`${error.message}\``, flags: MessageFlags.Ephemeral }).catch(() => {});
  }
}
