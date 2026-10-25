import { REST, Routes } from "discord.js";
import { pathToFileURL } from "url";
import path from "path";
import "dotenv/config";
import { getAllCommandFiles } from "./handlers/commandHandler.js";

console.log("\n╔══════════════════════════════════════════════════════════╗");
console.log("║          ᴅɪꜱᴄᴏʀᴅ ʙᴏᴛ ᴄᴏᴍᴍᴀɴᴅ ᴅᴇᴘʟᴏʏᴇʀ           ║");
console.log("╚══════════════════════════════════════════════════════════╝\n");

const commands = [];
const commandsPath = path.join(process.cwd(), "src/commands");
const commandFiles = getAllCommandFiles(commandsPath);

console.log("ʟᴏᴀᴅɪɴɢ ᴄᴏᴍᴍᴀɴᴅꜱ...\n");

for (const filePath of commandFiles) {
  const relativePath = path.relative(commandsPath, filePath).replace(/\\/g, "/");
  const fileUrl = pathToFileURL(filePath).href;
  const command = await import(fileUrl);
  if (command.data) {
    commands.push(command.data.toJSON());
    console.log(`   [+] ${relativePath.padEnd(30)} -> /${command.data.name}`);
  }
}

console.log(`\nᴛᴏᴛᴀʟ ᴄᴏᴍᴍᴀɴᴅꜱ: ${commands.length}`);
console.log("\n" + "─".repeat(60));

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

try {
  console.log("\nᴅᴇᴘʟᴏʏɪɴɢ ᴄᴏᴍᴍᴀɴᴅꜱ ᴛᴏ ᴅɪꜱᴄᴏʀᴅ...\n");
  
  const startTime = Date.now();
  
  await rest.put(
    Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
    { body: commands }
  );
  
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);
  
  console.log("╔══════════════════════════════════════════════════════════╗");
  console.log("║                     ꜱᴜᴄᴄᴇꜱꜱ!                       ║");
  console.log("╚══════════════════════════════════════════════════════════╝");
  console.log(`\n   ʀᴇɢɪꜱᴛᴇʀᴇᴅ: ${commands.length} ᴄᴏᴍᴍᴀɴᴅꜱ`);
  console.log(`   ᴛɪᴍᴇ ᴛᴀᴋᴇɴ: ${duration}ꜱ`);
  console.log(`   ᴛᴀʀɢᴇᴛ: ɢᴜɪʟᴅ ɪᴅ ${process.env.GUILD_ID}`);
  console.log("\n" + "─".repeat(60) + "\n");
} catch (err) {
  console.log("\n╔══════════════════════════════════════════════════════════╗");
  console.log("║                      ᴇʀʀᴏʀ!                         ║");
  console.log("╚══════════════════════════════════════════════════════════╝\n");
  console.error(err);
  console.log("\n" + "─".repeat(60) + "\n");
}
