import { AgeGroup, PEActivityForm } from '../types';

/**
 * KHO KIẾN THỨC CHUYÊN MÔN CHUẨN LĨNH VỰC PHÁT TRIỂN THỂ CHẤT MẦM NON
 * Tổng hợp, phân loại và chuẩn hóa trực tiếp từ 7 tài liệu chính thức của Bộ GD&ĐT:
 * 1. QĐ 388/QĐ-BGDĐT ngày 12/02/2026: Chương trình Giáo dục Mầm non thí điểm từ năm học 2026-2027
 * 2. Chuyên đề 1 (MD1): Giới thiệu Chương trình Giáo dục Mầm non (2026)
 * 3. Chuyên đề 2 (MD2): Phát triển Chương trình giáo dục nhà trường (2026)
 * 4. Chuyên đề 3 (MD3): Tổ chức hoạt động giáo dục cho trẻ nhà trẻ (2026)
 * 5. Chuyên đề 4 (MD4): Tổ chức hoạt động giáo dục cho trẻ mẫu giáo (2026)
 * 6. Chuyên đề 5 (MD5): Tổ chức hoạt động nuôi dưỡng, chăm sóc, bảo đảm an toàn cho trẻ mầm non (2026)
 * 7. Chuyên đề 6 (MD6): Tổ chức hoạt động giáo dục hòa nhập trong cơ sở GDMN (2026)
 *
 * NGUYÊN TẮC BẮT BUỘC:
 * - Tách biệt hoàn toàn Nhà trẻ (3-36 tháng, CĐ 3) và Mẫu giáo (3-6 tuổi, CĐ 4).
 * - Chỉ sử dụng mã YCCĐ đã xác thực từ QĐ 388/QĐ-BGDĐT; tuyệt đối không tự bịa mã mới.
 * - Không sao chép rập khuôn giáo án ví dụ sang các đề tài khác.
 */

export type PEStage = 'nha-tre' | 'mau-giao' | 'lop-ghep';

export interface OfficialDocumentSource {
  id: string;
  code: string;
  title: string;
  scope: string;
  applicableStage: 'all' | 'nha-tre' | 'mau-giao';
}

export interface VerifiedYccdItem {
  code: string;
  stage: 'nha-tre' | 'mau-giao';
  componentGroup: 'TC1' | 'TC2' | 'TC3' | 'TC4' | 'TC5' | 'TC6' | 'TC7';
  componentLabel: string;
  category: 'participation' | 'adaptation' | 'gross-locomotor' | 'gross-object' | 'gross-stability' | 'gross-sequence' | 'gross-daily' | 'fine-motor' | 'nutrition' | 'health-hygiene' | 'safety';
  statement: string;
  keywords: string[];
}

export interface PEAgeProfile {
  ageGroup: AgeGroup;
  stage: PEStage;
  label: string;
  shortLabel: string;
  subTitle: string;
  durationRange: string;
  developmentalSequence: string;
  actionVerbs: string[];
  motorCharacteristics: string[];
  organizationMode: string;
  groupingRule: string;
  repetitionAndIntensity: string;
  teacherRole: string;
  differentiationNote: string;
  suggestedTopics: string[];
  prohibitedPractices: string[];
  referenceSource: string;
}

export interface PEActivityFormBlueprint {
  form: PEActivityForm;
  label: string;
  shortDesc: string;
  nhaTreSteps: readonly string[];
  nhaTreGuidance: string[];
  nhaTreSource: string;
  mauGiaoSteps: readonly string[];
  mauGiaoGuidance: string[];
  mauGiaoSource: string;
}

// =========================================================================
// 1. DANH MỤC 7 TÀI LIỆU NGUỒN CHÍNH THỨC (MINH BẠCH NGUỒN DỮ LIỆU)
// =========================================================================
export const OFFICIAL_PE_DOCUMENTS: OfficialDocumentSource[] = [
  {
    id: 'qd-388',
    code: 'QĐ 388/QĐ-BGDĐT (12/02/2026)',
    title: 'Chương trình Giáo dục Mầm non thực hiện thí điểm từ năm học 2026–2027',
    scope: 'Mục tiêu, 4 phẩm chất, 5 năng lực chung, 7 năng lực đặc thù Thể chất (TC1–TC7), YCCĐ cuối độ tuổi Nhà trẻ và Mẫu giáo, nội dung giáo dục và thời lượng hoạt động.',
    applicableStage: 'all',
  },
  {
    id: 'md1',
    code: 'Chuyên đề 1 (MD1 - 2026)',
    title: 'Giới thiệu Chương trình Giáo dục Mầm non',
    scope: 'Tiếp cận phát triển năng lực, mục tiêu hình thành 4 phẩm chất (Yêu thương, Tôn trọng, Trung thực, Trách nhiệm) và 5 năng lực cốt lõi (Giao tiếp, Hợp tác, Tự lực, Giải quyết vấn đề, Thích ứng).',
    applicableStage: 'all',
  },
  {
    id: 'md2',
    code: 'Chuyên đề 2 (MD2 - 2026)',
    title: 'Phát triển Chương trình giáo dục nhà trường',
    scope: 'Phân giải YCCĐ theo từng độ tuổi (Nhà trẻ: Cảm nhận -> Phản ứng -> Bắt chước -> Thực hiện; Mẫu giáo: Nhận biết -> Thực hiện -> Vận dụng -> Tự chủ) và hệ thống động từ hành động chuẩn.',
    applicableStage: 'all',
  },
  {
    id: 'md3',
    code: 'Chuyên đề 3 (MD3 - 2026)',
    title: 'Tổ chức hoạt động giáo dục cho trẻ nhà trẻ (3–36 tháng)',
    scope: 'Phương pháp tình cảm – khích lệ, đa giác quan, chăm sóc đáp ứng (dành thời gian – chạm – giao tiếp – dạy); quy trình 3 phần (Khởi động – Trọng động – Hồi tĩnh) cho Hoạt động học GDTC; 4 bước cho Hoạt động chơi; đánh giá quá trình 3 nội dung/3 bước.',
    applicableStage: 'nha-tre',
  },
  {
    id: 'md4',
    code: 'Chuyên đề 4 (MD4 - 2026)',
    title: 'Tổ chức hoạt động giáo dục cho trẻ mẫu giáo (3–6 tuổi)',
    scope: 'Tổ chức GDTC tiếp cận năng lực, lấy trẻ làm trung tâm, học qua chơi và trải nghiệm, cá thể hóa nhiều mức độ thử thách; quy trình 5 bước Hoạt động học và 5 bước Hoạt động chơi; đánh giá Trước – Trong – Sau hoạt động.',
    applicableStage: 'mau-giao',
  },
  {
    id: 'md5',
    code: 'Chuyên đề 5 (MD5 - 2026)',
    title: 'Tổ chức hoạt động nuôi dưỡng, chăm sóc, bảo đảm an toàn cho trẻ mầm non',
    scope: '5 nguyên tắc bảo đảm an toàn theo TT 45/2021/TT-BGDĐT, tiêu chuẩn sân tập – dụng cụ – trang phục – theo dõi sức khỏe – bù nước, quy trình 6 bước xử lý tình huống tai nạn thương tích.',
    applicableStage: 'all',
  },
  {
    id: 'md6',
    code: 'Chuyên đề 6 (MD6 - 2026)',
    title: 'Tổ chức hoạt động giáo dục hòa nhập trong cơ sở GDMN',
    scope: 'Thiết kế phổ quát cho học tập (UDL), hỗ trợ theo mức độ (scaffolding) và điều chỉnh vận động cho trẻ khuyết tật vận động, thể lực yếu, RLPTK/nhạy cảm giác quan, ADHD và trẻ DTTS tăng cường tiếng Việt.',
    applicableStage: 'all',
  },
];

// =========================================================================
// 2. BỐN PHẨM CHẤT & NĂM NĂNG LỰC CỐT LÕI CHUẨN QĐ 388/QĐ-BGDĐT (TR. 8 & MD1)
// =========================================================================
export const OFFICIAL_4_QUALITIES = [
  { id: 'yeu-thuong', name: 'Yêu thương', description: 'Quan tâm, chia sẻ, cổ vũ và giúp đỡ cô giáo, bạn bè khi cùng tham gia vận động.' },
  { id: 'ton-trong', name: 'Tôn trọng', description: 'Biết chờ đến lượt, lắng nghe bạn chia sẻ, tôn trọng sự khác biệt và quy định chung trên sân tập.' },
  { id: 'trung-thuc', name: 'Trung thực', description: 'Chấp hành đúng luật chơi, xuất phát đúng vạch, thật thà nhận xét kết quả thực hiện của bản thân và bạn.' },
  { id: 'trach-nhiem', name: 'Trách nhiệm', description: 'Có ý thức giữ an toàn cho bản thân và bạn bè, tự giác cất dọn dụng cụ và chăm sóc sức khỏe sau vận động.' },
] as const;

export const OFFICIAL_5_COMPETENCIES = [
  { id: 'giao-tiep', name: 'Năng lực giao tiếp', description: 'Lắng nghe, hiểu hiệu lệnh, diễn đạt cách thực hiện và trao đổi cùng cô, bạn.' },
  { id: 'hop-tac', name: 'Năng lực hợp tác', description: 'Phối hợp nhịp nhàng cùng bạn trong nhóm nhỏ, đôi bạn hoặc trò chơi vận động tập thể.' },
  { id: 'tu-luc', name: 'Năng lực tự lực', description: 'Chủ động tham gia vận động, kiên trì thử lại và tự điều chỉnh động tác theo khả năng.' },
  { id: 'giai-quyet-van-de', name: 'Năng lực giải quyết vấn đề và sáng tạo', description: 'Thử nghiệm, lựa chọn cách di chuyển/dùng lực/tư thế phù hợp để vượt qua nhiệm vụ vận động.' },
  { id: 'thich-ung', name: 'Năng lực thích ứng', description: 'Đáp ứng linh hoạt với sự thay đổi địa điểm, tốc độ, nhịp điệu, dụng cụ và điều kiện vận động.' },
] as const;

