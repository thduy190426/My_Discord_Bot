import { SlashCommandBuilder, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("loop")
  .setDescription("Set the loop mode for the music.")
  .addIntegerOption(option => 
    option.setName("mode")
      .setDescription("Choose the loop mode")
      .setRequired(true)
      .addChoices(
        { name: 'Off', value: 0 },
        { name: 'Song', value: 1 },
        { name: 'Queue', value: 2 }
      )
  );

export async function execute(interaction) {
  try {
    const voiceChannel = interaction.member.voice.channel;

    if (!voiceChannel) {
      return await interaction.reply({ content: "➥ _ʏᴏᴜ ᴍᴜꜱᴛ ʙᴇ ɪɴ ᴀ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ ᴛᴏ ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ!_", flags: MessageFlags.Ephemeral });
    }

    const queue = interaction.client.distube.getQueue(interaction);
    if (!queue) {
      return await interaction.reply({ content: "➥ _ᴛʜᴇʀᴇ ɪꜱ ɴᴏ ᴍᴜꜱɪᴄ ᴘʟᴀʏɪɴɢ ʀɪɢʜᴛ ɴᴏᴡ!_", flags: MessageFlags.Ephemeral });
    }

    let mode = interaction.options.getInteger("mode");
    mode = queue.setRepeatMode(mode);
    
    mode = mode === 0 ? "Off" : mode === 1 ? "Song" : "Queue";
    
    await interaction.reply(`➥ _ʟᴏᴏᴘ ᴍᴏᴅᴇ ꜱᴇᴛ ᴛᴏ **${mode}**!_`);
  } catch (error) {
    console.error("Error in /loop:", error);
    await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_", flags: MessageFlags.Ephemeral });
  }
}
