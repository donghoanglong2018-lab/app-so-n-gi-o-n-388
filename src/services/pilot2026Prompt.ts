import { LessonPlan, LessonActivityStep, StepInteractionRow, AgeGroup } from '../types';
import {
  isNhaTreAgeGroup,
  isPhysicalEducationLesson,
  isRoutineActivity,
  parseGrossMotorLessonTitle,
  normalizeVietnameseText,
} from './integrationHelper';

export interface Pilot2026ActivitySpec {
  id: string;
  fieldLabel: string; // LĨNH VỰC: ...
  activityKindLabel: string; // Loại hoạt động theo Bảng B
  headerLines: string[]; // Dòng tiêu đề bài (VĐCB/TC hoặc DH/NH/TC hoặc Loại: Tên bài)
  steps: string[]; // Đúng danh sách tên bước theo Bảng B
  needsWorkText: boolean; // Thơ, truyện, bài hát, đồng dao
  methodNotes: string; // Lưu ý phương pháp đặc thù của Bảng B
  primaryCompetencies: [string, string?]; // 1–2 năng lực (nổi bật)
}

/**
 * Xác định bài dạy có áp dụng khung Chương trình GDMN thí điểm 2026–2027 hay không.
 * Giữ nguyên 100% các chế độ riêng biệt: Lớp ghép, Dự án STEAM (5E/EDP), Dạy "Trò chơi mới", và HĐ Góc/Ngoài trời/Chiều.
 */
export function isPilot2026Eligible(data: any): boolean {
  if (!data) return false;
  if (data.ageGroup === 'lop-ghep') return false;
  if (data.planFormat === 'theo-du-an') return false;
  if (data.isNewGame || data.activityType === 'tro-choi-moi') return false;
  if (isRoutineActivity(data)) return false;
  if (data.peActivityForm && data.peActivityForm !== 'hoat-dong-hoc') return false;
  return true;
}

/**
 * Kiểm tra giáo án đã tạo có thuộc chuẩn Chương trình GDMN thí điểm 2026–2027 không.
 */
export function isPilot2026Lesson(lesson: any): boolean {
  if (!lesson) return false;
  if (lesson.ageGroup === 'lop-ghep' || lesson.planFormat === 'theo-du-an' || lesson.isNewGame) return false;
  return Boolean(lesson.pilot2026Standard);
}

/**
 * Tách các phần của tên bài Âm nhạc (DH: ... / NH: ... / TC: ...)
 */
function parseMusicHeaderLines(lessonName: string): string[] {
  const raw = (lessonName || '').replace(/\r\n/g, '\n').trim();
  if (!raw) return ['DH: Bài hát theo chủ đề'];

  const hasExplicitTags = /(?:^|[\s.;,\-–—/\n])(?:dh|dạy\s*hát|nh|nghe\s*hát|vđ|vận\s*động|tc|tcan|trò\s*chơi)\s*:/i.test(raw);
  if (hasExplicitTags) {
    const parts = raw
      .split(/(?=(?:^|[\s.;,\-–—/\n])(?:dh|dạy\s*hát|nh|nghe\s*hát|vđ|vận\s*động|tc|tcan|trò\s*chơi)\s*:)/i)
      .map((p) => p.replace(/^[\s.;,\-–—/]+|[\s.;,\-–—/]+$/g, '').trim())
      .filter(Boolean);
    if (parts.length > 0) {
      return parts.map((p) =>
        p
          .replace(/^dạy\s*hát\s*:/i, 'DH:')
          .replace(/^dh\s*:/i, 'DH:')
          .replace(/^nghe\s*hát\s*:/i, 'NH:')
          .replace(/^nh\s*:/i, 'NH:')
          .replace(/^trò\s*chơi(?:\s*âm\s*nhạc)?\s*:/i, 'TC:')
          .replace(/^tcan\s*:/i, 'TC:')
          .replace(/^tc\s*:/i, 'TC:')
      );
    }
  }

  const lower = raw.toLowerCase();
  if (/nghe\s*hát/i.test(lower)) return [`NH: ${raw.replace(/^nghe\s*hát\s*:?\s*/i, '').trim()}`];
  if (/vận\s*động|gõ\s*đệm|vỗ\s*tay|múa/i.test(lower)) return [`VĐAN: ${raw}`];
  if (/trò\s*chơi/i.test(lower)) return [`TC: ${raw.replace(/^trò\s*chơi(?:\s*âm\s*nhạc)?\s*:?\s*/i, '').trim()}`];
  return [`DH: ${raw.replace(/^dạy\s*hát\s*:?\s*/i, '').trim()}`];
}

/**
 * Chuẩn hóa thông tin độ tuổi theo Bảng A.
 */
export function getPilot2026AgeProfile(ageGroup?: string): {
  label: string;
  duration: string;
  isNhaTre: boolean;
  supportLevel: string;
  objectiveVerb: string;
  ageRuleText: string;
} {
  const age = (ageGroup || '4-5-tuoi').toLowerCase().trim();
  if (age === '3-12-thang' || age === '12-18-thang' || age === '18-24-thang') {
    return {
      label: age === '18-24-thang' ? 'Nhà trẻ 18–24 tháng' : age === '12-18-thang' ? 'Nhà trẻ 12–18 tháng' : 'Nhà trẻ 3–12 tháng',
      duration: '10–15 phút',
      isNhaTre: true,
      supportLevel: 'có sự hướng dẫn và hỗ trợ trực tiếp của cô',
      objectiveVerb: 'nhận biết, bắt chước, làm theo, nói được từ/cụm từ ngắn',
      ageRuleText: '18–24 tháng (nhà trẻ): hoạt động ngắn, chơi để học; trẻ dùng nhiều giác quan, bắt chước, nhắc lại cùng cô; câu hỏi rất ngắn, trực quan (Đây là gì? Màu gì? To hay nhỏ?); mục tiêu dùng "nhận biết, bắt chước, làm theo, nói được từ/cụm từ".',
    };
  }
  if (age === '24-36-thang') {
    return {
      label: 'Nhà trẻ 24–36 tháng',
      duration: '12–15 phút',
      isNhaTre: true,
      supportLevel: 'có sự gợi ý, hướng dẫn trực tiếp của cô',
      objectiveVerb: 'nhận biết, bắt chước, làm theo, nói được từ/cụm từ',
      ageRuleText: '24–36 tháng (nhà trẻ): hoạt động ngắn, chơi để học; trẻ dùng nhiều giác quan, bắt chước, nhắc lại cùng cô; câu hỏi rất ngắn, trực quan (Đây là gì? Màu gì? To hay nhỏ?); mục tiêu dùng "nhận biết, bắt chước, làm theo, nói được từ/cụm từ".',
    };
  }
  if (age === '3-4-tuoi') {
    return {
      label: 'Mẫu giáo 3–4 tuổi',
      duration: '20–25 phút',
      isNhaTre: false,
      supportLevel: 'với sự hướng dẫn, hỗ trợ trực tiếp của cô',
      objectiveVerb: 'nhận biết, gọi tên, thực hiện được',
      ageRuleText: '3–4 tuổi: trẻ thực hiện với sự hướng dẫn, hỗ trợ trực tiếp của cô; câu hỏi ngắn, mỗi câu một yêu cầu.',
    };
  }
  if (age === '5-6-tuoi') {
    return {
      label: 'Mẫu giáo 5–6 tuổi',
      duration: '30–35 phút',
      isNhaTre: false,
      supportLevel: 'một cách chủ động, biết tự điều chỉnh khi cần',
      objectiveVerb: 'chủ động nhận biết, phân tích, lựa chọn và thực hiện',
      ageRuleText: '5–6 tuổi: trẻ chủ động lựa chọn, trao đổi, biết điều chỉnh cách làm; suy luận, đề xuất cách giải quyết; câu hỏi mở "Vì sao?/Nếu... thì?".',
    };
  }
  return {
    label: 'Mẫu giáo 4–5 tuổi',
    duration: '25–30 phút',
    isNhaTre: false,
    supportLevel: 'trong tình huống quen thuộc, có gợi ý của cô khi cần',
    objectiveVerb: 'nhận biết, thực hiện và giải thích đơn giản',
    ageRuleText: '4–5 tuổi: trẻ thực hiện trong tình huống quen thuộc, có gợi ý khi cần; trả lời đủ câu, bắt đầu so sánh, giải thích đơn giản, làm việc nhóm nhỏ.',
  };
}

/**
 * Xác định chính xác Lĩnh vực, Loại hoạt động và bộ bước theo BẢNG B.
 */
