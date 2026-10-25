import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("rps")
  .setDescription("Play Rock Paper Scissors with the bot!")
  .addStringOption(option =>
    option.setName("choice")
      .setDescription("Choose your move")
      .setRequired(true)
      .addChoices(
        { name: "✊ Búa (Rock)", value: "rock" },
        { name: "✋ Bao (Paper)", value: "paper" },
        { name: "✌️ Kéo (Scissors)", value: "scissors" }
      )
  );

export async function execute(interaction) {
  const choices = ["rock", "paper", "scissors"];
  const emojis = {
    rock: "✊",
    paper: "✋",
    scissors: "✌️"
  };
  const viNames = {
    rock: "Búa",
    paper: "Bao",
    scissors: "Kéo"
  };

  const userChoice = interaction.options.getString("choice");
  const botChoice = choices[Math.floor(Math.random() * choices.length)];

  let result;
  let resultColor;
  let resultEmoji;

  if (userChoice === botChoice) {
    result = "🤝 **ʜòa!**";
    resultColor = "#FFFF00";
    resultEmoji = "😐";
  } else if (
    (userChoice === "rock" && botChoice === "scissors") ||
    (userChoice === "paper" && botChoice === "rock") ||
    (userChoice === "scissors" && botChoice === "paper")
  ) {
    result = "🎉 **ʙạɴ ᴛʜắɴɢ!**";
    resultColor = "#00FF00";
    resultEmoji = "🏆";
  } else {
    result = "💀 **ʙạɴ ᴛʜua!**";
    resultColor = "#FF0000";
    resultEmoji = "😢";
  }

  const embed = new EmbedBuilder()
    .setColor(resultColor)
    .setTitle(`${resultEmoji} ** ᴋéᴏ ʙúᴀ ʙᴀᴏ **`)
    .addFields(
      {
        name: "🙍🏻‍♂️ ʟựᴀ ᴄʜọɴ ᴄủᴀ ʙạɴ ",
        value: `${emojis[userChoice]} **${viNames[userChoice]}**`,
        inline: true
      },
      {
        name: "🤖 ʟựᴀ ᴄʜọɴ ᴄủᴀ ʙᴏᴛ ",
        value: `${emojis[botChoice]} **${viNames[botChoice]}**`,
        inline: true
      },
      {
        name: "\n📊 ᴋếᴛ qᴜả",
        value: result,
        inline: false
      }
    )
    .setFooter({ text: `ɴɢườɪ ᴄʜơɪ: ${interaction.user.tag}` })
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}
