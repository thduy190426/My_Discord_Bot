import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("serverinfo")
  .setDescription("Display detailed information about the server.");

export async function execute(interaction) {
  try {
    const guild = interaction.guild;

    const owner = await guild.fetchOwner();
    const createdAt = Math.floor(guild.createdTimestamp / 1000);
    
    const textChannels = guild.channels.cache.filter(c => c.type === 0).size;
    const voiceChannels = guild.channels.cache.filter(c => c.type === 2).size;
    const categories = guild.channels.cache.filter(c => c.type === 4).size;
    
    const totalMembers = guild.memberCount;
    const botCount = guild.members.cache.filter(m => m.user.bot).size;
    const humanCount = totalMembers - botCount;

    const verificationLevels = {
      0: "ɴᴏɴᴇ (ɴᴏ ᴠᴇʀɪꜰɪᴄᴀᴛɪᴏɴ)",
      1: "ʟᴏᴡ (ᴍᴜꜱᴛ ʜᴀᴠᴇ ᴠᴇʀɪꜰɪᴇᴅ ᴇᴍᴀɪʟ)",
      2: "ᴍᴇᴅɪᴜᴍ (ʀᴇɢɪꜱᴛᴇʀᴇᴅ ꜰᴏʀ 5 ᴍɪɴᴜᴛᴇꜱ)",
      3: "ʜɪɢʜ (ʀᴇɢɪꜱᴛᴇʀᴇᴅ ꜰᴏʀ 10 ᴍɪɴᴜᴛᴇꜱ)",
      4: "ᴠᴇʀʏ ʜɪɢʜ (ᴍᴜꜱᴛ ʜᴀᴠᴇ ᴠᴇʀɪꜰɪᴇᴅ ᴘʜᴏɴᴇ)"
    };

    const embed = new EmbedBuilder()
      .setTitle(`${guild.name}`)
      .setColor("#5865F2")
      .setThumbnail(guild.iconURL({ dynamic: true, size: 1024 }))
      .addFields(
        { name: "ꜱᴇʀᴠᴇʀ ɪᴅ", value: guild.id, inline: true },
        { name: "ᴏᴡɴᴇʀ", value: `${owner.user.tag}`, inline: true },
        { name: "ᴄʀᴇᴀᴛᴇᴅ", value: `<t:${createdAt}:R>`, inline: true },
        { name: "ᴍᴇᴍʙᴇʀꜱ", value: `${totalMembers}`, inline: true },
        { name: "ʜᴜᴍᴀɴꜱ", value: `${humanCount}`, inline: true },
        { name: "ʙᴏᴛꜱ", value: `${botCount}`, inline: true },
        { name: "ʀᴏʟᴇꜱ", value: `${guild.roles.cache.size}`, inline: true },
        { name: "ᴇᴍᴏᴊɪꜱ", value: `${guild.emojis.cache.size}`, inline: true },
        { name: "ʙᴏᴏꜱᴛꜱ", value: `${guild.premiumSubscriptionCount || 0}`, inline: true },
        { name: "ᴛᴇxᴛ ᴄʜᴀɴɴᴇʟꜱ", value: `${textChannels}`, inline: true },
        { name: "ᴠᴏɪᴄᴇ ᴄʜᴀɴɴᴇʟꜱ", value: `${voiceChannels}`, inline: true },
        { name: "ᴄᴀᴛᴇɢᴏʀɪᴇꜱ", value: `${categories}`, inline: true },
        { name: "ᴠᴇʀɪꜰɪᴄᴀᴛɪᴏɴ ʟᴇᴠᴇʟ", value: verificationLevels[guild.verificationLevel], inline: true },
        { name: "ʙᴏᴏꜱᴛ ᴛɪᴇʀ", value: `ᴛɪᴇʀ ${guild.premiumTier}`, inline: true },
        { name: "ᴀꜰᴋ ᴛɪᴍᴇᴏᴜᴛ", value: `${guild.afkTimeout / 60} ᴍɪɴᴜᴛᴇꜱ`, inline: true }
      );

    const roles = guild.roles.cache
      .filter(r => r.id !== guild.id)
      .sort((a, b) => b.position - a.position)
      .map(r => `<@&${r.id}>`)
      .join("\n");

    embed.addFields({
      name: `ʀᴏʟᴇ ʟɪꜱᴛ (${guild.roles.cache.size - 1})`,
      value: roles || "ɴᴏ ʀᴏʟᴇꜱ",
      inline: false
    });

    if (guild.description) {
      embed.setDescription(guild.description);
    }

    if (guild.banner) {
      embed.setImage(guild.bannerURL({ size: 1024 }));
    }

    embed.setFooter({ text: `Requested by ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() });
    embed.setTimestamp();

    await interaction.reply({ embeds: [embed] });
  } catch (error) {
    console.error("  Error in /serverinfo:", error);
    await interaction.reply({
      content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ ᴡʜɪʟᴇ ꜰᴇᴛᴄʜɪɴɢ ꜱᴇʀᴠᴇʀ ɪɴꜰᴏʀᴍᴀᴛɪᴏɴ!_",
      flags: MessageFlags.Ephemeral
    });
  }
}
