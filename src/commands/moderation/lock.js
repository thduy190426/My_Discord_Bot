import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("lock")
  .setDescription("Lock the channel to prevent members from sending messages.")
  .addChannelOption(option =>
    option
      .setName("channel")
      .setDescription("Select a channel to lock (leave empty for current channel).")
      .setRequired(false)
  )
  .addStringOption(option =>
    option
      .setName("reason")
      .setDescription("Reason for locking the channel.")
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const channel = interaction.options.getChannel("channel") || interaction.channel;
    const reason = interaction.options.getString("reason") || "ɴᴏ ʀᴇᴀꜱᴏɴ ᴘʀᴏᴠɪᴅᴇᴅ";

    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageChannels)) {
      return await interaction.editReply("➥ _ɪ ᴅᴏɴ'ᴛ ʜᴀᴠᴇ ᴘᴇʀᴍɪꜱꜱɪᴏɴ ᴛᴏ ᴍᴀɴᴀɢᴇ ᴄʜᴀɴɴᴇʟꜱ!_");
    }

    if (!channel.isTextBased()) {
      return await interaction.editReply("➥ _ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴏɴʟʏ ᴡᴏʀᴋꜱ ᴏɴ ᴛᴇxᴛ ᴄʜᴀɴɴᴇʟꜱ!_");
    }

    const everyoneRole = interaction.guild.roles.everyone;

    await channel.permissionOverwrites.edit(everyoneRole, {
      SendMessages: false
    }, {
      reason: `ʟᴏᴄᴋᴇᴅ ʙʏ ${interaction.user.tag} | ${reason}`
    });

    await interaction.editReply(
      `➥ _ꜱᴜᴄᴄᴇꜱꜱꜰᴜʟʟʏ ʟᴏᴄᴋᴇᴅ ${channel}!_\n` +
      `➥ _ʀᴇᴀꜱᴏɴ: ${reason}_`
    );

    await channel.send(`🔒 _ᴛʜɪꜱ ᴄʜᴀɴɴᴇʟ ʜᴀꜱ ʙᴇᴇɴ ʟᴏᴄᴋᴇᴅ ʙʏ **${interaction.user.tag}**._\n➥ _ʀᴇᴀꜱᴏɴ: ${reason}_`);
  } catch (error) {
    console.error("  Error in /lock:", error);

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ʟᴏᴄᴋ ᴄʜᴀɴɴᴇʟ. ᴘʟᴇᴀꜱᴇ ᴄʜᴇᴄᴋ ᴛʜᴇ ʙᴏᴛ'ꜱ ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ!_");
    } else {
      await interaction.reply({
        content: "➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ʟᴏᴄᴋ ᴄʜᴀɴɴᴇʟ. ᴘʟᴇᴀꜱᴇ ᴄʜᴇᴄᴋ ᴛʜᴇ ʙᴏᴛ'ꜱ ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ!_",
        flags: MessageFlags.Ephemeral,
      });
    }
  }
}
