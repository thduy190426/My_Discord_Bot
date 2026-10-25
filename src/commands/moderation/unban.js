import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } from "discord.js";
import { sendModLog } from "../../utils/modlog.js";

export const data = new SlashCommandBuilder()
  .setName("unban")
  .setDescription("Unban a member from the server.")
  .addStringOption(option =>
    option.setName("userid")
      .setDescription("ID of the user to unban.")
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const userId = interaction.options.getString("userid");

    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.BanMembers)) {
      return await interaction.editReply("➥ _ɪ ᴅᴏɴ'ᴛ ʜᴀᴠᴇ ᴘᴇʀᴍɪꜱꜱɪᴏɴ ᴛᴏ ʙᴀɴ ᴍᴇᴍʙᴇʀꜱ!_");
    }

    const banList = await interaction.guild.bans.fetch();
    const bannedUser = banList.get(userId);

    if (!bannedUser) {
      return await interaction.editReply("➥ _ᴛʜɪꜱ ᴜꜱᴇʀ ɪꜱ ɴᴏᴛ ɪɴ ᴛʜᴇ ʙᴀɴ ʟɪꜱᴛ!_");
    }

    await interaction.guild.members.unban(userId, `ᴜɴʙᴀɴɴᴇᴅ ʙʏ ${interaction.user.tag}`);
    await interaction.editReply(
      `➥ _ꜱᴜᴄᴄᴇꜱꜱꜰᴜʟʟʏ ᴜɴʙᴀɴɴᴇᴅ **${bannedUser.user.tag}**!_`
    );

    const logEmbed = new EmbedBuilder()
      .setTitle("🔓 ᴍᴇᴍʙᴇʀ ᴜɴʙᴀɴɴᴇᴅ")
      .setColor("#57F287")
      .addFields(
        { name: "User", value: `${bannedUser.user.tag} (${bannedUser.user.id})`, inline: true },
        { name: "Moderator", value: interaction.user.tag, inline: true }
      )
      .setTimestamp();
    await sendModLog(interaction.client, interaction.guild.id, logEmbed);
  } catch (error) {
    console.error("  Error in /unban:", error);

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply("➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ᴜɴʙᴀɴ. ᴘʟᴇᴀꜱᴇ ᴄʜᴇᴄᴋ ᴛʜᴇ ɪᴅ ᴏʀ ᴛʜᴇ ʙᴏᴛ'ꜱ ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ!_");
    } else {
      await interaction.reply({
        content: "➥ _ᴄᴏᴜʟᴅ ɴᴏᴛ ᴜɴʙᴀɴ. ᴘʟᴇᴀꜱᴇ ᴄʜᴇᴄᴋ ᴛʜᴇ ɪᴅ ᴏʀ ᴛʜᴇ ʙᴏᴛ'ꜱ ᴘᴇʀᴍɪꜱꜱɪᴏɴꜱ!_",
        flags: MessageFlags.Ephemeral,
      });
    }
  }
}
