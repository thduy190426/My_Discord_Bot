import { Events, EmbedBuilder } from "discord.js";
import { addXP } from "../utils/leveling.js";
import { isXPChannelIgnored, grantEligibleLevelRoles } from "../utils/levelConfig.js";
import { triggerOwoCooldown } from "../utils/owoReminder.js";
import { getAFK, clearAFK } from "../utils/afk.js";
import { getAutomodConfig, containsBadWord, isMemberIgnored } from "../utils/automod.js";

const userMessages = new Map();

const cleanupInterval = setInterval(() => {
  const now = Date.now();
  for (const [key, data] of userMessages.entries()) {
    if (now - data.lastMessageTimestamp > 5 * 60 * 1000) {
      userMessages.delete(key);
    }
  }
}, 60000);
if (typeof cleanupInterval.unref === "function") {
  cleanupInterval.unref();
}

export default {
  name: Events.MessageCreate,
  async execute(message) {
    try {
      if (message.author?.bot || !message.guild) return;

      const userId = message.author.id;
      const guildId = message.guild.id;
      const content = message.content.toLowerCase();
      const automod = getAutomodConfig(guildId);
      const bypassAutomod = isMemberIgnored(automod, message.channel.id, message.member);

      if (!bypassAutomod) {
        let shouldDelete = false;
        let reason = "";

        if (automod.scamLinksEnabled && automod.scamLinks.some(link => link && content.includes(link.toLowerCase()))) {
          shouldDelete = true;
          reason = "Gửi link lừa đảo / Phishing";
        }

        if (!shouldDelete && automod.badWordsEnabled && containsBadWord(content, automod.badWords)) {
          shouldDelete = true;
          reason = "Sử dụng từ ngữ không phù hợp (Bad words)";
        }

        if (shouldDelete) {
          try {
            await message.delete();
            const warningMsg = await message.channel.send(
              `${message.author}, tin nhắn của bạn đã bị xóa vì: **${reason}**!`
            );
            setTimeout(() => {
              warningMsg.delete().catch(() => {});
            }, 5000);
          } catch (error) {
            console.error("Không thể xóa tin nhắn hoặc gửi cảnh báo:", error);
          }
          return;
        }
      }

      // Xử lý trạng thái AFK: tắt AFK nếu chính chủ nhắn tin & báo AFK nếu tag người đang AFK
      const authorAfk = getAFK(guildId, userId);
      if (authorAfk) {
        await clearAFK(guildId, userId);
        message
          .reply({ content: `👋 Chào mừng ${message.author} quay lại! Trạng thái **AFK** của bạn đã được tự động tắt.` })
          .then(msg => setTimeout(() => msg.delete().catch(() => {}), 8000))
          .catch(() => {});
      }

      if (message.mentions?.users?.size > 0) {
        const afkNotices = [];
        for (const mentionedUser of message.mentions.users.values()) {
          if (mentionedUser.bot || mentionedUser.id === userId) continue;
          const afkData = getAFK(guildId, mentionedUser.id);
          if (afkData) {
            const sinceTs = Math.floor(afkData.since / 1000);
            afkNotices.push(`💤 **${mentionedUser.username}** hiện đang AFK (<t:${sinceTs}:R>): _${afkData.reason}_`);
          }
        }
        if (afkNotices.length > 0) {
          message
            .reply({ content: afkNotices.join("\n") })
            .then(msg => setTimeout(() => msg.delete().catch(() => {}), 10000))
            .catch(() => {});
        }
      }

      const userKey = `${guildId}:${userId}`;
      const now = Date.now();

      if (!userMessages.has(userKey)) {
        userMessages.set(userKey, { count: 1, lastMessageTimestamp: now, lastXpTimestamp: 0 });
      } else {
        const userData = userMessages.get(userKey);

        if (now - userData.lastMessageTimestamp < automod.spamWindowMs) {
          userData.count += 1;

          if (!bypassAutomod && automod.antiSpamEnabled && userData.count === automod.spamLimit) {
            try {
              await message.delete();

              const embed = new EmbedBuilder()
                .setColor("Red")
                .setTitle("Cảnh báo Spam!")
                .setDescription(`${message.author} đã bị Timeout ${Math.round(automod.timeoutMs / 60000)} phút vì spam tin nhắn!`)
                .setTimestamp();

              await message.channel.send({ embeds: [embed] });
              if (message.member?.moderatable) {
                await message.member.timeout(automod.timeoutMs, "Spam tin nhắn");
              }
            } catch (error) {
              console.log(`Không thể timeout người dùng ${message.author.tag}:`, error.message);
            }
          }
        } else {
          userData.count = 1;
        }
        userData.lastMessageTimestamp = now;
        userMessages.set(userKey, userData);
      }

      const userData = userMessages.get(userKey) || { lastXpTimestamp: 0 };
      const COOLDOWN_XP = 60000;

      if (
        message.member &&
        !message.member.isCommunicationDisabled() &&
        !isXPChannelIgnored(guildId, message.channel.id) &&
        now - userData.lastXpTimestamp >= COOLDOWN_XP
      ) {
        const xpToAdd = Math.floor(Math.random() * 11) + 15;

        try {
          const result = addXP(guildId, userId, xpToAdd);
          if (result.leveledUp) {
            const grantedRoles = await grantEligibleLevelRoles(message.member, result.user.level);
            const roleNotice = grantedRoles.length > 0
              ? `\n🎭 Bạn đã nhận được vai trò: ${grantedRoles.map(r => `**${r.name}**`).join(", ")}!`
              : "";
            await message.channel.send(
              `Chúc mừng ${message.author}! Bạn vừa lên **Cấp độ ${result.user.level}**!${roleNotice}`
            );
          }
        } catch (err) {
          console.error("Lỗi khi cộng XP:", err);
        }

        userData.lastXpTimestamp = now;
        userMessages.set(userKey, userData);
      }

      // Tự động theo dõi lệnh OwO để nhắc nhở hồi chiêu
      const cleanContent = content.trim();
      if (/^(owo\s*h|owoh|owo\s*hunt)(\s|$)/i.test(cleanContent)) {
        triggerOwoCooldown(message.client, userId, message.channel, "hunt");
      } else if (/^(owo\s*b|owob|owo\s*battle)(\s|$)/i.test(cleanContent)) {
        triggerOwoCooldown(message.client, userId, message.channel, "battle");
      } else if (/^(owo\s*p|owop|owo\s*pray|owo\s*c|owoc|owo\s*curse)(\s|$)/i.test(cleanContent)) {
        triggerOwoCooldown(message.client, userId, message.channel, "pray");
      } else if (/^(owo\s*cookie|owocookie)(\s|$)/i.test(cleanContent)) {
        triggerOwoCooldown(message.client, userId, message.channel, "cookie");
      } else if (/^(owo\s*vote|owovote)(\s|$)/i.test(cleanContent)) {
        triggerOwoCooldown(message.client, userId, message.channel, "vote");
      } else if (/^(owo\s*daily|owodaily)(\s|$)/i.test(cleanContent)) {
        triggerOwoCooldown(message.client, userId, message.channel, "daily");
      }
    } catch (err) {
      console.error("Lỗi trong messageCreate event:", err);
    }
  },
};
