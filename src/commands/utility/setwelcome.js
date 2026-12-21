import { SlashCommandBuilder, PermissionFlagsBits, ChannelType, EmbedBuilder, MessageFlags } from "discord.js";
import { loadWelcomeConfig, saveWelcomeConfig } from "../../utils/welcome.js";

export const data = new SlashCommandBuilder()
  .setName("setwelcome")
  .setDescription("Configure welcome and leave messages for the server.")
  .addChannelOption(option =>
    option
      .setName("channel")
      .setDescription("Channel for welcome messages.")
      .addChannelTypes(ChannelType.GuildText)
      .setRequired(false)
  )
  .addChannelOption(option =>
    option
      .setName("leave_channel")
      .setDescription("Separate channel for leave messages (defaults to welcome channel).")
      .addChannelTypes(ChannelType.GuildText)
      .setRequired(false)
  )
  .addStringOption(option =>
    option
      .setName("message")
      .setDescription("Custom welcome text ({user}, {server}, {count}).")
      .setRequired(false)
      .setMaxLength(500)
  )
  .addStringOption(option =>
    option
      .setName("image_url")
      .setDescription("Optional custom banner/GIF URL for welcome messages.")
      .setRequired(false)
  )
  .addBooleanOption(option =>
    option
      .setName("enabled")
      .setDescription("True to enable, False to disable welcome/leave messages.")
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const channel = interaction.options.getChannel("channel");
    const leaveChannel = interaction.options.getChannel("leave_channel");
    const message = interaction.options.getString("message");
    const imageUrl = interaction.options.getString("image_url")?.trim();
    const enabled = interaction.options.getBoolean("enabled");
    const guildId = interaction.guild.id;

    if (imageUrl) {
      try {
        const parsed = new URL(imageUrl);
        if (!["http:", "https:"].includes(parsed.protocol)) {
          return await interaction.editReply("❌ URL ảnh phải bắt đầu bằng `http://` hoặc `https://`.");
        }
      } catch {
        return await interaction.editReply("❌ URL ảnh không hợp lệ!");
      }
    }

    const config = loadWelcomeConfig();
    const current = config[guildId] || {};
    const updated = {
      ...current,
      enabled: enabled !== null ? enabled : (current.enabled !== false),
    };
    if (channel) updated.channelId = channel.id;
    if (leaveChannel) updated.leaveChannelId = leaveChannel.id;
    if (message) updated.welcomeMessage = message;
    if (imageUrl) updated.imageUrl = imageUrl;

    config[guildId] = updated;
    await saveWelcomeConfig(config);

    const embed = new EmbedBuilder()
      .setColor(updated.enabled ? "#00FF00" : "#FEE75C")
      .setTitle("ꜱᴇᴛᴜᴘ ꜱᴜᴄᴄᴇꜱꜱꜰᴜʟ")
      .addFields(
        { name: "Trạng thái", value: updated.enabled ? "✅ Đang bật" : "⏸️ Đang tắt", inline: true },
        { name: "Kênh Welcome", value: updated.channelId ? `<#${updated.channelId}>` : "_Mặc định (System Channel)_", inline: true },
        { name: "Kênh Leave", value: updated.leaveChannelId ? `<#${updated.leaveChannelId}>` : "_Dùng chung kênh Welcome_", inline: true }
      )
      .setTimestamp();

    if (updated.welcomeMessage) {
      embed.addFields({ name: "Lời chào tùy chỉnh", value: updated.welcomeMessage, inline: false });
    }

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error("  Error in /setwelcome:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ꜱᴇᴛᴛɪɴɢ ᴛʜᴇ ᴡᴇʟᴄᴏᴍᴇ ᴄʜᴀɴɴᴇʟ!_").catch(() => {});
    } else {
      await interaction.reply({
        content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ꜱᴇᴛᴛɪɴɢ ᴛʜᴇ ᴡᴇʟᴄᴏᴍᴇ ᴄʜᴀɴɴᴇʟ!_",
        flags: MessageFlags.Ephemeral,
      }).catch(() => {});
    }
  }
}
