import { LessonPlan, AgeGroup, ActivityType } from '../types';
import { sanitizeLessonPlanProcedure, deriveIntegratedContent, removeBoilerplatePhrases } from './integrationHelper';
import { resolveOpeningStyle, OPENING_STYLES } from './openingPedagogy';
import { resolveTeachingForm } from './teachingPedagogy';

export interface TraditionalLessonParsed {
  detectedAgeGroup?: AgeGroup;
  detectedActivityType?: ActivityType;
  lessonName?: string;
  mainTheme?: string;
  subTheme?: string;
  duration?: string;
  traditionalObjectives?: {
    knowledge?: string[];
    skills?: string[];
    attitude?: string[];
  };
  traditionalPreparation?: {
    teacher?: string[];
    children?: string[];
  };
  traditionalProcedure?: {
    stepTitle: string;
    teacherText: string[];
    childrenText: string[];
  }[];
}

/**
 * Các mẫu giáo án truyền thống tiêu biểu theo chương trình cũ (Thông tư 28/51)
 * Giúp giáo viên có thể thử nghiệm chức năng chuyển đổi ngay lập tức chỉ với 1 click.
 */
export const SAMPLE_TRADITIONAL_LESSONS = [
  {
    id: 'sample-trad-1',
    title: 'LQ Văn học: Thơ "Hoa kết trái" (3-4 tuổi)',
    category: 'Văn học - 3-4 tuổi',
    ageGroup: '3-4-tuoi' as AgeGroup,
    activityType: 'lam-quen-van-hoc' as ActivityType,
    lessonName: 'Dạy thơ: Hoa kết trái (Tác giả: Thu Hà)',
    mainTheme: 'Thế giới thực vật',
    subTheme: 'Các loại hoa quả mùa xuân',
    rawText: `GIÁO ÁN PHÁT TRIỂN NGÔN NGỮ
Lĩnh vực: Phát triển ngôn ngữ
Đề tài: Dạy thơ "Hoa kết trái" (Tác giả: Thu Hà)
Chủ đề: Thế giới thực vật
Đối tượng: Mẫu giáo bé (3 - 4 tuổi)
Thời gian: 20 - 25 phút
Người soạn: Giáo viên mầm non

I. MỤC ĐÍCH - YÊU CẦU:
1. Kiến thức:
- Trẻ nhớ tên bài thơ "Hoa kết trái", tên tác giả Thu Hà.
- Trẻ hiểu nội dung bài thơ: Nói về vẻ đẹp và màu sắc rực rỡ của các loài hoa (hoa cà, hoa mướp, hoa lựu, hoa vừng, hoa đỗ), hoa kết thành quả ngọt có ích cho con người.

2. Kỹ năng:
- Rèn kỹ năng đọc thơ rõ ràng, diễn cảm, phát âm chính xác các từ khó: "đốm lửa", "rung rinh", "kết trái".
- Rèn kỹ năng trả lời câu hỏi của cô to, rõ ràng, trọn câu.

3. Thái độ:
- Trẻ hứng thú tham gia đọc thơ cùng cô và các bạn.
- Giáo dục trẻ biết yêu quý, chăm sóc và bảo vệ cây xanh, không hái hoa bẻ cành nơi công cộng.

II. CHUẨN BỊ:
1. Chuẩn bị của cô:
- Giáo án điện tử trình chiếu tranh minh họa bài thơ "Hoa kết trái".
- Nhạc bài hát "Màu hoa", xắc xô, que chỉ.
- Mô hình vườn hoa có các loài hoa được nhắc trong bài thơ.

2. Chuẩn bị của trẻ:
- Trang phục gọn gàng, tâm thế thoải mái.
- Ghế ngồi chữ U.

III. TIẾN HÀNH HOẠT ĐỘNG:
1. Hoạt động 1: Gây hứng thú
- Cô tập trung trẻ, cho cả lớp hát và vận động bài "Màu hoa".
- Cô hỏi: Các con vừa hát bài hát gì? Trong bài hát có những màu hoa nào? Hoa để làm gì?
- Cô dẫn dắt: Đúng rồi, hoa không chỉ làm đẹp cho cuộc sống mà hoa còn kết thành những trái ngọt cho chúng ta ăn nữa đấy. Có một bài thơ rất hay nói về các loài hoa, đó là bài thơ "Hoa kết trái" của nhà thơ Thu Hà. Hôm nay cô sẽ dạy các con nhé!

2. Hoạt động 2: Nội dung chính
a) Cô đọc thơ mẫu:
- Cô đọc thơ lần 1: Đọc diễn cảm kết hợp cử chỉ điệu bộ.
  + Cho trẻ biết tên bài thơ, tác giả.
- Cô đọc thơ lần 2: Kết hợp trình chiếu tranh hình ảnh minh họa trên máy tính.

b) Đàm thoại, trích dẫn, giảng giải từ khó:
- Cô vừa đọc cho các con nghe bài thơ gì? Do ai sáng tác?
- Trong bài thơ có nhắc đến những loài hoa nào?
- Hoa cà có màu gì? (Màu tím tim tím).
- Hoa mướp màu gì? (Vàng rung rinh).
- Hoa lựu đỏ như thế nào? (Đỏ như đốm lửa).
  + Giảng giải từ "đốm lửa": đỏ rực rỡ và lấp lánh như ngọn lửa nhỏ.
- Hoa vừng, hoa đỗ thế nào?
- Bạn nhỏ trong bài thơ dặn mọi người điều gì?
  + Trích dẫn: "Này các bạn nhỏ / Đừng hái hoa tươi / Hoa yêu mọi người / Nên hoa kết trái".
- Giáo dục trẻ: Các con phải biết bảo vệ hoa, tưới nước bắt sâu, không được ngắt lá bẻ cành.

c) Dạy trẻ đọc thơ:
- Cả lớp đọc thơ cùng cô 2 - 3 lần.
- Đọc thơ theo tổ (Tổ Hoa Hồng, Tổ Hoa Cúc, Tổ Hoa Sen).
- Đọc thơ theo nhóm bạn trai, nhóm bạn gái.
- Mời cá nhân trẻ đọc thơ (cô chú ý sửa sai phát âm cho trẻ).
- Cả lớp đọc thơ nối tiếp theo hiệu lệnh tay cô.

3. Hoạt động 3: Kết thúc
- Cô nhận xét, tuyên dương cả lớp đọc thơ ngoan và hay.
- Cho cả lớp làm động tác chim bay nhẹ nhàng ra sân ngắm hoa.`
  },
  {
    id: 'sample-trad-2',
    title: 'Khám phá KH: Quả cam - Quả táo (4-5 tuổi)',
    category: 'Khám phá - 4-5 tuổi',
    ageGroup: '4-5-tuoi' as AgeGroup,
    activityType: 'kham-pha-xa-hoi' as ActivityType,
    lessonName: 'Khám phá và so sánh: Quả cam và Quả táo',
    mainTheme: 'Thế giới thực vật',
    subTheme: 'Quả ngon mùa hè',
    rawText: `GIÁO ÁN PHÁT TRIỂN NHẬN THỨC
Lĩnh vực: Phát triển nhận thức
Hoạt động: Khám phá khoa học
Đề tài: Tìm hiểu, so sánh Quả cam và Quả táo
Chủ đề: Thế giới thực vật
Lứa tuổi: Mẫu giáo nhỡ (4 - 5 tuổi)
Thời gian: 25 - 30 phút

I. MỤC ĐÍCH YÊU CẦU:
1. Kiến thức:
- Trẻ nhận biết và gọi đúng tên quả cam, quả táo.
- Trẻ nêu được đặc điểm đặc trưng của từng loại quả: hình dạng tròn, màu sắc (vỏ cam màu xanh/vàng sần sùi; vỏ táo màu đỏ/xanh nhẵn bóng), cấu tạo bên trong (cam có nhiều múi, tép, hạt; táo có thịt quả giòn xốp, hạt ở giữa), mùi vị (cam chua ngọt nhiều nước; táo ngọt thơm giòn).
- Trẻ biết so sánh điểm giống và khác nhau giữa quả cam và quả táo.

2. Kỹ năng:
- Rèn kỹ năng quan sát, sờ nắn, ngửi, nếm phân biệt các loại quả bằng các giác quan.
- Rèn kỹ năng so sánh, phân loại và diễn đạt câu trả lời hoàn chỉnh: "Quả cam có vỏ sần sùi còn quả táo có vỏ nhẵn".

3. Thái độ:
- Trẻ tích cực, hào hứng tham gia các hoạt động khám phá.
- Giáo dục trẻ rửa sạch quả trước khi ăn, gọt vỏ bỏ hạt, ăn nhiều hoa quả để bổ sung vitamin giúp cơ thể khỏe mạnh da dẻ hồng hào.

II. CHUẨN BỊ:
1. Đồ dùng của cô:
- Quả cam thật, quả táo thật (quả nguyên vẹn và quả đã bổ đôi).
- Dao gọt hoa quả, đĩa, khăn lau tay, tăm xiên hoa quả.
- Giáo án trình chiếu Powerpoint về các loại cây cam, cây táo.
- 2 bảng gắn hình và rổ đựng các hình ảnh quả cam, quả táo cho trò chơi.

2. Đồ dùng của trẻ:
- Mỗi nhóm 1 đĩa có miếng cam và miếng táo để nếm thử.
- Đồ dùng khăn lau tay cho các nhóm.

III. TIẾN TRÌNH HOẠT ĐỘNG:
1. Hoạt động 1: Ổn định tổ chức, gây hứng thú
- Cô cùng trẻ chơi trò chơi "Gieo hạt - nảy mầm - ra hoa - kết quả".
- Cô đưa ra chiếc hộp bí mật và cho trẻ đoán xem bên trong có gì.
- Cô gọi 1 trẻ lên sờ và đoán tên quả trong hộp bí mật.

2. Hoạt động 2: Khám phá trải nghiệm
* Khám phá Quả cam:
- Cô lấy quả cam ra cho cả lớp quan sát.
- Cô hỏi: Đây là quả gì? Vỏ quả cam màu gì? Khi sờ vào vỏ các con thấy thế nào?
- Cô bổ quả cam cho trẻ quan sát bên trong: Có gì đây các con? Có múi, có tép cam, có hạt.
- Cho trẻ nếm thử vị nước cam: Nước cam có vị gì?

* Khám phá Quả táo:
- Cô đưa quả táo ra cho trẻ quan sát.
- Vỏ quả táo màu gì? Sờ vào vỏ quả táo thấy thế nào? (Nhẵn, bóng).
- Cô bổ quả táo: Bên trong quả táo có gì?
- Cho trẻ nếm miếng táo: Táo có vị gì? Ăn giòn hay mềm?

* So sánh Quả cam và Quả táo:
- Giống nhau: Đều là các loại quả ăn được, cung cấp nhiều vitamin bổ dưỡng cho cơ thể.
- Khác nhau:
  + Quả cam: Vỏ sần sùi, bên trong có nhiều múi và tép, nhiều nước, vị chua ngọt.
  + Quả táo: Vỏ nhẵn bóng, thịt quả đặc giòn, hạt nhỏ ở giữa cuống.

* Trò chơi củng cố: "Thi ai nhanh"
- Cách chơi: Chia lớp làm 2 đội. Khi có hiệu lệnh, từng bạn chạy lên chọn đúng quả theo yêu cầu của cô gắn lên bảng của đội mình. Đội nào chọn nhanh và đúng nhiều hơn sẽ chiến thắng.

3. Hoạt động 3: Kết thúc
- Cô nhận xét tuyên dương các đội chơi.
- Nhắc nhở trẻ ăn quả phải bỏ vỏ và hạt vào thùng rác đúng nơi quy định.`
  },
  {
    id: 'sample-trad-3',
    title: 'LQ Toán: Đếm đến 5, nhận biết chữ số 5 (5-6 tuổi)',
    category: 'Toán - 5-6 tuổi',
    ageGroup: '5-6-tuoi' as AgeGroup,
    activityType: 'lam-quen-toan' as ActivityType,
    lessonName: 'Đếm đến 5, tạo nhóm có 5 đối tượng, nhận biết chữ số 5',
    mainTheme: 'Thế giới động vật',
    subTheme: 'Những con vật nuôi đáng yêu',
    rawText: `GIÁO ÁN PHÁT TRIỂN NHẬN THỨC
Lĩnh vực: Phát triển nhận thức
Hoạt động: Làm quen với toán
Đề tài: Đếm đến 5, nhận biết nhóm có 5 đối tượng, nhận biết số 5
Chủ đề: Thế giới động vật
Lứa tuổi: Mẫu giáo lớn (5 - 6 tuổi)
Thời gian: 30 - 35 phút

I. MỤC ĐÍCH YÊU CẦU:
1. Kiến thức:
- Trẻ biết đếm đến 5 từ trái sang phải.
- Trẻ nhận biết các nhóm đồ vật có số lượng 5.
- Trẻ nhận biết chữ số 5 và hiểu ý nghĩa của chữ số 5 (dùng để chỉ các nhóm có số lượng là 5).

2. Kỹ năng:
- Rèn kỹ năng đếm thành thạo từ 1 đến 5 không nhảy cóc, đếm từ trái sang phải.
- Kỹ năng xếp tương ứng 1-1 chính xác.
- Kỹ năng so sánh số lượng giữa 2 nhóm đối tượng và thêm bớt tạo sự bằng nhau có số lượng 5.

3. Thái độ:
- Trẻ nghiêm túc, chú ý lắng nghe cô hướng dẫn và hăng hái phát biểu.
- Có ý thức giữ gìn đồ dùng học tập sạch sẽ, ngăn nắp.

II. CHUẨN BỊ:
1. Đồ dùng của cô:
- 5 chú mèo, 5 củ cà rốt (hoặc 5 chú cá) kích thước lớn trên bảng gắn nam châm.
- Thẻ chữ số từ 1 đến 5 (kích thước lớn).
- Nhạc nhẹ cho phần luyện tập.

2. Đồ dùng của trẻ:
- Mỗi trẻ 1 rổ đựng 5 con mèo, 5 con cá, thẻ số từ 1 đến 5.
- Bảng con học toán.

III. TIẾN TRÌNH TIẾT DẠY:
1. Phần 1: Ôn số lượng trong phạm vi 4
- Cô cho trẻ tìm xung quanh lớp các nhóm con vật có số lượng 3, 4 và gắn thẻ số tương ứng.
- Trẻ tìm và đếm to: 4 chú thỏ, 3 chú gà con.

2. Phần 2: Dạy đếm đến 5, tạo nhóm có 5 đối tượng, nhận biết số 5
- Cô xếp tất cả 5 con mèo ra bảng theo hàng ngang từ trái sang phải.
- Cô xếp 4 con cá tương ứng 1-1 dưới mỗi con mèo.
- Cô hỏi: Có nhận xét gì về số lượng mèo và số lượng cá? Nhóm nào nhiều hơn, nhiều hơn là mấy? Nhóm nào ít hơn, ít hơn là mấy?
- Muốn số cá bằng số mèo ta phải làm thế nào? (Thêm 1 con cá).
- Cô thêm 1 con cá: 4 con cá thêm 1 con cá là mấy con cá? (Là 5 con cá).
- Cho cả lớp đếm lại số cá: 1, 2, 3, 4, 5 con cá.
- Đếm số mèo: 1, 2, 3, 4, 5 con mèo.
- Số mèo và số cá bây giờ như thế nào với nhau? Cùng bằng nhau và bằng mấy?
- Để chỉ nhóm có số lượng là 5 con mèo và 5 con cá ta dùng thẻ số mấy? (Thẻ số 5).
- Cho trẻ làm quen chữ số 5, phân tích nét chữ số 5: Gồm nét ngang, nét thẳng ngắn và nét cong hở trái.
- Cho trẻ lấy rổ đồ dùng và thực hành xếp, đếm, đặt thẻ số tương tự cô.

3. Phần 3: Luyện tập củng cố
- Trò chơi 1: "Ai tinh mắt" - Tìm xung quanh lớp nhóm có 5 đồ vật.
- Trò chơi 2: "Kết bạn" - Trẻ vừa đi vừa hát, khi nghe hiệu lệnh "Kết bạn có 5 người" trẻ nhanh chóng tìm đủ 5 bạn tạo thành vòng tròn.

4. Phần 4: Kết thúc
- Cô nhận xét tiết học, tuyên dương trẻ học ngoan và đếm giỏi.`
  },
  {
    id: 'sample-trad-4',
    title: 'NBTN: Con gà trống (24-36 tháng)',
    category: 'Nhà trẻ - 24-36 tháng',
    ageGroup: '24-36-thang' as AgeGroup,
    activityType: 'hoat-dong-voi-do-vat' as ActivityType,
    lessonName: 'Nhận biết tập nói: Con gà trống',
    mainTheme: 'Những con vật đáng yêu',
    subTheme: 'Gia cầm nuôi trong nhà',
    rawText: `GIÁO ÁN NHẬN BIẾT TẬP NÓI
Lĩnh vực: Phát triển nhận thức & ngôn ngữ
Đề tài: Nhận biết tập nói "Con gà trống"
Đối tượng: Trẻ 24 - 36 tháng
Thời gian: 12 - 15 phút

I. MỤC ĐÍCH YÊU CẦU:
1. Kiến thức:
- Trẻ nhận biết con gà trống và gọi tên: "Con gà trống".
- Trẻ chỉ và nói được các bộ phận nổi bật: Mào đỏ, mỏ nhọn, cánh gà, đuôi cong, chân gà.
- Trẻ biết tiếng gà gáy "Ò ó o o".

2. Kỹ năng:
- Rèn kỹ năng phát âm rõ từ: "Gà trống", "Mào đỏ", "Ò ó o".
- Phát triển vốn từ và khả năng bắt chước âm thanh con vật.

3. Thái độ:
- Trẻ ngoan, vui vẻ tham gia cùng cô.
- Yêu quý con vật nuôi trong gia đình.

II. CHUẨN BỊ:
- Con gà trống mô hình đẹp, to, màu sắc bắt mắt.
- File âm thanh tiếng gà trống gáy.
- Tranh vẽ gà trống cho trẻ chỉ.

III. CÁCH TIẾN HÀNH:
1. Gây hứng thú:
- Cô mở tiếng gà gáy "Ò ó o o" cho trẻ nghe.
- Đố các bé tiếng con gì gáy đấy?
- Cho trẻ bắt chước tiếng gà gáy: Ò ó o o!

2. Dạy trẻ nhận biết tập nói:
- Cô đưa con gà trống ra: Đây là con gì các con? (Con gà trống).
- Cho cả lớp nói: "Con gà trống" (2-3 lần).
- Cho từng cá nhân trẻ nói: "Con gà trống".
- Cô chỉ vào mào gà: Cái gì màu đỏ đây? (Mào gà). Cho trẻ nhắc lại: "Mào đỏ".
- Cô chỉ vào mỏ gà: Mỏ gà đâu? Mỏ gà để làm gì? (Để mổ thóc).
- Cô chỉ vào cánh và đuôi gà cho trẻ tập nói: "Cánh gà", "Đuôi gà".
- Gà trống gáy thế nào các con? Cho trẻ làm điệu bộ vỗ cánh và gáy: Ò ó o o!

3. Trò chơi củng cố: "Gà đi kiếm mồi"
- Cô làm gà mẹ, trẻ làm gà con vỗ cánh đi kiếm mồi "mổ thóc tí tách".
- Kết thúc: Khen ngợi và động viên các bé ngoan.`
  }
];