// =========================================================================
// 3. KHO MÃ YCCĐ LĨNH VỰC THỂ CHẤT ĐÃ XÁC THỰC 100% TỪ QĐ 388/QĐ-BGDĐT
// =========================================================================
export const VERIFIED_YCCD_NHA_TRE_PE: VerifiedYccdItem[] = [
  {
    code: 'TC 1.1',
    stage: 'nha-tre',
    componentGroup: 'TC1',
    componentLabel: 'Tham gia tích cực vào các hoạt động thể chất',
    category: 'participation',
    statement: 'Vui vẻ, hào hứng tham gia vào các hoạt động thể chất.',
    keywords: ['vui vẻ', 'hào hứng', 'tham gia', 'khởi động', 'trò chơi'],
  },
  {
    code: 'TC 1.2',
    stage: 'nha-tre',
    componentGroup: 'TC1',
    componentLabel: 'Tham gia tích cực vào các hoạt động thể chất',
    category: 'participation',
    statement: 'Cố gắng hoàn thành nhiệm vụ thể chất với sự hỗ trợ.',
    keywords: ['hoàn thành', 'cố gắng', 'hỗ trợ', 'nhiệm vụ'],
  },
  {
    code: 'TC 2.1',
    stage: 'nha-tre',
    componentGroup: 'TC2',
    componentLabel: 'Thích ứng với sự thay đổi',
    category: 'adaptation',
    statement: 'Duy trì thực hiện các hoạt động ăn, ngủ, vệ sinh khi thay đổi môi trường.',
    keywords: ['ăn', 'ngủ', 'vệ sinh', 'sinh hoạt'],
  },
  {
    code: 'TC 2.2',
    stage: 'nha-tre',
    componentGroup: 'TC2',
    componentLabel: 'Thích ứng với sự thay đổi',
    category: 'adaptation',
    statement: 'Tham gia hoạt động thể chất khi có sự thay đổi về địa điểm, yêu cầu hoạt động, bạn cùng chơi.',
    keywords: ['thay đổi', 'địa điểm', 'ngoài trời', 'bạn cùng chơi'],
  },
  {
    code: 'TC 3.1',
    stage: 'nha-tre',
    componentGroup: 'TC3',
    componentLabel: 'Thực hiện các kỹ năng vận động thô',
    category: 'gross-locomotor',
    statement: 'Tự thực hiện được các vận động di chuyển với những yêu cầu khác nhau, bước đầu thể hiện khả năng kiểm soát vận động, giữ thăng bằng khi thực hiện vận động di chuyển: đi, chạy thay đổi hướng, tốc độ, địa hình; bò; đi lên, xuống cầu thang có bám vịn; bật tiến về phía trước bằng cả 2 chân.',
    keywords: ['đi', 'chạy', 'bò', 'trườn', 'lẫy', 'cầu thang', 'đường hẹp', 'đường thẳng', 'bật', 'nhảy', 'bước qua', 'bước lên'],
  },
  {
    code: 'TC 3.2',
    stage: 'nha-tre',
    componentGroup: 'TC3',
    componentLabel: 'Thực hiện các kỹ năng vận động thô',
    category: 'gross-object',
    statement: 'Thực hiện được vận động với dụng cụ, thiết bị, vận động với giáo viên, bước đầu thể hiện khả năng kiểm soát và phối hợp vận động: di chuyển có mang theo vật; ném xa bằng 1 tay; ném trúng đích ngang tối thiểu 1,2m; tung, bắt bóng với giáo viên khoảng cách tối thiểu 1,2m; đá trúng vào quả bóng đứng yên; trèo lên, xuống mô hình vận động có người lớn hỗ trợ; bò qua các chướng ngại vật.',
    keywords: ['bóng', 'ném', 'tung', 'bắt', 'lăn', 'đá', 'chuyền', 'mang vật', 'cầm vật', 'trèo', 'chui', 'cổng', 'chướng ngại vật', 'vòng', 'túi cát'],
  },
  {
    code: 'TC 3.3',
    stage: 'nha-tre',
    componentGroup: 'TC3',
    componentLabel: 'Thực hiện các kỹ năng vận động thô',
    category: 'gross-stability',
    statement: 'Thực hiện được vận động tại chỗ, bước đầu thể hiện khả năng giữ thăng bằng tĩnh: Ngồi xổm thoải mái và đứng lên không cần hỗ trợ, giữ thăng bằng trên 1 chân; bật nhảy tại chỗ.',
    keywords: ['tại chỗ', 'ngồi xổm', 'đứng lên', 'thăng bằng', '1 chân', 'nhún', 'bật tại chỗ', 'bật nhảy tại chỗ'],
  },
  {
    code: 'TC 3.4',
    stage: 'nha-tre',
    componentGroup: 'TC3',
    componentLabel: 'Thực hiện các kỹ năng vận động thô',
    category: 'gross-daily',
    statement: 'Thực hiện được các vận động thô phù hợp trong một số hoạt động sinh hoạt hằng ngày.',
    keywords: ['sinh hoạt', 'hằng ngày', 'thể dục sáng', 'cất đồ chơi'],
  },
  {
    code: 'TC 4.1',
    stage: 'nha-tre',
    componentGroup: 'TC4',
    componentLabel: 'Thực hiện các kỹ năng vận động tinh',
    category: 'fine-motor',
    statement: 'Thao tác với đồ vật, vật liệu bước đầu thể hiện khả năng kiểm soát, điều chỉnh vận động cơ nhỏ bàn tay, ngón tay, phối hợp tay – mắt: sử dụng dụng cụ quen thuộc; vẽ các đường xoáy tròn, nét xổ thẳng, nét xiên; xếp chồng được tối thiểu 5 khối trụ; tháo lắp, xếp lồng; nhào nặn; xâu; lật giở trang sách.',
    keywords: ['cầm', 'nắm', 'thả', 'xâu', 'xếp chồng', 'tháo lắp', 'nhào nặn', 'bàn tay', 'ngón tay', 'vận động tinh'],
  },
  {
    code: 'TC 4.2',
    stage: 'nha-tre',
    componentGroup: 'TC4',
    componentLabel: 'Thực hiện các kỹ năng vận động tinh',
    category: 'fine-motor',
    statement: 'Sử dụng được vận động tinh phù hợp trong một số hoạt động sinh hoạt hằng ngày.',
    keywords: ['xúc ăn', 'cầm thìa', 'cầm cốc', 'tự phục vụ'],
  },
  {
    code: 'TC 5.1',
    stage: 'nha-tre',
    componentGroup: 'TC5',
    componentLabel: 'Thực hành dinh dưỡng',
    category: 'nutrition',
    statement: 'Nói được tên một số thực phẩm, món ăn thông thường.',
    keywords: ['dinh dưỡng', 'thực phẩm', 'món ăn', 'rau', 'quả', 'sữa'],
  },
  {
    code: 'TC 5.2',
    stage: 'nha-tre',
    componentGroup: 'TC5',
    componentLabel: 'Thực hành dinh dưỡng',
    category: 'nutrition',
    statement: 'Ăn đa dạng các loại thức ăn, ăn chín, uống sôi, uống đủ nước; bước đầu tự xúc ăn, cầm cốc uống nước với sự hỗ trợ.',
    keywords: ['ăn uống', 'uống nước', 'xúc ăn', 'dinh dưỡng'],
  },
  {
    code: 'TC 6.1',
    stage: 'nha-tre',
    componentGroup: 'TC6',
    componentLabel: 'Chăm sóc sức khỏe và vệ sinh',
    category: 'health-hygiene',
    statement: 'Thực hiện được một số nề nếp trong sinh hoạt hằng ngày (ngủ đúng giờ, đi vệ sinh đúng nơi quy định...).',
    keywords: ['ngủ', 'vệ sinh', 'nề nếp', 'sức khỏe'],
  },
  {
    code: 'TC 6.2',
    stage: 'nha-tre',
    componentGroup: 'TC6',
    componentLabel: 'Chăm sóc sức khỏe và vệ sinh',
    category: 'health-hygiene',
    statement: 'Bước đầu thực hiện một số hành vi vệ sinh cá nhân với sự hỗ trợ (che miệng khi ho/hắt hơi, súc miệng, lau mặt/mũi, rửa tay...).',
    keywords: ['rửa tay', 'lau mặt', 'súc miệng', 'vệ sinh cá nhân', 'đánh răng'],
  },
  {
    code: 'TC 7.1',
    stage: 'nha-tre',
    componentGroup: 'TC7',
    componentLabel: 'Bảo đảm an toàn',
    category: 'safety',
    statement: 'Nhận biết được một số dấu hiệu cảnh báo nguy hiểm gần gũi.',
    keywords: ['an toàn', 'nguy hiểm', 'cảnh báo'],
  },
  {
    code: 'TC 7.2',
    stage: 'nha-tre',
    componentGroup: 'TC7',
    componentLabel: 'Bảo đảm an toàn',
    category: 'safety',
    statement: 'Tránh một số đồ vật, địa điểm nguy hiểm, không thực hiện hành động gây nguy hiểm khi được nhắc nhở.',
    keywords: ['an toàn', 'phòng tránh', 'nguy hiểm', 'tai nạn', 'không xô đẩy'],
  },
];

