# Houtarou Oreki — Discord Bot

Bot Discord đa năng xây dựng bằng **Node.js (ESM)**, **Discord.js v14** và **DisTube v5**. Tích hợp phát nhạc 24/7, quản trị tự động (AutoMod), ticket hỗ trợ, hệ thống cấp độ (chat & voice), giveaway, tự chọn vai trò, tiện ích thông báo/nhắc nhở, đồng bộ trạng thái kênh thoại và trợ thủ nhiệm vụ **OwO Bot**.

## Tính năng chính

- **Nhạc (DisTube v5):** Phát từ YouTube, Spotify, SoundCloud và `yt-dlp`; tự lọc tham số playlist radio (`list=RD`), chế độ treo **24/7** tự kết nối lại khi restart, nút điều khiển trực tiếp trong `/nowplaying`, phân trang `/queue`, tua bài `/seek`, di chuyển/xóa bài.
- **Trạng thái kênh thoại (`/voicestatus`):** Đặt preset hoặc tùy chỉnh, tự ưu tiên hiển thị tên bài hát đang phát và khôi phục trạng thái thủ công khi dừng nhạc.
- **Quản trị & AutoMod:** Ban, kick, timeout, mute, warn (ID không trùng), xóa tin nhắn (`/clear amount|all`), lock/unlock, slowmode, modlog; `/automod` bật/tắt lọc từ cấm, link lừa đảo, chống spam và miễn trừ kênh/role.
- **Ticket hỗ trợ:** Bảng nút bấm tạo ticket riêng, kiểm tra quyền đóng ticket, tự động xuất & gửi transcript HTML vào modlog trước khi xóa kênh.
- **Leveling & Vai trò:** Cộng XP qua chat (cooldown 60s) và voice (theo phút), thẻ `/rank` (Canvacord), `/leaderboard` tối ưu cache, thưởng role tự động khi lên cấp (`/levelrole`), chặn kênh XP, `/setautorole` và bảng tự chọn role `/rolepanel`.
- **Tiện ích & Thông báo:** `/remind` (lưu bền vững), `/announce`, `/dm`, `/poll` (bình chọn nút bấm), `/afk`, `/snipe`, `/editsnipe`, `/setwelcome` (tách kênh welcome/leave, lời chào & banner tùy chỉnh).
- **Trợ thủ OwO Bot:** Cẩm nang quest, checklist tương tác, tra cứu gem/mẹo, tự đếm ngược hồi chiêu (`owoh`, `owob`, `owop`, `owocookie`, `owovote`, `owodaily`) và **nhắc hằng ngày giờ reset shop vũ khí** (mặc định `15:00` UTC+7 = `00:00 PST`) về kênh cố định qua `/oworemind setchannel`.
- **Độ ổn định:** Lưu trữ JSON nguyên tử qua `src/utils/atomicFile.js` (hàng đợi tuần tự, ghi `.tmp`, backup `.bak`, tự phục hồi khi lỗi) và `antiCrash.js`.

## Công nghệ sử dụng

- **Runtime:** Node.js `>= 18` (ES Modules)
- **Thư viện chính:** `discord.js` `^14.15.3`, `distube` `^5.2.3`, `@discordjs/voice` `^0.19.2`, `ffmpeg-static`, `@distube/youtube`, `@distube/spotify`, `@distube/soundcloud`, `@distube/yt-dlp`, `canvacord`, `discord-giveaways`, `discord-html-transcripts`, `dotenv`, `ms`

## Cấu trúc dự án

```text
Discord_Bot_Developing/
├── data/                 # Dữ liệu JSON (atomic read/write, *.bak/*.tmp gitignored)
├── docs/                 # Tài liệu thiết kế & kế hoạch
├── scratch/              # Bộ test kiểm tra tự động (npm test)
├── src/
│   ├── index.js          # Điểm khởi chạy bot
│   ├── deploy-commands.js# Đăng ký slash commands lên Discord
│   ├── config/           # Cấu hình Client intents & partials
│   ├── handlers/         # antiCrash, commandHandler, eventHandler, distubeHandler, giveawayHandler
│   ├── commands/         # 81 slash commands chia theo 9 danh mục
│   ├── events/           # ready, interactionCreate, messageCreate/Delete/Update, guildMemberAdd/Remove, voiceStateUpdate
│   └── utils/            # atomicFile, automod, autorole, afk, levelConfig, leveling, modlog, owo*, reminders, settings247, snipe, tickets, voiceStatus, warnings, welcome
├── Dockerfile / render.yaml / ecosystem.config.cjs
└── start-bot.bat / run-bot-hidden.vbs / pm2-start.bat / pm2-start-hidden.vbs
```

## Cài đặt & Cấu hình

1. **Yêu cầu Discord Developer Portal:** Bật `Server Members Intent`, `Message Content Intent` (khuyến nghị bật thêm `Presence Intent`). Cấp thêm quyền `Set Voice Channel Status` nếu dùng `/voicestatus`.
2. **Cài đặt:**
   ```bash
   git clone https://github.com/thduy190426/My_Discord_Bot.git
   cd My_Discord_Bot
   npm install
   ```
3. **Tạo file `.env`** (tham khảo `.env.example`):
   ```env
   DISCORD_TOKEN=your_bot_token
   CLIENT_ID=your_application_id
   GUILD_ID=your_server_id
   ```

## Các lệnh vận hành

```bash
npm run deploy   # Đăng ký toàn bộ 81 slash commands lên guild
npm test         # Chạy bộ kiểm thử tự động (scratch/test-full-audit.js)
npm start        # Khởi chạy bot
```

**Chạy nền / Triển khai:**
- **PM2:** `pm2 start ecosystem.config.cjs` (`pm2 status`, `pm2 logs discord-bot`, `pm2 restart discord-bot`).
- **Windows:** Dùng `pm2-start-hidden.vbs` / `run-bot-hidden.vbs` (hoặc `start-bot.bat` nếu muốn hiện log) kèm Task Scheduler (`At log on` & sự kiện `Power-Troubleshooter` Event ID `1` khi wake từ Sleep).
- **Docker:**
  ```bash
  docker build -t oreki-discord-bot .
  docker run -d --name oreki-bot --env-file .env -v $(pwd)/data:/app/data oreki-discord-bot
  ```
- **Cloud:** Có sẵn `render.yaml` cho Render (cấu hình đủ 3 biến môi trường trong `.env`).

## Danh sách 81 Slash Commands (9 danh mục)

Dùng `/help` (menu chọn theo danh mục) hoặc `/help command:<tên>` (có autocomplete) ngay trên Discord để xem chi tiết tham số.

| Danh mục | SL | Lệnh |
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

## Lưu ý nhanh

- **`/clear`**: Đã tách thành `/clear amount` (1–100 tin < 14 ngày) và `/clear all` (xóa toàn bộ, kể cả tin > 14 ngày).
- **`/oworemind`**: Gồm `status`, `toggle`, `setchannel` (đặt kênh chung nhận nhắc hồi chiêu OwO), `shop_set` (mặc định `15:00` UTC+7), `shop_status`, `shop_disable`.
- **Giới hạn Discord:** Bot không thể tự gửi lệnh thay tài khoản người dùng để farm OwO Bot (OwO bỏ qua tin nhắn từ bot khác và self-bot vi phạm ToS).
