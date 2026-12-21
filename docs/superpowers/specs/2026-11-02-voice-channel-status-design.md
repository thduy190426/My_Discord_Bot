# Design Document: Voice Channel Status Synchronization & Management

**Date:** 2026-11-02  
**Feature:** Voice Channel Status Management (`/voicestatus` & DisTube Auto-sync)  
**Status:** Approved  

---

## 1. Overview & Objective

Discord provides a native feature called **Voice Channel Status** (a short status string displayed below the voice channel name in the server channel list).  
This feature allows the Discord bot to:
1. Provide a slash command `/voicestatus` for server members to quickly set their voice channel status to popular presets (`Đang ngủ`, `Đang tắm`, `Đang chơi game`, `Đang đi học`, `Đang đi ăn`), enter custom text, or clear the status.
2. Automatically synchronize with the bot's music player (`DisTube`):
   - When a track starts playing, the status updates to `🎶 <Song Name>`.
   - When the queue ends, is stopped, or disconnected, the status seamlessly restores to the user's manual status (or clears if none was set).
3. Persist manual statuses across bot restarts using JSON storage.

---

## 2. Requirements & Behavior

### 2.1 User Requirements
- **Preset Options:**
  - `sleeping` -> `😴 Đang ngủ`
  - `bathing` -> `🛁 Đang tắm`
  - `gaming` -> `🎮 Đang chơi game`
  - `studying` -> `📚 Đang đi học`
  - `eating` -> `🍜 Đang đi ăn`
- **Custom Status:** Allow setting any custom string (truncated to max 500 characters per Discord API limit).
- **Clear Status:** Reset/remove the current voice status.
- **Priority Rules:**
  - Music playback takes temporary precedence (`🎶 <Song Name>`).
  - Upon music completion/stop, the voice status returns to the user's previously configured manual status.

### 2.2 Permissions & Discord API Requirements
- Discord endpoint: `PUT /channels/{channel.id}/voice-status`
- Required Bot Permission: `SetVoiceChannelStatus` (`PermissionFlagsBits.SetVoiceChannelStatus`).
- Discord.js Route: `Routes.channelVoiceStatus(channelId)`.

---

## 3. Architecture & Data Flow

### 3.1 Components
1. **`src/utils/voiceStatus.js` (Core Utility & State Manager)**
   - Manages persistence in `data/voiceStatus.json` (keyed by `channelId` or `guildId`).
   - Keeps track of:
     - `manualStatus`: The string set by the user (or `null`).
     - `currentMusicStatus`: The current active music title (or `null`).
   - Exports:
     - `setManualVoiceStatus(guild, channelId, statusText)`
     - `clearManualVoiceStatus(guild, channelId)`
     - `setMusicVoiceStatus(guild, channelId, songTitle)`
     - `clearMusicVoiceStatus(guild, channelId)`
     - `syncVoiceStatus(guild, channelId)`: Helper that invokes `client.rest.put(Routes.channelVoiceStatus(channelId), { body: { status } })`.

2. **`src/commands/utility/voicestatus.js` (Slash Command)**
   - Name: `voicestatus`
   - Description: `Set or clear the voice channel status.`
   - Options:
     - `preset`: Choice string (`sleeping`, `bathing`, `gaming`, `studying`, `eating`).
     - `custom`: String (optional, up to 500 chars).
     - `clear`: Boolean (optional, reset status).
   - Validation:
     - User must be in a voice channel.
     - Bot must have `SetVoiceChannelStatus` in that channel.

3. **`src/handlers/distubeHandler.js` (Music Integration)**
   - `playSong`: Triggers `setMusicVoiceStatus(queue.id, queue.voice.channelId, song.name)`.
   - `finish`, `empty`, `disconnect`: Triggers `clearMusicVoiceStatus(queue.id, channelId)`.

### 3.2 State Flow Diagram

```
[ User runs /voicestatus ]
         │
         ▼
Save manualStatus to data/voiceStatus.json
         │
   Is music playing?
     ├── YES ──> Do not override active music banner yet.
     └── NO  ──> Call Discord REST PUT /channels/:id/voice-status
                 with manualStatus.

[ DisTube Event: playSong ]
         │
         ▼
Call Discord REST PUT /channels/:id/voice-status with "🎶 <Song Name>"

[ DisTube Event: finish / empty / disconnect ]
         │
         ▼
Does manualStatus exist?
     ├── YES ──> Restore manualStatus to voice channel.
     └── NO  ──> Clear voice channel status ("").
```

---

## 4. Error Handling & Edge Cases
1. **Missing Permissions (`50013` / `Missing Permissions`):**
   - Catch REST errors gracefully, return an informative response to the user instead of throwing an unhandled rejection.
2. **Rate Limits (`429`):**
   - Truncate and do not flood updates (music updates only occur on new song / track transition, not on seek or pause).
3. **Bot Restart:**
   - On `ready.js`, if 24/7 reconnects or on initialization, any active channel with a manual status can retain or restore its status.
4. **Channel Deletion / Bot Kick:**
   - Catch missing channel errors (`10003` Unknown Channel) and delete dangling entries from `data/voiceStatus.json`.

---

## 5. Verification Plan
1. **Unit/Integration Verification:**
   - Execute test scripts to verify `setManualVoiceStatus`, `setMusicVoiceStatus`, and fallback logic in `voiceStatus.js`.
2. **Slash Command Registration:**
   - Run `npm run deploy` to register `/voicestatus` to Discord.
3. **Execution Checks:**
   - Run `node src/index.js` or test script to confirm no syntax or import errors.