export const VERIFIED_YCCD_MAU_GIAO_PE: VerifiedYccdItem[] = [
  {
    code: 'TC 1.1',
    stage: 'mau-giao',
    componentGroup: 'TC1',
    componentLabel: 'Tham gia tích cực vào các hoạt động thể chất',
    category: 'participation',
    statement: 'Chủ động, hào hứng tham gia các hoạt động thể chất.',
    keywords: ['hào hứng', 'chủ động', 'tham gia', 'thể chất'],
  },
  {
    code: 'TC 1.2',
    stage: 'mau-giao',
    componentGroup: 'TC1',
    componentLabel: 'Tham gia tích cực vào các hoạt động thể chất',
    category: 'participation',
    statement: 'Cố gắng hoàn thành nhiệm vụ vận động, không bỏ cuộc khi gặp khó khăn.',
    keywords: ['kiên trì', 'hoàn thành', 'vượt khó', 'không bỏ cuộc'],
  },
  {
    code: 'TC 1.3',
    stage: 'mau-giao',
    componentGroup: 'TC1',
    componentLabel: 'Tham gia tích cực vào các hoạt động thể chất',
    category: 'participation',
    statement: 'Sẵn sàng phối hợp với nhóm bạn trong các hoạt động thể chất.',
    keywords: ['phối hợp', 'nhóm', 'trò chơi', 'đồng đội', 'hợp tác'],
  },
  {
    code: 'TC 1.4',
    stage: 'mau-giao',
    componentGroup: 'TC1',
    componentLabel: 'Tham gia tích cực vào các hoạt động thể chất',
    category: 'participation',
    statement: 'Tham gia hoạt động thể chất có mức độ thử thách phù hợp.',
    keywords: ['thử thách', 'cá thể hóa', 'mức độ', 'vượt chướng ngại vật'],
  },
  {
    code: 'TC 1.5',
    stage: 'mau-giao',
    componentGroup: 'TC1',
    componentLabel: 'Tham gia tích cực vào các hoạt động thể chất',
    category: 'participation',
    statement: 'Tìm kiếm cách khác nhau để thực hiện nhiệm vụ vận động.',
    keywords: ['khám phá', 'thử nghiệm', 'cách làm', 'điều chỉnh', 'giải quyết vấn đề'],
  },
  {
    code: 'TC 2.1',
    stage: 'mau-giao',
    componentGroup: 'TC2',
    componentLabel: 'Thích ứng với sự thay đổi',
    category: 'adaptation',
    statement: 'Chủ động đáp ứng khi có sự thay đổi về điều kiện, yêu cầu trong hoạt động thể chất và sinh hoạt.',
    keywords: ['thay đổi', 'tốc độ', 'hướng', 'hiệu lệnh', 'thích ứng'],
  },
  {
    code: 'TC 2.2',
    stage: 'mau-giao',
    componentGroup: 'TC2',
    componentLabel: 'Thích ứng với sự thay đổi',
    category: 'adaptation',
    statement: 'Dễ dàng tham gia hoạt động thể chất với nhóm bạn mới, trong môi trường mới.',
    keywords: ['môi trường mới', 'ngoài trời', 'nhóm mới'],
  },
  {
    code: 'TC 3.1',
    stage: 'mau-giao',
    componentGroup: 'TC3',
    componentLabel: 'Thực hiện các kỹ năng vận động thô',
    category: 'gross-locomotor',
    statement: 'Thực hiện vận động di chuyển trong các điều kiện, yêu cầu khác nhau, thể hiện khả năng kiểm soát vận động, giữ thăng bằng ổn định, tăng tốc độ và sức bền.',
    keywords: ['đi', 'chạy', 'bò', 'trườn', 'bật', 'nhảy', 'lò cò', 'dích dắc', 'thăng bằng', 'ghế thể dục', 'đường hẹp', 'qua vật cản', 'chụm tách', 'bật xa', 'bật sâu'],
  },
  {
    code: 'TC 3.2',
    stage: 'mau-giao',
    componentGroup: 'TC3',
    componentLabel: 'Thực hiện các kỹ năng vận động thô',
    category: 'gross-object',
    statement: 'Thực hiện vận động với dụng cụ, thiết bị và phối hợp với người khác: đập và bắt bóng bằng 2 tay; ném và bắt bóng với giáo viên khoảng cách tối thiểu 3m; ném trúng đích đứng xa 2m, cao 1,5m; đá bóng đang lăn; trèo lên và trèo xuống mô hình vận động.',
    keywords: ['ném', 'đích', 'tung', 'bắt', 'đập bóng', 'chuyền bóng', 'lăn bóng', 'đá bóng', 'trèo', 'thang', 'túi cát', 'vòng', 'dụng cụ'],
  },
  {
    code: 'TC 3.3',
    stage: 'mau-giao',
    componentGroup: 'TC3',
    componentLabel: 'Thực hiện các kỹ năng vận động thô',
    category: 'gross-stability',
    statement: 'Thực hiện vận động tại chỗ, thể hiện khả năng giữ thăng bằng tĩnh và kiểm soát cơ thể: đứng trên 1 chân tối thiểu 10 giây; xoay tròn tại chỗ và giữ thăng bằng khi dừng lại.',
    keywords: ['tại chỗ', 'thăng bằng', '1 chân', 'xoay tròn', 'bật tại chỗ', 'bật tách khép', 'tĩnh'],
  },
  {
    code: 'TC 3.4',
    stage: 'mau-giao',
    componentGroup: 'TC3',
    componentLabel: 'Thực hiện các kỹ năng vận động thô',
    category: 'gross-sequence',
    statement: 'Thực hiện liền mạch chuỗi 3–4 vận động.',
    keywords: ['liên hoàn', 'chuỗi', 'kết hợp', 'vượt chướng ngại vật', 'trạm'],
  },
  {
    code: 'TC 3.5',
    stage: 'mau-giao',
    componentGroup: 'TC3',
    componentLabel: 'Thực hiện các kỹ năng vận động thô',
    category: 'gross-daily',
    statement: 'Thực hiện thành thạo vận động thô trong các hoạt động sinh hoạt hằng ngày.',
    keywords: ['sinh hoạt', 'thể dục sáng', 'hằng ngày', 'lao động tự phục vụ'],
  },
  {
    code: 'TC 4.1',
    stage: 'mau-giao',
    componentGroup: 'TC4',
    componentLabel: 'Thực hiện các kỹ năng vận động tinh',
    category: 'fine-motor',
    statement: 'Thực hiện khéo léo các vận động tinh với đa dạng chất liệu, kích cỡ (cắt đường thẳng/cong, xâu, tết, cài, buộc, gấp, vẽ...) phối hợp tay – mắt nhịp nhàng.',
    keywords: ['vận động tinh', 'cắt', 'xâu', 'buộc', 'cài cúc', 'gấp', 'ngón tay', 'bàn tay'],
  },
  {
    code: 'TC 4.2',
    stage: 'mau-giao',
    componentGroup: 'TC4',
    componentLabel: 'Thực hiện các kỹ năng vận động tinh',
    category: 'fine-motor',
    statement: 'Sử dụng thành thạo, chủ động, độc lập vận động tinh trong sinh hoạt hằng ngày.',
    keywords: ['tự phục vụ', 'buộc dây giày', 'cài khuy', 'tự mặc'],
  },
  {
    code: 'TC 5.1',
    stage: 'mau-giao',
    componentGroup: 'TC5',
    componentLabel: 'Thực hành dinh dưỡng',
    category: 'nutrition',
    statement: 'Nhận biết các nhóm chất dinh dưỡng và thực phẩm có lợi, có hại cho sức khỏe.',
    keywords: ['dinh dưỡng', 'nhóm chất', 'thực phẩm', 'ăn uống'],
  },
  {
    code: 'TC 5.2',
    stage: 'mau-giao',
    componentGroup: 'TC5',
    componentLabel: 'Thực hành dinh dưỡng',
    category: 'nutrition',
    statement: 'Thực hiện hành vi văn minh trong ăn uống, ăn đa dạng thực phẩm và uống đủ nước.',
    keywords: ['ăn uống', 'văn minh', 'uống nước', 'dinh dưỡng'],
  },
  {
    code: 'TC 6.1',
    stage: 'mau-giao',
    componentGroup: 'TC6',
    componentLabel: 'Chăm sóc sức khỏe và vệ sinh',
    category: 'health-hygiene',
    statement: 'Thực hiện thuần thục các kỹ năng vệ sinh cá nhân (rửa tay bằng xà phòng, đánh răng, lau mặt, che miệng khi ho...).',
    keywords: ['vệ sinh', 'rửa tay', 'đánh răng', 'sức khỏe'],
  },
  {
    code: 'TC 6.2',
    stage: 'mau-giao',
    componentGroup: 'TC6',
    componentLabel: 'Chăm sóc sức khỏe và vệ sinh',
    category: 'health-hygiene',
    statement: 'Hiểu mối quan hệ giữa luyện tập thể dục, giữ gìn vệ sinh và phòng tránh bệnh tật.',
    keywords: ['luyện tập', 'phòng bệnh', 'sức khỏe', 'thể dục'],
  },
  {
    code: 'TC 7.1',
    stage: 'mau-giao',
    componentGroup: 'TC7',
    componentLabel: 'Bảo đảm an toàn',
    category: 'safety',
    statement: 'Nhận ra một số tình huống nguy hiểm và biết cách xử lý phù hợp để tự bảo vệ bản thân.',
    keywords: ['an toàn', 'nguy hiểm', 'phòng tránh', 'bảo vệ'],
  },
  {
    code: 'TC 7.2',
    stage: 'mau-giao',
    componentGroup: 'TC7',
    componentLabel: 'Bảo đảm an toàn',
    category: 'safety',
    statement: 'Thực hành các quy tắc bảo đảm an toàn trong vận động, vui chơi, sinh hoạt và giải thích được vì sao cần tuân thủ.',
    keywords: ['quy tắc an toàn', 'an toàn', 'giữ khoảng cách', 'không xô đẩy'],
  },
];

