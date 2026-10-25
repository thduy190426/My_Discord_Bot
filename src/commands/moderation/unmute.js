import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("unmute")
  .setDescription("Unmute a member in the voice channel.")
  .addUserOption(option =>
    option.setName("member")
      .setDescription("Select a member to unmute.")
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.MuteMembers);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const member = interaction.options.getMember("member");

    if (!member) {
      return await interaction.editReply("➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ꜰɪɴᴅ ᴍᴇᴍʙᴇʀ!_");
    }

    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.MuteMembers)) {
      return await interaction.editReply("➥ _ɪ ᴅᴏɴ'ᴛ ʜᴀᴠᴇ ᴘᴇʀᴍɪꜱꜱɪᴏɴ ᴛᴏ ᴍᴜᴛᴇ ᴍᴇᴍʙᴇʀꜱ!_");
    }

    if (!member.voice.channel) {
      return await interaction.editReply("➥ _ᴛʜɪꜱ ᴍᴇᴍʙᴇʀ ɪꜱ ɴᴏᴛ ɪɴ ᴀ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ!_");
    }

    if (!member.voice.serverMute) {
      return await interaction.editReply(`➥ _**${member.user.tag}** ɪꜱ ɴᴏᴛ ᴍᴜᴛᴇᴅ!_`);
    }

    await member.voice.setMute(false, `ᴜɴᴍᴜᴛᴇᴅ ʙʏ ${interaction.user.tag}`);
    await interaction.editReply(`➥ _ꜱᴜᴄᴄᴇꜱꜱꜰᴜʟʟʏ ᴜɴᴍᴜᴛᴇᴅ **${member.user.tag}** ɪɴ ᴛʜᴇ ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟ!_`);
  } catch (error) {
    console.error("  Error in /unmute:", error);

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ᴜɴᴍᴜᴛᴇ ᴍᴇᴍʙᴇʀ. ᴘʟᴇᴀꜱᴇ ᴄʜᴇᴄᴋ ᴛʜᴇ ʙᴏᴛ'ꜱ ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ!_");
    } else {
      await interaction.reply({
        content: "➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ᴜɴᴍᴜᴛᴇ ᴍᴇᴍʙᴇʀ. ᴘʟᴇᴀꜱᴇ ᴄʜᴇᴄᴋ ᴛʜᴇ ʙᴏᴛ'ꜱ ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ!_",
        flags: MessageFlags.Ephemeral,
      });
    }
  }
}
