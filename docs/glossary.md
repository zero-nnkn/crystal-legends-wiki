# Bộ Thuật Ngữ Chuẩn — Crystal Legends Global (Nháp chờ duyệt)

*Nguồn đối chiếu: Client Crystal Legends Global (EN), bản ghi chú cộng đồng `Skills.docx`, và cơ chế thực chiến O2.*

---

## 1. Các loại Sát thương (Damage Types)

| Thuật ngữ EN | Bản dịch chuẩn VI (đề xuất) | Gọi quen (VN) | Ý nghĩa & Cơ chế thực chiến |
|---|---|---|---|
| **Physical DMG** | Sát thương vật lý | Dmg vật lý / Dmg tay | Giảm bởi **Giáp vật lý**, có thể bị **Né vật lý**, có thể **Chí mạng vật lý** và kích hoạt **Hút máu** (trên đòn đánh thường / kỹ năng cho phép). |
| **Magic DMG** | Sát thương phép | Dmg phép | Giảm bởi **Kháng phép**, không bị né bởi né vật lý (trừ khi có Né phép riêng), có thể **Chí mạng phép**. |
| **Pure / True DMG** | Sát thương chuẩn | Dmg chuẩn | **Bỏ qua hoàn toàn Giáp vật lý và Kháng phép**; chỉ bị chặn bởi Khiên, Miễn nhiễm sát thương hoặc Bất khả xâm phạm. |
| **DoT (Damage over Time)** | Sát thương theo thời gian | Dmg DoT / Rút máu | Gây sát thương từng nhịp theo giây (Thiêu đốt, Trúng độc, Chảy máu...). **Không gây khựng/ngắt chiêu (`Interrupt`)** và giảm bởi chỉ số **Kháng DoT**. |
| **AoE (Area of Effect)** | Sát thương diện rộng | AoE / Diện rộng | Tác động lên tất cả mục tiêu trong một bán kính/vùng nhất định. |
| **Reflect DMG** | Phản sát thương | Phản dmg | Trả lại một phần sát thương nhận vào lên kẻ tấn công (thường là ST chuẩn hoặc ST vật lý tùy tướng/trang bị như Blade Mail, Spectre). |

---

## 2. Chỉ số Chiến đấu & Cơ chế Ngắt chiêu (Combat Stats)

| Thuật ngữ EN | Bản dịch chuẩn VI (đề xuất) | Gọi quen (VN) | Ý nghĩa & Cơ chế thực chiến |
|---|---|---|---|
| **Physical ATK** | Công vật lý | Dmg tay / Công VL | Quyết định sát thương đòn đánh thường và kỹ năng vật lý. |
| **Magic Intensity** | Cường độ phép | Phép / AP | Quyết định sát thương kỹ năng phép & lượng hồi máu của pháp sư *(lưu ý: `Skills.docx` có chỗ nhầm là crit phép — thực tế đây là chỉ số nền của phép, tương đương Công vật lý)*. |
| **Physical Armor** | Giáp vật lý | Giáp | Giảm sát thương vật lý nhận vào. |
| **Magic Resist** | Kháng phép | Kháng phép | Giảm sát thương phép nhận vào. |
| **Armor / Magic Penetration** | Xuyên giáp / Xuyên kháng phép | Xuyên giáp / Xuyên phép | Bỏ qua một lượng Giáp / Kháng phép nhất định của mục tiêu khi tính sát thương. |
| **Physical / Magic Crit** | Chí mạng vật lý / Chí mạng phép | Crit / Bạo kích | Tăng tỉ lệ gây đòn chí mạng (nhân sát thương). |
| **Physical Dodge** | Né đòn vật lý | Né | Tỉ lệ né hoàn toàn đòn đánh thường & kỹ năng vật lý (trừ đòn "không thể né"). |
| **Lifesteal** | Hút máu | Hút máu | Hồi máu theo % sát thương vật lý (hoặc kỹ năng có ghi chú hút máu) gây ra. |
| **Energy** | Năng lượng | Mana | Thanh năng lượng tích từ đánh thường, nhận sát thương, tiêu diệt hoặc kỹ năng hỗ trợ; đạt **1,000** thì bật được Tuyệt kỹ (Ulti). |
| **Attack Speed / Move Speed** | Tốc độ đánh / Tốc độ di chuyển | Tốc đánh / Tốc chạy | Ảnh hưởng nhịp ra đòn thường, tốc độ tung hoạt ảnh kỹ năng và tốc độ áp sát. |
| **Interrupt Threshold** | Ngưỡng ngắt chiêu | Ngưỡng khựng | Lượng sát thương tối thiểu trong **1 đòn đánh đơn lẻ** (thường tính theo % Máu tối đa sau giảm trừ) để khiến mục tiêu bị **khựng và hủy kỹ năng đang vận chiêu**. |
| **Interrupt / Stagger** | Ngắt chiêu | Khựng / Ngắt animation | Trạng thái bị hủy động tác tung chiêu khi dính đòn vượt **Ngưỡng ngắt chiêu** hoặc dính khống chế cứng (Choáng, Đẩy lùi, Câm lặng...). |
| **Interrupt Resistance (Hardiness)** | Kháng ngắt chiêu | Cứng / Chống khựng | Tăng ngưỡng sát thương cần thiết để làm tướng bị khựng, giúp ít bị ngắt động tác hơn. |
| **DoT Resistance** | Kháng ST theo thời gian | Kháng DoT | Giảm sát thương nhận vào từ các hiệu ứng rút máu theo thời gian. |
| **Healing Reduction / Anti-Heal** | Giảm hồi máu / Cấm hồi máu | Giảm hồi máu | Giảm % lượng máu hồi nhận được (hoặc chặn hoàn toàn). |

