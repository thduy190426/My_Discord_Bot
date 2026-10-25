import { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("roleinfo")
  .setDescription("Display detailed information about a role.")
  .addRoleOption(option =>
    option
      .setName("role")
      .setDescription("Select a role to view information.")
      .setRequired(true)
  );

export async function execute(interaction) {
  try {
    const role = interaction.options.getRole("role");

    if (!role) {
      return await interaction.reply({
        content: "➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ꜰɪɴᴅ ʀᴏʟᴇ!_",
        flags: MessageFlags.Ephemeral
      });
    }

    const memberCount = role.members.size;
    const permissions = role.permissions.toArray();
    const permissionsList = permissions.length > 0 
      ? permissions.map(perm => `\`${perm}\``).join(", ")
      : "_ɴᴏ ꜱᴘᴇᴄɪᴀʟ ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ_";

    const embed = new EmbedBuilder()
      .setTitle(`ʀᴏʟᴇ ɪɴꜰᴏʀᴍᴀᴛɪᴏɴ`)
      .setColor(role.color || "#99AAB5")
      .addFields(
        { name: "ɴᴀᴍᴇ", value: role.name, inline: true },
        { name: "ɪᴅ", value: role.id, inline: true },
        { name: "ᴄᴏʟᴏʀ", value: role.hexColor, inline: true },
        { name: "ᴍᴇᴍʙᴇʀꜱ", value: `${memberCount}`, inline: true },
        { name: "ᴘᴏꜱɪᴛɪᴏɴ", value: `${role.position}`, inline: true },
        { name: "ᴍᴇɴᴛɪᴏɴᴀʙʟᴇ", value: role.mentionable ? "ʏᴇꜱ" : "ɴᴏ", inline: true },
        { name: "ʜᴏɪꜱᴛᴇᴅ", value: role.hoist ? "ʏᴇꜱ" : "ɴᴏ", inline: true },
        { name: "ᴍᴀɴᴀɢᴇᴅ", value: role.managed ? "ʏᴇꜱ" : "ɴᴏ", inline: true },
        { name: "ᴄʀᴇᴀᴛᴇᴅ", value: `<t:${Math.floor(role.createdTimestamp / 1000)}:R>`, inline: true }
      )
      .setFooter({ text: `Requested by ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
      .setTimestamp();

    if (permissions.length > 0 && permissions.length <= 10) {
      embed.addFields({ name: "ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ", value: permissionsList, inline: false });
    } else if (permissions.length > 10) {
      embed.addFields({ name: "ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ", value: `_${permissions.length} ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ ɢʀᴀɴᴛᴇᴅ_`, inline: false });
    }

    await interaction.reply({ embeds: [embed] });
  } catch (error) {
    console.error("  Error in /roleinfo:", error);
    await interaction.reply({
      content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ꜰᴇᴛᴄʜɪɴɢ ʀᴏʟᴇ ɪɴꜰᴏʀᴍᴀᴛɪᴏɴ!_",
      flags: MessageFlags.Ephemeral
    });
  }
}
