import { SlashCommandBuilder, PermissionsBitField, EmbedBuilder, MessageFlags } from 'discord.js';
import { addXP } from '../../utils/leveling.js';

export const data = new SlashCommandBuilder()
    .setName('addxp')
    .setDescription('Cộng điểm kinh nghiệm (XP) cho người dùng (Chỉ dành cho Admin)')
    .addUserOption(option => 
        option.setName('user')
            .setDescription('Người dùng bạn muốn cộng XP')
            .setRequired(true)
    )
    .addIntegerOption(option =>
        option.setName('amount')
            .setDescription('Số lượng XP muốn cộng')
            .setRequired(true)
            .setMinValue(1)
    )

    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator);

export async function execute(interaction) {

    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
        return interaction.reply({ content: '❌ Bạn không có quyền sử dụng lệnh này!', flags: MessageFlags.Ephemeral });
    }

    const targetUser = interaction.options.getUser('user');
    const amount = interaction.options.getInteger('amount');
    const guildId = interaction.guild.id;

    if (targetUser.bot) {
        return interaction.reply({ content: '❌ Không thể cộng XP cho bot!', flags: MessageFlags.Ephemeral });
    }

    try {
        const result = addXP(guildId, targetUser.id, amount);
        
        const embed = new EmbedBuilder()
            .setColor('Green')
            .setTitle('Thành công!')
            .setDescription(`✅ Đã cộng **${amount} XP** cho ${targetUser}!`)
            .addFields(
                { name: 'Cấp độ hiện tại', value: `${result.user.level}`, inline: true },
                { name: 'XP hiện tại', value: `${result.user.xp}`, inline: true }
            );

        if (result.leveledUp) {
            embed.setFooter({ text: '🎉 Người dùng này đã lên cấp!' });
        }

        await interaction.reply({ embeds: [embed] });
        
    } catch (error) {
        console.error("Lỗi khi dùng lệnh addxp:", error);
        await interaction.reply({ content: '❌ Có lỗi xảy ra khi cộng XP.', flags: MessageFlags.Ephemeral });
    }
}
