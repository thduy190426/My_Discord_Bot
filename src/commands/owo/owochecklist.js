import {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  MessageFlags
} from "discord.js";
import { getUserChecklist, toggleChecklistItem, resetUserChecklist } from "../../utils/owoReminder.js";

const TASK_DEFS = [
  { key: "daily", label: "Daily", emoji: "🎁", cmd: "owodaily" },
  { key: "vote", label: "Vote", emoji: "🗳️", cmd: "owovote" },
  { key: "cookie", label: "Cookie", emoji: "🍪", cmd: "owocookie" },
  { key: "pray", label: "Pray", emoji: "🙏", cmd: "owop" },
  { key: "hunt", label: "Hunt", emoji: "🏹", cmd: "owoh" },
  { key: "battle", label: "Battle", emoji: "⚔️", cmd: "owob" },
  { key: "quests", label: "Quests", emoji: "📜", cmd: "owoq" }
];

export const data = new SlashCommandBuilder()
  .setName("owochecklist")
  .setDescription("Bảng theo dõi và tích chọn các nhiệm vụ hàng ngày của bạn trong bot OwO.");

export async function execute(interaction) {
  try {
    const userId = interaction.user.id;
    let tasks = getUserChecklist(userId);

    const renderComponents = (currentTasks) => {
      const row1 = new ActionRowBuilder();
      const row2 = new ActionRowBuilder();

      TASK_DEFS.slice(0, 4).forEach(t => {
        const isDone = currentTasks[t.key];
        row1.addComponents(
          new ButtonBuilder()
            .setCustomId(`owocl_${t.key}`)
            .setLabel(`${t.label} ${isDone ? "✓" : ""}`)
            .setStyle(isDone ? ButtonStyle.Success : ButtonStyle.Secondary)
            .setEmoji(t.emoji)
        );
      });

      TASK_DEFS.slice(4).forEach(t => {
        const isDone = currentTasks[t.key];
        row2.addComponents(
          new ButtonBuilder()
            .setCustomId(`owocl_${t.key}`)
            .setLabel(`${t.label} ${isDone ? "✓" : ""}`)
            .setStyle(isDone ? ButtonStyle.Success : ButtonStyle.Secondary)
            .setEmoji(t.emoji)
        );
      });

      row2.addComponents(
        new ButtonBuilder()
          .setCustomId("owocl_reset")
          .setLabel("Làm mới")
          .setStyle(ButtonStyle.Danger)
          .setEmoji("🔄")
      );

      return [row1, row2];
    };

    const renderEmbed = (currentTasks) => {
      const completedCount = Object.values(currentTasks).filter(Boolean).length;
      const totalCount = TASK_DEFS.length;
      const progressPercent = Math.round((completedCount / totalCount) * 100);

      const itemsDescription = TASK_DEFS.map(t => {
        const isDone = currentTasks[t.key];
        const statusIcon = isDone ? "✅" : "⬜";
        return `${statusIcon} **${t.emoji} ${t.label}** (\`${t.cmd}\`) - ${isDone ? "_Đã hoàn thành_" : "_Chưa làm_"}`;
      }).join("\n");

      return new EmbedBuilder()
        .setColor(completedCount === totalCount ? 0x2ecc71 : 0x5865f2)
        .setTitle(`📝 Bảng Checklist nhiệm vụ OwO của ${interaction.user.username}`)
        .setDescription(`Tiến độ hôm nay: **${completedCount}/${totalCount} (${progressPercent}%)**\n\n${itemsDescription}\n\n_Bấm vào các nút bên dưới để đánh dấu hoàn thành hoặc bỏ chọn._`)
        .setFooter({ text: "Checklist sẽ tự động làm mới sang ngày mới mỗi 00:00." })
        .setTimestamp();
    };

    const replyMsg = await interaction.reply({
      embeds: [renderEmbed(tasks)],
      components: renderComponents(tasks),
      flags: MessageFlags.Ephemeral
    });

    const collector = replyMsg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 10 * 60 * 1000
    });

    collector.on("collect", async i => {
      if (i.user.id !== userId) {
        return i.reply({ content: "Bạn không thể sửa checklist của người khác!", flags: MessageFlags.Ephemeral });
      }

      const customId = i.customId;
      if (customId === "owocl_reset") {
        tasks = await resetUserChecklist(userId);
      } else if (customId.startsWith("owocl_")) {
        const key = customId.replace("owocl_", "");
        tasks = await toggleChecklistItem(userId, key);
      }

      await i.update({
        embeds: [renderEmbed(tasks)],
        components: renderComponents(tasks)
      });
    });

  } catch (error) {
    console.error("Error in /owochecklist:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: `Có lỗi xảy ra: ${error.message}` }).catch(() => {});
    } else {
      await interaction.reply({ content: `Có lỗi xảy ra: ${error.message}`, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
