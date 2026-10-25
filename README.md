# Houtarou Oreki Discord Bot

A modular, multi-purpose Discord bot built with Discord.js v14 and DisTube v5. Designed for high performance, stability, and maintainability, featuring an advanced audio streaming engine, robust moderation suite, automated support tickets, activity-based leveling, interactive giveaways, and atomic JSON data persistence.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Prerequisites](#prerequisites)
- [Environment Configuration](#environment-configuration)
- [Installation and Setup](#installation-and-setup)
- [Slash Command Registration](#slash-command-registration)
- [Running the Application](#running-the-application)
  - [Development Mode](#development-mode)
  - [Process Management with PM2](#process-management-with-pm2)
  - [Docker Containerization](#docker-containerization)
  - [Cloud Deployment](#cloud-deployment)
- [Command Reference](#command-reference)
  - [Music Commands](#music-commands)
  - [Moderation Commands](#moderation-commands)
  - [Information Commands](#information-commands)
  - [Leveling and Community Commands](#leveling-and-community-commands)
  - [Role Management Commands](#role-management-commands)
  - [Giveaway Commands](#giveaway-commands)
  - [Ticket Commands](#ticket-commands)
  - [Utility Commands](#utility-commands)
- [Core Systems and Mechanics](#core-systems-and-mechanics)
  - [Audio Architecture and DisTube Engine](#audio-architecture-and-distube-engine)
  - [Atomic File Storage Engine](#atomic-file-storage-engine)
  - [Security, Anti-Spam, and Content Filtering](#security-anti-spam-and-content-filtering)
  - [Voice and Chat Leveling System](#voice-and-chat-leveling-system)
  - [Anti-Crash Global Process Supervision](#anti-crash-global-process-supervision)
- [Data Storage Reference](#data-storage-reference)

---

## Overview

Houtarou Oreki is engineered as a production-grade Discord bot. Built entirely using Node.js ES Modules, the bot adheres to modular architecture principles. Core subsystems—including command discovery, Discord client event handling, audio processing, process recovery, and data storage—are decoupled into dedicated modules.

The project does not rely on heavy external database engines, instead utilizing a self-healing atomic file persistence layer that eliminates race conditions and data corruption during concurrent write operations.

---

## Key Features

- High-Fidelity Audio Playback: Streams from YouTube, Spotify, SoundCloud, and direct URLs via yt-dlp integration.
- Continuous Playback Architecture: Supports permanent 24/7 channel presence with automatic reboot reconnection, smart 10-minute queue timeouts, and dynamic autoplay recommendation.
- Automated Moderation: Automated word-boundary regex detection for restricted words, phishing link neutralization, message burst spam detection with automatic timeouts, and modlog audit embeds.
- Support Ticket Infrastructure: Button-triggered dynamic channel generation with permission synchronization, multi-user access control, and HTML transcript exports.
- Multi-Source Activity Leveling: Awards XP through both active chat messages (with anti-farming cooldowns) and voice channel attendance (calculated down to the minute).
- Fully Documented Slash Commands: 58 categorized application commands utilizing the latest Discord Interactions API.
- Zero Downtime Reliability: Global process exception monitors capture unhandled rejections and runtime exceptions without interrupting client availability.

---

## Technology Stack

- Runtime Environment: Node.js (v18.0.0 or higher recommended)
- Module System: ECMAScript Modules (ESM)
- Discord API Framework: Discord.js v14.15.3
- Voice and Audio Engine: DisTube v5.2.3, @discordjs/voice v0.19.2
- Media Extractors: @distube/youtube, @distube/spotify, @distube/soundcloud, @distube/yt-dlp, @distube/ytdl-core
- Binary Transcoder: ffmpeg-static v5.3.0
- Giveaway Management: discord-giveaways v6.0.1
- Ticket Transcripts: discord-html-transcripts v3.2.0
- Image Generation: Canvacord v6.0.4

---

## Project Architecture

```text
Discord_Bot_Developing/
|-- .dockerignore
|-- .env
|-- Dockerfile
|-- ecosystem.config.cjs
|-- package.json
|-- render.yaml
|
|-- data/
|   |-- giveaways.json
|   |-- levels.json
|   |-- modlog-config.json
|   |-- settings247.json
|   |-- warnings.json
|   `-- welcome-config.json
|
`-- src/
    |-- index.js
    |-- deploy-commands.js
    |
    |-- config/
    |   `-- client.js
    |
    |-- handlers/
    |   |-- antiCrash.js
    |   |-- commandHandler.js
    |   |-- distubeHandler.js
    |   |-- eventHandler.js
    |   `-- giveawayHandler.js
    |
    |-- commands/
    |   |-- giveaway/
    |   |-- info/
    |   |-- leveling/
    |   |-- moderation/
    |   |-- music/
    |   |-- roles/
    |   |-- ticket/
    |   `-- utility/
    |
    |-- events/
    |   |-- clientReady.js
    |   |-- guildMemberAdd.js
    |   |-- guildMemberRemove.js
    |   |-- interactionCreate.js
    |   |-- messageCreate.js
    |   |-- messageDelete.js
    |   |-- messageUpdate.js
    |   `-- voiceStateUpdate.js
    |
    `-- utils/
        |-- atomicFile.js
        |-- leveling.js
        |-- modlog.js
        |-- settings247.js
        |-- warnings.js
        `-- welcome.js
```

### Module Responsibilities

- `src/index.js`: Minimal application bootstrap that orchestrates handlers and initiates the Discord gateway connection.
- `src/config/client.js`: Defines gateway intents and client partials.
- `src/handlers/`:
  - `antiCrash.js`: Global process listeners preventing unexpected crashes from unhandled asynchronous promises or uncaught runtime errors.
  - `commandHandler.js`: Recursive command loader that discovers, imports, and indexes all commands across subdirectories.
  - `eventHandler.js`: Event registry mapping Discord client lifecycle events to their respective modules.
  - `distubeHandler.js`: Centralized audio manager configuring plugins, lifecycle listeners, leave timeouts, and 24/7 channel locking.
  - `giveawayHandler.js`: Instantiates and attaches the GiveawaysManager service to the client instance.
- `src/commands/`: Domain-separated directories containing all 58 application slash commands.
- `src/events/`: Gateway event consumers handling interaction execution, moderation, logging, and welcome notifications.
- `src/utils/`: Reusable algorithmic and persistence helpers.
- `data/`: Working directory storing application state in atomic JSON records.

---

## Prerequisites

- Node.js version 18.0.0 or higher.
- npm version 9.0.0 or higher.
- A Discord Bot Application created via the Discord Developer Portal with the following Gateway Intents enabled:
  - Server Members Intent (GuildMembers)
  - Message Content Intent (MessageContent)
  - Presence Intent (GuildPresences - optional but recommended)

---

## Environment Configuration

Create a file named `.env` in the root of the project with the following keys:

```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_discord_application_client_id_here
GUILD_ID=your_target_server_guild_id_here
```

### Variable Details

- `DISCORD_TOKEN`: The private authentication token generated in the Bot tab of your Discord Developer Portal.
- `CLIENT_ID`: The unique Application ID of your bot.
- `GUILD_ID`: The Discord Server ID used for immediate slash command registration.

---

## Installation and Setup

1. Clone or download the repository to your local system:

```bash
git clone https://github.com/your-repo/discord-bot.git
cd discord-bot
```

2. Install all required dependencies:

```bash
npm install
```

3. Verify your `.env` configuration file exists and contains the appropriate credentials.

---

## Slash Command Registration

Application slash commands must be deployed to Discord's API prior to use. Run the dedicated deployment script:

```bash
npm run deploy
```

The script will recursively scan all category folders under `src/commands/`, compile the command specifications into JSON, and deploy them directly to the specified Guild ID via REST endpoint `Routes.applicationGuildCommands`.

---

## Running the Application

### Development Mode

To start the bot directly with Node.js:

```bash
npm start
```

### Process Management with PM2

For production server deployments requiring background daemonization, automatic restarts on failure, and log rotation:

```bash
npm install -g pm2
pm2 start ecosystem.config.cjs
```

Useful PM2 operational commands:

```bash
pm2 logs discord-bot      # View live stdout and stderr logs
pm2 status                # Check process runtime metrics
pm2 restart discord-bot   # Restart the bot process
pm2 stop discord-bot      # Stop the bot process
```

### Docker Containerization

A lightweight alpine-based Dockerfile is included for containerized environments:

1. Build the container image:

```bash
docker build -t oreki-discord-bot .
```

2. Run the container:

```bash
docker run -d --name oreki-bot --env-file .env -v $(pwd)/data:/app/data oreki-discord-bot
```

### Cloud Deployment

The repository includes a `render.yaml` manifest designed for simple deployment on cloud hosting providers such as Render, Railway, or Fly.io. Ensure all environment variables (`DISCORD_TOKEN`, `CLIENT_ID`, `GUILD_ID`) are configured in your hosting service dashboard.

---

## Command Reference

The bot provides 58 slash commands organized across 8 categories.

### Music Commands

| Command | Arguments | Description |
| :--- | :--- | :--- |
| `/play` | `query` (String, Required) | Searches and streams audio from YouTube, Spotify, SoundCloud, or direct URLs. Automatically sanitizes infinite YouTube radio mixes. |
| `/pause` | None | Pauses the currently active audio stream. |
| `/resume` | None | Resumes a previously paused stream. |
| `/skip` | None | Skips the current track and advances the queue. |
| `/stop` | None | Terminates playback, empties the song queue, and disconnects the voice stream. |
| `/queue` | None | Displays paginated tracks currently waiting in the server playback queue. |
| `/nowplaying` | None | Shows duration progress, title, and author of the currently playing track. |
| `/volume` | `amount` (Integer, Required) | Adjusts stream amplification between 1% and 100%. |
| `/loop` | `mode` (Integer, Required) | Configures loop mode: Disabled (0), Loop Track (1), or Loop Entire Queue (2). |
| `/shuffle` | None | Randomizes the order of all pending tracks in the queue. |
| `/previous` | None | Plays the immediate previous song from playback history. |
| `/replayhistory` | `shuffle` (Boolean, Optional) | Appends all previously played tracks back into the active queue, with optional randomization. |
| `/autoplay` | None | Toggles automated playback of related tracks when the queue empties. |
| `/247` | None | Locks the bot inside the voice channel permanently. Persists across bot reboots. Requires Manage Guild. |

### Moderation Commands

| Command | Arguments | Description |
| :--- | :--- | :--- |
| `/ban` | `member` (User, Required), `reason` (String, Optional) | Permanently bans a member from the guild and logs the action to modlog. |
| `/unban` | `userid` (String, Required) | Revokes an existing user ban by their Discord ID. |
| `/kick` | `member` (User, Required), `reason` (String, Optional) | Ejects a member from the guild. |
| `/timeout` | `member` (User, Required), `duration` (String, Required), `reason` (String, Optional) | Places a member in timeout for a specified duration (e.g., 10m, 1h, 1d). |
| `/removetimeout`| `member` (User, Required), `reason` (String, Optional) | Cancels an active timeout on a member. |
| `/warn` | `member` (User, Required), `reason` (String, Required) | Issues an official warning to a member, saved atomically to data storage. |
| `/warnings` | `member` (User, Optional) | Inspects the complete warning log and infraction history of a member. |
| `/clearwarn` | `member` (User, Required), `id` (Integer, Optional) | Removes a specific warning by identifier or purges all warnings for a member. |
| `/clear` | `amount` (Integer, Required), `user` (User, Optional) | Bulk deletes up to 100 messages from the channel, with optional user filtering. |
| `/mute` | `member` (User, Required) | Server-mutes a member in voice channels. |
| `/unmute` | `member` (User, Required) | Unmutes a voice-muted member. |
| `/lock` | `channel` (Channel, Optional), `reason` (String, Optional) | Revokes Send Messages permissions for the default role in a channel. |
| `/unlock` | `channel` (Channel, Optional), `reason` (String, Optional) | Restores Send Messages permissions for the default role. |
| `/slowmode` | `duration` (Integer, Required), `channel` (Channel, Optional), `reason` (String, Optional) | Applies message rate limits between 0 and 21600 seconds. |
| `/setmodlog` | `channel` (Channel, Required) | Designates the text channel where moderation action embeds are transmitted. |

### Information Commands

| Command | Arguments | Description |
| :--- | :--- | :--- |
| `/help` | None | Displays a paginated directory of all registered commands and their descriptions. |
| `/ping` | None | Measures client WebSocket latency and API round-trip communication delay. |
| `/botinfo` | None | Displays operating metrics, platform architecture, uptime, memory consumption, and versions. |
| `/serverinfo` | None | Renders comprehensive guild metadata, member distributions, and feature flags. |
| `/userinfo` | `member` (User, Required) | Displays account creation timestamps, guild join dates, assigned roles, and badges. |
| `/channelinfo` | `channel` (Channel, Optional) | Outputs configuration parameters and permissions for a specified channel. |
| `/roleinfo` | `role` (Role, Required) | Displays role color, member count, hoist status, position, and permission bits. |
| `/avatar` | `user` (User, Optional) | Fetches the raw high-resolution avatar image link of a specified account. |
| `/time` | None | Outputs the current standardized server time, date, and local timezone. |
| `/ownerinfo` | None | Displays ownership details and community support links. |

### Leveling and Community Commands

| Command | Arguments | Description |
| :--- | :--- | :--- |
| `/rank` | `user` (User, Optional) | Generates a rank card displaying current level, accumulated XP, progress, and server position. |
| `/leaderboard` | None | Shows the top 10 members in the server sorted by accumulated experience. |
| `/addxp` | `user` (User, Required), `amount` (Integer, Required) | Administratively grants a specified quantity of XP to a user. |
| `/listmembers` | None | Produces a structured listing of all guild members sorted by their roles. |

### Role Management Commands

| Command | Arguments | Description |
| :--- | :--- | :--- |
| `/giverole` | `member` (User, Required), `role` (Role, Required) | Assigns a specified role to a member. |
| `/removerole` | `member` (User, Required), `role` (Role, Required) | Revokes a specified role from a member. |
| `/managerole` | `add` (Role, Optional), `remove` (Role, Optional) | Simultaneously applies and revokes designated roles in a single operation. |
| `/rolecolor` | `role` (Role, Required), `color` (String, Required) | Modifies the hex display color of a guild role. |

### Giveaway Commands

| Command | Arguments | Description |
| :--- | :--- | :--- |
| `/gstart` | `duration` (String, Required), `winners` (Integer, Required), `prize` (String, Required) | Initializes an automated giveaway with real-time countdown reactions. |
| `/gend` | `message_id` (String, Required) | Concludes an active giveaway immediately and selects winners. |
| `/greroll` | `message_id` (String, Required) | Selects a new random winner for a previously concluded giveaway. |

### Ticket Commands

| Command | Arguments | Description |
| :--- | :--- | :--- |
| `/ticket` | None | Deploys a persistent support ticket panel containing interactive open buttons. |
| `/close` | None | Closes the current ticket channel with a 3-second grace period. |
| `/add_user` | `user` (User, Required) | Grants a specified member read and write permissions inside the active ticket. |
| `/remove_user`| `user` (User, Required) | Revokes a member access from the active ticket channel. |
| `/transcript` | None | Generates and exports a complete HTML chat transcript of the ticket channel. |

### Utility Commands

| Command | Arguments | Description |
| :--- | :--- | :--- |
| `/nickname` | `member` (User, Required), `nickname` (String, Optional) | Updates or clears the guild display nickname of a member. |
| `/rps` | `choice` (String, Required) | Plays a game of Rock-Paper-Scissors against the bot. |
| `/setwelcome` | `channel` (Channel, Required) | Configures the destination channel for automated welcome and departure notices. |

---

## Core Systems and Mechanics

### Audio Architecture and DisTube Engine

The audio playback subsystem is configured in `src/handlers/distubeHandler.js` and leverages DisTube v5:

1. Plugin Resolution Cascade: Audio lookups query `@distube/youtube`, followed by `@distube/spotify`, `@distube/soundcloud`, and finally a local `@distube/yt-dlp` extractor.
2. Sanitization of YouTube Radio Mixes: Dynamic radio playlists containing `&list=RD...` parameters generate infinite streams that hang stream workers. The `/play` command automatically intercepts and strips radio parameters to extract the target track.
3. 24/7 Channel Locking: When toggled via `/247`, guild voice channel IDs are written to `data/settings247.json`. The bot ignores empty room and finished queue disconnect events. Upon bot initialization, `src/events/clientReady.js` automatically rejoins all configured 24/7 channels.
4. Intelligent Inactivity Grace Period:
   - When a queue finishes (`finish` event), non-24/7 bots initiate a 10-minute departure timer (`10 * 60 * 1000` ms). If another song is enqueued during this interval, the timer is cleared.
   - When all human users leave a channel (`empty` event), a 2-minute timer is started before disconnecting.
5. Track History and Restreaming: DisTube preserves previously played tracks (`savePreviousSongs: true`). Commands `/previous` and `/replayhistory` allow instant rewinds and queue repopulation.

### Atomic File Storage Engine

State files in `data/*.json` utilize `src/utils/atomicFile.js` to ensure zero database corruption:

1. Serialization Queue: Concurrent requests to write to the same target path are serialized through a promise-based in-memory FIFO queue.
2. Staged Write Pipeline: New state payloads are first committed to a temporary file (`<target>.tmp`).
3. Backup Creation: Existing valid data is copied to `<target>.bak`.
4. Atomic Inode Replacement: The staged temporary file is swapped into the primary file descriptor via `fs.promises.rename`. If an operating system lock occurs (e.g., Windows EPERM conditions), the engine falls back to a atomic copy-and-unlink operation.
5. Fallback Recovery: Should a JSON parse failure occur when reading state, `safeReadJSON` automatically attempts recovery from the `.bak` file before returning the default schema.

### Security, Anti-Spam, and Content Filtering

Implemented inside `src/events/messageCreate.js`:

1. Pre-Compiled Regex Boundaries: High-risk words are matched against pre-compiled Unicode word-boundary regular expressions:
   ```javascript
   new RegExp(`(^|[^\\p{L}\\p{N}])${word}(?=$|[^\\p{L}\\p{N}])`, 'iu')
   ```
   This prevents false-positive detections on substring matches (e.g., ensuring words like `access` or `account` are not flagged).
2. Anti-Phishing Link Heuristics: Scans inbound message strings for deceptive domains (e.g., `discord-nitro`, `free-nitro`, `steam-free`, `gift-nitro`).
3. Burst Rate Limiting: Tracks user message frequency within a sliding 5000ms window. Exceeding 5 messages within this duration triggers message deletion and an automatic 5-minute timeout.
4. Garbage-Collected Tracking: The active user tracking map is purged every 60 seconds to eliminate memory leaks from inactive sessions.

### Voice and Chat Leveling System

Configured across `src/events/messageCreate.js`, `src/events/voiceStateUpdate.js`, and `src/utils/leveling.js`:

1. Message XP: Users receive a randomized award between 15 and 25 XP per valid message, subject to a 60-second per-user cooldown.
2. Voice Presence XP: Users in voice channels accumulate 5 XP for every completed continuous minute. Tracking accounts for channel transfers without dropping elapsed session duration. Bots, deafened, and muted accounts are omitted from rewards.
3. Level Progression Curve: Experience points required to advance from level `L` to `L + 1` are calculated via:
   ```text
   XP_Needed(L) = 5 * (L ^ 2) + 50 * L + 100
   ```

### Anti-Crash Global Process Supervision

Registered in `src/handlers/antiCrash.js` prior to client instantiation:

- `unhandledRejection`: Intercepts unhandled asynchronous promise rejections, logging the diagnostic reason to stderr while keeping the process thread active.
- `uncaughtException`: Captures synchronous runtime exceptions and prints origin details without fatal termination.
- `uncaughtExceptionMonitor`: Surfaces diagnostics for external system supervisors and logging daemons.

---

## Data Storage Reference

All state configuration files are maintained in JSON format inside the `data/` directory:

| Storage File | Schema Purpose |
| :--- | :--- |
| `data/settings247.json` | Stores guild IDs, designated voice channel IDs, and 24/7 activation flags. |
| `data/levels.json` | Stores member experience points (`xp`), current level (`level`), and guild associations. |
| `data/warnings.json` | Stores infraction records with unique warning IDs, moderator IDs, reasons, and timestamps. |
| `data/modlog-config.json` | Maps guild IDs to destination text channel IDs for audit log embeds. |
| `data/welcome-config.json` | Maps guild IDs to announcement channels for welcome and departure broadcasts. |
| `data/giveaways.json` | Serialized Giveaway objects managed by the Discord Giveaways framework. |

---

## License

This project is licensed under the ISC License. Refer to the project distribution terms for details.
