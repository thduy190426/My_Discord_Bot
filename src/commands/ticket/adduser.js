import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("add_user")
  .setDescription("Add a user to the current ticket.")
  .addUserOption(option => 
    option.setName("user")
      .setDescription("The user to add")
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels);

export async function execute(interaction) {
  try {
    if (!interaction.channel.name.startsWith("ticket-")) {
      return await interaction.reply({ content: "➥ _ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴄᴀɴ ᴏɴʟʏ ʙᴇ ᴜꜱᴇᴅ ɪɴ ᴀ ᴛɪᴄᴋᴇᴛ ᴄʜᴀɴɴᴇʟ!_", flags: MessageFlags.Ephemeral });
    }

    const user = interaction.options.getUser("user");

    await interaction.channel.permissionOverwrites.create(user.id, {
      ViewChannel: true,
      SendMessages: true,
      ReadMessageHistory: true
    });

    await interaction.reply(`➥ _<@${user.id}> ʜᴀꜱ ʙᴇᴇɴ ᴀᴅᴅᴇᴅ ᴛᴏ ᴛʜᴇ ᴛɪᴄᴋᴇᴛ!_`);
  } catch (error) {
    console.error("Error in /add_user:", error);
    await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_", flags: MessageFlags.Ephemeral });
  }
}
