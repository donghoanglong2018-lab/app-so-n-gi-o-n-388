import { LessonPlan, PEActivityForm } from '../types';
import {
  isNhaTreAgeId,
  getPEProcedureSteps,
  sanitizeVerifiedPEYccdCodes,
} from './peKnowledgeBase';

/**
 * Đọc nội dung giáo án và xác định thật chính xác nội dung tích hợp liên môn/lĩnh vực.
 * Theo chuẩn GDMN: Tích hợp các lĩnh vực phát triển (Ngôn ngữ, Nghệ thuật, Thể chất, Nhận thức, Tình cảm - KNXH)
 * Ví dụ: Ngôn ngữ (nghe, nói); Nghệ thuật (âm nhạc)
 */
export function deriveIntegratedContent(lesson: Partial<LessonPlan>): string {
  if (lesson.integration && typeof lesson.integration === 'string' && lesson.integration.trim().length > 0) {
    let clean = lesson.integration.trim();
    // Bỏ tiền tố thừa nếu có
    if (clean.toLowerCase().startsWith('tích hợp:')) {
      clean = clean.substring(clean.indexOf(':') + 1).trim();
    }
    if (clean.startsWith('-')) {
      clean = clean.substring(1).trim();
    }
    if (clean) return clean;
  }

  const actType = (lesson.activityType || '').toLowerCase();
  const actLabel = (lesson.activityTypeLabel || '').toLowerCase();
  const lessonName = (lesson.lessonName || '').trim();

  // Tập hợp toàn bộ văn bản của các bước tiến trình để phân tích nội dung thực tế
  let stepsText = '';
  if (lesson.procedure && Array.isArray(lesson.procedure.steps)) {
    lesson.procedure.steps.forEach((step) => {
      stepsText += ' ' + (step.stepTitle || '');
      if (Array.isArray(step.teacherActivity)) {
        stepsText += ' ' + step.teacherActivity.join(' ');
      }
      if (Array.isArray(step.childrenActivity)) {
        stepsText += ' ' + step.childrenActivity.join(' ');
      }
    });
  }
  const fullText = (lessonName + ' ' + stepsText).toLowerCase();

  const parts: string[] = [];

  // 1. Phân tích tích hợp Ngôn ngữ (nếu bài chính không phải là Làm quen văn học / Chữ cái)
  const isMainLanguage = actType.includes('van-hoc') || actType.includes('chu-cai') || actType.includes('ngon-ngu');
  if (!isMainLanguage) {
    if (fullText.includes('đàm thoại') || fullText.includes('câu hỏi mở') || fullText.includes('trả lời câu hỏi')) {
      parts.push('Ngôn ngữ (nghe, nói, đàm thoại trả lời câu hỏi mở)');
    } else if (fullText.includes('thơ') || fullText.includes('kể chuyện') || fullText.includes('mô tả')) {
      parts.push('Ngôn ngữ (nghe, nói, mở rộng vốn từ)');
    } else {
      parts.push('Ngôn ngữ (nghe, nói)');
    }
  }

  // 2. Phân tích tích hợp Nghệ thuật (Âm nhạc / Tạo hình)
  const isMainMusic = actType.includes('am-nhac');
  const isMainArt = actType.includes('tao-hinh');
  const hasMusic = fullText.includes('hát') || fullText.includes('bài hát') || fullText.includes('âm nhạc') || fullText.includes('giai điệu') || fullText.includes('vận động theo nhạc');
  const hasArt = fullText.includes('vẽ') || fullText.includes('xé dán') || fullText.includes('nặn') || fullText.includes('tạo hình') || fullText.includes('tô màu') || fullText.includes('in tranh');

  if (!isMainMusic && !isMainArt) {
    if (hasMusic && hasArt) {
      parts.push('Nghệ thuật (âm nhạc, tạo hình)');
    } else if (hasMusic) {
      // Tìm xem có tên bài hát cụ thể trong ngoặc kép không
      const songMatch = stepsText.match(/(?:bài hát|hát bài|giai điệu bài)\s+["“]([^"”]+)["”]/i);
      if (songMatch && songMatch[1]) {
        parts.push(`Nghệ thuật (âm nhạc: bài hát "${songMatch[1].trim()}")`);
      } else {
        parts.push('Nghệ thuật (âm nhạc)');
      }
    } else if (hasArt) {
      parts.push('Nghệ thuật (tạo hình)');
    } else {
      // Mặc định cho tiết mầm non thường tích hợp âm nhạc ở phần khởi động/kết thúc
      parts.push('Nghệ thuật (âm nhạc)');
    }
  } else if (isMainMusic && hasArt) {
    parts.push('Nghệ thuật (tạo hình)');
  } else if (isMainArt && hasMusic) {
    parts.push('Nghệ thuật (âm nhạc)');
  }

  // 3. Phân tích tích hợp Giáo dục thể chất
  const isMainPhysical = actType.includes('the-chat');
  if (!isMainPhysical) {
    const hasMovementGame = fullText.includes('trò chơi vận động') || fullText.includes('chạy') || fullText.includes('bật') || fullText.includes('tiếp sức') || fullText.includes('thi đua');
    const hasFineMotor = fullText.includes('vận động tinh') || fullText.includes('cầm') || fullText.includes('sờ') || fullText.includes('thao tác') || fullText.includes('gắp') || fullText.includes('xâu');

    if (hasMovementGame && hasFineMotor) {
      parts.push('Giáo dục thể chất (vận động tinh, trò chơi vận động)');
    } else if (hasMovementGame) {
      parts.push('Giáo dục thể chất (trò chơi vận động)');
    } else if (hasFineMotor || fullText.includes('học liệu') || fullText.includes('vật thật')) {
      parts.push('Giáo dục thể chất (vận động tinh)');
    }
  }

  // 4. Phân tích tích hợp Nhận thức (Toán / Khám phá khoa học)
  const isMainCognitive = actType.includes('kham-pha') || actType.includes('nhan-thuc') || actType.includes('toan');
  if (!isMainCognitive) {
    const hasMath = fullText.includes('đếm') || fullText.includes('hình khối') || fullText.includes('so sánh') || fullText.includes('nhiều hơn') || fullText.includes('phân loại');
    const hasScience = fullText.includes('thí nghiệm') || fullText.includes('vật chìm nổi') || fullText.includes('hiện tượng') || fullText.includes('quan sát');

    if (hasMath) {
      parts.push('Nhận thức (toán: đếm, so sánh)');
    } else if (hasScience) {
      parts.push('Nhận thức (khám phá khoa học, quan sát)');
    }
  }

  // 5. Phân tích tích hợp Kỹ năng xã hội / Tình cảm
  const hasSocial = fullText.includes('hợp tác') || fullText.includes('chia sẻ') || fullText.includes('giữ gìn') || fullText.includes('an toàn') || fullText.includes('bảo vệ môi trường');
  if (hasSocial && parts.length < 3) {
    if (fullText.includes('bảo vệ môi trường') || fullText.includes('vệ sinh')) {
      parts.push('Kỹ năng xã hội (giữ gìn vệ sinh, thói quen tốt)');
    } else {
      parts.push('Kỹ năng xã hội (hợp tác nhóm, chia sẻ đồ dùng)');
    }
  }

  if (parts.length === 0) {
    return 'Ngôn ngữ (nghe, nói); Nghệ thuật (âm nhạc)';
  }

  return parts.join('; ');
}

/**
 * Loại bỏ triệt để các câu/cụm từ rườm rà như:
 * "Cô giới thiệu...", "Cô đặt câu hỏi...", "Cô đạt câu hỏi..."
 * giúp giáo án súc tích, tự nhiên, chuyên nghiệp và không bị rườm rà.
 */
export function removeBoilerplatePhrases(text: string): string {
  if (!text || typeof text !== 'string') return '';
  let s = text;

  // 1. Xử lý "Cô đặt câu hỏi" / "Cô đạt câu hỏi"
  // 1.1. "- Cô đặt câu hỏi [gợi mở/khơi gợi/...]: + \"...\"" hoặc "- Cô đặt câu hỏi: \"...\"" -> "- Cô hỏi: + \"...\""
  s = s.replace(
    /^(\s*[-+*•]?\s*)Cô\s+(?:đặt|đạt)\s+câu\s+hỏi(?:\s+(?:gợi\s+mở|khơi\s+gợi|đàm\s+thoại|kích\s+thích(?:\s+tư\s+duy)?|suy\s+luận|mở\s+rộng|kiểm\s+tra))?\s*:\s*(\+?\s*["“'])/gi,
    '$1Cô hỏi: $2'
  );

  // 1.2. "- Cô đặt câu hỏi gợi mở cho các bạn..." -> "- Cô gợi mở cho các bạn..."
  s = s.replace(
    /^(\s*[-+*•]?\s*)Cô\s+(?:đặt|đạt)\s+câu\s+hỏi\s+(gợi\s+mở|khơi\s+gợi|đàm\s+thoại)/gi,
    '$1Cô $2'
  );

  // 1.3. Đầu dòng "- Cô đặt câu hỏi:" (dòng tiêu đề câu hỏi ngắn đứng một mình) -> "- Cô hỏi trẻ:"
  s = s.replace(
    /^(\s*[-+*•]?\s*)Cô\s+(?:đặt|đạt)\s+câu\s+hỏi(?:\s+đàm\s+thoại)?\s*:?\s*$/gi,
    '$1Cô hỏi trẻ:'
  );

  // 1.4. "- Cô đặt câu hỏi kiểm tra: \"...\"" -> "- Cô hỏi kiểm tra: \"...\""
  s = s.replace(
    /\bCô\s+(?:đặt|đạt)\s+câu\s+hỏi\s+(kiểm\s+tra|gợi\s+mở|khơi\s+gợi)\s*:/gi,
    'Cô hỏi $1:'
  );

  // 1.5. "... đặt câu hỏi kích thích suy luận: + \"...\"" -> "... hỏi kích thích suy luận: + \"...\""
  s = s.replace(
    /\bCô\s+(?:đặt|đạt)\s+câu\s+hỏi\s+(kích\s+thích|suy\s+luận)\s*:\s*\+?\s*/gi,
    'Cô hỏi gợi ý: + '
  );

  // 1.6. "Cô đặt câu hỏi: + \"...\"" ở giữa dòng
  s = s.replace(
    /\bCô\s+(?:đặt|đạt)\s+câu\s+hỏi\s*:\s*(\+?\s*["“'])/gi,
    'Cô hỏi: $1'
  );

  // 1.7. "Cô đặt câu hỏi cho trẻ" -> "Cô hỏi trẻ"
  s = s.replace(/\bCô\s+(?:đặt|đạt)\s+câu\s+hỏi\s+cho\s+trẻ\b/gi, 'Cô hỏi trẻ');

  // 2. Xử lý "Cô giới thiệu"
  // 2.1. "Cô giới thiệu cách chơi:" -> "Hướng dẫn cách chơi:"
  s = s.replace(/^(\s*[-+*•]?\s*)Cô\s+giới\s+thiệu\s+cách\s+chơi\s*:/gi, '$1Hướng dẫn cách chơi:');
  s = s.replace(/^(\s*[-+*•]?\s*)Cô\s+giới\s+thiệu\s+luật\s+chơi\s*:/gi, '$1Luật chơi:');

  // 2.2. "Cô giới thiệu tên vận động cơ bản: ..." -> "Tên vận động cơ bản: ..."
  s = s.replace(
    /^(\s*[-+*•]?\s*)Cô\s+giới\s+thiệu\s+(tên\s+vận\s+động(?:\s+cơ\s+bản)?|tên\s+trò\s+chơi|tên\s+bài(?:\s+học|\s+thơ|\s+hát)?)\s*:\s*/gi,
    '$1$2: '
  );

  // 2.3. "Cô giới thiệu với cả lớp: \"...\"" -> "Cô nói với cả lớp: \"...\""
  s = s.replace(
    /^(\s*[-+*•]?\s*)Cô\s+giới\s+thiệu\s+với\s+cả\s+lớp\s*:\s*/gi,
    '$1Cô nói với cả lớp: '
  );

  // 2.4. "Cô giới thiệu: + \"...\"" hoặc "Cô giới thiệu: \"...\"" -> "Cô trò chuyện: + \"...\""
  s = s.replace(
    /^(\s*[-+*•]?\s*)Cô\s+giới\s+thiệu\s*:\s*(\+?\s*["“'])/gi,
    '$1Cô trò chuyện: $2'
  );

  // 2.5. "Cô giới thiệu chiếc rương / đồ dùng / tranh ảnh / mô hình / vật thật..."
  s = s.replace(
    /^(\s*[-+*•]?\s*)Cô\s+giới\s+thiệu\s+(chiếc\s+rương|hộp\s+quà|chiếc\s+hộp|món\s+quà)/gi,
    '$1Cô mang đến $2'
  );
  s = s.replace(
    /^(\s*[-+*•]?\s*)Cô\s+giới\s+thiệu\s+(đồ\s+dùng|tranh\s+ảnh|mô\s+hình|vật\s+thật|hình\s+ảnh|thẻ\s+chữ|thẻ\s+số)/gi,
    '$1Cô cho trẻ quan sát $2'
  );

  // 2.6. "Cô giới thiệu chữ cái mới / chữ số..." -> "Cô cho trẻ làm quen chữ..."
  s = s.replace(
    /^(\s*[-+*•]?\s*)Cô\s+giới\s+thiệu\s+(chữ\s+cái|chữ\s+số|chữ\s+in)/gi,
    '$1Cô cho trẻ làm quen $2'
  );

  // 2.7. "Cô giới thiệu bài hát nghe..." -> "Cho trẻ nghe bài hát..."
  s = s.replace(
    /^(\s*[-+*•]?\s*)Cô\s+giới\s+thiệu\s+bài\s+hát\s+nghe\s*:/gi,
    '$1Cho trẻ nghe bài hát: '
  );

  // 2.8. "Trẻ lắng nghe cô giới thiệu..." -> "Trẻ chú ý lắng nghe cô..."
  s = s.replace(
    /\bTrẻ\s+(?:chú\s+ý\s+)?(?:lắng\s+nghe|nghe)\s+cô\s+giới\s+thiệu(?:\s+bài(?:\s+học)?)?\b/gi,
    'Trẻ chú ý lắng nghe cô'
  );

  // 2.9. "Cô giới thiệu bài học ý nghĩa hôm nay" -> "Cô dẫn dắt vào bài học ý nghĩa hôm nay"
  s = s.replace(
    /\bCô\s+giới\s+thiệu\s+bài\s+học\b/gi,
    'Cô dẫn dắt vào bài học'
  );

  // 2.10. "Cô giới thiệu ..." chung chung ở đầu dòng -> "Cô cho trẻ tìm hiểu "
  s = s.replace(
    /^(\s*[-+*•]?\s*)Cô\s+giới\s+thiệu\s+/gi,
    '$1Cô cho trẻ tìm hiểu '
  );

  // 3. Xử lý câu rườm rà sáo rỗng: "Cô mỉm cười âu yếm, vỗ về động viên và hướng dẫn từng bé", "mỉm cười âu yếm", "vỗ về động viên"
  // 3.1. Nếu toàn bộ dòng là câu rập khuôn như ảnh người dùng gửi:
  if (
    /^(\s*[-+*•]?\s*)Cô\s+mỉm\s+cười\s+âu\s+yếm.*$/i.test(s) ||
    /^(\s*[-+*•]?\s*)Cô\s+vỗ\s+về\s+động\s+viên.*$/i.test(s) ||
    /^(\s*[-+*•]?\s*)Cô\s+(?:âu\s+yếm\s+)?vỗ\s+về.*$/i.test(s)
  ) {
    return '';
  }

  // 3.2. Nếu xuất hiện các cụm từ này trong câu:
  s = s.replace(/,?\s*mỉm\s+cười\s+âu\s+yếm,?\s*/gi, ' ');
  s = s.replace(/\bmỉm\s+cười\s+âu\s+yếm\b/gi, 'nhẹ nhàng');
  s = s.replace(/\bvỗ\s+về\s+động\s+viên\s+và\s+hướng\s+dẫn/gi, 'động viên và hướng dẫn');
  s = s.replace(/\bvỗ\s+về\s+động\s+viên\b/gi, 'động viên khích lệ');
  s = s.replace(/\bcử\s+chỉ\s+âu\s+yếm\s+vỗ\s+về\b/gi, 'sự ân cần động viên của cô');
  s = s.replace(/\bâu\s+yếm\s+vỗ\s+về\b/gi, 'ân cần động viên');
  s = s.replace(/\bâu\s+yếm\b/gi, 'ân cần');
  s = s.replace(/\bvỗ\s+về\b/gi, 'động viên');

  return s;
}

/**
 * Loại bỏ triệt để các tiền tố nhân tạo không cần thiết như:
 * "Lời cô:", "- Lời cô:", "+ Lời cô:", "Lời cô giáo:", "Lời dẫn vào bài của cô:", "Lời trẻ:", v.v.
 */
export function removeLoiCoFromText(text: string): string {
  if (!text || typeof text !== 'string') return '';
  let s = text.trim();

  // TUYỆT ĐỐI KHÔNG xóa các đề mục bước chính thức của Công văn 388, Lớp ghép hay Thể chất
  if (/^[-+*•]?\s*(?:[1-5]\.\s*)?Bước\s*[1-5]\s*:/i.test(s)) {
    return s.trim();
  }

  // Loại bỏ các câu rườm rà như "Cô giới thiệu", "Cô đặt câu hỏi"
  s = removeBoilerplatePhrases(s);

  // 0. BỎ HOÀN TOÀN CÁC DÒNG TIÊU ĐỀ BẢNG CŨ HOẶC ĐỀ MỤC CŨ CỦA GIÁO ÁN CŨ:
  // 0.1. Tiêu đề bảng Word: "Hoạt động của cô | Hoạt động của trẻ", "Nội dung", v.v.
  if (/^[-+*•]?\s*(?:hoạt\s*động\s*của\s*cô|dự\s*kiến\s*hoạt\s*động\s*của\s*cô|hoạt\s*động\s*của\s*trẻ|dự\s*kiến\s*hoạt\s*động\s*của\s*trẻ|nội\s*dung(?:\s*hoạt\s*động)?|tiến\s*trình(?:\s*hoạt\s*động|\s*tiết\s*dạy)?|thời\s*gian|lưu\s*ý|yêu\s*cầu)(?:\s*[|/]\s*(?:hoạt\s*động\s*của\s*trẻ|dự\s*kiến.*?|nội\s*dung.*?))?$/i.test(s)) {
    return '';
  }

  // 0.2. Đề mục lớn số La Mã: "I. Mục đích yêu cầu", "II. Chuẩn bị", "III. Cách tiến hành", v.v.
  if (/^[-+*•]?\s*[I|V|X|A-D1-4]\.\s*(?:mục\s*đích|mục\s*tiêu|chuẩn\s*bị|tiến\s*hành|tiến\s*trình|cách\s*tiến\s*hành|tổ\s*chức\s*hoạt\s*động|đánh\s*giá|nội\s*dung\s*hoạt\s*động):?$/i.test(s)) {
    return '';
  }

  // 0.3. Đề mục bước tiến trình cũ đứng một mình (chỉ áp dụng cho giáo án truyền thống, không áp dụng cho đề mục chuẩn Bước 1-5):
  // "Hoạt động 1: Ổn định tổ chức...", "1. Ổn định tổ chức:", "a) Cô đọc thơ mẫu:", "b) Đàm thoại, trích dẫn:", "c) Dạy trẻ đọc thơ:", "3. Kết thúc:", v.v.
  if (/^[-+*•]?\s*(?:Cô\s+)?(?:[1-5]\.|(?:hoạt\s*động|hđ|phần)\s*[1-5IViv]|[a-d*•][\.\)])\s*[:：.\-]?\s*(?:ổn\s*định|nội\s*dung|trọng\s*tâm|bài\s*mới|trọng\s*động|luyện\s*tập|trò\s*chơi|kết\s*thúc|hồi\s*tĩnh|nhận\s*xét|cô\s*đọc|cô\s*kể|cô\s*làm\s*mẫu|đàm\s*thoại|trích\s*dẫn|giảng\s*giải|dạy\s*trẻ|trẻ\s*thực\s*hành|thực\s*hành|btptc|vđcb|tcvđ)[^:]{0,50}:?$/i.test(s)) {
    return '';
  }

  // 0.4. Nếu dòng bắt đầu bằng đề mục cũ nhưng có nội dung theo sau, ví dụ:
  // "- Cô a) Cô đọc thơ mẫu: Cô đọc diễn cảm lần 1..." -> "- Cô đọc diễn cảm lần 1..."
  // "- Cô Hoạt động 1: Gây hứng thú: Cô cho trẻ hát..." -> "- Cô cho trẻ hát..."
  s = s.replace(/^(\s*[-+*•]?\s*)(?:Cô\s+)?(?:[1-5]\.|(?:hoạt\s*động|hđ|phần)\s*[1-5IViv]|[a-d*•][\.\)])\s*[:：.\-]?\s*(?:ổn\s*định|gây\s*hứng\s*thú|khởi\s*động|nội\s*dung|trọng\s*tâm|bài\s*mới|trọng\s*động|luyện\s*tập|trò\s*chơi|kết\s*thúc|hồi\s*tĩnh|nhận\s*xét|đánh\s*giá|cô\s*đọc|cô\s*kể|cô\s*làm\s*mẫu|quan\s*sát|khám\s*phá|tìm\s*hiểu|đàm\s*thoại|trích\s*dẫn|giảng\s*giải|dạy\s*trẻ|trẻ\s*thực\s*hành|thực\s*hành|btptc|vđcb|tcvđ)[^:]{0,50}[:：]\s*/gi, '$1');

  // 1. Nếu cả dòng chỉ đơn thuần là nhãn "Lời cô:", "- Lời cô:", "+ Lời cô", v.v.
  if (/^[-+*•]?\s*Lời\s+(?:của\s+)?cô(?:\s+giáo)?\s*:?\s*$/i.test(s)) {
    return '';
  }
  // Tương tự nếu cả dòng chỉ là "Lời trẻ:", "Trẻ:", v.v.
  if (/^[-+*•]?\s*(?:Lời\s+)?(?:của\s+)?(?:trẻ|các\s+con|bé)\s*:?\s*$/i.test(s)) {
    return '';
  }

  // 2. Chuyển "- Lời cô hướng dẫn/giảng giải/nhắc nhở/trò chuyện/dặn dò..." thành "- Cô hướng dẫn/..."
  s = s.replace(/^(\s*[-+*•]\s*)Lời\s+(?:của\s+)?cô(?:\s+giáo)?\s+(hướng dẫn|giảng giải|nhắc nhở|dặn dò|đàm thoại|trò chuyện|dẫn dắt|ngắn gọn|động viên|nhận xét|khuyên|nói)/gi, '$1Cô $2');

  // 3. Chuyển "- Lời dẫn vào bài của cô:" thành "- Cô dẫn dắt vào bài:"
  s = s.replace(/^(\s*[-+*•]\s*)Lời dẫn(?:\s+vào bài)?\s+(?:của\s+)?cô(?:\s+giáo)?\s*:?/gi, '$1Cô dẫn dắt vào bài:');

  // 4. Ở giữa câu: "... Lời cô: + \"...\"" -> "... + \"...\""
  s = s.replace(/([.!?])\s*(?:[-+*•]\s*)?Lời\s+(?:của\s+)?cô(?:\s+giáo)?\s*:\s*\+?\s*/gi, '$1 + ');

  // 5. Ở đầu dòng: "- Lời cô: + \"...\"" hoặc "- Lời cô: \"...\"" -> "+ \"...\""
  s = s.replace(/^[-+*•]?\s*Lời\s+(?:của\s+)?cô(?:\s+giáo)?\s*:\s*\+?\s*/gi, '+ ');
  s = s.replace(/^[-+*•]?\s*(?:Lời\s+)?(?:của\s+)?(?:trẻ|các\s+con|bé)\s*:\s*\+?\s*/gi, '+ ');

  // 6. Đầu dòng "- Lời cô: ..." (không có dấu ngoặc kép) -> "- ..."
  s = s.replace(/^[-+*•]?\s*Lời\s+(?:của\s+)?cô(?:\s+giáo)?\s*:\s*/gi, '- ');

  // 7. Xóa sạch mọi từ "Lời cô:" hoặc "Lời cô giáo:" còn sót lại ở bất kỳ vị trí nào
  s = s.replace(/\bLời\s+(?:của\s+)?cô(?:\s+giáo)?\s*:\s*/gi, '');

  // 8. Dọn dẹp dấu đầu dòng trùng lặp do việc thay thế sinh ra
  s = s.replace(/^[-+*•]\s*\+\s*/, '+ ');
  s = s.replace(/^\+\s*\+\s*/, '+ ');
  s = s.replace(/^-\s*-\s*/, '- ');

  return s.trim();
}

/**
 * Chuẩn hóa mã Unicode (NFC), dọn sạch các ký tự markdown đặc biệt (**, *, __, #, ~),
 * căn chỉnh khoảng cách chữ, dấu câu, và chống tách dấu tiếng Việt.
 */
export function normalizeVietnameseText(text: string): string {
  if (!text || typeof text !== 'string') return '';
  
  // 1. Chuẩn hóa Unicode dựng sẵn NFC chống tách dấu / tổ hợp
  let s = text.normalize('NFC');

  // 2. Chống lỗi dấu tiếng Việt bị cách khoảng (e.g. 'e ́' -> 'é')
  s = s.replace(/([a-zA-ZÀ-ỹ])\s+([\u0300-\u036f])/g, '$1$2').normalize('NFC');

  // 3. Xóa sạch mọi ký tự markdown đặc biệt (**, *, __, #, ~~)
  s = s.replace(/\*\*([^*]+)\*\*/g, '$1');
  s = s.replace(/\*([^*]+)\*/g, '$1');
  s = s.replace(/__([^_]+)__/g, '$1');
  s = s.replace(/_([^_]+)_/g, '$1');
  s = s.replace(/^#{1,6}\s*/gm, '');
  s = s.replace(/~~([^~]+)~~/g, '$1');
  s = s.replace(/\*\*/g, '');

  // 4. Chuẩn hóa dấu nháy cong, backtick và dấu nháy kép
  s = s.replace(/[\u2018\u2019`]/g, "'").replace(/[\u201C\u201D]/g, '"');
  s = s.replace(/\\'/g, "'");

  // 5. Hai dấu nháy đơn liên tiếp ('') hoặc hai backtick (``)
  s = s.replace(/''+/g, '"').replace(/``+/g, '"');

  // 6. Xử lý marker đầu dòng
  const markerMatch = s.match(/^(\s*[-+*•]\s*)(?:Cô hỏi:\s*|Trẻ trả lời:\s*|Trẻ đáp:\s*)?['"]+/i);
  if (markerMatch) {
    s = s.replace(/^(\s*[-+*•]\s*(?:Cô hỏi:\s*|Trẻ trả lời:\s*|Trẻ đáp:\s*)?)['"]+/i, '$1');
    s = s.replace(/['"]+\s*$/, '');
  }

  // 7. Bỏ dấu nháy đứng ngay sau "+" ở giữa chuỗi
  s = s.replace(/(\+\s*)['"]+/g, '$1');
  s = s.replace(/(Cô hỏi:\s*\+?\s*)['"]+/gi, '$1');
  s = s.replace(/(Trẻ trả lời:\s*\+?\s*)['"]+/gi, '$1');
  s = s.replace(/(Trẻ đáp:\s*\+?\s*)['"]+/gi, '$1');

  // 8. Bỏ dấu nháy thừa đứng trước/sau dấu câu hoặc dấu ngoặc đơn:
  s = s.replace(/[']+([)\]},.?!;:])/g, '$1');
  s = s.replace(/([.?!,;:])[']+/g, '$1');

  // 9. Chuyển đổi cặp dấu nháy đơn bao quanh tên bài hát, trò chơi, cụm từ thành dấu ngoặc kép đôi chuẩn:
  s = s.replace(/(?<=[^\w]|^)'([^'\n]{2,60})'(?=[^\w]|$)/g, '"$1"');

  // 10. Bỏ mọi dấu nháy đơn (') còn sót lại
  s = s.replace(/[']/g, '');

  // 11. Dọn dẹp dấu ngoặc kép lơ lửng ở cuối dòng hoặc rỗng
  s = s.replace(/^(\s*[-+*•]\s*[^"]+)"\s*$/, '$1');
  s = s.replace(/""+/g, '"');
  s = s.replace(/^(\s*[-+*•]\s*)""+/g, '$1');

  // 12. Chuẩn hóa khoảng cách chữ và dấu câu: không để dấu cách trước dấu câu
  s = s.replace(/[ \t]+/g, ' ');
  s = s.replace(/\s+([,.:;?!])/g, '$1');

  return s.trim();
}

/**
 * Tách một chuỗi chứa nhiều mục/ý bị viết liền nhau thành một mảng các dòng độc lập.
 * Ví dụ: "Các con hãy nhớ: 1. Chọn màu sắc: ... 2. Tô đều tay: ... 3. Không lem: ..."
 * -> [
 *   "Các con hãy nhớ:",
 *   "1. Chọn màu sắc: ...",
 *   "2. Tô đều tay: ...",
 *   "3. Không lem: ..."
 * ]
 */
export function splitMergedItems(text: string): string[] {
  if (!text || typeof text !== 'string') return [];
  const normalized = normalizeVietnameseText(text);
  if (!normalized) return [];

  // Tách theo dòng mới trước
  const rawSegments = normalized.split(/\r?\n+/);
  const result: string[] = [];

  for (const seg of rawSegments) {
    const trimmed = seg.trim();
    if (!trimmed) continue;

    // Tách khi phát hiện bắt đầu mục mới: " 1. ", " 2. ", " a. ", " b. ", " - ", " + "
    // sau dấu hai chấm hoặc dấu kết thúc câu
    const parts = trimmed.split(/(?<=[:.!?])\s+(?=(?:\d+\.|\d+\)|\b[a-d]\.|\b[a-d]\)|[-+*•])\s+[A-ZÀ-Ỹ"'\u201C])/);
    if (parts.length > 1) {
      for (const p of parts) {
        const cleanedPart = normalizeVietnameseText(p);
        if (cleanedPart) result.push(cleanedPart);
      }
    } else {
      // Kiểm tra trường hợp các mục " 2. ", " 3. " bị viết liền mà không có dấu câu trước
      const subParts = trimmed.split(/\s+(?=(?:\d+\.|\d+\)|\b[a-d]\.|\b[a-d]\))\s+[A-ZÀ-Ỹ"'\u201C])/);
      if (subParts.length > 1) {
        for (const p of subParts) {
          const cleanedPart = normalizeVietnameseText(p);
          if (cleanedPart) result.push(cleanedPart);
        }
      } else {
        result.push(trimmed);
      }
    }
  }

  return result.length > 0 ? result : [normalized];
}

/**
 * Loại bỏ triệt để và chuẩn hóa toàn bộ dấu nháy đơn (') hoặc hai dấu nháy đơn ('')
 * tự do/lỗi xuất hiện trong tiến trình hoạt động (lời cô, lời trẻ, tên bài hát, hành động).
 */
export function cleanProcedureQuotes(text: string): string {
  return normalizeVietnameseText(text);
}

export function isNhaTreAgeGroup(ageGroup?: string): boolean {
  return isNhaTreAgeId(ageGroup);
}

export const NHA_TRE_STANDARD_ACTIVITIES = [
  '1. Hoạt động 1: Tạo hứng thú và định hướng khám phá',
  '2. Hoạt động 2: Quan sát, trải nghiệm và khám phá đặc điểm',
  '3. Hoạt động 3: Thực hành, củng cố kiến thức',
  '4. Hoạt động 4: Vận dụng trong tình huống mới',
  '5. Hoạt động 5: Củng cố, đánh giá và kết thúc hoạt động',
];

/**
 * Kiểm tra xem giáo án có phải là môn/lĩnh vực "Phát triển thể chất" hay không.
 * Áp dụng cho mọi độ tuổi (Nhà trẻ, Mẫu giáo 3-4, 4-5, 5-6, Lớp ghép).
 */
export const isPhysicalEducationLesson = (lesson: { activityType?: string; activityTypeLabel?: string; domain?: string; lessonName?: string } | null | undefined): boolean => {
  if (!lesson) return false;
  const act = (lesson.activityType || '').toLowerCase();
  const label = (lesson.activityTypeLabel || '').toLowerCase();
  const domain = (lesson.domain || '').toLowerCase();
  const name = ((lesson as any).lessonName || '').toLowerCase();

  // Âm nhạc (hát, múa, vỗ tay theo nhịp/phách, gõ đệm, tiết tấu, vận động theo nhạc...) TUYỆT ĐỐI KHÔNG PHẢI là môn Thể chất BTPTC & VĐCB
  if (
    domain === 'music' ||
    act === 'am-nhac' ||
    act.includes('am-nhac') ||
    label.includes('âm nhạc') ||
    label.includes('ca nhạc') ||
    label.includes('theo nhạc') ||
    /múa|vỗ\s*tay|gõ\s*đệm|dạy\s+hát|nghe\s+hát|hát|bài\s+hát|tiết\s*tấu|theo\s*phách|theo\s*nhịp|nhạc\s*cụ|âm\s*nhạc|nhún\s*nhảy|hòa\s*tấu|vũ\s*đạo|khiêu\s*vũ|vận\s*động\s*(?:theo\s*nhạc|minh\s*họa|âm\s*nhạc|vỗ\s*tay|múa)/i.test(name) ||
    (isNhaTreAgeGroup((lesson as any).ageGroup) && /vận\s*động/i.test(name) && !/cơ\s*bản|tinh|bò|trườn|bật|ném|chạy|thể\s*dục|lăn|đá|trèo|đi\s+trong|đi\s+theo|xếp|xâu|gắp|luồn|cài|vặn|nhặt|đóng\s*mở/i.test(name))
  ) {
    return false;
  }

  // Hoạt động với đồ vật, Trò chơi và Khám phá/MTXQ tuyệt đối không phải là GD thể chất BTPTC & VĐCB
  if (
    act === 'tro-choi-moi' ||
    act === 'tro-choi' ||
    act.includes('tro-choi') ||
    label.includes('trò chơi') ||
    domain === 'new-game' ||
    act === 'kham-pha-xa-hoi' ||
    act === 'kpxh' ||
    act === 'kham-pha' ||
    act.includes('kham-pha') ||
    label.includes('khám phá') ||
    label.includes('môi trường') ||
    domain === 'social-discovery' ||
    domain === 'discovery' ||
    act === 'hoat-dong-voi-do-vat' ||
    act === 'hd-voi-do-vat' ||
    label.includes('với đồ vật') ||
    label.includes('thao tác đồ vật') ||
    domain === 'object-activity' ||
    act === 'tao-hinh' ||
    act.includes('tao-hinh') ||
    label.includes('tạo hình') ||
    label.includes('mỹ thuật') ||
    domain === 'art' ||
    act === 'lam-quen-toan' ||
    act === 'toan' ||
    label.includes('toán') ||
    domain === 'math' ||
    act === 'lam-quen-van-hoc' ||
    act === 'van-hoc' ||
    label.includes('văn học') ||
    domain === 'literature' ||
    act === 'lq-chu-cai' ||
    act === 'chu-cai' ||
    label.includes('chữ cái') ||
    domain === 'letters' ||
    act === 'tinh-cam-xa-hoi' ||
    label.includes('tình cảm') ||
    domain === 'social-emotional'
  ) {
    return false;
  }

  return (
    act === 'pt-the-chat' ||
    act === 'the-chat' ||
    act.includes('the-chat') ||
    label.includes('thể chất') ||
    label.includes('the chat') ||
    label.includes('thể dục') ||
    (label.includes('vận động') && !label.includes('theo nhạc') && !label.includes('âm nhạc') && !label.includes('minh họa')) ||
    domain === 'the-chat' ||
    domain === 'physical-edu'
  );
};

export const PHYSICAL_EDUCATION_STANDARD_STEPS = [
  'Bước 1. Khởi động – Tạo tình huống học tập',
  'Bước 2. Khám phá – Trải nghiệm nhiệm vụ vận động',
  'Bước 3. Chia sẻ – hình thành cách thực hiện',
  'Bước 4. Luyện tập – Vận dụng',
  'Bước 5. Hồi tĩnh – Đánh giá'
] as const;

export const FINE_MOTOR_PE_STANDARD_STEPS = [
  'Bước 1. Khởi động – Tạo tình huống học tập',
  'Bước 2. Khám phá – Trải nghiệm nhiệm vụ vận động',
  'Bước 3. Chia sẻ – Hình thành cách thực hiện',
  'Bước 4. Thực hành – Vận dụng',
  'Bước 5. Chia sẻ – Đánh giá và mở rộng'
] as const;

export const GROSS_MOTOR_PE_STANDARD_STEPS = [
  '1. Gây hứng thú – Tạo tình huống',
  '2. Khám phá – Trải nghiệm',
  '3. Chia sẻ – Thảo luận',
  '4. Thực hành – Vận dụng',
  '5. Đánh giá – Hồi tĩnh'
] as const;

/**
 * Nhận diện tên đề tài thuộc nhóm Vận động tinh trong lĩnh vực Phát triển thể chất
 * (ví dụ: xếp nhà, xếp nhà cho thỏ, xếp tháp, xếp chồng, xâu hạt, gắp hạt, luồn dây, cài cúc, vặn nắp...).
 */
export const isFineMotorTopicName = (lessonName?: string): boolean => {
  if (!lessonName || typeof lessonName !== 'string') return false;
  const lower = lessonName.toLowerCase().trim();
  if (!lower) return false;
  // Không nhận nhầm các vận động thô đặc trưng trừ khi có chữ "vận động tinh"
  if (!/vận\s*động\s*tinh/i.test(lower)) {
    const isExplicitGrossMotor =
      /(?:^|\s)(?:bật\s|nhảy\s|chạy\s|bò\s|trườn\s|trèo\s|đi\s+thăng\s+bằng|đi\s+trong\s+đường|đi\s+theo\s+hướng|đi\s+kiễng|ném\s+(?:xa|trúng|vào)|chuyền\s+bóng|đập\s+bắt\s+bóng|tung\s+bóng|đá\s+bóng|lăn\s+bóng)/i.test(lower);
    if (isExplicitGrossMotor) return false;
  }
  return /vận\s*động\s*tinh|xếp\s+nhà|xây\s+nhà|xếp\s+tháp|xếp\s+chồng|xếp\s+cạnh|xếp\s+khối|xếp\s+hình|xếp\s+cầu|xếp\s+hàng\s+rào|xếp\s+cổng|xếp\s+đường|xếp\s+chuồng|lắp\s+ghép|lồng\s+hộp|xâu\s+hạt|xâu\s+vòng|xâu\s+dây|luồn\s+dây|thắt\s+nút|buộc\s+dây|cài\s+cúc|kéo\s+khóa|nhặt\s+hạt|gắp\s+hạt|gắp\s+bông|gắp\s+đồ|dùng\s+kẹp|kẹp\s+gỗ|xúc\s+hạt|rót\s+nước|vắt\s+nước|vặn\s+nắp|mở\s+nắp|đóng\s+nắp|bóc\s+vỏ|bóc\s+dán|xé\s+giấy|vò\s+giấy|vo\s+tròn|cắm\s+tăm|cắm\s+hoa|gắn\s+nút|cầm\s+thìa|cầm\s+bút|đôi\s+tay\s+khéo/i.test(lower);
};

/**
 * Nhận diện giáo án Vận động tinh trong lĩnh vực Phát triển thể chất cho các độ tuổi 2, 3, 4, 5 tuổi
 * (24-36 tháng / 18-24 tháng, 3-4 tuổi, 4-5 tuổi, 5-6 tuổi; giữ nguyên Lớp ghép & STEAM).
 */
export const isFineMotorPhysicalEducationLesson = (
  lesson: {
    activityType?: string;
    activityTypeLabel?: string;
    domain?: string;
    lessonName?: string;
    ageGroup?: string;
    planFormat?: string;
    peSubType?: string;
  } | null | undefined
): boolean => {
  if (!lesson) return false;
  if (!isPhysicalEducationLesson(lesson)) return false;
  if (lesson.ageGroup === 'lop-ghep' || lesson.planFormat === 'theo-du-an') return false;
  const age = (lesson.ageGroup || '').toLowerCase().trim();
  const isTargetAge =
    age === '24-36-thang' ||
    age === '18-24-thang' ||
    age === '3-4-tuoi' ||
    age === '4-5-tuoi' ||
    age === '5-6-tuoi';
  if (!isTargetAge) return false;
  if (lesson.peSubType === 'van-dong-tinh') return true;
  return isFineMotorTopicName(lesson.lessonName);
};

export const formatFineMotorSubtitle = (lessonName?: string): string => {
  const clean = (lessonName || 'Xếp nhà cho thỏ').trim();
  if (/^vận\s*động\s*tinh\s*:/i.test(clean)) {
    return clean.replace(/^vận\s*động\s*tinh\s*:\s*/i, 'Vận động tinh: ');
  }
  return `Vận động tinh: ${clean}`;
};

/**
 * Tách tên VĐCB và tên Trò chơi vận động (TC) từ tên bài người dùng nhập.
 * Hỗ trợ các dạng:
 * - "Bò bằng bàn tay, bàn chân 3-4m .TC: Kéo cưa lừa xẻ"
 * - "Ném trúng đích bằng 1 tay. TC: Ném vòng cổ chai"
 * - "Chuyền bóng qua đầu, qua chân\nTC: Kéo co"
 * - "Chạy 15m trong khoảng 15 giây. TC: Ai nhanh nhất"
 * - "VĐCB: Bật xa 35cm - TCVĐ: Bật qua suối nhỏ"
 */
export const parseGrossMotorLessonTitle = (
  lessonName?: string,
  fallbackTc?: string
): { vdcb: string; tc: string } => {
  const raw = (lessonName || '')
    .replace(/\r\n/g, '\n')
    .replace(/\t+/g, ' ')
    .trim();

  if (!raw) {
    return { vdcb: 'Vận động cơ bản', tc: (fallbackTc || '').trim() };
  }

  const tcRegex = /(?:^|[\s.;,\-–—/\n]+)(?:tcvđ|tcvn|t\/c|tc|trò\s*chơi\s*vận\s*động|trò\s*chơi)\s*[:.\-–—]\s*(.+)$/i;
  const match = raw.match(tcRegex);

  let vdcbPart = raw;
  let tcPart = (fallbackTc || '').trim();

  if (match && typeof match.index === 'number') {
    vdcbPart = raw.slice(0, match.index).trim();
    tcPart = match[1].trim().replace(/^[.\-–—;,\s]+|[.\-–—;,\s]+$/g, '');
  }

  vdcbPart = vdcbPart
    .replace(/^(?:vđcb|vận\s*động\s*cơ\s*bản|vận\s*động)\s*[:.\-–—]\s*/i, '')
    .replace(/[.\-–—;,\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  tcPart = tcPart
    .replace(/^(?:tcvđ|tcvn|t\/c|tc|trò\s*chơi\s*vận\s*động|trò\s*chơi)\s*[:.\-–—]\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    vdcb: vdcbPart || raw,
    tc: tcPart,
  };
};

/**
 * Nhận diện tên đề tài thuộc nhóm Vận động cơ bản / Vận động thô (kèm hoặc không kèm TC)
 * ví dụ: Bò bằng bàn tay, bàn chân 3-4m .TC: Kéo cưa lừa xẻ; Ném trúng đích bằng 1 tay. TC: Ném vòng cổ chai;
 * Chuyền bóng qua đầu, qua chân TC: Kéo co; Chạy 15m trong khoảng 15 giây. TC: Ai nhanh nhất...
 */
export const isGrossMotorMovementTopicName = (lessonName?: string): boolean => {
  if (!lessonName || typeof lessonName !== 'string') return false;
  const lower = lessonName.toLowerCase().trim();
  if (!lower) return false;
  if (isFineMotorTopicName(lower)) return false;

  return /(?:vđcb|vận\s*động\s*cơ\s*bản|(?:^|[\s.;,\-–—\n])(?:tc|tcvđ|tcvn)\s*:|(?:^|\s)(?:bò|trườn|trèo|leo|ném|tung|bắt\s*bóng|chuyền\s*bóng|đập\s*(?:và\s*)?bắt\s*bóng|đập\s*bóng|lăn\s*bóng|đá\s*bóng|chạy|bật|nhảy|đi\s+(?:trong|trên|theo|thăng\s*bằng|kiễng|bước|nối|thường|nhanh|chậm|qua|đổi\s*hướng|lùi|dích\s*dắc|zíc\s*zắc|đội|cầm|bằng)|bước\s+qua|giữ\s+thăng\s+bằng|thăng\s+bằng|vượt\s+chướng\s+ngại\s+vật|đu\s+xà|kéo\s+co|cõng|mang\s+vật|chuyển\s+vật))/i.test(lower);
};

/**
 * Nhận diện giáo án Vận động cơ bản (VĐCB + TC) theo mẫu chuẩn mới cho các lứa tuổi từ 18 tháng đến 5–6 tuổi.
 * Giữ nguyên 100% Vận động tinh, Lớp ghép, STEAM, Trò chơi mới, Nhà trẻ dưới 18 tháng và các dạng hoạt động chơi/sinh hoạt hằng ngày.
 */
export const isGrossMotorMovementPELesson = (
  lesson: {
    activityType?: string;
    activityTypeLabel?: string;
    domain?: string;
    lessonName?: string;
    ageGroup?: string;
    planFormat?: string;
    peSubType?: string;
    peActivityForm?: PEActivityForm;
    isNewGame?: boolean;
  } | null | undefined
): boolean => {
  if (!lesson) return false;
  if (lesson.isNewGame) return false;
  if (!isPhysicalEducationLesson(lesson)) return false;
  if (lesson.ageGroup === 'lop-ghep' || lesson.planFormat === 'theo-du-an') return false;
  if (lesson.peActivityForm && lesson.peActivityForm !== 'hoat-dong-hoc') return false;
  if (isFineMotorPhysicalEducationLesson(lesson)) return false;

  const age = (lesson.ageGroup || '').toLowerCase().trim();
  const isTargetAge =
    age === '18-24-thang' ||
    age === '24-36-thang' ||
    age === '3-4-tuoi' ||
    age === '4-5-tuoi' ||
    age === '5-6-tuoi';
  if (!isTargetAge) return false;

  if (lesson.peSubType === 'van-dong-tho') return true;
  return isGrossMotorMovementTopicName(lesson.lessonName);
};

export const KHAM_PHA_STANDARD_STEPS = [
  'Bước 1: Khởi động/Nêu vấn đề',
  'Bước 2: Khám phá/Trải nghiệm/Thử nghiệm',
  'Bước 3: Chia sẻ/Khái quát',
  'Bước 4: Vận dụng/Mở rộng',
  'Bước 5: Đánh giá/Điều chỉnh'
] as const;

export const isKhamPhaLesson = (lesson: { activityType?: string; activityTypeLabel?: string; domain?: string } | null | undefined): boolean => {
  if (!lesson) return false;
  const act = (lesson.activityType || '').toLowerCase();
  const label = (lesson.activityTypeLabel || '').toLowerCase();
  const domain = (lesson.domain || '').toLowerCase();
  return (
    act === 'kham-pha-xa-hoi' ||
    act === 'kpxh' ||
    act === 'kham-pha' ||
    act.includes('kham-pha') ||
    label.includes('khám phá') ||
    label.includes('môi trường xung quanh') ||
    label.includes('môi trường') ||
    label.includes('mtxq') ||
    domain === 'social-discovery' ||
    domain === 'discovery'
  );
};

export const mapKhamPhaStepTitle = (stepNumber: number, oldTitle?: string): string => {
  if (stepNumber >= 1 && stepNumber <= 5) {
    return KHAM_PHA_STANDARD_STEPS[stepNumber - 1];
  }
  return oldTitle || `Bước ${stepNumber}`;
};

export const STANDARD_5_STEPS = [
  'Bước 1: Gây hứng thú',
  'Bước 2: Khám phá - Trải nghiệm',
  'Bước 3: Chia sẻ - Thảo luận',
  'Bước 4: Vận dụng - Mở rộng',
  'Bước 5: Đánh giá - Điều chỉnh'
] as const;

export const LOP_GHEP_STANDARD_STEPS = [
  'Bước 1: Khởi động và gây hứng thú',
  'Bước 2: Khám phá - Trải nghiệm',
  'Bước 3: Chia sẻ - Thảo luận',
  'Bước 4: Vận dụng - Mở rộng',
  'Bước 5: Đánh giá - Điều chỉnh'
] as const;

export const STEAM_5E_STANDARD_STEPS = [
  '*E1: Khơi gợi, gắn kết:',
  '*E2: Khám phá:',
  '*E3: Giải thích:',
  '*E4: Củng cố:',
  '*E5: Đánh giá:'
] as const;

export const STEAM_EDP_STANDARD_STEPS = [
  '* Bước 1: Hỏi (Xác định vấn đề - Ask):',
  '* Bước 2: Tưởng tượng (Khám phá kiến thức nền & Giải pháp - Imagine):',
  '* Bước 3: Lập kế hoạch (Thiết kế / Vẽ bản thiết kế - Plan):',
  '* Bước 4: Chế tạo và Thử nghiệm (Create & Test):',
  '* Bước 5: Chia sẻ và Cải tiến (Share & Improve):'
] as const;

export const STEAM_STANDARD_STEPS = STEAM_EDP_STANDARD_STEPS;

export const ROUTINE_STANDARD_STEPS = [
  'Bước 1: Khởi động',
  'Bước 2: Khám phá - Trải nghiệm',
  'Bước 3: Chia sẻ - Thảo luận',
  'Bước 4: Vận dụng - Mở rộng',
  'Bước 5: Đánh giá - Điều chỉnh'
] as const;

export const isRoutineActivity = (lesson: { activityType?: string; activityTypeLabel?: string; domain?: string } | null | undefined): boolean => {
  if (!lesson) return false;
  const act = (lesson.activityType || '').toLowerCase();
  const label = (lesson.activityTypeLabel || '').toLowerCase();
  const domain = (lesson.domain || '').toLowerCase();
  return (
    act === 'hd-ngoai-troi' ||
    act === 'hd-goc' ||
    act === 'hd-chieu' ||
    label.includes('ngoài trời') ||
    label.includes('hoạt động góc') ||
    label.includes('hđ góc') ||
    label.includes('hoạt động chiều') ||
    label.includes('hđ chiều') ||
    label.includes('sinh hoạt chiều') ||
    domain === 'outdoor' ||
    domain === 'corners' ||
    domain === 'afternoon'
  );
};

export const isThreePartActivity = (_lesson: { activityType?: string; activityTypeLabel?: string; domain?: string } | null | undefined): boolean => {
  // HĐ ngoài trời, HĐ góc, HĐ chiều nay đã chuyển sang cấu trúc 5 bước chuẩn theo yêu cầu sư phạm
  return false;
};

/**
 * Ánh xạ đề mục tiến trình của môn Thể chất theo đúng bậc học (Nhà trẻ CĐ 3 vs Mẫu giáo CĐ 4) và dạng hoạt động.
 */
export const mapPhysicalEducationStepTitle = (
  stepNumber: number,
  oldTitle?: string,
  lesson?: { ageGroup?: string; peActivityForm?: PEActivityForm; activityType?: string; activityTypeLabel?: string; domain?: string; lessonName?: string; planFormat?: string; peSubType?: string; isNewGame?: boolean } | null
): string => {
  if (lesson && isFineMotorPhysicalEducationLesson(lesson)) {
    const baseTitle = (stepNumber >= 1 && stepNumber <= 5)
      ? FINE_MOTOR_PE_STANDARD_STEPS[stepNumber - 1]
      : (oldTitle || `Bước ${stepNumber}`);
    const timeMatch = (oldTitle || '').match(/\(\s*\d+(?:\s*[-–]\s*\d+)?\s*phút\s*\)/i);
    return timeMatch ? `${baseTitle} ${timeMatch[0]}` : baseTitle;
  }
  if (lesson && isGrossMotorMovementPELesson(lesson)) {
    return (stepNumber >= 1 && stepNumber <= 5)
      ? GROSS_MOTOR_PE_STANDARD_STEPS[stepNumber - 1]
      : (oldTitle || `${stepNumber}. Hoạt động`);
  }
  if (lesson && (isNhaTreAgeGroup(lesson.ageGroup) || (lesson.peActivityForm && lesson.peActivityForm !== 'hoat-dong-hoc'))) {
    const peSteps = getPEProcedureSteps(lesson.ageGroup, lesson.peActivityForm || 'hoat-dong-hoc');
    if (stepNumber >= 1 && stepNumber <= peSteps.length) {
      return peSteps[stepNumber - 1];
    }
  }
  const norm = (oldTitle || '').toLowerCase();
  if (norm.startsWith('phần 1') || norm.startsWith('phần 2') || norm.startsWith('phần 3')) {
    return oldTitle || `Phần ${stepNumber}`;
  }
  if (stepNumber >= 1 && stepNumber <= 5) {
    return PHYSICAL_EDUCATION_STANDARD_STEPS[stepNumber - 1];
  }
  if (norm.includes('khởi động') || norm.includes('tạo tình huống')) return PHYSICAL_EDUCATION_STANDARD_STEPS[0];
  if (norm.includes('khám phá') || norm.includes('trải nghiệm') || norm.includes('nhiệm vụ vận động') || norm.includes('trọng động') || norm.includes('btptc') || norm.includes('vđcb')) return PHYSICAL_EDUCATION_STANDARD_STEPS[1];
  if (norm.includes('chia sẻ') || norm.includes('hình thành') || norm.includes('thực hiện')) return PHYSICAL_EDUCATION_STANDARD_STEPS[2];
  if (norm.includes('luyện tập') || norm.includes('thực hành') || norm.includes('trò chơi') || norm.includes('tcvđ') || norm.includes('vận dụng')) return PHYSICAL_EDUCATION_STANDARD_STEPS[3];
  if (norm.includes('hồi tĩnh') || norm.includes('đánh giá') || norm.includes('kết thúc') || norm.includes('nhận xét') || norm.includes('mở rộng')) return PHYSICAL_EDUCATION_STANDARD_STEPS[4];
  return oldTitle || `Bước ${stepNumber}`;
};

/**
 * Hàm sinh nội dung bổ sung chuẩn sư phạm cho từng bước khi AI bị thiếu bước
 */
export function generateFallbackStep(stepNum: number, targetTitle: string, lesson: any): {
  stepNumber: number;
  stepTitle: string;
  teacherActivity: string[];
  childrenActivity: string[];
} {
  const isPE = isPhysicalEducationLesson(lesson);
  const isGhep = lesson.ageGroup === 'lop-ghep';
  const isRoutine = isRoutineActivity(lesson);
  const lessonName = lesson.lessonName || 'bài học';
  const domain = (lesson.domain || '').toLowerCase();
  const actType = (lesson.activityType || '').toLowerCase();
  const isOutdoor = actType === 'hd-ngoai-troi' || domain === 'outdoor' || (lesson.activityTypeLabel || '').toLowerCase().includes('ngoài trời');
  const isCorners = actType === 'hd-goc' || domain === 'corners' || (lesson.activityTypeLabel || '').toLowerCase().includes('góc');

  if (isPE) {
    if (stepNum === 1) {
      return {
        stepNumber: 1,
        stepTitle: PHYSICAL_EDUCATION_STANDARD_STEPS[0],
        teacherActivity: [
          `- Cô tập trung trẻ thành 2 hàng dọc, kiểm tra sĩ số, trang phục và tình trạng sức khỏe của trẻ.`,
          `- Cho trẻ đi vòng tròn kết hợp các kiểu đi: đi thường -> đi bằng mũi bàn chân -> đi thường -> đi bằng gót chân -> chạy chậm -> chạy nhanh -> chạy chậm -> về hàng ngang dãn cách.`
        ],
        childrenActivity: [
          `- Trẻ hào hứng tập trung, chỉnh đốn trang phục ngay ngắn, báo cáo sức khỏe.`,
          `- Trẻ lắng nghe hiệu lệnh xắc xô và thực hiện các kiểu đi nhịp nhàng theo nhạc khởi động.`
        ]
      };
    }
    if (stepNum === 2) {
      return {
        stepNumber: 2,
        stepTitle: PHYSICAL_EDUCATION_STANDARD_STEPS[1],
        teacherActivity: [
          `- Bài tập phát triển chung (BTPTC): Cô cho trẻ tập đủ 4 động tác Tay, Chân, Bụng/Lườn, Bật (nhấn mạnh động tác bổ trợ cho bài "${lessonName}").`,
          `- Vận động cơ bản: "${lessonName}":`,
          `  + Cô làm mẫu lần 1 trọn vẹn, dứt khoát, chuẩn kỹ thuật.`,
          `  + Cô làm mẫu lần 2 kết hợp phân tích kỹ thuật chuẩn xác từng chi tiết (tư thế chuẩn bị, động tác chính và tiếp đất/dừng an toàn).`,
          `  + Cô mời 2 trẻ khá lên thực hiện mẫu cho cả lớp quan sát.`
        ],
        childrenActivity: [
          `- Trẻ tập các động tác BTPTC dứt khoát, chuẩn nhịp hô của cô.`,
          `- Trẻ chăm chú quan sát cô làm mẫu và lắng nghe cô phân tích kỹ thuật vận động "${lessonName}".`,
          `- 2 trẻ đại diện lên làm mẫu tự tin, các bạn quan sát và nhận xét.`
        ]
      };
    }
    if (stepNum === 3) {
      return {
        stepNumber: 3,
        stepTitle: PHYSICAL_EDUCATION_STANDARD_STEPS[2],
        teacherActivity: [
          `- Cô tổ chức cho trẻ thực hiện vận động "${lessonName}" lần lượt từng đôi, từng nhóm.`,
          `- Cô bao quát toàn bộ lớp, di chuyển linh hoạt, động viên và trực tiếp sửa sai kỹ thuật cho những trẻ còn lúng túng.`,
          `- Tổ chức cho 2 đội thi đua thực hiện vận động "${lessonName}" hào hứng, an toàn.`
        ],
        childrenActivity: [
          `- Từng nhóm trẻ hào hứng bước lên vạch xuất phát, thực hiện vận động dứt khoát, đúng kỹ thuật.`,
          `- Trẻ tự tin thể hiện, các bạn cổ vũ nồng nhiệt cho đội của mình.`
        ]
      };
    }
    if (stepNum === 4) {
      return {
        stepNumber: 4,
        stepTitle: PHYSICAL_EDUCATION_STANDARD_STEPS[3],
        teacherActivity: [
          `- Cô giới thiệu tên trò chơi vận động bổ trợ, phổ biến luật chơi và cách chơi ngắn gọn, rõ ràng.`,
          `- Cô tổ chức cho trẻ chơi 2 - 3 lần, khích lệ tinh thần đồng đội và nâng dần tính tích cực vận động.`
        ],
        childrenActivity: [
          `- Trẻ chú ý lắng nghe luật chơi và hào hứng tham gia trò chơi vận động sôi nổi cùng bạn.`,
          `- Trẻ chơi đoàn kết, tuân thủ đúng luật chơi.`
        ]
      };
    }
    return {
      stepNumber: 5,
      stepTitle: PHYSICAL_EDUCATION_STANDARD_STEPS[4],
      teacherActivity: [
        `- Cô cho trẻ đi lại nhẹ nhàng 1 - 2 vòng quanh sân thả lỏng cơ bắp, điều hòa nhịp thở theo điệu nhạc êm dịu.`,
        `- Cô tập trung trẻ, nhận xét buổi học, biểu dương tinh thần tích cực tập luyện của cả lớp và giáo dục ý thức rèn luyện thể thao.`
      ],
      childrenActivity: [
        `- Trẻ đi lại nhẹ nhàng hít thở sâu, thả lỏng tay chân thư giãn.`,
        `- Trẻ vui vẻ lắng nghe lời nhận xét và vỗ tay tuyên dương cả lớp.`
      ]
    };
  }

  if (isGhep) {
    if (stepNum === 1) {
      return {
        stepNumber: 1,
        stepTitle: LOP_GHEP_STANDARD_STEPS[0],
        teacherActivity: [
          `- Cô tạo tình huống mở đầu bất ngờ, dẫn dắt lôi cuốn vào bài học "${lessonName}".`,
          `- Giao nhiệm vụ phù hợp từng lứa tuổi: Trẻ 3 tuổi quan sát nhận biết, Trẻ 4-5 tuổi phán đoán và chia sẻ ý kiến.`
        ],
        childrenActivity: [
          `- Trẻ cả lớp hào hứng tập trung, lắng nghe lời dẫn dắt của cô.`,
          `- Trẻ 3 tuổi trả lời từ ngắn, Trẻ 4-5 tuổi tự tin trình bày câu trọn vẹn.`
        ]
      };
    }
    if (stepNum === 2) {
      return {
        stepNumber: 2,
        stepTitle: LOP_GHEP_STANDARD_STEPS[1],
        teacherActivity: [
          `- Cô tổ chức cho trẻ khám phá đối tượng "${lessonName}" với yêu cầu phân hóa rõ rệt:`,
          `  + Trẻ 3 tuổi: Gọi tên, nhận biết đặc điểm trực quan nổi bật.`,
          `  + Trẻ 4 tuổi: So sánh, phân loại theo 1 - 2 dấu hiệu.`,
          `  + Trẻ 5 tuổi: Phân tích sâu, giải thích nguyên nhân và hỗ trợ em nhỏ.`
        ],
        childrenActivity: [
          `- Trẻ hào hứng tham gia khám phá theo đúng khả năng của lứa tuổi.`,
          `- Trẻ 5 tuổi chủ động hỗ trợ, hướng dẫn các em 3-4 tuổi cùng thao tác.`
        ]
      };
    }
    if (stepNum === 3) {
      return {
        stepNumber: 3,
        stepTitle: LOP_GHEP_STANDARD_STEPS[2],
        teacherActivity: [
          `- Cô khuyến khích trẻ các độ tuổi cùng thảo luận, chia sẻ điều mình vừa phát hiện được về "${lessonName}".`,
          `- Cô đàm thoại gợi mở, hướng dẫn trẻ lớn diễn đạt mạch lạc, rèn trẻ nhỏ nói đủ câu.`
        ],
        childrenActivity: [
          `- Đại diện các nhóm trẻ tự tin giơ tay phát biểu ý kiến.`,
          `- Trẻ chăm chú lắng nghe bạn, biết phối hợp và tôn trọng ý kiến lẫn nhau.`
        ]
      };
    }
    if (stepNum === 4) {
      return {
        stepNumber: 4,
        stepTitle: LOP_GHEP_STANDARD_STEPS[3],
        teacherActivity: [
          `- Cô tổ chức hoạt động thực hành / trò chơi củng cố có phân tầng nhiệm vụ cho từng độ tuổi.`,
          `- Cô bao quát, hướng dẫn trẻ lớn dẫn dắt trẻ nhỏ cùng hoàn thành thử thách bài học "${lessonName}".`
        ],
        childrenActivity: [
          `- Trẻ tích cực tham gia thực hành, tình cảm anh em bạn bè gắn kết.`,
          `- Trẻ hoàn thành tốt nhiệm vụ được giao theo sức của mình.`
        ]
      };
    }
    return {
      stepNumber: 5,
      stepTitle: LOP_GHEP_STANDARD_STEPS[4],
      teacherActivity: [
        `- Cô nhận xét, tuyên dương tinh thần học tập và sự hỗ trợ chéo giữa các độ tuổi trong lớp.`,
        `- Hướng dẫn trẻ cùng thu dọn đồ dùng, học liệu ngăn nắp vào góc lớp.`
      ],
      childrenActivity: [
        `- Trẻ vui vẻ lắng nghe lời nhận xét của cô giáo.`,
        `- Trẻ tự giác cùng bạn thu dọn đồ chơi gọn gàng, vệ sinh tay sạch sẽ.`
      ]
    };
  }

  if (isRoutine) {
    if (stepNum === 1) {
      return {
        stepNumber: 1,
        stepTitle: 'Bước 1: Khởi động',
        teacherActivity: [
          `- Cô tập trung trẻ, kiểm tra trang phục, dẫn dắt tạo hứng thú vào bài "${lessonName}".`,
          isOutdoor ? `- Nhắc nhở trẻ các quy định an toàn khi hoạt động ngoài trời.` : `- Giới thiệu nội dung buổi hoạt động.`
        ],
        childrenActivity: [
          `- Trẻ chỉnh đốn trang phục, hào hứng lắng nghe và sẵn sàng tham gia.`,
          `- Trẻ ghi nhớ lời cô dặn dò.`
        ]
      };
    }
    if (stepNum === 2) {
      return {
        stepNumber: 2,
        stepTitle: 'Bước 2: Khám phá - Trải nghiệm',
        teacherActivity: [
          isOutdoor
            ? `- Cô dẫn trẻ đến địa điểm quan sát, hướng dẫn trẻ quan sát và khám phá "${lessonName}" bằng đa giác quan.`
            : isCorners
            ? `- Cô hướng dẫn trẻ về các góc chơi, nhận vai và thực hiện các thao tác hành động theo vai.`
            : `- Cô tổ chức cho trẻ trải nghiệm trực tiếp nội dung trọng tâm bài học "${lessonName}".`
        ],
        childrenActivity: [
          `- Trẻ chăm chú quan sát, tự tay thao tác và trải nghiệm thực tế cùng bạn.`
        ]
      };
    }
    if (stepNum === 3) {
      return {
        stepNumber: 3,
        stepTitle: 'Bước 3: Chia sẻ - Thảo luận',
        teacherActivity: [
          `- Cô gợi mở đàm thoại, khuyến khích trẻ chia sẻ những điều mới lạ vừa quan sát và trải nghiệm được từ "${lessonName}".`,
          `- Cô chốt lại những kiến thức và hành vi đúng đắn cho trẻ.`
        ],
        childrenActivity: [
          `- Trẻ tự tin chia sẻ cảm xúc, ý kiến và chăm chú lắng nghe chia sẻ của các bạn.`
        ]
      };
    }
    if (stepNum === 4) {
      return {
        stepNumber: 4,
        stepTitle: 'Bước 4: Vận dụng - Mở rộng',
        teacherActivity: [
          isOutdoor
            ? `- Cô tổ chức trò chơi vận động sôi nổi và cho trẻ chơi tự do có định hướng theo nhóm dưới sự bao quát của cô.`
            : isCorners
            ? `- Cô gợi ý trẻ vận dụng các kỹ năng, mở rộng liên kết tình huống giữa các góc chơi.`
            : `- Cô cho trẻ vận dụng kiến thức vào trò chơi nhẹ nhàng hoặc hoạt động rèn luyện kỹ năng tự phục vụ.`
        ],
        childrenActivity: [
          `- Trẻ tích cực vận dụng kỹ năng, hào hứng tham gia trò chơi đoàn kết và an toàn.`
        ]
      };
    }
    return {
      stepNumber: 5,
      stepTitle: 'Bước 5: Đánh giá - Điều chỉnh',
      teacherActivity: [
        `- Cô tập trung trẻ, nhận xét đánh giá buổi hoạt động, biểu dương tinh thần tích cực và nhắc nhở điều chỉnh kịp thời.`,
        `- Cô hướng dẫn trẻ thu dọn đồ dùng đồ chơi ngăn nắp và vệ sinh sạch sẽ.`
      ],
      childrenActivity: [
        `- Trẻ tự nhận xét bản thân, lắng nghe cô đánh giá và cùng cô thu dọn đồ dùng gọn gàng, rửa tay sạch sẽ.`
      ]
    };
  }

  // Chế độ lớp đơn chuẩn theo Công văn 388 (Toán, Văn học, Tạo hình, Âm nhạc, Khám phá, Chữ cái, Kỹ năng...)
  const act = (lesson?.activityType || '').toLowerCase();
  const label = (lesson?.activityTypeLabel || '').toLowerCase();
  const name = (lessonName || '').toLowerCase();

  const isMath = act.includes('toan') || label.includes('toán') || /đếm|chữ số|hình tròn|hình vuông|hình tam giác|so sánh|thêm bớt|số lượng|nhiều hơn|ít hơn/i.test(name);
  const isMusic = act.includes('am-nhac') || label.includes('âm nhạc') || /hát|bài hát|vận động|nghe hát|âm nhạc|múa|vỗ\s*tay|gõ\s*đệm|tiết\s*tấu|theo\s*phách|theo\s*nhịp|nhạc\s*cụ|hòa\s*tấu|vũ\s*đạo|khiêu\s*vũ/i.test(name);
  const isLit = (act.includes('van-hoc') || label.includes('văn học') || /thơ|truyện|kể chuyện|ca dao|đồng dao/i.test(name) || /thơ|truyện/i.test(act)) && !isMusic;
  const isArt = (act.includes('tao-hinh') || label.includes('tạo hình') || /vẽ|nặn|xé dán|cắt dán|tô màu|gấp giấy/i.test(name)) && !isMusic;
  const isDiscovery = act.includes('kham-pha') || label.includes('khám phá') || /khám phá|môi trường|tìm hiểu|khoa học/i.test(name);

  if (isMath) {
    if (stepNum === 1) {
      return {
        stepNumber: 1,
        stepTitle: STANDARD_5_STEPS[0],
        teacherActivity: [
          `- Cô tổ chức tình huống mở đầu sôi nổi: cho trẻ chơi trò chơi đố vui toán học / ôn luyện số lượng, hình khối đã học liên quan đến "${lessonName}".`,
          `- Cô đặt câu hỏi kích thích tư duy toán học, dẫn dắt trẻ vào bài học mới một cách tự nhiên và hào hứng.`
        ],
        childrenActivity: [
          `- Trẻ hào hứng tham gia trò chơi khởi động, nhanh nhẹn đếm và phát hiện đối tượng theo yêu cầu của cô.`,
          `- Trẻ chú ý lắng nghe cô giới thiệu bài học toán mới.`
        ]
      };
    }
    if (stepNum === 2) {
      return {
        stepNumber: 2,
        stepTitle: STANDARD_5_STEPS[1],
        teacherActivity: [
          `- Cô phát đồ dùng trực quan học toán cho từng trẻ và thao tác mẫu trên bảng của cô.`,
          `- Hướng dẫn trẻ thực hiện thao tác toán học trọng tâm của bài "${lessonName}": xếp tương ứng 1-1, đếm lần lượt từ trái sang phải, so sánh số lượng, nhận biết nhóm đối tượng hoặc đặc điểm hình khối.`,
          `- Cô làm mẫu chuẩn xác, phân tích thao tác chậm rãi, rõ ràng để cả lớp cùng quan sát và làm theo.`
        ],
        childrenActivity: [
          `- Trẻ tự giác nhận đồ dùng, đặt ngay ngắn trước mặt và chú ý quan sát cô làm mẫu.`,
          `- Trẻ tự tay thực hiện thao tác toán học theo hướng dẫn: đếm to, rõ ràng từ 1 đến hết, đặt thẻ số hoặc phân loại đúng yêu cầu.`
        ]
      };
    }
    if (stepNum === 3) {
      return {
        stepNumber: 3,
        stepTitle: STANDARD_5_STEPS[2],
        teacherActivity: [
          `- Cô mời từng trẻ và nhóm trẻ lên chia sẻ kết quả thao tác toán học của mình trước lớp.`,
          `- Đàm thoại gợi mở: + "Các con vừa đếm/nhận biết được nhóm đối tượng có số lượng là bao nhiêu?", + "Hai nhóm đối tượng như thế nào với nhau?"`,
          `- Cô chính xác hóa kiến thức toán học chuẩn mực cho cả lớp.`
        ],
        childrenActivity: [
          `- Trẻ tự tin đứng lên chỉ vào rổ đồ dùng và nêu kết quả: nói câu tròn vành rõ chữ.`,
          `- Trẻ chú ý lắng nghe cô chuẩn hóa kiến thức toán và ghi nhớ sâu sắc.`
        ]
      };
    }
    if (stepNum === 4) {
      return {
        stepNumber: 4,
        stepTitle: STANDARD_5_STEPS[3],
        teacherActivity: [
          `- Cô tổ chức trò chơi toán học củng cố sôi nổi (ví dụ: "Bé nhanh trí", "Tìm về đúng số lượng", "Tiếp sức gắn hình tương ứng").`,
          `- Cô phổ biến cách chơi, luật chơi rõ ràng, cho 2 đội thi đua nhau tiếp sức trong tiếng nhạc rộn rã.`,
          `- Cô cùng cả lớp kiểm tra kết quả, nhận xét công bằng và tuyên dương đội chiến thắng.`
        ],
        childrenActivity: [
          `- Trẻ hào hứng tham gia trò chơi toán học, nhanh nhẹn tìm đúng đối tượng theo hiệu lệnh của cô.`,
          `- Cả lớp vỗ tay reo hò cổ vũ nhiệt tình cho các bạn thi đua.`
        ]
      };
    }
    return {
      stepNumber: 5,
      stepTitle: STANDARD_5_STEPS[4],
      teacherActivity: [
        `- Cô tập trung trẻ lại, nhận xét giờ học toán: Khen ngợi tinh thần học tập hăng say, tính chính xác và sự tự tin của trẻ.`,
        `- Nhẹ nhàng nhắc nhở những trẻ còn thao tác chậm để giờ sau cố gắng hơn.`,
        `- Hướng dẫn trẻ cùng cô xếp đồ dùng toán gọn gàng vào rổ theo từng loại và chuyển hoạt động.`
      ],
      childrenActivity: [
        `- Trẻ vui vẻ lắng nghe cô nhận xét và tự hào về kết quả đạt được.`,
        `- Trẻ tự giác thu dọn đồ dùng toán ngăn nắp vào tủ góc học tập, rửa tay sạch sẽ.`
      ]
    };
  }

  if (isLit) {
    if (stepNum === 1) {
      return {
        stepNumber: 1,
        stepTitle: STANDARD_5_STEPS[0],
        teacherActivity: [
          `- Cô tạo tình huống gây hứng thú dẫn dắt vào bài thơ / câu chuyện "${lessonName}" bằng hình ảnh sinh động, câu đố hoặc bài hát rộn rã.`,
          `- Cô giới thiệu tên tác phẩm, tên tác giả truyền cảm, khơi gợi trí tò mò của trẻ.`
        ],
        childrenActivity: [
          `- Trẻ chú ý lắng nghe, hào hứng đoán câu đố và vui vẻ hưởng ứng cùng cô.`,
          `- Trẻ háo hức chờ đón lắng nghe bài thơ / câu chuyện hay.`
        ]
      };
    }
    if (stepNum === 2) {
      return {
        stepNumber: 2,
        stepTitle: STANDARD_5_STEPS[1],
        teacherActivity: [
          `- Cô đọc thơ / kể chuyện lần 1: diễn cảm trọn vẹn, thể hiện đúng ngữ điệu, nhịp điệu và tình cảm của tác phẩm.`,
          `- Cô đọc thơ / kể chuyện lần 2: kết hợp tranh minh họa sinh động / sa bàn trực quan đẹp mắt.`,
          `- Cô giảng giải nội dung chính của tác phẩm và trích dẫn, giải thích các từ ngữ khó, từ ngữ hình tượng giúp trẻ cảm thụ ngôn ngữ.`
        ],
        childrenActivity: [
          `- Trẻ ngồi ngay ngắn, trật tự và chăm chú lắng nghe cô đọc thơ / kể chuyện với ánh mắt say mê.`,
          `- Trẻ quan sát tranh minh họa, cảm nhận vẻ đẹp ngôn từ và ghi nhớ nội dung tác phẩm.`
        ]
      };
    }
    if (stepNum === 3) {
      return {
        stepNumber: 3,
        stepTitle: STANDARD_5_STEPS[2],
        teacherActivity: [
          `- Cô đặt hệ thống câu hỏi đàm thoại gợi mở theo 4 bậc nhận thức giúp trẻ khắc sâu nội dung bài thơ / câu chuyện "${lessonName}":`,
          `  + [Bậc 1]: "Cô vừa đọc bài thơ / kể câu chuyện gì? Do ai sáng tác?"`,
          `  + [Bậc 2]: "Trong bài thơ / câu chuyện có những hình ảnh, nhân vật nào xuất hiện?"`,
          `  + [Bậc 3]: "Hình ảnh / chi tiết nào làm con cảm thấy yêu thích và ấn tượng nhất? Vì sao?"`,
          `  + [Bậc 4]: "Qua tác phẩm này, con học được điều gì bổ ích cho bản thân?"`,
          `- Cô lắng nghe trẻ phát biểu, khuyến khích trẻ trả lời câu đầy đủ ngữ pháp và cô khái quát ý nghĩa giáo dục sâu sắc.`
        ],
        childrenActivity: [
          `- Trẻ tự tin giơ tay, trả lời rõ ràng mạch lạc từng câu hỏi đàm thoại của cô.`,
          `- Trẻ hào hứng chia sẻ cảm nghĩ của mình về nhân vật, chi tiết trong tác phẩm.`
        ]
      };
    }
    if (stepNum === 4) {
      return {
        stepNumber: 4,
        stepTitle: STANDARD_5_STEPS[3],
        teacherActivity: [
          `- Dạy trẻ thể hiện tác phẩm (Dạy trẻ đọc thơ diễn cảm / Kể chuyện phân vai / Đóng kịch):`,
          `  + Cho cả lớp đọc/thể hiện cùng cô 2 - 3 lần.`,
          `  + Cho các tổ luân phiên thi đua đọc nối tiếp, đọc đối đáp diễn cảm.`,
          `  + Mời các nhóm và cá nhân trẻ lên thể hiện tự tin trước lớp.`,
          `- Cô chú ý lắng nghe, ân cần sửa sai phát âm, rèn cách ngắt nhịp và ngữ điệu biểu cảm cho từng trẻ.`
        ],
        childrenActivity: [
          `- Cả lớp đồng thanh đọc thơ / thể hiện câu chuyện với giọng đọc truyền cảm, đúng nhịp điệu.`,
          `- Từng tổ, nhóm, cá nhân hào hứng đứng dậy thi đua biểu diễn tự tin và vỗ tay cổ vũ bạn.`
        ]
      };
    }
    return {
      stepNumber: 5,
      stepTitle: STANDARD_5_STEPS[4],
      teacherActivity: [
        `- Cô nhận xét, tuyên dương tinh thần học tập, giọng đọc thơ hay và sự tự tin biểu cảm của cả lớp.`,
        `- Giáo dục trẻ bài học đạo đức ý nghĩa bám sát nội dung tác phẩm vào cuộc sống hàng ngày.`,
        `- Cho cả lớp cùng hát vận động nhẹ nhàng theo bài hát chủ đề và chuyển hoạt động.`
      ],
      childrenActivity: [
        `- Trẻ vui vẻ lắng nghe lời nhận xét của cô giáo, nở nụ cười tự hào.`,
        `- Trẻ ghi nhớ bài học ý nghĩa và vừa hát vừa cất đồ dùng ngăn nắp cùng cô.`
      ]
    };
  }

  if (isMusic) {
    if (stepNum === 1) {
      return {
        stepNumber: 1,
        stepTitle: STANDARD_5_STEPS[0],
        teacherActivity: [
          `- Cô tạo không khí vui tươi, rộn rã bằng trò chơi âm nhạc "Giai điệu bí ẩn" hoặc đố vui âm thanh, dẫn dắt vào bài hát "${lessonName}".`,
          `- Giới thiệu tên bài hát, tên nhạc sĩ sáng tác đầy cảm xúc.`
        ],
        childrenActivity: [
          `- Trẻ lắng tai nghe giai điệu, hào hứng đoán tên bài hát và vỗ tay reo vui.`,
          `- Trẻ phấn khởi chuẩn bị cùng cô ca hát.`
        ]
      };
    }
    if (stepNum === 2) {
      return {
        stepNumber: 2,
        stepTitle: STANDARD_5_STEPS[1],
        teacherActivity: [
          `- Cô hát / vận động mẫu lần 1 trọn vẹn, thể hiện đúng cao độ, trường độ, sắc thái tình cảm của tác phẩm.`,
          `- Cô hát / vận động mẫu lần 2 kết hợp nhạc đệm, phân tích nội dung lời ca và hướng dẫn kỹ năng ca hát, lấy hơi, mở khẩu hình hoặc động tác múa/vỗ đệm chuẩn xác.`
        ],
        childrenActivity: [
          `- Trẻ chăm chú lắng nghe cô hát mẫu, đung đưa theo điệu nhạc êm ái.`,
          `- Trẻ quan sát khẩu hình và các động tác mẫu chuẩn xác của cô.`
        ]
      };
    }
    if (stepNum === 3) {
      return {
        stepNumber: 3,
        stepTitle: STANDARD_5_STEPS[2],
        teacherActivity: [
          `- Cô trò chuyện, đàm thoại cùng trẻ về giai điệu bài hát: + "Giai điệu bài hát vui tươi hay êm dịu?", + "Lời bài hát nhắc nhở chúng mình điều gì?"`,
          `- Cô chuẩn hóa cảm xúc âm nhạc và giáo dục trẻ yêu thích nghệ thuật ca hát.`
        ],
        childrenActivity: [
          `- Trẻ tự tin chia sẻ cảm xúc: + "Thưa cô, giai điệu rất vui tươi và rộn ràng ạ!"`,
          `- Trẻ thấu hiểu ý nghĩa lời ca và thêm yêu âm nhạc.`
        ]
      };
    }
    if (stepNum === 4) {
      return {
        stepNumber: 4,
        stepTitle: STANDARD_5_STEPS[3],
        teacherActivity: [
          `- Cô cho trẻ luyện tập ca hát / vận động theo bài hát "${lessonName}":`,
          `  + Cả lớp hát vang cùng cô 2 - 3 lần kết hợp nhún nhảy nhịp nhàng.`,
          `  + Tổ, nhóm, cá nhân luân phiên thể hiện kết hợp nhạc cụ âm nhạc gõ đệm (xắc xô, phách tre, trống lắc).`,
          `- Tổ chức trò chơi âm nhạc sôi động (ví dụ: "Ai nhanh nhất", "Vũ điệu hóa đá", "Vòng tròn âm nhạc").`
        ],
        childrenActivity: [
          `- Cả lớp hòa giọng hát to, rõ lời, đúng giai điệu và hào hứng gõ đệm nhạc cụ.`,
          `- Các nhóm và cá nhân tự tin bước lên sân khấu biểu diễn, bạn phía dưới vỗ tay cổ vũ nhiệt tình.`
        ]
      };
    }
    return {
      stepNumber: 5,
      stepTitle: STANDARD_5_STEPS[4],
      teacherActivity: [
        `- Cô nhận xét, khen ngợi tinh thần biểu diễn tự tin, giọng hát trong sáng và sự khéo léo của các bé.`,
        `- Cô cùng trẻ cất nhạc cụ gọn gàng vào góc âm nhạc và chuyển hoạt động nhẹ nhàng.`
      ],
      childrenActivity: [
        `- Trẻ hân hoan vỗ tay chào đón lời khen của cô.`,
        `- Trẻ tự giác cất xắc xô, phách tre vào giỏ ngay ngắn.`
      ]
    };
  }

  if (isArt) {
    if (stepNum === 1) {
      return {
        stepNumber: 1,
        stepTitle: STANDARD_5_STEPS[0],
        teacherActivity: [
          `- Cô tạo sự chú ý bằng cách trưng bày các tác phẩm mẫu / tranh ảnh nghệ thuật rực rỡ sắc màu về "${lessonName}".`,
          `- Cô trò chuyện gợi mở cảm xúc thẩm mỹ: + "Các con có cảm nhận gì khi ngắm nhìn những tác phẩm tuyệt đẹp này?"`,
          `- Cô khích lệ niềm đam mê sáng tạo của các họa sĩ nhí trước khi bước vào giờ học tạo hình.`
        ],
        childrenActivity: [
          `- Trẻ chăm chú chiêm ngưỡng các tác phẩm mẫu, trầm trồ thán phục vẻ đẹp màu sắc và đường nét.`,
          `- Trẻ tự tin bày tỏ cảm xúc: + "Tranh có màu sắc rất tươi sáng và đẹp mắt ạ!"`,
          `- Trẻ vui vẻ, hào hứng chuẩn bị đồ dùng để tự tay sáng tạo tác phẩm.`
        ]
      };
    }
    if (stepNum === 2) {
      return {
        stepNumber: 2,
        stepTitle: STANDARD_5_STEPS[1],
        teacherActivity: [
          `- Cô hướng dẫn kỹ năng tạo hình trọng tâm của bài: phân tích kỹ thuật nét vẽ, cách phối màu, kỹ năng nặn / xé dán / cắt dán chuẩn xác.`,
          `- Cô làm mẫu kết hợp phân tích thao tác tỉ mỉ, gợi mở nhiều ý tưởng sáng tạo độc đáo khác nhau để trẻ không bị gò bó sao chép máy móc.`
        ],
        childrenActivity: [
          `- Trẻ chăm chú quan sát đôi bàn tay khéo léo của cô làm mẫu và ghi nhớ quy trình thực hiện.`,
          `- Trẻ suy nghĩ và hình thành ý tưởng riêng cho tác phẩm của mình.`
        ]
      };
    }
    if (stepNum === 3) {
      return {
        stepNumber: 3,
        stepTitle: STANDARD_5_STEPS[2],
        teacherActivity: [
          `- Cô đàm thoại gợi hỏi ý tưởng sáng tạo của trẻ: + "Con dự định tạo hình ${lessonName} như thế nào?", + "Con sẽ chọn màu sắc và nguyên vật liệu gì để trang trí?"`,
          `- Cô động viên, khích lệ trẻ tự tin thể hiện nét riêng độc đáo.`
        ],
        childrenActivity: [
          `- Trẻ tự tin đứng lên chia sẻ ý tưởng sáng tạo của bản thân trước lớp.`,
          `- Trẻ lắng nghe ý kiến của bạn để học hỏi thêm nhiều cách phối màu phong phú.`
        ]
      };
    }
    if (stepNum === 4) {
      return {
        stepNumber: 4,
        stepTitle: STANDARD_5_STEPS[3],
        teacherActivity: [
          `- Trẻ về bàn thực hành sáng tạo sản phẩm trên nền nhạc không lời êm dịu, nhẹ nhàng.`,
          `- Cô di chuyển bao quát toàn lớp, ân cần tiến lại gần gợi ý và hướng dẫn những trẻ còn lúng túng về kỹ năng cầm bút, tư thế ngồi, bố cục tranh.`,
          `- Khuyến khích trẻ sáng tạo thêm các chi tiết phụ sinh động để bức tranh thêm nổi bật.`
        ],
        childrenActivity: [
          `- Trẻ miệt mài, say sưa thực hành, khéo léo thể hiện tác phẩm tạo hình của riêng mình.`,
          `- Trẻ giữ gìn sản phẩm cẩn thận, không làm lem bẩn ra bàn học.`
        ]
      };
    }
    return {
      stepNumber: 5,
      stepTitle: STANDARD_5_STEPS[4],
      teacherActivity: [
        `- Cô tổ chức cho trẻ mang sản phẩm lên trưng bày trên giá triển lãm nghệ thuật của lớp.`,
        `- Cô gợi ý trẻ tự giới thiệu tác phẩm của mình và nhận xét tác phẩm mà con yêu thích nhất.`,
        `- Cô nhận xét, tuyên dương sự cố gắng, tính sáng tạo và hướng dẫn trẻ thu dọn đồ dùng gọn gàng.`
      ],
      childrenActivity: [
        `- Trẻ hào hứng mang bài lên trưng bày, cùng ngắm nghía tranh của mình và của bạn.`,
        `- Trẻ tự tin chia sẻ cảm nhận, tự giác thu dọn sáp màu, kéo, giấy vụn vào thùng rác.`
      ]
    };
  }

  if (isDiscovery) {
    if (stepNum === 1) {
      return {
        stepNumber: 1,
        stepTitle: STANDARD_5_STEPS[0],
        teacherActivity: [
          `- Cô mang vật thật gần gũi đặt trên bàn trước mặt trẻ hoặc cho trẻ lắng nghe âm thanh tự nhiên liên quan đến "${lessonName}".`,
          `- Đặt câu hỏi gợi mở quan sát đa giác quan: + "Các con nhìn thấy điều gì? Khi chạm tay vào con cảm nhận thế nào?"`,
          `- Cô khơi gợi nhu cầu tìm tòi, khám phá thế giới xung quanh của trẻ và chuyển tiếp tự nhiên vào hoạt động chính.`
        ],
        childrenActivity: [
          `- Trẻ hào hứng tập trung bên cô, chăm chú quan sát vật thật và lắng nghe âm thanh.`,
          `- Trẻ sôi nổi trả lời câu hỏi: + "Thưa cô, con thấy rất nhẵn và có màu đẹp ạ!"`,
          `- Trẻ hào hứng, sẵn sàng bước vào hoạt động khám phá cùng cô và các bạn.`
        ]
      };
    }
    if (stepNum === 2) {
      return {
        stepNumber: 2,
        stepTitle: STANDARD_5_STEPS[1],
        teacherActivity: [
          `- Cô tổ chức cho trẻ về nhóm, trực tiếp quan sát, tiếp cận và trải nghiệm đối tượng "${lessonName}" bằng đa giác quan (thị giác, xúc giác, thính giác, khứu giác).`,
          `- Hướng dẫn trẻ làm các thử nghiệm đơn giản hoặc thao tác trải nghiệm thực tế; cô đến từng nhóm gợi mở câu hỏi kích thích tư duy.`
        ],
        childrenActivity: [
          `- Trẻ chăm chú quan sát, sử dụng các giác quan để sờ, ngửi, nhìn, thao tác thử nghiệm thực tế với vật thật.`,
          `- Trẻ trao đổi sôi nổi cùng bạn trong nhóm về những điều mới lạ vừa phát hiện.`
        ]
      };
    }
    if (stepNum === 3) {
      return {
        stepNumber: 3,
        stepTitle: STANDARD_5_STEPS[2],
        teacherActivity: [
          `- Cô mời đại diện các nhóm lên chia sẻ kết quả khám phá, thử nghiệm về "${lessonName}".`,
          `- Cô đàm thoại mở rộng, hệ thống hóa và chuẩn hóa kiến thức khoa học / xã hội chính xác, giúp trẻ hiểu bản chất và ý nghĩa của đối tượng.`
        ],
        childrenActivity: [
          `- Đại diện nhóm tự tin đứng dậy chia sẻ những điều vừa khám phá được trước cô và cả lớp.`,
          `- Trẻ chăm chú lắng nghe cô khái quát và ghi nhớ sâu sắc kiến thức bài học.`
        ]
      };
    }
    if (stepNum === 4) {
      return {
        stepNumber: 4,
        stepTitle: STANDARD_5_STEPS[3],
        teacherActivity: [
          `- Cô tổ chức hoạt động vận dụng thực tế và trò chơi củng cố kiến thức đã học (1 trò chơi nhận thức phản xạ nhanh + 1 trò chơi tiếp sức vận động sôi nổi).`,
          `- Cho trẻ thi đua hào hứng theo đội, vận dụng kiến thức bài học vào giải quyết tình huống gần gũi.`
        ],
        childrenActivity: [
          `- Trẻ tích cực tham gia trò chơi củng cố, phối hợp đoàn kết cùng đồng đội.`,
          `- Trẻ tự tin vận dụng kiến thức đã học vào thực hành và xử lý tình huống nhanh nhẹn.`
        ]
      };
    }
    return {
      stepNumber: 5,
      stepTitle: STANDARD_5_STEPS[4],
      teacherActivity: [
        `- Cô tập trung trẻ lại, nhận xét, đánh giá kết quả buổi khám phá, biểu dương tinh thần say mê tìm tòi của cả lớp.`,
        `- Giáo dục liên hệ thực tế (bảo vệ môi trường, lòng biết ơn, hành vi văn minh) và cùng trẻ thu dọn học liệu gọn gàng.`
      ],
      childrenActivity: [
        `- Trẻ vui vẻ lắng nghe lời nhận xét của cô giáo và tự hào về thành quả của buổi học.`,
        `- Trẻ tự giác cùng cô thu dọn đồ dùng ngăn nắp, vệ sinh sạch sẽ.`
      ]
    };
  }

  // Chế độ lớp đơn tổng quát chuẩn theo Công văn 388
  if (stepNum === 1) {
    return {
      stepNumber: 1,
      stepTitle: STANDARD_5_STEPS[0],
      teacherActivity: [
        `- Cô tạo tình huống mở đầu sinh động, bất ngờ bám sát trực tiếp vào đề tài bài học "${lessonName}".`,
        `- Cô đặt câu hỏi gợi mở, khơi dậy hứng thú và trí tò mò, dẫn dắt tự nhiên vào bài học.`
      ],
      childrenActivity: [
        `- Trẻ hào hứng tập trung bên cô, nhiệt tình tương tác và lắng nghe lời dẫn dắt.`,
        `- Trẻ sôi nổi phán đoán, hào hứng trả lời câu hỏi và sẵn sàng bước vào hoạt động mới.`
      ]
    };
  }
  if (stepNum === 2) {
    return {
      stepNumber: 2,
      stepTitle: STANDARD_5_STEPS[1],
      teacherActivity: [
        `- Cô tổ chức hoạt động trọng tâm: cho trẻ quan sát trực quan, tiếp cận và trải nghiệm đối tượng bài học "${lessonName}" bằng đa giác quan.`,
        `- Cô làm mẫu / thị phạm thao tác chuẩn xác, kết hợp đàm thoại phân tích kỹ năng và kiến thức cốt lõi.`
      ],
      childrenActivity: [
        `- Trẻ chăm chú quan sát, tự tay thao tác với học liệu và tích cực khám phá.`,
        `- Trẻ trả lời câu hỏi to, rõ ràng, diễn đạt mạch lạc suy nghĩ của mình.`
      ]
    };
  }
  if (stepNum === 3) {
    return {
      stepNumber: 3,
      stepTitle: STANDARD_5_STEPS[2],
      teacherActivity: [
        `- Cô khuyến khích trẻ tự tin giới thiệu, chia sẻ cảm xúc và những điều mình vừa khám phá, trải nghiệm được trong hoạt động "${lessonName}".`,
        `- Cô đặt hệ thống câu hỏi gợi mở, cho trẻ trao đổi, nhận xét ý kiến của bạn và cô chuẩn hóa kiến thức trọng tâm.`
      ],
      childrenActivity: [
        `- Trẻ hào hứng giơ tay, tự tin chia sẻ sản phẩm và cảm nhận của mình trước cô và các bạn.`,
        `- Trẻ chăm chú lắng nghe bạn chia sẻ và sôi nổi thảo luận.`
      ]
    };
  }
  if (stepNum === 4) {
    return {
      stepNumber: 4,
      stepTitle: STANDARD_5_STEPS[3],
      teacherActivity: [
        `- Cô tổ chức trò chơi vận dụng sáng tạo / tạo thử thách thực hành để trẻ củng cố và khắc sâu kiến thức "${lessonName}".`,
        `- Cô quan sát, bao quát lớp, kịp thời động viên và hỗ trợ những trẻ còn lúng túng.`
      ],
      childrenActivity: [
        `- Trẻ tích cực tham gia thử thách mới, vận dụng kiến thức bài học để giải quyết nhiệm vụ.`,
        `- Trẻ vui vẻ, chủ động thực hành và đoàn kết phối hợp cùng các bạn.`
      ]
    };
  }
  return {
    stepNumber: 5,
    stepTitle: STANDARD_5_STEPS[4],
    teacherActivity: [
      `- Cô cùng trẻ nhận xét, tuyên dương tinh thần tham gia hoạt động của cả lớp và từng cá nhân.`,
      `- Cô nhẹ nhàng nhắc nhở, điều chỉnh những điểm cần lưu ý để lần sau các con thực hiện tốt hơn.`,
      `- Cô hướng dẫn trẻ thu dọn đồ dùng, học liệu gọn gàng đúng nơi quy định và vệ sinh sạch sẽ.`
    ],
    childrenActivity: [
      `- Trẻ lắng nghe cô nhận xét, vỗ tay tuyên dương bản thân và các bạn.`,
      `- Trẻ tự giác cùng cô thu dọn đồ dùng gọn gàng vào rổ, rửa tay sạch sẽ.`
    ]
  };
}

/**
 * Đảm bảo 100% giáo án sinh ra luôn có ĐỦ 5 BƯỚC HOẠT ĐỘNG theo đúng quy định Công văn 388
 */
export function ensureCompleteFiveSteps(lesson: any): any {
  if (!lesson) return lesson;
  if (!lesson.procedure) {
    lesson.procedure = { title: 'III. TỔ CHỨC HOẠT ĐỘNG', steps: [] };
  }
  if (!Array.isArray(lesson.procedure.steps)) {
    lesson.procedure.steps = [];
  }

  const isPE = isPhysicalEducationLesson(lesson);
  const isFineMotorPE = isFineMotorPhysicalEducationLesson(lesson);
  const isGrossMotorPE = isGrossMotorMovementPELesson(lesson);
  const isNhaTre = isNhaTreAgeGroup(lesson.ageGroup);
  const isGhep = lesson.ageGroup === 'lop-ghep';
  const isSteam = lesson.planFormat === 'theo-du-an';
  const peForm: PEActivityForm = lesson.peActivityForm || 'hoat-dong-hoc';

  // RIÊNG THỂ CHẤT NHÀ TRẺ DƯỚI 18 THÁNG HOẶC CÁC DẠNG CHƠI/SINH HOẠT HẰNG NGÀY (CHUYÊN ĐỀ 3):
  // (Riêng Vận động tinh và Vận động cơ bản 18 tháng – 5–6 tuổi dùng đúng mẫu 5 bước tương ứng)
  if (isPE && !isFineMotorPE && !isGrossMotorPE && isNhaTre && !isSteam && !isGhep) {
    const nhaTreTargetTitles = getPEProcedureSteps(lesson.ageGroup, peForm);
    const expectedCount = nhaTreTargetTitles.length;
    const steps = lesson.procedure.steps;

    if (steps.length > expectedCount) {
      // Nếu có bước thừa (ví dụ AI trả 5 bước cho Nhà trẻ 3 phần), gộp phần giữa vào Trọng động (index 1) và giữ bước cuối là Hồi tĩnh
      if (expectedCount === 3) {
        const sFirst = steps[0];
        const sLast = steps[steps.length - 1];
        const middleTeacher: string[] = [];
        const middleChildren: string[] = [];
        for (let i = 1; i < steps.length - 1; i++) {
          if (Array.isArray(steps[i].teacherActivity)) middleTeacher.push(...steps[i].teacherActivity);
          if (Array.isArray(steps[i].childrenActivity)) middleChildren.push(...steps[i].childrenActivity);
        }
        steps.length = 0;
        steps.push(
          {
            stepNumber: 1,
            stepTitle: nhaTreTargetTitles[0],
            teacherActivity: sFirst.teacherActivity || ['- Cô tạo tâm thế vui vẻ, cùng trẻ vận động nhẹ nhàng khởi động cơ thể.'],
            childrenActivity: sFirst.childrenActivity || ['- Trẻ vui vẻ vận động nhẹ theo cô.'],
          },
          {
            stepNumber: 2,
            stepTitle: nhaTreTargetTitles[1],
            teacherActivity: middleTeacher.length > 0 ? middleTeacher : ['- Cô tổ chức BTPTC, VĐCB và trò chơi vận động nhẹ nhàng, hỗ trợ từng trẻ thực hiện 2–3 lần.'],
            childrenActivity: middleChildren.length > 0 ? middleChildren : ['- Trẻ hào hứng bắt chước và thực hiện vận động cùng cô.'],
          },
          {
            stepNumber: 3,
            stepTitle: nhaTreTargetTitles[2],
            teacherActivity: sLast.teacherActivity || ['- Cô cho trẻ đi lại nhẹ nhàng, hít thở sâu thả lỏng và ôm ấp khen ngợi từng trẻ.'],
            childrenActivity: sLast.childrenActivity || ['- Trẻ thả lỏng nhẹ nhàng, tươi cười vui vẻ bên cô.'],
          }
        );
      } else {
        const overflow = steps.slice(expectedCount - 1);
        const lastIdx = expectedCount - 1;
        for (let j = 1; j < overflow.length; j++) {
          if (Array.isArray(overflow[j].teacherActivity)) steps[lastIdx].teacherActivity.push(...overflow[j].teacherActivity);
          if (Array.isArray(overflow[j].childrenActivity)) steps[lastIdx].childrenActivity.push(...overflow[j].childrenActivity);
        }
        steps.length = expectedCount;
      }
    } else {
      while (steps.length < expectedCount) {
        const idx = steps.length;
        steps.push({
          stepNumber: idx + 1,
          stepTitle: nhaTreTargetTitles[idx],
          teacherActivity: ['- Cô tổ chức hoạt động vận động nhẹ nhàng, vừa sức, trực tiếp dìu đỡ và khích lệ từng trẻ.'],
          childrenActivity: ['- Trẻ vui vẻ, hào hứng tham gia cùng cô.'],
        });
      }
    }

    steps.forEach((step: any, idx: number) => {
      step.stepNumber = idx + 1;
      step.stepTitle = nhaTreTargetTitles[idx];
      if (!Array.isArray(step.teacherActivity) || step.teacherActivity.length === 0) {
        step.teacherActivity = ['- Cô tổ chức vận động nhẹ nhàng, quan sát và hỗ trợ từng trẻ theo khả năng.'];
      }
      if (!Array.isArray(step.childrenActivity) || step.childrenActivity.length === 0) {
        step.childrenActivity = ['- Trẻ vui vẻ, tích cực tham gia cùng cô.'];
      }
    });
    return lesson;
  }

  let targetTitles: readonly string[] = STANDARD_5_STEPS;
  if (isFineMotorPE) {
    targetTitles = FINE_MOTOR_PE_STANDARD_STEPS;
  } else if (isGrossMotorPE) {
    targetTitles = GROSS_MOTOR_PE_STANDARD_STEPS;
  } else if (isPE) {
    targetTitles = getPEProcedureSteps(lesson.ageGroup, peForm);
  } else if (isSteam) {
    const isSteam5E = lesson.steamModel === '5E' ||
      (lesson.procedure.steps[0]?.stepTitle && /E1|Khơi gợi/i.test(lesson.procedure.steps[0].stepTitle)) ||
      /thơ|truyện|bài hát|âm nhạc/i.test(lesson.lessonName || '') ||
      lesson.activityType === 'lam-quen-van-hoc' || lesson.activityType === 'am-nhac';
    targetTitles = isSteam5E ? STEAM_5E_STANDARD_STEPS : STEAM_EDP_STANDARD_STEPS;
  } else if (isGhep) {
    targetTitles = LOP_GHEP_STANDARD_STEPS;
  }

  const steps = lesson.procedure.steps;

  // Xử lý thông minh khi số bước ban đầu khác 5
  if (steps.length === 0) {
    for (let i = 0; i < 5; i++) {
      steps.push(generateFallbackStep(i + 1, targetTitles[i], lesson));
    }
  } else if (steps.length === 1) {
    const single = steps[0];
    steps.length = 0;
    steps.push(generateFallbackStep(1, targetTitles[0], lesson));
    steps.push({
      stepNumber: 2,
      stepTitle: targetTitles[1],
      teacherActivity: (single.teacherActivity && single.teacherActivity.length > 0) ? single.teacherActivity : generateFallbackStep(2, targetTitles[1], lesson).teacherActivity,
      childrenActivity: (single.childrenActivity && single.childrenActivity.length > 0) ? single.childrenActivity : generateFallbackStep(2, targetTitles[1], lesson).childrenActivity
    });
    steps.push(generateFallbackStep(3, targetTitles[2], lesson));
    steps.push(generateFallbackStep(4, targetTitles[3], lesson));
    steps.push(generateFallbackStep(5, targetTitles[4], lesson));
  } else if (steps.length === 2) {
    const s1 = steps[0];
    const s2 = steps[1];
    steps.length = 0;
    steps.push({
      stepNumber: 1,
      stepTitle: targetTitles[0],
      teacherActivity: s1.teacherActivity || generateFallbackStep(1, targetTitles[0], lesson).teacherActivity,
      childrenActivity: s1.childrenActivity || generateFallbackStep(1, targetTitles[0], lesson).childrenActivity
    });
    steps.push({
      stepNumber: 2,
      stepTitle: targetTitles[1],
      teacherActivity: s2.teacherActivity || generateFallbackStep(2, targetTitles[1], lesson).teacherActivity,
      childrenActivity: s2.childrenActivity || generateFallbackStep(2, targetTitles[1], lesson).childrenActivity
    });
    steps.push(generateFallbackStep(3, targetTitles[2], lesson));
    steps.push(generateFallbackStep(4, targetTitles[3], lesson));
    steps.push(generateFallbackStep(5, targetTitles[4], lesson));
  } else if (steps.length === 3) {
    // Trường hợp giáo án 3 bước truyền thống (1. Ổn định/khởi động, 2. Nội dung/trọng tâm, 3. Kết thúc/đánh giá)
    const s1 = steps[0];
    const s2 = steps[1];
    const s3 = steps[2];
    const s3Title = (s3.stepTitle || '').toLowerCase();
    const isS3Ending = s3Title.includes('kết thúc') || s3Title.includes('đánh giá') || s3Title.includes('nhận xét') || s3Title.includes('hồi tĩnh') || s3Title.includes('củng cố') || s3Title.includes('bước 3') || s3Title.includes('3.');

    steps.length = 0;
    steps.push({
      stepNumber: 1,
      stepTitle: targetTitles[0],
      teacherActivity: s1.teacherActivity || generateFallbackStep(1, targetTitles[0], lesson).teacherActivity,
      childrenActivity: s1.childrenActivity || generateFallbackStep(1, targetTitles[0], lesson).childrenActivity
    });
    steps.push({
      stepNumber: 2,
      stepTitle: targetTitles[1],
      teacherActivity: s2.teacherActivity || generateFallbackStep(2, targetTitles[1], lesson).teacherActivity,
      childrenActivity: s2.childrenActivity || generateFallbackStep(2, targetTitles[1], lesson).childrenActivity
    });
    steps.push(generateFallbackStep(3, targetTitles[2], lesson));
    steps.push(generateFallbackStep(4, targetTitles[3], lesson));
    steps.push({
      stepNumber: 5,
      stepTitle: targetTitles[4],
      teacherActivity: (isS3Ending && s3.teacherActivity && s3.teacherActivity.length > 0)
        ? s3.teacherActivity
        : generateFallbackStep(5, targetTitles[4], lesson).teacherActivity,
      childrenActivity: (isS3Ending && s3.childrenActivity && s3.childrenActivity.length > 0)
        ? s3.childrenActivity
        : generateFallbackStep(5, targetTitles[4], lesson).childrenActivity
    });
  } else if (steps.length === 4) {
    const s4 = steps[3];
    const s4Title = (s4.stepTitle || '').toLowerCase();
    const isS4Ending = s4Title.includes('kết thúc') || s4Title.includes('đánh giá') || s4Title.includes('nhận xét') || s4Title.includes('hồi tĩnh') || s4Title.includes('điều chỉnh');
    if (isS4Ending) {
      const s3Title = (steps[2].stepTitle || '').toLowerCase();
      const hasChiaSe = s3Title.includes('chia sẻ') || s3Title.includes('thảo luận') || s3Title.includes('đàm thoại') || s3Title.includes('thực hiện');
      if (hasChiaSe) {
        steps.splice(3, 0, generateFallbackStep(4, targetTitles[3], lesson));
      } else {
        steps.splice(2, 0, generateFallbackStep(3, targetTitles[2], lesson));
      }
    } else {
      steps.push(generateFallbackStep(5, targetTitles[4], lesson));
    }
  } else if (steps.length > 5) {
    const overflow = steps.slice(4);
    const step5 = steps[4];
    for (let j = 1; j < overflow.length; j++) {
      if (Array.isArray(overflow[j].teacherActivity)) {
        step5.teacherActivity.push(...overflow[j].teacherActivity);
      }
      if (Array.isArray(overflow[j].childrenActivity)) {
        step5.childrenActivity.push(...overflow[j].childrenActivity);
      }
    }
    steps.length = 5;
  }

  // Chuẩn hóa tuyệt đối 5 bước: stepNumber, stepTitle, và làm giàu nội dung nếu trống
  steps.forEach((step: any, idx: number) => {
    step.stepNumber = idx + 1;
    if (isFineMotorPE) {
      const timeMatch = (step.stepTitle || '').match(/\(\s*\d+(?:\s*[-–]\s*\d+)?\s*phút\s*\)/i);
      const baseTitle = FINE_MOTOR_PE_STANDARD_STEPS[idx] || `Bước ${idx + 1}`;
      step.stepTitle = timeMatch ? `${baseTitle} ${timeMatch[0]}` : baseTitle;
    } else if (isGrossMotorPE) {
      step.stepTitle = GROSS_MOTOR_PE_STANDARD_STEPS[idx] || `${idx + 1}. Hoạt động`;
    } else if (isPE) {
      step.stepTitle = targetTitles[idx] || PHYSICAL_EDUCATION_STANDARD_STEPS[idx];
    } else if (isSteam) {
      step.stepTitle = targetTitles[idx];
    } else if (isGhep) {
      step.stepTitle = LOP_GHEP_STANDARD_STEPS[idx];
    } else {
      step.stepTitle = STANDARD_5_STEPS[idx];
    }

    if (!Array.isArray(step.teacherActivity) || step.teacherActivity.length === 0) {
      const fallback = generateFallbackStep(idx + 1, targetTitles[idx], lesson);
      step.teacherActivity = fallback.teacherActivity;
    }
    if (!Array.isArray(step.childrenActivity) || step.childrenActivity.length === 0) {
      const fallback = generateFallbackStep(idx + 1, targetTitles[idx], lesson);
      step.childrenActivity = fallback.childrenActivity;
    }
  });

  return lesson;
}

/**
 * Chuẩn hóa toàn bộ tiến trình của một giáo án:
 * - Bảo đảm cấu trúc chuẩn cho môn Thể chất (I. MỤC TIÊU, II. CHUẨN BỊ, III. TIẾN HÀNH với 5 bước đặc thù)
 * - Đảm bảo ĐỦ 5 BƯỚC HOẠT ĐỘNG cho mọi môn học và mọi chế độ (độ tuổi riêng, thể dục, lớp ghép, steam)
 * - Chống sinh ký tự markdown đặc biệt (**, *, __, #)
 * - Tách các mục mỗi ý thành từng dòng riêng, không để liền nhau
 * - Chuẩn hóa UTF-8 NFC chống lỗi mất dấu hoặc tách dấu tiếng Việt
 */
export function sanitizeLessonPlanProcedure<T extends { procedure?: any; objectives?: any; preparation?: any; evaluationNotes?: any }>(lesson: T): T {
  if (!lesson) return lesson;

  const anyLesson = lesson as any;
  if (anyLesson.pilot2026Standard) {
    // Giữ nguyên 100% cấu trúc Chương trình GDMN thí điểm 2026–2027 (đúng số bước Bảng B: 3, 4 hoặc 5 bước;
    // đúng 4 phẩm chất Yêu thương/Tôn trọng/Trung thực/Trách nhiệm; đúng 5 năng lực (nổi bật)/(hỗ trợ);
    // chỉ ghi mã YCCĐ khi người dùng nhập; bảng 2 cột tương tác 1-1).
    if (lesson.objectives) {
      lesson.objectives.title = 'I. MỤC TIÊU';
    }
    if (lesson.procedure) {
      lesson.procedure.title = 'III. TIẾN HÀNH HOẠT ĐỘNG';
      if (Array.isArray(lesson.procedure.steps)) {
        lesson.procedure.steps.forEach((step: any, idx: number) => {
          step.stepNumber = idx + 1;
          if (Array.isArray(step.interactions) && step.interactions.length > 0) {
            step.teacherActivity = step.interactions.map((r: any) => String(r.teacher || '').trim()).filter(Boolean);
            step.childrenActivity = step.interactions.map((r: any) => String(r.children || '').trim()).filter(Boolean);
          }
        });
      }
    }
    return lesson;
  }

  const isGhep = anyLesson.ageGroup === 'lop-ghep';
  const isPE = isPhysicalEducationLesson(anyLesson);
  const isNhaTre = isNhaTreAgeGroup(anyLesson.ageGroup);
  const isSteam = anyLesson.planFormat === 'theo-du-an';

  // 1. Chuẩn hóa phần đề mục Mục tiêu & Tiến trình
  if (isGhep) {
    if (lesson.objectives) {
      lesson.objectives.title = 'I. MỤC TIÊU';
    }
    if (lesson.procedure) {
      lesson.procedure.title = 'III. TIẾN HÀNH';
    }
  } else {
    if (lesson.objectives) {
      lesson.objectives.title = isSteam ? 'I. MỤC ĐÍCH - YÊU CẦU' : 'I. MỤC TIÊU';
    }
    if (lesson.procedure) {
      lesson.procedure.title = isSteam ? 'III. CÁCH TIẾN HÀNH' : (isPE ? 'III. TIẾN HÀNH' : 'III. TỔ CHỨC HOẠT ĐỘNG');
    }
  }

  // 2. Bảo đảm 100% đủ 5 bước chuẩn hóa
  ensureCompleteFiveSteps(lesson);

  // 3. Chuẩn hóa làm sạch từng dòng hoạt động của cô và trẻ
  if (lesson.procedure && Array.isArray(lesson.procedure.steps)) {
    lesson.procedure.steps.forEach((step: any) => {
      if (Array.isArray(step.teacherActivity)) {
        const expanded: string[] = [];
        step.teacherActivity.forEach((line: any) => {
          if (typeof line === 'string') {
            const split = splitMergedItems(line);
            split.forEach((s) => {
              const cleaned = removeLoiCoFromText(s);
              if (cleaned && cleaned.trim().length > 0) expanded.push(cleaned);
            });
          } else if (line) {
            const cleaned = removeLoiCoFromText(String(line));
            if (cleaned && cleaned.trim().length > 0) expanded.push(cleaned);
          }
        });
        step.teacherActivity = expanded.length > 0 ? expanded : ['- Cô hướng dẫn và bao quát trẻ tham gia hoạt động tích cực.'];
      }

      if (Array.isArray(step.childrenActivity)) {
        const expanded: string[] = [];
        step.childrenActivity.forEach((line: any) => {
          if (typeof line === 'string') {
            const split = splitMergedItems(line);
            split.forEach((s) => {
              const cleaned = removeLoiCoFromText(s);
              if (cleaned && cleaned.trim().length > 0) expanded.push(cleaned);
            });
          } else if (line) {
            const cleaned = removeLoiCoFromText(String(line));
            if (cleaned && cleaned.trim().length > 0) expanded.push(cleaned);
          }
        });
        step.childrenActivity = expanded.length > 0 ? expanded : ['- Trẻ hào hứng chú ý và tích cực thực hiện cùng bạn.'];
      }

      // Với Nhà trẻ: đảm bảo số dòng của cô và trẻ bằng nhau (1 đối 1) để câu hỏi và câu trả lời thẳng ngang hàng nhau
      if (isNhaTre && Array.isArray(step.teacherActivity) && Array.isArray(step.childrenActivity)) {
        const tLen = step.teacherActivity.length;
        const cLen = step.childrenActivity.length;
        if (tLen > cLen) {
          for (let i = cLen; i < tLen; i++) {
            const tLine = step.teacherActivity[i] || '';
            if (tLine.includes('?')) {
              step.childrenActivity.push('- Trẻ tròn xoe mắt, tươi cười bập bẹ trả lời theo cô.');
            } else {
              step.childrenActivity.push('- Trẻ chú ý làm theo cô.');
            }
          }
        }
      }
    });
  }

  // 2. Chuẩn hóa phần mục tiêu
  if (lesson.objectives) {
    if (isNhaTre) {
      lesson.objectives.title = 'I. Mục đích';
    }

    const objFields = ['domainCompetencies', 'knowledge', 'skills', 'qualities', 'competencies'];
    objFields.forEach((f) => {
      if (Array.isArray((lesson.objectives as any)[f])) {
        const expanded: string[] = [];
        (lesson.objectives as any)[f].forEach((item: any) => {
          if (typeof item === 'string') {
            const split = splitMergedItems(item);
            expanded.push(...split);
          } else if (item) {
            expanded.push(item);
          }
        });
        (lesson.objectives as any)[f] = expanded;
      }
    });

    // Chuẩn hóa 4 phẩm chất cốt lõi
    if (!lesson.objectives.qualities || lesson.objectives.qualities.length < 4) {
      const lessonName = anyLesson.lessonName || 'bài học';
      lesson.objectives.qualities = [
        `- Yêu thương: Thể hiện sự quan tâm, yêu thương, chia sẻ cùng cô giáo và các bạn thông qua bài học "${lessonName}".`,
        `- Tự tin: Hào hứng, mạnh dạn tham gia hoạt động, tự tin thể hiện khả năng và phát biểu ý kiến.`,
        `- Trách nhiệm: Có ý thức giữ gìn đồ dùng, kiên trì hoàn thành nhiệm vụ được giao trong hoạt động "${lessonName}".`,
        `- Trung thực: Thật thà trong vui chơi, học tập và biết lắng nghe, tôn trọng quy định của lớp.`
      ];
    }

    // Bắt buộc chuẩn hóa đủ 5 năng lực nền tảng (QĐ 388/QĐ-BGDĐT), mỗi năng lực là 1 gạch đầu dòng
    const comps = Array.isArray(lesson.objectives.competencies) ? lesson.objectives.competencies : [];
    lesson.objectives.competencies = buildFiveFoundationalCompetencies(
      comps,
      anyLesson.lessonName,
      anyLesson.ageGroup,
      anyLesson.activityType
    );

    // Chuẩn hóa chế độ lớp đơn (MỤC TIÊU + TĂNG CƯỜNG TIẾNG VIỆT)
    if (!isGhep) {
      lesson.objectives.title = 'I. MỤC TIÊU';
      if (!lesson.objectives.vietnameseEnhancement || lesson.objectives.vietnameseEnhancement.length === 0) {
        const lessonName = anyLesson.lessonName || 'bài học';
        lesson.objectives.vietnameseEnhancement = [
          `- Hướng dẫn trẻ phát âm chuẩn xác, rõ ràng các từ ngữ liên quan đến bài học "${lessonName}".`,
          `- Rèn cho trẻ thói quen nói đủ câu, diễn đạt tự tin, mạch lạc khi trả lời cô và giao tiếp với bạn.`
        ];
      }
    }

    // Với môn Thể chất: bảo đảm 100% mã YCCĐ đều là mã đã xác thực từ QĐ 388/QĐ-BGDĐT (tuyệt đối không dùng mã bịa)
    if (isPE) {
      lesson.objectives.yccdCodes = sanitizeVerifiedPEYccdCodes(
        lesson.objectives.yccdCodes,
        anyLesson.ageGroup,
        anyLesson.lessonName,
        anyLesson.peActivityForm || 'hoat-dong-hoc'
      );
    }
  }

  // 3. Chuẩn hóa phần chuẩn bị
  if (!lesson.preparation) {
    (lesson as any).preparation = {
      teacherItems: [],
      childrenItems: [],
      parentCoordination: []
    };
  }
  if (lesson.preparation) {
    if (isPE) {
      const lessonName = anyLesson.lessonName || 'vận động';
      if (!Array.isArray(lesson.preparation.teacherItems) || lesson.preparation.teacherItems.length === 0) {
        lesson.preparation.teacherItems = [
          '- Sân tập rộng rãi, bằng phẳng, sạch sẽ, an toàn, không trơn trượt.',
          `- Xắc xô, vạch chuẩn, dụng cụ tập luyện phù hợp với bài: ${lessonName}.`,
          '- Loa, nhạc khởi động, nhạc bài tập phát triển chung, nhạc trò chơi và nhạc hồi tĩnh.'
        ];
      }
      if (!Array.isArray(lesson.preparation.childrenItems) || lesson.preparation.childrenItems.length === 0) {
        lesson.preparation.childrenItems = [
          '- Trang phục thể thao gọn gàng, thoải mái, thuận tiện cho vận động, đi giày/dép quai hậu chắc chắn.',
          '- Tâm lý vui tươi, hào hứng, thể lực khỏe mạnh sẵn sàng tham gia hoạt động.'
        ];
      }
      if (!Array.isArray(lesson.preparation.parentCoordination) || lesson.preparation.parentCoordination.length === 0 || lesson.preparation.parentCoordination.every((it: string) => !it.trim())) {
        lesson.preparation.parentCoordination = [
          '- Phối hợp cùng phụ huynh chuẩn bị trang phục thể dục thoáng mát, giày vừa chân cho trẻ.',
          '- Nhắc nhở trẻ đi ngủ sớm để có thể lực tốt tham gia hoạt động.'
        ];
      }
    }

    if (isNhaTre && isGhep) {
      lesson.preparation.parentCoordination = [];
    }
    const prepFields = ['teacherItems', 'childrenItems', 'environment', 'parentCoordination'];
    prepFields.forEach((f) => {
      if (Array.isArray((lesson.preparation as any)[f])) {
        const expanded: string[] = [];
        (lesson.preparation as any)[f].forEach((item: any) => {
          if (typeof item === 'string') {
            const split = splitMergedItems(item);
            expanded.push(...split);
          } else if (item) {
            expanded.push(item);
          }
        });
        (lesson.preparation as any)[f] = expanded;
      }
    });

    // Với lớp đơn, nếu phụ huynh không có nội dung thì ghi "Không yêu cầu"
    if (!isGhep && !isPE) {
      if (!lesson.preparation.parentCoordination || lesson.preparation.parentCoordination.length === 0 || lesson.preparation.parentCoordination.every((it: string) => !it.trim())) {
        lesson.preparation.parentCoordination = ['- Không yêu cầu'];
      }
    }
  }

  // Tiêu đề phần tiến trình tổ chức hoạt động & mục tiêu theo mẫu Vận động tinh / Vận động cơ bản
  const isFineMotorPE = isFineMotorPhysicalEducationLesson(lesson as any);
  const isGrossMotorPE = isGrossMotorMovementPELesson(lesson as any);
  if (isGrossMotorPE && lesson.objectives) {
    lesson.objectives.title = 'I. Mục tiêu';
    if (Array.isArray(lesson.objectives.items)) {
      const expandedItems: string[] = [];
      lesson.objectives.items.forEach((item: any) => {
        if (typeof item === 'string') {
          const split = splitMergedItems(item);
          expandedItems.push(...split);
        } else if (item) {
          expandedItems.push(String(item));
        }
      });
      lesson.objectives.items = expandedItems;
    }
  }
  if (lesson.procedure) {
    if (!isGhep) {
      lesson.procedure.title = isFineMotorPE
        ? 'III. TIẾN TRÌNH THỰC HIỆN'
        : isGrossMotorPE
        ? 'III. Tiến hành hoạt động'
        : (isPE ? 'III. TIẾN HÀNH' : 'III. TỔ CHỨC HOẠT ĐỘNG');
    }
  }

  // 4. Chuẩn hóa đánh giá sau hoạt động
  if (Array.isArray(lesson.evaluationNotes)) {
    const expanded: string[] = [];
    lesson.evaluationNotes.forEach((item: any) => {
      if (typeof item === 'string') {
        const split = splitMergedItems(item);
        expanded.push(...split);
      } else if (item) {
        expanded.push(item);
      }
    });
    lesson.evaluationNotes = expanded;
  }

  return lesson;
}

/**
 * Chuẩn hóa và bảo đảm ĐỦ 5 NĂNG LỰC NỀN TẢNG (theo QĐ 388/QĐ-BGDĐT) cho mọi độ tuổi và môn học.
 * Mỗi năng lực là đúng 1 gạch đầu dòng riêng biệt:
 * 1. Năng lực giao tiếp
 * 2. Năng lực hợp tác
 * 3. Năng lực tự lực
 * 4. Năng lực giải quyết vấn đề và sáng tạo
 * 5. Năng lực thích ứng
 */
export function buildFiveFoundationalCompetencies(
  existingCompetencies?: string[],
  lessonName?: string,
  ageGroup?: string,
  activityType?: string
): string[] {
  const name = (lessonName || 'bài học').trim();
  const isNhaTre = ageGroup?.includes('thang') || ageGroup === 'nha-tre';
  const isLopGhep = ageGroup === 'lop-ghep';
  const isMauGiaoBe = ageGroup === '3-4-tuoi';
  const isMauGiaoNho = ageGroup === '4-5-tuoi';

  // Nội dung 5 năng lực nền tảng chuẩn mực theo độ tuổi
  const defaults = {
    communication: isNhaTre
      ? `- Năng lực giao tiếp: Bập bẹ nói, biết dùng cử chỉ, ánh mắt và lời nói ngắn để biểu đạt nhu cầu, tương tác cùng cô và bạn.`
      : isMauGiaoBe
      ? `- Năng lực giao tiếp: Nói câu đơn rõ ràng, tự tin diễn đạt suy nghĩ, trả lời câu hỏi và trò chuyện cùng cô, bạn về ${name}.`
      : isMauGiaoNho
      ? `- Năng lực giao tiếp: Sử dụng ngôn ngữ mạch lạc, tự tin trao đổi ý kiến, lắng nghe và chia sẻ với cô cùng các bạn về ${name}.`
      : isLopGhep
      ? `- Năng lực giao tiếp: Tự tin sử dụng ngôn từ mạch lạc phù hợp lứa tuổi, đối thoại tự nhiên và trao đổi sôi nổi về ${name}.`
      : `- Năng lực giao tiếp: Ngôn ngữ mạch lạc, phong phú, tự tin thuyết trình, đối thoại và phản biện ý kiến về ${name} trước tập thể.`,

    collaboration: isNhaTre
      ? `- Năng lực hợp tác: Bước đầu biết chơi cạnh bạn, chia sẻ đồ chơi và đồ dùng dưới sự hướng dẫn ân cần của cô giáo.`
      : isMauGiaoBe
      ? `- Năng lực hợp tác: Biết cùng chơi, cùng học với bạn trong nhóm nhỏ, biết nhường nhịn và chia sẻ đồ dùng học tập.`
      : isMauGiaoNho
      ? `- Năng lực hợp tác: Phối hợp nhịp nhàng cùng bạn trong nhóm, biết phân công và hỗ trợ nhau hoàn thành nhiệm vụ bài học.`
      : isLopGhep
      ? `- Năng lực hợp tác: Biết phối hợp đa lứa tuổi, trẻ lớn biết hướng dẫn, nhường nhịn và hỗ trợ các em nhỏ trong hoạt động.`
      : `- Năng lực hợp tác: Làm việc nhóm hiệu quả, biết lắng nghe, tôn trọng ý kiến của bạn và đồng thuận giải quyết công việc chung.`,

    selfReliance: isNhaTre
      ? `- Năng lực tự lực: Tự cầm nắm đồ vật/học liệu, tự giác thực hiện một số thao tác sinh hoạt đơn giản và cất đồ chơi gọn gàng.`
      : isMauGiaoBe
      ? `- Năng lực tự lực: Chủ động nhận nhiệm vụ, kiên trì tự thực hiện các thao tác và hoàn thành sản phẩm/bài tập từ đầu đến cuối.`
      : isMauGiaoNho
      ? `- Năng lực tự lực: Tự giác thực hiện các nhiệm vụ học tập, nỗ lực tự vượt qua khó khăn mà không ỷ lại vào cô giáo.`
      : isLopGhep
      ? `- Năng lực tự lực: Chủ động thực hiện bài tập theo đúng mức độ yêu cầu của lứa tuổi mình, có ý thức tự hoàn thành nhiệm vụ.`
      : `- Năng lực tự lực: Tự chủ cao trong học tập, kiên trì theo đuổi mục tiêu, có trách nhiệm với sản phẩm và công việc của mình.`,

    problemSolving: isNhaTre
      ? `- Năng lực giải quyết vấn đề và sáng tạo: Tò mò tìm tòi, thử nghiệm các cách thao tác khác nhau với đồ vật, đồ chơi để đạt được mục đích.`
      : isMauGiaoBe
      ? `- Năng lực giải quyết vấn đề và sáng tạo: Nhận biết tình huống thử thách đơn giản, biết tìm cách giải quyết và thể hiện ý tưởng qua hoạt động.`
      : isMauGiaoNho
      ? `- Năng lực giải quyết vấn đề và sáng tạo: Chủ động đề xuất cách làm mới, linh hoạt xử lý các tình huống phát sinh và thể hiện ý tưởng sáng tạo độc đáo.`
      : isLopGhep
      ? `- Năng lực giải quyết vấn đề và sáng tạo: Linh hoạt tìm tòi cách giải quyết phù hợp với khả năng của lứa tuổi và phát huy tối đa tính sáng tạo.`
      : `- Năng lực giải quyết vấn đề và sáng tạo: Nhận diện vấn đề nhanh nhạy, tư duy phản xạ linh hoạt, sáng tạo ra các giải pháp mới lạ và hiệu quả.`,

    adaptability: isNhaTre
      ? `- Năng lực thích ứng: Thích nghi dần với nề nếp sinh hoạt ở nhóm lớp, quen cô, quen bạn và hào hứng tham gia hoạt động.`
      : isMauGiaoBe
      ? `- Năng lực thích ứng: Tuân thủ quy tắc sinh hoạt của lớp học, điều chỉnh cảm xúc và vui vẻ tham gia các hoạt động tập thể.`
      : isMauGiaoNho
      ? `- Năng lực thích ứng: Nhanh nhẹn thích nghi với các hình thức học tập khác nhau, chấp hành tốt nền nếp và quy định chung của lớp.`
      : isLopGhep
      ? `- Năng lực thích ứng: Hòa nhập nhanh với môi trường lớp ghép nhiều lứa tuổi, linh hoạt thích ứng với các hoạt động chung và riêng.`
      : `- Năng lực thích ứng: Thích ứng tích cực với môi trường học tập mới, sẵn sàng tâm thế và kỹ năng nền tảng vững vàng bước vào lớp 1.`
  };

  if (!existingCompetencies || existingCompetencies.length === 0) {
    return [
      defaults.communication,
      defaults.collaboration,
      defaults.selfReliance,
      defaults.problemSolving,
      defaults.adaptability
    ];
  }

  // Phân tích các mục hiện có để giữ lại nội dung phong phú mà giáo viên hoặc AI đã soạn
  let commItem = '';
  let collabItem = '';
  let selfItem = '';
  let probItem = '';
  let adaptItem = '';
  const leftoverItems: string[] = [];

  existingCompetencies.forEach((raw) => {
    if (!raw || typeof raw !== 'string') return;
    const clean = raw.trim();
    if (!clean) return;
    const lower = clean.toLowerCase();

    // 1. Giao tiếp
    if ((lower.includes('giao tiếp') || lower.includes('ngôn ngữ') || lower.includes('lời nói') || lower.includes('diễn đạt')) && !commItem) {
      commItem = formatCompetencyLine('Năng lực giao tiếp', clean);
    }
    // 2. Hợp tác
    else if ((lower.includes('hợp tác') || lower.includes('làm việc nhóm') || lower.includes('chia sẻ') || lower.includes('giao lưu')) && !collabItem) {
      collabItem = formatCompetencyLine('Năng lực hợp tác', clean);
    }
    // 3. Tự lực
    else if ((lower.includes('tự lực') || lower.includes('tự chủ') || lower.includes('tự học') || lower.includes('tự phục vụ') || lower.includes('tự quản') || lower.includes('kiên trì')) && !selfItem) {
      selfItem = formatCompetencyLine('Năng lực tự lực', clean);
    }
    // 4. Giải quyết vấn đề và sáng tạo
    else if ((lower.includes('giải quyết vấn đề') || lower.includes('sáng tạo') || lower.includes('thẩm mỹ') || lower.includes('nhận thức') || lower.includes('tư duy') || lower.includes('khám phá')) && !probItem) {
      probItem = formatCompetencyLine('Năng lực giải quyết vấn đề và sáng tạo', clean);
    }
    // 5. Thích ứng
    else if ((lower.includes('thích ứng') || lower.includes('hòa nhập') || lower.includes('thể chất') || lower.includes('vận động') || lower.includes('phản xạ') || lower.includes('điều chỉnh') || lower.includes('nề nếp') || lower.includes('kỷ luật')) && !adaptItem) {
      adaptItem = formatCompetencyLine('Năng lực thích ứng', clean);
    } else {
      leftoverItems.push(clean);
    }
  });

  // Nếu còn ô nào chưa có, lấy từ leftoverItems trước khi dùng defaults
  if (!commItem && leftoverItems.length > 0) {
    commItem = formatCompetencyLine('Năng lực giao tiếp', leftoverItems.shift()!);
  }
  if (!collabItem && leftoverItems.length > 0) {
    collabItem = formatCompetencyLine('Năng lực hợp tác', leftoverItems.shift()!);
  }
  if (!selfItem && leftoverItems.length > 0) {
    selfItem = formatCompetencyLine('Năng lực tự lực', leftoverItems.shift()!);
  }
  if (!probItem && leftoverItems.length > 0) {
    probItem = formatCompetencyLine('Năng lực giải quyết vấn đề và sáng tạo', leftoverItems.shift()!);
  }
  if (!adaptItem && leftoverItems.length > 0) {
    adaptItem = formatCompetencyLine('Năng lực thích ứng', leftoverItems.shift()!);
  }

  // Luôn trả về ĐỦ 5 NĂNG LỰC NỀN TẢNG, mỗi năng lực là 1 gạch đầu dòng
  return [
    commItem || defaults.communication,
    collabItem || defaults.collaboration,
    selfItem || defaults.selfReliance,
    probItem || defaults.problemSolving,
    adaptItem || defaults.adaptability
  ];
}

function formatCompetencyLine(standardTitle: string, rawText: string): string {
  let content = rawText.trim();
  if (content.startsWith('-') || content.startsWith('+') || content.startsWith('•')) {
    content = content.substring(1).trim();
  }
  const colonIdx = content.indexOf(':');
  if (colonIdx > 0 && colonIdx < 45) {
    const afterColon = content.substring(colonIdx + 1).trim();
    if (afterColon.length > 0) {
      content = afterColon;
    }
  }
  content = content.charAt(0).toUpperCase() + content.slice(1);
  return `- ${standardTitle}: ${content}`;
}

export interface ProcedureValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Tự động kiểm tra nghiêm ngặt Phần III của giáo án:
 * - Đủ 5 bước, đúng thứ tự (Bước 1, Bước 2, Bước 3, Bước 4, Bước 5)
 * - Không trùng hoặc mất tên bước
 * - Mỗi bước có nội dung thực hiện cụ thể của cô và trẻ, không để bước rỗng
 */
export function validateLessonPlanProcedure(lesson: any): ProcedureValidationResult {
  const errors: string[] = [];
  if (!lesson || !lesson.procedure || !Array.isArray(lesson.procedure.steps)) {
    return { valid: false, errors: ['Giáo án chưa có phần III: Tiến trình hoạt động.'] };
  }

  const steps = lesson.procedure.steps;
  if (lesson.pilot2026Standard) {
    if (steps.length < 3 || steps.length > 5) {
      errors.push(`Giáo án Chương trình thí điểm 2026–2027 cần từ 3 đến 5 bước theo Bảng B (hiện có ${steps.length}).`);
    }
    steps.forEach((step: any, idx: number) => {
      const expectedNum = idx + 1;
      if (!step.stepTitle || typeof step.stepTitle !== 'string' || !step.stepTitle.trim()) {
        errors.push(`Bước ${expectedNum} bị thiếu tên bước.`);
      }
      const hasInteractions = Array.isArray(step.interactions) && step.interactions.length > 0;
      const hasArrays =
        Array.isArray(step.teacherActivity) &&
        step.teacherActivity.length > 0 &&
        Array.isArray(step.childrenActivity) &&
        step.childrenActivity.length > 0;
      if (!hasInteractions && !hasArrays) {
        errors.push(`Bước ${expectedNum} chưa có nội dung bảng 2 cột Hoạt động của cô – Hoạt động của trẻ.`);
      }
    });
    return { valid: errors.length === 0, errors };
  }

  const isPE = isPhysicalEducationLesson(lesson);
  const isFineMotorPE = isFineMotorPhysicalEducationLesson(lesson);
  const isGrossMotorPE = isGrossMotorMovementPELesson(lesson);
  const isNhaTre = isNhaTreAgeGroup(lesson.ageGroup);
  const isSteam = lesson.planFormat === 'theo-du-an';
  const isGhep = lesson.ageGroup === 'lop-ghep';
  const expectedCount = (isPE && !isFineMotorPE && !isGrossMotorPE && isNhaTre && !isSteam && !isGhep)
    ? getPEProcedureSteps(lesson.ageGroup, lesson.peActivityForm || 'hoat-dong-hoc').length
    : 5;

  if (steps.length !== expectedCount) {
    errors.push(`Tiến trình hoạt động chưa đủ ${expectedCount} phần/bước chuẩn (hiện có ${steps.length}).`);
  }

  const seenNumbers = new Set<number>();
  const seenTitles = new Set<string>();

  steps.forEach((step: any, idx: number) => {
    const expectedNum = idx + 1;
    if (step.stepNumber !== expectedNum) {
      errors.push(`Bước thứ ${expectedNum} bị sai số thứ tự (hiện ghi là Bước ${step.stepNumber}).`);
    }
    if (seenNumbers.has(step.stepNumber)) {
      errors.push(`Trùng lặp số thứ tự: Bước ${step.stepNumber}.`);
    }
    seenNumbers.add(step.stepNumber);

    if (!step.stepTitle || typeof step.stepTitle !== 'string' || step.stepTitle.trim().length === 0) {
      errors.push(`Bước ${expectedNum} bị thiếu tên bước.`);
    } else {
      const cleanTitle = step.stepTitle.trim().toLowerCase();
      if (seenTitles.has(cleanTitle)) {
        errors.push(`Trùng lặp tên bước: "${step.stepTitle}".`);
      }
      seenTitles.add(cleanTitle);

      const validPrefix =
        cleanTitle.startsWith(`bước ${expectedNum}`) ||
        cleanTitle.startsWith(`phần ${expectedNum}`) ||
        (isGrossMotorPE && cleanTitle.startsWith(`${expectedNum}.`));
      if (!isSteam && !isGhep && !validPrefix) {
        errors.push(`Bước ${expectedNum} có tên chưa chuẩn quy định (cần bắt đầu bằng 'Bước ${expectedNum}' hoặc 'Phần ${expectedNum}'): "${step.stepTitle}".`);
      }
    }

    if (!Array.isArray(step.teacherActivity) || step.teacherActivity.length === 0) {
      errors.push(`Bước ${expectedNum} bị rỗng nội dung Hoạt động của cô.`);
    } else {
      const validLines = step.teacherActivity.filter((l: any) => typeof l === 'string' && l.trim().length > 0);
      if (validLines.length === 0) {
        errors.push(`Bước ${expectedNum} không có nội dung thực hiện cụ thể của cô.`);
      }
    }

    if (!Array.isArray(step.childrenActivity) || step.childrenActivity.length === 0) {
      errors.push(`Bước ${expectedNum} bị rỗng nội dung Hoạt động của trẻ.`);
    } else {
      const validLines = step.childrenActivity.filter((l: any) => typeof l === 'string' && l.trim().length > 0);
      if (validLines.length === 0) {
        errors.push(`Bước ${expectedNum} không có nội dung phản hồi cụ thể của trẻ.`);
      }
    }
  });

  return {
    valid: errors.length === 0,
    errors
  };
}
