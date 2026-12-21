import { EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { loadWelcomeConfig } from "../utils/welcome.js";
import { getAutoRole } from "../utils/autorole.js";

const DEFAULT_WELCOME_IMAGE = "https://media.tenor.com/Z4w235x1H3wAAAAC/anime-welcome.gif";

export default {
  name: "guildMemberAdd",
  async execute(member) {
    const guildId = member.guild.id;

    // 1. Auto-Role assignment
    try {
      const roleId = getAutoRole(guildId);
      if (roleId && !member.user?.bot) {
        const botMember = member.guild.members.me;
        const role = member.guild.roles.cache.get(roleId);
        if (
          role &&
          !role.managed &&
          botMember?.permissions?.has(PermissionFlagsBits.ManageRoles) &&
          botMember.roles.highest.comparePositionTo(role) > 0
        ) {
          await member.roles.add(role, "Auto-Role on join").catch(err => {
            console.warn(`[AutoRole] Không thể gán role ${role.name} cho ${member.user.tag}:`, err.message);
          });
        }
      }
    } catch (err) {
      console.error("[AutoRole] Error on guildMemberAdd:", err);
    }

    // 2. Welcome message
    const config = loadWelcomeConfig();
    const guildCfg = config[guildId] || {};
    if (guildCfg.enabled === false) return;

    const channelId = guildCfg.channelId;
    const welcomeChannel = channelId
      ? member.guild.channels.cache.get(channelId)
      : member.guild.systemChannel;

    if (!welcomeChannel) return;

    const descriptionText = guildCfg.welcomeMessage
      ? guildCfg.welcomeMessage
          .replace(/\{user\}/gi, `<@${member.id}>`)
          .replace(/\{server\}/gi, member.guild.name)
          .replace(/\{count\}/gi, String(member.guild.memberCount))
      : `ʜᴇʟʟᴏ **${member.user.tag}**, ᴡᴇʟᴄᴏᴍᴇ ᴛᴏ ᴛʜᴇ ꜱᴇʀᴠᴇʀ.`;

    const embed = new EmbedBuilder()
      .setColor("#00FFFF")
      .setTitle(`ᴡᴇʟᴄᴏᴍᴇ ᴛᴏ ${member.guild.name.toUpperCase()}`)
      .setDescription(descriptionText)
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
      .setImage(guildCfg.imageUrl || DEFAULT_WELCOME_IMAGE)
      .setFooter({ text: `ᴍᴇᴍʙᴇʀ #${member.guild.memberCount}`, iconURL: member.guild.iconURL({ dynamic: true }) })
      .setTimestamp();

    try {
      await welcomeChannel.send({
        content: `ᴡᴇʟᴄᴏᴍᴇ <@${member.id}>`,
        embeds: [embed],
      });
    } catch (error) {
      console.error(`Could not send welcome message in ${member.guild.name}:`, error);
    }
  },
};
