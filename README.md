# Houtarou Oreki — Discord Bot

A modular, multi-purpose Discord bot built with **Node.js (ESM)**, **Discord.js v14**, and **DisTube v5**. It includes 24/7 audio streaming, configurable AutoMod, support tickets, chat & voice leveling, giveaways, self-role panels, reminders/announcements, voice channel status syncing, and an **OwO Bot** quest & reset reminder assistant.

## Key Features

- **Music (DisTube v5):** Streams from YouTube, Spotify, SoundCloud, and `yt-dlp`; strips infinite YouTube radio mix params (`list=RD`), supports persistent **24/7** voice presence with auto-reconnect on restart, interactive controls in `/nowplaying`, paginated `/queue`, `/seek`, `/move`, `/remove`, and `/clearqueue`.
- **Voice Channel Status (`/voicestatus`):** Set preset or custom voice channel statuses; automatically prioritizes the currently playing song and restores the manual status when playback stops.
- **Moderation & AutoMod:** Ban, kick, timeout, mute, warn (collision-free IDs), `/clear amount|all`, lock/unlock, slowmode, modlog; `/automod` toggles bad-word filtering, phishing-link blocking, anti-spam timeouts, and channel/role whitelists.
- **Support Tickets:** Button-based private ticket creation, owner/mod permission check on close, and automatic HTML transcript archival to modlog before channel deletion.
- **Leveling & Roles:** Awards XP via chat (60s cooldown) and voice (per minute), Canvacord `/rank` cards, cache-first `/leaderboard`, automatic role rewards (`/levelrole`), XP channel ignores, `/setautorole`, and interactive `/rolepanel` buttons.
- **Utilities & Notifications:** Persistent `/remind`, `/announce`, `/dm`, button-based `/poll`, `/afk`, `/snipe`, `/editsnipe`, and enhanced `/setwelcome` (separate welcome/leave channels, custom message templates, banner URL, enable/disable toggle).
- **OwO Bot Assistant:** Quest guide, interactive daily checklist, gem/tip references, persistent cooldown reminders (`owoh`, `owob`, `owop`, `owocookie`, `owovote`, `owodaily`), and a **daily weapon shop reset reminder** (default `15:00` UTC+7 / `00:00 PST`) routed to a configurable channel via `/oworemind setchannel`.
- **Reliability:** Atomic JSON persistence via `src/utils/atomicFile.js` (FIFO write queue, `.tmp` staging, `.bak` backup & recovery) plus global `antiCrash.js` handlers.

## Tech Stack

- **Runtime:** Node.js `>= 18` (ES Modules)
- **Dependencies:** `discord.js` `^14.15.3`, `distube` `^5.2.3`, `@discordjs/voice` `^0.19.2`, `ffmpeg-static`, `@distube/youtube`, `@distube/spotify`, `@distube/soundcloud`, `@distube/yt-dlp`, `canvacord`, `discord-giveaways`, `discord-html-transcripts`, `dotenv`, `ms`

## Project Structure

```text
Discord_Bot_Developing/
├── data/                  # Atomic JSON state (*.bak/*.tmp gitignored)
├── docs/                  # Design specs and implementation plans
├── scratch/               # Automated audit & unit tests (npm test)
├── src/
│   ├── index.js           # Bot bootstrap
│   ├── deploy-commands.js # Guild slash command deployer
│   ├── config/            # Client intents & partials
│   ├── handlers/          # antiCrash, commandHandler, eventHandler, distubeHandler, giveawayHandler
│   ├── commands/          # 81 slash commands across 9 categories
│   ├── events/            # ready, interactionCreate, messageCreate/Delete/Update, guildMemberAdd/Remove, voiceStateUpdate
│   └── utils/             # atomicFile, automod, autorole, afk, levelConfig, leveling, modlog, owo*, reminders, settings247, snipe, tickets, voiceStatus, warnings, welcome
├── Dockerfile / render.yaml / ecosystem.config.cjs
└── start-bot.bat / run-bot-hidden.vbs / pm2-start.bat / pm2-start-hidden.vbs
```

