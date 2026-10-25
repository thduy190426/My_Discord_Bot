import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("userinfo")
  .setDescription("View detailed information about a specified member.")
  .addUserOption(option =>
    option.setName("member")
      .setDescription("Select a member to view information.")
      .setRequired(true)
  );

export async function execute(interaction) {
  const member = interaction.options.getMember("member");

  if (!member) {
    return interaction.reply({
      content: "Could not find the specified member!",
      flags: MessageFlags.Ephemeral
    });
  }

  const user = member.user;

  const roles = member.roles.cache
    .filter(r => r.id !== interaction.guild.id)
    .map(r => r.toString())
    .join(", ") || "𝘕𝘰𝘯𝘦";

  const status = member.presence?.status || "𝘖𝘧𝘧𝘭𝘪𝘯𝘦";

  const embed = new EmbedBuilder()
    .setColor("#00AAFF")
    .setTitle(`🙍🏻‍♂️ 𝐔𝐬𝐞𝐫 𝐈𝐧𝐟𝐨𝐫𝐦𝐚𝐭𝐢𝐨𝐧𝐬:  ${user.tag} `)
    .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 512 }))
    .addFields(
      { name: "__𝐔𝐬𝐞𝐫𝐧𝐚𝐦𝐞:__", value: `${user.username}` },
      { name: "__𝐈𝐃:__", value: `${user.id}` },
      { name: "__𝐍𝐢𝐜𝐤𝐧𝐚𝐦𝐞:__", value: member.nickname || "𝘕𝘰𝘯𝘦" },
      { name: "__𝐁𝐨𝐭?__", value: user.bot ? "✅ 𝘉𝘰𝘵" : "  𝘜𝘴𝘦𝘳" },
      { name: "__𝐒𝐭𝐚𝐭𝐮𝐬:__", value: status },
      { name: "__𝐇𝐢𝐠𝐡𝐞𝐬𝐭 𝐑𝐨𝐥𝐞𝐬:__", value: member.roles.highest?.toString() || "𝘕𝘰𝘯𝘦" },
      { name: "__𝐑𝐞𝐠𝐢𝐬𝐭𝐫𝐚𝐭𝐢𝐨𝐧 𝐃𝐚𝐭𝐞:__", value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>`, inline: false },
      { name: "__𝐌𝐞𝐦𝐛𝐞𝐫 𝐒𝐢𝐧𝐜𝐞:__", value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>`, inline: false },
      { name: "__𝐂𝐮𝐫𝐫𝐞𝐧𝐭 𝐑𝐨𝐥𝐞𝐬:__", value: roles, inline: false }
    )
    .setFooter({ text: `𝐑𝐞𝐪𝐮𝐞𝐬𝐭 𝐁𝐲:   ${interaction.user.tag}  ` })
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}
