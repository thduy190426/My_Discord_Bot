import { EmbedBuilder } from "discord.js";
import { loadWelcomeConfig } from "../utils/welcome.js";

export default {
  name: "guildMemberAdd",
  async execute(member) {
    const config = loadWelcomeConfig();
    const guildId = member.guild.id;
    let channelId = config[guildId]?.channelId;

    let welcomeChannel;
    if (channelId) {
      welcomeChannel = member.guild.channels.cache.get(channelId);
    } else {
      welcomeChannel = member.guild.systemChannel;
    }

    if (!welcomeChannel) return;

    const embed = new EmbedBuilder()
      .setColor("#00FFFF")
      .setTitle(`ᴡᴇʟᴄᴏᴍᴇ ᴛᴏ ${member.guild.name.toUpperCase()}`)
      .setDescription(`ʜᴇʟʟᴏ **${member.user.tag}**, ᴡᴇʟᴄᴏᴍᴇ ᴛᴏ ᴛʜᴇ ꜱᴇʀᴠᴇʀ.`)
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
      .setImage("https://media.tenor.com/Z4w235x1H3wAAAAC/anime-welcome.gif")
      .setFooter({ text: `ᴍᴇᴍʙᴇʀ #${member.guild.memberCount}`, iconURL: member.guild.iconURL({ dynamic: true }) })
      .setTimestamp();

    try {
      await welcomeChannel.send({
        content: `ᴡᴇʟᴄᴏᴍᴇ <@${member.id}>`,
        embeds: [embed]
      });
    } catch (error) {
      console.error(`Could not send welcome message in ${member.guild.name}:`, error);
    }
  }
};
