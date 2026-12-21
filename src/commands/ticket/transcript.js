import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";
import discordTranscripts from "discord-html-transcripts";
import { isTicketChannel } from "../../utils/tickets.js";

export const data = new SlashCommandBuilder()
  .setName("transcript")
  .setDescription("Save the chat history of the current ticket.")
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels);

export async function execute(interaction) {
  try {
    if (!isTicketChannel(interaction.channel)) {
      return await interaction.reply({ content: "➥ _ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴄᴀɴ ᴏɴʟʏ ʙᴇ ᴜꜱᴇᴅ ɪɴ ᴀ ᴛɪᴄᴋᴇᴛ ᴄʜᴀɴɴᴇʟ!_", flags: MessageFlags.Ephemeral });
    }

    await interaction.deferReply();

    const attachment = await discordTranscripts.createTranscript(interaction.channel, {
      limit: -1, 
      returnType: 'attachment',
      filename: `${interaction.channel.name}-transcript.html`,
      saveImages: true, 
      poweredBy: false
    });

    await interaction.editReply({
      content: `➥ _ʜᴇʀᴇ ɪꜱ ᴛʜᴇ ᴛʀᴀɴꜱᴄʀɪᴘᴛ ꜰᴏʀ ᴛʜɪꜱ ᴛɪᴄᴋᴇᴛ:_`,
      files: [attachment]
    });
  } catch (error) {
    console.error("Error in /transcript:", error);
    if (interaction.deferred) {
       await interaction.editReply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ɢᴇɴᴇʀᴀᴛɪɴɢ ᴛʜᴇ ᴛʀᴀɴꜱᴄʀɪᴘᴛ!_" });
    } else {
       await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ɢᴇɴᴇʀᴀᴛɪɴɢ ᴛʜᴇ ᴛʀᴀɴꜱᴄʀɪᴘᴛ!_", flags: MessageFlags.Ephemeral });
    }
  }
}
