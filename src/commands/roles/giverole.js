import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("giverole")
  .setDescription("Assign a role to a specified member.")
  .addUserOption(option =>
    option.setName("member")
      .setDescription("Select a member")
      .setRequired(true)
  )
  .addRoleOption(option =>
    option.setName("role")
      .setDescription("Select a role to assign")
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

    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return await interaction.editReply("➥ _ɪ ᴅᴏɴ'ᴛ ʜᴀᴠᴇ ᴘᴇʀᴍɪꜱꜱɪᴏɴ ᴛᴏ ᴍᴀɴᴀɢᴇ ʀᴏʟᴇꜱ!_");
    }

    const botHighestRole = interaction.guild.members.me.roles.highest;
    if (botHighestRole.comparePositionTo(role) <= 0) {
      return await interaction.editReply(
        "➥ _ɪ ᴄᴀɴɴᴏᴛ ᴀꜱꜱɪɢɴ ᴛʜɪꜱ ʀᴏʟᴇ ʙᴇᴄᴀᴜꜱᴇ ɪᴛ'ꜱ ᴇQᴜᴀʟ ᴛᴏ ᴏʀ ʜɪɢʜᴇʀ ᴛʜᴀɴ ᴍʏ ʜɪɢʜᴇꜱᴛ ʀᴏʟᴇ!_"
      );
    }

    if (member.roles.cache.has(role.id)) {
      return await interaction.editReply(
        `➥ _**${member.user.tag}** ᴀʟʀᴇᴀᴅʏ ʜᴀꜱ ᴛʜᴇ ʀᴏʟᴇ **${role.name}**!_`
      );
    }

    await member.roles.add(role);
    await interaction.editReply(
      `➥ _ꜱᴜᴄᴄᴇꜱꜱꜰᴜʟʟʏ ᴀꜱꜱɪɢɴᴇᴅ ʀᴏʟᴇ **${role.name}** ᴛᴏ **${member.user.tag}**!_`
    );
  } catch (error) {
    console.error("  Error in /giverole:", error);

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ᴀꜱꜱɪɢɴ ʀᴏʟᴇ. ᴘʟᴇᴀꜱᴇ ᴄʜᴇᴄᴋ ᴛʜᴇ ʙᴏᴛ'ꜱ ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ!_");
    } else {
      await interaction.reply({
        content: "➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ᴀꜱꜱɪɢɴ ʀᴏʟᴇ. ᴘʟᴇᴀꜱᴇ ᴄʜᴇᴄᴋ ᴛʜᴇ ʙᴏᴛ'ꜱ ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ!_",
        flags: MessageFlags.Ephemeral,
      });
    }
  }
}
