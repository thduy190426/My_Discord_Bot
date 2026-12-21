import {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  PermissionFlagsBits,
  MessageFlags,
} from "discord.js";
import ms from "ms";

const OPTION_EMOJIS = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣"];

export const data = new SlashCommandBuilder()
  .setName("poll")
  .setDescription("Create an interactive poll with live button voting (2-5 options).")
  .addStringOption(opt =>
    opt
      .setName("question")
      .setDescription("The poll question.")
      .setRequired(true)
      .setMaxLength(250)
  )
  .addStringOption(opt =>
    opt
      .setName("option1")
      .setDescription("Choice 1.")
      .setRequired(true)
      .setMaxLength(80)
  )
  .addStringOption(opt =>
    opt
      .setName("option2")
      .setDescription("Choice 2.")
      .setRequired(true)
      .setMaxLength(80)
  )
  .addStringOption(opt =>
    opt
      .setName("option3")
      .setDescription("Choice 3 (optional).")
      .setRequired(false)
      .setMaxLength(80)
  )
  .addStringOption(opt =>
    opt
      .setName("option4")
      .setDescription("Choice 4 (optional).")
      .setRequired(false)
      .setMaxLength(80)
  )
  .addStringOption(opt =>
    opt
      .setName("option5")
      .setDescription("Choice 5 (optional).")
      .setRequired(false)
      .setMaxLength(80)
  )
  .addStringOption(opt =>
    opt
      .setName("duration")
      .setDescription("How long the poll stays open (e.g. 5m, 15m, 1h; default: 15m, max: 2h).")
      .setRequired(false)
  );

function buildBar(count, total) {
  const filled = total === 0 ? 0 : Math.round((count / total) * 10);
  return "█".repeat(filled) + "░".repeat(10 - filled);
}

export async function execute(interaction) {
  try {
    const question = interaction.options.getString("question").trim();
    const choices = [
      interaction.options.getString("option1"),
      interaction.options.getString("option2"),
      interaction.options.getString("option3"),
      interaction.options.getString("option4"),
      interaction.options.getString("option5"),
    ]
      .filter(Boolean)
      .map(s => s.trim());

    const durationStr = interaction.options.getString("duration")?.trim() || "15m";
    const durationMs = ms(durationStr);
    if (typeof durationMs !== "number" || Number.isNaN(durationMs) || durationMs < 15_000 || durationMs > 2 * 60 * 60 * 1000) {
      return await interaction.reply({
        content: "❌ Thời lượng bình chọn không hợp lệ! Hãy nhập từ `15s` đến `2h` (ví dụ: `5m`, `15m`, `1h`).",
        flags: MessageFlags.Ephemeral,
      });
    }

    const endsAt = Date.now() + durationMs;
    const votes = new Map(); // userId -> choiceIndex

    const renderEmbed = (closed = false) => {
      const counts = choices.map(() => 0);
      for (const idx of votes.values()) {
        if (counts[idx] !== undefined) counts[idx] += 1;
      }
      const totalVotes = votes.size;

      const lines = choices.map((text, idx) => {
        const count = counts[idx];
        const pct = totalVotes === 0 ? 0 : Math.round((count / totalVotes) * 100);
        return `${OPTION_EMOJIS[idx]} **${text}**\n\`${buildBar(count, totalVotes)}\` **${count}** phiếu (${pct}%)`;
      });

      return new EmbedBuilder()
        .setColor(closed ? "#99AAB5" : "#5865F2")
        .setTitle(`📊 ${question}`)
        .setDescription(lines.join("\n\n"))
        .addFields({
          name: "Trạng thái",
          value: closed
            ? `🔒 Đã kết thúc • Tổng cộng **${totalVotes}** phiếu`
            : `🟢 Đang mở • Kết thúc <t:${Math.floor(endsAt / 1000)}:R> • Tổng **${totalVotes}** phiếu`,
          inline: false,
        })
        .setFooter({
          text: `Tạo bởi ${interaction.user.tag}`,
          iconURL: interaction.user.displayAvatarURL(),
        })
        .setTimestamp();
    };

    const renderRows = (disabled = false) => {
      const voteRow = new ActionRowBuilder();
      choices.forEach((text, idx) => {
        voteRow.addComponents(
          new ButtonBuilder()
            .setCustomId(`poll_vote_${idx}`)
            .setLabel(text.length > 25 ? `${text.slice(0, 22)}...` : text)
            .setEmoji(OPTION_EMOJIS[idx])
            .setStyle(ButtonStyle.Primary)
            .setDisabled(disabled)
        );
      });

      const controlRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("poll_end")
          .setLabel("Kết thúc bình chọn")
          .setEmoji("🔒")
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(disabled)
      );

      return [voteRow, controlRow];
    };

    const replyMsg = await interaction.reply({
      embeds: [renderEmbed(false)],
      components: renderRows(false),
    });

    const collector = replyMsg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: durationMs,
    });

    collector.on("collect", async i => {
      if (i.customId === "poll_end") {
        const isAuthor = i.user.id === interaction.user.id;
        const isMod = i.member?.permissions?.has(PermissionFlagsBits.ManageMessages);
        if (!isAuthor && !isMod) {
          return i.reply({
            content: "❌ Chỉ người tạo bình chọn hoặc Quản trị viên mới có thể kết thúc sớm!",
            flags: MessageFlags.Ephemeral,
          });
        }
        collector.stop("manual_end");
        return await i.update({
          embeds: [renderEmbed(true)],
          components: renderRows(true),
        });
      }

      if (i.customId.startsWith("poll_vote_")) {
        const idx = Number(i.customId.replace("poll_vote_", ""));
        const prev = votes.get(i.user.id);
        if (prev === idx) {
          votes.delete(i.user.id);
        } else {
          votes.set(i.user.id, idx);
        }

        await i.update({
          embeds: [renderEmbed(false)],
          components: renderRows(false),
        });
      }
    });

    collector.on("end", async (_, reason) => {
      if (reason !== "manual_end") {
        await interaction.editReply({
          embeds: [renderEmbed(true)],
          components: renderRows(true),
        }).catch(() => {});
      }
    });
  } catch (error) {
    console.error("Error in /poll:", error);
    const msg = `❌ Đã xảy ra lỗi khi tạo bình chọn: \`${error.message}\``;
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: msg }).catch(() => {});
    } else {
      await interaction.reply({ content: msg, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
