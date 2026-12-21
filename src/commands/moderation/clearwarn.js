import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } from "discord.js";
import { sendModLog } from "../../utils/modlog.js";
import { loadWarnings, saveWarnings } from "../../utils/warnings.js";

export const data = new SlashCommandBuilder()
  .setName("clearwarn")
  .setDescription("Clear warnings from a member.")
  .addUserOption(option =>
    option.setName("member")
      .setDescription("Select a member to clear warnings")
      .setRequired(true)
  )
  .addIntegerOption(option =>
    option.setName("id")
      .setDescription("Specific warning ID to clear (leave empty to clear all)")
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const member = interaction.options.getMember("member");
    const warningId = interaction.options.getInteger("id");

    if (!member) {
      return await interaction.editReply("➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ꜰɪɴᴅ ᴍᴇᴍʙᴇʀ!_");
    }

    const warnings = loadWarnings();
    const guildId = interaction.guild.id;
    const userId = member.id;

    if (!warnings[guildId] || !warnings[guildId][userId] || warnings[guildId][userId].length === 0) {
      return await interaction.editReply(`➥ _**${member.user.tag}** ʜᴀꜱ ɴᴏ ᴡᴀʀɴɪɴɢꜱ ᴛᴏ ᴄʟᴇᴀʀ._`);
    }

    let message;

    if (warningId) {
      const initialLength = warnings[guildId][userId].length;
      warnings[guildId][userId] = warnings[guildId][userId].filter(w => w.id !== warningId);
      
      if (warnings[guildId][userId].length === initialLength) {
        return await interaction.editReply(`➥ _ᴡᴀʀɴɪɴɢ #${warningId} ɴᴏᴛ ꜰᴏᴜɴᴅ ꜰᴏʀ **${member.user.tag}**._`);
      }

      message = `➥ _ᴄʟᴇᴀʀᴇᴅ ᴡᴀʀɴɪɴɢ #${warningId} ꜰʀᴏᴍ **${member.user.tag}**._`;
    } else {
      const count = warnings[guildId][userId].length;
      delete warnings[guildId][userId];
      message = `➥ _ᴄʟᴇᴀʀᴇᴅ ᴀʟʟ **${count}** ᴡᴀʀɴɪɴɢꜱ ꜰʀᴏᴍ **${member.user.tag}**._`;
    }

    await saveWarnings(warnings);

    const embed = new EmbedBuilder()
      .setTitle("ᴡᴀʀɴɪɴɢꜱ ᴄʟᴇᴀʀᴇᴅ")
      .setColor("#00FF00")
      .setDescription(message)
      .addFields(
        { name: "ᴍᴇᴍʙᴇʀ", value: `${member.user.tag} (${member.id})`, inline: true },
        { name: "ᴄʟᴇᴀʀᴇᴅ ʙʏ", value: interaction.user.tag, inline: true },
        { name: "ʀᴇᴍᴀɪɴɪɴɢ ᴡᴀʀɴɪɴɢꜱ", value: `${warnings[guildId]?.[userId]?.length || 0}`, inline: true }
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
    await sendModLog(interaction.client, interaction.guild.id, embed);
  } catch (error) {
    console.error("  Error in /clearwarn:", error);

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ᴄʟᴇᴀʀɪɴɢ ᴡᴀʀɴɪɴɢꜱ!_");
    } else {
      await interaction.reply({
        content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ᴄʟᴇᴀʀɪɴɢ ᴡᴀʀɴɪɴɢꜱ!_",
        flags: MessageFlags.Ephemeral,
      });
    }
  }
}