// =========================================================================
// 4. HỆ THỐNG HỒ SƠ ĐỘ TUỔI CHUẨN (NHÀ TRẺ 3-36 THÁNG | MẪU GIÁO 3-6 TUỔI | LỚP GHÉP)
// =========================================================================
export const PE_AGE_PROFILES: Record<AgeGroup, PEAgeProfile> = {
  '3-12-thang': {
    ageGroup: '3-12-thang',
    stage: 'nha-tre',
    label: 'Nhà trẻ 3 – 12 tháng',
    shortLabel: '3 – 12 tháng',
    subTitle: 'Nhà trẻ (3–12 tháng)',
    durationRange: '5 – 8 phút (linh hoạt theo hứng thú)',
    developmentalSequence: 'Cảm nhận → Phản ứng',
    actionVerbs: ['Chú ý', 'Phản ứng', 'Nhìn theo', 'Nhận ra'],
    motorCharacteristics: [
      'Cơ thể còn non yếu, cổ – lưng – tay chân đang trong giai đoạn hoàn thiện phản xạ và kiểm soát ban đầu.',
      'Vận động trọng tâm: lẫy, bò, trườn, ngồi vững, tập đứng vịn, đi men; cầm – nắm – thả đồ vật, với chạm và lăn bóng mềm có người lớn hỗ trợ.',
      'Khả năng chú ý rất ngắn; tổ chức theo phương châm chơi để tập kết hợp chăm sóc đáp ứng.',
    ],
    organizationMode: 'Chơi để tập kết hợp chăm sóc đáp ứng (4 hành động: Dành thời gian – Chạm – Giao tiếp – Dạy).',
    groupingRule: 'Chủ yếu cá nhân (1 cô – 1 trẻ) hoặc nhóm rất nhỏ 2–3 trẻ trên thảm xốp mềm.',
    repetitionAndIntensity: 'Mỗi trẻ thực hiện 2–3 lần nhẹ nhàng theo hứng thú; dừng ngay khi trẻ mệt, đói hoặc buồn ngủ.',
    teacherRole: 'Trực tiếp bế đỡ, chạm nhẹ âu yếm, làm mẫu trực quan chậm rãi, gọi tên trẻ và khích lệ bằng giọng ấm áp.',
    differentiationNote: 'Phân hóa trực tiếp theo mốc tháng tuổi của từng bé (bé mới biết lẫy/ngồi khác bé đã biết bò/đứng vịn).',
    suggestedTopics: [
      'Tập bò tới lấy đồ chơi phát ra âm thanh',
      'Tập trườn qua gối mềm lấy quả bóng',
      'Tập cầm, nắm và lăn quả bóng vải cùng cô',
      'Tập đứng vịn và bước đi men theo thanh vịn an toàn',
    ],
    prohibitedPractices: [
      'Tuyệt đối KHÔNG tổ chức thi đua thắng thua hay xếp hàng dài chờ đợi.',
      'Tuyệt đối KHÔNG dùng quy trình 5 bước tự khám phá – thảo luận kỹ thuật của mẫu giáo.',
      'Không ép buộc trẻ vận động quá sức hoặc đặt đồ vật nhỏ gây nguy cơ hóc dị vật.',
    ],
    referenceSource: 'QĐ 388/QĐ-BGDĐT (tr. 12–14), Chuyên đề 2 (tr. 42), Chuyên đề 3 (tr. 32–44)',
  },
  '12-18-thang': {
    ageGroup: '12-18-thang',
    stage: 'nha-tre',
    label: 'Nhà trẻ 12 – 18 tháng',
    shortLabel: '12 – 18 tháng',
    subTitle: 'Nhà trẻ (12–18 tháng)',
    durationRange: '8 – 12 phút',
    developmentalSequence: 'Phản ứng → Bắt chước',
    actionVerbs: ['Nhận biết', 'Chỉ', 'Gọi tên', 'Bắt chước'],
    motorCharacteristics: [
      'Trẻ bắt đầu biết đi chập chững hoặc đi vững hơn, thích di chuyển khám phá đồ vật gần gũi.',
      'Vận động trọng tâm: đi theo hướng thẳng, đi mang vật nhẹ, bò chui qua vật cản thấp, tập ném/lăn bóng đơn giản (chưa yêu cầu xa hay trúng đích), bước qua vạch thấp hoặc trèo bậc thấp có cô dìu đỡ.',
      'Học chủ yếu qua bắt chước trực tiếp động tác đơn giản và lời nói ngắn 2–4 từ.',
    ],
    organizationMode: 'Chơi để tập với đồ vật trực quan sinh động, động tác lặp lại đơn giản, khích lệ bằng tình cảm.',
    groupingRule: 'Cá nhân là chủ yếu kết hợp cặp/nhóm nhỏ 2–4 trẻ; không để trẻ chờ lượt lâu.',
    repetitionAndIntensity: 'Mỗi trẻ tập tối thiểu 2–3 lần; xen kẽ nghỉ ngắn và quan sát sắc mặt, nhịp thở.',
    teacherRole: 'Làm mẫu rõ ràng, chậm rãi, đứng sát hỗ trợ dìu tay/đỡ lưng khi cần, trò chuyện câu ngắn âu yếm.',
    differentiationNote: 'Trẻ đi chưa vững được cô dìu một tay hoặc rút ngắn khoảng cách; trẻ đi vững được tăng thêm vật cầm tay nhẹ.',
    suggestedTopics: [
      'Đi theo đường thẳng mang bóng về rổ',
      'Bò qua thảm mềm chui qua cổng thấp',
      'Lăn bóng nhẹ nhàng cùng cô',
      'Tập ném bóng bằng 1 tay về phía trước',
    ],
    prohibitedPractices: [
      'Không phân tích kỹ thuật dài dòng hay hỏi câu hỏi trừu tượng.',
      'Không chia tổ thi đua tính điểm căng thẳng.',
      'Không áp dụng cự ly đích của trẻ 24–36 tháng hoặc mẫu giáo.',
    ],
    referenceSource: 'QĐ 388/QĐ-BGDĐT (tr. 12–14), Chuyên đề 2 (tr. 42), Chuyên đề 3 (tr. 33–44)',
  },
  '18-24-thang': {
    ageGroup: '18-24-thang',
    stage: 'nha-tre',
    label: 'Nhà trẻ 18 – 24 tháng',
    shortLabel: '18 – 24 tháng',
    subTitle: 'Nhà trẻ nhỏ',
    durationRange: '10 – 15 phút',
    developmentalSequence: 'Phản ứng → Bắt chước → Tập làm theo',
    actionVerbs: ['Nhận biết', 'Chỉ', 'Gọi tên', 'Bắt chước'],
    motorCharacteristics: [
      'Trẻ đi vững hơn, bắt đầu chạy chậm, thích bò chui, bước qua vật cản thấp, lăn/ném bóng bằng 1 tay và đá quả bóng đứng yên.',
      'Vốn từ đang mở rộng nhanh; phản ứng tích cực với bài hát ngắn, âm thanh vui tai và trò chơi bắt chước con vật.',
      'Cần hướng dẫn trực quan cụ thể, lặp lại nhiều lần và động viên kịp thời.',
    ],
    organizationMode: 'Học qua bắt chước trực quan, đa giác quan và trò chơi vận động đơn giản, nhẹ nhàng.',
    groupingRule: 'Cá nhân kết hợp nhóm nhỏ 3–5 trẻ; cả nhóm chỉ dùng khi khởi động và BTPTC đơn giản.',
    repetitionAndIntensity: 'Mỗi trẻ thực hiện 2–3 lần công bằng; cường độ vừa sức, không gây mệt mỏi.',
    teacherRole: 'Làm mẫu trực quan chuẩn xác, hướng dẫn ngắn gọn, đứng gần bảo hiểm an toàn và khích lệ từng trẻ.',
    differentiationNote: 'Hỗ trợ cầm tay/làm cùng với trẻ nhút nhát; tăng nhẹ khoảng cách hoặc thêm chướng ngại vật mềm cho trẻ nhanh nhẹn.',
    suggestedTopics: [
      'Đi trong đường hẹp',
      'Bò chui qua cổng thể dục',
      'Tung và lăn bóng cùng cô',
      'Bước qua vật cản thấp (cao 5–8cm)',
      'Đá bóng đứng yên về phía trước',
    ],
    prohibitedPractices: [
      'Không áp đặt quy trình 5 bước khám phá – tự thảo luận kỹ thuật của mẫu giáo.',
      'Không dùng câu hỏi phân loại bậc tư duy phức tạp hay thi đua thắng thua gay gắt.',
    ],
    referenceSource: 'QĐ 388/QĐ-BGDĐT (tr. 12–14), Chuyên đề 2 (tr. 42), Chuyên đề 3 (tr. 33–44)',
  },
  '24-36-thang': {
    ageGroup: '24-36-thang',
    stage: 'nha-tre',
    label: 'Nhà trẻ 24 – 36 tháng',
    shortLabel: '24 – 36 tháng',
    subTitle: 'Nhà trẻ lớn',
    durationRange: '12 – 15 phút',
    developmentalSequence: 'Bắt chước → Thực hiện (đạt chuẩn cuối tuổi nhà trẻ)',
    actionVerbs: ['Gọi tên', 'Phân biệt', 'Lựa chọn', 'Làm theo'],
    motorCharacteristics: [
      'Hoàn thiện các vận động cơ bản cuối độ tuổi nhà trẻ theo QĐ 388: đi/chạy đổi hướng – tốc độ – địa hình, bò qua chướng ngại vật, bật tiến về phía trước bằng 2 chân, bật tại chỗ.',
      'Vận động với dụng cụ: di chuyển mang vật, ném xa bằng 1 tay, ném trúng đích ngang tối thiểu 1,2m, tung bắt bóng với cô khoảng cách tối thiểu 1,2m, đá trúng bóng đứng yên, trèo mô hình có hỗ trợ.',
      'Thích được cô giao việc nhỏ và khen ngợi; hiểu được luật trò chơi vận động đơn giản.',
    ],
    organizationMode: 'Chơi để tập kết hợp trải nghiệm trực quan; quy trình 3 phần chuẩn Nhà trẻ (Khởi động – Trọng động – Hồi tĩnh).',
    groupingRule: 'Cá nhân và nhóm nhỏ 4–6 trẻ luân phiên liên tục; cả nhóm cho Khởi động, BTPTC và Hồi tĩnh.',
    repetitionAndIntensity: 'Mỗi trẻ thực hiện tối thiểu 2–3 lần VĐCB; TCVĐ vui tươi 2–3 lượt, không nặng thành tích.',
    teacherRole: 'Tổ chức linh hoạt, làm mẫu rõ ràng ngắn gọn, quan sát sát sao, hỗ trợ cá nhân hóa kịp thời.',
    differentiationNote: 'Bố trí 2 vạch khoảng cách (ví dụ 1,0m cho trẻ mới tập và 1,2–1,5m cho trẻ vững) để mọi trẻ đều thành công.',
    suggestedTopics: [
      'Bật tiến về phía trước bằng cả 2 chân',
      'Ném trúng đích ngang (khoảng cách 1,2m)',
      'Tung và bắt bóng với cô (khoảng cách 1,2m)',
      'Bò qua chướng ngại vật',
      'Đi, chạy thay đổi tốc độ theo hiệu lệnh',
      'Đá trúng vào quả bóng đứng yên',
    ],
    prohibitedPractices: [
      'Không máy móc áp dụng cấu trúc 5 bước thảo luận kỹ thuật của Mẫu giáo cho trẻ 24–36 tháng.',
      'Không xếp loại, so sánh hay phê bình trẻ trước lớp.',
    ],
    referenceSource: 'QĐ 388/QĐ-BGDĐT (tr. 12–14), Chuyên đề 2 (tr. 42), Chuyên đề 3 (tr. 36–44)',
  },
  '3-4-tuoi': {
    ageGroup: '3-4-tuoi',
    stage: 'mau-giao',
    label: 'Mẫu giáo 3 – 4 tuổi',
    shortLabel: '3 – 4 tuổi',
    subTitle: 'Mẫu giáo bé',
    durationRange: '20 – 25 phút',
    developmentalSequence: 'Nhận biết → Thực hiện (có sự hướng dẫn, hỗ trợ trực tiếp của giáo viên)',
    actionVerbs: ['Nhận biết', 'Mô tả đơn giản', 'So sánh đơn giản', 'Thực hiện theo hướng dẫn'],
    motorCharacteristics: [
      'Chuyển từ giai đoạn nhà trẻ lên mẫu giáo: vận động linh hoạt hơn nhưng khả năng kiểm soát và chú ý có chủ định còn đang hình thành.',
      'Vận động phù hợp: đi đường hẹp/đi bước qua vật cản, chạy thay đổi tốc độ, bò trong đường hẹp/chui cổng, bật tại chỗ/bật qua vạch 20–25cm, tung bắt bóng với cô 1,5–2m, ném trúng đích ngang 1,5m.',
      'Học hiệu quả khi có tình huống vui gần gũi, trải nghiệm ngắn và sự gợi mở trực tiếp của cô.',
    ],
    organizationMode: 'Tiếp cận năng lực mức độ ban đầu (MD4): tạo tình huống có ý nghĩa -> trẻ thử thực hiện -> chia sẻ ngắn -> cô chuẩn hóa làm mẫu -> thực hành phân hóa 2 mức -> TCVĐ vui -> hồi tĩnh & tự đánh giá.',
    groupingRule: 'Nhóm nhỏ (2 hàng hoặc 2–3 nhóm thử thách), tránh chờ lượt quá lâu; khích lệ hơn là thi đua thắng thua.',
    repetitionAndIntensity: 'Mỗi trẻ thực hiện VĐCB 3–4 lần (từ thử nghiệm đến luyện tập); TCVĐ 2–3 lần vừa sức.',
    teacherRole: 'Thiết kế tình huống trực quan gần gũi, khuyến khích trẻ thử nghiệm, đặt câu hỏi ngắn gọn 1 ý, làm mẫu chuẩn và hỗ trợ trực tiếp.',
    differentiationNote: 'Thiết kế 2 mức thử thách (mức cơ bản và mức mở rộng nhẹ về khoảng cách hoặc kích thước dụng cụ) để trẻ lựa chọn.',
    suggestedTopics: [
      'Đi trong đường hẹp giữ thăng bằng',
      'Bật tại chỗ và bật qua vạch kẻ 20–25cm',
      'Ném trúng đích ngang (khoảng cách 1,5m)',
      'Bò chui qua cổng thể dục',
      'Tung và bắt bóng với cô',
    ],
    prohibitedPractices: [
      'Không làm mẫu áp đặt rập khuôn ngay từ phút đầu mà bỏ qua cơ hội trẻ thử trải nghiệm.',
      'Không hiển thị nhãn "Bậc 1", "Bậc 2", "Bậc 3", "Bậc 4" hay tiêu đề phân loại trước câu hỏi.',
      'Không sao chép nguyên văn tình huống mẫu của bài khác.',
    ],
    referenceSource: 'QĐ 388/QĐ-BGDĐT (tr. 36–38), Chuyên đề 2 (tr. 42), Chuyên đề 4 (tr. 42–55)',
  },
  '4-5-tuoi': {
    ageGroup: '4-5-tuoi',
    stage: 'mau-giao',
    label: 'Mẫu giáo 4 – 5 tuổi',
    shortLabel: '4 – 5 tuổi',
    subTitle: 'Mẫu giáo nhỡ',
    durationRange: '25 – 30 phút',
    developmentalSequence: 'Thực hiện → Vận dụng trong tình huống quen thuộc (có gợi ý khi cần)',
    actionVerbs: ['So sánh', 'Phân loại', 'Giải thích đơn giản', 'Thực hành và điều chỉnh'],
    motorCharacteristics: [
      'Khả năng phối hợp tay – chân – mắt và giữ thăng bằng phát triển rõ rệt; thích khám phá, so sánh cách làm và hợp tác nhóm nhỏ.',
      'Vận động phù hợp: đi thăng bằng trên ghế thể dục, chạy đổi hướng qua vật chuẩn, bò dích dắc qua 5 điểm, bật xa 35–40cm, bật liên tục qua 4–5 vòng, ném trúng đích ngang/đứng xa 1,5–1,8m, đập và bắt bóng tại chỗ.',
      'Có thể tự nhận xét cách làm của mình và bạn bằng lời diễn đạt đơn giản.',
    ],
    organizationMode: 'Tiếp cận năng lực theo CĐ 4 (5 bước): Tình huống học tập -> Khám phá & tự thử nghiệm -> Chia sẻ & cô chuẩn hóa kỹ thuật -> Thực hành cá thể hóa đa mức & TCVĐ có ý nghĩa -> Tự đánh giá & Hồi tĩnh.',
    groupingRule: 'Chia 2–3 nhóm nhỏ thực hành song song với 2–3 mức độ thử thách để tăng mật độ vận động và tính chủ động.',
    repetitionAndIntensity: 'Mỗi trẻ thực hiện 4–5 lần VĐCB với độ khó tăng dần theo lựa chọn; TCVĐ phối hợp nhóm 3 lần.',
    teacherRole: 'Người thiết kế tình huống, quan sát quá trình, đặt câu hỏi gợi mở nguyên nhân (tại sao chưa trúng/chưa vững), chuẩn hóa kỹ thuật ngắn gọn và thúc đẩy hợp tác.',
    differentiationNote: 'Bố trí 2–3 mức độ (khoảng cách gần – vừa – xa hoặc vật cản thấp – vừa – cao, bóng to – bóng vừa) cho trẻ tự chọn và điều chỉnh.',
    suggestedTopics: [
      'Bật xa 35–40cm',
      'Đi thăng bằng trên ghế thể dục',
      'Ném trúng đích nằm ngang (khoảng cách 1,5–1,8m)',
      'Bò dích dắc qua 5 điểm chuẩn',
      'Đập và bắt bóng tại chỗ bằng 2 tay',
    ],
    prohibitedPractices: [
      'Không dạy áp đặt "cô làm mẫu trước -> trẻ bắt chước y hệt" ngay đầu Bước 2.',
      'Không gắn nhãn "Bậc 1–4" hay tiêu đề phân loại trước câu hỏi.',
      'Không đặt nặng thắng thua làm mất tinh thần hợp tác.',
    ],
    referenceSource: 'QĐ 388/QĐ-BGDĐT (tr. 36–38), Chuyên đề 2 (tr. 42), Chuyên đề 4 (tr. 42–55)',
  },
  '5-6-tuoi': {
    ageGroup: '5-6-tuoi',
    stage: 'mau-giao',
    label: 'Mẫu giáo 5 – 6 tuổi',
    shortLabel: '5 – 6 tuổi',
    subTitle: 'Mẫu giáo lớn',
    durationRange: '30 – 35 phút',
    developmentalSequence: 'Vận dụng → Tự chủ (đạt chuẩn cuối độ tuổi mẫu giáo)',
    actionVerbs: ['Vận dụng', 'Suy luận đơn giản', 'Giải quyết tình huống', 'Tự điều chỉnh và phối hợp'],
    motorCharacteristics: [
      'Đạt chuẩn YCCĐ cuối độ tuổi mẫu giáo theo QĐ 388: kiểm soát vận động và giữ thăng bằng ổn định (đứng 1 chân >= 10 giây, xoay tròn giữ thăng bằng), thực hiện chuỗi 3–4 vận động liên hoàn.',
      'Vận động với dụng cụ đạt chuẩn: đập và bắt bóng 2 tay, ném và bắt bóng với GV >= 3m, ném trúng đích đứng xa 2m cao 1,5m, đá bóng đang lăn, trèo lên xuống mô hình vận động.',
      'Chủ động đề xuất phương án, tìm nhiều cách khác nhau để thực hiện nhiệm vụ vận động, tự đánh giá và nhận xét bạn tích cực.',
    ],
    organizationMode: 'Tiếp cận năng lực bậc cao theo CĐ 4 (5 bước): Tình huống vấn đề mở -> Thử nghiệm tìm cách làm tối ưu -> Trẻ phân tích chia sẻ & cô chốt kỹ thuật -> Thực hành cá thể hóa 3 mức + TCVĐ vận dụng chuỗi/hợp tác -> Tự đánh giá, chia sẻ kinh nghiệm & Hồi tĩnh.',
    groupingRule: 'Nhóm nhỏ 3–4 nhóm hoặc 3 trạm/mức thử thách tự chọn; phát huy vai trò nhóm trưởng và phối hợp đồng đội.',
    repetitionAndIntensity: 'Mỗi trẻ thực hiện 4–6 lần VĐCB với thử thách nâng dần; TCVĐ vận dụng đòi hỏi phối hợp và chiến thuật nhẹ.',
    teacherRole: 'Định hướng nhiệm vụ mở, khơi gợi trẻ suy luận về tư thế – lực – hướng, quan sát đánh giá quá trình, tạo cơ hội cho trẻ tự điều chỉnh và tự đánh giá.',
    differentiationNote: 'Bố trí 3 mức thử thách rõ rệt (ví dụ 1,5m – 2m – 2,5m hoặc đích rộng – chuẩn – nhỏ, hoặc chuỗi 2–3–4 vận động) để trẻ tự đánh giá năng lực và lựa chọn.',
    suggestedTopics: [
      'Ném trúng đích thẳng đứng (xa 2m, cao 1,5m)',
      'Bật chụm và tách chân qua 7 ô',
      'Đập và bắt bóng bằng 2 tay kết hợp di chuyển',
      'Bật xa 40–50cm và vượt chướng ngại vật liên hoàn',
      'Đá bóng đang lăn vào cầu môn',
      'Đi thăng bằng trên ghế thể dục có mang vật trên đầu',
    ],
    prohibitedPractices: [
      'Không sao chép rập khuôn giáo án ví dụ "Đội cứu hộ chuyển lương thực" cho mọi bài dạy khác.',
      'Không hiển thị nhãn "Bậc 1", "Bậc 2", "Bậc 3", "Bậc 4" hay tiêu đề phân loại trước câu hỏi.',
      'Không biến giờ học thành cuộc thi thắng thua căng thẳng.',
    ],
    referenceSource: 'QĐ 388/QĐ-BGDĐT (tr. 36–38), Chuyên đề 2 (tr. 42), Chuyên đề 4 (tr. 42–55)',
  },
  'lop-ghep': {
    ageGroup: 'lop-ghep',
    stage: 'lop-ghep',
    label: 'Lớp ghép đa độ tuổi',
    shortLabel: 'Lớp ghép',
    subTitle: 'Đa độ tuổi',
    durationRange: '20 – 35 phút (linh hoạt phân hóa)',
    developmentalSequence: 'Mạch chung – Phân hóa yêu cầu theo từng độ tuổi hiện có trong lớp',
    actionVerbs: ['Làm theo (nhóm nhỏ)', 'Thực hiện có gợi ý (nhóm nhỡ)', 'Vận dụng tự chủ & hỗ trợ em (nhóm lớn)'],
    motorCharacteristics: [
      'Cùng một mạch hoạt động vận động chung nhưng phân tầng rõ cự ly, độ cao vật cản, kích thước dụng cụ và số lần lặp lại cho từng độ tuổi có trong lớp ghép.',
      'Nếu lớp ghép có trẻ Nhà trẻ (2 tuổi): tuyệt đối giảm cường độ, cho trẻ 2 tuổi nghỉ sớm/chơi góc vận động nhẹ và có cô trực tiếp hỗ trợ an toàn.',
      'Phát huy vai trò anh chị lớn làm mẫu, cổ vũ và hỗ trợ em nhỏ giữ an toàn.',
    ],
    organizationMode: 'Hoạt động chung kết hợp chia nhóm phân hóa theo độ tuổi và năng lực (giữ nguyên toàn bộ cấu trúc Lớp ghép hiện có của ứng dụng).',
    groupingRule: 'Khởi động & Hồi tĩnh chung toàn lớp; Trọng tâm/Thực hành chia trạm hoặc vạch chuẩn phân hóa theo từng độ tuổi.',
    repetitionAndIntensity: 'Nhóm tuổi nhỏ 2–3 lần nhẹ nhàng; nhóm tuổi lớn 4–5 lần với yêu cầu nâng cao hơn.',
    teacherRole: 'Điều phối linh hoạt giữa các nhóm tuổi, ưu tiên hỗ trợ trực tiếp nhóm nhỏ tuổi hơn, giao vai trò dẫn dắt/hỗ trợ cho trẻ lớn.',
    differentiationNote: 'Bắt buộc ghi rõ phân hóa mục tiêu, vạch chuẩn/dụng cụ và câu hỏi đúng với các độ tuổi đã chọn trong hình thức Lớp ghép.',
    suggestedTopics: [
      'Bật về phía trước (phân hóa cự ly theo độ tuổi)',
      'Ném trúng đích (phân hóa khoảng cách 1,2m – 1,5m – 2m)',
      'Đi trong đường hẹp / đi thăng bằng trên vạch chuẩn',
      'Bò chui qua cổng kết hợp vượt chướng ngại vật',
    ],
    prohibitedPractices: [
      'Không đưa độ tuổi không có trong lớp ghép vào mục tiêu hay tiến trình.',
      'Không áp chung một khoảng cách/cường độ nặng của trẻ 5–6 tuổi lên trẻ 2–3 tuổi.',
      'Không hiển thị nhãn "Bậc 1–4" trước câu hỏi.',
    ],
    referenceSource: 'QĐ 388/QĐ-BGDĐT, Chuyên đề 3 & 4 (2026), Quy tắc Lớp ghép của ứng dụng',
  },
};

