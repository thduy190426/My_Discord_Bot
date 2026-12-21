import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { Collection, PermissionFlagsBits } from "discord.js";
import { loadCommands } from "../src/handlers/commandHandler.js";
import { buildOverviewEmbed, buildCategoryEmbed } from "../src/commands/info/help.js";
import { addReminder, getUserReminders, cancelReminder } from "../src/utils/reminders.js";
import { setAFK, getAFK, clearAFK } from "../src/utils/afk.js";
import {
  recordDeletedMessage,
  getSnipedMessage,
  clearSnipedMessage,
  recordEditedMessage,
  getEditSnipedMessage,
  clearEditSnipedMessage,
} from "../src/utils/snipe.js";
import { addXP, removeXP, resetXP, getUser } from "../src/utils/leveling.js";
import { parseTimestampToSeconds, formatSeconds } from "../src/commands/music/seek.js";
import { addWarning, getWarnings, clearWarnings, loadWarnings, saveWarnings } from "../src/utils/warnings.js";
import { getAutomodConfig, updateAutomodConfig, containsBadWord, isMemberIgnored } from "../src/utils/automod.js";
import { getAutoRole, setAutoRole } from "../src/utils/autorole.js";
import { sanitizeTicketSlug, registerTicket, getTicketRecord, unregisterTicket, isTicketChannel, canCloseTicket } from "../src/utils/tickets.js";
import { getLevelConfig, setLevelRole, removeLevelRole, toggleIgnoredXPChannel, isXPChannelIgnored } from "../src/utils/levelConfig.js";
import {
  parseHourMinute,
  formatHourMinute,
  getNextShopResetTimestamp,
  setShopReminder,
  getShopReminder,
  disableShopReminder,
} from "../src/utils/owoShopReminder.js";
import { getOwoRemindChannel, setOwoRemindChannel } from "../src/utils/owoReminder.js";

function assert(cond, msg) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

function walkJs(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walkJs(p));
    else if (e.name.endsWith(".js")) out.push(p);
  }
  return out;
}

