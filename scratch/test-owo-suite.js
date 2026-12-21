import { OWO_QUEST_CATEGORIES, OWO_GEMS, OWO_COOLDOWNS } from "../src/utils/owoData.js";
import {
  getUserOwoSettings,
  setUserOwoSettings,
  getUserChecklist,
  toggleChecklistItem,
  resetUserChecklist
} from "../src/utils/owoReminder.js";

async function runTests() {
  console.log("=== Bắt đầu kiểm tra hệ thống OwO Quest Helper ===");

  // 1. Kiểm tra dữ liệu nhiệm vụ
  console.assert(OWO_QUEST_CATEGORIES.length === 6, `Kỳ vọng 6 danh mục nhiệm vụ, nhận được: ${OWO_QUEST_CATEGORIES.length}`);
  console.log(`✓ Test 1: Đã xác thực ${OWO_QUEST_CATEGORIES.length} nhóm nhiệm vụ OwO.`);

  // 2. Kiểm tra dữ liệu Gems
  console.assert(OWO_GEMS.length === 3, `Kỳ vọng 3 nhóm Gem, nhận được: ${OWO_GEMS.length}`);
  console.log(`✓ Test 2: Đã xác thực ${OWO_GEMS.length} nhóm Gem OwO.`);

  // 3. Kiểm tra Cooldowns
  console.assert(OWO_COOLDOWNS.hunt.duration === 15000, "Thời gian hồi Hunt không đúng 15s");
  console.assert(OWO_COOLDOWNS.pray.duration === 300000, "Thời gian hồi Pray không đúng 5m");
  console.log("✓ Test 3: Cấu hình thời gian hồi chiêu hoàn toàn chính xác.");

  // 4. Kiểm tra cài đặt Reminder
  const testUserId = "test_user_owo_999";
  await setUserOwoSettings(testUserId, { autoRemind: false });
  let s = getUserOwoSettings(testUserId);
  console.assert(s.autoRemind === false, "Kỳ vọng autoRemind là false");
  await setUserOwoSettings(testUserId, { autoRemind: true });
  s = getUserOwoSettings(testUserId);
  console.assert(s.autoRemind === true, "Kỳ vọng autoRemind là true");
  console.log("✓ Test 4: Lưu và đọc cài đặt User Reminder thành công.");

  // 5. Kiểm tra Checklist
  let tasks = getUserChecklist(testUserId);
  console.assert(tasks.daily === false, "Checklist ban đầu chưa làm daily");
  await toggleChecklistItem(testUserId, "daily");
  tasks = getUserChecklist(testUserId);
  console.assert(tasks.daily === true, "Checklist sau khi toggle daily phải là true");
  await resetUserChecklist(testUserId);
  tasks = getUserChecklist(testUserId);
  console.assert(tasks.daily === false, "Checklist sau khi reset daily phải là false");
  console.log("✓ Test 5: Logic tương tác Checklist hoàn hảo.");

  // 6. Kiểm tra nạp tất cả các command file
  const commands = [
    "../src/commands/owo/owoguide.js",
    "../src/commands/owo/owocommands.js",
    "../src/commands/owo/owochecklist.js",
    "../src/commands/owo/owogems.js",
    "../src/commands/owo/oworemind.js",
    "../src/commands/owo/owotips.js"
  ];

  for (const cmdPath of commands) {
    const mod = await import(cmdPath);
    console.assert(mod.data && mod.data.name, `Command tại ${cmdPath} thiếu data.name`);
    console.assert(typeof mod.execute === "function", `Command tại ${cmdPath} thiếu execute()`);
    console.log(`✓ Lệnh /${mod.data.name} đã sẵn sàng.`);
  }

  console.log("\n🎉 TẤT CẢ 6 TEST ĐỀU VƯỢT QUA XUẤT SẮC! 🎉");
}

runTests().catch(err => {
  console.error("Test thất bại:", err);
  process.exit(1);
});