// =========================================================================
// 5. QUY TRÌNH TỔ CHỨC THEO DẠNG HOẠT ĐỘNG (TÁCH BIỆT NHÀ TRẺ vs MẪU GIÁO)
// =========================================================================
export const PE_ACTIVITY_FORMS: Record<PEActivityForm, PEActivityFormBlueprint> = {
  'hoat-dong-hoc': {
    form: 'hoat-dong-hoc',
    label: 'Hoạt động học Thể chất',
    shortDesc: 'Nhà trẻ: 3 phần chuẩn CĐ 3 (Khởi động – Trọng động – Hồi tĩnh) | Mẫu giáo: 5 bước tiếp cận năng lực CĐ 4',
    nhaTreSteps: [
      'Phần 1. Khởi động',
      'Phần 2. Trọng động',
      'Phần 3. Hồi tĩnh',
    ] as const,
    nhaTreGuidance: [
      'Phần 1. Khởi động: Tạo tâm thế vui vẻ, thu hút sự chú ý, chuẩn bị cơ thể nhẹ nhàng bằng đi/chạy chậm hoặc mô phỏng quen thuộc; kết hợp kiểm tra trang phục, sức khỏe an toàn.',
      'Phần 2. Trọng động gồm 3 nội dung liền mạch: (a) Bài tập phát triển chung (BTPTC) đơn giản gắn hình ảnh bắt chước tác động nhóm cơ hỗ trợ VĐCB; (b) Vận động cơ bản (VĐCB) — cô làm mẫu trực quan rõ ràng, tổ chức cho mọi trẻ tập công bằng 2–3 lần theo khả năng, cô dìu/hỗ trợ cá nhân linh hoạt; (c) Trò chơi vận động (TCVĐ) luật rất đơn giản, mọi trẻ đều được tham gia, không gây quá sức và không nặng thành tích.',
      'Phần 3. Hồi tĩnh: Hoạt động nhẹ nhàng thư giãn, hít thở sâu, ổn định cơ thể, kết thúc vui vẻ và khích lệ trẻ bằng cử chỉ âu yếm.',
    ],
    nhaTreSource: 'Chuyên đề 3 (MD3), mục 3.1.2, tr. 39–40',
    mauGiaoSteps: [
      'Bước 1. Khởi động – Tạo tình huống học tập',
      'Bước 2. Khám phá – Trải nghiệm nhiệm vụ vận động',
      'Bước 3. Chia sẻ – hình thành cách thực hiện',
      'Bước 4. Luyện tập – Vận dụng',
      'Bước 5. Hồi tĩnh – Đánh giá',
    ] as const,
    mauGiaoGuidance: [
      'Bước 1. Khởi động – Tạo tình huống học tập: Kiểm tra sức khỏe/trang phục an toàn; đi, chạy kết hợp các kiểu đi, khởi động các khớp theo nhạc (kết hợp ngắn gọn BTPTC làm nóng nhóm cơ trọng tâm nếu phù hợp); đặt tình huống học tập có ý nghĩa gắn trực tiếp với đề tài (KHÔNG nói khô khan "Hôm nay cô dạy các con..." và KHÔNG sao chép nguyên văn tình huống mẫu của đề tài khác), đặt câu hỏi gợi mở để trẻ suy nghĩ cách giải quyết.',
      'Bước 2. Khám phá – Trải nghiệm nhiệm vụ vận động: Tập ngắn BTPTC bổ trợ đúng nhóm cơ của đề tài (hoặc nối tiếp từ khởi động) -> Giao nhiệm vụ vận động rõ ràng -> Mời trẻ tự thử thực hiện theo cách của mình (KHÔNG làm mẫu áp đặt ngay từ đầu) -> Giáo viên quan sát cách trẻ thao tác, đặt câu hỏi gợi mở về tư thế, hướng nhìn, lực đẩy/ném và nguyên nhân chưa đạt.',
      'Bước 3. Chia sẻ – hình thành cách thực hiện: Mời trẻ chia sẻ cách làm hiệu quả, điểm làm tốt và điều cần điều chỉnh -> Giáo viên đặt câu hỏi ngắn gọn trình bày trực tiếp bằng dấu gạch đầu dòng (KHÔNG ghi nhãn Bậc 1–4 hay phân loại) -> Sau đó giáo viên mới làm mẫu và chuẩn hóa kỹ thuật cốt lõi ngắn gọn, rõ ràng.',
      'Bước 4. Luyện tập – Vận dụng: Chia nhóm nhỏ thực hành song song với nhiều mức độ thử thách/cá thể hóa (khoảng cách, độ cao, kích thước dụng cụ) để trẻ tự chọn mức phù hợp và tự điều chỉnh; tổ chức trò chơi vận động gắn tình huống có ý nghĩa, khuyến khích hợp tác và không đặt nặng thắng thua.',
      'Bước 5. Hồi tĩnh – Đánh giá: Cho trẻ đi nhẹ nhàng, hít thở sâu, thả lỏng tay vai chân hồi tĩnh theo nhạc êm dịu -> Trẻ tự đánh giá kết quả, chia sẻ kinh nghiệm, nhận xét bạn tích cực -> Giáo viên ghi nhận sự tiến bộ, nhắc vệ sinh/uống nước và thu dọn dụng cụ an toàn.',
    ],
    mauGiaoSource: 'Chuyên đề 4 (MD4), mục 5.1.2, tr. 48–52',
  },
  'hoat-dong-choi': {
    form: 'hoat-dong-choi',
    label: 'Hoạt động chơi phát triển Thể chất',
    shortDesc: 'Nhà trẻ: 4 bước chuẩn CĐ 3 | Mẫu giáo: 5 bước chuẩn CĐ 4 (lập kế hoạch – chơi – mở rộng – đánh giá)',
    nhaTreSteps: [
      'Bước 1. Ổn định và tạo hứng thú chơi',
      'Bước 2. Hướng dẫn, gợi mở ý tưởng chơi',
      'Bước 3. Mở rộng tình huống chơi',
      'Bước 4. Chia sẻ và kết thúc',
    ] as const,
    nhaTreGuidance: [
      'Bước 1. Ổn định và tạo hứng thú chơi: Tạo không khí ấm áp, thu hút trẻ tới góc/sân chơi vận động an toàn, gợi mở hứng thú với đồ chơi vận động (bóng, vòng, đường đi mềm, chướng ngại vật thấp).',
      'Bước 2. Hướng dẫn, gợi mở ý tưởng chơi: Cô cùng chơi với trẻ, làm mẫu thao tác đơn giản, khích lệ trẻ tự cầm nắm, di chuyển, thử nghiệm với dụng cụ theo khả năng.',
      'Bước 3. Mở rộng tình huống chơi: Đưa thêm 1 biến thể nhẹ nhàng (đổi màu bóng, đổi hướng lăn, thêm bạn chơi cùng) phù hợp hứng thú và thể lực trẻ, bảo đảm an toàn.',
      'Bước 4. Chia sẻ và kết thúc: Thả lỏng cơ thể nhẹ nhàng, khen ngợi cảm xúc tích cực của từng trẻ, cùng cô cất đồ chơi và rửa tay.',
    ],
    nhaTreSource: 'Chuyên đề 3 (MD3), tr. 23–24 & tr. 41',
    mauGiaoSteps: [
      'Bước 1. Gợi hứng thú – Hình thành và lựa chọn ý tưởng chơi',
      'Bước 2. Thoả thuận – Lập kế hoạch chơi',
      'Bước 3. Thực hiện hoạt động chơi',
      'Bước 4. Mở rộng và phát triển trò chơi',
      'Bước 5. Chia sẻ – Đánh giá – Kết thúc chơi',
    ] as const,
    mauGiaoGuidance: [
      'Bước 1. Gợi hứng thú – Hình thành và lựa chọn ý tưởng chơi: Khởi động nhẹ, giới thiệu môi trường vận động đa dạng học liệu mở và gợi ý để trẻ nảy sinh, lựa chọn ý tưởng chơi.',
      'Bước 2. Thoả thuận – Lập kế hoạch chơi: Trẻ tự chọn nhóm chơi, vai chơi, dụng cụ, thỏa thuận cách chơi và quy tắc giữ an toàn trên sân.',
      'Bước 3. Thực hiện hoạt động chơi: Trẻ chủ động thực hiện trò chơi vận động theo kế hoạch; giáo viên quan sát, hỗ trợ theo mức độ khi trẻ cần và bao quát an toàn.',
      'Bước 4. Mở rộng và phát triển trò chơi: Gợi ý trẻ kết nối nhóm chơi, nâng dần mức thử thách hoặc sáng tạo thêm luật chơi/chướng ngại vật mới phù hợp.',
      'Bước 5. Chia sẻ – Đánh giá – Kết thúc chơi: Hồi tĩnh thả lỏng, trẻ chia sẻ cảm xúc và cách chơi sáng tạo của nhóm, giáo viên ghi nhận tiến bộ và cùng trẻ thu dọn đồ dùng.',
    ],
    mauGiaoSource: 'Chuyên đề 4 (MD4), tr. 26–28 & tr. 53',
  },
  'sinh-hoat-hang-ngay': {
    form: 'sinh-hoat-hang-ngay',
    label: 'Tích hợp chế độ sinh hoạt hằng ngày',
    shortDesc: 'Thể dục sáng, vận động ngoài trời, chăm sóc vệ sinh – dinh dưỡng – an toàn theo CĐ 3, CĐ 4 & CĐ 5',
    nhaTreSteps: [
      'Phần 1. Đón trẻ & Khởi động thể dục sáng nhẹ nhàng',
      'Phần 2. Thực hành vận động và chăm sóc – vệ sinh trong sinh hoạt',
      'Phần 3. Thư giãn, theo dõi sức khỏe và trao đổi phụ huynh',
    ] as const,
    nhaTreGuidance: [
      'Phần 1: Đón trẻ âu yếm, kiểm tra tình trạng sức khỏe buổi sáng; tổ chức thể dục sáng ngắn gọn (3–5 phút) theo nhạc vui nhẹ nhàng.',
      'Phần 2: Tích hợp vận động thô/tinh phù hợp trong dạo chơi ngoài trời, giờ ăn (tự xúc/cầm cốc có hỗ trợ), vệ sinh (rửa tay, lau mặt) và rèn nề nếp an toàn.',
      'Phần 3: Thư giãn nhẹ, ghi nhận tình trạng sức khỏe – ăn – ngủ – cảm xúc của từng trẻ để điều chỉnh và trao đổi với phụ huynh.',
    ],
    nhaTreSource: 'Chuyên đề 3 (MD3), tr. 42–44 & Chuyên đề 5 (MD5)',
    mauGiaoSteps: [
      'Bước 1. Khởi động – Thể dục sáng tạo năng lượng tích cực',
      'Bước 2. Trải nghiệm vận động ngoài trời và trò chơi tự do',
      'Bước 3. Thực hành dinh dưỡng, vệ sinh và kỹ năng tự phục vụ',
      'Bước 4. Vận động nhẹ buổi chiều và củng cố kỹ năng an toàn',
      'Bước 5. Hồi tĩnh – Đánh giá quá trình và phối hợp phụ huynh',
    ] as const,
    mauGiaoGuidance: [
      'Bước 1: Đón trẻ, kiểm tra sức khỏe; tổ chức thể dục sáng linh hoạt (theo nhạc, câu chuyện vận động, yoga trẻ em, mô phỏng động vật).',
      'Bước 2: Hoạt động ngoài trời kết hợp vận động có chủ đích, trò chơi vận động dân gian và chơi tự do với thiết bị sân trường bảo đảm an toàn.',
      'Bước 3: Thực hành rửa tay 6 bước, văn minh ăn uống, nhận biết thực phẩm có lợi, ngủ đúng giờ và kỹ năng tự phục vụ.',
      'Bước 4: Vận động nhẹ sau ngủ dậy, trò chơi củng cố thể lực và xử lý tình huống bảo đảm an toàn.',
      'Bước 5: Thả lỏng nhẹ nhàng, trẻ tự chia sẻ điều làm được trong ngày; cô ghi nhận tiến bộ và trao đổi với gia đình.',
    ],
    mauGiaoSource: 'Chuyên đề 4 (MD4), tr. 54–55 & Chuyên đề 5 (MD5)',
  },
};

