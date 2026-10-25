import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("close")
  .setDescription("Close the current ticket.")
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels);

export async function execute(interaction) {
  try {
    if (!interaction.channel.name.startsWith("ticket-")) {
      return await interaction.reply({ content: "➥ _ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴄᴀɴ ᴏɴʟʏ ʙᴇ ᴜꜱᴇᴅ ɪɴ ᴀ ᴛɪᴄᴋᴇᴛ ᴄʜᴀɴɴᴇʟ!_", flags: MessageFlags.Ephemeral });
    }

    await interaction.reply({ content: "➥ _ᴄʟᴏꜱɪɴɢ ᴛɪᴄᴋᴇᴛ ɪɴ 3 ꜱᴇᴄᴏɴᴅꜱ..._" });
    setTimeout(() => {
      interaction.channel.delete().catch(console.error);
    }, 3000);
  } catch (error) {
    console.error("Error in /close:", error);
    await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_", flags: MessageFlags.Ephemeral });
  }
}
