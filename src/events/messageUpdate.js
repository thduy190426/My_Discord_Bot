import { EmbedBuilder } from "discord.js";
import { sendModLog } from "../utils/modlog.js";
import { recordEditedMessage } from "../utils/snipe.js";

export default {
  name: "messageUpdate",
  async execute(oldMessage, newMessage) {
    try {
      if (!newMessage || !newMessage.guild) return;
      if (oldMessage?.author?.bot || newMessage?.author?.bot) return;
      if (oldMessage?.content === newMessage?.content) return;
      if (!oldMessage?.content && !newMessage?.content) return;

      recordEditedMessage(oldMessage, newMessage);

      const authorTag = newMessage.author?.tag || oldMessage?.author?.tag || "Unknown User";
      const authorAvatar = newMessage.author ? newMessage.author.displayAvatarURL() : undefined;
      const authorId = newMessage.author?.id || oldMessage?.author?.id || "Unknown ID";

      const embed = new EmbedBuilder()
        .setColor("#FEE75C")
        .setAuthor({ name: authorTag, iconURL: authorAvatar })
        .setTitle("ᴍᴇꜱꜱᴀɢᴇ ᴇᴅɪᴛᴇᴅ")
        .setDescription(`**Message edited in <#${newMessage.channel?.id}>** [Jump to Message](${newMessage.url || "#"})`)
        .addFields(
          { name: "Old Content", value: (oldMessage.content || "*[No previous cached content]*").slice(0, 1024) },
          { name: "New Content", value: (newMessage.content || "*[Empty]*").slice(0, 1024) }
        )
        .setTimestamp()
        .setFooter({ text: `User ID: ${authorId} | Message ID: ${newMessage.id || "N/A"}` });

      await sendModLog(newMessage.client, newMessage.guild.id, embed);
    } catch (err) {
      console.error("Error in messageUpdate event:", err);
    }
  }
};
