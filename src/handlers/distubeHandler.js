import { DisTube } from "distube";
import { YtDlpPlugin } from "@distube/yt-dlp";
import { SpotifyPlugin } from "@distube/spotify";
import { SoundCloudPlugin } from "@distube/soundcloud";
import ffmpegPath from "ffmpeg-for-homebridge";
import { is247 } from "../utils/settings247.js";
import { setMusicVoiceStatus, clearMusicVoiceStatus } from "../utils/voiceStatus.js";
import { ProxiedYouTubePlugin } from "../utils/ytStreamProxy.js";

export function initDisTube(client) {
  client.leaveTimeouts = new Map();

  function cancelLeaveTimeout(guildId) {
    if (client.leaveTimeouts.has(guildId)) {
      clearTimeout(client.leaveTimeouts.get(guildId));
      client.leaveTimeouts.delete(guildId);
    }
  }

  client.distube = new DisTube(client, {
    emitNewSongOnly: true,
    ffmpeg: {
      path: ffmpegPath ?? "ffmpeg",
    },
    plugins: [
      new ProxiedYouTubePlugin(),
      new SpotifyPlugin(),
      new SoundCloudPlugin(),
      new YtDlpPlugin({ update: false }),
    ],
  });

  const ffmpegLogBuffers = new Map();
  const FFMPEG_ERROR_RE = /exit:|http error|server returned|403|404|429|502|error|invalid|failed|unable|tls|ssl|permission|killed|signal|timed out|refused/i;

  client.distube
    .on("ffmpegDebug", (debug) => {
      const match = /^\[(\d+)\]\s*(.*)$/.exec(debug);
      const guildId = match ? match[1] : "global";
      const message = match ? match[2] : debug;
      // Redact query strings on media URLs before logging
      const sanitized = message.replace(/(https?:\/\/[^\s?]+)\?[^\s'"]+/g, "$1?<redacted>");

      const buf = sanitized.startsWith("[process] spawn:")
        ? []
        : (ffmpegLogBuffers.get(guildId) || []);
      buf.push(sanitized);
      if (buf.length > 20) buf.shift();
      ffmpegLogBuffers.set(guildId, buf);

      if (FFMPEG_ERROR_RE.test(sanitized)) {
        console.error(`[DisTube/FFmpeg][${guildId}] ${sanitized}`);
      }
    })
    .on("playSong", (queue, song) => {
      cancelLeaveTimeout(queue.id);
      const channelId = queue.voice?.channelId;
      if (channelId) {
        setMusicVoiceStatus(client, queue.id, channelId, song.name).catch(() => {});
      }
      queue.textChannel?.send(`➥ _ɴᴏᴡ ᴘʟᴀʏɪɴɢ:_ **${song.name}** - \`${song.formattedDuration}\``).catch(() => {});
    })
    .on("finishSong", (queue, song) => {
      if (song && !song.isLive && song.duration > 10 && queue.currentTime < 5) {
        const logs = ffmpegLogBuffers.get(queue.id) || [];
        console.error(
          `[DisTube] Song ended prematurely (${queue.currentTime.toFixed(1)}s / ${song.duration}s): ${song.name}\n` +
          (logs.length ? logs.map(l => `  ${l}`).join("\n") : "  (no ffmpeg debug output captured)")
        );
      }
    })
    .on("addSong", (queue, song) => {
      cancelLeaveTimeout(queue.id);
      queue.textChannel?.send(`➥ _ᴀᴅᴅᴇᴅ ᴛᴏ ǫᴜᴇᴜᴇ:_ **${song.name}** - \`${song.formattedDuration}\``).catch(() => {});
    })
    .on("empty", queue => {
      if (is247(queue.id)) return;

      cancelLeaveTimeout(queue.id);
      queue.textChannel?.send("➥ _ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ ɪꜱ ᴇᴍᴘᴛʏ! ʙᴏᴛ ᴡɪʟʟ ʟᴇᴀᴠᴇ ɪɴ 2 ᴍɪɴᴜᴛᴇꜱ ɪꜰ ɴᴏ ᴏɴᴇ ᴊᴏɪɴꜱ._").catch(() => {});

      const timeout = setTimeout(() => {
        if (!is247(queue.id)) {
          const voice = client.distube.voices.get(queue.id);
          if (voice) {
            const channel = client.channels.cache.get(voice.channelId);
            const humanMembers = channel?.members?.filter(m => !m.user.bot);
            if (!humanMembers || humanMembers.size === 0) {
              voice.leave();
              queue.textChannel?.send("➥ _ʟᴇꜰᴛ ᴛʜᴇ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ ʙᴇᴄᴀᴜꜱᴇ ɪᴛ ʀᴇᴍᴀɪɴᴇᴅ ᴇᴍᴘᴛʏ._").catch(() => {});
            }
          }
        }
        client.leaveTimeouts.delete(queue.id);
      }, 2 * 60 * 1000);

      client.leaveTimeouts.set(queue.id, timeout);
    })
    .on("finish", queue => {
      ffmpegLogBuffers.delete(queue.id);
      const channelId = queue.voice?.channelId;
      clearMusicVoiceStatus(client, queue.id, channelId).catch(() => {});

      if (is247(queue.id)) {
        queue.textChannel?.send("➥ _ǫᴜᴇᴜᴇ ꜰɪɴɪꜱʜᴇᴅ! (24/7 ᴍᴏᴅᴇ ɪꜱ ᴀᴄᴛɪᴠᴇ: ʙᴏᴛ ᴡɪʟʟ ꜱᴛᴀʏ ɪɴ ᴠᴏɪᴄᴇ)._").catch(() => {});
        return;
      }

      const LEAVE_DELAY = 10 * 60 * 1000;
      cancelLeaveTimeout(queue.id);

      queue.textChannel?.send("➥ _ǫᴜᴇᴜᴇ ꜰɪɴɪꜱʜᴇᴅ! ʙᴏᴛ ᴡɪʟʟ ꜱᴛᴀʏ ꜰᴏʀ 10 ᴍɪɴᴜᴛᴇꜱ ʙᴇꜰᴏʀᴇ ʟᴇᴀᴠɪɴɢ._").catch(() => {});

      const timeout = setTimeout(() => {
        if (!is247(queue.id)) {
          const currentQueue = client.distube.getQueue(queue.id);
          if (!currentQueue) {
            const voice = client.distube.voices.get(queue.id);
            if (voice) {
              voice.leave();
              queue.textChannel?.send("➥ _ʟᴇꜰᴛ ᴛʜᴇ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ ᴅᴜᴇ ᴛᴏ ɪɴᴀᴄᴛɪᴠɪᴛʏ._").catch(() => {});
            }
          }
        }
        client.leaveTimeouts.delete(queue.id);
      }, LEAVE_DELAY);

      client.leaveTimeouts.set(queue.id, timeout);
    })
    .on("disconnect", queue => {
      cancelLeaveTimeout(queue.id);
      ffmpegLogBuffers.delete(queue.id);
      clearMusicVoiceStatus(client, queue.id, queue.voice?.channelId).catch(() => {});
      queue.textChannel?.send("➥ _ᴅɪꜱᴄᴏɴɴᴇᴄᴛᴇᴅ ꜰʀᴏᴍ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ._").catch(() => {});
    })
    .on("error", (e, queue) => {
      console.error("[DisTube Error]", e);
      if (queue && queue.textChannel) {
        queue.textChannel.send(`➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ:_ ${e.toString().slice(0, 1970)}`).catch(() => {});
      }
    });

  return client.distube;
}
