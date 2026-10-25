import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("ticket")
  .setDescription("Set up the ticket system panel.")
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);

export async function execute(interaction) {
  try {
    const embed = new EmbedBuilder()
      .setColor("#2B2D31")
      .setTitle("ꜱᴜᴘᴘᴏʀᴛ ᴛɪᴄᴋᴇᴛ")
      .setDescription("ᴄʟɪᴄᴋ ᴛʜᴇ ʙᴜᴛᴛᴏɴ ʙᴇʟᴏᴡ ᴛᴏ ᴏᴘᴇɴ ᴀ ᴘʀɪᴠᴀᴛᴇ ᴛɪᴄᴋᴇᴛ.");

    const button = new ButtonBuilder()
      .setCustomId("ticket_open")
      .setLabel("ᴏᴘᴇɴ ᴛɪᴄᴋᴇᴛ")
      .setStyle(ButtonStyle.Primary);

    const row = new ActionRowBuilder().addComponents(button);

    await interaction.channel.send({ embeds: [embed], components: [row] });
    
    await interaction.reply({ content: "➥ _ᴛɪᴄᴋᴇᴛ ᴘᴀɴᴇʟ ꜱᴇᴛᴜᴘ ꜱᴜᴄᴄᴇꜱꜱꜰᴜʟ!_", flags: MessageFlags.Ephemeral });
  } catch (error) {
    console.error("  Error in /ticket:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ꜱᴇᴛᴛɪɴɢ ᴜᴘ ᴛʜᴇ ᴛɪᴄᴋᴇᴛ ᴘᴀɴᴇʟ!_");
    } else {
      await interaction.reply({
        content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ꜱᴇᴛᴛɪɴɢ ᴜᴘ ᴛʜᴇ ᴛɪᴄᴋᴇᴛ ᴘᴀɴᴇʟ!_",
        flags: MessageFlags.Ephemeral,
      });
    }
  }
}
