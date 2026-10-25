import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("managerole")
  .setDescription("Manage roles for members (add or remove).")
  .addSubcommand(subcommand =>
    subcommand
      .setName("add")
      .setDescription("Add a role to a member.")
      .addUserOption(option =>
        option
          .setName("member")
          .setDescription("Select a member to add the role to.")
          .setRequired(true)
      )
      .addRoleOption(option =>
        option
          .setName("role")
          .setDescription("Select a role to add.")
          .setRequired(true)
      )
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName("remove")
      .setDescription("Remove a role from a member.")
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
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const subcommand = interaction.options.getSubcommand();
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
      return await interaction.editReply(
        `➥ _ɪ ᴄᴀɴɴᴏᴛ ᴍᴀɴᴀɢᴇ ᴛʜɪꜱ ʀᴏʟᴇ ʙᴇᴄᴀᴜꜱᴇ ɪᴛ'ꜱ ᴇqᴜᴀʟ ᴛᴏ ᴏʀ ʜɪɢʜᴇʀ ᴛʜᴀɴ ᴍʏ ʜɪɢʜᴇꜱᴛ ʀᴏʟᴇ!_`
      );
    }

    if (subcommand === "add") {
      if (member.roles.cache.has(role.id)) {
        return await interaction.editReply(
          `➥ _**${member.user.tag}** ᴀʟʀᴇᴀᴅʏ ʜᴀꜱ ᴛʜᴇ ʀᴏʟᴇ **${role.name}**!_`
        );
      }

      await member.roles.add(role);
      await interaction.editReply(
        `➥ _ꜱᴜᴄᴄᴇꜱꜱꜰᴜʟʟʏ ᴀᴅᴅᴇᴅ ʀᴏʟᴇ **${role.name}** ᴛᴏ **${member.user.tag}**!_`
      );
    } else if (subcommand === "remove") {
      if (!member.roles.cache.has(role.id)) {
        return await interaction.editReply(
          `➥ _**${member.user.tag}** ᴅᴏᴇꜱ ɴᴏᴛ ʜᴀᴠᴇ ᴛʜᴇ ʀᴏʟᴇ **${role.name}**!_`
        );
      }

      await member.roles.remove(role);
      await interaction.editReply(
        `➥ _ꜱᴜᴄᴄᴇꜱꜱꜰᴜʟʟʏ ʀᴇᴍᴏᴠᴇᴅ ʀᴏʟᴇ **${role.name}** ꜰʀᴏᴍ **${member.user.tag}**!_`
      );
    }
  } catch (error) {
    console.error("  Error in /managerole:", error);

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(
        "➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ᴍᴀɴᴀɢᴇ ʀᴏʟᴇ. ᴘʟᴇᴀꜱᴇ ᴄʜᴇᴄᴋ ᴛʜᴇ ʙᴏᴛ'ꜱ ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ!_"
      );
    } else {
      await interaction.reply({
        content: "➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ᴍᴀɴᴀɢᴇ ʀᴏʟᴇ. ᴘʟᴇᴀꜱᴇ ᴄʜᴇᴄᴋ ᴛʜᴇ ʙᴏᴛ'ꜱ ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ!_",
        flags: MessageFlags.Ephemeral,
      });
    }
  }
}
