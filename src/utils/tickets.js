import path from "path";
import discordTranscripts from "discord-html-transcripts";
import { EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { safeReadJSON, safeWriteJSON } from "./atomicFile.js";
import { sendModLog } from "./modlog.js";

const dbPath = path.join(process.cwd(), "data", "tickets.json");

let memoryTickets = null;

function loadDB() {
  if (!memoryTickets) {
    memoryTickets = safeReadJSON(dbPath, {});
  }
  return memoryTickets;
}

export function sanitizeTicketSlug(name) {
  const cleaned = String(name || "user")
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return cleaned || "user";
}

export async function registerTicket(channelId, { guildId, ownerId }) {
  const db = loadDB();
  db[channelId] = {
    guildId,
    ownerId,
    createdAt: Date.now(),
  };
  await safeWriteJSON(dbPath, db);
  return db[channelId];
}

export function getTicketRecord(channelId) {
  const db = loadDB();
  return db[channelId] || null;
}

export async function unregisterTicket(channelId) {
  const db = loadDB();
  if (!db[channelId]) return;
  delete db[channelId];
  await safeWriteJSON(dbPath, db);
}

export function isTicketChannel(channel) {
  if (!channel) return false;
  if (getTicketRecord(channel.id)) return true;
  if (channel.topic && channel.topic.includes("[TICKET:")) return true;
  return Boolean(channel.name && channel.name.startsWith("ticket-"));
}

export function canCloseTicket(member, channel) {
  if (!member || !channel) return false;
  if (member.permissions?.has(PermissionFlagsBits.ManageChannels)) return true;
  const record = getTicketRecord(channel.id);
  if (record && record.ownerId === member.id) return true;
  if (channel.topic && channel.topic.includes(`[TICKET:${member.id}]`)) return true;
  return false;
}

export async function archiveTicketTranscript(client, channel, closedByUser) {
  try {
    const attachment = await discordTranscripts.createTranscript(channel, {
      limit: -1,
      returnType: "attachment",
      filename: `${channel.name}-transcript.html`,
      saveImages: true,
      poweredBy: false,
    });

    const record = getTicketRecord(channel.id);
    const embed = new EmbedBuilder()
      .setColor("#2B2D31")
      .setTitle("🎫 Ticket Closed & Archived")
      .addFields(
        { name: "Channel", value: `\`#${channel.name}\``, inline: true },
        { name: "Closed by", value: closedByUser ? `${closedByUser.tag}` : "Unknown", inline: true },
        { name: "Owner", value: record?.ownerId ? `<@${record.ownerId}>` : "Unknown", inline: true }
      )
      .setTimestamp();

    await sendModLog(client, channel.guild.id, embed, [attachment]);
  } catch (err) {
    console.warn(`[Tickets] Không thể lưu transcript cho kênh ${channel.id}:`, err.message);
  }
}