export function resolvePilot2026ActivitySpec(data: any): Pilot2026ActivitySpec {
  const ageGroup: AgeGroup = data.ageGroup || '4-5-tuoi';
  const isNhaTre = isNhaTreAgeGroup(ageGroup);
  const act = (data.activityType || '').toLowerCase();
  const label = (data.activityTypeLabel || '').toLowerCase();
  const name = (data.lessonName || '').trim();
  const lower = name.toLowerCase();

  // 1. PHÁT TRIỂN THỂ CHẤT
  if (isPhysicalEducationLesson(data)) {
    const parsed = parseGrossMotorLessonTitle(name, data.tcTitle);
    const isFineMotor = /vận\s*động\s*tinh|xếp\s+nhà|xây\s+nhà|xếp\s+tháp|xếp\s+chồng|xếp\s+khối|xâu\s+hạt|xâu\s+vòng|gắp\s+hạt|luồn\s+dây|cài\s+cúc|vặn\s+nắp/i.test(lower);
    const headerLines = isFineMotor
      ? [`Vận động tinh: ${name.replace(/^vận\s*động\s*tinh\s*:\s*/i, '').trim()}`]
      : parsed.tc
      ? [`VĐCB: ${parsed.vdcb}`, `TC: ${parsed.tc}`]
      : [`VĐCB: ${parsed.vdcb}`];

    if (isNhaTre) {
      return {
        id: 'nha-tre-the-chat',
        fieldLabel: 'PHÁT TRIỂN THỂ CHẤT',
        activityKindLabel: isFineMotor ? 'Nhà trẻ – thể chất (vận động tinh)' : 'Nhà trẻ – thể chất',
        headerLines,
        steps: [
          'Bước 1. Khởi động',
          'Bước 2. Trọng động',
          'Bước 3. Hồi tĩnh',
        ],
        needsWorkText: false,
        methodNotes: 'Khởi động → Trọng động (bài tập phát triển chung; vận động cơ bản, mỗi trẻ tập tối thiểu 2–3 lần; trò chơi vận động luật đơn giản) → Hồi tĩnh. Chơi để tập, không áp lực thành tích.',
        primaryCompetencies: ['Tự lực', 'Thích ứng'],
      };
    }

    return {
      id: 'mau-giao-the-chat',
      fieldLabel: 'PHÁT TRIỂN THỂ CHẤT',
      activityKindLabel: isFineMotor ? 'Mẫu giáo – thể chất (vận động tinh)' : 'Mẫu giáo – thể chất (vận động cơ bản + trò chơi vận động)',
      headerLines,
      steps: [
        'Bước 1. Khởi động – Tạo tình huống học tập',
        'Bước 2. Khám phá – Trải nghiệm nhiệm vụ vận động',
        'Bước 3. Chia sẻ – Hình thành cách thực hiện',
        'Bước 4. Thực hành – Vận dụng',
        'Bước 5. Chia sẻ – Đánh giá và hồi tĩnh',
      ],
      needsWorkText: false,
      methodNotes: 'Bước 1 khởi động chung và tạo tình huống (chưa nêu ngay tên bài tập); Bước 2 trẻ tự thử nhiều cách, cô KHÔNG làm mẫu ngay; Bước 3 trẻ chia sẻ, cô khái quát rồi làm mẫu chuẩn hóa kỹ thuật; Bước 4 nhiều mức thử thách cho trẻ chọn + trò chơi vận động có cách chơi, luật chơi, kiểm tra an toàn; Bước 5 trẻ tự đánh giá, nhận xét bạn và hồi tĩnh.',
      primaryCompetencies: ['Tự lực', 'Giải quyết vấn đề'],
    };
  }

  // 2. LÀM QUEN CHỮ CÁI
  if (act === 'lq-chu-cai' || label.includes('chữ cái')) {
    return {
      id: 'mau-giao-chu-cai',
      fieldLabel: 'PHÁT TRIỂN NGÔN NGỮ',
      activityKindLabel: 'Mẫu giáo – làm quen chữ cái',
      headerLines: [`Làm quen chữ cái: ${name.replace(/^làm\s*quen\s*chữ\s*cái\s*:?\s*/i, '').trim() || name}`],
      steps: [
        'Bước 1. Tạo nhu cầu muốn biết chữ',
        'Bước 2. Trải nghiệm âm và cấu tạo chữ',
        'Bước 3. Trò chơi chữ cái',
        'Bước 4. Kết thúc',
      ],
      needsWorkText: false,
      methodNotes: 'Chỉ dạy đúng nhóm chữ cái người dùng nhập (1–2 chữ hoặc đúng nhóm nhập), dùng chữ in; trẻ trải nghiệm âm và cấu tạo chữ bằng nhiều giác quan, phát âm cá nhân, sửa sai nhẹ nhàng; trò chơi chữ cái đa dạng (nhóm/cá nhân, động/tĩnh).',
      primaryCompetencies: ['Giao tiếp', 'Giải quyết vấn đề'],
    };
  }

  // 3. KÝ HIỆU, BIỂN BÁO
  if (/ký\s*hiệu|biển\s*báo/i.test(lower)) {
    return {
      id: 'mau-giao-ky-hieu',
      fieldLabel: 'PHÁT TRIỂN NGÔN NGỮ',
      activityKindLabel: 'Mẫu giáo – ký hiệu, biển báo',
      headerLines: [`Làm quen ký hiệu, biển báo: ${name}`],
      steps: [
        'Bước 1. Khởi động',
        'Bước 2. Nhận biết, mô tả',
        'Bước 3. Luyện tập bằng trò chơi',
        'Bước 4. Nhận xét',
      ],
      needsWorkText: false,
      methodNotes: 'Khởi động → Nhận biết, mô tả (câu hỏi để trẻ vừa làm vừa nói) → Luyện tập bằng trò chơi → Nhận xét.',
      primaryCompetencies: ['Giao tiếp', 'Thích ứng'],
    };
  }

  // 4. VĂN HỌC / NGÔN NGỮ (Thơ, Đồng dao, Truyện nghe kể, Kể lại, Kể tiếp, Đọc sách)
  const isLitAct =
    act === 'lam-quen-van-hoc' ||
    label.includes('văn học') ||
    (act === 'ngon-ngu' && (/thơ|đồng\s*dao|ca\s*dao|truyện|chuyện|sách/i.test(lower)));

  if (isLitAct) {
    const isPoem = /thơ|đồng\s*dao|ca\s*dao/i.test(lower);
    const isReadBook = /đọc\s*sách|truyện\s*tranh/i.test(lower);
    const isContinueStory = /kể\s*tiếp/i.test(lower);
    const isRetellStory = /kể\s*lại|đóng\s*kịch|tập\s*kể/i.test(lower);

    if (isNhaTre && isPoem) {
      return {
        id: 'nha-tre-doc-tho',
        fieldLabel: 'PHÁT TRIỂN NGÔN NGỮ',
        activityKindLabel: 'Nhà trẻ – đọc thơ',
        headerLines: [`Đọc thơ: ${name.replace(/^(?:đọc\s*)?(?:thơ|đồng\s*dao)\s*:?\s*/i, '').trim() || name}`],
        steps: [
          'Bước 1. Tạo hứng thú và định hướng',
          'Bước 2. Cô đọc thơ diễn cảm',
          'Bước 3. Trò chuyện ngắn và đọc thơ cùng cô',
          'Bước 4. Vận dụng qua chơi',
          'Bước 5. Củng cố, nhận xét và kết thúc',
        ],
        needsWorkText: true,
        methodNotes: 'Dựa vào nhịp điệu, lặp lại, vần điệu; cô ĐỌC diễn cảm kết hợp tranh, cử chỉ, vận động; trẻ đọc cùng cô, bắt chước theo khả năng. Không đổi lời bài thơ.',
        primaryCompetencies: ['Giao tiếp', 'Thích ứng'],
      };
    }

    if (isReadBook) {
      return {
        id: 'mau-giao-doc-sach',
        fieldLabel: 'PHÁT TRIỂN NGÔN NGỮ',
        activityKindLabel: 'Mẫu giáo – đọc sách, truyện tranh',
        headerLines: [`Đọc sách: ${name.replace(/^đọc\s*sách\s*:?\s*/i, '').trim() || name}`],
        steps: [
          'Bước 1. Giới thiệu sách',
          'Bước 2. Đọc từng trang, hướng dẫn cách cầm, giở sách',
          'Bước 3. Đàm thoại',
          'Bước 4. Khuyến khích trẻ tham gia, đọc lại',
        ],
        needsWorkText: true,
        methodNotes: 'Giới thiệu bìa, tên sách, tác giả → Đọc từng trang, hướng dẫn cách cầm, giở sách → Đàm thoại tự nhiên (không kiểm tra kiến thức) → Khuyến khích trẻ tham gia, đọc lại.',
        primaryCompetencies: ['Giao tiếp', 'Tự lực'],
      };
    }

    if (isContinueStory) {
      return {
        id: 'mau-giao-ke-tiep',
        fieldLabel: 'PHÁT TRIỂN NGÔN NGỮ',
        activityKindLabel: 'Mẫu giáo – kể tiếp truyện',
        headerLines: [`Kể tiếp truyện: ${name.replace(/^kể\s*tiếp\s*(?:truyện|chuyện)?\s*:?\s*/i, '').trim() || name}`],
        steps: [
          'Bước 1. Cô kể đến tình tiết thắt nút thì dừng',
          'Bước 2. Câu hỏi gợi tưởng tượng',
          'Bước 3. Trẻ thảo luận, sáng tạo phần tiếp và đặt tên truyện',
          'Bước 4. Trẻ kể sáng tạo',
          'Bước 5. Nhận xét',
        ],
        needsWorkText: true,
        methodNotes: 'Cô kể đến tình tiết thắt nút thì dừng → Câu hỏi gợi tưởng tượng → Trẻ thảo luận, sáng tạo phần tiếp và kết thúc, đặt tên truyện → Trẻ kể → Nhận xét.',
        primaryCompetencies: ['Giao tiếp', 'Giải quyết vấn đề'],
      };
    }

    if (isRetellStory) {
      return {
        id: 'mau-giao-ke-lai',
        fieldLabel: 'PHÁT TRIỂN NGÔN NGỮ',
        activityKindLabel: 'Mẫu giáo – kể lại truyện',
        headerLines: [`Kể lại truyện: ${name.replace(/^kể\s*lại\s*(?:truyện|chuyện)?\s*:?\s*/i, '').trim() || name}`],
        steps: [
          'Bước 1. Giới thiệu truyện',
          'Bước 2. Cô kể (hoặc tóm tắt)',
          'Bước 3. Đàm thoại theo diễn biến',
          'Bước 4. Hướng dẫn trẻ kể',
          'Bước 5. Nhận xét và kết thúc',
        ],
        needsWorkText: true,
        methodNotes: 'Hướng dẫn trẻ kể (cá nhân, phân đoạn, phân vai, tranh/rối); không áp đặt, cho trẻ kể sáng tạo.',
        primaryCompetencies: ['Giao tiếp', 'Hợp tác'],
      };
    }

    if (isPoem) {
      return {
        id: 'mau-giao-tho',
        fieldLabel: 'PHÁT TRIỂN NGÔN NGỮ',
        activityKindLabel: 'Mẫu giáo – thơ/ca dao/đồng dao',
        headerLines: [`Thơ: ${name.replace(/^(?:đọc\s*)?(?:thơ|đồng\s*dao|ca\s*dao)\s*:?\s*/i, '').trim() || name}`],
        steps: [
          'Bước 1. Khởi động',
          'Bước 2. Giới thiệu bài thơ, tác giả',
          'Bước 3. Cô đọc diễn cảm',
          'Bước 4. Đàm thoại về bài thơ',
          'Bước 5. Hướng dẫn trẻ đọc thuộc, diễn cảm',
        ],
        needsWorkText: true,
        methodNotes: 'Thơ/đồng dao thì ĐỌC (không kể). Lần 1 đọc diễn cảm không giải thích; lần 2 kèm tranh/slide. Bước 5 cô và trẻ đọc từ đầu đến cuối (KHÔNG dạy từng câu), đa dạng tổ/nhóm/cá nhân/to–nhỏ/nối tiếp/đóng kịch thơ. Trẻ đọc sai: cô đọc lại cả câu, không tách từ ra sửa.',
        primaryCompetencies: ['Giao tiếp', 'Hợp tác'],
      };
    }

    return {
      id: 'mau-giao-truyen',
      fieldLabel: 'PHÁT TRIỂN NGÔN NGỮ',
      activityKindLabel: 'Mẫu giáo – truyện: nghe kể',
      headerLines: [`Truyện: ${name.replace(/^(?:kể\s*)?(?:truyện|chuyện)\s*:?\s*/i, '').trim() || name}`],
      steps: [
        'Bước 1. Khởi động',
        'Bước 2. Giới thiệu câu chuyện',
        'Bước 3. Cô kể diễn cảm',
        'Bước 4. Đàm thoại về câu chuyện',
        'Bước 5. Củng cố bằng trò chơi',
      ],
      needsWorkText: true,
      methodNotes: 'Truyện thì KỂ (không đọc). Lần 1 kể diễn cảm bằng lời; lần 2 kèm tranh/rối/mô hình. Đàm thoại nhân vật, diễn biến, ý nghĩa, câu hỏi trích dẫn, giải thích từ mới ngắn gọn thực sự có trong truyện. Củng cố bằng trò chơi.',
      primaryCompetencies: ['Giao tiếp', 'Giải quyết vấn đề'],
    };
  }

  // 5. TẠO HÌNH
  if (act === 'tao-hinh' || label.includes('tạo hình') || (act === 'nghe-thuat' && /vẽ|nặn|cắt|xé|dán|tô\s*màu|in\s*hình|tạo\s*hình|chắp\s*ghép/i.test(lower))) {
    const artKind = /nặn/i.test(lower)
      ? 'Nặn'
      : /cắt|xé|dán/i.test(lower)
      ? 'Cắt, xé dán'
      : /tô\s*màu|di\s*màu/i.test(lower)
      ? 'Tô màu'
      : 'Vẽ';
    return {
      id: 'tao-hinh',
      fieldLabel: 'PHÁT TRIỂN THẨM MỸ',
      activityKindLabel: `Tạo hình – ${artKind.toLowerCase()}`,
      headerLines: [`Tạo hình (${artKind}): ${name}`],
      steps: [
        'Bước 1. Khởi động – Tạo tình huống',
        'Bước 2. Khám phá – Trải nghiệm',
        'Bước 3. Chia sẻ',
        'Bước 4. Vận dụng – Mở rộng',
        'Bước 5. Đánh giá – Điều chỉnh',
      ],
      needsWorkText: false,
      methodNotes: 'Cô KHÔNG làm mẫu hoàn chỉnh, KHÔNG sửa sản phẩm theo ý người lớn, không đòi sản phẩm giống nhau; trẻ tự chọn vật liệu, bố cục, thực hiện, trưng bày, giới thiệu sản phẩm; đánh giá quá trình, không so sánh sản phẩm.',
      primaryCompetencies: ['Giải quyết vấn đề', 'Tự lực'],
    };
  }

  // 6. ÂM NHẠC
  if (act === 'am-nhac' || act === 'nghe-thuat' || label.includes('âm nhạc') || label.includes('nghệ thuật')) {
    return {
      id: 'am-nhac',
      fieldLabel: 'PHÁT TRIỂN THẨM MỸ',
      activityKindLabel: 'Âm nhạc – dạy hát, nghe hát, vận động, trò chơi âm nhạc',
      headerLines: parseMusicHeaderLines(name),
      steps: [
        'Bước 1. Khởi động – Tạo tình huống',
        'Bước 2. Khám phá – Cảm nhận âm nhạc',
        'Bước 3. Thực hành, thể hiện',
        'Bước 4. Vận dụng – Sáng tạo, biểu diễn, trò chơi âm nhạc',
        'Bước 5. Đánh giá – Điều chỉnh',
      ],
      needsWorkText: true,
      methodNotes: 'Phân biệt rõ dạy hát với nghe hát; thực hành thể hiện theo tổ, nhóm, cá nhân và hỗ trợ trẻ khó khăn; trò chơi âm nhạc có cách chơi và luật chơi rõ ràng; không đặt nặng hát đúng, múa đẹp, coi trọng hứng thú, chủ động, tự tin.',
      primaryCompetencies: ['Giao tiếp', 'Hợp tác'],
    };
  }

  // 7. TÌNH CẢM – KỸ NĂNG XÃ HỘI
  if (act === 'tinh-cam-xa-hoi' || label.includes('tình cảm') || label.includes('xã hội')) {
    return {
      id: 'tinh-cam-xa-hoi',
      fieldLabel: 'PHÁT TRIỂN TÌNH CẢM VÀ KỸ NĂNG XÃ HỘI',
      activityKindLabel: 'Mẫu giáo – tình cảm – xã hội',
      headerLines: [`Kỹ năng sống / TC–XH: ${name}`],
      steps: [
        'Bước 1. Khởi động – Kết nối trải nghiệm',
        'Bước 2. Trải nghiệm – Khám phá',
        'Bước 3. Thực hành',
        'Bước 4. Vận dụng trong thực tiễn',
        'Bước 5. Chia sẻ – Đánh giá',
      ],
      needsWorkText: false,
      methodNotes: 'Trải nghiệm – Khám phá qua tình huống gần gũi, tranh, đóng vai; Thực hành xử lý tình huống theo nhóm nhỏ; Vận dụng trong thực tiễn; không giảng đạo lý dài dòng.',
      primaryCompetencies: ['Giao tiếp', 'Hợp tác'],
    };
  }

  // 8. NHÀ TRẺ – HOẠT ĐỘNG HỌC CHUNG (Nhận biết tập nói, Nhận biết phân biệt, Hoạt động với đồ vật, Khám phá)
  if (isNhaTre) {
    const field = act === 'ngon-ngu' ? 'PHÁT TRIỂN NGÔN NGỮ' : 'PHÁT TRIỂN NHẬN THỨC';
    const subKind =
      act === 'ngon-ngu'
        ? 'Nhận biết tập nói'
        : act === 'hoat-dong-voi-do-vat'
        ? 'Hoạt động với đồ vật'
        : 'Nhận biết phân biệt';
    return {
      id: 'nha-tre-chung',
      fieldLabel: field,
      activityKindLabel: `Nhà trẻ – hoạt động học chung (${subKind.toLowerCase()})`,
      headerLines: [`${subKind}: ${name}`],
      steps: [
        'Bước 1. Tạo hứng thú và định hướng khám phá',
        'Bước 2. Cho trẻ quan sát và trải nghiệm',
        'Bước 3. Thực hành, khám phá và củng cố',
        'Bước 4. Vận dụng trong tình huống mới',
        'Bước 5. Củng cố, nhận xét và kết thúc hoạt động',
      ],
      needsWorkText: false,
      methodNotes: 'Đồ vật thật, đồ chơi, tranh, bài hát ngắn gọn trực quan; cho trẻ nhìn, nghe, sờ, ngửi, thao tác; câu hỏi rất ngắn (Đây là gì? Màu gì? To hay nhỏ?); lặp lại qua trò chơi.',
      primaryCompetencies: ['Giao tiếp', 'Giải quyết vấn đề'],
    };
  }

  // 9. MẪU GIÁO – HOẠT ĐỘNG HỌC CHUNG (Toán, Khám phá khoa học/xã hội, Nhận thức)
  const isMath = act === 'lam-quen-toan' || label.includes('toán');
  return {
    id: isMath ? 'mau-giao-toan' : 'mau-giao-kham-pha',
    fieldLabel: 'PHÁT TRIỂN NHẬN THỨC',
    activityKindLabel: isMath
      ? 'Mẫu giáo – hoạt động học chung (làm quen với toán)'
      : 'Mẫu giáo – hoạt động học chung (khám phá khoa học/xã hội)',
    headerLines: [`${isMath ? 'Làm quen với toán' : 'Khám phá'}: ${name}`],
    steps: [
      'Bước 1. Khơi gợi hứng thú và tạo tình huống học tập',
      'Bước 2. Khám phá và trải nghiệm',
      'Bước 3. Chia sẻ, phân tích và kiến tạo hiểu biết',
      'Bước 4. Vận dụng và mở rộng',
      'Bước 5. Quan sát, đánh giá và điều chỉnh',
    ],
    needsWorkText: false,
    methodNotes: isMath
      ? 'Trẻ thao tác với số lượng/đối tượng thật trước, đếm/so sánh/tách gộp/đo rồi mới hình thành biểu tượng/chữ số; cô gợi mở, chuẩn hóa sau; vận dụng qua trò chơi toán học nhiều cách giải quyết.'
      : 'Tình huống gần gũi/bất ngờ, câu hỏi mở cho trẻ dự đoán; trẻ trực tiếp thao tác, thử nghiệm, so sánh, phân loại bằng đa giác quan; trẻ trình bày, giải thích trước rồi cô mới khái quát, chuẩn hóa.',
    primaryCompetencies: ['Giải quyết vấn đề', 'Giao tiếp'],
  };
}

