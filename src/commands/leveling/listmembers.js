import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("listmembers")
  .setDescription("List all members in the server along with their role.")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

export async function execute(interaction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral }); 

  try {
    const members = await interaction.guild.members.fetch();

    const sortedMembers = members.sort((a, b) =>
      b.roles.highest.position - a.roles.highest.position
    );

    const list = sortedMembers.map(member => {
      const topRole = member.roles.highest.name;
      return `👥  _${member.user.tag}_  →  **${topRole}**\n`;
    });

    const output = list.slice(0, 20).join("\n");

    await interaction.editReply(
      `**꧁༺ ᴍᴇᴍʙᴇʀ ʟɪꜱᴛ ᴏꜰ ᴛʜɪꜱ ꜱᴇʀᴠᴇʀ ( ᴜᴘ ᴛᴏ 20 ) ༻꧂ **\n\n${output}`
    );
  } catch (err) {
    console.error(err);
    await interaction.editReply("➥ _ᴜɴᴀʙʟᴇ ᴛᴏ ɢᴇᴛ ᴍᴇᴍʙᴇʀ ʟɪꜱᴛ!_");
  }
}
