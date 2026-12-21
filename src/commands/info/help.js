import {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ComponentType,
  MessageFlags,
} from "discord.js";

const CATEGORY_META = {
  info: { label: "Thông tin (Info)", emoji: "ℹ️", desc: "Xem thông tin bot, server, thành viên, kênh, role, ping." },
  moderation: { label: "Quản trị (Moderation)", emoji: "🛡️", desc: "Ban, kick, mute, timeout, warn, clear, lock, slowmode." },
  music: { label: "Âm nhạc (Music)", emoji: "🎵", desc: "Phát nhạc, hàng đợi, tua, lặp, 24/7, âm lượng." },
  utility: { label: "Tiện ích (Utility)", emoji: "🧰", desc: "Nhắc nhở, thông báo, DM, poll, AFK, snipe, trạng thái thoại." },
  leveling: { label: "Cấp độ (Leveling)", emoji: "⭐", desc: "Xem rank, bảng xếp hạng, cộng/trừ XP." },
  roles: { label: "Vai trò (Roles)", emoji: "🎭", desc: "Gán, gỡ, quản lý và đổi màu vai trò." },
  ticket: { label: "Hỗ trợ (Ticket)", emoji: "🎫", desc: "Tạo, quản lý thành viên, đóng và xuất transcript ticket." },
  giveaway: { label: "Sự kiện (Giveaway)", emoji: "🎉", desc: "Tạo, kết thúc và quay lại giải thưởng giveaway." },
  owo: { label: "Trợ thủ OwO (OwO)", emoji: "🐾", desc: "Cẩm nang, checklist, tra cứu lệnh, gem và nhắc hồi chiêu OwO." },
};

export const data = new SlashCommandBuilder()
  .setName("help")
  .setDescription("Display all available commands grouped by category or inspect a specific command.")
  .addStringOption(option =>
    option
      .setName("command")
      .setDescription("Name of a specific command to inspect (optional, without /).")
      .setRequired(false)
      .setAutocomplete(true)
  );