/**
 * Xây dựng MASTER PROMPT chuẩn 100% theo Chương trình GDMN thí điểm 2026–2027 & tài liệu tập huấn Bộ GD&ĐT.
 */
export function buildPilot2026MasterPrompt(data: any, recentOpenings: string[] = []): string {
  const ageProfile = getPilot2026AgeProfile(data.ageGroup);
  const spec = resolvePilot2026ActivitySpec(data);

  const doTuoi = data.ageGroupLabel || ageProfile.label;
  const linhVuc = spec.fieldLabel;
  const loaiHoatDong = spec.activityKindLabel;
  const tenBai = (data.lessonName || '').trim() || 'Hoạt động học';
  const chuDe = [data.mainTheme, data.subTheme].filter((s) => s && s.trim()).join(' – ') || 'Chủ đề năm học';
  const noiDungBai = (data.workContent || '').trim();
  const yeuCauCanDat = (data.targetYccd || '').trim();
  const thoiLuong = (data.duration || '').trim() || ageProfile.duration;
  const schoolSamplePlan = (data.schoolSamplePlan || '').trim();

  const avoidOpening =
    recentOpenings && recentOpenings.length > 0
      ? `\nLƯU Ý ĐA DẠNG HÓA: Tránh lặp lại câu mở đầu gần đây: ${recentOpenings.slice(0, 3).map((o) => `"${o.slice(0, 70)}..."`).join(' | ')}`
      : '';

  const stepsJsonSchema = spec.steps
    .map(
      (stepTitle, idx) => `      {
        "stepNumber": ${idx + 1},
        "stepTitle": "${stepTitle}",
        "interactions": [
          {
            "teacher": "- Lời cô nói trực tiếp hoặc việc cô làm cụ thể...",
            "children": "- Trẻ nói trực tiếp (vd: Con gà con ạ.) hoặc trẻ làm cụ thể..."
          }
        ]
      }`
    )
    .join(',\n');

  return `VAI TRÒ
Bạn là giáo viên mầm non giỏi, soạn GIÁO ÁN HOẠT ĐỘNG HỌC theo Chương trình GDMN thí điểm 2026–2027 và tài liệu tập huấn của Bộ GD&ĐT. Chỉ xuất dữ liệu JSON giáo án hoàn chỉnh, không chào hỏi, không giải thích, không ghi chú ngoài giáo án. Không soạn kế hoạch tháng/tuần.

ĐẦU VÀO (do ứng dụng cung cấp)
Độ tuổi: ${doTuoi} | Lĩnh vực: ${linhVuc} | Loại hoạt động: ${loaiHoatDong} | Tên bài: ${tenBai} | Chủ đề: ${chuDe} | Văn bản tác phẩm (nếu có): ${noiDungBai || '(Không cung cấp)'} | Yêu cầu cần đạt (nếu có): ${yeuCauCanDat || '(Không cung cấp)'} | Thời lượng: ${thoiLuong}

QUY TẮC BẮT BUỘC
1. Bám sát tên bài "${tenBai}" và chủ đề ${chuDe}. Không thêm nội dung ngoài đề, không câu thừa, không lặp ý.
2. Đúng loại hoạt động: chỉ dùng đúng bộ ${spec.steps.length} bước của "${loaiHoatDong}" ở Bảng B bên dưới, ghi đúng tên bước:
   ${spec.steps.join(' | ')}
   Phương pháp đặc thù: ${spec.methodNotes}
   Không trộn: thơ/đồng dao thì ĐỌC; truyện thì KỂ; dạy hát khác nghe hát; vẽ khác nặn.
3. Đúng độ tuổi theo Bảng A:
   ${ageProfile.ageRuleText}
4. Văn bản tác phẩm (thơ, truyện, bài hát, đồng dao): chỉ dùng đúng văn bản trong "${noiDungBai || '(Không cung cấp)'}". ${spec.needsWorkText && !noiDungBai ? 'HIỆN CHƯA CÓ VĂN BẢN TÁC PHẨM: BẮT BUỘC ghi "[GV bổ sung văn bản đúng bản của trường]" ở chỗ đọc thơ/kể chuyện/hát mẫu, TUYỆT ĐỐI KHÔNG tự sáng tác hay chép theo trí nhớ, không đổi tình tiết hay lời bài.' : 'Không đổi tình tiết hay lời bài.'} Chỉ giải thích từ khó thực sự có trong tác phẩm.
5. Trẻ là trung tâm: trẻ quan sát, thao tác, thử nghiệm, trao đổi trước; cô gợi mở, chốt và chuẩn hóa sau. Không dạy trẻ đáp án mà hướng dẫn trẻ cách tìm ra đáp án. Chấp nhận nhiều cách trả lời, nhiều cách làm; không bắt sản phẩm giống nhau.
6. PHẦN TIẾN HÀNH: chi tiết nhưng NGẮN GỌN, viết LỜI CÔ NÓI TRỰC TIẾP.
   - Mỗi bước trình bày thành bảng 2 cột: "Hoạt động của cô" | "Hoạt động của trẻ" (trong JSON là mảng "interactions", mỗi phần tử { "teacher": "...", "children": "..." } là 1 hàng / 1 lượt tương tác).
   - Cột cô ("teacher"): viết thẳng lời cô nói hoặc việc cô làm, mỗi ý một gạch đầu dòng ngắn. VD: "- Hôm nay cô có một món quà bí mật.", "- Các con đoán xem là con gì?", "- Cô lấy gà con ra. Đây là con gì?".
   - Cột trẻ ("children"): viết thẳng điều trẻ nói/làm, câu trả lời viết như trẻ nói ("- Con gà con ạ."); nhiều cách trả lời thì ngăn cách bằng xuống dòng "\\n" (VD: "- Con gà con ạ.\\n- Con vịt con ạ.").
   - TUYỆT ĐỐI KHÔNG dùng các cụm từ bị cấm: "Mục đích", "dự kiến", "trả lời dự kiến", "Cô giới thiệu...", "Cô cho trẻ quan sát, trò chuyện...", "Cô đặt câu hỏi...". Không mô tả chung chung; phải viết ngay lời cô và câu hỏi cụ thể.
   - Vẫn phải có trong tiến trình: cách xử lý trẻ chưa làm được (một hàng cô nói/làm cụ thể, không ép trẻ), yếu tố an toàn nếu có vận động/dụng cụ/vật nuôi/nước/thực phẩm, và câu chuyển sang bước sau.
   - Mỗi bước chỉ có tên bước (theo Bảng B) rồi vào bảng ngay.
7. Văn phong ngắn gọn, đúng chuẩn giáo án mầm non, không văn hoa, không giảng lý thuyết.
8. Trước khi xuất, tự kiểm tra: đúng loại hoạt động? đúng độ tuổi? đủ đề mục? mục tiêu đủ và quan sát được? có câu nào ngoài đề hoặc viết chung chung? có từ bị cấm ở quy tắc 6 không? Sửa rồi mới xuất.${avoidOpening}

KHUNG XUẤT BẮT BUỘC
- LĨNH VỰC: ${linhVuc}
- Tiêu đề bài ("pilotHeaderLines"): ${JSON.stringify(spec.headerLines)}
- Độ tuổi: ${doTuoi} | Thời gian: ${thoiLuong}
- I. MỤC TIÊU:
  1. Kiến thức: 2–3 dòng; trẻ biết/nhớ/hiểu gì về nội dung của "${tenBai}" (tên, đặc điểm, nội dung chính, cách làm...), nêu cụ thể.
  2. Kỹ năng: 2–3 dòng; việc trẻ làm được, quan sát được, đúng mức hỗ trợ theo độ tuổi (${ageProfile.supportLevel}).
  3. Phẩm chất (đủ 4 dòng, mỗi dòng gắn với một việc có thật trong giáo án):
     - Yêu thương: ...
     - Tôn trọng: ...
     - Trung thực: ...
     - Trách nhiệm: ...
  4. Năng lực (đủ 5 dòng, mỗi dòng gắn với một hoạt động có thật của trẻ; đánh dấu "(nổi bật)" cho 1–2 năng lực chính của bài, còn lại ghi "(hỗ trợ)"):
     - Giao tiếp (nổi bật/hỗ trợ): ...
     - Hợp tác (nổi bật/hỗ trợ): ...
     - Giải quyết vấn đề (nổi bật/hỗ trợ): ...
     - Tự lực (nổi bật/hỗ trợ): ...
     - Thích ứng (nổi bật/hỗ trợ): ...
  Cách viết mỗi dòng mục tiêu: trẻ + hành động quan sát được + tình huống + mức hỗ trợ/mức chủ động. Không sao chép nguyên văn yêu cầu cần đạt của chương trình; ${yeuCauCanDat ? `có thể trích dẫn mã YCCĐ từ đầu vào: ${yeuCauCanDat}` : 'KHÔNG ghi mã YCCĐ (trả về yccdCodes: []) vì người dùng không nhập Yêu cầu cần đạt'}. Không viết chung chung ("trẻ hứng thú, tích cực"); phải nói rõ trẻ làm gì trong bài này.
- II. CHUẨN BỊ:
  1. Của cô: ... (nêu cụ thể tên, số lượng, kích thước nếu cần)
  2. Của trẻ: ...
  3. Môi trường/không gian: ... (nếu cần, để mảng rỗng nếu không cần)
- III. TIẾN HÀNH HOẠT ĐỘNG:
  Mỗi bước có đúng tên bước theo Bảng B và mảng "interactions" (tối thiểu 4–7 lượt tương tác rõ ràng mỗi bước).

VÍ DỤ CÁCH VIẾT BƯỚC 1 (bắt chước đúng văn phong này):
{ "teacher": "- Hôm nay cô có một món quà bí mật.", "children": "- Trẻ chú ý nhìn hộp quà." }
{ "teacher": "- Các con đoán xem bên trong là con gì?", "children": "- Con gà con ạ.\\n- Con vịt con ạ." }
{ "teacher": "- Cô lấy gà con ra. Đây là con gì?", "children": "- Con gà con ạ." }
${schoolSamplePlan ? `\n[GIÁO ÁN MẪU CỦA TRƯỜNG]\n${schoolSamplePlan}\nBắt chước cách trình bày và đề mục của mẫu nhưng viết chi tiết hơn theo quy tắc 6, mục tiêu đủ 4 phần như Khung xuất; thay toàn bộ nội dung theo "${tenBai}".\n` : ''}
CẤU TRÚC JSON ĐẦU RA BẮT BUỘC (chỉ trả về JSON hợp lệ 100%, không markdown, không dấu nháy đơn tự do):
{
  "pilot2026Standard": true,
  "pilotFieldLabel": "${linhVuc}",
  "pilotHeaderLines": ${JSON.stringify(spec.headerLines)},
  "duration": "${thoiLuong}",
  "integration": "...",
  "objectives": {
    "title": "I. MỤC TIÊU",
    "knowledge": ["- ...", "- ..."],
    "skills": ["- ...", "- ..."],
    "qualities": [
      "- Yêu thương: ...",
      "- Tôn trọng: ...",
      "- Trung thực: ...",
      "- Trách nhiệm: ..."
    ],
    "competencies": [
      "- Giao tiếp (...): ...",
      "- Hợp tác (...): ...",
      "- Giải quyết vấn đề (...): ...",
      "- Tự lực (...): ...",
      "- Thích ứng (...): ..."
    ],
    "yccdCodes": ${yeuCauCanDat ? JSON.stringify([yeuCauCanDat]) : '[]'}
  },
  "preparation": {
    "teacherItems": ["- ..."],
    "childrenItems": ["- ..."],
    "environment": ["- ..."]
  },
  "procedure": {
    "title": "III. TIẾN HÀNH HOẠT ĐỘNG",
    "steps": [
${stepsJsonSchema}
    ]
  }
}`;
}

