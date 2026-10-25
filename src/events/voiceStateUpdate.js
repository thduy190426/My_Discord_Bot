import { Events } from 'discord.js';
import { addXP } from '../utils/leveling.js';

const voiceJoinTimes = new Map();

export default {
    name: Events.VoiceStateUpdate,
    async execute(oldState, newState) {

        const member = newState.member || oldState.member;
        if (!member || member.user?.bot) return;

        const userId = member.id;
        const guildId = (newState.guild || oldState.guild).id;
        const voiceKey = `${guildId}:${userId}`;

        if (!oldState.channelId && newState.channelId) {
            voiceJoinTimes.set(voiceKey, Date.now());
            return;
        }

        if (oldState.channelId && !newState.channelId) {
            if (voiceJoinTimes.has(voiceKey)) {
                const joinTime = voiceJoinTimes.get(voiceKey);
                const leaveTime = Date.now();
                const minutesSpent = Math.floor((leaveTime - joinTime) / 60000);

                voiceJoinTimes.delete(voiceKey);

                if (minutesSpent > 0) {
                    const xpToAdd = minutesSpent * 5;
                    try {
                        addXP(guildId, userId, xpToAdd);
                    } catch (err) {
                        console.error("Lỗi khi cộng Voice XP:", err);
                    }
                }
            }
            return;
        }

        if (oldState.channelId && newState.channelId && oldState.channelId !== newState.channelId) {
            if (voiceJoinTimes.has(voiceKey)) {
                const joinTime = voiceJoinTimes.get(voiceKey);
                const switchTime = Date.now();
                const minutesSpent = Math.floor((switchTime - joinTime) / 60000);

                voiceJoinTimes.set(voiceKey, switchTime);

                if (minutesSpent > 0) {
                    const xpToAdd = minutesSpent * 5;
                    try {
                        addXP(guildId, userId, xpToAdd);
                    } catch (err) {
                        console.error("Lỗi khi cộng Voice XP lúc chuyển kênh:", err);
                    }
                }
            } else {
                voiceJoinTimes.set(voiceKey, Date.now());
            }
        }
    },
};
