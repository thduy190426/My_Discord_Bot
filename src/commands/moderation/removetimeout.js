import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } from "discord.js";
import { sendModLog } from "../../utils/modlog.js";

export const data = new SlashCommandBuilder()
  .setName("removetimeout")
  .setDescription("Remove timeout from a member.")
  .addUserOption(option =>
    option.setName("member")
      .setDescription("Select a member to remove timeout from")
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName("reason")
      .setDescription("Reason for removing the timeout")
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const member = interaction.options.getMember("member");
    const reason = interaction.options.getString("reason") || "ɴᴏ ʀᴇᴀꜱᴏɴ ᴘʀᴏᴠɪᴅᴇᴅ";

    if (!member) {
      return await interaction.editReply("➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ꜰɪɴᴅ ᴍᴇᴍʙᴇʀ!_");
    }

    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      return await interaction.editReply("➥ _ɪ ᴅᴏɴ'ᴛ ʜᴀᴠᴇ ᴘᴇʀᴍɪꜱꜱɪᴏɴ ᴛᴏ ᴍᴏᴅᴇʀᴀᴛᴇ ᴍᴇᴍʙᴇʀꜱ!_");
    }

    if (!member.isCommunicationDisabled()) {
      return await interaction.editReply(`➥ _**${member.user.tag}** ɪꜱ ɴᴏᴛ ɪɴ ᴛɪᴍᴇᴏᴜᴛ!_`);
    }

    await member.timeout(null, `ᴛɪᴍᴇᴏᴜᴛ ʀᴇᴍᴏᴠᴇᴅ ʙʏ ${interaction.user.tag} | ${reason}`);

    const embed = new EmbedBuilder()
      .setTitle("ᴛɪᴍᴇᴏᴜᴛ ʀᴇᴍᴏᴠᴇᴅ")
      .setColor("#00FF00")
      .setDescription(`**${member.user.tag}**'ꜱ ᴛɪᴍᴇᴏᴜᴛ ʜᴀꜱ ʙᴇᴇɴ ʀᴇᴍᴏᴠᴇᴅ.`)
      .addFields(
        { name: "ʀᴇᴀꜱᴏɴ", value: reason, inline: true },
        { name: "ᴍᴏᴅᴇʀᴀᴛᴏʀ", value: interaction.user.tag, inline: true }
      )
      .setFooter({ text: `User ID: ${member.id}` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
    await sendModLog(interaction.client, interaction.guild.id, embed);

    try {
      await member.send(
        `ʏᴏᴜʀ ᴛɪᴍᴇᴏᴜᴛ ɪɴ **${interaction.guild.name}** ʜᴀꜱ ʙᴇᴇɴ ʀᴇᴍᴏᴠᴇᴅ ᴇᴀʀʟʏ.\n` +
        `ʀᴇᴀꜱᴏɴ: ${reason}`
      );
    } catch {
      console.log(`Could not DM ${member.user.tag}`);
    }
  } catch (error) {
    console.error("  Error in /removetimeout:", error);

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ʀᴇᴍᴏᴠɪɴɢ ᴛʜᴇ ᴛɪᴍᴇᴏᴜᴛ!_");
    } else {
      await interaction.reply({
        content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ʀᴇᴍᴏᴠɪɴɢ ᴛʜᴇ ᴛɪᴍᴇᴏᴜᴛ!_",
        flags: MessageFlags.Ephemeral,
      });
    }
  }
}
