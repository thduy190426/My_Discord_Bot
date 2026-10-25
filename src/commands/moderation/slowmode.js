import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("slowmode")
  .setDescription("Set slowmode for a text channel.")
  .addStringOption(option =>
    option.setName("duration")
      .setDescription("Duration of slowmode (or type 'off' to disable)")
      .setRequired(true)
      .addChoices(
        { name: "off (disable)", value: "0" },
        { name: "5 seconds", value: "5" },
        { name: "10 seconds", value: "10" },
        { name: "15 seconds", value: "15" },
        { name: "30 seconds", value: "30" },
        { name: "1 minute", value: "60" },
        { name: "2 minutes", value: "120" },
        { name: "5 minutes", value: "300" },
        { name: "10 minutes", value: "600" },
        { name: "15 minutes", value: "900" },
        { name: "30 minutes", value: "1800" },
        { name: "1 hour", value: "3600" },
        { name: "2 hours", value: "7200" },
        { name: "6 hours", value: "21600" }
      )
  )
  .addChannelOption(option =>
    option.setName("channel")
      .setDescription("Channel to set slowmode (default: current channel)")
      .setRequired(false)
      .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
  )
  .addStringOption(option =>
    option.setName("reason")
      .setDescription("Reason for setting slowmode")
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const duration = parseInt(interaction.options.getString("duration"));
    const channel = interaction.options.getChannel("channel") || interaction.channel;
    const reason = interaction.options.getString("reason") || "ɴᴏ ʀᴇᴀꜱᴏɴ ᴘʀᴏᴠɪᴅᴇᴅ";

    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageChannels)) {
      return await interaction.editReply("➥ _ɪ ᴅᴏɴ'ᴛ ʜᴀᴠᴇ ᴘᴇʀᴍɪꜱꜱɪᴏɴ ᴛᴏ ᴍᴀɴᴀɢᴇ ᴄʜᴀɴɴᴇʟꜱ!_");
    }

    const currentSlowmode = channel.rateLimitPerUser;

    await channel.setRateLimitPerUser(duration, `ꜱʟᴏᴡᴍᴏᴅᴇ ʙʏ ${interaction.user.tag} | ${reason}`);

    const durationText = duration === 0 ? "ᴅɪꜱᴀʙʟᴇᴅ" : formatDuration(duration);
    const prevText = currentSlowmode === 0 ? "ᴅɪꜱᴀʙʟᴇᴅ" : formatDuration(currentSlowmode);

    const embed = new EmbedBuilder()
      .setTitle(duration === 0 ? "ꜱʟᴏᴡᴍᴏᴅᴇ ᴅɪꜱᴀʙʟᴇᴅ" : "ꜱʟᴏᴡᴍᴏᴅᴇ ᴇɴᴀʙʟᴇᴅ")
      .setColor(duration === 0 ? "#00FF00" : "#FFA500")
      .setDescription(`ꜱʟᴏᴡᴍᴏᴅᴇ ꜱᴇᴛᴛɪɴɢꜱ ꜰᴏʀ ${channel}`)
      .addFields(
        { name: "ᴄʜᴀɴɴᴇʟ", value: `${channel.name}`, inline: true },
        { name: "ᴘʀᴇᴠɪᴏᴜꜱ", value: prevText, inline: true },
        { name: "ɴᴇᴡ", value: durationText, inline: true },
        { name: "ʀᴇᴀꜱᴏɴ", value: reason, inline: false },
        { name: "ᴍᴏᴅᴇʀᴀᴛᴏʀ", value: interaction.user.tag, inline: true }
      )
      .setFooter({ text: `Channel ID: ${channel.id}` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });

    if (duration > 0) {
      await channel.send(
        `➥ _ꜱʟᴏᴡᴍᴏᴅᴇ ʜᴀꜱ ʙᴇᴇɴ ᴇɴᴀʙʟᴇᴅ ꜰᴏʀ **${durationText}**.\n` +
        `ʀᴇᴀꜱᴏɴ: ${reason}_`
      );
    } else {
      await channel.send(
        `➥ _ꜱʟᴏᴡᴍᴏᴅᴇ ʜᴀꜱ ʙᴇᴇɴ **ᴅɪꜱᴀʙʟᴇᴅ**._`
      );
    }
  } catch (error) {
    console.error("  Error in /slowmode:", error);

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ꜱᴇᴛᴛɪɴɢ ꜱʟᴏᴡᴍᴏᴅᴇ!_");
    } else {
      await interaction.reply({
        content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ꜱᴇᴛᴛɪɴɢ ꜱʟᴏᴡᴍᴏᴅᴇ!_",
        flags: MessageFlags.Ephemeral,
      });
    }
  }
}

function formatDuration(seconds) {
  if (seconds < 60) return `${seconds} ꜱᴇᴄᴏɴᴅꜱ`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} ᴍɪɴᴜᴛᴇꜱ`;
  return `${Math.floor(seconds / 3600)} ʜᴏᴜʀꜱ`;
}
