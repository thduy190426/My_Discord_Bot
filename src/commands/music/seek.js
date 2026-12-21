import { SlashCommandBuilder, MessageFlags } from "discord.js";

export function parseTimestampToSeconds(input) {
  if (!input || typeof input !== "string") return null;
  const trimmed = input.trim();

  // Plain non-negative integer seconds (e.g. "90")
  if (/^\d+$/.test(trimmed)) {
    return Number(trimmed);
  }

  // mm:ss or hh:mm:ss
  const parts = trimmed.split(":");
  if (parts.length < 2 || parts.length > 3) return null;
  if (!parts.every(p => /^\d{1,2}$/.test(p))) return null;

  const nums = parts.map(Number);
  if (parts.length === 2) {
    const [mins, secs] = nums;
    if (secs >= 60) return null;
    return mins * 60 + secs;
  }

  const [hours, mins, secs] = nums;
  if (mins >= 60 || secs >= 60) return null;
  return hours * 3600 + mins * 60 + secs;
}

export function formatSeconds(totalSec) {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = Math.floor(totalSec % 60);
  const pad = n => String(n).padStart(2, "0");
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${mins}:${pad(secs)}`;
}

export const data = new SlashCommandBuilder()
  .setName("seek")
  .setDescription("Jump to a specific timestamp in the currently playing song.")
  .addStringOption(opt =>
    opt
      .setName("time")
      .setDescription("Target timestamp (e.g. 1:30, 0:45, 1:02:10, or seconds like 90).")
      .setRequired(true)
  );

export async function execute(interaction) {
  try {
    const voiceChannel = interaction.member.voice?.channel;
    if (!voiceChannel) {
      return await interaction.reply({
        content: "➥ _ʏᴏᴜ ᴍᴜꜱᴛ ʙᴇ ɪɴ ᴀ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ ᴛᴏ ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ!_",
        flags: MessageFlags.Ephemeral,
      });
    }

    const queue = interaction.client.distube.getQueue(interaction);
    if (!queue || !queue.songs.length) {
      return await interaction.reply({
        content: "➥ _ᴛʜᴇʀᴇ ɪꜱ ɴᴏ ᴍᴜꜱɪᴄ ᴘʟᴀʏɪɴɢ ʀɪɢʜᴛ ɴᴏᴡ!_",
        flags: MessageFlags.Ephemeral,
      });
    }

    const rawTime = interaction.options.getString("time");
    const seconds = parseTimestampToSeconds(rawTime);
    if (seconds === null || seconds < 0) {
      return await interaction.reply({
        content: "➥ _Định dạng thời gian không hợp lệ! Ví dụ: `1:30`, `0:45`, hoặc `90`._",
        flags: MessageFlags.Ephemeral,
      });
    }

    const currentSong = queue.songs[0];
    if (currentSong.isLive) {
      return await interaction.reply({
        content: "➥ _Không thể tua trên luồng phát trực tiếp (Livestream)!_",
        flags: MessageFlags.Ephemeral,
      });
    }

    if (currentSong.duration && seconds >= currentSong.duration) {
      return await interaction.reply({
        content: `➥ _Thời điểm \`${formatSeconds(seconds)}\` vượt quá độ dài bài hát (\`${currentSong.formattedDuration}\`)!_`,
        flags: MessageFlags.Ephemeral,
      });
    }

    await queue.seek(seconds);
    await interaction.reply(`➥ _Đã tua bài hát đến mốc:_ **\`${formatSeconds(seconds)}\`**`);
  } catch (error) {
    console.error("Error in /seek:", error);
    const msg = `➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ:_ \`${error.message}\``;
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: msg }).catch(() => {});
    } else {
      await interaction.reply({ content: msg, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
