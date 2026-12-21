import {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  MessageFlags,
} from "discord.js";

const SONGS_PER_PAGE = 10;

export const data = new SlashCommandBuilder()
  .setName("queue")
  .setDescription("Show the current music queue with pagination.");

export async function execute(interaction) {
  try {
    const queue = interaction.client.distube.getQueue(interaction);

    if (!queue || !queue.songs.length) {
      return await interaction.reply({
        content: "➥ _ᴛʜᴇʀᴇ ɪꜱ ɴᴏ ᴍᴜꜱɪᴄ ᴘʟᴀʏɪɴɢ ʀɪɢʜᴛ ɴᴏᴡ!_",
        flags: MessageFlags.Ephemeral,
      });
    }

    let currentPage = 0;
    const totalPages = Math.max(1, Math.ceil(queue.songs.length / SONGS_PER_PAGE));

    const buildEmbed = (page) => {
      const start = page * SONGS_PER_PAGE;
      const slice = queue.songs.slice(start, start + SONGS_PER_PAGE);
      const q = slice
        .map((song, i) => {
          const index = start + i;
          return `${index === 0 ? "ɴᴏᴡ ᴘʟᴀʏɪɴɢ:" : `\`${index}.\``} ${song.name} - \`${song.formattedDuration}\``;
        })
        .join("\n");

      return new EmbedBuilder()
        .setColor("#2B2D31")
        .setTitle(`🎵 ᴍᴜꜱɪᴄ ǫᴜᴇᴜᴇ (${queue.songs.length} bài)`)
        .setDescription(q.slice(0, 4096))
        .setFooter({ text: `Trang ${page + 1}/${totalPages} • Âm lượng: ${queue.volume}%` });
    };

    const buildRow = (page, disabled = false) =>
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("queue_prev")
          .setLabel("Trước")
          .setEmoji("⬅️")
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(disabled || page <= 0),
        new ButtonBuilder()
          .setCustomId("queue_next")
          .setLabel("Sau")
          .setEmoji("➡️")
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(disabled || page >= totalPages - 1)
      );

    if (totalPages === 1) {
      return await interaction.reply({ embeds: [buildEmbed(0)] });
    }

    const replyMsg = await interaction.reply({
      embeds: [buildEmbed(currentPage)],
      components: [buildRow(currentPage)],
    });

    const collector = replyMsg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 2 * 60 * 1000,
    });

    collector.on("collect", async i => {
      if (i.user.id !== interaction.user.id) {
        return i.reply({
          content: "Chỉ người gọi lệnh `/queue` mới có thể chuyển trang!",
          flags: MessageFlags.Ephemeral,
        });
      }

      if (i.customId === "queue_prev" && currentPage > 0) currentPage -= 1;
      if (i.customId === "queue_next" && currentPage < totalPages - 1) currentPage += 1;

      await i.update({
        embeds: [buildEmbed(currentPage)],
        components: [buildRow(currentPage)],
      });
    });

    collector.on("end", async () => {
      await interaction.editReply({ components: [buildRow(currentPage, true)] }).catch(() => {});
    });
  } catch (error) {
    console.error("Error in /queue:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_" }).catch(() => {});
    } else {
      await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_", flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
