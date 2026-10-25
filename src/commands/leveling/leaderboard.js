import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getLeaderboard } from '../../utils/leveling.js';

export const data = new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Xem bảng xếp hạng cấp độ của máy chủ (Top 10)');

export async function execute(interaction) {
    const guildId = interaction.guild.id;

    const topUsers = getLeaderboard(guildId, 10);

    if (topUsers.length === 0) {
        return interaction.reply({
            content: "Bảng xếp hạng hiện tại đang trống! Hãy chat thật nhiều để giành lấy top 1 nhé!",
            ephemeral: true
        });
    }

    const embed = new EmbedBuilder()
        .setTitle(`🏆 Bảng Xếp Hạng Cấp Độ - ${interaction.guild.name}`)
        .setColor('#FFD700')
        .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
        .setTimestamp()
        .setFooter({ text: `Được yêu cầu bởi ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() });

    let description = '';

    for (const user of topUsers) {
        let medal = '';
        if (user.rank === 1) medal = '🥇';
        else if (user.rank === 2) medal = '🥈';
        else if (user.rank === 3) medal = '🥉';
        else medal = `**#${user.rank}**`;

        let memberName = 'Người dùng ẩn danh';
        try {
            const member = await interaction.guild.members.fetch(user.userId);
            memberName = member.user.username;
        } catch (e) {
            memberName = 'Người dùng đã rời đi';
        }

        description += `${medal} | **${memberName}**\nCấp: \`${user.level}\` - Kinh nghiệm: \`${user.xp} XP\`\n\n`;
    }

    embed.setDescription(description);

    await interaction.reply({ embeds: [embed] });
}