## Setup

1. **Discord Developer Portal:** Enable `Server Members Intent` and `Message Content Intent` (`Presence Intent` recommended). Grant `Set Voice Channel Status` to use `/voicestatus`.
2. **Install dependencies:**
   ```bash
   git clone https://github.com/thduy190426/My_Discord_Bot.git
   cd My_Discord_Bot
   npm install
   ```
3. **Create `.env`** (see `.env.example`):
   ```env
   DISCORD_TOKEN=your_bot_token
   CLIENT_ID=your_application_id
   GUILD_ID=your_server_id
   ```

## Usage & Deployment

```bash
npm run deploy   # Register all 81 slash commands to the guild
npm test         # Run the automated test suite (scratch/test-full-audit.js)
npm start        # Start the bot
```

- **PM2:** `pm2 start ecosystem.config.cjs` (`pm2 status`, `pm2 logs discord-bot`, `pm2 restart discord-bot`).
- **Windows:** Use `pm2-start-hidden.vbs` or `run-bot-hidden.vbs` (or `start-bot.bat` for a visible console) with Task Scheduler triggers (`At log on` and `Power-Troubleshooter` Event ID `1` on wake from Sleep).
- **Docker:**
  ```bash
  docker build -t oreki-discord-bot .
  docker run -d --name oreki-bot --env-file .env -v $(pwd)/data:/app/data oreki-discord-bot
  ```
- **Cloud:** Includes `render.yaml` for Render (set the three `.env` variables in the dashboard).

## Command Reference (81 Commands / 9 Categories)

Use `/help` for the interactive category menu or `/help command:<name>` (with autocomplete) for option details.

| Category | Count | Commands |
| :--- | :---: | :--- |
| **Music** | 19 | `/247`, `/autoplay`, `/clearqueue`, `/leave`, `/loop`, `/move`, `/nowplaying`, `/pause`, `/play`, `/previous`, `/queue`, `/remove`, `/replayhistory`, `/resume`, `/seek`, `/shuffle`, `/skip`, `/stop`, `/volume` |
| **Moderation** | 17 | `/automod`, `/ban`, `/clear`, `/clearwarn`, `/kick`, `/lock`, `/modlog`, `/mute`, `/removetimeout`, `/setmodlog`, `/slowmode`, `/timeout`, `/unban`, `/unlock`, `/unmute`, `/warn`, `/warnings` |
| **Utility** | 11 | `/afk`, `/announce`, `/dm`, `/editsnipe`, `/nickname`, `/poll`, `/remind`, `/rps`, `/setwelcome`, `/snipe`, `/voicestatus` |
| **Info** | 10 | `/avatar`, `/botinfo`, `/channelinfo`, `/help`, `/ownerinfo`, `/ping`, `/roleinfo`, `/serverinfo`, `/time`, `/userinfo` |
| **Leveling** | 6 | `/addxp`, `/leaderboard`, `/levelrole`, `/listmembers`, `/rank`, `/removexp` |
| **OwO** | 6 | `/owochecklist`, `/owocommands`, `/owogems`, `/owoguide`, `/oworemind`, `/owotips` |
| **Ticket** | 5 | `/add_user`, `/close`, `/remove_user`, `/ticket`, `/transcript` |
| **Roles** | 4 | `/managerole`, `/rolecolor`, `/rolepanel`, `/setautorole` |
| **Giveaway** | 3 | `/gend`, `/greroll`, `/gstart` |

## Notes

- **`/clear`**: Split into `/clear amount` (1–100 messages newer than 14 days) and `/clear all` (deletes the full channel history, including messages older than 14 days).
- **`/oworemind`**: Includes `status`, `toggle`, `setchannel` (shared target channel for OwO cooldown pings), `shop_set` (defaults to `15:00` UTC+7), `shop_status`, and `shop_disable`.
- **Discord Platform Limit:** This bot cannot execute OwO Bot commands on a user's behalf (OwO ignores bot messages, and user-account automation/self-bots violate Discord ToS).
