import { SlashCommandBuilder, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("move")
  .setDescription("Move a song in the queue to a different position.")
  .addIntegerOption(opt =>
    opt
      .setName("from")
      .setDescription("Current position in /queue (starts at 1).")
      .setRequired(true)
      .setMinValue(1)
  )
  .addIntegerOption(opt =>
    opt
      .setName("to")
      .setDescription("New position in /queue (starts at 1).")
      .setRequired(true)
      .setMinValue(1)
  );

export async function execute(interaction) {
  try {
    const voiceChannel = interaction.member.voice?.channel;
    if (!voiceChannel) {
      return await interaction.reply({
        content: "➥ _ʏᴏᴜ ᴍᴜꜱᴛ ʙᴇ ɪɴ ᴀ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ ᴛᴏ ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ!_",
        flags: MessageFlags.Ephemeral,
      });
    }

    const botVoiceChannel = interaction.guild.members.me?.voice?.channel;
    if (botVoiceChannel && botVoiceChannel.id !== voiceChannel.id) {
      return await interaction.reply({
        content: "➥ _ʏᴏᴜ ᴍᴜꜱᴛ ʙᴇ ɪɴ ᴛʜᴇ ꜱᴀᴍᴇ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ ᴀꜱ ᴛʜᴇ ʙᴏᴛ!_",
        flags: MessageFlags.Ephemeral,
      });
    }

    const queue = interaction.client.distube.getQueue(interaction);
    if (!queue || queue.songs.length <= 2) {
      return await interaction.reply({
        content: "➥ _Cần ít nhất 2 bài hát đang chờ trong hàng đợi để đổi vị trí!_",
        flags: MessageFlags.Ephemeral,
      });
    }

    const from = interaction.options.getInteger("from");
    const to = interaction.options.getInteger("to");
    const maxPos = queue.songs.length - 1;

    if (from > maxPos || to > maxPos) {
      return await interaction.reply({
        content: `➥ _Vị trí không hợp lệ! Nhập từ \`1\` đến \`${maxPos}\`._`,
        flags: MessageFlags.Ephemeral,
      });
    }

    if (from === to) {
      return await interaction.reply({
        content: "➥ _Vị trí nguồn và đích giống nhau!_",
        flags: MessageFlags.Ephemeral,
      });
    }

    const [song] = queue.songs.splice(from, 1);
    queue.songs.splice(to, 0, song);

    await interaction.reply(
      `➥ _Đã chuyển **${song.name}** từ vị trí **#${from}** sang **#${to}**!_`
    );
  } catch (error) {
    console.error("Error in /move:", error);
    await interaction.reply({
      content: `➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ:_ \`${error.message}\``,
      flags: MessageFlags.Ephemeral,
    }).catch(() => {});
  }
}
