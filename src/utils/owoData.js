export const OWO_QUEST_CATEGORIES = [
  {
    id: "hunting",
    name: "🏹 Săn bắt thú (Hunting)",
    emoji: "🏹",
    description: "Các nhiệm vụ yêu cầu săn bắt thú, bắt đủ số lượng hoặc bắt thú theo phẩm chất.",
    commands: [
      { cmd: "owo hunt (hoặc owoh)", desc: "Săn bắt 1-3 con thú ngẫu nhiên.", cooldown: "15 giây" },
      { cmd: "owo zoo", desc: "Xem danh sách và số lượng thú trong sở thú của bạn.", cooldown: "Không" },
      { cmd: "owo use <gem_id>", desc: "Kích hoạt Gem săn thú để tăng số lượng thú bắt được hoặc tăng độ may mắn.", cooldown: "Không" },
      { cmd: "owo sell <tier>", desc: "Bán các con thú theo phẩm (c, u, r) để lấy Cowoncy.", cooldown: "Không" },
      { cmd: "owo sacrifice <tier>", desc: "Hiến tế các con thú để lấy Essence nâng cấp vũ khí.", cooldown: "Không" }
    ],
    tips: "Luôn trang bị Gem Hunting (như Gem cấp 1, 2, 3) để mỗi lần `owoh` bạn bắt được từ 2 đến 4 con thú, giúp hoàn thành nhiệm vụ săn bắt nhanh gấp 3 lần!"
  },
  {
    id: "battle",
    name: "⚔️ Chiến đấu & Đội hình (Battle)",
    emoji: "⚔️",
    description: "Các nhiệm vụ yêu cầu tham gia chiến đấu X lần hoặc giành chiến thắng trong đấu trường.",
    commands: [
      { cmd: "owo battle (hoặc owob)", desc: "Đưa đội hình thú cưng tham gia chiến đấu.", cooldown: "15 giây" },
      { cmd: "owo team", desc: "Xem đội hình chiến đấu hiện tại của bạn.", cooldown: "Không" },
      { cmd: "owo team add <animal_name>", desc: "Thêm một con thú cưng mạnh vào đội hình (tối đa 3 con).", cooldown: "Không" },
      { cmd: "owo weapon", desc: "Xem kho vũ khí và trang bị hiện có.", cooldown: "Không" },
      { cmd: "owo equip <weapon_id>", desc: "Trang bị vũ khí cho đội hình để tăng chỉ số công/thủ.", cooldown: "Không" },
      { cmd: "owo upgrade <weapon_id>", desc: "Dùng Essence và Shards để nâng cấp sức mạnh vũ khí.", cooldown: "Không" }
    ],
    tips: "Nếu nhiệm vụ chỉ yêu cầu 'Tham gia chiến đấu X lần' (Battle X times), bạn chỉ cần gõ liên tục `owob` mỗi 15 giây mà không cần bận tâm thắng hay thua."
  },
  {
    id: "gambling",
    name: "🎲 Cờ bạc & May rủi (Gambling)",
    emoji: "🎲",
    description: "Nhiệm vụ chơi Coinflip, Slots, Blackjack hoặc kiếm tiền từ cờ bạc.",
    commands: [
      { cmd: "owo cf <tiền> (hoặc owocf)", desc: "Chơi tung đồng xu lật mặt (Coinflip) tỷ lệ 50/50.", cooldown: "15 giây" },
      { cmd: "owo s <tiền> (hoặc owos)", desc: "Quay máy xèng (Slots) tìm các biểu tượng trùng khớp.", cooldown: "15 giây" },
      { cmd: "owo bj <tiền> (hoặc owobj)", desc: "Chơi bài Xì Dách (Blackjack) đối đầu với nhà cái OwO.", cooldown: "15 giây" },
      { cmd: "owo lottery <tiền>", desc: "Mua vé số xổ số theo đợt của server OwO.", cooldown: "Theo đợt" }
    ],
    tips: "MẸO TIẾT KIỆM: Nếu nhiệm vụ yêu cầu 'Chơi Coinflip/Slots X lần', hãy luôn cược số tiền tối thiểu là 1 Cowoncy (`owocf 1` hoặc `owos 1`). Như vậy bạn vừa hoàn thành 100% nhiệm vụ mà hoàn toàn không lo bị cháy túi!"
  },
  {
    id: "social",
    name: "💖 Tâm linh & Tương tác (Pray, Curse, Cookie)",
    emoji: "💖",
    description: "Nhiệm vụ cầu may, nguyền rủa điểm may mắn hoặc gửi bánh quy cho bạn bè.",
    commands: [
      { cmd: "owo pray (hoặc owop)", desc: "Cầu nguyện để tăng điểm may mắn (Luck) cho bản thân.", cooldown: "5 phút" },
      { cmd: "owo pray <@user>", desc: "Cầu nguyện và ban phước may mắn cho người bạn chỉ định.", cooldown: "5 phút" },
      { cmd: "owo curse (hoặc owoc)", desc: "Nguyền rủa người khác để giảm điểm may mắn của họ.", cooldown: "5 phút" },
      { cmd: "owo cookie <@user>", desc: "Tặng 1 chiếc bánh quy thân ái cho bạn bè trong server.", cooldown: "5 phút" }
    ],
    tips: "Nhiệm vụ Pray/Curse có thời gian hồi 5 phút. Hãy gõ `owop` ngay đầu mỗi phiên chơi để tích lũy sớm cho nhiệm vụ."
  },
  {
    id: "daily_crates",
    name: "🎁 Điểm danh & Mở rương (Daily & Crates)",
    emoji: "🎁",
    description: "Nhiệm vụ điểm danh hàng ngày, bình chọn và mở các loại hộp quà/rương báu.",
    commands: [
      { cmd: "owo daily", desc: "Điểm danh hàng ngày nhận Cowoncy và Weapon Crate.", cooldown: "24 giờ" },
      { cmd: "owo vote", desc: "Nhận link bình chọn top.gg để nhận Vote Crate và duy trì chuỗi vote.", cooldown: "12 giờ" },
      { cmd: "owo lootbox (hoặc owolb)", desc: "Mở hộp quà Lootbox để nhận Cowoncy, thú hoặc Gem.", cooldown: "Không" },
      { cmd: "owo crate (hoặc owowc)", desc: "Mở hòm vũ khí Weapon Crate để nhận trang bị mới.", cooldown: "Không" }
    ],
    tips: "Hãy tích trữ vài Lootbox và Crate trong túi đồ. Khi nhận được nhiệm vụ 'Mở X Lootbox/Crate', bạn có thể mở ngay lập tức để nhận thưởng mà không cần chờ."
  },
  {
    id: "quest_management",
    name: "📜 Quản lý nhiệm vụ (Quest & Checklist)",
    emoji: "📜",
    description: "Các lệnh chính để theo dõi, đổi nhiệm vụ hoặc khóa nhiệm vụ trong OwO.",
    commands: [
      { cmd: "owo quest (hoặc owoq)", desc: "Xem 3 nhiệm vụ hiện tại, thời hạn và tiến độ thực hiện.", cooldown: "Không" },
      { cmd: "owo quest rr <slot>", desc: "Reroll đổi nhiệm vụ ở ô số 1, 2 hoặc 3 (1 lượt miễn phí mỗi ngày).", cooldown: "Mỗi ngày" },
      { cmd: "owo quest lock <slot>", desc: "Khóa nhiệm vụ ở ô đã chọn để không bị thay đổi khi reroll.", cooldown: "Không" },
      { cmd: "owo quest unlock <slot>", desc: "Mở khóa nhiệm vụ đã chọn.", cooldown: "Không" },
      { cmd: "owo checklist (hoặc owocl)", desc: "Bảng tổng hợp toàn bộ các việc cần làm trong ngày và tuần.", cooldown: "Không" }
    ],
    tips: "Nếu gặp nhiệm vụ quá khó hoặc tốn kém (như 'Thắng 50,000 Cowoncy từ cờ bạc'), hãy dùng lệnh `owo quest rr <slot>` để đổi sang nhiệm vụ dễ thở hơn như săn thú hay cầu nguyện."
  }
];