export async function autocomplete(interaction) {
  const focused = interaction.options.getFocused().replace(/^\//, "").toLowerCase().trim();
  const names = Array.from(interaction.client.commands.keys())
    .filter(name => name.includes(focused))
    .sort()
    .slice(0, 25);

  await interaction.respond(
    names.map(name => ({ name: `/${name}`, value: name }))
  );
}

function groupByCategory(commands) {
  const groups = new Map();
  for (const cmd of commands) {
    const cat = cmd.category || "other";
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(cmd);
  }
  for (const list of groups.values()) {
    list.sort((a, b) => a.data.name.localeCompare(b.data.name));
  }
  return groups;
}

export function buildOverviewEmbed(commands, groups, requester) {
  const embed = new EmbedBuilder()
    .setColor("#0099ff")
    .setTitle("📚 Danh sách lệnh của Bot")
    .setDescription(
      `Hiện có tổng cộng **${commands.length}** lệnh thuộc **${groups.size}** danh mục.\n` +
      "Chọn một danh mục ở menu bên dưới để xem chi tiết, hoặc dùng `/help command:<tên_lệnh>` để tra cứu nhanh."
    )
    .setFooter({ text: `Requested by ${requester.tag}`, iconURL: requester.displayAvatarURL() })
    .setTimestamp();

  for (const [catKey, list] of groups.entries()) {
    const meta = CATEGORY_META[catKey] || { label: catKey, emoji: "📁", desc: "" };
    const preview = list.map(c => `\`/${c.data.name}\``).join(", ");
    embed.addFields({
      name: `${meta.emoji} ${meta.label} (${list.length})`,
      value: preview.length > 1024 ? `${preview.slice(0, 1020)}...` : preview,
      inline: false,
    });
  }

  return embed;
}

export function buildCategoryEmbed(catKey, list, requester) {
  const meta = CATEGORY_META[catKey] || { label: catKey, emoji: "📁", desc: "" };
  const embed = new EmbedBuilder()
    .setColor("#5865F2")
    .setTitle(`${meta.emoji} ${meta.label} (${list.length} lệnh)`)
    .setDescription(meta.desc || "Danh sách lệnh trong danh mục này.")
    .setFooter({ text: `Requested by ${requester.tag}`, iconURL: requester.displayAvatarURL() })
    .setTimestamp();

  // Safely chunk fields so every field stays well under Discord's 1024-char limit
  let currentChunk = "";
  let chunkIndex = 1;
  for (const cmd of list) {
    const line = `> \`/${cmd.data.name}\` — ${cmd.data.description || "Không có mô tả"}\n`;
    if (currentChunk.length + line.length > 980) {
      embed.addFields({
        name: chunkIndex === 1 ? "Danh sách lệnh" : `Danh sách lệnh (tiếp ${chunkIndex})`,
        value: currentChunk.trim(),
        inline: false,
      });
      currentChunk = line;
      chunkIndex += 1;
    } else {
      currentChunk += line;
    }
  }
  if (currentChunk.trim()) {
    embed.addFields({
      name: chunkIndex === 1 ? "Danh sách lệnh" : `Danh sách lệnh (tiếp ${chunkIndex})`,
      value: currentChunk.trim(),
      inline: false,
    });
  }

  return embed;
}

export async function execute(interaction) {
  const commands = Array.from(interaction.client.commands.values());
  const query = interaction.options.getString("command")?.replace(/^\//, "").toLowerCase().trim();

  if (query) {
    const cmd = interaction.client.commands.get(query);
    if (!cmd) {
      return await interaction.reply({
        content: `❌ Không tìm thấy lệnh \`/${query}\`. Dùng \`/help\` để xem toàn bộ danh sách lệnh.`,
        flags: MessageFlags.Ephemeral,
      });
    }

    const json = cmd.data.toJSON();
    const meta = CATEGORY_META[cmd.category] || { label: cmd.category || "Khác", emoji: "📁" };
    const detailEmbed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle(`🔎 Chi tiết lệnh: /${json.name}`)
      .setDescription(json.description || "Không có mô tả.")
      .addFields({ name: "Danh mục", value: `${meta.emoji} ${meta.label}`, inline: true })
      .setFooter({ text: `Requested by ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
      .setTimestamp();

    if (json.options && json.options.length > 0) {
      const optLines = json.options.map(opt => {
        if (opt.type === 1) {
          const subOpts = (opt.options || [])
            .map(so => `${so.required ? `<${so.name}>` : `[${so.name}]`}`)
            .join(" ");
          return `• \`/${json.name} ${opt.name}${subOpts ? ` ${subOpts}` : ""}\` — ${opt.description}`;
        }
        return `• \`${opt.name}\` (${opt.required ? "bắt buộc" : "tùy chọn"}) — ${opt.description}`;
      });
      detailEmbed.addFields({
        name: "Tham số / Lệnh nhánh",
        value: optLines.join("\n").slice(0, 1024),
        inline: false,
      });
    }

    return await interaction.reply({ embeds: [detailEmbed], flags: MessageFlags.Ephemeral });
  }

  const groups = groupByCategory(commands);
  const overviewEmbed = buildOverviewEmbed(commands, groups, interaction.user);

  const options = [
    {
      label: "Tổng quan tất cả danh mục",
      value: "__overview__",
      description: `Xem toàn bộ ${commands.length} lệnh`,
      emoji: "📚",
    },
    ...Array.from(groups.entries()).map(([catKey, list]) => {
      const meta = CATEGORY_META[catKey] || { label: catKey, emoji: "📁", desc: `${list.length} lệnh` };
      return {
        label: `${meta.label} (${list.length})`,
        value: catKey,
        description: (meta.desc || `${list.length} lệnh`).slice(0, 100),
        emoji: meta.emoji,
      };
    }),
  ];

  const row = new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("help_category_select")
      .setPlaceholder("📂 Chọn danh mục lệnh cần xem...")
      .addOptions(options)
  );

  const replyMsg = await interaction.reply({
    embeds: [overviewEmbed],
    components: [row],
  });

  const collector = replyMsg.createMessageComponentCollector({
    componentType: ComponentType.StringSelect,
    time: 3 * 60 * 1000,
  });

  collector.on("collect", async i => {
    if (i.user.id !== interaction.user.id) {
      return i.reply({
        content: "Chỉ người gọi lệnh `/help` mới có thể chọn menu này! Hãy tự gõ `/help` nhé.",
        flags: MessageFlags.Ephemeral,
      });
    }

    const selected = i.values[0];
    if (selected === "__overview__") {
      await i.update({ embeds: [overviewEmbed], components: [row] });
    } else {
      const list = groups.get(selected) || [];
      await i.update({ embeds: [buildCategoryEmbed(selected, list, interaction.user)], components: [row] });
    }
  });

  collector.on("end", async () => {
    await interaction.editReply({ components: [] }).catch(() => {});
  });
}