// =========================================================================
// 6. PHƯƠNG PHÁP TỔ CHỨC ĐẶC TRƯNG (NHÀ TRẺ vs MẪU GIÁO)
// =========================================================================
export const PE_METHODS_BY_STAGE = {
  'nha-tre': [
    'Phương pháp giáo dục bằng tình cảm và khích lệ: Tương tác gần gũi, âu yếm, động viên từng cố gắng nhỏ, tuyệt đối không ép buộc hay so sánh.',
    'Phương pháp giáo dục đa giác quan: Kết hợp nhìn mẫu trực quan, nghe âm thanh/nhịp nhạc nhẹ, chạm vật thật mềm mại an toàn.',
    'Phương pháp chăm sóc đáp ứng (4 hành động): Dành thời gian – Chạm nhẹ âu yếm – Giao tiếp câu ngắn ấm áp – Dạy thông qua chơi.',
    'Phương pháp làm mẫu trực quan và lặp lại: Động tác ngắn gọn, rõ ràng, lặp lại 2–3 lần vừa sức; cô hỗ trợ dìu đỡ cá nhân kịp thời.',
  ],
  'mau-giao': [
    'Lấy trẻ làm trung tâm & Học qua chơi và trải nghiệm: Gắn vận động vào tình huống có ý nghĩa thay vì áp đặt khô cứng.',
    'Tăng cường trải nghiệm – giải quyết vấn đề: Quan sát → Thử nghiệm theo cách của trẻ → Chia sẻ → Cô chuẩn hóa làm mẫu ngắn gọn → Thực hành và tự điều chỉnh.',
    'Cá thể hóa hoạt động vận động: Thiết kế 2–3 mức độ thử thách (khoảng cách, độ cao, kích cỡ dụng cụ) để trẻ tự lựa chọn phù hợp năng lực.',
    'Khích lệ, phản hồi theo quá trình và hợp tác nhóm: Ghi nhận nỗ lực và tiến bộ cá nhân, khuyến khích trẻ hỗ trợ bạn, không đặt nặng thắng thua.',
  ],
} as const;

// =========================================================================
// 7. QUAN SÁT VÀ ĐÁNH GIÁ (NHÀ TRẺ CĐ 3 vs MẪU GIÁO CĐ 4)
// =========================================================================
export const PE_ASSESSMENT_BY_STAGE = {
  'nha-tre': {
    title: 'Đánh giá quá trình Nhà trẻ (Chuyên đề 3, tr. 76–82)',
    principles: [
      'Không kiểm tra, không xếp loại, không so sánh trẻ này với trẻ khác.',
      'Quan sát thường xuyên 3 nội dung: (1) Tình trạng sức khỏe – thể lực; (2) Trạng thái cảm xúc, thái độ, hứng thú; (3) Biểu hiện kỹ năng vận động trong hoạt động.',
      'Quy trình 3 bước: Quan sát/thu thập minh chứng → Ghi chép ngắn gọn → Xử lý và điều chỉnh kịp thời cường độ, cách hỗ trợ.',
    ],
    criteria: [
      '- Tình trạng sức khỏe và mức độ thích nghi: Sắc mặt, nhịp thở, độ bền khi tham gia hoạt động; không có dấu hiệu mệt mỏi hay quá sức.',
      '- Cảm xúc và thái độ: Trẻ vui vẻ, hào hứng, cảm thấy an toàn và sẵn sàng tương tác cùng cô, bạn.',
      '- Biểu hiện kỹ năng vận động: Mức độ thực hiện vận động theo khả năng (tự thực hiện được / thực hiện khi có cô hỗ trợ) để điều chỉnh hoạt động tiếp theo.',
    ],
  },
  'mau-giao': {
    title: 'Đánh giá quá trình Mẫu giáo (Chuyên đề 4, tr. 119–124)',
    principles: [
      'Đánh giá trước hoạt động: Tìm hiểu đặc điểm thể lực, kinh nghiệm vận động và nhu cầu hỗ trợ riêng của trẻ trong lớp.',
      'Đánh giá trong quá trình: Quan sát mức độ hứng thú, hiểu nhiệm vụ, khả năng thử nghiệm – điều chỉnh kỹ thuật, tinh thần hợp tác và tuân thủ quy tắc an toàn.',
      'Đánh giá sau hoạt động: Tạo cơ hội cho trẻ tự đánh giá, chia sẻ kinh nghiệm và nhận xét bạn tích cực; giáo viên ghi nhận tiến bộ và điều chỉnh mục tiêu/phương pháp/môi trường.',
    ],
    criteria: [
      '- Mức độ tham gia và hứng thú: Trẻ chủ động thử nghiệm, tự chọn mức thử thách phù hợp và kiên trì hoàn thành nhiệm vụ.',
      '- Kỹ năng vận động và tự điều chỉnh: Tư thế, phối hợp vận động, giữ thăng bằng và khả năng tự điều chỉnh sau khi chia sẻ.',
      '- Phẩm chất, năng lực và an toàn: Tinh thần hợp tác nhóm, biết chờ lượt, tuân thủ quy tắc an toàn và biết tự nhận xét tích cực.',
    ],
  },
} as const;

