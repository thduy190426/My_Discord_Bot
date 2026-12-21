import { SlashCommandBuilder, MessageFlags } from "discord.js";
import { is247, set247 } from "../../utils/settings247.js";
import { clearMusicVoiceStatus } from "../../utils/voiceStatus.js";

export const data = new SlashCommandBuilder()
  .setName("leave")
  .setDescription("Disconnect the bot from the voice channel.")
  .addBooleanOption(opt =>
    opt
      .setName("disable_247")
      .setDescription("Also disable 24/7 mode so the bot won't auto-reconnect on restart.")
      .setRequired(false)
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

    const guildId = interaction.guildId;
    const voice = interaction.client.distube.voices.get(guildId);
    const botChannelId = voice?.channelId || interaction.guild.members.me?.voice?.channelId;

    if (!voice && !botChannelId) {
      return await interaction.reply({
        content: "➥ _Bot hiện không ở trong kênh thoại nào!_",
        flags: MessageFlags.Ephemeral,
      });
    }

    if (interaction.client.leaveTimeouts?.has(guildId)) {
      clearTimeout(interaction.client.leaveTimeouts.get(guildId));
      interaction.client.leaveTimeouts.delete(guildId);
    }

    const disable247 = interaction.options.getBoolean("disable_247") ?? false;
    let disabled247Notice = "";
    if (disable247 && is247(guildId)) {
      await set247(guildId, false);
      disabled247Notice = " _(Đã tắt chế độ 24/7)_";
    }

    const queue = interaction.client.distube.getQueue(guildId);
    if (queue) {
      await interaction.client.distube.stop(guildId).catch(() => {});
    }

    if (voice) {
      voice.leave();
    } else if (interaction.guild.members.me?.voice?.channel) {
      await interaction.guild.members.me.voice.disconnect().catch(() => {});
    }

    await clearMusicVoiceStatus(interaction.client, guildId, botChannelId).catch(() => {});

    await interaction.reply(`➥ _Bot đã rời khỏi kênh thoại!_${disabled247Notice}`);
  } catch (error) {
    console.error("Error in /leave:", error);
    await interaction.reply({
      content: `➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ:_ \`${error.message}\``,
      flags: MessageFlags.Ephemeral,
    }).catch(() => {});
  }
}
