import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("nickname")
  .setDescription("Change the nickname of a member in the server.")
  .addUserOption(option =>
    option
      .setName("member")
      .setDescription("Select a member to change nickname.")
      .setRequired(true)
  )
  .addStringOption(option =>
    option
      .setName("nickname")
      .setDescription("Enter the new nickname (leave empty to reset).")
      .setRequired(false)
      .setMaxLength(32)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const member = interaction.options.getMember("member");
    const newNickname = interaction.options.getString("nickname");

    if (!member) {
      return await interaction.editReply("➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ꜰɪɴᴅ ᴍᴇᴍʙᴇʀ!_");
    }

    const botMember = interaction.guild.members.me;
    if (!botMember.permissions.has(PermissionFlagsBits.ManageNicknames)) {
      return await interaction.editReply("➥ _ɪ ᴅᴏɴ'ᴛ ʜᴀᴠᴇ ᴘᴇʀᴍɪꜱꜱɪᴏɴ ᴛᴏ ᴍᴀɴᴀɢᴇ ɴɪᴄᴋɴᴀᴍᴇꜱ!_");
    }

    if (member.id === interaction.guild.ownerId) {
      return await interaction.editReply("➥ _ɪ ᴄᴀɴɴᴏᴛ ᴄʜᴀɴɢᴇ ᴛʜᴇ ꜱᴇʀᴠᴇʀ ᴏᴡɴᴇʀ'ꜱ ɴɪᴄᴋɴᴀᴍᴇ!_");
    }

    const botHighestRole = botMember.roles.highest;
    const memberHighestRole = member.roles.highest;
    if (botHighestRole.comparePositionTo(memberHighestRole) <= 0) {
      return await interaction.editReply("➥ _ɪ ᴄᴀɴɴᴏᴛ ᴄʜᴀɴɢᴇ ᴛʜɪꜱ ᴍᴇᴍʙᴇʀ'ꜱ ɴɪᴄᴋɴᴀᴍᴇ ʙᴇᴄᴀᴜꜱᴇ ᴛʜᴇɪʀ ʜɪɢʜᴇꜱᴛ ʀᴏʟᴇ ɪꜱ ᴇqᴜᴀʟ ᴛᴏ ᴏʀ ʜɪɢʜᴇʀ ᴛʜᴀɴ ᴍɪɴᴇ!_");
    }

    const oldNickname = member.nickname || member.user.username;

    await member.setNickname(newNickname);

    if (newNickname) {
      await interaction.editReply(`➥ _ꜱᴜᴄᴄᴇꜱꜱꜰᴜʟʟʏ ᴄʜᴀɴɢᴇᴅ **${oldNickname}**'ꜱ ɴɪᴄᴋɴᴀᴍᴇ ᴛᴏ **${newNickname}**!_`);
    } else {
      await interaction.editReply(`➥ _ꜱᴜᴄᴄᴇꜱꜱꜰᴜʟʟʏ ʀᴇꜱᴇᴛ **${oldNickname}**'ꜱ ɴɪᴄᴋɴᴀᴍᴇ!_`);
    }
  } catch (error) {
    console.error("  Error in /nickname:", error);

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ᴄʜᴀɴɢᴇ ɴɪᴄᴋɴᴀᴍᴇ. ᴘʟᴇᴀꜱᴇ ᴄʜᴇᴄᴋ ᴛʜᴇ ʙᴏᴛ'ꜱ ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ!_");
    } else {
      await interaction.reply({
        content: "➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ᴄʜᴀɴɢᴇ ɴɪᴄᴋɴᴀᴍᴇ. ᴘʟᴇᴀꜱᴇ ᴄʜᴇᴄᴋ ᴛʜᴇ ʙᴏᴛ'ꜱ ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ!_",
        flags: MessageFlags.Ephemeral,
      });
    }
  }
}