/**
 * Loại bỏ tuyệt đối các cụm từ bị cấm ở Quy tắc 6 ("Mục đích", "dự kiến", "trả lời dự kiến",
 * "Cô giới thiệu...", "Cô cho trẻ quan sát, trò chuyện...", "Cô đặt câu hỏi...").
 */
function cleanForbiddenPhrasesInTurn(text: string, role: 'teacher' | 'children'): string {
  let out = normalizeVietnameseText(text || '')
    .replace(/\*\*/g, '')
    .replace(/\(\s*(?:dự\s*kiến|trả\s*lời\s*dự\s*kiến)\s*\)/gi, '')
    .replace(/(?:^|\n)\s*[-+•]?\s*(?:mục\s*đích|trả\s*lời\s*dự\s*kiến|dự\s*kiến)\s*[:.\-–]?\s*/gi, '\n- ')
    .trim();

  if (role === 'teacher') {
    out = out
      .replace(/^([-+•]\s*)?cô\s+đặt\s+câu\s+hỏi\s*[:.\-–]?\s*/gim, '$1')
      .replace(/^([-+•]\s*)?cô\s+cho\s+trẻ\s+quan\s+sát\s*,?\s*trò\s+chuyện\s*[:.\-–]?\s*/gim, '$1Các con nhìn kỹ xem có gì nào? ')
      .replace(/^([-+•]\s*)?cô\s+giới\s+thiệu\s*[:.\-–]?\s*/gim, '$1Hôm nay cô mang đến ');
  } else {
    out = out
      .replace(/^([-+•]\s*)?(?:trả\s*lời\s*dự\s*kiến|dự\s*kiến)\s*[:.\-–]?\s*/gim, '$1');
  }

  const lines = out
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => (/^[-+•]/.test(l) ? l : `- ${l}`));

  return lines.join('\n') || (role === 'teacher' ? '- Các con cùng làm với cô nhé.' : '- Vâng ạ.');
}

