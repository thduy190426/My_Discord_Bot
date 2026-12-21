import path from "path";
import crypto from "crypto";
import { EmbedBuilder } from "discord.js";
import { safeReadJSON, safeWriteJSON } from "./atomicFile.js";

const dbPath = path.join(process.cwd(), "data", "reminders.json");
const MAX_TIMEOUT_MS = 2_147_483_647; // ~24.8 days (Node.js 32-bit setTimeout max)

let memoryReminders = null;
const scheduledTimers = new Map(); // reminderId -> Timeout

function loadDB() {
  if (!memoryReminders) {
    memoryReminders = safeReadJSON(dbPath, []);
    if (!Array.isArray(memoryReminders)) {
      memoryReminders = [];
    }
  }
  return memoryReminders;
}

async function saveDB() {
  if (!memoryReminders) return;
  await safeWriteJSON(dbPath, memoryReminders);
}

export function getUserReminders(userId, guildId = null) {
  const db = loadDB();
  return db
    .filter(r => r.userId === userId && (!guildId || r.guildId === guildId))
    .sort((a, b) => a.remindAt - b.remindAt);
}

async function deliverReminder(client, reminder) {
  scheduledTimers.delete(reminder.id);

  // Remove from DB first so it won't double-fire on restart
  const db = loadDB();
  const idx = db.findIndex(r => r.id === reminder.id);
  if (idx !== -1) {
    db.splice(idx, 1);
    await saveDB();
  }

  const embed = new EmbedBuilder()
    .setColor("#FEE75C")
    .setTitle("⏰ Nhắc nhở đến giờ!")
    .setDescription(reminder.message)
    .addFields({
      name: "Đã đặt lúc",
      value: `<t:${Math.floor(reminder.createdAt / 1000)}:R>`,
      inline: true,
    })
    .setFooter({ text: `Reminder ID: ${reminder.id}` })
    .setTimestamp();

  if (reminder.useDM) {
    try {
      const user = await client.users.fetch(reminder.userId);
      await user.send({ content: `⏰ <@${reminder.userId}>`, embeds: [embed] });
      return;
    } catch (err) {
      console.warn(`[Reminders] Không thể gửi DM cho ${reminder.userId}, thử gửi về kênh gốc:`, err.message);
    }
  }

  try {
    const channel = await client.channels.fetch(reminder.channelId).catch(() => null);
    if (channel && channel.isTextBased()) {
      await channel.send({ content: `⏰ <@${reminder.userId}>`, embeds: [embed] });
    }
  } catch (err) {
    console.warn(`[Reminders] Không thể gửi nhắc nhở ${reminder.id} tới kênh ${reminder.channelId}:`, err.message);
  }
}

export function scheduleReminderTimer(client, reminder) {
  if (scheduledTimers.has(reminder.id)) {
    clearTimeout(scheduledTimers.get(reminder.id));
    scheduledTimers.delete(reminder.id);
  }

  const delay = Math.max(0, reminder.remindAt - Date.now());
  if (delay > MAX_TIMEOUT_MS) {
    const t = setTimeout(() => {
      scheduleReminderTimer(client, reminder);
    }, MAX_TIMEOUT_MS);
    scheduledTimers.set(reminder.id, t);
    return;
  }

  const t = setTimeout(() => {
    deliverReminder(client, reminder).catch(err =>
      console.error(`[Reminders] Lỗi khi gửi nhắc nhở ${reminder.id}:`, err)
    );
  }, delay);
  scheduledTimers.set(reminder.id, t);
}

export async function addReminder(client, { userId, guildId, channelId, message, delayMs, useDM = false }) {
  const db = loadDB();
  const id = crypto.randomBytes(3).toString("hex");
  const now = Date.now();
  const reminder = {
    id,
    userId,
    guildId,
    channelId,
    message,
    useDM: Boolean(useDM),
    createdAt: now,
    remindAt: now + delayMs,
  };

  db.push(reminder);
  await saveDB();

  if (client) {
    scheduleReminderTimer(client, reminder);
  }

  return reminder;
}

export async function cancelReminder(userId, reminderId) {
  const db = loadDB();
  const idx = db.findIndex(r => r.id === reminderId && r.userId === userId);
  if (idx === -1) return null;

  const [removed] = db.splice(idx, 1);
  if (scheduledTimers.has(reminderId)) {
    clearTimeout(scheduledTimers.get(reminderId));
    scheduledTimers.delete(reminderId);
  }
  await saveDB();
  return removed;
}

export function restoreReminders(client) {
  const db = loadDB();
  let restored = 0;
  for (const reminder of [...db]) {
    scheduleReminderTimer(client, reminder);
    restored += 1;
  }
  if (restored > 0) {
    console.log(`[Reminders] Đã khôi phục ${restored} lời nhắc đang chờ.`);
  }
  return restored;
}
