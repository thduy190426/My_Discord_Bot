import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";
import { setManualStatus, clearManualStatus, applyVoiceStatus, getManualStatus } from "../../utils/voiceStatus.js";

const PRESET_CHOICES = [
  { name: "😴 Đang ngủ", value: "😴 Đang ngủ" },
  { name: "🛁 Đang tắm", value: "🛁 Đang tắm" },
  { name: "🎮 Đang chơi game", value: "🎮 Đang chơi game" },
  { name: "📚 Đang đi học", value: "📚 Đang đi học" },
  { name: "🍜 Đang đi ăn", value: "🍜 Đang đi ăn" },
  { name: "📖 Đang học bài", value: "📖 Đang học bài" },
  { name: "🎬 Đang xem phim", value: "🎬 Đang xem phim" },
  { name: "☕ Đang đi cafe", value: "☕ Đang đi cafe" },
];

export const data = new SlashCommandBuilder()
  .setName("voicestatus")
  .setDescription("Cập nhật hoặc đặt trạng thái kênh thoại (Voice Channel Status).")
  .addStringOption(option =>
    option
      .setName("preset")
      .setDescription("Chọn trạng thái có sẵn.")
      .setRequired(false)
      .addChoices(...PRESET_CHOICES)
  )
  .addStringOption(option =>
    option
      .setName("custom")
      .setDescription("Nhập trạng thái tùy chỉnh của bạn (tối đa 500 ký tự).")
      .setRequired(false)
      .setMaxLength(500)
  )
  .addBooleanOption(option =>
    option
      .setName("clear")
      .setDescription("Đặt là True nếu muốn xóa trạng thái kênh hiện tại.")
      .setRequired(false)
  );

export async function execute(interaction) {
  try {
    const voiceChannel = interaction.member.voice?.channel;

    if (!voiceChannel) {
      return await interaction.reply({
        content: "➥ _ʙạɴ ᴄầɴ ᴠàᴏ ᴍộᴛ ᴋêɴʜ ᴛʜᴏạɪ để ꜱử ᴅụɴɢ ʟệɴʜ ɴàʏ!_",
        flags: MessageFlags.Ephemeral
      });
    }

    const botMember = interaction.guild.members.me;
    if (!botMember.permissionsIn(voiceChannel).has(PermissionFlagsBits.SetVoiceChannelStatus)) {
      return await interaction.reply({
        content: "➥ _ʙᴏᴛ ᴋʜôɴɢ ᴄó qᴜʏềɴ **Đặt trạng thái kênh thoại (Set Voice Channel Status)** ᴛʀᴏɴɢ ᴋêɴʜ ɴàʏ!_",
        flags: MessageFlags.Ephemeral
      });
    }

    const clear = interaction.options.getBoolean("clear");
    const preset = interaction.options.getString("preset");
    const custom = interaction.options.getString("custom");

    const guildId = interaction.guild.id;
    const channelId = voiceChannel.id;

    if (clear) {
      await clearManualStatus(channelId);
      await applyVoiceStatus(interaction.client, channelId);

      return await interaction.reply({
        content: `➥ _Đã **xóa trạng thái** của kênh thoại <#${channelId}>._`,
        flags: MessageFlags.Ephemeral
      });
    }

    const targetStatus = custom || preset;

    if (!targetStatus) {
      const current = getManualStatus(channelId);
      return await interaction.reply({
        content: current
          ? `➥ _ᴛʀạɴɢ ᴛʜáɪ ʜɪệɴ ᴛạɪ ᴄủᴀ ᴋêɴʜ: **${current}**.\n(Hãy chọn \`preset\`, nhập \`custom\` để đổi hoặc chọn \`clear: True\` để xóa)._`
          : "➥ _ᴠᴜɪ ʟòɴɢ ᴄʜọɴ ᴍộᴛ \`preset\`, ɴʜậᴘ \`custom\` ʜᴏặᴄ ᴄʜọɴ \`clear: True\` để đặᴛ ᴛʀạɴɢ ᴛʜáɪ!_",
        flags: MessageFlags.Ephemeral
      });
    }

    await setManualStatus(guildId, channelId, targetStatus);
    await applyVoiceStatus(interaction.client, channelId);

    return await interaction.reply({
      content: `➥ _Đã cập nhật trạng thái kênh thoại <#${channelId}> thành:_ **${targetStatus}**`,
      flags: MessageFlags.Ephemeral
    });

  } catch (error) {
    console.error("Error in /voicestatus:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: `➥ _Có lỗi xảy ra:_ \`${error.message}\`` }).catch(() => {});
    } else {
      await interaction.reply({
        content: `➥ _Có lỗi xảy ra:_ \`${error.message}\``,
        flags: MessageFlags.Ephemeral
      }).catch(() => {});
    }
  }
}
