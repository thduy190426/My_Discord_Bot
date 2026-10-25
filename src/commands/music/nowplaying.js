import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("nowplaying")
  .setDescription("Show information about the currently playing song.");

export async function execute(interaction) {
  try {
    const queue = interaction.client.distube.getQueue(interaction);
    if (!queue) {
      return await interaction.reply({ content: "➥ _ᴛʜᴇʀᴇ ɪꜱ ɴᴏ ᴍᴜꜱɪᴄ ᴘʟᴀʏɪɴɢ ʀɪɢʜᴛ ɴᴏᴡ!_", flags: MessageFlags.Ephemeral });
    }

    const song = queue.songs[0];
    const time = queue.formattedCurrentTime;
    const totalTime = song.formattedDuration;
    
    const total = song.duration || 1;
    const current = queue.currentTime || 0;
    const size = 15;
    const position = Math.round((current / total) * size);
    
    let bar = "▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬";
    if (position >= 0 && position <= size) {
        bar = "▬".repeat(position) + "🔘" + "▬".repeat(size - position);
    }

    const embed = new EmbedBuilder()
      .setColor("#2B2D31")
      .setTitle("🎵 ɴᴏᴡ ᴘʟᴀʏɪɴɢ")
      .setDescription(`[${song.name}](${song.url})`)
      .addFields(
        { name: "Progress", value: `\`${time}\` ${bar} \`${totalTime}\`` },
        { name: "Requested by", value: `${song.user}`, inline: true },
        { name: "Volume", value: `${queue.volume}%`, inline: true },
        { name: "Loop", value: `${queue.repeatMode === 0 ? "Off" : queue.repeatMode === 1 ? "Song" : "Queue"}`, inline: true }
      );

    if (song.thumbnail) {
      embed.setThumbnail(song.thumbnail);
    }

    await interaction.reply({ embeds: [embed] });
  } catch (error) {
    console.error("Error in /nowplaying:", error);
    await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_", flags: MessageFlags.Ephemeral });
  }
}
