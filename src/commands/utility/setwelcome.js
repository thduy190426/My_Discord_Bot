import { SlashCommandBuilder, PermissionFlagsBits, ChannelType, EmbedBuilder, MessageFlags } from "discord.js";
import { loadWelcomeConfig, saveWelcomeConfig } from "../../utils/welcome.js";

export const data = new SlashCommandBuilder()
  .setName("setwelcome")
  .setDescription("Set the welcome and leave channel for the server.")
  .addChannelOption(option =>
    option.setName("channel")
      .setDescription("The channel to send welcome and leave messages")
      .addChannelTypes(ChannelType.GuildText)
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const channel = interaction.options.getChannel("channel");
    const guildId = interaction.guild.id;

    const config = loadWelcomeConfig();
    config[guildId] = {
      channelId: channel.id
    };

    saveWelcomeConfig(config);

    const embed = new EmbedBuilder()
      .setColor("#00FF00")
      .setTitle("ꜱᴇᴛᴜᴘ ꜱᴜᴄᴄᴇꜱꜱꜰᴜʟ")
      .setDescription(`ᴛʜᴇ ᴡᴇʟᴄᴏᴍᴇ ᴀɴᴅ ʟᴇᴀᴠᴇ ᴄʜᴀɴɴᴇʟ ʜᴀꜱ ʙᴇᴇɴ ꜱᴇᴛ ᴛᴏ ${channel}.`);

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error("  Error in /setwelcome:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ꜱᴇᴛᴛɪɴɢ ᴛʜᴇ ᴡᴇʟᴄᴏᴍᴇ ᴄʜᴀɴɴᴇʟ!_");
    } else {
      await interaction.reply({
        content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ꜱᴇᴛᴛɪɴɢ ᴛʜᴇ ᴡᴇʟᴄᴏᴍᴇ ᴄʜᴀɴɴᴇʟ!_",
        flags: MessageFlags.Ephemeral,
      });
    }
  }
}
