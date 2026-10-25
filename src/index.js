import { Client, Collection } from "discord.js";
import "dotenv/config";
import { clientOptions } from "./config/client.js";
import { initAntiCrash } from "./handlers/antiCrash.js";
import { initGiveaways } from "./handlers/giveawayHandler.js";
import { initDisTube } from "./handlers/distubeHandler.js";
import { loadCommands } from "./handlers/commandHandler.js";
import { loadEvents } from "./handlers/eventHandler.js";

initAntiCrash();

const client = new Client(clientOptions);
client.commands = new Collection();

initGiveaways(client);
initDisTube(client);

await loadCommands(client);
await loadEvents(client);

client.login(process.env.DISCORD_TOKEN);
