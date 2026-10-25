import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("gend")
  .setDescription("End an active giveaway early.")
  .addStringOption(option => 
    option.setName("message_id")
      .setDescription("The message ID of the giveaway")
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);

export async function execute(interaction) {
  try {
    const messageId = interaction.options.getString("message_id");

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    await interaction.client.giveawaysManager.end(messageId);
    
    await interaction.editReply({ content: "➥ _Gɪᴠᴇᴀᴡᴀʏ ᴇɴᴅᴇᴅ!_" });
  } catch (error) {
    console.error("Error in /gend:", error);
    await interaction.editReply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴏʀ ɢɪᴠᴇᴀᴡᴀʏ ɴᴏᴛ ꜰᴏᴜɴᴅ!_" });
  }
}
