import {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  MessageFlags,
} from "discord.js";
import { clearMusicVoiceStatus } from "../../utils/voiceStatus.js";

export const data = new SlashCommandBuilder()
  .setName("nowplaying")
  .setDescription("Show the currently playing song with interactive playback controls.");

function buildNowPlayingEmbed(queue) {
  const song = queue.songs[0];
  const time = queue.formattedCurrentTime;
  const totalTime = song.formattedDuration;

  const total = song.duration || 1;
  const current = queue.currentTime || 0;
  const size = 15;
  const position = Math.min(size, Math.max(0, Math.round((current / total) * size)));
  const bar = "▬".repeat(position) + "🔘" + "▬".repeat(size - position);

  const loopText = queue.repeatMode === 0 ? "Off" : queue.repeatMode === 1 ? "Song" : "Queue";

  const embed = new EmbedBuilder()
    .setColor("#2B2D31")
    .setTitle("🎵 ɴᴏᴡ ᴘʟᴀʏɪɴɢ")
    .setDescription(`[${song.name}](${song.url})`)
    .addFields(
      { name: "Progress", value: `\`${time}\` ${bar} \`${totalTime}\`` },
      { name: "Requested by", value: `${song.user}`, inline: true },
      { name: "Volume", value: `${queue.volume}%`, inline: true },
      { name: "Loop", value: `${loopText}`, inline: true },
      { name: "Status", value: queue.paused ? "⏸️ Paused" : "▶️ Playing", inline: true }
    );

  if (song.thumbnail) {
    embed.setThumbnail(song.thumbnail);
  }
  return embed;
}

function buildControlRow(queue, disabled = false) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("np_toggle")
      .setLabel(queue?.paused ? "Tiếp tục" : "Tạm dừng")
      .setEmoji(queue?.paused ? "▶️" : "⏸️")
      .setStyle(ButtonStyle.Primary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId("np_skip")
      .setLabel("Qua bài")
      .setEmoji("⏭️")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId("np_loop")
      .setLabel("Lặp")
      .setEmoji("🔁")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId("np_stop")
      .setLabel("Dừng")
      .setEmoji("⏹️")
      .setStyle(ButtonStyle.Danger)
      .setDisabled(disabled)
  );
}

export async function execute(interaction) {
  try {
    const queue = interaction.client.distube.getQueue(interaction);
    if (!queue || !queue.songs.length) {
      return await interaction.reply({
        content: "➥ _ᴛʜᴇʀᴇ ɪꜱ ɴᴏ ᴍᴜꜱɪᴄ ᴘʟᴀʏɪɴɢ ʀɪɢʜᴛ ɴᴏᴡ!_",
        flags: MessageFlags.Ephemeral,
      });
    }

    const replyMsg = await interaction.reply({
      embeds: [buildNowPlayingEmbed(queue)],
      components: [buildControlRow(queue)],
    });

    const collector = replyMsg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 3 * 60 * 1000,
    });

    collector.on("collect", async i => {
      const memberVC = i.member?.voice?.channel;
      const botVC = i.guild.members.me?.voice?.channel;
      if (!memberVC || (botVC && botVC.id !== memberVC.id)) {
        return i.reply({
          content: "➥ _Bạn phải ở cùng kênh thoại với bot để dùng nút điều khiển!_",
          flags: MessageFlags.Ephemeral,
        });
      }

      const activeQueue = interaction.client.distube.getQueue(i.guildId);
      if (!activeQueue || !activeQueue.songs.length) {
        collector.stop("ended");
        return await i.update({
          content: "➥ _Không còn bài hát nào đang phát._",
          components: [buildControlRow(null, true)],
        });
      }

      try {
        if (i.customId === "np_toggle") {
          if (activeQueue.paused) activeQueue.resume();
          else activeQueue.pause();
          return await i.update({
            embeds: [buildNowPlayingEmbed(activeQueue)],
            components: [buildControlRow(activeQueue)],
          });
        }

        if (i.customId === "np_loop") {
          const nextMode = (activeQueue.repeatMode + 1) % 3;
          activeQueue.setRepeatMode(nextMode);
          return await i.update({
            embeds: [buildNowPlayingEmbed(activeQueue)],
            components: [buildControlRow(activeQueue)],
          });
        }

        if (i.customId === "np_skip") {
          if (activeQueue.songs.length === 1 && !activeQueue.autoplay) {
            await interaction.client.distube.stop(i.guildId);
            clearMusicVoiceStatus(interaction.client, i.guildId, botVC?.id).catch(() => {});
            collector.stop("ended");
            return await i.update({
              content: "➥ _Đã qua bài! Hết nhạc trong hàng đợi._",
              components: [buildControlRow(activeQueue, true)],
            });
          }
          await interaction.client.distube.skip(i.guildId);
          return await i.update({
            embeds: [buildNowPlayingEmbed(activeQueue)],
            components: [buildControlRow(activeQueue)],
          });
        }

        if (i.customId === "np_stop") {
          await interaction.client.distube.stop(i.guildId);
          clearMusicVoiceStatus(interaction.client, i.guildId, botVC?.id).catch(() => {});
          collector.stop("ended");
          return await i.update({
            content: "➥ _Đã dừng phát nhạc và xóa hàng đợi._",
            components: [buildControlRow(activeQueue, true)],
          });
        }
      } catch (btnErr) {
        console.error("Error in nowplaying button:", btnErr);
        await i.reply({ content: `➥ _Lỗi:_ \`${btnErr.message}\``, flags: MessageFlags.Ephemeral }).catch(() => {});
      }
    });

    collector.on("end", async (_, reason) => {
      if (reason !== "ended") {
        const activeQueue = interaction.client.distube.getQueue(interaction.guildId);
        await interaction.editReply({ components: [buildControlRow(activeQueue, true)] }).catch(() => {});
      }
    });
  } catch (error) {
    console.error("Error in /nowplaying:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_" }).catch(() => {});
    } else {
      await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_", flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
