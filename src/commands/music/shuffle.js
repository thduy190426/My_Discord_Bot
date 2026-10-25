import { SlashCommandBuilder, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("shuffle")
  .setDescription("Shuffle the music queue.");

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

    if (queue.songs.length <= 2) {
       return await interaction.reply({ content: "➥ _ɴᴏᴛ ᴇɴᴏᴜɢʜ ꜱᴏɴɢꜱ ɪɴ ᴛʜᴇ ǫᴜᴇᴜᴇ ᴛᴏ ꜱʜᴜꜰꜰʟᴇ!_", flags: MessageFlags.Ephemeral });
    }

    await queue.shuffle();
    await interaction.reply("➥ _ǫᴜᴇᴜᴇ ꜱʜᴜꜰꜰʟᴇᴅ!_");
  } catch (error) {
    console.error("Error in /shuffle:", error);
    await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_", flags: MessageFlags.Ephemeral });
  }
}
