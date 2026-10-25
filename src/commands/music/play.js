import { SlashCommandBuilder, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("play")
  .setDescription("Play a song or playlist in your voice channel.")
  .addStringOption(option =>
    option.setName("query")
      .setDescription("The name or URL of the song")
      .setRequired(true)
  );

export async function execute(interaction) {
  try {
    const rawQuery = interaction.options.getString("query");
    const voiceChannel = interaction.member.voice.channel;

    if (!voiceChannel) {
      return await interaction.reply({ content: "➥ _ʏᴏᴜ ᴍᴜꜱᴛ ʙᴇ ɪɴ ᴀ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ ᴛᴏ ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ!_", flags: MessageFlags.Ephemeral });
    }

    const botVoiceChannel = interaction.guild.members.me?.voice?.channel;
    if (botVoiceChannel && botVoiceChannel.id !== voiceChannel.id) {
      return await interaction.reply({ content: "➥ _ɪ ᴀᴍ ᴀʟʀᴇᴀᴅʏ ᴘʟᴀʏɪɴɢ ɪɴ ᴀɴᴏᴛʜᴇʀ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ!_", flags: MessageFlags.Ephemeral });
    }

    await interaction.deferReply();

    let query = rawQuery.trim();
    if (query.includes("youtube.com/watch") && query.includes("list=RD")) {
      try {
        const urlObj = new URL(query);
        urlObj.searchParams.delete("list");
        urlObj.searchParams.delete("start_radio");
        urlObj.searchParams.delete("rv");
        urlObj.searchParams.delete("index");
        query = urlObj.toString();
      } catch (e) {}
    }

    await interaction.editReply(`➥ _ꜱᴇᴀʀᴄʜɪɴɢ ꜰᴏʀ:_ **${rawQuery}**...`).catch(() => {});

    try {
      await interaction.client.distube.play(voiceChannel, query, {
        member: interaction.member,
        textChannel: interaction.channel
      });
      await interaction.editReply(`➥ _ᴀᴅᴅᴇᴅ ᴛᴏ ǫᴜᴇᴜᴇ ꜱᴜᴄᴄᴇꜱꜱꜰᴜʟʟʏ!_`).catch(() => {});
    } catch (e) {
      console.error("Error in distube.play:", e);
      await interaction.editReply(`➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ᴛʀʏɪɴɢ ᴛᴏ ᴘʟᴀʏ:_ \`${e.message}\``).catch(() => {});
    }
  } catch (error) {
    console.error("Error in /play:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_").catch(() => {});
    } else {
      await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ!_", flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
