import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";
import { isTicketChannel, archiveTicketTranscript, unregisterTicket } from "../../utils/tickets.js";

export const data = new SlashCommandBuilder()
  .setName("close")
  .setDescription("Close the current ticket and archive its transcript.")
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels);

export async function execute(interaction) {
  try {
    if (!isTicketChannel(interaction.channel)) {
      return await interaction.reply({
        content: "➥ _ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴄᴀɴ ᴏɴʟʏ ʙᴇ ᴜꜱᴇᴅ ɪɴ ᴀ ᴛɪᴄᴋᴇᴛ ᴄʜᴀɴɴᴇʟ!_",
        flags: MessageFlags.Ephemeral,
      });
    }

    await interaction.reply({ content: "➥ _Đang lưu transcript và đóng ticket trong 3 giây..._" });
    await archiveTicketTranscript(interaction.client, interaction.channel, interaction.user);
    await unregisterTicket(interaction.channel.id);

    setTimeout(() => {
      interaction.channel.delete().catch(console.error);
    }, 3000);
  } catch (error) {
    console.error("Error in /close:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_" }).catch(() => {});
    } else {
      await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_", flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
