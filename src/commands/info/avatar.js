import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("avatar")
  .setDescription("Display the avatar of a user in high resolution.")
  .addUserOption(option =>
    option.setName("user")
      .setDescription("Select a user to view their avatar (leave empty for yourself)")
      .setRequired(false)
  );

export async function execute(interaction) {
  const user = interaction.options.getUser("user") || interaction.user;
  
  const avatarURL = user.displayAvatarURL({ 
    dynamic: true, 
    size: 4096 
  });

  const embed = new EmbedBuilder()
    .setColor("#00AAFF")
    .setTitle(`🖼️ ** ${user.username}'ꜱ ᴀᴠᴀᴛᴀʀ **`)
    .setDescription(`[ᴅᴏᴡɴʟᴏᴀᴅ ʟɪɴᴋ](${avatarURL})`)
    .setImage(avatarURL)
    .setFooter({ text: `ʀᴇQᴜᴇꜱᴛᴇᴅ ʙʏ ${interaction.user.tag}` })
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}