---

## 3. Hiệu ứng Khống chế (Crowd Control — CC)

| Thuật ngữ EN | Bản dịch chuẩn VI (đề xuất) | Gọi quen (VN) | Ý nghĩa & Cơ chế thực chiến |
|---|---|---|---|
| **Stun** | Choáng | Choáng / Stun | Ngắt chiêu ngay lập tức; mục tiêu không thể di chuyển, đánh thường hay tung kỹ năng. |
| **Silence** | Câm lặng | Câm lặng / Khóa phép | Ngăn dùng kỹ năng (và ngắt chiêu đang vận), vẫn có thể đánh thường. |
| **Freeze** | Đóng băng | Đóng băng | Tương tự Choáng (bất động hoàn toàn), thường gắn với nguyên tố Băng (ví dụ Icy). |
| **Petrify** | Hóa đá | Hóa đá | Bất động hoàn toàn như Choáng, một số kỹ năng kèm giảm giáp/lộ tàng hình (Medusa). |
| **Sleep** | Ngủ | Ngủ | Không thể hành động; **bị đánh thức ngay khi nhận sát thương** (thường là đòn đánh thường, tùy mô tả chiêu như Blue Doom). |
| **Charm** | Mê hoặc | Mê hoặc | Mục tiêu quay sang tấn công chính đồng minh của mình trong thời gian hiệu lực. |
| **Root / Bind** | Trói | Trói chân | Không thể di chuyển/nhảy vị trí, nhưng vẫn có thể đánh thường hoặc dùng chiêu tại chỗ. |
| **Blind** | Mù | Mù | Giảm mạnh độ chính xác / tăng tỉ lệ đánh trượt (Miss) của đòn đánh vật lý. |
| **Knockback** | Đẩy lùi | Đẩy lùi | Hất văng mục tiêu về phía sau, **ngắt chiêu** đang tung và làm xáo trộn đội hình (đẩy hàng trước về hàng giữa). |
| **Pull / Hook** | Kéo | Kéo | Kéo mục tiêu về phía mình, ngắt chiêu và phá vỡ vị trí hàng sau. |
| **Fear** | Hoảng sợ | Sợ / Chạy loạn | Mục tiêu bỏ chạy mất kiểm soát, không thể tấn công hay tung chiêu. |
| **Banish / Imprison** | Giam cầm | Ụp / Nhốt | Biến mất tạm thời khỏi chiến trường (không thể hành động và thường không bị chọn mục tiêu) trong vài giây (ví dụ Dark Raven / Destroyer). |
| **Doom / Seal** | Khóa chiêu | Khóa / Câm lặng cứng | Khóa hoàn toàn kỹ năng (kể cả nội tại kích hoạt tùy chiêu) kèm rút máu theo thời gian (Doomsday Envoy). |