// =========================================================================
// 8. ĐIỀU KIỆN BẢO ĐẢM AN TOÀN & XỬ LÝ TÌNH HUỐNG (CHUYÊN ĐỀ 5 & TT 45/2021)
// =========================================================================
export const PE_SAFETY_STANDARDS = {
  source: 'Chuyên đề 5 (MD5, tr. 32–46) & Thông tư 45/2021/TT-BGDĐT',
  fivePrinciples: [
    'Chủ động nhận diện và phòng ngừa nguy cơ mất an toàn trước khi tổ chức.',
    'Theo dõi, quan sát trẻ thường xuyên trong suốt quá trình vận động.',
    'Phân công rõ trách nhiệm giám sát giữa các giáo viên trong lớp.',
    'Xử lý kịp thời, bình tĩnh theo đúng quy trình 6 bước nếu có sự cố.',
    'Cân bằng giữa bảo đảm an toàn và tạo cơ hội cho trẻ vận động tích cực.',
  ],
  checklistByStage: {
    'nha-tre': [
      '- Mặt sàn/thảm xốp mềm, sạch sẽ, phẳng, chống trơn trượt; không có góc nhọn hoặc vật nhỏ dưới 3cm gây nguy cơ hóc.',
      '- Dụng cụ vận động nhẹ, mềm, không độc hại, vừa tay trẻ và đã được vệ sinh sạch sẽ trước giờ tập.',
      '- Kiểm tra sức khỏe, thân nhiệt, trang phục gọn nhẹ của từng trẻ; bố trí giáo viên đứng sát vị trí bảo hiểm khi trẻ bò, bước, trèo.',
      '- Điều chỉnh thời lượng linh hoạt (5–15 phút), không ép trẻ tập khi mệt; theo dõi lau mồ hôi, rửa tay và cho trẻ uống nước ấm sau vận động.',
    ],
    'mau-giao': [
      '- Rà soát sân tập rộng rãi, bằng phẳng, khô ráo, không trơn trượt, có thảm giảm chấn tại khu vực bật nhảy/trèo; loại bỏ vật cản sắc nhọn.',
      '- Kiểm tra độ chắc chắn của dụng cụ (vạch chuẩn, đích ném, ghế thể dục, thang/mô hình, bóng/túi cát) phù hợp chiều cao và sức trẻ.',
      '- Bảo đảm khoảng cách an toàn giữa các hàng/nhóm tập (tối thiểu 1,5–2m giữa các làn ném/bật) để không va chạm vào nhau.',
      '- Kiểm tra sức khỏe, trang phục thể thao, giày dép quai hậu vừa chân trước khi khởi động; quan sát sắc mặt trẻ trong quá trình tập và tổ chức hồi tĩnh, lau mồ hôi, uống nước hợp lý sau giờ tập.',
    ],
  },
  emergency6Steps: [
    '1. Dừng hoạt động nhóm liên quan, giữ bình tĩnh và bảo đảm an toàn khu vực xung quanh.',
    '2. Đánh giá nhanh tình trạng của trẻ bị thương/sự cố (ý thức, vị trí đau, xây xước).',
    '3. Thực hiện sơ cứu ban đầu đúng kỹ thuật y tế học đường (rửa vết thương, chườm lạnh...).',
    '4. Báo ngay cho nhân viên y tế trường, Ban Giám hiệu và liên hệ cơ sở y tế nếu cần thiết.',
    '5. Thông báo trung thực, kịp thời cho gia đình/phụ huynh của trẻ.',
    '6. Ghi nhận sự việc vào sổ theo dõi, rà soát nguyên nhân và điều chỉnh biện pháp phòng ngừa.',
  ],
} as const;

// =========================================================================
// 9. ĐIỀU CHỈNH HÒA NHẬP THEO THIẾT KẾ PHỔ QUÁT UDL (CHUYÊN ĐỀ 6)
// =========================================================================
export const PE_INCLUSIVE_UDL_ADJUSTMENTS = {
  source: 'Chuyên đề 6 (MD6, tr. 48–74) — Thiết kế phổ quát cho học tập (UDL)',
  principles: [
    'Đa dạng cách tiếp nhận thông tin: Kết hợp lời nói ngắn, làm mẫu trực quan, hình ảnh/vạch màu chỉ dẫn và tín hiệu âm thanh rõ ràng.',
    'Đa dạng mức độ tham gia: Thiết kế nhiều mức thử thách (gần – vừa – xa; thấp – cao; có hỗ trợ – tự lập) để mọi trẻ đều có trải nghiệm thành công.',
    'Hỗ trợ theo mức độ (scaffolding) và giảm dần hỗ trợ khi trẻ tiến bộ.',
  ],
  byNeed: [
    '- Trẻ khó khăn về vận động: Giảm khoảng cách/độ cao vật cản, sử dụng bóng/dụng cụ lớn hơn – nhẹ hơn, cho phép thực hiện từ tư thế ngồi hoặc tham gia vai trò cầm cờ hiệu lệnh/trọng tài khích lệ bạn.',
    '- Trẻ có thể lực yếu hoặc mới ốm dậy: Giảm số lần lặp lại và cường độ, bố trí thời gian nghỉ xen kẽ, theo dõi sát nhịp thở và mồ hôi.',
    '- Trẻ nhạy cảm giác quan / rối loạn phổ tự kỷ (RLPTK): Giới thiệu trước trình tự hoạt động bằng thẻ hình trực quan, giảm âm lượng còi/nhạc quá gắt, bố trí khu vực yên tĩnh gần cô nếu trẻ cần ổn định cảm xúc.',
    '- Trẻ khó duy trì chú ý (ADHD): Chia nhiệm vụ thành từng bước ngắn 1–2 yêu cầu rõ ràng, giao việc cụ thể (đặt vạch, thu bóng) và phản hồi tích cực ngay lập tức.',
    '- Trẻ dân tộc thiểu số (tăng cường tiếng Việt): Kết hợp chỉ trực tiếp vào vật thật và làm mẫu chậm rõ từng thao tác, dùng câu ngắn lặp lại từ khóa vận động, ghép đôi bạn hỗ trợ.',
  ],
} as const;

// =========================================================================
// 10. HÀM NHẬN DIỆN ĐỘ TUỔI & TRUY XUẤT TRI THỨC ĐỘNG THEO ĐỀ TÀI
// =========================================================================
export function isNhaTreAgeId(ageGroup?: string): boolean {
  if (!ageGroup || typeof ageGroup !== 'string') return false;
  const s = ageGroup.toLowerCase().trim();
  return (
    s.includes('3-12') ||
    s.includes('12-18') ||
    s.includes('12-24') ||
    s.includes('18-24') ||
    s.includes('24-36') ||
    s.includes('18-14') ||
    s.includes('tháng') ||
    s.includes('thang') ||
    s.includes('nhà trẻ') ||
    s.includes('nha tre') ||
    s === 'nha-tre'
  );
}

export function normalizePEAgeGroup(ageGroup?: string): AgeGroup {
  if (!ageGroup) return '4-5-tuoi';
  const s = ageGroup.toLowerCase().trim();
  if (s === '3-12-thang' || s.includes('3-12') || s.includes('3 – 12') || s.includes('3 - 12')) return '3-12-thang';
  if (s === '12-18-thang' || s.includes('12-18') || s.includes('12 – 18') || s.includes('12 - 18')) return '12-18-thang';
  if (s === '18-24-thang' || s.includes('18-24') || s.includes('18 – 24') || s.includes('18 - 24')) return '18-24-thang';
  if (s === '24-36-thang' || s.includes('24-36') || s.includes('24 – 36') || s.includes('24 - 36') || s === 'nha-tre') return '24-36-thang';
  if (s === '3-4-tuoi' || s.includes('3-4') || s.includes('3 – 4') || s.includes('3 - 4') || s.includes('mẫu giáo bé')) return '3-4-tuoi';
  if (s === '4-5-tuoi' || s.includes('4-5') || s.includes('4 – 5') || s.includes('4 - 5') || s.includes('mẫu giáo nhỡ')) return '4-5-tuoi';
  if (s === '5-6-tuoi' || s.includes('5-6') || s.includes('5 – 6') || s.includes('5 - 6') || s.includes('mẫu giáo lớn')) return '5-6-tuoi';
  if (s === 'lop-ghep' || s.includes('ghép') || s.includes('ghep')) return 'lop-ghep';
  return '4-5-tuoi';
}

export function detectPEAgeProfile(ageGroup?: string, ghepType?: string): PEAgeProfile & { resolvedGhepNote?: string } {
  const normalized = normalizePEAgeGroup(ageGroup);
  const profile = PE_AGE_PROFILES[normalized] || PE_AGE_PROFILES['4-5-tuoi'];
  if (normalized === 'lop-ghep' && ghepType) {
    const hasToddler = /2\s*[-–]|nhà\s*trẻ|24\s*[-–]\s*36/i.test(ghepType);
    return {
      ...profile,
      resolvedGhepNote: hasToddler
        ? `Lớp ghép "${ghepType}" có trẻ Nhà trẻ: BẮT BUỘC phân hóa riêng yêu cầu nhẹ nhàng – an toàn – trực tiếp hỗ trợ cho trẻ 2 tuổi (theo CĐ 3), đồng thời phát triển tính tự chủ và vai trò hỗ trợ em cho nhóm Mẫu giáo (theo CĐ 4).`
        : `Lớp ghép "${ghepType}" thuộc khối Mẫu giáo: Áp dụng tiếp cận năng lực phân hóa 2–3 mức độ thử thách tương ứng từng độ tuổi có trong lớp (theo CĐ 4).`,
    };
  }
  return profile;
}

export function getPEProcedureSteps(ageGroup?: string, activityForm: PEActivityForm = 'hoat-dong-hoc'): readonly string[] {
  const normalized = normalizePEAgeGroup(ageGroup);
  const blueprint = PE_ACTIVITY_FORMS[activityForm] || PE_ACTIVITY_FORMS['hoat-dong-hoc'];
  if (isNhaTreAgeId(normalized)) {
    return blueprint.nhaTreSteps;
  }
  return blueprint.mauGiaoSteps;
}

/**
 * Truy xuất danh sách mã YCCĐ Thể chất ĐÃ XÁC THỰC từ QĐ 388/QĐ-BGDĐT phù hợp trực tiếp với độ tuổi, đề tài và dạng hoạt động.
 * Đảm bảo 100% không bịa mã YCCĐ.
 */
