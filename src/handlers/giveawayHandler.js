import { GiveawaysManager } from "discord-giveaways";

export function initGiveaways(client) {
  client.giveawaysManager = new GiveawaysManager(client, {
    storage: "./data/giveaways.json",
    default: {
      botsCanWin: false,
      embedColor: "#2B2D31",
      embedColorEnd: "#ED4245",
      reaction: "🎉"
    }
  });
  return client.giveawaysManager;
}