---

## 4. Trạng thái Phòng thủ & Đặc biệt (Defensive & Special States)

| Thuật ngữ EN | Bản dịch chuẩn VI (đề xuất) | Gọi quen (VN) | Ý nghĩa & Cơ chế thực chiến |
|---|---|---|---|
| **Invulnerable** | Bất khả xâm phạm | Bất tử / Vô địch | Không nhận sát thương và không chịu khống chế trong thời gian hiệu lực (thường xuất hiện khi lướt/biến hình như PA, Morphling). |
| **Untargetable** | Không thể bị chọn mục tiêu | Không chọn được | Kỹ năng chỉ định mục tiêu và đòn đánh thường không thể nhắm vào (vẫn có thể né được đạn đang bay). |
| **Damage Immunity** | Miễn nhiễm sát thương | Miễn dmg | Chặn 100% sát thương (vật lý / phép / mọi loại tùy chiêu), vẫn có thể bị dính hiệu ứng khống chế nếu không có Miễn khống chế. |
| **Control / CC Immunity** | Miễn nhiễm khống chế | Kháng CC / Miễn CC | Không bị ảnh hưởng bởi các hiệu ứng khống chế (Choáng, Câm lặng, Đẩy lùi...). |
| **Magic Immunity** | Miễn nhiễm phép | Kháng phép 100% / BKB | Miễn sát thương phép và phần lớn hiệu ứng phép trong thời gian hiệu lực. |
| **Shield** | Khiên / Lá chắn | Giáp ảo / Khiên | Lớp máu ảo hấp thụ sát thương trước khi trừ vào máu thật (có loại chặn mọi sát thương, có loại chỉ chặn vật lý hoặc phép). |
| **Dispel / Cleanse** | Giải trừ / Thanh tẩy | Giải hiệu ứng | Xóa hiệu ứng bất lợi (Debuff/CC) trên đồng minh, hoặc xóa hiệu ứng có lợi (Buff) trên kẻ địch. |
| **Stealth / Invisible** | Tàng hình | Tàng hình | Ẩn thân, kẻ địch không thể chọn làm mục tiêu trực tiếp cho đến khi tấn công hoặc bị lộ diện. |
| **Reveal / True Sight** | Lộ tàng hình | Soi tàng hình | Phá trạng thái Tàng hình, cho phép toàn đội tấn công mục tiêu đang ẩn thân. |

---

## 5. Đơn vị & Kỹ năng (Units & Skills)

| Thuật ngữ EN | Bản dịch chuẩn VI (đề xuất) | Gọi quen (VN) | Ý nghĩa & Cơ chế thực chiến |
|---|---|---|---|
| **Ultimate** | Tuyệt kỹ | Ulti / Chiêu cuối | Kỹ năng chủ lực kích hoạt khi đầy 1,000 Năng lượng. |
| **Basic Attack** | Đòn đánh thường | Đánh tay / Đánh thường | Đòn đánh cơ bản không tốn năng lượng. |
| **Passive** | Nội tại | Nội tại | Kỹ năng tự kích hoạt hoặc cộng thẳng chỉ số mà không cần tung chiêu. |
| **Awakening Skill** | Kỹ năng Thức Tỉnh | Chiêu TT / Thức tỉnh | Kỹ năng mở khóa sau khi tướng Thức Tỉnh (các mốc 5 / 15 / 25). |
| **Summon** | Vật triệu hồi | Triệu hồi / Đệ | Đơn vị gọi ra hỗ trợ (Golem của Sorcerer, sói, ụ súng...). |
| **Illusion / Clone** | Phân thân | Bóng | Bản sao của tướng có % chỉ số theo bản chính (như Spectre, Manta Style). |
| **Cooldown (CD)** | Hồi chiêu | CD / Hồi chiêu | Thời gian chờ giữa hai lần kích hoạt cùng một kỹ năng. |
