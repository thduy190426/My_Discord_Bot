import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("remove_user")
  .setDescription("Remove a user from the current ticket.")
  .addUserOption(option => 
    option.setName("user")
      .setDescription("The user to remove")
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels);

export async function execute(interaction) {
  try {
    if (!interaction.channel.name.startsWith("ticket-")) {
      return await interaction.reply({ content: "➥ _ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴄᴀɴ ᴏɴʟʏ ʙᴇ ᴜꜱᴇᴅ ɪɴ ᴀ ᴛɪᴄᴋᴇᴛ ᴄʜᴀɴɴᴇʟ!_", flags: MessageFlags.Ephemeral });
    }

    const user = interaction.options.getUser("user");

    await interaction.channel.permissionOverwrites.delete(user.id);

    await interaction.reply(`➥ _<@${user.id}> ʜᴀꜱ ʙᴇᴇɴ ʀᴇᴍᴏᴠᴇᴅ ꜰʀᴏᴍ ᴛʜᴇ ᴛɪᴄᴋᴇᴛ!_`);
  } catch (error) {
    console.error("Error in /remove_user:", error);
    await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_", flags: MessageFlags.Ephemeral });
  }
}
