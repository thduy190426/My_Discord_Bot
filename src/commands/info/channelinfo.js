import { SlashCommandBuilder, EmbedBuilder, ChannelType, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("channelinfo")
  .setDescription("Display detailed information about a channel.")
  .addChannelOption(option =>
    option
      .setName("channel")
      .setDescription("Select a channel to view information (leave empty for current channel).")
      .setRequired(false)
  );

export async function execute(interaction) {
  try {
    const channel = interaction.options.getChannel("channel") || interaction.channel;

    if (!channel) {
      return await interaction.reply({
        content: "➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ꜰɪɴᴅ ᴄʜᴀɴɴᴇʟ!_",
        flags: MessageFlags.Ephemeral
      });
    }

    const channelTypes = {
      [ChannelType.GuildText]: "ᴛᴇxᴛ ᴄʜᴀɴɴᴇʟ",
      [ChannelType.GuildVoice]: "ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ",
      [ChannelType.GuildCategory]: "ᴄᴀᴛᴇɢᴏʀʏ",
      [ChannelType.GuildAnnouncement]: "ᴀɴɴᴏᴜɴᴄᴇᴍᴇɴᴛ ᴄʜᴀɴɴᴇʟ",
      [ChannelType.GuildStageVoice]: "ꜱᴛᴀɢᴇ ᴄʜᴀɴɴᴇʟ",
      [ChannelType.GuildForum]: "ꜰᴏʀᴜᴍ ᴄʜᴀɴɴᴇʟ",
      [ChannelType.PublicThread]: "ᴘᴜʙʟɪᴄ ᴛʜʀᴇᴀᴅ",
      [ChannelType.PrivateThread]: "ᴘʀɪᴠᴀᴛᴇ ᴛʜʀᴇᴀᴅ",
      [ChannelType.AnnouncementThread]: "ᴀɴɴᴏᴜɴᴄᴇᴍᴇɴᴛ ᴛʜʀᴇᴀᴅ"
    };

    const embed = new EmbedBuilder()
      .setTitle(`ᴄʜᴀɴɴᴇʟ ɪɴꜰᴏʀᴍᴀᴛɪᴏɴ`)
      .setColor("#5865F2")
      .addFields(
        { name: "ɴᴀᴍᴇ", value: channel.name, inline: true },
        { name: "ɪᴅ", value: channel.id, inline: true },
        { name: "ᴛʏᴘᴇ", value: channelTypes[channel.type] || "ᴜɴᴋɴᴏᴡɴ", inline: true },
        { name: "ᴄʀᴇᴀᴛᴇᴅ", value: `<t:${Math.floor(channel.createdTimestamp / 1000)}:R>`, inline: true }
      );

    if (channel.parent) {
      embed.addFields({ name: "ᴄᴀᴛᴇɢᴏʀʏ", value: channel.parent.name, inline: true });
    }

    if (channel.type === ChannelType.GuildText || channel.type === ChannelType.GuildAnnouncement) {
      embed.addFields(
        { name: "ɴꜱꜰᴡ", value: channel.nsfw ? "ʏᴇꜱ" : "ɴᴏ", inline: true }
      );

      if (channel.topic) {
        embed.addFields({ name: "ᴛᴏᴘɪᴄ", value: channel.topic, inline: false });
      }

      if (channel.rateLimitPerUser > 0) {
        embed.addFields({ name: "ꜱʟᴏᴡᴍᴏᴅᴇ", value: `${channel.rateLimitPerUser} ꜱᴇᴄᴏɴᴅꜱ`, inline: true });
      }
    }

    if (channel.type === ChannelType.GuildVoice || channel.type === ChannelType.GuildStageVoice) {
      embed.addFields(
        { name: "ʙɪᴛʀᴀᴛᴇ", value: `${channel.bitrate / 1000} ᴋʙᴘꜱ`, inline: true }
      );

      if (channel.userLimit > 0) {
        embed.addFields({ name: "ᴜꜱᴇʀ ʟɪᴍɪᴛ", value: `${channel.userLimit}`, inline: true });
      } else {
        embed.addFields({ name: "ᴜꜱᴇʀ ʟɪᴍɪᴛ", value: "ᴜɴʟɪᴍɪᴛᴇᴅ", inline: true });
      }

      if (channel.members) {
        embed.addFields({ name: "ᴄᴜʀʀᴇɴᴛ ᴜꜱᴇʀꜱ", value: `${channel.members.size}`, inline: true });
      }
    }

    embed.addFields(
      { name: "ᴘᴏꜱɪᴛɪᴏɴ", value: `${channel.position}`, inline: true },
      { name: "ᴍᴇɴᴛɪᴏɴ", value: `${channel}`, inline: true }
    );

    embed.setFooter({ text: `Requested by ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() });
    embed.setTimestamp();

    await interaction.reply({ embeds: [embed] });
  } catch (error) {
    console.error("  Error in /channelinfo:", error);
    await interaction.reply({
      content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ꜰᴇᴛᴄʜɪɴɢ ᴄʜᴀɴɴᴇʟ ɪɴꜰᴏʀᴍᴀᴛɪᴏɴ!_",
      flags: MessageFlags.Ephemeral
    });
  }
}
