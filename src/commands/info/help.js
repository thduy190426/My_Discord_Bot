import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("help")
  .setDescription("Display all available commands and their functions.");

export async function execute(interaction) {
  const commands = Array.from(interaction.client.commands.values());

  const embed = new EmbedBuilder()
    .setColor("#0099ff")
    .setTitle("📚 ʙᴏᴛ ᴄᴏᴍᴍᴀɴᴅꜱ ʟɪꜱᴛ 📚")
    .setDescription(`_ʜᴇʀᴇ ɪꜱ ᴀ ʟɪꜱᴛ ᴏꜰ ᴀʟʟ **${commands.length}** ᴀᴠᴀɪʟᴀʙʟᴇ ᴄᴏᴍᴍᴀɴᴅꜱ:_`)
    .setFooter({ text: `ʀᴇqᴜᴇꜱᴛᴇᴅ ʙʏ ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
    .setTimestamp();
  const chunkSize = 12;
  for (let i = 0; i < commands.length; i += chunkSize) {
    const chunk = commands.slice(i, i + chunkSize);
    const commandListStr = chunk.map(cmd => {
      const desc = cmd.data.description || 'Không có mô tả';
      return `> \`/${cmd.data.name}\` - ${desc}`;
    }).join('\n');
    embed.addFields({
      name: `** 📄 ᴘᴀɢᴇ ${Math.floor(i / chunkSize) + 1} **`,
      value: commandListStr,
      inline: false
    });
  }

  await interaction.reply({ embeds: [embed] });
}
