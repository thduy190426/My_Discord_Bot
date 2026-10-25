import { SlashCommandBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("time")
  .setDescription("Displays the correct date, time and time zone at the time of sending.");

export async function execute(interaction) {
  const now = new Date();
  const unix = Math.floor(now.getTime() / 1000);

  const systemTZ = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

  const human = new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "full",
    timeStyle: "long",
    timeZone: systemTZ
  }).format(now);

  const content =
    `**_ᴅɪꜱᴘʟᴀʏ ᴄᴜʀʀᴇɴᴛ ᴛɪᴍᴇ_**\n\n` +
    `• ᴛɪᴍᴇ ᴢᴏɴᴇ: \`${systemTZ}\`\n\n` +
    `• ʟᴏᴄᴀʟ ꜰᴏʀᴍᴀᴛᴛᴇᴅ: \`${human}\`\n\n` +
    `• ɪꜱᴏ ᴜᴛᴄ: \`${now.toISOString()}\`\n\n` +
    `• ᴅɪꜱᴄᴏʀᴅ ꜰᴜʟʟ: <t:${unix}:F>\n\n` +
    `• ᴅɪꜱᴄᴏʀᴅ ʀᴇʟᴀᴛɪᴠᴇ: <t:${unix}:R>`;

  await interaction.reply({ content });
}
