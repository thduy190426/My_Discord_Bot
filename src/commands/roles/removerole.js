import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("removerole")
  .setDescription("Remove a role from a specified member.")
  .addUserOption(option =>
    option
      .setName("member")
      .setDescription("Select a member to remove the role from.")
      .setRequired(true)
  )
  .addRoleOption(option =>
    option
      .setName("role")
      .setDescription("Select a role to remove.")
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const member = interaction.options.getMember("member");
    const role = interaction.options.getRole("role");

    if (!member || !role) {
      return await interaction.editReply("➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ꜰɪɴᴅ ᴍᴇᴍʙᴇʀ ᴏʀ ʀᴏʟᴇ!_");
    }

    const botMember = interaction.guild.members.me;
    if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return await interaction.editReply("➥ _ɪ ᴅᴏɴ'ᴛ ʜᴀᴠᴇ ᴘᴇʀᴍɪꜱꜱɪᴏɴ ᴛᴏ ᴍᴀɴᴀɢᴇ ʀᴏʟᴇꜱ!_");
    }

    const botHighestRole = botMember.roles.highest;
    if (botHighestRole.comparePositionTo(role) <= 0) {
      return await interaction.editReply("➥ _ɪ ᴄᴀɴɴᴏᴛ ʀᴇᴍᴏᴠᴇ ᴛʜɪꜱ ʀᴏʟᴇ ʙᴇᴄᴀᴜꜱᴇ ɪᴛ'ꜱ ᴇqᴜᴀʟ ᴛᴏ ᴏʀ ʜɪɢʜᴇʀ ᴛʜᴀɴ ᴍʏ ʜɪɢʜᴇꜱᴛ ʀᴏʟᴇ!_");
    }

    if (!member.roles.cache.has(role.id)) {
      return await interaction.editReply(`➥ _**${member.user.tag}** ᴅᴏᴇꜱ ɴᴏᴛ ʜᴀᴠᴇ ᴛʜᴇ ʀᴏʟᴇ **${role.name}**!_`);
    }

    await member.roles.remove(role);
    await interaction.editReply(`➥ _ꜱᴜᴄᴄᴇꜱꜱꜰᴜʟʟʏ ʀᴇᴍᴏᴠᴇᴅ ʀᴏʟᴇ **${role.name}** ꜰʀᴏᴍ **${member.user.tag}**!_`);
  } catch (error) {
    console.error("  Error in /removerole:", error);

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ʀᴇᴍᴏᴠᴇ ʀᴏʟᴇ. ᴘʟᴇᴀꜱᴇ ᴄʜᴇᴄᴋ ᴛʜᴇ ʙᴏᴛ'ꜱ ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ!_");
    } else {
      await interaction.reply({
        content: "➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ʀᴇᴍᴏᴠᴇ ʀᴏʟᴇ. ᴘʟᴇᴀꜱᴇ ᴄʜᴇᴄᴋ ᴛʜᴇ ʙᴏᴛ'ꜱ ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ!_",
        flags: MessageFlags.Ephemeral,
      });
    }
  }
}
