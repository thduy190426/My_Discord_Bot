import {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ComponentType,
  MessageFlags
} from "discord.js";
import { OWO_QUEST_CATEGORIES } from "../../utils/owoData.js";

export const data = new SlashCommandBuilder()
  .setName("owoguide")
  .setDescription("Cẩm nang hướng dẫn đầy đủ tất cả các loại nhiệm vụ trong bot OwO.");

export async function execute(interaction) {
  try {
    const defaultCat = OWO_QUEST_CATEGORIES[0];

    const generateEmbed = (cat) => {
      const embed = new EmbedBuilder()
        .setColor(0xffb6c1)
        .setTitle(`${cat.emoji} Cẩm nang nhiệm vụ: ${cat.name}`)
        .setDescription(`${cat.description}\n\n💡 **Mẹo làm nhiệm vụ:**\n_${cat.tips}_`)
        .setFooter({ text: "Bot OwO Quest Helper • Chọn danh mục bên dưới để xem thêm" })
        .setTimestamp();

      cat.commands.forEach(c => {
        embed.addFields({
          name: `\`${c.cmd}\``,
          value: `📝 ${c.desc}\n⏱️ _Hồi chiêu: ${c.cooldown}_`,
          inline: false
        });
      });

      return embed;
    };

    const selectOptions = OWO_QUEST_CATEGORIES.map(cat => ({
      label: cat.name.replace(/[^\p{L}\p{N}\s&()]/gu, "").trim(),
      value: cat.id,
      description: cat.description.slice(0, 95),
      emoji: cat.emoji
    }));

    const selectRow = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("owoguide_select")
        .setPlaceholder("📌 Chọn loại nhiệm vụ OwO để xem hướng dẫn chi tiết...")
        .addOptions(selectOptions)
    );

    const replyMsg = await interaction.reply({
      embeds: [generateEmbed(defaultCat)],
      components: [selectRow],
      flags: MessageFlags.Ephemeral
    });

    const collector = replyMsg.createMessageComponentCollector({
      componentType: ComponentType.StringSelect,
      time: 5 * 60 * 1000
    });

    collector.on("collect", async i => {
      if (i.user.id !== interaction.user.id) {
        return i.reply({ content: "Bạn không thể tương tác trên menu của người khác!", flags: MessageFlags.Ephemeral });
      }

      const selectedId = i.values[0];
      const targetCat = OWO_QUEST_CATEGORIES.find(c => c.id === selectedId) || defaultCat;

      await i.update({
        embeds: [generateEmbed(targetCat)],
        components: [selectRow]
      });
    });

  } catch (error) {
    console.error("Error in /owoguide:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: `Có lỗi xảy ra: ${error.message}` }).catch(() => {});
    } else {
      await interaction.reply({ content: `Có lỗi xảy ra: ${error.message}`, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
