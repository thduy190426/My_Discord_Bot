import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";
import ms from "ms";

export const data = new SlashCommandBuilder()
  .setName("gstart")
  .setDescription("Start a giveaway.")
  .addStringOption(option => 
    option.setName("duration")
      .setDescription("How long the giveaway should last (e.g., 1m, 1h, 1d)")
      .setRequired(true)
  )
  .addIntegerOption(option => 
    option.setName("winners")
      .setDescription("How many winners")
      .setRequired(true)
      .setMinValue(1)
      .setMaxValue(50)
  )
  .addStringOption(option => 
    option.setName("prize")
      .setDescription("What the prize is")
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);

export async function execute(interaction) {
  try {
    const duration = interaction.options.getString("duration");
    const winnerCount = interaction.options.getInteger("winners");
    const prize = interaction.options.getString("prize");

    const durationMs = ms(duration.trim());
    if (typeof durationMs !== "number" || !Number.isFinite(durationMs) || durationMs < 10_000) {
      return await interaction.reply({
        content: "➥ _ᴛʜờɪ ɢɪᴀɴ ᴋʜôɴɢ ʜợᴘ ʟệ! (Tối thiểu `10s`, ví dụ: `1m`, `1h`, `1d`)._",
        flags: MessageFlags.Ephemeral
      });
    }

    if (!winnerCount || winnerCount < 1) {
      return await interaction.reply({
        content: "➥ _ꜱố ɴɢườɪ ᴛʜắɴɢ ᴘʜảɪ ʟớɴ ʜơɴ ʜᴏặᴄ ʙằɴɢ `1`!_",
        flags: MessageFlags.Ephemeral
      });
    }

    await interaction.client.giveawaysManager.start(interaction.channel, {
      duration: durationMs,
      winnerCount,
      prize,
      hostedBy: interaction.user,
      messages: {
        giveaway: "🎉🎉 **GIVEAWAY** 🎉🎉",
        giveawayEnded: "🎉🎉 **GIVEAWAY ENDED** 🎉🎉",
        title: '{this.prize}',
        drawing: 'Ends: {timestamp}',
        dropMessage: 'Be the first to react with 🎉 !',
        inviteToParticipate: 'React with 🎉 to participate!',
        winMessage: 'Congratulations, {winners}! You won **{this.prize}**!\n{this.messageURL}',
        embedFooter: '{this.winnerCount} winner(s)',
        noWinner: 'Giveaway cancelled, no valid participations.',
        hostedBy: 'Hosted by: {this.hostedBy}',
        winners: 'Winner(s):',
        endedAt: 'Ended at'
      }
    });

    await interaction.reply({ content: `➥ _Gɪᴠᴇᴀᴡᴀʏ ꜱᴛᴀʀᴛᴇᴅ!_`, flags: MessageFlags.Ephemeral });
  } catch (error) {
    console.error("Error in /gstart:", error);
    await interaction.reply({ content: "➥ _ᴀɴ ᴇʀʀᴏʀ ᴏᴄᴄᴜʀʀᴇᴅ! ᴍᴀᴋᴇ ꜱᴜʀᴇ ᴛɪᴍᴇ ꜰᴏʀᴍᴀᴛ ɪꜱ ᴄᴏʀʀᴇᴄᴛ (ᴇ.ɢ. 1ᴍ, 1ʜ)._", flags: MessageFlags.Ephemeral });
  }
}
