import { EmbedBuilder } from "discord.js";
import { sendModLog } from "../utils/modlog.js";
import { recordDeletedMessage } from "../utils/snipe.js";

export default {
  name: "messageDelete",
  async execute(message) {
    try {
      if (!message || !message.guild) return;
      if (message.author?.bot) return;
      if (!message.content && (!message.attachments || message.attachments.size === 0)) return;

      recordDeletedMessage(message);

      const authorTag = message.author?.tag || "Unknown User";
      const authorAvatar = message.author ? message.author.displayAvatarURL() : undefined;
      const authorId = message.author?.id || "Unknown ID";

      const embed = new EmbedBuilder()
        .setColor("#ED4245")
        .setAuthor({ name: authorTag, iconURL: authorAvatar })
        .setTitle("ᴍᴇꜱꜱᴀɢᴇ ᴅᴇʟᴇᴛᴇᴅ")
        .setDescription(`**A message sent by <@${authorId}> was deleted in <#${message.channel?.id}>**\n\n${message.content ? message.content : "*[No Text Content]*"}`)
        .setTimestamp()
        .setFooter({ text: `User ID: ${authorId} | Message ID: ${message.id || "N/A"}` });

      if (message.attachments && message.attachments.size > 0) {
        embed.addFields({ name: "Attachments", value: `\`${message.attachments.size} attachment(s)\`` });
      }

      await sendModLog(message.client, message.guild.id, embed);
    } catch (err) {
      console.error("Error in messageDelete event:", err);
    }
  }
};
