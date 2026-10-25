import { Events, PermissionsBitField, EmbedBuilder } from 'discord.js';
import { addXP } from '../utils/leveling.js';

const BAD_WORDS = [
    'đù', 'đm', 'địt', 'lồn', 'cặc', 'chó đẻ', 'phò', 'đĩ', 'cứt', 'vcl', 'vl', 'đéo', 'cc'
];

const BAD_WORD_PATTERNS = BAD_WORDS.map(
    w => new RegExp(`(^|[^\\p{L}\\p{N}])${w}(?=$|[^\\p{L}\\p{N}])`, 'iu')
);

const SCAM_LINKS = [
    'discord-nitro', 'free-nitro', 'nitro-gift', 'steam-free', 'discord.gift/', 'gift-nitro'
];

const SPAM_LIMIT = 5;
const SPAM_TIME = 5000;
const TIMEOUT_DURATION = 5 * 60 * 1000;

const userMessages = new Map();

setInterval(() => {
    const now = Date.now();
    for (const [key, data] of userMessages.entries()) {
        if (now - data.lastMessageTimestamp > 5 * 60 * 1000) {
            userMessages.delete(key);
        }
    }
}, 60000);

export default {
    name: Events.MessageCreate,
    async execute(message) {
        try {
            if (message.author?.bot || !message.guild) return;

            const content = message.content.toLowerCase();
            let shouldDelete = false;
            let reason = '';

            if (SCAM_LINKS.some(link => content.includes(link))) {
                shouldDelete = true;
                reason = 'Gửi link lừa đảo / Phishing';
            }

            if (!shouldDelete) {
                const hasBadWord = BAD_WORD_PATTERNS.some(regex => regex.test(content));

                if (hasBadWord) {
                    shouldDelete = true;
                    reason = 'Sử dụng từ ngữ không phù hợp (Bad words)';
                }
            }

            if (shouldDelete) {
                try {
                    await message.delete();
                    const warningMsg = await message.channel.send(`${message.author}, tin nhắn của bạn đã bị xóa vì: **${reason}**!`);

                    setTimeout(() => {
                        warningMsg.delete().catch(() => {});
                    }, 5000);
                } catch (error) {
                    console.error("Không thể xóa tin nhắn hoặc gửi cảnh báo:", error);
                }
                return;
            }

            const userId = message.author.id;
            const guildId = message.guild.id;
            const userKey = `${guildId}:${userId}`;
            const now = Date.now();

            if (!userMessages.has(userKey)) {
                userMessages.set(userKey, { count: 1, lastMessageTimestamp: now, lastXpTimestamp: 0 });
            } else {
                const userData = userMessages.get(userKey);

                if (now - userData.lastMessageTimestamp < SPAM_TIME) {
                    userData.count += 1;
                    
                    if (userData.count === SPAM_LIMIT) {
                        try {
                            await message.delete();

                            const embed = new EmbedBuilder()
                                .setColor('Red')
                                .setTitle('Cảnh báo Spam!')
                                .setDescription(`${message.author} đã bị Timeout 5 phút vì spam tin nhắn!`)
                                .setTimestamp();
                                
                            await message.channel.send({ embeds: [embed] });
                            if (message.member?.moderatable) {
                                await message.member.timeout(TIMEOUT_DURATION, 'Spam tin nhắn');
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

            if (message.member && !message.member.isCommunicationDisabled() && now - userData.lastXpTimestamp >= COOLDOWN_XP) {
                const xpToAdd = Math.floor(Math.random() * 11) + 15;

                try {
                    const result = addXP(guildId, userId, xpToAdd);
                    if (result.leveledUp) {
                        message.channel.send(`Chúc mừng ${message.author}! Bạn vừa lên **Cấp độ ${result.user.level}**!`);
                    }
                } catch (err) {
                    console.error("Lỗi khi cộng XP:", err);
                }

                userData.lastXpTimestamp = now;
                userMessages.set(userKey, userData);
            }
        } catch (err) {
            console.error("Lỗi trong messageCreate event:", err);
        }
    },
};
