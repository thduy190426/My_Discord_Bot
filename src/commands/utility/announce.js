import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType,
  EmbedBuilder,
  MessageFlags,
} from "discord.js";
import { sendModLog } from "../../utils/modlog.js";

const HEX_COLOR_REGEX = /^#?[0-9a-fA-F]{6}$/;

export const data = new SlashCommandBuilder()
  .setName("announce")
  .setDescription("Send a formatted announcement embed to a channel.")
  .addStringOption(opt =>
    opt
      .setName("title")
      .setDescription("Announcement title.")
      .setRequired(true)
      .setMaxLength(256)
  )
  .addStringOption(opt =>
    opt
      .setName("message")
      .setDescription("Announcement content (use \\n for new lines).")
      .setRequired(true)
      .setMaxLength(4000)
  )
  .addChannelOption(opt =>
    opt
      .setName("channel")
      .setDescription("Target channel (defaults to current channel).")
      .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement, ChannelType.GuildVoice)
      .setRequired(false)
  )
  .addRoleOption(opt =>
    opt
      .setName("ping_role")
      .setDescription("Optional role to mention with the announcement.")
      .setRequired(false)
  )
  .addStringOption(opt =>
    opt
      .setName("ping_special")
      .setDescription("Optionally ping @everyone or @here.")
      .setRequired(false)
      .addChoices(
        { name: "@everyone", value: "@everyone" },
        { name: "@here", value: "@here" }
      )
  )
  .addStringOption(opt =>
    opt
      .setName("color")
      .setDescription("Hex color code (e.g. #5865F2).")
      .setRequired(false)
  )
  .addStringOption(opt =>
    opt
      .setName("image")
      .setDescription("Optional image URL to attach to the announcement.")
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const title = interaction.options.getString("title");
    const rawMessage = interaction.options.getString("message");
    const contentText = rawMessage.replace(/\\n/g, "\n");
    const channel = interaction.options.getChannel("channel") || interaction.channel;
    const pingRole = interaction.options.getRole("ping_role");
    const pingSpecial = interaction.options.getString("ping_special");
    const colorInput = interaction.options.getString("color")?.trim();
    const imageUrl = interaction.options.getString("image")?.trim();

    const botPerms = channel.permissionsFor(interaction.guild.members.me);
    if (!botPerms?.has(PermissionFlagsBits.SendMessages) || !botPerms?.has(PermissionFlagsBits.EmbedLinks)) {
      return await interaction.editReply(`❌ Bot không có quyền gửi tin nhắn hoặc nhúng Embed trong ${channel}!`);
    }

    if (pingSpecial && !interaction.member.permissionsIn(channel).has(PermissionFlagsBits.MentionEveryone)) {
      return await interaction.editReply("❌ Bạn không có quyền ping `@everyone` hoặc `@here` trong kênh này!");
    }

    let embedColor = "#5865F2";
    if (colorInput) {
      if (!HEX_COLOR_REGEX.test(colorInput)) {
        return await interaction.editReply("❌ Mã màu không hợp lệ! Hãy nhập mã hex 6 ký tự (ví dụ: `#FF5733`).");
      }
      embedColor = colorInput.startsWith("#") ? colorInput : `#${colorInput}`;
    }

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

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setTitle(`📢 ${title}`)
      .setDescription(contentText)
      .setFooter({
        text: `Thông báo bởi ${interaction.user.tag}`,
        iconURL: interaction.user.displayAvatarURL(),
      })
      .setTimestamp();

    if (imageUrl) embed.setImage(imageUrl);

    const pings = [];
    if (pingSpecial) pings.push(pingSpecial);
    if (pingRole) pings.push(`<@&${pingRole.id}>`);

    await channel.send({
      content: pings.length > 0 ? pings.join(" ") : undefined,
      embeds: [embed],
    });

    const logEmbed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle("📢 Announcement Sent")
      .addFields(
        { name: "Channel", value: `<#${channel.id}>`, inline: true },
        { name: "Moderator", value: interaction.user.tag, inline: true },
        { name: "Title", value: title.slice(0, 256), inline: false }
      )
      .setTimestamp();
    await sendModLog(interaction.client, interaction.guildId, logEmbed);

    await interaction.editReply(`✅ Đã gửi thông báo thành công tới ${channel}!`);
  } catch (error) {
    console.error("Error in /announce:", error);
    const msg = `❌ Không thể gửi thông báo: \`${error.message}\``;
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: msg }).catch(() => {});
    } else {
      await interaction.reply({ content: msg, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