async function run() {
  console.log("=== Full Bot Command & Utility Audit ===");

  // 1. Load & validate every command in src/commands
  const mockClient = { commands: new Collection() };
  await loadCommands(mockClient);
  const commands = Array.from(mockClient.commands.values());
  assert(commands.length === 81, `Expected 81 commands (75 - 2 dupes + 8 new), got ${commands.length}`);

  const seenNames = new Set();
  for (const cmd of commands) {
    const json = cmd.data.toJSON();
    assert(!seenNames.has(json.name), `Duplicate command name: ${json.name}`);
    seenNames.add(json.name);
    assert(/^[a-z0-9_-]{1,32}$/.test(json.name), `Invalid command name: ${json.name}`);
    assert(json.description && json.description.length <= 100, `Description > 100 chars on /${json.name}`);
    assert(typeof cmd.execute === "function", `Missing execute() on /${json.name}`);
    assert(typeof cmd.category === "string" && cmd.category.length > 0, `Missing category on /${json.name}`);

    const checkOptions = (opts = []) => {
      for (const o of opts) {
        assert(o.description && o.description.length <= 100, `Option ${o.name} description > 100 on /${json.name}`);
        if (o.options) checkOptions(o.options);
      }
    };
    checkOptions(json.options);
  }
  assert(!seenNames.has("giverole") && !seenNames.has("removerole"), "Duplicate role commands should be removed");
  assert(typeof mockClient.commands.get("help").autocomplete === "function", "/help autocomplete missing");
  console.log(`✓ Test 1: All ${commands.length} commands loaded with valid Discord schemas and categories.`);

  // 2. Verify /help embed limits across overview + every category
  const fakeUser = { tag: "Tester#0001", displayAvatarURL: () => "https://example.com/a.png" };
  const groups = new Map();
  for (const cmd of commands) {
    if (!groups.has(cmd.category)) groups.set(cmd.category, []);
    groups.get(cmd.category).push(cmd);
  }
  const overview = buildOverviewEmbed(commands, groups, fakeUser).toJSON();
  assert(overview.fields.length <= 25, "Overview fields > 25");
  for (const f of overview.fields) {
    assert(f.value.length <= 1024, `Overview field ${f.name} exceeds 1024 chars`);
  }
  for (const [cat, list] of groups.entries()) {
    const catEmbed = buildCategoryEmbed(cat, list, fakeUser).toJSON();
    for (const f of catEmbed.fields) {
      assert(f.value.length <= 1024, `Category ${cat} field exceeds 1024 chars (${f.value.length})`);
    }
  }
  console.log(`✓ Test 2: /help overview and all ${groups.size} category embeds stay within Discord limits.`);

  // 3. Verify all event files import cleanly & no deprecated ephemeral: true remains
  const eventsDir = path.join(process.cwd(), "src", "events");
  const eventFiles = fs.readdirSync(eventsDir).filter(f => f.endsWith(".js"));
  for (const f of eventFiles) {
    const mod = await import(pathToFileURL(path.join(eventsDir, f)).href);
    assert(mod.default && mod.default.name && typeof mod.default.execute === "function", `Invalid event ${f}`);
  }
  for (const f of walkJs(path.join(process.cwd(), "src"))) {
    const txt = fs.readFileSync(f, "utf8");
    assert(!/ephemeral\s*:\s*true/.test(txt), `Deprecated ephemeral: true found in ${f}`);
  }
  console.log(`✓ Test 3: All ${eventFiles.length} event handlers import cleanly and no deprecated ephemeral: true remains.`);

  const testGuild = "__audit_guild__";
  const testUid = "__audit_test_user__";

  // 4. Reminders utility test
  const r = await addReminder(null, {
    userId: testUid,
    guildId: testGuild,
    channelId: "__audit_chan__",
    message: "Test reminder",
    delayMs: 60_000,
    useDM: true,
  });
  assert(getUserReminders(testUid).some(x => x.id === r.id), "Reminder should be listed");
  const cancelled = await cancelReminder(testUid, r.id);
  assert(cancelled && cancelled.id === r.id, "Reminder should cancel cleanly");
  assert(getUserReminders(testUid).length === 0, "Reminders should be empty after cancel");
  console.log("✓ Test 4: Reminders persistence passed.");

  // 5. AFK utility test
  await setAFK(testGuild, testUid, "Eating lunch");
  assert(getAFK(testGuild, testUid)?.reason === "Eating lunch", "AFK should be stored");
  await clearAFK(testGuild, testUid);
  assert(getAFK(testGuild, testUid) === null, "AFK should be cleared");
  console.log("✓ Test 5: AFK persistence passed.");

  // 6. Snipe & EditSnipe cache test
  recordDeletedMessage({
    channel: { id: "__audit_chan__" },
    author: { bot: true, tag: "Bot#0001", id: "1", displayAvatarURL: () => "" },
    content: "Should ignore bot",
  });
  assert(getSnipedMessage("__audit_chan__") === null, "Bot messages must be ignored by snipe");
  recordDeletedMessage({
    channel: { id: "__audit_chan__" },
    author: { bot: false, tag: "User#0001", id: "2", displayAvatarURL: () => "https://example.com/u.png" },
    content: "Hello deleted world",
    attachments: new Map(),
  });
  assert(getSnipedMessage("__audit_chan__")?.content === "Hello deleted world", "Deleted message should be sniped");
  clearSnipedMessage("__audit_chan__");
  recordEditedMessage(
    { author: { bot: false, tag: "User#0001", id: "2" }, content: "before" },
    { channel: { id: "__audit_chan__" }, author: { bot: false, tag: "User#0001", id: "2", displayAvatarURL: () => "https://example.com/u.png" }, content: "after", url: "https://discord.com/1" }
  );
  const edited = getEditSnipedMessage("__audit_chan__");
  assert(edited && edited.oldContent === "before" && edited.newContent === "after", "Edited message should be sniped");
  clearEditSnipedMessage("__audit_chan__");
  console.log("✓ Test 6: Snipe & EditSnipe caches passed.");

  // 7. Leveling removeXP, resetXP & LevelConfig test
  resetXP(testGuild, testUid);
  addXP(testGuild, testUid, 150);
  let u = getUser(testGuild, testUid);
  assert(u.level === 1 && u.xp === 50, `Expected L1/50XP, got L${u.level}/${u.xp}XP`);
  removeXP(testGuild, testUid, 70);
  u = getUser(testGuild, testUid);
  assert(u.level === 0 && u.xp === 80, `Expected L0/80XP, got L${u.level}/${u.xp}XP`);
  removeXP(testGuild, testUid, 500);
  u = getUser(testGuild, testUid);
  assert(u.level === 0 && u.xp === 0, `Expected L0/0XP floor, got L${u.level}/${u.xp}XP`);
  await setLevelRole(testGuild, 5, "role-5");
  assert(getLevelConfig(testGuild).roles.length === 1, "Level role should be added");
  assert(await removeLevelRole(testGuild, 5) === true, "Level role should be removed");
  assert(await toggleIgnoredXPChannel(testGuild, "chan-xp") === true, "Ignore XP channel added");
  assert(isXPChannelIgnored(testGuild, "chan-xp") === true, "Ignore XP channel detected");
  assert(await toggleIgnoredXPChannel(testGuild, "chan-xp") === false, "Ignore XP channel removed");
  console.log("✓ Test 7: Leveling removeXP, resetXP & LevelConfig passed.");

  // 8. Seek timestamp parser test
  assert(parseTimestampToSeconds("90") === 90, "90 -> 90");
  assert(parseTimestampToSeconds("1:30") === 90, "1:30 -> 90");
  assert(parseTimestampToSeconds("1:02:05") === 3725, "1:02:05 -> 3725");
  assert(parseTimestampToSeconds("1:65") === null, "1:65 -> null");
  assert(parseTimestampToSeconds("-5") === null, "-5 -> null");
  assert(formatSeconds(90) === "1:30", "formatSeconds(90)");
  assert(formatSeconds(3725) === "1:02:05", "formatSeconds(3725)");
  console.log("✓ Test 8: Seek timestamp parsing and formatting passed.");

  // 9. Warnings unique ID fix test
  clearWarnings(testGuild, testUid);
  addWarning(testGuild, testUid, "First", "mod1");
  addWarning(testGuild, testUid, "Second", "mod1");
  const wStore = loadWarnings();
  wStore[testGuild][testUid] = wStore[testGuild][testUid].filter(w => w.id !== 1);
  await saveWarnings(wStore);
  addWarning(testGuild, testUid, "Third", "mod1");
  const ids = getWarnings(testGuild, testUid).map(w => w.id);
  assert(ids.length === 2 && ids[0] === 2 && ids[1] === 3, `Expected unique IDs [2, 3], got ${JSON.stringify(ids)}`);
  clearWarnings(testGuild, testUid);
  console.log("✓ Test 9: Warnings unique ID generation passed.");

  // 10. AutoMod, AutoRole & Tickets tests
  await updateAutomodConfig(testGuild, cfg => ({ ...cfg, badWords: ["bad.*", "từ cấm"], ignoredChannels: ["ch-ok"], ignoredRoles: ["role-ok"] }));
  assert(containsBadWord("this is bad.* word", ["bad.*"]) === true, "Regex chars should be escaped safely");
  assert(containsBadWord("this is badxyz word", ["bad.*"]) === false, "Escaped regex must not act as wildcard");
  assert(isMemberIgnored(getAutomodConfig(testGuild), "ch-ok", null) === true, "Ignored channel bypassed");
  assert(isMemberIgnored(getAutomodConfig(testGuild), "ch-other", { roles: { cache: new Set(["role-ok"]) } }) === true, "Ignored role bypassed");

  await setAutoRole(testGuild, "role-new");
  assert(getAutoRole(testGuild) === "role-new", "AutoRole stored");
  await setAutoRole(testGuild, null);
  assert(getAutoRole(testGuild) === null, "AutoRole cleared");

  assert(sanitizeTicketSlug("Hello World!! @#") === "hello-world", "Slug sanitized");
  await registerTicket("__audit_ticket__", { guildId: testGuild, ownerId: testUid });
  assert(getTicketRecord("__audit_ticket__")?.ownerId === testUid, "Ticket recorded");
  assert(isTicketChannel({ id: "__audit_ticket__", name: "support" }) === true, "Registered ticket detected");
  assert(canCloseTicket({ id: testUid, permissions: { has: () => false } }, { id: "__audit_ticket__" }) === true, "Owner can close ticket");
  assert(canCloseTicket({ id: "stranger", permissions: { has: () => false } }, { id: "__audit_ticket__" }) === false, "Stranger cannot close ticket");
  assert(canCloseTicket({ id: "mod", permissions: { has: p => p === PermissionFlagsBits.ManageChannels } }, { id: "__audit_ticket__" }) === true, "Mod can close ticket");
  await unregisterTicket("__audit_ticket__");
  console.log("✓ Test 10: AutoMod, AutoRole & Tickets passed.");

  // 11. OwO Weapon Shop Reset Reminder tests
  assert(parseHourMinute("15:00")?.hour === 15 && parseHourMinute("15:00")?.minute === 0, "parse 15:00");
  assert(parseHourMinute("08:30")?.hour === 8 && parseHourMinute("08:30")?.minute === 30, "parse 08:30");
  assert(parseHourMinute("24:00") === null, "reject 24:00");
  assert(parseHourMinute("12:60") === null, "reject 12:60");
  assert(parseHourMinute("abc") === null, "reject abc");
  assert(formatHourMinute(8, 5) === "08:05", "format 08:05");

  const beforeReset = new Date("2026-12-20T10:45:44+07:00").getTime();
  const nextSameDay = getNextShopResetTimestamp(15, 0, beforeReset);
  assert(new Date(nextSameDay).toISOString() === "2026-12-20T08:00:00.000Z", "before 15:00 -> same day 08:00 UTC");

  const atReset = new Date("2026-12-20T15:00:00+07:00").getTime();
  const nextDayFromExact = getNextShopResetTimestamp(15, 0, atReset);
  assert(new Date(nextDayFromExact).toISOString() === "2026-12-21T08:00:00.000Z", "at 15:00 -> next day 08:00 UTC");

  const afterReset = new Date("2026-12-20T23:59:59+07:00").getTime();
  const nextDayFromLate = getNextShopResetTimestamp(15, 0, afterReset);
  assert(new Date(nextDayFromLate).toISOString() === "2026-12-21T08:00:00.000Z", "late night -> next day 08:00 UTC");

  await setShopReminder(null, testGuild, { channelId: "ch-owo", userId: testUid, hour: 15, minute: 0, useDM: false });
  assert(getShopReminder(testGuild)?.enabled === true, "shop reminder saved");
  assert(await disableShopReminder(testGuild) === true, "shop reminder disabled");
  assert(getShopReminder(testGuild) === null, "shop reminder removed");

  await setOwoRemindChannel(testGuild, "1283729107158302755");
  assert(getOwoRemindChannel(testGuild) === "1283729107158302755", "owo remind channel saved");
  await setOwoRemindChannel(testGuild, null);
  assert(getOwoRemindChannel(testGuild) === null, "owo remind channel cleared");
  console.log("✓ Test 11: OwO Weapon Shop Reset & Remind Channel passed.");

  // Clean up audit keys in data/*.json
  for (const file of ["afk.json", "levels.json", "warnings.json", "automod.json", "autorole.json", "levelConfig.json", "tickets.json", "owoShopReminder.json", "owoGuildSettings.json"]) {
    const p = path.join(process.cwd(), "data", file);
    if (fs.existsSync(p)) {
      const json = JSON.parse(fs.readFileSync(p, "utf8"));
      let changed = false;
      if (json[testGuild]) {
        delete json[testGuild];
        changed = true;
      }
      if (changed) fs.writeFileSync(p, JSON.stringify(json, null, 2));
    }
  }

  console.log("\nALL 11 FULL-AUDIT TESTS PASSED!");
  process.exit(0);
}

run().catch(err => {
  console.error("AUDIT FAILED:", err);
  process.exit(1);
});
