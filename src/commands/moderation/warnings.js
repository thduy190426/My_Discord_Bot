import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } from "discord.js";
import { getWarnings } from "../../utils/warnings.js";

export const data = new SlashCommandBuilder()
  .setName("warnings")
  .setDescription("View warning history of a member.")
  .addUserOption(option =>
    option.setName("member")
      .setDescription("Select a member to view warnings")
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const member = interaction.options.getMember("member") || interaction.member;
    const userWarnings = getWarnings(interaction.guild.id, member.id);

    if (userWarnings.length === 0) {
      return await interaction.editReply(
        `➥ _**${member.user.tag}** ʜᴀꜱ ɴᴏ ᴡᴀʀɴɪɴɢꜱ._`
      );
    }

    const embed = new EmbedBuilder()
      .setTitle(`ᴡᴀʀɴɪɴɢ ʜɪꜱᴛᴏʀʏ ꜰᴏʀ ${member.user.tag}`)
      .setColor(userWarnings.length >= 3 ? "#FF0000" : userWarnings.length >= 2 ? "#FFA500" : "#FFFF00")
      .setDescription(`**${userWarnings.length}** ᴡᴀʀɴɪɴɢꜱ ꜰᴏᴜɴᴅ`)
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
      .setFooter({ text: `User ID: ${member.id}` })
      .setTimestamp();

    userWarnings.forEach((warning, index) => {
      embed.addFields({
        name: `ᴡᴀʀɴɪɴɢ #${index + 1} (${warning.id})`,
        value:
          `**ʀᴇᴀꜱᴏɴ:** ${warning.reason}\n` +
          `**ᴍᴏᴅᴇʀᴀᴛᴏʀ:** <@${warning.moderatorId}>\n` +
          `**ᴅᴀᴛᴇ:** <t:${Math.floor(warning.timestamp / 1000)}:F>`,
        inline: false
      });
    });

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error("  Error in /warnings:", error);

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ꜰᴇᴛᴄʜɪɴɢ ᴡᴀʀɴɪɴɢꜱ!_");
    } else {
      await interaction.reply({
        content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ꜰᴇᴛᴄʜɪɴɢ ᴡᴀʀɴɪɴɢꜱ!_",
        flags: MessageFlags.Ephemeral,
      });
    }
  }
}
