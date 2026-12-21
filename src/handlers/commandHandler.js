import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";

export function getAllCommandFiles(dir) {
  const files = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...getAllCommandFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".js")) {
      files.push(fullPath);
    }
  }

  return files;
}

export async function loadCommands(client) {
  const commandsPath = path.join(process.cwd(), "src/commands");
  const commandFiles = getAllCommandFiles(commandsPath);

  for (const filePath of commandFiles) {
    const relativePath = path.relative(commandsPath, filePath).replace(/\\/g, "/");
    const category = relativePath.includes("/") ? relativePath.split("/")[0] : "general";
    const fileUrl = pathToFileURL(filePath).href;
    const command = await import(fileUrl);
    if (command.data && command.execute) {
      client.commands.set(command.data.name, {
        ...command,
        category,
      });
    }
  }

  return client.commands;
}
