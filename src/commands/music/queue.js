import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("queue")
  .setDescription("Show the current music queue.");

export async function execute(interaction) {
  try {
    const queue = interaction.client.distube.getQueue(interaction);
    
    if (!queue) {
      return await interaction.reply({ content: "➥ _ᴛʜᴇʀᴇ ɪꜱ ɴᴏ ᴍᴜꜱɪᴄ ᴘʟᴀʏɪɴɢ ʀɪɢʜᴛ ɴᴏᴡ!_", flags: MessageFlags.Ephemeral });
    }

    const q = queue.songs
      .slice(0, 10)
      .map((song, i) => `${i === 0 ? "ɴᴏᴡ ᴘʟᴀʏɪɴɢ:" : `${i}.`} ${song.name} - \`${song.formattedDuration}\``)
      .join("\n");

    const embed = new EmbedBuilder()
      .setColor("#2B2D31")
      .setTitle("ᴍᴜꜱɪᴄ ǫᴜᴇᴜᴇ")
      .setDescription(q);

    if (queue.songs.length > 10) {
      embed.setFooter({ text: `ᴀɴᴅ ${queue.songs.length - 10} ᴍᴏʀᴇ ꜱᴏɴɢ(ꜱ)` });
    }

    await interaction.reply({ embeds: [embed] });
  } catch (error) {
    console.error("Error in /queue:", error);
    await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_", flags: MessageFlags.Ephemeral });
  }
}
