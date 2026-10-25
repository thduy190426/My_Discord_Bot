import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("rolecolor")
  .setDescription("Change the color of a role.")
  .addRoleOption(option =>
    option.setName("role")
      .setDescription("Select the role to change color")
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName("color")
      .setDescription("HEX color code (e.g., #ff0000 for red)")
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles);

export async function execute(interaction) {
  const role = interaction.options.getRole("role");
  const colorInput = interaction.options.getString("color");

  const hex = colorInput.startsWith("#") ? colorInput : `#${colorInput}`;

  const isValidHex = /^#([0-9A-F]{6})$/i.test(hex);

  if (!isValidHex) {
    return interaction.reply({
      content: "➥ _ɪɴᴠᴀʟɪᴅ ᴄᴏʟᴏʀ ᴄᴏᴅᴇ. ᴇxᴀᴍᴘʟᴇ_: `#3498db`!",
      flags: MessageFlags.Ephemeral
    });
  }

  if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return interaction.reply({ content: "➥ _ʙᴏᴛ ᴅᴏᴇꜱ ɴᴏᴛ ʜᴀᴠᴇ ᴍᴀɴᴀɢᴇ ʀᴏʟᴇꜱ ᴘᴇʀᴍɪꜱꜱɪᴏɴ!_", flags: MessageFlags.Ephemeral });
  }

  if (interaction.guild.members.me.roles.highest.comparePositionTo(role) <= 0) {
    return interaction.reply({
      content: "➥ _ʙᴏᴛ ᴄᴀɴɴᴏᴛ ᴄʜᴀɴɢᴇ ᴛʜᴇ ᴄᴏʟᴏʀ ᴏꜰ ᴛʜɪꜱ ʀᴏʟᴇ (ʀᴏʟᴇ ɪꜱ ʜɪɢʜᴇʀ ᴏʀ ᴇqᴜᴀʟ ᴛᴏ ʙᴏᴛ'ꜱ ʀᴏʟᴇ)!_",
      flags: MessageFlags.Ephemeral
    });
  }

  try {
    await role.setColor(hex);
    await interaction.reply(`➥ _ꜱᴜᴄᴄᴇꜱꜱꜰᴜʟʟʏ ᴄʜᴀɴɢᴇᴅ ᴛʜᴇ ᴄᴏʟᴏʀ ᴏꜰ ʀᴏʟᴇ_ **${role.name}** _ᴛᴏ_ ${hex}!`);
  } catch (err) {
    console.error(err);
    await interaction.reply({ content: "➥ _ᴄᴀɴɴᴏᴛ ᴄʜᴀɴɢᴇ ᴛʜᴇ ᴄᴏʟᴏʀ ᴏꜰ ᴛʜɪꜱ ʀᴏʟᴇ!_", flags: MessageFlags.Ephemeral });
  }
}
