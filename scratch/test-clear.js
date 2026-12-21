import { Collection } from "discord.js";
import { data, clearAllMessages } from "../src/commands/moderation/clear.js";

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

async function runTests() {
  console.log("=== Testing /clear command & clearAllMessages ===");

  // 1. Verify slash command subcommand schema
  const json = data.toJSON();
  assert(json.name === "clear", `Expected name 'clear', got ${json.name}`);
  const amountSub = json.options.find(o => o.name === "amount" && o.type === 1);
  const allSub = json.options.find(o => o.name === "all" && o.type === 1);
  assert(amountSub, "amount subcommand should exist");
  assert(allSub, "all subcommand should exist");
  const amountArg = amountSub.options.find(o => o.name === "amount");
  assert(amountArg && amountArg.required, "amount arg in /clear amount should be required");
  const allHasAmount = (allSub.options || []).some(o => o.name === "amount");
  assert(!allHasAmount, "/clear all should NOT have an amount parameter");
  console.log("✓ Test 1: /clear subcommands ('amount' and 'all') verified.");

  // 2. Mock channel with 250 messages:
  //    - 120 recent (< 14 days)
  //    - 130 old (>= 14 days)
  //    - Mixed authors ('user-1' and 'user-2')
  const now = Date.now();
  const fifteenDaysAgo = now - 15 * 24 * 60 * 60 * 1000;
  const allMessages = [];
  for (let i = 0; i < 250; i++) {
    const idNum = 1000 - i;
    allMessages.push({
      id: String(idNum),
      author: { id: i % 2 === 0 ? "user-1" : "user-2" },
      createdTimestamp: i < 120 ? now - 1000 : fifteenDaysAgo,
      deleted: false,
      async delete() {
        this.deleted = true;
      }
    });
  }

  function createMockChannel(store) {
    return {
      messages: {
        async fetch({ limit = 100, before } = {}) {
          let filtered = store.filter(m => !m.deleted);
          if (before) {
            filtered = filtered.filter(m => Number(m.id) < Number(before));
          }
          const slice = filtered.slice(0, limit);
          const col = new Collection();
          for (const m of slice) col.set(m.id, m);
          return col;
        }
      },
      async bulkDelete(msgs) {
        const col = new Collection();
        for (const m of msgs.values()) {
          m.deleted = true;
          col.set(m.id, m);
        }
        return col;
      }
    };
  }

  // Test 2a: Delete only user-1 messages (should be 125 messages)
  const storeA = allMessages.map(m => ({ ...m, deleted: false }));
  const channelA = createMockChannel(storeA);
  const deletedUser1 = await clearAllMessages(channelA, { id: "user-1" });
  assert(deletedUser1 === 125, `Expected 125 deleted for user-1, got ${deletedUser1}`);
  assert(storeA.filter(m => m.author.id === "user-1" && !m.deleted).length === 0, "All user-1 messages should be deleted");
  assert(storeA.filter(m => m.author.id === "user-2" && !m.deleted).length === 125, "All user-2 messages should remain");
  console.log("✓ Test 2: clearAllMessages with user filter passed (125/250 deleted).");

  // Test 2b: Delete ALL messages (should be 250 messages)
  const storeB = allMessages.map(m => ({ ...m, deleted: false }));
  const channelB = createMockChannel(storeB);
  let progressCalls = 0;
  const deletedAll = await clearAllMessages(channelB, null, async () => {
    progressCalls++;
  });
  assert(deletedAll === 250, `Expected 250 deleted, got ${deletedAll}`);
  assert(storeB.filter(m => !m.deleted).length === 0, "All 250 messages should be deleted");
  assert(progressCalls > 0, "Progress callback should have been called");
  console.log(`✓ Test 3: clearAllMessages full channel passed (250/250 deleted, ${progressCalls} progress updates).`);

  console.log("\nALL CLEAR TESTS PASSED!");
}

runTests().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});