/**
 * Phân tích nội dung văn bản giáo án truyền thống thô
 * Trích xuất đầy đủ, không làm biến đổi bất kỳ nội dung nào từ giáo án cũ
 */
export function parseTraditionalLesson(rawText: string, defaults?: Partial<LessonPlan>): TraditionalLessonParsed & {
  procedureRawLines?: string[];
  rawKnowledge?: string[];
  rawSkills?: string[];
  rawAttitude?: string[];
  rawTeacherPrep?: string[];
  rawChildrenPrep?: string[];
} {
  const result: TraditionalLessonParsed & {
    procedureRawLines?: string[];
    rawKnowledge?: string[];
    rawSkills?: string[];
    rawAttitude?: string[];
    rawTeacherPrep?: string[];
    rawChildrenPrep?: string[];
  } = {
    traditionalObjectives: { knowledge: [], skills: [], attitude: [] },
    traditionalPreparation: { teacher: [], children: [] },
    procedureRawLines: [],
    rawKnowledge: [],
    rawSkills: [],
    rawAttitude: [],
    rawTeacherPrep: [],
    rawChildrenPrep: []
  };

  if (!rawText || typeof rawText !== 'string') return result;

  const text = rawText.trim();
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  // 1. Nhận diện độ tuổi
  if (/3\s*[-–]\s*12\s*tháng/i.test(text)) {
    result.detectedAgeGroup = '3-12-thang';
  } else if (/12\s*[-–]\s*18\s*tháng/i.test(text)) {
    result.detectedAgeGroup = '12-18-thang';
  } else if (/18\s*[-–]\s*24\s*tháng/i.test(text)) {
    result.detectedAgeGroup = '18-24-thang';
  } else if (/24\s*[-–]\s*36\s*tháng/i.test(text) || /nhà trẻ/i.test(text)) {
    result.detectedAgeGroup = '24-36-thang';
  } else if (/3\s*[-–]\s*4\s*tuổi/i.test(text) || /mẫu giáo bé/i.test(text)) {
    result.detectedAgeGroup = '3-4-tuoi';
  } else if (/4\s*[-–]\s*5\s*tuổi/i.test(text) || /mẫu giáo nhỡ/i.test(text)) {
    result.detectedAgeGroup = '4-5-tuoi';
  } else if (/5\s*[-–]\s*6\s*tuổi/i.test(text) || /mẫu giáo lớn/i.test(text)) {
    result.detectedAgeGroup = '5-6-tuoi';
  } else if (/ghép|lớp ghép/i.test(text)) {
    result.detectedAgeGroup = 'lop-ghep';
  }

  // 2. Nhận diện đề tài / tên bài
  for (const line of lines) {
    const matchLesson = line.match(/(?:đề tài|tên bài|bài dạy|tên hoạt động|hoạt động)\s*[:：]\s*(.+)$/i);
    if (matchLesson && matchLesson[1]) {
      result.lessonName = matchLesson[1].replace(/["'“”]/g, '').trim();
      break;
    }
  }

  // 3. Nhận diện chủ đề
  for (const line of lines) {
    const matchTheme = line.match(/(?:chủ đề|chủ điểm)\s*[:：]\s*(.+)$/i);
    if (matchTheme && matchTheme[1]) {
      result.mainTheme = matchTheme[1].replace(/["'“”]/g, '').trim();
      break;
    }
  }

  // 4. Nhận diện thời gian
  for (const line of lines) {
    const matchDur = line.match(/(?:thời gian|thời lượng)\s*[:：]\s*(.+)$/i);
    if (matchDur && matchDur[1]) {
      result.duration = matchDur[1].trim();
      break;
    }
  }

  // 5. Nhận diện lĩnh vực / hoạt động
  const lower = text.toLowerCase();
  if (lower.includes('trò chơi') || lower.includes('dạy trò chơi') || lower.includes('tcvđ') || lower.includes('tcdg') || lower.includes('trò chơi mới') || lower.includes('trò chơi vận động') || lower.includes('trò chơi dân gian')) {
    result.detectedActivityType = 'tro-choi-moi';
  } else if (lower.includes('bật') || lower.includes('chạy') || lower.includes('ném') || lower.includes('bò') || lower.includes('thể dục') || lower.includes('vận động cơ bản') || lower.includes('btptc')) {
    result.detectedActivityType = 'pt-the-chat';
  } else if (lower.includes('toán') || lower.includes('đếm') || lower.includes('chữ số') || lower.includes('hình tròn') || lower.includes('to nhỏ')) {
    result.detectedActivityType = 'lam-quen-toan';
  } else if (lower.includes('thơ') || lower.includes('truyện') || lower.includes('kể chuyện') || lower.includes('văn học')) {
    result.detectedActivityType = 'lam-quen-van-hoc';
  } else if (lower.includes('chữ cái') || lower.includes('tập tô') || lower.includes('làm quen chữ')) {
    result.detectedActivityType = 'lq-chu-cai';
  } else if (
    lower.includes('hát') ||
    lower.includes('âm nhạc') ||
    lower.includes('nghe hát') ||
    lower.includes('vận động') ||
    lower.includes('múa') ||
    lower.includes('vỗ tay') ||
    lower.includes('gõ đệm') ||
    lower.includes('tiết tấu') ||
    lower.includes('phách') ||
    lower.includes('nhịp')
  ) {
    result.detectedActivityType = 'am-nhac';
  } else if (lower.includes('vẽ') || lower.includes('xé dán') || lower.includes('nặn') || lower.includes('tạo hình')) {
    result.detectedActivityType = 'tao-hinh';
  } else if (lower.includes('khám phá') || lower.includes('tìm hiểu') || lower.includes('quan sát') || lower.includes('nhận biết tập nói')) {
    result.detectedActivityType = 'kham-pha-xa-hoi';
  }

  // 6. PHÂN TÁCH CÁC PHẦN CHÍNH TRONG VĂN BẢN (I. Mục tiêu, II. Chuẩn bị, III. Tiến trình)
  let section = 'header';
  let subSection = '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Check main section boundaries (Hỗ trợ cả La Mã I, II, III; chữ cái A, B, C; số 1, 2, 3 và không đánh số)
    if (/^(?:[I1]\.|A\.)?\s*(?:MỤC\s*ĐÍCH\s*[-–]?\s*YÊU\s*CẦU|MỤC\s*ĐÍCH|MỤC\s*TIÊU)/i.test(trimmed)) {
      section = 'objectives';
      subSection = '';
      continue;
    } else if (/^(?:[I1]{2}\.|B\.)?\s*CHUẨN\s*BỊ/i.test(trimmed)) {
      section = 'preparation';
      subSection = '';
      continue;
    } else if (/^(?:[I1]{3}\.|C\.)?\s*(?:TIẾN\s*HÀNH(?:\s*HOẠT\s*ĐỘNG)?|TIẾN\s*TRÌNH(?:\s*HOẠT\s*ĐỘNG|\s*TIẾT\s*DẠY)?|CÁCH\s*TIẾN\s*HÀNH|TỔ\s*CHỨC\s*HOẠT\s*ĐỘNG|HƯỚNG\s*DẪN\s*THỰC\s*HIỆN)/i.test(trimmed)) {
      section = 'procedure';
      subSection = '';
      continue;
    } else if (/^(?:[I1]V\.|D\.)?\s*(?:ĐÁNH\s*GIÁ|KẾT\s*THÚC|LƯU\s*Ý)/i.test(trimmed)) {
      section = 'evaluation';
      continue;
    } else if (section !== 'procedure' && /^(?:1\.|hoạt\s*động\s*1|hđ\s*1|phần\s*1|bước\s*1|1\.\s*gây|1\.\s*ổn|khởi\s*động)/i.test(trimmed)) {
      // Tự động nhận diện đã vào phần tiến trình
      section = 'procedure';
    }

    if (section === 'objectives') {
      if (/^[1-3a-c]\.\s*Kiến\s*thức/i.test(trimmed) || /Kiến\s*thức\s*[:：]/i.test(trimmed)) {
        subSection = 'knowledge';
        continue;
      } else if (/^[1-3a-c]\.\s*Kỹ\s*năng/i.test(trimmed) || /Kỹ\s*năng\s*[:：]/i.test(trimmed)) {
        subSection = 'skills';
        continue;
      } else if (/^[1-3a-c]\.\s*Thái\s*độ/i.test(trimmed) || /Thái\s*độ\s*[:：]/i.test(trimmed)) {
        subSection = 'attitude';
        continue;
      }

      // Bỏ qua nếu dòng là tiêu đề đề mục cũ
      if (isOldHeadingLine(trimmed)) continue;

      const cleanItem = trimmed.replace(/^[-+*•]\s*/, '').trim();
      if (cleanItem) {
        if (subSection === 'knowledge') {
          result.rawKnowledge!.push(cleanItem);
          result.traditionalObjectives!.knowledge!.push(cleanItem);
        } else if (subSection === 'skills') {
          result.rawSkills!.push(cleanItem);
          result.traditionalObjectives!.skills!.push(cleanItem);
        } else if (subSection === 'attitude') {
          result.rawAttitude!.push(cleanItem);
          result.traditionalObjectives!.attitude!.push(cleanItem);
        }
      }
    } else if (section === 'preparation') {
      if (/^[1-2a-c]\.\s*(?:Chuẩn\s*bị\s*của\s*cô|Đồ\s*dùng\s*của\s*cô|Cô:?)/i.test(trimmed) || /(?:Chuẩn\s*bị\s*của\s*cô|Đồ\s*dùng\s*của\s*cô)/i.test(trimmed)) {
        subSection = 'teacherPrep';
        continue;
      } else if (/^[1-2a-c]\.\s*(?:Chuẩn\s*bị\s*của\s*trẻ|Đồ\s*dùng\s*của\s*trẻ|Trẻ:?)/i.test(trimmed) || /(?:Chuẩn\s*bị\s*của\s*trẻ|Đồ\s*dùng\s*của\s*trẻ)/i.test(trimmed)) {
        subSection = 'childrenPrep';
        continue;
      }

      // Bỏ qua nếu dòng là tiêu đề đề mục cũ
      if (isOldHeadingLine(trimmed)) continue;

      const cleanItem = trimmed.replace(/^[-+*•]\s*/, '').trim();
      if (cleanItem) {
        if (subSection === 'teacherPrep' || (!subSection && !/trẻ/i.test(trimmed))) {
          result.rawTeacherPrep!.push(cleanItem);
          result.traditionalPreparation!.teacher!.push(cleanItem);
        } else if (subSection === 'childrenPrep' || (!subSection && /trẻ/i.test(trimmed))) {
          result.rawChildrenPrep!.push(cleanItem);
          result.traditionalPreparation!.children!.push(cleanItem);
        }
      }
    } else if (section === 'procedure') {
      // Bỏ qua các dòng tiêu đề bảng cũ (Hoạt động của cô | Hoạt động của trẻ, v.v.)
      if (/^(?:hoạt\s*động\s*của\s*cô|dự\s*kiến\s*hoạt\s*động\s*của\s*cô|hoạt\s*động\s*của\s*trẻ|dự\s*kiến\s*hoạt\s*động\s*của\s*trẻ|nội\s*dung(?:\s*hoạt\s*động)?|tiến\s*trình|thời\s*gian|lưu\s*ý)(?:\s*[|/]\s*(?:hoạt\s*động\s*của\s*trẻ|dự\s*kiến.*?|nội\s*dung.*?))?$/i.test(trimmed)) {
        continue;
      }
      result.procedureRawLines!.push(trimmed);
    }
  }

  return result;
}

/**
 * Nhận diện chính xác các dòng đề mục cũ của giáo án truyền thống
 * Đảm bảo: BỎ HẲN ĐỀ MỤC CŨ ĐI, không để sót hay lọt vào nội dung bài dạy của cô và trẻ.
 */
export function isOldHeadingLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;

  // 1. Tiêu đề các cột bảng trong Word:
  if (/^(?:hoạt\s*động\s*của\s*cô|dự\s*kiến\s*hoạt\s*động\s*của\s*cô|hoạt\s*động\s*của\s*trẻ|dự\s*kiến\s*hoạt\s*động\s*của\s*trẻ|nội\s*dung(?:\s*hoạt\s*động)?|tiến\s*trình(?:\s*hoạt\s*động|\s*tiết\s*dạy)?|thời\s*gian|lưu\s*ý|yêu\s*cầu)(?:\s*[|/]\s*(?:hoạt\s*động\s*của\s*trẻ|dự\s*kiến.*?|nội\s*dung.*?))?$/i.test(trimmed)) {
    return true;
  }

  // 2. Đề mục lớn số La Mã / Chữ cái: "I. Mục đích yêu cầu", "II. Chuẩn bị", "III. Cách tiến hành", "IV. Đánh giá"
  if (/^[I|V|X|A-D1-4]\.\s*(?:mục\s*đích|mục\s*tiêu|chuẩn\s*bị|tiến\s*hành|tiến\s*trình|cách\s*tiến\s*hành|tổ\s*chức\s*hoạt\s*động|đánh\s*giá|nội\s*dung\s*hoạt\s*động):?$/i.test(trimmed)) {
    return true;
  }

  // 3. Đề mục con của mục tiêu: "1. Kiến thức:", "2. Kỹ năng:", "3. Thái độ:"
  if (/^[1-3a-c]\.\s*(?:kiến\s*thức|kỹ\s*năng|thái\s*độ):?$/i.test(trimmed)) {
    return true;
  }

  // 4. Đề mục con của chuẩn bị: "1. Chuẩn bị của cô:", "2. Chuẩn bị của trẻ:", "1. Đồ dùng của cô:"
  if (/^[1-2a-c]\.\s*(?:chuẩn\s*bị\s*của\s*cô|chuẩn\s*bị\s*của\s*trẻ|đồ\s*dùng\s*của\s*cô|đồ\s*dùng\s*của\s*trẻ|cô|trẻ):?$/i.test(trimmed)) {
    return true;
  }

  // 5. Đề mục bước tiến trình cũ dạng số:
  // "1. Ổn định tổ chức:", "1. Gây hứng thú:", "1. Ổn định tổ chức và gây hứng thú:", "1. Khởi động:"
  // "2. Nội dung chính:", "2. Bài mới:", "2. Trọng động:", "3. Kết thúc:", "3. Hồi tĩnh:"
  if (/^[1-5]\.\s*(?:ổn\s*định(?:\s*tổ\s*chức)?|gây\s*hứng\s*thú|khởi\s*động|nội\s*dung(?:\s*chính|\s*trọng\s*tâm)?|bài\s*mới|trọng\s*động|kết\s*thúc|hồi\s*tĩnh|nhận\s*xét)(?:\s*vào\s*bài|\s*tiết\s*học|\s*và\s*gây\s*hứng\s*thú)?:?$/i.test(trimmed)) {
    return true;
  }

  // "Hoạt động 1: Ổn định tổ chức...", "HĐ 1: Gây hứng thú...", "Phần 1: Khởi động...", "Hoạt động 2: Nội dung chính...", "Hoạt động 3: Kết thúc..."
  if (/^(?:hoạt\s*động|hđ|phần|bước)\s*[1-5IViv]\s*[:：.\-]?\s*(?:ổn\s*định|gây\s*hứng\s*thú|khởi\s*động|nội\s*dung|trọng\s*tâm|bài\s*mới|trọng\s*động|luyện\s*tập|trò\s*chơi|kết\s*thúc|hồi\s*tĩnh|nhận\s*xét|đánh\s*giá).*$/i.test(trimmed)) {
    return true;
  }

  // 6. Đề mục nhánh chữ cái hoặc dấu hoa thị:
  // "a) Cô đọc thơ mẫu:", "a. Quan sát mẫu:", "a) Khám phá quả cam:", "a) Nhận biết tập nói:"
  // "b) Đàm thoại, trích dẫn, giảng giải từ khó:", "b. Đàm thoại:", "b) So sánh..."
  // "c) Dạy trẻ đọc thơ:", "c. Trẻ thực hành:", "c) Trò chơi củng cố:", "c. Luyện tập:"
  // "d) Trò chơi:", "d. Củng cố:"
  if (/^[a-d*•]\)\s*(?:cô\s*đọc|cô\s*kể|cô\s*làm\s*mẫu|quan\s*sát|khám\s*phá|tìm\s*hiểu|đàm\s*thoại|trích\s*dẫn|giảng\s*giải|dạy\s*trẻ|trẻ\s*thực\s*hành|thực\s*hành|luyện\s*tập|trò\s*chơi|củng\s*cố|so\s*sánh|nhận\s*biết|btptc|vđcb|tcvđ).*?:?$/i.test(trimmed)) {
    return true;
  }
  if (/^[a-d]\.\s*(?:cô\s*đọc|cô\s*kể|cô\s*làm\s*mẫu|quan\s*sát|khám\s*phá|tìm\s*hiểu|đàm\s*thoại|trích\s*dẫn|giảng\s*giải|dạy\s*trẻ|trẻ\s*thực\s*hành|thực\s*hành|luyện\s*tập|trò\s*chơi|củng\s*cố|so\s*sánh|nhận\s*biết|btptc|vđcb|tcvđ).*?:?$/i.test(trimmed)) {
    return true;
  }

  // 7. Đề mục phân đoạn thể dục: "* Khởi động:", "* Trọng động:", "* Hồi tĩnh:", "* BTPTC:", "* VĐCB:", "* TCVĐ:"
  if (/^[*•-]\s*(?:khởi\s*động|trọng\s*động|hồi\s*tĩnh|btptc|bài\s*tập\s*phát\s*triển\s*chung|vđcb|vận\s*động\s*cơ\s*bản|tcvđ|trò\s*chơi\s*vận\s*động)\s*:?$/i.test(trimmed)) {
    return true;
  }

  return false;
}

/**
 * Tách và loại bỏ hoàn toàn tiền tố đề mục cũ, chỉ giữ lại nội dung bài học thực sự (nếu có trên cùng dòng).
 */
export function stripOldHeadingPrefix(line: string, isPhysical: boolean = false): {
  isHeading: boolean;
  targetStep?: 1 | 2 | 3 | 4 | 5;
  remainingContent: string;
} {
  const trimmed = line.trim();
  if (!trimmed) return { isHeading: false, remainingContent: '' };

  // 1. Kiểm tra nếu toàn bộ dòng là đề mục cũ
  if (isOldHeadingLine(trimmed)) {
    let targetStep: 1 | 2 | 3 | 4 | 5 = 1;
    const lower = trimmed.toLowerCase();

    if (isPhysical) {
      if (/khởi\s*động/i.test(lower)) targetStep = 1;
      else if (/btptc|trọng\s*động|vđcb|vận\s*động\s*cơ\s*bản/i.test(lower)) targetStep = 2;
      else if (/trẻ\s*thực\s*hiện|thực\s*hành\s*vận\s*động/i.test(lower)) targetStep = 3;
      else if (/tcvđ|trò\s*chơi/i.test(lower)) targetStep = 4;
      else if (/hồi\s*tĩnh|kết\s*thúc|nhận\s*xét/i.test(lower)) targetStep = 5;
    } else {
      if (/ổn\s*định|gây\s*hứng\s*thú|khởi\s*động|hoạt\s*động\s*1|hđ\s*1|phần\s*1|bước\s*1/i.test(lower)) targetStep = 1;
      else if (/kết\s*thúc|hồi\s*tĩnh|nhận\s*xét|tuyên\s*dương|hoạt\s*động\s*3(?=.*kết)|phần\s*3(?=.*kết)|hoạt\s*động\s*4|bước\s*5/i.test(lower)) targetStep = 5;
      else if (/nội\s*dung|bài\s*mới|hoạt\s*động\s*2|phần\s*2|trọng\s*tâm/i.test(lower)) targetStep = 2;
      else if (/^[a-d*•][\.\)]\s*(?:cô\s*đọc|cô\s*kể|cô\s*làm\s*mẫu|quan\s*sát|khám\s*phá|tìm\s*hiểu|nhận\s*biết)/i.test(lower)) targetStep = 2;
      else if (/^[a-d*•][\.\)]\s*(?:đàm\s*thoại|trích\s*dẫn|giảng\s*giải|so\s*sánh|thảo\s*luận)/i.test(lower)) targetStep = 3;
      else if (/^[a-d*•][\.\)]\s*(?:dạy\s*trẻ|trẻ\s*thực\s*hành|thực\s*hành|luyện\s*tập|trò\s*chơi|củng\s*cố)/i.test(lower)) targetStep = 4;
    }

    // Nếu đề mục có kèm nội dung sau dấu hai chấm (ví dụ: "1. Gây hứng thú: Cô cho trẻ hát bài Màu hoa")
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx !== -1 && colonIdx < trimmed.length - 1) {
      const prefix = trimmed.slice(0, colonIdx);
      const rest = trimmed.slice(colonIdx + 1).trim();
      if (/^(?:[1-5]\.|(?:hoạt\s*động|hđ|phần|bước)\s*[1-5IViv]|[a-d*•][\.\)])/i.test(prefix) && rest.length > 5) {
        return { isHeading: true, targetStep, remainingContent: rest };
      }
    }

    // Không có nội dung sau dấu hai chấm -> dòng chỉ thuần là đề mục -> bỏ đi
    return { isHeading: true, targetStep, remainingContent: '' };
  }

  // 2. Dòng có chứa tiền tố đề mục ở đầu nhưng liền kề nội dung dạy
  // Ví dụ: "a) Cô đọc thơ mẫu: Cô đọc lần 1 diễn cảm kết hợp cử chỉ điệu bộ"
  const matchHeadingPrefix = trimmed.match(/^((?:[1-5]\.|(?:hoạt\s*động|hđ|phần|bước)\s*[1-5IViv]|[a-d*•][\.\)])\s*[^:]{2,50}[:：])\s*(.+)$/i);
  if (matchHeadingPrefix) {
    const headingPart = matchHeadingPrefix[1].toLowerCase();
    const restContent = matchHeadingPrefix[2].trim();

    let targetStep: 1 | 2 | 3 | 4 | 5 = 2;
    if (/ổn\s*định|gây\s*hứng\s*thú|khởi\s*động|hoạt\s*động\s*1/i.test(headingPart)) targetStep = 1;
    else if (/kết\s*thúc|hồi\s*tĩnh|nhận\s*xét|hoạt\s*động\s*3|bước\s*5/i.test(headingPart)) targetStep = 5;
    else if (/đàm\s*thoại|trích\s*dẫn|giảng\s*giải|so\s*sánh/i.test(headingPart)) targetStep = 3;
    else if (/dạy\s*trẻ|thực\s*hành|luyện\s*tập|trò\s*chơi|củng\s*cố/i.test(headingPart)) targetStep = 4;
    else if (/cô\s*đọc|làm\s*mẫu|quan\s*sát|khám\s*phá/i.test(headingPart)) targetStep = 2;

    return { isHeading: true, targetStep, remainingContent: restContent };
  }

  return { isHeading: false, remainingContent: trimmed };
}

