import { SlashCommandBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("ownerinfo")
  .setDescription("Display all Owner's informations.");

export async function execute(interaction) {
  const adminInfo = {
    name: "Trần Hoàng Duy",
    discordTag: ".hoangtd_",
    id: "924654547463442462",
    dateOfBirth: "19/04/2006",
    facebookURL: "https://www.facebook.com/itzduy2k6.1904/",
    gmailURL: "duyhoangtran2006@gmail.com"
  };

  await interaction.reply(
    `\n👑 ** ᴀᴅᴍɪɴ ɪɴꜰᴏʀᴍᴀᴛɪᴏɴ ** 👑\n` +
      `\n➥ 𝗡𝗮𝗺𝗲: ${adminInfo.name}\n` +
      `\n➥ 𝗗𝗶𝘀𝗰𝗼𝗿𝗱 𝗧𝗮𝗴: ${adminInfo.discordTag}\n` +
      `\n➥ 𝗜𝗗: ${adminInfo.id}\n` +
      `\n➥ 𝗗𝗮𝘁𝗲 𝗢𝗳 𝗕𝗶𝗿𝘁𝗵: ${adminInfo.dateOfBirth}\n` +
      `\n➥ 𝗙𝗮𝗰𝗲𝗯𝗼𝗼𝗸: ${adminInfo.facebookURL}\n` +
      `\n➥ 𝗚𝗺𝗮𝗶𝗹: ${adminInfo.gmailURL}`
  );
}
