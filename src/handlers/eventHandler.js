import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";

export async function loadEvents(client) {
  const eventsPath = path.join(process.cwd(), "src/events");
  const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith(".js"));

  for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const fileUrl = pathToFileURL(filePath).href;
    const event = (await import(fileUrl)).default;

    if (!event || !event.name) continue;

    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args));
    } else {
      client.on(event.name, (...args) => event.execute(...args));
    }
  }
}