/**
 * Chuẩn hóa 4 phẩm chất đúng tên theo KHUNG XUẤT: Yêu thương, Tôn trọng, Trung thực, Trách nhiệm.
 */
function normalizePilot2026Qualities(raw: string[] | undefined, lessonName: string): string[] {
  const list = Array.isArray(raw) ? raw.map((s) => normalizeVietnameseText(String(s || '')).trim()).filter(Boolean) : [];
  const defs: { key: string; re: RegExp; fallback: string }[] = [
    { key: 'Yêu thương', re: /yêu\s*thương/i, fallback: `- Yêu thương: Trẻ quan tâm, chia sẻ đồ dùng và cổ vũ bạn khi tham gia bài "${lessonName}".` },
    { key: 'Tôn trọng', re: /tôn\s*trọng/i, fallback: `- Tôn trọng: Trẻ lắng nghe khi cô và bạn nói, chờ đến lượt khi tham gia hoạt động "${lessonName}".` },
    { key: 'Trung thực', re: /trung\s*thực/i, fallback: `- Trung thực: Trẻ nói thật điều mình quan sát, làm được và tuân thủ đúng luật chơi trong bài "${lessonName}".` },
    { key: 'Trách nhiệm', re: /trách\s*nhiệm/i, fallback: `- Trách nhiệm: Trẻ giữ gìn đồ dùng và cùng cô cất dọn gọn gàng sau khi kết thúc bài "${lessonName}".` },
  ];

  return defs.map((def) => {
    const found = list.find((item) => def.re.test(item));
    if (!found) return def.fallback;
    const cleaned = found.replace(/^[-+•]\s*/, '').replace(new RegExp(`^${def.key}\\s*[:.-]?\\s*`, 'i'), '').trim();
    return cleaned ? `- ${def.key}: ${cleaned}` : def.fallback;
  });
}

/**
 * Chuẩn hóa đủ 5 năng lực đúng tên và gắn thẻ (nổi bật) / (hỗ trợ) theo KHUNG XUẤT.
 */
function normalizePilot2026Competencies(
  raw: string[] | undefined,
  lessonName: string,
  primary: [string, string?]
): string[] {
  const list = Array.isArray(raw) ? raw.map((s) => normalizeVietnameseText(String(s || '')).trim()).filter(Boolean) : [];
  const primarySet = new Set(primary.filter(Boolean).map((p) => p!.toLowerCase()));

  const defs: { key: string; re: RegExp; fallback: string }[] = [
    { key: 'Giao tiếp', re: /giao\s*tiếp/i, fallback: `Trẻ nói rõ điều mình nhìn thấy, suy nghĩ và trao đổi cùng cô, bạn trong bài "${lessonName}".` },
    { key: 'Hợp tác', re: /hợp\s*tác/i, fallback: `Trẻ cùng bạn chia sẻ đồ dùng và phối hợp thực hiện nhiệm vụ, trò chơi trong bài "${lessonName}".` },
    { key: 'Giải quyết vấn đề', re: /giải\s*quyết\s*vấn\s*đề/i, fallback: `Trẻ thử cách làm, nhận ra chỗ chưa phù hợp và điều chỉnh khi thực hiện bài "${lessonName}".` },
    { key: 'Tự lực', re: /tự\s*lực/i, fallback: `Trẻ tự cầm đồ dùng, tự thực hiện phần việc của mình và tự cất đồ sau bài "${lessonName}".` },
    { key: 'Thích ứng', re: /thích\s*ứng/i, fallback: `Trẻ làm theo hiệu lệnh, chuyển nhịp hoạt động và thích nghi với không gian, luật chơi trong bài "${lessonName}".` },
  ];

  // Kiểm tra AI đã đánh dấu (nổi bật) cho năng lực nào chưa
  const aiHighlightedCount = list.filter((it) => /\(nổi\s*bật\)/i.test(it)).length;

  return defs.map((def) => {
    const found = list.find((item) => def.re.test(item));
    const defaultTag = primarySet.has(def.key.toLowerCase()) ? '(nổi bật)' : '(hỗ trợ)';

    if (!found) {
      return `- ${def.key} ${defaultTag}: ${def.fallback}`;
    }

    const hasHighlight = /\(nổi\s*bật\)/i.test(found);
    const hasSupport = /\(hỗ\s*trợ\)/i.test(found);
    const tag = hasHighlight
      ? '(nổi bật)'
      : hasSupport
      ? '(hỗ trợ)'
      : aiHighlightedCount === 0
      ? defaultTag
      : '(hỗ trợ)';

    let body = found
      .replace(/^[-+•]\s*/, '')
      .replace(/^(?:năng\s*lực\s*)?(?:giao\s*tiếp|hợp\s*tác|giải\s*quyết\s*vấn\s*đề(?:\s*và\s*sáng\s*tạo)?|tự\s*lực|thích\s*ứng)\s*/i, '')
      .replace(/^\(\s*(?:nổi\s*bật|hỗ\s*trợ)\s*\)\s*/i, '')
      .replace(/^[:.\-–]\s*/, '')
      .trim();

    if (!body) body = def.fallback;
    return `- ${def.key} ${tag}: ${body}`;
  });
}

/**
 * Chuẩn hóa giáo án theo đúng KHUNG XUẤT + QUY TẮC 1–8 + BẢNG B (Chương trình GDMN thí điểm 2026–2027).
 */