/**
 * Phân tích và chuyển toàn bộ các dòng nội dung của tiến trình giáo án cũ
 * vào đúng 5 bước của Công văn 388:
 * - ĐỀ MỤC CŨ CỦA GIÁO ÁN CŨ BỎ ĐI HOÀN TOÀN
 * - GIỮ NGUYÊN 100% NỘI DUNG BÀI HỌC CŨ (bài thơ, câu hỏi, câu trả lời, thao tác, vận động, trò chơi...)
 */
function build388ProcedureFromTraditional(
  rawLines: string[],
  activityType: ActivityType,
  lessonName: string,
  mainTheme: string,
  ageGroup: AgeGroup
): {
  stepNumber: number;
  stepTitle: string;
  teacherActivity: string[];
  childrenActivity: string[];
}[] {
  const isPhysical = activityType === 'pt-the-chat';

  // 5 ngăn chứa dòng nội dung cho đúng 5 bước của CV 388
  const bucket1: string[] = [];
  const bucket2: string[] = [];
  const bucket3: string[] = [];
  const bucket4: string[] = [];
  const bucket5: string[] = [];

  let currentMajorPhase: 'step1' | 'step2' | 'step3' | 'step4' | 'step5' = 'step1';

  for (const line of rawLines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Phân tích đề mục cũ:
    const headingCheck = stripOldHeadingPrefix(trimmed, isPhysical);
    if (headingCheck.isHeading) {
      if (headingCheck.targetStep) {
        currentMajorPhase = `step${headingCheck.targetStep}` as any;
      }
      // Nếu có nội dung sau dấu hai chấm thì giữ lại nội dung đưa vào đúng bước,
      // ĐỀ MỤC CŨ THÌ BỎ ĐI HOÀN TOÀN
      if (headingCheck.remainingContent) {
        if (currentMajorPhase === 'step1') bucket1.push(headingCheck.remainingContent);
        else if (currentMajorPhase === 'step2') bucket2.push(headingCheck.remainingContent);
        else if (currentMajorPhase === 'step3') bucket3.push(headingCheck.remainingContent);
        else if (currentMajorPhase === 'step4') bucket4.push(headingCheck.remainingContent);
        else if (currentMajorPhase === 'step5') bucket5.push(headingCheck.remainingContent);
      }
      // BỎ HẲN ĐỀ MỤC CŨ, tiếp tục dòng tiếp theo
      continue;
    }

    // Nếu không phải đề mục cũ -> đây là NỘI DUNG BÀI DẠY CŨ THẬT SỰ
    // Giữ nguyên 100% nội dung và phân phối vào đúng 5 bước của CV 388:
    if (isPhysical) {
      // Môn Thể dục: 5 bước đặc thù
      if (/khởi\s*động/i.test(trimmed)) {
        bucket1.push(trimmed);
      } else if (/btptc|bài\s*tập\s*phát\s*triển\s*chung|vđcb|vận\s*động\s*cơ\s*bản|hướng\s*dẫn\s*vận\s*động|kỹ\s*thuật|tư\s*thế\s*chuẩn\s*bị|làm\s*mẫu/i.test(trimmed)) {
        bucket2.push(trimmed);
      } else if (/trẻ\s*thực\s*hiện|lần\s*lượt|nhóm|tổ|thi\s*đua|thực\s*hành\s*vận\s*động|sửa\s*sai|mỗi\s*trẻ|thực\s*hành/i.test(trimmed)) {
        bucket3.push(trimmed);
      } else if (/tcvđ|trò\s*chơi\s*vận\s*động|trò\s*chơi|cách\s*chơi|luật\s*chơi/i.test(trimmed)) {
        bucket4.push(trimmed);
      } else if (/hồi\s*tĩnh|kết\s*thúc|nhận\s*xét|tuyên\s*dương|thu\s*dọn/i.test(trimmed)) {
        bucket5.push(trimmed);
      } else if (currentMajorPhase === 'step1') {
        bucket1.push(trimmed);
      } else if (currentMajorPhase === 'step5') {
        bucket5.push(trimmed);
      } else if (currentMajorPhase === 'step3') {
        bucket3.push(trimmed);
      } else if (currentMajorPhase === 'step4') {
        bucket4.push(trimmed);
      } else {
        bucket2.push(trimmed);
      }
    } else {
      // Các môn thông thường (Khám phá, Toán, Văn học, Tạo hình, Âm nhạc, Chữ cái, Kỹ năng xã hội)
      // Bước 1: Gây hứng thú
      // Bước 2: Khám phá - Trải nghiệm (cô đọc mẫu, cô làm mẫu, cho trẻ quan sát vật mẫu, giảng giải từ khó, trích dẫn)
      // Bước 3: Chia sẻ - Thảo luận (đàm thoại, hệ thống câu hỏi tìm hiểu, so sánh, nhận xét)
      // Bước 4: Vận dụng - Mở rộng (dạy trẻ đọc thơ/hát, thực hành sản phẩm, làm bài tập, trò chơi củng cố)
      // Bước 5: Đánh giá - Điều chỉnh (kết thúc, nhận xét, tuyên dương, chuyển tiếp)

      if (currentMajorPhase === 'step1') {
        bucket1.push(trimmed);
      } else if (currentMajorPhase === 'step5') {
        bucket5.push(trimmed);
      } else {
        // Phân loại nội dung trong thân bài:
        if (/^(?:cả\s*lớp\s*đọc|đọc\s*thơ\s*theo|đọc\s*nối\s*tiếp|cá\s*nhân\s*trẻ\s*đọc|dạy\s*trẻ\s*đọc|dạy\s*trẻ\s*hát|hát\s*theo|trẻ\s*thực\s*hành|thực\s*hành|luyện\s*tập|trò\s*chơi|thi\s*ai\s*nhanh|lấy\s*rổ|chơi\s*trò\s*chơi)/i.test(trimmed)) {
          bucket4.push(trimmed);
        } else if (/\?|cô\s*hỏi|trẻ\s*trả\s*lời|như\s*thế\s*nào|màu\s*gì|để\s*làm\s*gì|vì\s*sao|nhận\s*xét\s*gì|có\s*đặc\s*điểm\s*gì|đàm\s*thoại/i.test(trimmed)) {
          bucket3.push(trimmed);
        } else if (/cô\s*đọc|cô\s*kể|cô\s*làm\s*mẫu|làm\s*mẫu|quan\s*sát|khám\s*phá|cô\s*xếp|cô\s*bổ|cô\s*đưa|vật\s*thật|tranh\s*ảnh|trình\s*chiếu/i.test(trimmed)) {
          bucket2.push(trimmed);
        } else if (/nhận\s*xét|tuyên\s*dương|thu\s*dọn|ra\s*sân|chuyển\s*hoạt\s*động/i.test(trimmed)) {
          bucket5.push(trimmed);
        } else {
          // Kế thừa bước hiện tại của thân bài
          if (currentMajorPhase === 'step4') {
            bucket4.push(trimmed);
          } else if (currentMajorPhase === 'step3' || (bucket3.length > 0 && bucket4.length === 0)) {
            bucket3.push(trimmed);
          } else {
            bucket2.push(trimmed);
          }
        }
      }
    }
  }

  // Chuyển từng ngăn dòng sang 2 cột của cô và trẻ tương ứng 1 - 1
  const processBucketToColumns = (lines: string[], defaultTeacherAction: string, defaultChildAction: string) => {
    const teacher: string[] = [];
    const children: string[] = [];

    // Lọc bỏ triệt để các dòng đề mục cũ còn sót lại
    const cleanLines = lines.filter(l => !isOldHeadingLine(l));

    if (cleanLines.length === 0) {
      teacher.push(removeBoilerplatePhrases(defaultTeacherAction));
      children.push(removeBoilerplatePhrases(defaultChildAction));
      return { teacher, children };
    }

    cleanLines.forEach(l => {
      let raw = l.replace(/^[-+*•]\s*/, '').trim();

      // Nếu dòng có chứa tiền tố đề mục ở đầu dòng thì làm sạch prefix
      const stripped = stripOldHeadingPrefix(raw, isPhysical);
      if (stripped.isHeading) {
        if (!stripped.remainingContent) return; // Dòng chỉ là đề mục cũ -> bỏ đi
        raw = stripped.remainingContent;
      }

      // 1. Nếu đã là dòng phản hồi của trẻ
      if (/^trẻ\s+/i.test(raw)) {
        children.push(removeBoilerplatePhrases(`- ${raw}`));
        teacher.push(removeBoilerplatePhrases(`- Cô lắng nghe, ân cần khích lệ và đồng hành cùng trẻ.`));
        return;
      }

      // 2. Dòng có câu hỏi của cô
      const questionMatch = raw.match(/^(?:cô\s*hỏi\s*[:：]?)?\s*(.+\?)(.*)$/i);
      if (questionMatch || raw.includes('?')) {
        let questionText = raw;
        let answerText = '';

        // Trích xuất câu trả lời gợi ý trong ngoặc đơn nếu có: ví dụ (Màu tím tim tím)
        const parenMatch = raw.match(/\(([^)]+)\)/);
        if (parenMatch) {
          answerText = parenMatch[1].trim();
          questionText = raw.replace(/\([^)]+\)/, '').trim();
        }

        // Làm sạch câu hỏi
        questionText = questionText.replace(/^cô\s*hỏi\s*[:：]?\s*/i, '').trim();
        questionText = questionText.replace(/^[-+*•]\s*/, '').trim();

        const tLine = `- Cô hỏi trẻ: + "${questionText}"`;
        const cLine = answerText 
          ? `- Trẻ hào hứng trả lời: + "${answerText.startsWith('"') ? answerText : answerText + ' ạ!'}"`
          : `- Trẻ tích cực giơ tay và tự tin trả lời câu hỏi của cô.`;

        teacher.push(removeBoilerplatePhrases(tLine));
        children.push(removeBoilerplatePhrases(cLine));
        return;
      }

      // 3. Dòng có lời thoại trực tiếp / trích dẫn thơ truyện trong ngoặc kép
      const quoteMatch = raw.match(/^(.+?)\s*[:：]\s*(["'“”].+["'“”])$/);
      if (quoteMatch) {
        teacher.push(removeBoilerplatePhrases(`- Cô ${quoteMatch[1].replace(/^cô\s+/i, '')}: + ${quoteMatch[2]}`));
        children.push(removeBoilerplatePhrases(`- Trẻ chú ý lắng nghe và hưởng ứng lời dẫn dắt của cô.`));
        return;
      }

      // 4. Dòng thao tác / hướng dẫn của cô
      let tLine = raw;
      if (!tLine.toLowerCase().startsWith('cô') && !tLine.toLowerCase().startsWith('cho')) {
        tLine = `Cô ${tLine.charAt(0).toLowerCase() + tLine.slice(1)}`;
      }

      let cLine = `- Trẻ chú ý lắng nghe, quan sát và tích cực làm theo hướng dẫn của cô.`;
      if (/đọc\s*thơ|hát|vận\s*động|chơi|thực\s*hành|xếp|đếm/i.test(raw)) {
        cLine = `- Trẻ hào hứng, chủ động thực hiện theo đúng hướng dẫn của cô.`;
      } else if (/nhận\s*xét|tuyên\s*dương|khen/i.test(raw)) {
        cLine = `- Trẻ vui mừng lắng nghe lời khen ngợi và vỗ tay tuyên dương cùng cô.`;
      } else if (/quan\s*sát|xem|nhìn|sờ|nếm/i.test(raw)) {
        cLine = `- Trẻ chăm chú quan sát vật thật và khám phá bằng các giác quan.`;
      }

      teacher.push(removeBoilerplatePhrases(`- ${tLine}`));
      children.push(removeBoilerplatePhrases(cLine));
    });

    return { teacher, children };
  };

  if (isPhysical) {
    // 5 bước chuẩn của môn Thể dục theo Công văn 388
    const s1 = processBucketToColumns(
      bucket1,
      `- Cô cho trẻ xếp hàng, khởi động các khớp cổ tay, bả vai, hông gối theo nhịp bài hát.`,
      `- Trẻ đi thành vòng tròn, thực hiện các động tác khởi động nhẹ nhàng, nhịp nhàng theo hiệu lệnh của cô.`
    );
    const s2 = processBucketToColumns(
      bucket2,
      `- Cô hướng dẫn Bài tập phát triển chung (BTPTC) và làm mẫu kỹ thuật Vận động cơ bản (VĐCB) chuẩn xác.`,
      `- Trẻ tập BTPTC theo hiệu lệnh của cô và chú ý quan sát cô làm mẫu kỹ thuật vận động.`
    );
    const s3 = processBucketToColumns(
      bucket3,
      `- Cô tổ chức cho từng trẻ, nhóm trẻ thực hiện vận động; cô bao quát, động viên và kịp thời sửa sai kỹ thuật.`,
      `- Trẻ lần lượt vào vị trí thực hiện vận động tự tin, khéo léo và đúng kỹ thuật.`
    );
    const s4 = processBucketToColumns(
      bucket4,
      `- Cô giới thiệu luật chơi và tổ chức Trò chơi vận động sôi nổi, tạo không khí hào hứng.`,
      `- Trẻ hào hứng tham gia trò chơi vận động cùng các bạn, chấp hành đúng luật chơi và đoàn kết.`
    );
    const s5 = processBucketToColumns(
      bucket5,
      `- Cô cho trẻ đi lại nhẹ nhàng hồi tĩnh, thả lỏng cơ thể; nhận xét và tuyên dương cả lớp.`,
      `- Trẻ đi lại nhẹ nhàng thả lỏng các cơ và vui vẻ lắng nghe lời nhận xét của cô.`
    );

    return [
      { stepNumber: 1, stepTitle: 'Bước 1. Khởi động – Tạo tình huống học tập', teacherActivity: s1.teacher, childrenActivity: s1.children },
      { stepNumber: 2, stepTitle: 'Bước 2. Khám phá – Trải nghiệm nhiệm vụ vận động', teacherActivity: s2.teacher, childrenActivity: s2.children },
      { stepNumber: 3, stepTitle: 'Bước 3. Chia sẻ – hình thành cách thực hiện', teacherActivity: s3.teacher, childrenActivity: s3.children },
      { stepNumber: 4, stepTitle: 'Bước 4. Luyện tập – Vận dụng', teacherActivity: s4.teacher, childrenActivity: s4.children },
      { stepNumber: 5, stepTitle: 'Bước 5. Hồi tĩnh – Đánh giá', teacherActivity: s5.teacher, childrenActivity: s5.children },
    ];
  }

  // 5 bước chuẩn của tiết Dạy trò chơi mới theo Công văn 388
  if (activityType === 'tro-choi-moi') {
    const s1 = processBucketToColumns(
      bucket1,
      `- Cô tập trung trẻ, tạo không khí vui tươi, hào hứng giới thiệu tên trò chơi "${lessonName}".`,
      `- Trẻ hào hứng chú ý lắng nghe cô giới thiệu và sẵn sàng tham gia trò chơi mới.`
    );
    const s2 = processBucketToColumns(
      bucket2,
      `- Cô giải thích cách chơi, phổ biến luật chơi rõ ràng và cô chơi mẫu kết hợp phân tích kỹ thuật chơi.`,
      `- Trẻ chú ý quan sát cô chơi mẫu, ghi nhớ cách chơi và hiểu rõ luật chơi an toàn.`
    );
    const s3 = processBucketToColumns(
      bucket3,
      `- Cô tổ chức cho trẻ thực hành chơi qua các lượt (chơi thử, thi đua giữa các tổ/đội); cô bao quát động viên và hỗ trợ trẻ.`,
      `- Trẻ tích cực tham gia chơi cùng bạn, phối hợp đoàn kết, chấp hành đúng luật chơi.`
    );
    const s4 = processBucketToColumns(
      bucket4,
      `- Cô cho trẻ chia sẻ cảm xúc sau khi chơi, nhận xét tuyên dương và mở rộng hướng dẫn trẻ chơi vào giờ hoạt động góc, ngoài trời.`,
      `- Trẻ hào hứng chia sẻ cảm xúc, niềm vui khi chơi cùng bạn và ghi nhớ để chơi tiếp.`
    );
    const s5 = processBucketToColumns(
      bucket5,
      `- Cô cho trẻ đi lại nhẹ nhàng hồi tĩnh thả lỏng cơ thể; nhận xét tuyên dương cả lớp và thu dọn đồ dùng gọn gàng.`,
      `- Trẻ đi lại nhẹ nhàng thư giãn và tự giác cùng cô cất dọn đồ dùng đồ chơi ngăn nắp.`
    );

    return [
      { stepNumber: 1, stepTitle: 'Bước 1: Gây hứng thú – Giới thiệu trò chơi mới', teacherActivity: s1.teacher, childrenActivity: s1.children },
      { stepNumber: 2, stepTitle: 'Bước 2: Hướng dẫn cách chơi, luật chơi và cô chơi mẫu', teacherActivity: s2.teacher, childrenActivity: s2.children },
      { stepNumber: 3, stepTitle: 'Bước 3: Trẻ thực hành trải nghiệm trò chơi', teacherActivity: s3.teacher, childrenActivity: s3.children },
      { stepNumber: 4, stepTitle: 'Bước 4: Chia sẻ – Nhận xét sau khi chơi & Mở rộng', teacherActivity: s4.teacher, childrenActivity: s4.children },
      { stepNumber: 5, stepTitle: 'Bước 5: Đánh giá – Điều chỉnh & Hồi tĩnh / Kết thúc', teacherActivity: s5.teacher, childrenActivity: s5.children },
    ];
  }

  // 5 bước chuẩn của các môn học theo Công văn 388 (Khám phá, Toán, Văn học, Tạo hình, Âm nhạc, v.v.)
  const s1 = processBucketToColumns(
    bucket1,
    `- Cô tập trung trẻ, tổ chức hoạt động mở đầu hấp dẫn, trò chuyện dẫn dắt bám sát vào bài học "${lessonName}".`,
    `- Trẻ hào hứng tập trung bên cô, nhiệt tình hưởng ứng và sẵn sàng bước vào bài học.`
  );
  const s2 = processBucketToColumns(
    bucket2,
    `- Cô tổ chức hoạt động trọng tâm: làm mẫu trực quan, cho trẻ tiếp cận và trải nghiệm đối tượng bài học "${lessonName}".`,
    `- Trẻ chăm chú quan sát, sử dụng các giác quan để tìm hiểu và khám phá tỉ mỉ từng chi tiết.`
  );
  const s3 = processBucketToColumns(
    bucket3,
    `- Cô gợi mở đàm thoại, đặt hệ thống câu hỏi cụ thể để trẻ đào sâu hiểu biết về bài học "${lessonName}".`,
    `- Trẻ tích cực tư duy, mạnh dạn giơ tay và tự tin diễn đạt trọn câu câu trả lời của mình.`
  );
  const s4 = processBucketToColumns(
    bucket4,
    `- Cô tổ chức cho trẻ bước vào phần thực hành, luyện tập và tham gia trò chơi củng cố sôi nổi.`,
    `- Trẻ chủ động thao tác đồ dùng học liệu, nhiệt tình tham gia thực hành và đoàn kết chơi trò chơi.`
  );
  const s5 = processBucketToColumns(
    bucket5,
    `- Cô nhận xét tiết học, tuyên dương tinh thần học tập của trẻ, liên hệ giáo dục thực tế và cho trẻ thu dọn học liệu.`,
    `- Trẻ vui vẻ lắng nghe cô nhận xét, tự giác cùng cô thu dọn đồ dùng học tập gọn gàng vào rổ.`
  );

  return [
    { stepNumber: 1, stepTitle: 'Bước 1: Gây hứng thú', teacherActivity: s1.teacher, childrenActivity: s1.children },
    { stepNumber: 2, stepTitle: 'Bước 2: Khám phá - Trải nghiệm', teacherActivity: s2.teacher, childrenActivity: s2.children },
    { stepNumber: 3, stepTitle: 'Bước 3: Chia sẻ - Thảo luận', teacherActivity: s3.teacher, childrenActivity: s3.children },
    { stepNumber: 4, stepTitle: 'Bước 4: Vận dụng - Mở rộng', teacherActivity: s4.teacher, childrenActivity: s4.children },
    { stepNumber: 5, stepTitle: 'Bước 5: Đánh giá - Điều chỉnh', teacherActivity: s5.teacher, childrenActivity: s5.children },
  ];
}

/**
 * Chuyển đổi và nâng cấp giáo án truyền thống sang Giáo án chuẩn 388 (QĐ 388/QĐ-BGDĐT)
 * Thuật toán tổng hợp chuẩn xác: PHÂN TÍCH, KHÔNG LÀM BIẾN ĐỔI NỘI DUNG,
 * GIỮ NGUYÊN 100% NỘI DUNG BÀI CŨ VÀ ĐƯA VÀO CÁC BƯỚC 388
 */
export function synthesize388FromTraditional(
  rawText: string,
  options: {
    ageGroup?: AgeGroup;
    activityType?: ActivityType;
    lessonName?: string;
    mainTheme?: string;
    subTheme?: string;
    schoolName?: string;
    locationName?: string;
    teacherName?: string;
    teachingDate?: string;
    openingStyle?: string;
    generationCount?: number;
  } = {}
): LessonPlan {
  const parsed = parseTraditionalLesson(rawText);
  const ageGroup: AgeGroup = options.ageGroup || parsed.detectedAgeGroup || '4-5-tuoi';
  const activityType: ActivityType = options.activityType || parsed.detectedActivityType || 'kham-pha-xa-hoi';
  const lessonName = (options.lessonName || parsed.lessonName || 'Hoạt động học trải nghiệm mầm non').trim();
  const mainTheme = (options.mainTheme || parsed.mainTheme || 'Bé khám phá thế giới quanh em').trim();
  const subTheme = (options.subTheme || parsed.subTheme || 'Trải nghiệm cuộc sống tươi đẹp').trim();
  const schoolName = options.schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN';
  const locationName = options.locationName || 'XÃ DÀO SAN';
  const teacherName = options.teacherName || 'Giáo viên mầm non';
  const teachingDate = options.teachingDate || 'Tháng 10/2026';

  const isNhaTre = ageGroup === '3-12-thang' || ageGroup === '12-18-thang' || ageGroup === '18-24-thang' || ageGroup === '24-36-thang';
  const isMG34 = ageGroup === '3-4-tuoi';
  const isMG45 = ageGroup === '4-5-tuoi';
  const isMG56 = ageGroup === '5-6-tuoi';

  // 1. GIỮ NGUYÊN 100% MỤC TIÊU KIẾN THỨC VÀ KỸ NĂNG TỪ GIÁO ÁN CŨ
  const rawKnowledge = parsed.rawKnowledge || [];
  const rawSkills = parsed.rawSkills || [];
  const rawAttitude = parsed.rawAttitude || [];

  const finalKnowledge: string[] = [];
  if (rawKnowledge.length > 0) {
    rawKnowledge.forEach(k => finalKnowledge.push(k.startsWith('-') ? k : `- ${k}`));
  } else {
    finalKnowledge.push(`- Trẻ biết và hiểu rõ các kiến thức cốt lõi của bài học "${lessonName}".`);
    finalKnowledge.push(`- Trẻ nhận biết, gọi tên chính xác và nắm được đặc điểm, công dụng gắn liền với chủ đề "${mainTheme}".`);
  }

  const finalSkills: string[] = [];
  if (rawSkills.length > 0) {
    rawSkills.forEach(s => finalSkills.push(s.startsWith('-') ? s : `- ${s}`));
  } else {
    finalSkills.push(`- Rèn kỹ năng quan sát, ghi nhớ có chủ định và thao tác khéo léo với học liệu bài học "${lessonName}".`);
    finalSkills.push(`- Rèn kỹ năng diễn đạt ngôn ngữ mạch lạc, trả lời rõ ràng câu hỏi của cô giáo.`);
  }

  // 4 Phẩm chất cốt lõi theo QĐ 388 (Yêu thương, Tự tin / Tôn trọng, Trách nhiệm, Trung thực)
  // Diễn đạt thành biểu hiện cụ thể trong chính bài dạy cũ
  const finalQualities: string[] = [
    `- Yêu thương: ${rawAttitude.length > 0 ? rawAttitude[0] : `Trẻ biết yêu quý, nâng niu và giữ gìn các đối tượng trong bài học "${lessonName}"; quan tâm và giúp đỡ bạn bè.`}`,
    `- Tự tin: Trẻ mạnh dạn phát biểu, tự tin thể hiện hiểu biết và sản phẩm cá nhân trước cô giáo và các bạn.`,
    `- Trung thực: Trẻ thật thà trong giờ học, tự tin trả lời đúng những gì mình quan sát và cảm nhận được.`,
    `- Trách nhiệm: Trẻ có ý thức hoàn thành nhiệm vụ được giao, giữ gìn đồ dùng học tập chung và chủ động cất dọn sau hoạt động.`
  ];

  // 5 Năng lực nền tảng theo QĐ 388 (Giao tiếp, Hợp tác, Tự lực, Giải quyết vấn đề & sáng tạo, Thích ứng)
  const finalCompetencies: string[] = [
    `- Năng lực giao tiếp: Trẻ sử dụng ngôn ngữ rõ ràng, diễn đạt mạch lạc suy nghĩ, cảm xúc và phản hồi câu hỏi về "${lessonName}".`,
    `- Năng lực hợp tác: Trẻ biết chia sẻ đồ dùng, cùng bạn thảo luận và phối hợp nhịp nhàng trong các hoạt động nhóm.`,
    `- Năng lực tự lực: Trẻ chủ động tự tay thao tác đồ vật, tự giác thực hiện nhiệm vụ vừa sức mà không ỷ lại.`,
    `- Năng lực giải quyết vấn đề và sáng tạo: Trẻ biết quan sát, suy nghĩ tìm cách xử lý tình huống và sáng tạo theo ý tưởng của mình.`,
    `- Năng lực thích ứng: Trẻ nhanh chóng hòa nhập với các hoạt động chuyển tiếp và thực hiện đúng nền nếp lớp học.`
  ];

  // Tăng cường tiếng Việt: trích xuất các từ khóa nổi bật của bài dạy cũ
  const vietnameseEnhancement: string[] = [
    `- Rèn phát âm chuẩn và mở rộng vốn từ gắn với bài học "${lessonName}": các danh từ chỉ tên gọi, tính từ chỉ đặc điểm, màu sắc, hành động của bài học.`
  ];

  // 2. GIỮ NGUYÊN 100% ĐỒ DÙNG CHUẨN BỊ TỪ GIÁO ÁN CŨ
  const rawTeacherPrep = parsed.rawTeacherPrep || [];
  const rawChildrenPrep = parsed.rawChildrenPrep || [];

  const teacherItems: string[] = [];
  if (rawTeacherPrep.length > 0) {
    rawTeacherPrep.forEach(t => teacherItems.push(t.startsWith('-') ? t : `- ${t}`));
  } else {
    teacherItems.push(`- Đồ dùng trực quan vật thật / mô hình / tranh ảnh chất lượng cao phục vụ bài học "${lessonName}".`);
    teacherItems.push(`- Giáo án điện tử đa phương tiện, loa nghe nhạc và xắc xô tạo nhịp.`);
  }

  const childrenItems: string[] = [];
  if (rawChildrenPrep.length > 0) {
    rawChildrenPrep.forEach(c => childrenItems.push(c.startsWith('-') ? c : `- ${c}`));
  } else {
    childrenItems.push(`- Mỗi trẻ có đủ đồ dùng học liệu tương ứng để trực tiếp thao tác và thực hành.`);
    childrenItems.push(`- Trang phục gọn gàng, tâm thế vui vẻ, thoải mái sẵn sàng tham gia hoạt động.`);
  }

  const parentCoordination: string[] = [
    `- Phối hợp cùng phụ huynh trò chuyện với trẻ về chủ đề "${mainTheme}" và bài học "${lessonName}".`,
    `- Huy động phụ huynh ủng hộ các nguyên vật liệu thiên nhiên, phế liệu sạch an toàn phục vụ góc hoạt động.`
  ];

  // 3. ĐƯA CÁC BƯỚC GIÁO ÁN THEO CÔNG VĂN 388 VÀO GIÁO ÁN CŨ (BẢNG 2 CỘT)
  const procedureRawLines = parsed.procedureRawLines && parsed.procedureRawLines.length > 0
    ? parsed.procedureRawLines
    : rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  const procedureSteps = build388ProcedureFromTraditional(
    procedureRawLines,
    activityType,
    lessonName,
    mainTheme,
    ageGroup
  );

  const finalPlan: LessonPlan = {
    id: 'lesson-trad-388-' + Date.now(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    schoolName,
    locationName,
    ageGroup,
    ageGroupLabel: isNhaTre
      ? (ageGroup === '3-12-thang' ? '3 - 12 tháng' : ageGroup === '12-18-thang' ? '12 - 18 tháng' : ageGroup === '18-24-thang' ? '18 - 24 tháng' : '24 - 36 tháng')
      : (isMG34 ? '3 - 4 tuổi (Mẫu giáo bé)' : (isMG45 ? '4 - 5 tuổi (Mẫu giáo nhỡ)' : (isMG56 ? '5 - 6 tuổi (Mẫu giáo lớn)' : 'Lớp ghép đa độ tuổi'))),
    activityType,
    activityTypeLabel: activityType === 'tro-choi-moi' ? 'DẠY TRÒ CHƠI MỚI' : activityType.replace(/-/g, ' ').toUpperCase(),
    planFormat: 'khong-du-an',
    mainTheme,
    subTheme,
    lessonName,
    duration: parsed.duration || (isNhaTre ? '15 - 20 phút' : (isMG34 ? '20 - 25 phút' : (isMG45 ? '25 - 30 phút' : '30 - 35 phút'))),
    teacherName,
    teachingDate,
    integration: deriveIntegratedContent({ activityType, lessonName, procedure: { title: 'Tiến trình', steps: procedureSteps } }),
    integratedFields: ['Ngôn ngữ', 'Nhận thức', 'Nghệ thuật', 'Phát triển thể chất', 'Tình cảm - Kỹ năng xã hội'],
    objectives: {
      title: 'I. MỤC TIÊU',
      knowledge: finalKnowledge,
      skills: finalSkills,
      qualities: finalQualities,
      competencies: finalCompetencies,
      vietnameseEnhancement: vietnameseEnhancement,
      yccdCodes: []
    },
    preparation: {
      teacherItems,
      childrenItems,
      parentCoordination
    },
    procedure: {
      title: 'III. TỔ CHỨC HOẠT ĐỘNG',
      steps: procedureSteps
    },
    evaluationNotes: [
      'IV. ĐÁNH GIÁ SAU HOẠT ĐỘNG',
      '- Trẻ đạt tốt các mục tiêu: ............................................................................................................',
      '- Trẻ cần tiếp tục hỗ trợ, bồi dưỡng: ............................................................................................',
      '- Những điều chỉnh cho hoạt động tiếp theo: ..............................................................................'
    ]
  };

  return sanitizeLessonPlanProcedure(finalPlan);
}
