import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from 'discord.js';
import { getLeaderboard } from '../../utils/leveling.js';

export const data = new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Xem bảng xếp hạng cấp độ của máy chủ (Top 10)');

export async function execute(interaction) {
    try {
        const guildId = interaction.guild.id;
        const topUsers = getLeaderboard(guildId, 10);

        if (topUsers.length === 0) {
            return await interaction.reply({
                content: "Bảng xếp hạng hiện tại đang trống! Hãy chat thật nhiều để giành lấy top 1 nhé!",
                flags: MessageFlags.Ephemeral
            });
        }

        await interaction.deferReply();

        // Check cache first, fetch missing members in parallel instead of sequentially
        const resolvedNames = await Promise.allSettled(
            topUsers.map(async user => {
                const cached = interaction.guild.members.cache.get(user.userId);
                if (cached) return cached.user.username;
                const fetched = await interaction.guild.members.fetch(user.userId);
                return fetched.user.username;
            })
        );

        const embed = new EmbedBuilder()
            .setTitle(`🏆 Bảng Xếp Hạng Cấp Độ - ${interaction.guild.name}`)
            .setColor('#FFD700')
            .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
            .setTimestamp()
            .setFooter({ text: `Được yêu cầu bởi ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() });

        let description = '';
        topUsers.forEach((user, idx) => {
            let medal = `**#${user.rank}**`;
            if (user.rank === 1) medal = '🥇';
            else if (user.rank === 2) medal = '🥈';
            else if (user.rank === 3) medal = '🥉';

            const result = resolvedNames[idx];
            const memberName = result.status === 'fulfilled' ? result.value : 'Người dùng đã rời đi';
            description += `${medal} | **${memberName}**\nCấp: \`${user.level}\` - Kinh nghiệm: \`${user.xp} XP\`\n\n`;
        });

        embed.setDescription(description);
        await interaction.editReply({ embeds: [embed] });
    } catch (error) {
        console.error("Error in /leaderboard:", error);
        if (interaction.deferred || interaction.replied) {
            await interaction.editReply({ content: "❌ Đã xảy ra lỗi khi tải bảng xếp hạng." }).catch(() => {});
        } else {
            await interaction.reply({ content: "❌ Đã xảy ra lỗi khi tải bảng xếp hạng.", flags: MessageFlags.Ephemeral }).catch(() => {});
        }
    }
}
