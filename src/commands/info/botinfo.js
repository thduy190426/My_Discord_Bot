import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("botinfo")
  .setDescription("Display all information about this Discord bot.");

export async function execute(interaction) {
  const bot = interaction.client.user;
  const client = interaction.client;

  const uptime = process.uptime();
  const days = Math.floor(uptime / 86400);
  const hours = Math.floor((uptime % 86400) / 3600);
  const minutes = Math.floor((uptime % 3600) / 60);
  const seconds = Math.floor(uptime % 60);

  const uptimeString = `${days}d ${hours}h ${minutes}m ${seconds}s`;

  const serverCount = client.guilds.cache.size;
  const memberCount = client.guilds.cache.reduce((acc, guild) => acc + guild.memberCount, 0);
  const commandCount = client.commands.size;

  const memoryUsage = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2);

  const ping = client.ws.ping;

  const embed = new EmbedBuilder()
    .setColor("#5865F2")
    .setTitle(`🤖 ** ${bot.username} - ʙᴏᴛ ɪɴꜰᴏʀᴍᴀᴛɪᴏɴ **`)
    .setThumbnail(bot.displayAvatarURL({ dynamic: true, size: 512 }))
    .setDescription("_ᴄᴏᴍᴘʟᴇᴛᴇ ɪɴꜰᴏʀᴍᴀᴛɪᴏɴ ᴀʙᴏᴜᴛ ᴛʜɪꜱ ᴅɪꜱᴄᴏʀᴅ ʙᴏᴛ_")
    .addFields(
      {
        name: "📊 ** ɢᴇɴᴇʀᴀʟ ɪɴꜰᴏʀᴍᴀᴛɪᴏɴ **",
        value:
          `> **ʙᴏᴛ ɴᴀᴍᴇ:** ${bot.username}\n` +
          `> **ʙᴏᴛ ᴛᴀɢ:** ${bot.tag}\n` +
          `> **ʙᴏᴛ ɪᴅ:** ${bot.id}\n` +
          `> **ᴄʀᴇᴀᴛᴇᴅ ᴀᴛ:** <t:${Math.floor(bot.createdTimestamp / 1000)}:F>`,
        inline: false
      },
      {
        name: "📈 ** ꜱᴛᴀᴛɪꜱᴛɪᴄꜱ **",
        value:
          `> **ꜱᴇʀᴠᴇʀꜱ:** ${serverCount}\n` +
          `> **ᴜꜱᴇʀꜱ:** ${memberCount.toLocaleString()}\n` +
          `> **ᴄᴏᴍᴍᴀɴᴅꜱ:** ${commandCount}\n` +
          `> **ᴄʜᴀɴɴᴇʟꜱ:** ${client.channels.cache.size}`,
        inline: false
      },
      {
        name: "⚡ ** ᴘᴇʀꜰᴏʀᴍᴀɴᴄᴇ **",
        value:
          `> **ᴜᴘᴛɪᴍᴇ:** ${uptimeString}\n` +
          `> **ᴘɪɴɢ:** ${ping}ms\n` +
          `> **ᴍᴇᴍᴏʀʏ ᴜꜱᴀɢᴇ:** ${memoryUsage} MB\n` +
          `> **ɴᴏᴅᴇ.ᴊꜱ:** ${process.version}`,
        inline: false
      },
      {
        name: "🛠️ ** ᴛᴇᴄʜɴɪᴄᴀʟ ᴅᴇᴛᴀɪʟꜱ **",
        value:
          `> **ʟɪʙʀᴀʀʏ:** Discord.js v14\n` +
          `> **ᴘʟᴀᴛꜰᴏʀᴍ:** ${process.platform}\n` +
          `> **ᴀʀᴄʜɪᴛᴇᴄᴛᴜʀᴇ:** ${process.arch}`,
        inline: false
      }
    )
    .setFooter({ text: `ʀᴇqᴜᴇꜱᴛᴇᴅ ʙʏ: ${interaction.user.tag}` })
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}