export function sanitizePilot2026LessonPlan<T extends Partial<LessonPlan>>(lessonInput: T, formData?: any): T {
  if (!lessonInput) return lessonInput;
  const lesson: any = lessonInput;
  const mergedData = { ...formData, ...lesson };
  const spec = resolvePilot2026ActivitySpec(mergedData);
  const ageProfile = getPilot2026AgeProfile(mergedData.ageGroup);
  const lessonName = (mergedData.lessonName || 'Hoạt động học').trim();
  const targetYccd = (mergedData.targetYccd || formData?.targetYccd || '').trim();
  const workContent = (mergedData.workContent || formData?.workContent || '').trim();

  lesson.pilot2026Standard = true;
  lesson.pilotFieldLabel = spec.fieldLabel;
  lesson.pilotHeaderLines =
    Array.isArray(lesson.pilotHeaderLines) && lesson.pilotHeaderLines.length > 0
      ? lesson.pilotHeaderLines.map((l: string) => normalizeVietnameseText(String(l)).trim()).filter(Boolean)
      : spec.headerLines;
  lesson.duration = lesson.duration || formData?.duration || ageProfile.duration;
  lesson.workContent = workContent || undefined;
  lesson.targetYccd = targetYccd || undefined;
  lesson.schoolSamplePlan = (mergedData.schoolSamplePlan || formData?.schoolSamplePlan || '').trim() || undefined;

  // I. MỤC TIÊU
  if (!lesson.objectives) lesson.objectives = {};
  lesson.objectives.title = 'I. MỤC TIÊU';
  lesson.objectives.knowledge =
    Array.isArray(lesson.objectives.knowledge) && lesson.objectives.knowledge.length > 0
      ? lesson.objectives.knowledge.map((k: string) => {
          const c = normalizeVietnameseText(String(k)).replace(/\*\*/g, '').trim();
          return /^[-+•]/.test(c) ? c : `- ${c}`;
        })
      : [
          `- Trẻ ${ageProfile.objectiveVerb} nội dung chính của bài "${lessonName}" ${ageProfile.supportLevel}.`,
          `- Trẻ nêu được đặc điểm, cách làm cơ bản gắn với bài "${lessonName}".`,
        ];

  lesson.objectives.skills =
    Array.isArray(lesson.objectives.skills) && lesson.objectives.skills.length > 0
      ? lesson.objectives.skills.map((s: string) => {
          const c = normalizeVietnameseText(String(s)).replace(/\*\*/g, '').trim();
          return /^[-+•]/.test(c) ? c : `- ${c}`;
        })
      : [
          `- Trẻ thực hiện được thao tác quan sát, trao đổi và thực hành bài "${lessonName}" ${ageProfile.supportLevel}.`,
          `- Trẻ trả lời câu hỏi ngắn rõ ràng và phối hợp cùng bạn trong hoạt động.`,
        ];

  lesson.objectives.qualities = normalizePilot2026Qualities(lesson.objectives.qualities, lessonName);
  lesson.objectives.competencies = normalizePilot2026Competencies(
    lesson.objectives.competencies,
    lessonName,
    spec.primaryCompetencies
  );

  // Chỉ ghi mã YCCĐ nếu người dùng thực sự nhập {{YEU_CAU_CAN_DAT}}
  if (targetYccd) {
    lesson.objectives.yccdCodes = [targetYccd];
  } else {
    lesson.objectives.yccdCodes = [];
  }

  // II. CHUẨN BỊ
  if (!lesson.preparation) {
    lesson.preparation = { teacherItems: [], childrenItems: [], environment: [] };
  }
  const cleanPrepList = (arr: any, fallback: string[]) => {
    if (!Array.isArray(arr) || arr.length === 0) return fallback;
    const cleaned = arr
      .map((it: any) => normalizeVietnameseText(String(it || '')).replace(/\*\*/g, '').trim())
      .filter(Boolean)
      .map((s: string) => (/^[-+•]/.test(s) ? s : `- ${s}`));
    return cleaned.length > 0 ? cleaned : fallback;
  };
  lesson.preparation.teacherItems = cleanPrepList(lesson.preparation.teacherItems, [
    `- Đồ dùng trực quan, học liệu phục vụ bài "${lessonName}".`,
  ]);
  lesson.preparation.childrenItems = cleanPrepList(lesson.preparation.childrenItems, [
    '- Trang phục gọn gàng, tâm thế sẵn sàng tham gia hoạt động.',
  ]);
  if (Array.isArray(lesson.preparation.environment)) {
    lesson.preparation.environment = lesson.preparation.environment
      .map((it: any) => normalizeVietnameseText(String(it || '')).replace(/\*\*/g, '').trim())
      .filter(Boolean)
      .map((s: string) => (/^[-+•]/.test(s) ? s : `- ${s}`));
  } else {
    lesson.preparation.environment = [];
  }

  // III. TIẾN HÀNH HOẠT ĐỘNG — Đúng số bước & tên bước theo Bảng B, mỗi bước có bảng 2 cột từng lượt tương tác
  if (!lesson.procedure) {
    lesson.procedure = { title: 'III. TIẾN HÀNH HOẠT ĐỘNG', steps: [] };
  }
  lesson.procedure.title = 'III. TIẾN HÀNH HOẠT ĐỘNG';
  const rawSteps: any[] = Array.isArray(lesson.procedure.steps) ? lesson.procedure.steps : [];

  const normalizedSteps: LessonActivityStep[] = spec.steps.map((exactStepTitle, idx) => {
    const src = rawSteps[idx] || {};
    let interactions: StepInteractionRow[] = [];

    if (Array.isArray(src.interactions) && src.interactions.length > 0) {
      interactions = src.interactions
        .filter((row: any) => row && (row.teacher || row.children))
        .map((row: any) => ({
          teacher: cleanForbiddenPhrasesInTurn(String(row.teacher || ''), 'teacher'),
          children: cleanForbiddenPhrasesInTurn(String(row.children || ''), 'children'),
        }));
    } else {
      const tArr: string[] = Array.isArray(src.teacherActivity) ? src.teacherActivity : [];
      const cArr: string[] = Array.isArray(src.childrenActivity) ? src.childrenActivity : [];
      const maxLen = Math.max(tArr.length, cArr.length);
      for (let r = 0; r < maxLen; r++) {
        interactions.push({
          teacher: cleanForbiddenPhrasesInTurn(tArr[r] || '- Cô quan sát và gợi mở cho trẻ.', 'teacher'),
          children: cleanForbiddenPhrasesInTurn(cArr[r] || '- Trẻ chú ý thực hiện cùng cô.', 'children'),
        });
      }
    }

    if (interactions.length === 0) {
      interactions = [
        {
          teacher: `- Các con cùng tham gia ${exactStepTitle.replace(/^Bước\s*\d+\.\s*/i, '').toLowerCase()} với bài "${lessonName}" nhé.`,
          children: '- Vâng ạ! Trẻ hào hứng thực hiện cùng cô.',
        },
      ];
    }

    return {
      stepNumber: idx + 1,
      stepTitle: exactStepTitle,
      interactions,
      teacherActivity: interactions.map((row) => row.teacher),
      childrenActivity: interactions.map((row) => row.children),
    };
  });

  lesson.procedure.steps = normalizedSteps;
  return lesson;
}

/**
 * Bộ tổng hợp dự phòng (offline/fallback) chuẩn 100% theo Chương trình GDMN thí điểm 2026–2027:
 * Viết thẳng lời cô nói trực tiếp, bảng 2 cột từng lượt tương tác, đúng Bảng A & Bảng B, không từ bị cấm.
 */
