import { EmbedBuilder } from "discord.js";
import { loadWelcomeConfig } from "../utils/welcome.js";

export default {
  name: "guildMemberRemove",
  async execute(member) {
    const config = loadWelcomeConfig();
    const guildId = member.guild.id;
    let channelId = config[guildId]?.channelId;

    let leaveChannel;
    if (channelId) {
      leaveChannel = member.guild.channels.cache.get(channelId);
    } else {
      leaveChannel = member.guild.systemChannel;
    }

    if (!leaveChannel) return;

    const embed = new EmbedBuilder()
      .setColor("#FF0000")
      .setTitle("ᴍᴇᴍʙᴇʀ ʟᴇꜰᴛ")
      .setDescription(`**${member.user.tag}** ʜᴀꜱ ʟᴇꜰᴛ ᴛʜᴇ ꜱᴇʀᴠᴇʀ.`)
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
      .setFooter({ text: `${member.guild.memberCount} ᴍᴇᴍʙᴇʀꜱ ʀᴇᴍᴀɪɴɪɴɢ`, iconURL: member.guild.iconURL({ dynamic: true }) })
      .setTimestamp();

    try {
      await leaveChannel.send({ embeds: [embed] });
    } catch (error) {
      console.error(`Could not send leave message in ${member.guild.name}:`, error);
    }
  }
};