export const OWO_GEMS = [
  { id: "051 - 057", name: "Hunting Gem (Cấp 1 -> 7)", desc: "Tăng thêm từ 1 đến 7 con thú bắt được trong mỗi lượt `owoh`." },
  { id: "065 - 071", name: "Lucky Gem (Cấp 1 -> 7)", desc: "Tăng tỷ lệ bắt được thú quý hiếm (Mythical, Legendary, Fabled, Gem, Bot)." },
  { id: "072 - 078", name: "Special Gem (Cấp 1 -> 7)", desc: "Tăng lượng kinh nghiệm (EXP) nhận được cho bản thân và thú cưng." }
];

export const OWO_COOLDOWNS = {
  hunt: { name: "Hunt (Săn thú)", duration: 15 * 1000, cmd: "owoh" },
  battle: { name: "Battle (Chiến đấu)", duration: 15 * 1000, cmd: "owob" },
  pray: { name: "Pray/Curse (Cầu nguyện)", duration: 5 * 60 * 1000, cmd: "owop" },
  cookie: { name: "Cookie (Gửi bánh)", duration: 5 * 60 * 1000, cmd: "owocookie" },
  vote: { name: "Vote (Bình chọn)", duration: 12 * 60 * 60 * 1000, cmd: "owovote" },
  daily: { name: "Daily (Điểm danh)", duration: 24 * 60 * 60 * 1000, cmd: "owodaily" }
};
