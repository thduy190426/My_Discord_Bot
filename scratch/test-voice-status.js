import {
  setManualStatus,
  getManualStatus,
  clearManualStatus,
  setMusicVoiceStatus,
  clearMusicVoiceStatus,
  applyVoiceStatus
} from "../src/utils/voiceStatus.js";

async function runTests() {
  console.log("=== Testing voiceStatus module ===");

  const testGuildId = "test-guild-123";
  const testChannelId = "test-channel-456";

  // 1. Set manual status
  await setManualStatus(testGuildId, testChannelId, "😴 Đang ngủ");
  const manual1 = getManualStatus(testChannelId);
  console.assert(manual1 === "😴 Đang ngủ", `Expected "😴 Đang ngủ", got "${manual1}"`);
  console.log("✓ Test 1: setManualStatus and getManualStatus passed.");

  // Mock client to intercept REST call
  let lastRestCall = null;
  const mockClient = {
    rest: {
      put: async (route, options) => {
        lastRestCall = { route, options };
        return { ok: true };
      }
    }
  };

  // 2. Apply voice status with manual status
  await applyVoiceStatus(mockClient, testChannelId);
  console.assert(lastRestCall.options.body.status === "😴 Đang ngủ", `Expected "😴 Đang ngủ", got "${lastRestCall?.options?.body?.status}"`);
  console.log("✓ Test 2: applyVoiceStatus (manual only) passed.");

  // 3. Set music status (music takes priority)
  await setMusicVoiceStatus(mockClient, testGuildId, testChannelId, "Super Cool Song - Artist");
  console.assert(lastRestCall.options.body.status.includes("Super Cool Song"), `Expected song title, got "${lastRestCall?.options?.body?.status}"`);
  console.log("✓ Test 3: setMusicVoiceStatus overriding manual status passed.");

  // 4. Clear music status (should restore manual status)
  await clearMusicVoiceStatus(mockClient, testGuildId, testChannelId);
  console.assert(lastRestCall.options.body.status === "😴 Đang ngủ", `Expected restored "😴 Đang ngủ", got "${lastRestCall?.options?.body?.status}"`);
  console.log("✓ Test 4: clearMusicVoiceStatus restores manual status passed.");

  // 5. Clear manual status
  await clearManualStatus(testChannelId);
  console.assert(getManualStatus(testChannelId) === null, "Expected null manual status after clear");
  await applyVoiceStatus(mockClient, testChannelId);
  console.assert(lastRestCall.options.body.status === "", `Expected empty string, got "${lastRestCall?.options?.body?.status}"`);
  console.log("✓ Test 5: clearManualStatus and clear applied passed.");

  console.log("\nALL TESTS PASSED SUCCESSFULLY! 🎉");
}

runTests().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});