export function selectVerifiedPEYccd(
  ageGroup?: string,
  lessonName: string = '',
  activityForm: PEActivityForm = 'hoat-dong-hoc'
): VerifiedYccdItem[] {
  const normalized = normalizePEAgeGroup(ageGroup);
  const isNhaTre = isNhaTreAgeId(normalized);
  const bank = isNhaTre ? VERIFIED_YCCD_NHA_TRE_PE : VERIFIED_YCCD_MAU_GIAO_PE;
  const lower = (lessonName || '').toLowerCase();

  const selected: VerifiedYccdItem[] = [];
  const addByCode = (code: string) => {
    const found = bank.find((item) => item.code === code);
    if (found && !selected.some((s) => s.code === found.code)) {
      selected.push(found);
    }
  };

  // Luôn có YCCĐ thái độ tham gia tích cực
  addByCode('TC 1.1');

  if (isNhaTre) {
    // Khớp theo loại vận động / nội dung Nhà trẻ
    if (/dinh\s*dưỡng|thực\s*phẩm|món\s*ăn|xúc\s*ăn|uống\s*nước/i.test(lower)) {
      addByCode('TC 5.1');
      addByCode('TC 5.2');
    } else if (/vệ\s*sinh|rửa\s*tay|lau\s*mặt|đánh\s*răng|ngủ/i.test(lower)) {
      addByCode('TC 6.1');
      addByCode('TC 6.2');
    } else if (/an\s*toàn|nguy\s*hiểm|phòng\s*tránh/i.test(lower)) {
      addByCode('TC 7.1');
      addByCode('TC 7.2');
    } else if (/vận\s*động\s*tinh|xếp\s*chồng|xâu|nhào\s*nặn|tháo\s*lắp|cầm\s*nắm|ngón\s*tay/i.test(lower)) {
      addByCode('TC 4.1');
      addByCode('TC 1.2');
    } else if (/tại\s*chỗ|ngồi\s*xổm|1\s*chân|nhún|bật\s*tại\s*chỗ|bật\s*nhảy\s*tại\s*chỗ/i.test(lower)) {
      addByCode('TC 3.3');
      addByCode('TC 1.2');
    } else if (/ném|tung|bắt|lăn|đá|bóng|túi\s*cát|mang\s*vật|cầm\s*vật|trèo|chui|cổng|chướng\s*ngại\s*vật/i.test(lower)) {
      addByCode('TC 3.2');
      addByCode('TC 1.2');
    } else {
      addByCode('TC 3.1');
      addByCode('TC 1.2');
    }

    if (activityForm === 'sinh-hoat-hang-ngay') {
      addByCode('TC 3.4');
      addByCode('TC 6.2');
    } else if (activityForm === 'hoat-dong-choi') {
      addByCode('TC 2.2');
    } else {
      addByCode('TC 7.2');
    }
  } else {
    // Khớp theo loại vận động / nội dung Mẫu giáo
    if (/dinh\s*dưỡng|thực\s*phẩm|nhóm\s*chất|ăn\s*uống/i.test(lower)) {
      addByCode('TC 5.1');
      addByCode('TC 5.2');
    } else if (/vệ\s*sinh|rửa\s*tay|đánh\s*răng|phòng\s*bệnh/i.test(lower)) {
      addByCode('TC 6.1');
      addByCode('TC 6.2');
    } else if (/an\s*toàn|nguy\s*hiểm|phòng\s*tránh/i.test(lower)) {
      addByCode('TC 7.1');
      addByCode('TC 7.2');
    } else if (/vận\s*động\s*tinh|cắt|xâu|buộc|gấp|cài/i.test(lower)) {
      addByCode('TC 4.1');
      addByCode('TC 1.2');
    } else if (/liên\s*hoàn|chuỗi|kết\s*hợp.*vượt/i.test(lower)) {
      addByCode('TC 3.4');
      addByCode('TC 3.1');
      addByCode('TC 1.4');
    } else if (/tại\s*chỗ|1\s*chân|xoay\s*tròn|bật\s*tại\s*chỗ|bật\s*tách\s*khép/i.test(lower)) {
      addByCode('TC 3.3');
      addByCode('TC 1.2');
    } else if (/ném|đích|tung|bắt|đập\s*bóng|chuyền|lăn\s*bóng|đá\s*bóng|trèo|thang|túi\s*cát/i.test(lower)) {
      addByCode('TC 3.2');
      addByCode('TC 1.5');
    } else {
      addByCode('TC 3.1');
      addByCode('TC 1.2');
    }

    if (normalized === '5-6-tuoi') {
      addByCode('TC 1.3');
    } else if (activityForm === 'hoat-dong-choi') {
      addByCode('TC 1.3');
      addByCode('TC 2.2');
    } else if (activityForm === 'sinh-hoat-hang-ngay') {
      addByCode('TC 3.5');
      addByCode('TC 6.2');
    } else {
      addByCode('TC 7.2');
    }
  }

  return selected.slice(0, 4);
}

/**
 * Lọc và xác thực mảng mã YCCĐ do AI sinh ra cho môn Thể chất:
 * Loại bỏ mọi mã không tồn tại trong QĐ 388/QĐ-BGDĐT; nếu rỗng thì dùng mã đã xác thực theo đề tài.
 */
export function sanitizeVerifiedPEYccdCodes(
  rawCodes: string[] | undefined,
  ageGroup?: string,
  lessonName: string = '',
  activityForm: PEActivityForm = 'hoat-dong-hoc'
): string[] {
  const normalized = normalizePEAgeGroup(ageGroup);
  const isNhaTre = isNhaTreAgeId(normalized);
  const validBank = isNhaTre ? VERIFIED_YCCD_NHA_TRE_PE : VERIFIED_YCCD_MAU_GIAO_PE;
  const validSet = new Set(validBank.map((item) => item.code.replace(/\s+/g, '').toUpperCase()));
  const canonicalMap = new Map(validBank.map((item) => [item.code.replace(/\s+/g, '').toUpperCase(), item.code]));

  const verified: string[] = [];
  if (Array.isArray(rawCodes)) {
    for (const raw of rawCodes) {
      if (typeof raw !== 'string') continue;
      const key = raw.replace(/\s+/g, '').toUpperCase();
      if (validSet.has(key)) {
        const canonical = canonicalMap.get(key)!;
        if (!verified.includes(canonical)) {
          verified.push(canonical);
        }
      }
    }
  }

  if (verified.length === 0) {
    return selectVerifiedPEYccd(ageGroup, lessonName, activityForm).map((item) => item.code);
  }
  return verified;
}

/**
 * Sinh khối tri thức chuyên môn chuẩn hóa để chèn trực tiếp vào prompt AI khi soạn giáo án Thể chất.
 */
export function buildPEKnowledgePromptContext(
  ageGroup?: string,
  activityForm: PEActivityForm = 'hoat-dong-hoc',
  lessonName: string = '',
  ghepType?: string
): string {
  const profile = detectPEAgeProfile(ageGroup, ghepType);
  const isNhaTre = profile.stage === 'nha-tre';
  const formBlueprint = PE_ACTIVITY_FORMS[activityForm] || PE_ACTIVITY_FORMS['hoat-dong-hoc'];
  const yccdItems = selectVerifiedPEYccd(ageGroup, lessonName, activityForm);
  const methods = isNhaTre ? PE_METHODS_BY_STAGE['nha-tre'] : PE_METHODS_BY_STAGE['mau-giao'];
  const assessment = isNhaTre ? PE_ASSESSMENT_BY_STAGE['nha-tre'] : PE_ASSESSMENT_BY_STAGE['mau-giao'];
  const safetyItems = isNhaTre ? PE_SAFETY_STANDARDS.checklistByStage['nha-tre'] : PE_SAFETY_STANDARDS.checklistByStage['mau-giao'];
  const steps = isNhaTre ? formBlueprint.nhaTreSteps : formBlueprint.mauGiaoSteps;
  const guidance = isNhaTre ? formBlueprint.nhaTreGuidance : formBlueprint.mauGiaoGuidance;

  return `================================================================================
KHO KIẾN THỨC CHUYÊN MÔN CHUẨN BỘ GD&ĐT (QĐ 388/QĐ-BGDĐT & CHUYÊN ĐỀ TẬP HUẤN 1–6)
================================================================================
1. HỒ SƠ NHẬN DIỆN ĐỘ TUỔI:
- Nhóm tuổi: ${profile.label} | Bậc học: ${isNhaTre ? 'NHÀ TRẺ (3–36 tháng — Chuyên đề 3)' : profile.stage === 'lop-ghep' ? 'LỚP GHÉP ĐA ĐỘ TUỔI' : 'MẪU GIÁO (3–6 tuổi — Chuyên đề 4)'}
- Thời lượng chuẩn: ${profile.durationRange}
- Trình tự phát triển năng lực (Chuyên đề 2): ${profile.developmentalSequence}
- Động từ hành động phù hợp độ tuổi: ${profile.actionVerbs.join(', ')}
- Đặc điểm vận động & sư phạm:
${profile.motorCharacteristics.map((m) => `  + ${m}`).join('\n')}
- Hình thức tổ chức & phân nhóm: ${profile.groupingRule}
- Tần suất & cường độ: ${profile.repetitionAndIntensity}
- Vai trò của giáo viên: ${profile.teacherRole}
- Phân hóa/Cá thể hóa: ${profile.differentiationNote}
${profile.resolvedGhepNote ? `- Lưu ý riêng Lớp ghép: ${profile.resolvedGhepNote}` : ''}

2. MÃ YCCĐ ĐÃ XÁC THỰC TỪ QĐ 388/QĐ-BGDĐT (CHỈ ĐƯỢC DÙNG CÁC MÃ NÀY, TUYỆT ĐỐI KHÔNG TỰ BỊA MÃ):
${yccdItems.map((y) => `- [${y.code}] ${y.statement}`).join('\n')}

3. 4 PHẨM CHẤT & 5 NĂNG LỰC CỐT LÕI (QĐ 388, tr. 8 & Chuyên đề 1):
- 4 phẩm chất bắt buộc: Yêu thương, Tôn trọng, Trung thực, Trách nhiệm (biểu hiện cụ thể trong chính hoạt động "${lessonName}").
- 5 năng lực chung bắt buộc: Giao tiếp, Hợp tác, Tự lực, Giải quyết vấn đề và sáng tạo, Thích ứng.

4. DẠNG HOẠT ĐỘNG & QUY TRÌNH TỔ CHỨC BẮT BUỘC (${formBlueprint.label}):
- Căn cứ: ${isNhaTre ? formBlueprint.nhaTreSource : formBlueprint.mauGiaoSource}
- Đề mục bắt buộc (${steps.length} phần/bước):
${steps.map((s, i) => `  ${i + 1}. ${s}`).join('\n')}
- Yêu cầu sư phạm chi tiết từng phần/bước:
${guidance.map((g) => `  * ${g}`).join('\n')}

5. PHƯƠNG PHÁP TỔ CHỨC ĐẶC TRƯNG:
${methods.map((m) => `- ${m}`).join('\n')}

6. ĐIỀU KIỆN BẢO ĐẢM AN TOÀN (${PE_SAFETY_STANDARDS.source}):
${safetyItems.join('\n')}

7. ĐIỀU CHỈNH HÒA NHẬP THEO THIẾT KẾ PHỔ QUÁT UDL (${PE_INCLUSIVE_UDL_ADJUSTMENTS.source}):
${PE_INCLUSIVE_UDL_ADJUSTMENTS.byNeed.slice(0, 3).join('\n')}

8. QUAN SÁT & ĐÁNH GIÁ QUÁ TRÌNH (${assessment.title}):
${assessment.criteria.join('\n')}

9. ĐIỀU CẤM KỴ BẮT BUỘC:
${profile.prohibitedPractices.map((p) => `- ${p}`).join('\n')}
- Tuyệt đối KHÔNG sao chép nguyên văn tình huống ví dụ minh họa của đề tài khác (ví dụ "Đội cứu hộ chuyển lương thực") sang đề tài "${lessonName}".
- Tuyệt đối KHÔNG hiển thị các nhãn "Bậc 1", "Bậc 2", "Bậc 3", "Bậc 4" hay các tiêu đề phân loại như "Quan sát:", "Thao tác:", "Tư duy:", "Vận dụng và an toàn:" trước câu hỏi.`;
}
