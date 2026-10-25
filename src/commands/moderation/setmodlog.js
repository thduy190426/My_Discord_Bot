import { SlashCommandBuilder, PermissionFlagsBits, ChannelType, MessageFlags } from "discord.js";
import { getModlogConfig, saveModlogConfig } from "../../utils/modlog.js";

export const data = new SlashCommandBuilder()
  .setName("setmodlog")
  .setDescription("Set the channel for moderation logs.")
  .addChannelOption(option => 
    option.setName("channel")
      .setDescription("The channel to send modlogs to")
      .setRequired(true)
      .addChannelTypes(ChannelType.GuildText)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);

export async function execute(interaction) {
  try {
    const channel = interaction.options.getChannel("channel");
    const guildId = interaction.guild.id;

    const config = getModlogConfig();
    config[guildId] = channel.id;
    saveModlogConfig(config);

    await interaction.reply({ content: `➥ _Mᴏᴅʟᴏɢ ᴄʜᴀɴɴᴇʟ ʜᴀꜱ ʙᴇᴇɴ ꜱᴇᴛ ᴛᴏ <#${channel.id}>!_`, flags: MessageFlags.Ephemeral });
  } catch (error) {
    console.error("Error in /setmodlog:", error);
    await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_", flags: MessageFlags.Ephemeral });
  }
}
