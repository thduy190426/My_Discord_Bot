import { SlashCommandBuilder, AttachmentBuilder } from 'discord.js';
import { Font, RankCardBuilder } from 'canvacord';
import { getUser, getUserRank, getXPNeeded } from '../../utils/leveling.js';

Font.loadDefault();

export const data = new SlashCommandBuilder()
    .setName('rank')
    .setDescription('Xem cấp độ và điểm kinh nghiệm hiện tại của bạn hoặc người khác')
    .addUserOption(option => 
        option.setName('user')
            .setDescription('Người dùng bạn muốn xem Rank (bỏ trống để xem của chính mình)')
            .setRequired(false)
    );

export async function execute(interaction) {
    await interaction.deferReply();

    const targetUser = interaction.options.getUser('user') || interaction.user;

    if (targetUser.bot) {
        return interaction.editReply("🤖 Bot không có level nhé!");
    }

    const guildId = interaction.guild.id;
    const userId = targetUser.id;

    const userData = getUser(guildId, userId);
    const userRank = getUserRank(guildId, userId) || 0;
    const xpNeeded = getXPNeeded(userData.level);

    const card = new RankCardBuilder()
        .setAvatar(targetUser.displayAvatarURL({ extension: 'png', size: 256 }))
        .setCurrentXP(userData.xp)
        .setRequiredXP(xpNeeded)
        .setLevel(userData.level)
        .setRank(userRank)
        .setUsername(targetUser.username)

        .setDisplayName(targetUser.displayName) 
        .setStatus(targetUser.presence?.status || 'online')

        .setStyles({
            progressbar: {
                thumb: {
                    style: {
                        backgroundColor: "#5865F2",
                    }
                }
            }
        });

    const buffer = await card.build({ format: 'png' });
    const attachment = new AttachmentBuilder(buffer, { name: 'rank.png' });

    await interaction.editReply({ files: [attachment] });
}
