# Voice Channel Status Implementation Plan

**Date:** 2026-11-02  
**Spec Document:** [2026-11-02-voice-channel-status-design.md](file:///c:/Users/duyho/Downloads/Discord_Bot_Developing/docs/superpowers/specs/2026-11-02-voice-channel-status-design.md)  
**Goal:** Implement slash command `/voicestatus` for manual status management with presets (`Đang ngủ`, `Đang tắm`, `Đang chơi game`, `Đang đi học`, `Đang đi ăn`, custom text, clear) and auto-sync with DisTube music player.

---

## Proposed Changes & File Structure

| File | Type | Purpose |
|------|------|---------|
| `src/utils/voiceStatus.js` | Create | Voice status store, persistence (`data/voiceStatus.json`), Discord REST API caller |
| `src/commands/utility/voicestatus.js` | Create | Slash command definition with presets, custom input, and clear flag |
| `src/handlers/distubeHandler.js` | Modify | Trigger voice status update on `playSong`, restore/clear on `finish`, `empty`, `disconnect` |
| `src/events/ready.js` | Modify | On ready, restore manual status for 24/7 channels or active voice connections |
| `scratch/test-voice-status.js` | Create | Verification script to ensure data persistence, priority logic, and module integrity |

---

## Detailed Task Breakdown

### Task 1: Create `src/utils/voiceStatus.js`
- Implement `loadVoiceStatus()`, `saveVoiceStatus()` using `safeReadJSON` and `safeWriteJSON` from `src/utils/atomicFile.js`.
- Implement `setVoiceChannelStatus(client, channelId, statusText)` using `client.rest.put(Routes.channelVoiceStatus(channelId), { body: { status: statusText } })`.
- Maintain active music status and manual status in state:
  - If music is active, status text is `🎶 <Song Title>`.
  - If music ends, fall back to manual status or empty string `""`.
- Handle permission and rate-limit errors safely.

### Task 2: Create Slash Command `src/commands/utility/voicestatus.js`
- Define SlashCommandBuilder:
  - `.setName("voicestatus")`
  - `.setDescription("Set or clear voice channel status.")`
  - `.addStringOption` for `preset` with choices:
    - `😴 Đang ngủ` (`sleeping`)
    - `🛁 Đang tắm` (`bathing`)
    - `🎮 Đang chơi game` (`gaming`)
    - `📚 Đang đi học` (`studying`)
    - `🍜 Đang đi ăn` (`eating`)
  - `.addStringOption` for `custom` (Max 500 characters)
  - `.addBooleanOption` for `clear` (Reset status)
- In `execute()`:
  - Check if the member is in a voice channel.
  - Check if bot has `SetVoiceChannelStatus` permission.
  - If `clear` is true: clear manual status and update channel.
  - If `preset` or `custom` is provided: save manual status and update channel (unless music is currently playing).
  - Reply with a nicely formatted message.

### Task 3: Integrate with `src/handlers/distubeHandler.js`
- Import `setMusicVoiceStatus` and `clearMusicVoiceStatus` from `src/utils/voiceStatus.js`.
- In `playSong`: call `setMusicVoiceStatus(client, queue.id, queue.voice.channelId, song.name)`.
- In `finish`, `empty`, `disconnect`: call `clearMusicVoiceStatus(client, queue.id)`.

### Task 4: Integrate with `src/events/ready.js`
- Import `restoreVoiceStatuses` from `src/utils/voiceStatus.js` so on startup any active 24/7 channels have their manual status restored.

### Task 5: Deploy Commands & Verification
- Create unit test script `scratch/test-voice-status.js` to verify module export, persistence read/write, and status resolution logic.
- Run `node src/deploy-commands.js` to register `/voicestatus` to Discord.
- Run test script and start check.
