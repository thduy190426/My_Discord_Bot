import { SlashCommandBuilder, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("replayhistory")
  .setDescription("Re-add all previously played songs to the queue with optional shuffle.")
  .addBooleanOption(option =>
    option.setName("shuffle")
      .setDescription("Shuffle the songs after re-adding them? (Default: True)")
      .setRequired(false)
  );

export async function execute(interaction) {
  try {
    const voiceChannel = interaction.member.voice.channel;

    if (!voiceChannel) {
      return await interaction.reply({ content: "➥ _ʏᴏᴜ ᴍᴜꜱᴛ ʙᴇ ɪɴ ᴀ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ ᴛᴏ ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ!_", flags: MessageFlags.Ephemeral });
    }

    const botVoiceChannel = interaction.guild.members.me?.voice?.channel;
    if (botVoiceChannel && botVoiceChannel.id !== voiceChannel.id) {
      return await interaction.reply({ content: "➥ _ɪ ᴀᴍ ᴀʟʀᴇᴀᴅʏ ᴘʟᴀʏɪɴɢ ɪɴ ᴀɴᴏᴛʜᴇʀ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ!_", flags: MessageFlags.Ephemeral });
    }

    const queue = interaction.client.distube.getQueue(interaction);
    if (!queue) {
      return await interaction.reply({ content: "➥ _ᴛʜᴇʀᴇ ɪꜱ ɴᴏ ᴀᴄᴛɪᴠᴇ ᴍᴜꜱɪᴄ ǫᴜᴇᴜᴇ ʀɪɢʜᴛ ɴᴏᴡ!_", flags: MessageFlags.Ephemeral });
    }

    if (!queue.previousSongs || queue.previousSongs.length === 0) {
      return await interaction.reply({ content: "➥ _ɴᴏ ᴘʀᴇᴠɪᴏᴜꜱʟʏ ᴘʟᴀʏᴇᴅ ꜱᴏɴɢꜱ ꜰᴏᴜɴᴅ ɪɴ ᴛʜɪꜱ ꜱᴇꜱꜱɪᴏɴ!_", flags: MessageFlags.Ephemeral });
    }

    const shouldShuffle = interaction.options.getBoolean("shuffle") ?? true;
    const songsToReplay = [...queue.previousSongs];

    queue.songs.push(...songsToReplay);

    if (shouldShuffle && queue.songs.length > 2) {
      await queue.shuffle();
    }

    await interaction.reply(
      `➥ _ʀᴇ-ᴀᴅᴅᴇᴅ **${songsToReplay.length}** ᴘʀᴇᴠɪᴏᴜꜱ ꜱᴏɴɢ(ꜱ) ᴛᴏ ᴛʜᴇ ǫᴜᴇᴜᴇ${shouldShuffle ? ' ᴀɴᴅ ꜱʜᴜꜰꜰʟᴇᴅ' : ''}!_`
    );
  } catch (error) {
    console.error("Error in /replayhistory:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: `➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ:_ \`${error.message}\`` }).catch(() => {});
    } else {
      await interaction.reply({ content: `➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ:_ \`${error.message}\``, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
