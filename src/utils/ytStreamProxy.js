import http from "node:http";
import crypto from "node:crypto";
import { YouTubePlugin, YouTubeSong } from "@distube/youtube";
import { Quality, createPoTokenProvider, parseVideoId } from "@distube/ytdl-core";
import { DisTubeError } from "distube";

const STREAM_TTL_MS = 5 * 60 * 1000;

let proxyServer = null;
let proxyPort = null;
let proxyReadyPromise = null;
const pendingStreams = new Map();

function pruneExpiredStreams() {
  const now = Date.now();
  for (const [token, entry] of pendingStreams.entries()) {
    if (now - entry.createdAt > STREAM_TTL_MS) {
      pendingStreams.delete(token);
    }
  }
}

function handleProxyRequest(req, res) {
  const urlPath = req.url?.split("?")[0] || "";
  const match = /^\/stream\/([a-f0-9]{32})$/.exec(urlPath);
  if (!match || (req.method !== "GET" && req.method !== "HEAD")) {
    res.writeHead(404).end();
    return;
  }

  const entry = pendingStreams.get(match[1]);
  if (!entry || Date.now() - entry.createdAt > STREAM_TTL_MS) {
    pendingStreams.delete(match[1]);
    res.writeHead(404).end();
    return;
  }

  if (req.method === "HEAD") {
    res.writeHead(200, { "Content-Type": "application/octet-stream" }).end();
    return;
  }

  const isLive = Boolean(entry.info?.videoDetails?.isLive);
  const filter = isLive
    ? [{ hasAudio: true, isHLS: true }, { hasAudio: true }]
    : [{ hasAudio: true, hasVideo: false }, { hasAudio: true }];

  let sourceStream;
  try {
    sourceStream = entry.ytdl.download(entry.info, {
      quality: Quality.HighestAudio,
      filter,
      onRetry: ({ attempt, client, reason }) => {
        console.warn(`[YouTubeProxy] Retry #${attempt} (client=${client}): ${reason}`);
      },
    });
  } catch (err) {
    console.error("[YouTubeProxy] Failed to start download:", err?.message || err);
    if (!res.headersSent) res.writeHead(502).end();
    return;
  }

  let headersWritten = false;
  let closed = false;

  const cleanup = () => {
    if (closed) return;
    closed = true;
    if (sourceStream && !sourceStream.destroyed) {
      sourceStream.destroy();
    }
  };

  req.on("close", cleanup);
  res.on("close", cleanup);

  sourceStream.on("data", (chunk) => {
    if (closed) return;
    if (!headersWritten) {
      headersWritten = true;
      res.writeHead(200, {
        "Content-Type": "application/octet-stream",
        "Cache-Control": "no-store",
      });
    }
    if (!res.write(chunk)) {
      sourceStream.pause();
      res.once("drain", () => {
        if (!closed) sourceStream.resume();
      });
    }
  });

  sourceStream.on("end", () => {
    if (!closed && !res.writableEnded) {
      if (!headersWritten) {
        res.writeHead(200, { "Content-Type": "application/octet-stream" });
      }
      res.end();
    }
    cleanup();
  });

  sourceStream.on("error", (err) => {
    const attempts = Array.isArray(err?.attempts)
      ? err.attempts.map(a => `${a.client}:${a.code}(${a.reason})`).join(" | ")
      : "";
    console.error(
      `[YouTubeProxy] Stream error for ${entry.url}: ${err?.message || err}` +
      (attempts ? `\n  Attempts: ${attempts}` : "")
    );
    if (!headersWritten && !res.headersSent) {
      res.writeHead(502).end();
    } else if (!res.destroyed) {
      res.destroy();
    }
    cleanup();
  });
}

async function ensureProxyServer() {
  if (proxyPort !== null) return proxyPort;
  if (proxyReadyPromise) return proxyReadyPromise;

  proxyReadyPromise = new Promise((resolve, reject) => {
    const server = http.createServer(handleProxyRequest);
    server.on("error", (err) => {
      proxyReadyPromise = null;
      reject(err);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      proxyServer = server;
      proxyPort = typeof addr === "object" && addr ? addr.port : null;
      server.unref();
      resolve(proxyPort);
    });
  });

  return proxyReadyPromise;
}

function createLazyPoTokenGetter() {
  let providerPromise = null;

  return async function getPoToken(request) {
    if (!providerPromise) {
      providerPromise = createPoTokenProvider().catch((err) => {
        console.warn("[YouTubeProxy] PO token provider unavailable:", err?.message || err);
        providerPromise = null;
        throw err;
      });
    }
    const provider = await providerPromise;
    return provider(request);
  };
}

export class ProxiedYouTubePlugin extends YouTubePlugin {
  constructor(options = {}) {
    const ytdlOptions = {
      getPoToken: createLazyPoTokenGetter(),
      ...(process.env.YT_COOKIE ? { cookie: process.env.YT_COOKIE } : {}),
      ...(options.ytdlOptions || {}),
    };
    super({ ...options, ytdlOptions });
  }

  async getStreamURL(song) {
    if (!song.url || !parseVideoId(song.url)) {
      throw new DisTubeError("CANNOT_RESOLVE_SONG", song);
    }

    const info = await this.ytdl.getInfo(song.url);
    if (!info.formats.length) {
      throw new DisTubeError("UNAVAILABLE_VIDEO");
    }

    const newSong = new YouTubeSong(this, info, {});
    song.ageRestricted = newSong.ageRestricted;
    song.views = newSong.views;
    song.likes = newSong.likes;
    song.thumbnail = newSong.thumbnail;
    song.related = newSong.related;
    song.chapters = newSong.chapters;
    song.storyboards = newSong.storyboards;

    const port = await ensureProxyServer();
    pruneExpiredStreams();

    const token = crypto.randomBytes(16).toString("hex");
    pendingStreams.set(token, {
      ytdl: this.ytdl,
      info,
      url: song.url,
      createdAt: Date.now(),
    });

    console.log(`[YouTubeProxy] Prepared stream via client=${info.client} for ${song.name}`);
    return `http://127.0.0.1:${port}/stream/${token}`;
  }
}

export function closeYouTubeProxy() {
  pendingStreams.clear();
  if (proxyServer) {
    proxyServer.close();
    proxyServer = null;
    proxyPort = null;
    proxyReadyPromise = null;
  }
}