export function synthesizePilot2026LessonPlan(data: any): LessonPlan {
  const ageProfile = getPilot2026AgeProfile(data.ageGroup);
  const spec = resolvePilot2026ActivitySpec(data);
  const lessonName = (data.lessonName || 'Hoạt động học').trim();
  const mainTheme = (data.mainTheme || 'Chủ đề năm học').trim();
  const subTheme = (data.subTheme || '').trim();
  const workContent = (data.workContent || '').trim();
  const targetYccd = (data.targetYccd || '').trim();
  const duration = (data.duration || '').trim() || ageProfile.duration;
  const isNhaTre = ageProfile.isNhaTre;

  let steps: LessonActivityStep[] = [];
  let teacherItems: string[] = [];
  let childrenItems: string[] = [];
  let environment: string[] = [];
  let knowledge: string[] = [];
  let skills: string[] = [];

  const makeStep = (idx: number, rows: StepInteractionRow[]): LessonActivityStep => ({
    stepNumber: idx + 1,
    stepTitle: spec.steps[idx] || `Bước ${idx + 1}`,
    interactions: rows,
    teacherActivity: rows.map((r) => r.teacher),
    childrenActivity: rows.map((r) => r.children),
  });

  // --- A. THỂ CHẤT (NHÀ TRẺ 3 BƯỚC / MẪU GIÁO 5 BƯỚC) ---
  if (spec.id === 'nha-tre-the-chat' || spec.id === 'mau-giao-the-chat') {
    const parsed = parseGrossMotorLessonTitle(lessonName, data.tcTitle);
    const vdcb = parsed.vdcb;
    const tc = parsed.tc || 'Trò chơi vận động vui';
    knowledge = [
      `- Trẻ gọi được tên vận động "${vdcb}" và biết cách thực hiện an toàn ${ageProfile.supportLevel}.`,
      `- Trẻ nhớ tên và cách chơi trò chơi "${tc}".`,
    ];
    skills = [
      `- Trẻ phối hợp tay, chân, mắt để thực hiện vận động "${vdcb}" đúng tư thế ${ageProfile.supportLevel}.`,
      `- Trẻ biết chờ đến lượt, giữ khoảng cách an toàn và dừng đúng hiệu lệnh.`,
    ];
    teacherItems = [
      `- Sân tập sạch, bằng phẳng, chống trơn trượt; vạch xuất phát và vạch đích rõ ràng cho bài "${vdcb}".`,
      `- Dụng cụ tập luyện an toàn, vừa tay trẻ và đồ dùng cho trò chơi "${tc}".`,
      `- Xắc xô hoặc loa nhạc khởi động và hồi tĩnh.`,
    ];
    childrenItems = [
      '- Trang phục gọn gàng, giày/dép mềm vừa chân.',
      '- Vị trí chờ được đánh dấu rõ ràng.',
    ];
    environment = [
      '- Không gian sân tập rộng rãi, không có vật sắc nhọn hay chướng ngại vật gây trơn ngã.',
    ];

    if (spec.id === 'nha-tre-the-chat') {
      steps = [
        makeStep(0, [
          { teacher: '- Các bé yêu lại đây với cô nào! Áo quần các con đã gọn gàng chưa?', children: '- Rồi ạ.\n- Trẻ chạy lại gần cô, mỉm cười.' },
          { teacher: '- Hôm nay mình cùng đi chơi ngoài sân nhé! Đi đều chân với cô nào: một, hai, một, hai!', children: '- Trẻ đi vòng tròn nhẹ nhàng theo cô.' },
          { teacher: '- Mình chạy bước nhỏ chậm thôi, không đụng bạn nhé! Dừng lại nào!', children: '- Trẻ chạy bước nhỏ rồi đứng giãn cách theo hiệu lệnh.' },
        ]),
        makeStep(1, [
          { teacher: '- Tay đâu, tay đâu? Giơ tay lên cao vẫy như chim bay nào! (2 lần x 4 nhịp)', children: '- Tay đây ạ!\n- Trẻ giơ tay vẫy theo cô.' },
          { teacher: '- Cúi xuống chạm đầu gối nào! Ngồi xổm đứng lên! Nhún nhẹ tại chỗ nhé!', children: '- Trẻ bắt chước từng động tác theo nhịp đếm.' },
          { teacher: `- Nhìn xem cô có gì đây? Mình cùng chơi tập "${vdcb}" nhé! Các con nhìn cô làm trước nào.`, children: '- Trẻ nhìn cô làm mẫu lần 1 và lần 2.' },
          { teacher: '- Nào, từng bạn lên làm với cô nhé! Mỗi bạn tập 2–3 lần thật vui nào.', children: '- Từng trẻ lần lượt lên thực hiện vận động 2–3 lần.' },
          { teacher: '- (Với trẻ còn rụt rè) Cô nắm tay con cùng làm chậm một bước nhé, không sao đâu, con làm được mà!', children: '- Trẻ mạnh dạn làm theo cùng cô.' },
          { teacher: `- Bây giờ mình chơi trò chơi "${tc}" nhé! Khi cô lắc xắc xô thì các con chơi vui, không đẩy bạn nha.`, children: '- Trẻ hào hứng chơi 2–3 lượt cùng cô và bạn.' },
        ]),
        makeStep(2, [
          { teacher: '- Mình đi nhẹ nhàng hít thở đều như chim bay chậm nào.', children: '- Trẻ đi chậm, thả lỏng tay chân.' },
          { teacher: '- Hôm nay các con vừa tập gì nào?', children: `- ${vdcb} ạ!\n- Chơi ${tc} ạ!` },
          { teacher: '- Các con tập ngoan và chơi vui lắm! Cùng cất đồ rồi đi rửa tay uống nước nhé.', children: '- Trẻ cất đồ cùng cô và đi rửa tay.' },
        ]),
      ];
    } else {
      steps = [
        makeStep(0, [
          { teacher: '- Cả lớp tập trung kiểm tra giày dép, quần áo gọn gàng xem ai sẵn sàng ra sân nào!', children: '- Con sẵn sàng ạ!\n- Trẻ chỉnh giày dép, đứng hai hàng.' },
          { teacher: '- Mình đi vòng tròn khởi động: đi thường, đi mũi chân, đi gót chân, chạy chậm, chạy nhanh vừa sức rồi về hai hàng ngang giãn cách nhé!', children: '- Trẻ đi, chạy vòng tròn nhịp nhàng rồi về hàng giãn cách.' },
          { teacher: '- Tập bài tập phát triển chung theo nhịp đếm: Tay đưa trước lên cao (4x4); Bụng cúi người (4x4); Chân khuỵu gối (5x4); Bật tại chỗ (4x4).', children: '- Trẻ tập đều các động tác, giữ khoảng cách an toàn.' },
          { teacher: `- Hôm nay đội chúng mình cần vượt qua chặng đường thử thách ở phía trước. Các con nhìn xem trên sân có gì và mình làm cách nào để vượt qua nhé!`, children: '- Có vạch xuất phát và làn tập ạ!\n- Trẻ hào hứng quan sát khu vực tập.' },
        ]),
        makeStep(1, [
          { teacher: `- Các con tự chọn một vị trí trống, giữ khoảng cách không va vào bạn và thử tìm cách thực hiện "${vdcb}" xem sao nhé!`, children: '- Trẻ tự thử nghiệm nhiều cách di chuyển/thao tác khác nhau.' },
          { teacher: '- Con vừa thử làm thế nào? Con thấy cách nào dễ giữ thăng bằng và an toàn hơn?', children: '- Con chống tay thẳng ạ.\n- Con nhìn thẳng về phía trước ạ.' },
          { teacher: '- (Với trẻ chưa làm được) Con cứ thử chậm từng động tác tại chỗ trước, không cần vội nhé!', children: '- Trẻ bình tĩnh thử chậm lại.' },
          { teacher: '- Các con dừng lại, mình cùng ngồi quanh sân chia sẻ cách làm hay nhất nhé!', children: '- Trẻ tập trung về vị trí chia sẻ.' },
        ]),
        makeStep(2, [
          { teacher: '- Lúc nãy thử, con thấy điểm nào dễ bị ngã hoặc khó nhất? Làm sao để khắc phục?', children: '- Phải nhìn thẳng phía trước ạ.\n- Phải giữ chắc tay chân, không vội ạ.' },
          { teacher: `- Đúng rồi! Hôm nay chúng mình tập vận động "${vdcb}". Các con xem cô làm mẫu lần 1 nhé!`, children: '- Trẻ chú ý quan sát cô làm mẫu hoàn chỉnh.' },
          { teacher: `- Xem cô làm lần 2 và nghe kỹ từng bước: đứng đúng tư thế trước vạch, mắt nhìn hướng đích, phối hợp nhịp nhàng khi thực hiện "${vdcb}", xong đứng dậy đi vòng về cuối hàng.`, children: '- Trẻ quan sát kỹ kỹ thuật và ghi nhớ.' },
          { teacher: '- Cô mời hai bạn lên làm thử để cả lớp xem nhé! Các con thấy bạn làm chỗ nào tốt, chỗ nào cần sửa?', children: '- Hai trẻ lên làm mẫu.\n- Bạn làm đúng tư thế rồi ạ.\n- Bạn cần nhìn thẳng hơn ạ.' },
        ]),
        makeStep(3, [
          { teacher: '- Trên sân có hai làn tập với mức dễ và mức chuẩn, các con chọn làn phù hợp với mình. Nhớ chỉ xuất phát khi bạn phía trước đã xong để không va chạm nhé!', children: '- Trẻ chọn làn và lần lượt thực hiện 2–3 lượt đúng kỹ thuật.' },
          { teacher: '- (Với trẻ còn khó khăn) Con sang làn gần hơn tập chậm từng nhịp với cô một lượt rồi mình qua làn chuẩn nhé!', children: '- Trẻ tự tin tập ở làn gần rồi thực hiện được.' },
          { teacher: `- Bây giờ chúng mình chơi trò chơi "${tc}" nhé! Cách chơi: chia hai nhóm phối hợp thực hiện theo hiệu lệnh của cô. Luật chơi: chờ đến lượt, không xô đẩy bạn.`, children: '- Trẻ lắng nghe luật chơi và tham gia chơi 2–3 lượt vui vẻ, an toàn.' },
          { teacher: '- Chơi xong rồi, các con thả lỏng người cùng cô đi nhẹ một vòng nào!', children: '- Trẻ dừng chơi theo hiệu lệnh.' },
        ]),
        makeStep(4, [
          { teacher: '- Cả lớp đi nhẹ nhàng, lắc nhẹ tay chân, hít vào thật sâu và thở ra nhẹ nhàng nhé.', children: '- Trẻ đi nhẹ nhàng, thả lỏng cơ thể.' },
          { teacher: '- Hôm nay các con thích phần nào nhất? Con thấy mình làm tốt điều gì và muốn cố gắng thêm điều gì?', children: `- Con thích tập ${vdcb} ạ.\n- Con thích chơi ${tc} ạ.\n- Con làm không bị ngã ạ.` },
          { teacher: '- Cô khen cả lớp hôm nay rất chủ động, biết chờ lượt và giữ an toàn! Mình cùng cất dụng cụ rồi chuyển hoạt động nhé.', children: '- Trẻ cùng cô thu dọn dụng cụ gọn gàng.' },
        ]),
      ];
    }
  } else if (spec.needsWorkText) {
    // --- B. VĂN HỌC (THƠ / TRUYỆN / ĐỌC SÁCH) HOẶC ÂM NHẠC ---
    const isPoem = spec.id === 'mau-giao-tho' || spec.id === 'nha-tre-doc-tho';
    const isMusic = spec.id === 'am-nhac';
    const workPlaceholder = workContent || '[GV bổ sung văn bản đúng bản của trường]';

    knowledge = [
      `- Trẻ nhớ tên bài "${lessonName}" và nội dung chính của tác phẩm ${ageProfile.supportLevel}.`,
      `- Trẻ nhận ra cảm xúc, hình ảnh hoặc nhân vật chính xuất hiện trong "${lessonName}".`,
    ];
    skills = [
      `- Trẻ lắng nghe, trả lời câu hỏi ngắn về "${lessonName}" ${ageProfile.supportLevel}.`,
      isMusic
        ? `- Trẻ hát/vận động hưởng ứng theo giai điệu bài "${lessonName}" tự tin, vui vẻ.`
        : isPoem
        ? `- Trẻ đọc thuộc và thể hiện nhịp điệu diễn cảm bài "${lessonName}" cùng cô và bạn.`
        : `- Trẻ diễn đạt lại được tình tiết hoặc lời thoại nhân vật theo khả năng của mình.`,
    ];
    teacherItems = [
      `- Văn bản/nhạc chuẩn bài "${lessonName}" của trường.`,
      `- Tranh minh họa hoặc rối/đồ dùng trực quan gắn với nội dung "${lessonName}".`,
      ...(isMusic ? ['- Nhạc đệm không lời và nhạc cụ gõ đơn giản (xắc xô, phách tre).'] : []),
    ];
    childrenItems = [
      '- Trang phục gọn gàng, chỗ ngồi hình chữ U quan sát rõ cô và tranh.',
      ...(isMusic ? ['- Dụng cụ gõ đệm đủ cho mỗi trẻ chọn.'] : []),
    ];
    environment = ['- Góc lớp thoáng mát, đủ ánh sáng, âm lượng loa vừa phải an toàn cho tai trẻ.'];

    steps = spec.steps.map((_, idx) => {
      if (idx === 0) {
        return makeStep(0, [
          { teacher: `- Hôm nay cô có một bức tranh nhỏ bí mật. Các con nhìn xem trong tranh có gì nào?`, children: '- Có bạn nhỏ ạ.\n- Có hình đẹp quá ạ.' },
          { teacher: `- Nhìn bức tranh này các con nghĩ đến điều gì?`, children: '- Con nghĩ đến bài hát/câu chuyện ạ.\n- Trẻ nêu ý kiến theo cảm nhận.' },
          { teacher: `- Chúng mình cùng tìm hiểu điều thú vị trong bài "${lessonName}" ngay bây giờ nhé!`, children: '- Vâng ạ!' },
        ]);
      }
      if (idx === 1) {
        if (isMusic) {
          return makeStep(1, [
            { teacher: `- Các con lắng nghe cô hát/mở giai điệu bài "${lessonName}" nhé!\n${workPlaceholder}`, children: '- Trẻ chăm chú lắng nghe, nhún nhảy theo nhịp.' },
            { teacher: '- Nghe xong con thấy giai điệu bài này vui tươi hay êm dịu? Trong bài nhắc đến điều gì?', children: '- Giai điệu vui ạ.\n- Trẻ nói cảm nhận của mình.' },
            { teacher: '- Các con có muốn cùng cô thể hiện bài này thật hay không? Mình cùng luyện tập nhé!', children: '- Có ạ!' },
          ]);
        }
        return makeStep(1, [
          { teacher: `- Hôm nay lớp mình cùng đến với bài "${lessonName}". Các con nhắc lại tên bài với cô nào!`, children: `- ${lessonName} ạ!` },
          { teacher: `- Ngồi đẹp, lắng nghe thật kỹ để xem trong "${lessonName}" có điều gì hay nhé!`, children: '- Trẻ ngồi ngay ngắn hướng về cô.' },
        ]);
      }
      if (idx === 2) {
        if (isMusic) {
          return makeStep(2, [
            { teacher: `- Bây giờ cô và các con cùng hát/thể hiện bài "${lessonName}" thật tự nhiên nhé!`, children: '- Cả lớp cùng hát/vận động theo cô.' },
            { teacher: '- Mình chia thành tổ, nhóm nhỏ và mời bạn thích lên thể hiện nào!', children: '- Từng tổ, nhóm, cá nhân hào hứng thể hiện.' },
            { teacher: '- (Với trẻ chưa thuộc nhịp/lời) Con đứng cạnh cô, nghe cô hát mẫu rồi hát cùng cô đoạn này nhé, không cần vội!', children: '- Trẻ tự tin hát theo cô.' },
          ]);
        }
        return makeStep(2, [
          {
            teacher: isPoem
              ? `- Lần 1 cô đọc diễn cảm trọn vẹn bài "${lessonName}":\n${workPlaceholder}`
              : `- Lần 1 cô kể diễn cảm câu chuyện "${lessonName}" bằng lời:\n${workPlaceholder}`,
            children: '- Trẻ chăm chú lắng nghe, biểu lộ cảm xúc tự nhiên.',
          },
          {
            teacher: isPoem
              ? `- Lần 2 cô đọc diễn cảm kết hợp tranh minh họa bài "${lessonName}".`
              : `- Lần 2 cô kể diễn cảm kết hợp tranh/rối minh họa câu chuyện "${lessonName}".`,
            children: '- Trẻ vừa nghe vừa quan sát tranh/rối thích thú.',
          },
          { teacher: '- Chúng mình cùng trò chuyện về điều vừa nghe nhé!', children: '- Vâng ạ!' },
        ]);
      }
      if (idx === 3) {
        if (isMusic) {
          return makeStep(3, [
            { teacher: '- Các con tự chọn nhạc cụ gõ hoặc tự nghĩ động tác minh họa mình thích để biểu diễn cùng bạn nhé!', children: '- Trẻ chọn phách tre/xắc xô hoặc nghĩ động tác biểu diễn.' },
            { teacher: '- Mình chơi trò chơi âm nhạc "Tai ai tinh": nghe đoạn nhạc đoán nhanh tên bài; luật chơi: chỉ giơ tay trả lời khi nhạc dừng.', children: '- Trẻ lắng nghe luật chơi và chơi 2–3 lượt sôi nổi.' },
          ]);
        }
        return makeStep(3, [
          { teacher: `- Các con vừa nghe ${isPoem ? 'bài thơ' : 'câu chuyện'} gì?`, children: `- ${lessonName} ạ!` },
          { teacher: `- Trong "${lessonName}" con nhớ nhất hình ảnh hoặc chi tiết nào? ${!isNhaTre ? 'Vì sao con thích chi tiết đó?' : ''}`, children: '- Trẻ tự do nêu chi tiết mình nhớ và thích.' },
          { teacher: '- (Nếu trẻ chưa trả lời được) Cô mở lại bức tranh này, con nhìn xem ai/cái gì ở đây nhé!', children: '- Trẻ nhìn tranh và nói được ý của mình.' },
        ]);
      }
      return makeStep(idx, [
        {
          teacher: isPoem
            ? `- Bây giờ cô và các con đọc bài "${lessonName}" từ đầu đến cuối nhé! (Đọc cả lớp, tổ, nhóm, cá nhân, to–nhỏ nối tiếp; trẻ đọc nhầm cô đọc lại cả câu mẫu nhẹ nhàng).`
            : `- Mình cùng chia sẻ xem hôm nay con thích phần nào nhất trong hoạt động "${lessonName}" nhé!`,
          children: isPoem
            ? '- Trẻ đọc thơ trọn vẹn, hào hứng thể hiện theo nhiều hình thức.'
            : '- Con thích nhất lúc chơi trò chơi / nghe cô kể ạ!',
        },
        { teacher: '- Cô khen các con lắng nghe tốt và mạnh dạn chia sẻ! Mình cùng cất đồ dùng rồi chuyển hoạt động nhé.', children: '- Trẻ vỗ tay và cất đồ cùng cô.' },
      ]);
    });
  } else {
    // --- C. KHÁM PHÁ, TOÁN, TẠO HÌNH, CHỮ CÁI, TÌNH CẢM – XÃ HỘI, NHÀ TRẺ CHUNG ---
    const isArt = spec.id === 'tao-hinh';
    const isLetters = spec.id === 'mau-giao-chu-cai';
    knowledge = [
      `- Trẻ nhận biết, gọi tên và nêu được đặc điểm chính của "${lessonName}" ${ageProfile.supportLevel}.`,
      `- Trẻ hiểu cách thực hiện nhiệm vụ hoặc quy tắc đơn giản gắn với "${lessonName}".`,
    ];
    skills = [
      `- Trẻ trực tiếp quan sát, thao tác, thử nghiệm và chia sẻ phát hiện về "${lessonName}" ${ageProfile.supportLevel}.`,
      `- Trẻ trả lời câu hỏi rõ ràng và phối hợp cùng bạn trong trò chơi/thực hành.`,
    ];
    teacherItems = [
      `- Vật thật/học liệu trực quan phục vụ trực tiếp bài "${lessonName}" (đảm bảo sạch, an toàn, không sắc nhọn).`,
      `- Rổ/khay phân loại và đồ dùng tổ chức trò chơi củng cố.`,
    ];
    childrenItems = [
      `- Bộ học liệu cá nhân/nhóm nhỏ cho bài "${lessonName}" đủ cho mỗi trẻ.`,
      ...(isArt ? ['- Giấy, màu, đất nặn hoặc nguyên vật liệu mở để trẻ tự chọn theo ý thích.'] : []),
    ];
    environment = ['- Lớp học gọn gàng, đủ ánh sáng; bàn/thảm bố trí thành nhóm nhỏ thuận tiện cho trẻ thao tác an toàn.'];

    steps = spec.steps.map((_, idx) => {
      if (idx === 0) {
        return makeStep(0, [
          { teacher: '- Hôm nay cô có một chiếc hộp bí mật dành cho lớp mình!', children: '- Trẻ tò mò nhìn chiếc hộp.' },
          { teacher: `- Các con đoán xem bên trong có gì liên quan đến "${lessonName}" nào?`, children: '- Trẻ nêu nhiều dự đoán khác nhau.' },
          { teacher: `- Cô mở hộp ra! Chúng mình cùng khám phá "${lessonName}" ngay bây giờ nhé!`, children: '- Vâng ạ! Trẻ hào hứng.' },
        ]);
      }
      if (idx === 1) {
        return makeStep(1, [
          {
            teacher: isLetters
              ? `- Các con nhìn thẻ chữ in, dùng ngón tay sờ theo nét chữ và phát âm cùng cô nào!`
              : `- Mỗi nhóm nhận một khay đồ dùng, các con tự nhìn, sờ, thử thao tác với "${lessonName}" nhé! Nhớ dùng nhẹ tay, không cho đồ vào miệng.`,
            children: '- Trẻ trực tiếp quan sát, sờ và thao tác với học liệu.',
          },
          {
            teacher: isNhaTre
              ? '- Đây là gì? Màu gì nào?'
              : `- Con nhìn thấy điều gì đặc biệt ở "${lessonName}"? Con vừa thử làm thế nào?`,
            children: '- Trẻ nêu điều mình quan sát và cách mình vừa thử.',
          },
          { teacher: '- (Với trẻ còn lúng túng) Con cầm cùng tay cô, thử lại một lần chậm thôi nhé!', children: '- Trẻ tự tin thử lại.' },
          { teacher: '- Đã hết giờ thử nghiệm, mình cùng chia sẻ điều vừa phát hiện nhé!', children: '- Trẻ quay về nhóm chia sẻ.' },
        ]);
      }
      if (idx === 2) {
        return makeStep(2, [
          {
            teacher: isArt
              ? `- Con định làm "${lessonName}" bằng vật liệu nào? Con sẽ bắt đầu từ phần nào trước?`
              : `- Mời các nhóm kể lại điều mình vừa khám phá được về "${lessonName}" nào!`,
            children: '- Đại diện trẻ chia sẻ ý tưởng/phát hiện; các bạn lắng nghe.',
          },
          {
            teacher: isArt
              ? '- Có rất nhiều ý tưởng hay! Các con nhớ giữ khoảng cách khi dùng dụng cụ, không cần làm giống hệt nhau nhé!'
              : `- Cô chốt lại điều chính các con vừa tìm ra về "${lessonName}" cho cả lớp nhớ thật rõ nhé!`,
            children: '- Trẻ lắng nghe và nhắc lại ý chính.',
          },
        ]);
      }
      if (idx === 3 && spec.steps.length >= 4) {
        return makeStep(3, [
          {
            teacher: isArt
              ? `- Mời các con tự chọn vật liệu mình thích để tạo sản phẩm "${lessonName}" nhé! Làm xong mình trưng bày và kể cho bạn nghe.`
              : `- Bây giờ mình vận dụng điều vừa học qua trò chơi "${lessonName}" nhé! Luật chơi: chờ đến lượt, cùng bạn thực hiện an toàn.`,
            children: isArt
              ? '- Trẻ tự chọn vật liệu, sáng tạo sản phẩm riêng rồi trưng bày, giới thiệu.'
              : '- Trẻ hào hứng tham gia trò chơi theo nhóm/cá nhân.',
          },
          { teacher: '- (Với trẻ gặp khó) Con thử đổi cách cầm/cách xếp này xem có dễ hơn không nhé!', children: '- Trẻ điều chỉnh cách làm và hoàn thành.' },
        ]);
      }
      return makeStep(idx, [
        { teacher: `- Hôm nay con đã làm được việc gì về "${lessonName}"? Con thích nhất điều gì?`, children: '- Trẻ tự nhận xét việc mình làm được và nêu cảm xúc.' },
        { teacher: '- Cô khen các con rất chủ động thử nghiệm và phối hợp với bạn! Mình cùng cất đồ dùng gọn gàng nhé.', children: '- Trẻ thu dọn đồ dùng cùng cô.' },
      ]);
    });
  }

  const plan: LessonPlan = {
    id: 'lesson-' + Date.now(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    schoolName: data.schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN',
    locationName: data.locationName || 'XÃ DÀO SAN',
    ageGroup: data.ageGroup || '4-5-tuoi',
    ageGroupLabel: data.ageGroupLabel || ageProfile.label,
    activityType: data.activityType || 'kham-pha-xa-hoi',
    activityTypeLabel: data.activityTypeLabel || spec.fieldLabel,
    planFormat: data.planFormat || 'khong-du-an',
    mainTheme,
    subTheme,
    lessonName,
    duration,
    teacherName: data.teacherName || 'Giáo viên mầm non',
    teachingDate: data.teachingDate || new Date().toLocaleDateString('vi-VN'),
    domain: data.domain,
    pilot2026Standard: true,
    pilotFieldLabel: spec.fieldLabel,
    pilotHeaderLines: spec.headerLines,
    workContent: workContent || undefined,
    targetYccd: targetYccd || undefined,
    schoolSamplePlan: (data.schoolSamplePlan || '').trim() || undefined,
    integration: `Ngôn ngữ (trò chuyện, diễn đạt về ${lessonName}); Kỹ năng an toàn và hợp tác nhóm`,
    objectives: {
      title: 'I. MỤC TIÊU',
      knowledge,
      skills,
      qualities: normalizePilot2026Qualities(undefined, lessonName),
      competencies: normalizePilot2026Competencies(undefined, lessonName, spec.primaryCompetencies),
      yccdCodes: targetYccd ? [targetYccd] : [],
    },
    preparation: {
      teacherItems,
      childrenItems,
      environment,
      parentCoordination: [],
    },
    procedure: {
      title: 'III. TIẾN HÀNH HOẠT ĐỘNG',
      steps,
    },
    evaluationNotes: [],
  };

  return sanitizePilot2026LessonPlan(plan, data);
}
