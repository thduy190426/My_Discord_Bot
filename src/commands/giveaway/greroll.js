import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("greroll")
  .setDescription("Reroll a giveaway winner.")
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

    await interaction.client.giveawaysManager.reroll(messageId);
    
    await interaction.editReply({ content: "➥ _Gɪᴠᴇᴀᴡᴀʏ ʀᴇʀᴏʟʟᴇᴅ!_" });
  } catch (error) {
    console.error("Error in /greroll:", error);
    await interaction.editReply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴏʀ ɢɪᴠᴇᴀᴡᴀʏ ɴᴏᴛ ꜰᴏᴜɴᴅ!_" });
  }
}
