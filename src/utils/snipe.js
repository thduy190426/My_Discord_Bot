const snipeCache = new Map(); // channelId -> deleted message payload
const editSnipeCache = new Map(); // channelId -> edited message payload

export function recordDeletedMessage(message) {
  if (!message || !message.channel?.id || message.author?.bot) return;
  const hasContent = Boolean(message.content && message.content.trim().length > 0);
  const attachments = message.attachments
    ? Array.from(message.attachments.values()).map(a => ({ name: a.name, url: a.url, contentType: a.contentType }))
    : [];

  if (!hasContent && attachments.length === 0) return;

  snipeCache.set(message.channel.id, {
    content: message.content || "",
    authorTag: message.author?.tag || "Unknown User",
    authorId: message.author?.id || "Unknown",
    authorAvatar: message.author ? message.author.displayAvatarURL() : null,
    attachments,
    deletedAt: Date.now(),
  });
}

export function getSnipedMessage(channelId) {
  return snipeCache.get(channelId) || null;
}

export function clearSnipedMessage(channelId) {
  snipeCache.delete(channelId);
}

export function recordEditedMessage(oldMessage, newMessage) {
  if (!newMessage || !newMessage.channel?.id) return;
  if (oldMessage?.author?.bot || newMessage?.author?.bot) return;
  const oldContent = oldMessage?.content || "";
  const newContent = newMessage?.content || "";
  if (!oldContent && !newContent) return;
  if (oldContent === newContent) return;

  editSnipeCache.set(newMessage.channel.id, {
    oldContent,
    newContent,
    url: newMessage.url || null,
    authorTag: newMessage.author?.tag || oldMessage?.author?.tag || "Unknown User",
    authorId: newMessage.author?.id || oldMessage?.author?.id || "Unknown",
    authorAvatar: newMessage.author ? newMessage.author.displayAvatarURL() : null,
    editedAt: Date.now(),
  });
}

export function getEditSnipedMessage(channelId) {
  return editSnipeCache.get(channelId) || null;
}

export function clearEditSnipedMessage(channelId) {
  editSnipeCache.delete(channelId);
}
