import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  MessageFlags,
} from "discord.js";
import { sendModLog } from "../../utils/modlog.js";

export const data = new SlashCommandBuilder()
  .setName("dm")
  .setDescription("Send a direct notification message to a server member via the bot.")
  .addUserOption(opt =>
    opt
      .setName("user")
      .setDescription("The member to send a direct message to.")
      .setRequired(true)
  )
  .addStringOption(opt =>
    opt
      .setName("message")
      .setDescription("Notification message content (use \\n for new lines).")
      .setRequired(true)
      .setMaxLength(2000)
  )
  .addStringOption(opt =>
    opt
      .setName("title")
      .setDescription("Optional title for the notification embed.")
      .setRequired(false)
      .setMaxLength(200)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages);

export async function execute(interaction) {
  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const targetUser = interaction.options.getUser("user");
    const rawMessage = interaction.options.getString("message");
    const title = interaction.options.getString("title") || `Thông báo từ ${interaction.guild.name}`;

    if (targetUser.bot) {
      return await interaction.editReply("❌ Không thể gửi tin nhắn trực tiếp (DM) cho bot!");
    }

    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle(`📬 ${title}`)
      .setDescription(rawMessage.replace(/\\n/g, "\n"))
      .setFooter({
        text: `Server: ${interaction.guild.name} • Người gửi: ${interaction.user.tag}`,
        iconURL: interaction.guild.iconURL() || undefined,
      })
      .setTimestamp();

    try {
      await targetUser.send({ embeds: [embed] });
    } catch (dmErr) {
      return await interaction.editReply(
        `❌ Không thể gửi DM tới **${targetUser.tag}** (người dùng có thể đã tắt nhận tin nhắn riêng từ thành viên server hoặc đã chặn bot).`
      );
    }

    const logEmbed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle("📬 Direct Message Sent")
      .addFields(
        { name: "Recipient", value: `${targetUser.tag} (${targetUser.id})`, inline: true },
        { name: "Moderator", value: interaction.user.tag, inline: true },
        { name: "Title", value: title.slice(0, 256), inline: false }
      )
      .setTimestamp();
    await sendModLog(interaction.client, interaction.guildId, logEmbed);

    await interaction.editReply(`✅ Đã gửi thông báo DM thành công tới **${targetUser.tag}**!`);
  } catch (error) {
    console.error("Error in /dm:", error);
    const msg = `❌ Đã xảy ra lỗi: \`${error.message}\``;
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content: msg }).catch(() => {});
    } else {
      await interaction.reply({ content: msg, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
}
