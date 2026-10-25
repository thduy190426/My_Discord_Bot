import { SlashCommandBuilder, MessageFlags, PermissionFlagsBits } from "discord.js";
import { is247, set247 } from "../../utils/settings247.js";

export const data = new SlashCommandBuilder()
  .setName("247")
  .setDescription("Toggle 24/7 mode to keep the bot in your voice channel permanently.")
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);

export async function execute(interaction) {
  try {
    const voiceChannel = interaction.member.voice?.channel;

    if (!voiceChannel) {
      return await interaction.reply({
        content: "➥ _ʏᴏᴜ ᴍᴜꜱᴛ ʙᴇ ɪɴ ᴀ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ ᴛᴏ ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ!_",
        flags: MessageFlags.Ephemeral
      });
    }

    const guildId = interaction.guild.id;
    const currentStatus = is247(guildId);
    const newStatus = !currentStatus;

    if (newStatus) {
      try {
        await interaction.client.distube.voices.join(voiceChannel);
      } catch (joinErr) {
        console.error("Error joining voice in /247:", joinErr);
      }

      await set247(guildId, true, voiceChannel.id, interaction.channel.id);

      if (interaction.client.leaveTimeouts?.has(guildId)) {
        clearTimeout(interaction.client.leaveTimeouts.get(guildId));
        interaction.client.leaveTimeouts.delete(guildId);
      }

      await interaction.reply(
        `➥ _24/7 ᴍᴏᴅᴇ ɪꜱ ɴᴏᴡ **ENABLED**! ʙᴏᴛ ᴡɪʟʟ ꜱᴛᴀʏ ɪɴ <#${voiceChannel.id}> ᴘᴇʀᴍᴀɴᴇɴᴛʟʏ._`
      );
    } else {
      await set247(guildId, false);
      await interaction.reply("➥ _24/7 ᴍᴏᴅᴇ ɪꜱ ɴᴏᴡ **DISABLED**!_");
    }
  } catch (error) {
    console.error("Error in /247:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: `➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ:_ \`${error.message}\`` }).catch(() => {});
    } else {
      await interaction.reply({ content: `➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ:_ \`${error.message}\``, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
