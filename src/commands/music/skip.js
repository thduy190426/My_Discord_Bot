import { SlashCommandBuilder, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("skip")
  .setDescription("Skip the currently playing song.");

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

    if (queue.songs.length === 1 && queue.autoplay === false) {
      await interaction.client.distube.stop(interaction);
      return await interaction.reply("➥ _ꜱᴋɪᴘᴘᴇᴅ! ɴᴏ ᴍᴏʀᴇ ꜱᴏɴɢꜱ ɪɴ ǫᴜᴇᴜᴇ._");
    }

    await interaction.client.distube.skip(interaction);
    await interaction.reply("➥ _ꜱᴋɪᴘᴘᴇᴅ!_");
  } catch (error) {
    console.error("Error in /skip:", error);
    await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_", flags: MessageFlags.Ephemeral });
  }
}
