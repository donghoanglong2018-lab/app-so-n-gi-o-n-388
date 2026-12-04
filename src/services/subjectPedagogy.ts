import { LessonPlan, AgeGroup, ActivityType, LessonActivityStep, PEActivityForm } from '../types';
import {
  isNhaTreAgeGroup,
  NHA_TRE_STANDARD_ACTIVITIES,
  sanitizeLessonPlanProcedure,
  isFineMotorPhysicalEducationLesson,
  FINE_MOTOR_PE_STANDARD_STEPS,
  isGrossMotorMovementPELesson,
  GROSS_MOTOR_PE_STANDARD_STEPS,
  parseGrossMotorLessonTitle,
} from './integrationHelper';
import { synthesizeLopGhepLessonPlan, buildLopGhepAIPrompt } from './lopGhepPedagogy';
import {
  detectPEAgeProfile,
  selectVerifiedPEYccd,
  getPEProcedureSteps,
  PE_SAFETY_STANDARDS,
  PE_INCLUSIVE_UDL_ADJUSTMENTS,
  PE_ASSESSMENT_BY_STAGE,
} from './peKnowledgeBase';

export type ActivityDomain =
  | 'new-game'
  | 'physical-edu'
  | 'object-activity'
  | 'art'
  | 'math'
  | 'literature'
  | 'letters'
  | 'music'
  | 'social-emotional'
  | 'outdoor'
  | 'corners'
  | 'afternoon'
  | 'discovery'
  | 'social-discovery'
  | 'language-toddler';

/**
 * Accurately determines the pedagogical domain based on user selection.
 * Guarantees that clicking any subject produces that specific subject's methodology,
 * and only physical education activities produce PE methodology.
 */
export function detectActivityDomain(data: any): ActivityDomain {
  const actType = (data.activityType || '').toLowerCase().trim();
  const actLabel = (data.activityTypeLabel || '').toLowerCase();
  const name = (data.lessonName || '').toLowerCase();
  const ageGroup = (data.ageGroup || '').toLowerCase();
  const isNhaTre = isNhaTreAgeGroup(ageGroup);

  // =========================================================================
  // 1. LOẠI TIẾT PHẢI LẤY ĐÚNG TỪ MỤC NGƯỜI DÙNG ĐÃ CHỌN (KHÔNG ĐOÁN THEO TÊN ĐỀ TÀI)
  // =========================================================================

  // Trò chơi: Khi chọn Trò chơi hoặc Dạy trò chơi mới
  if (
    actType === 'tro-choi-moi' ||
    actType === 'tro-choi' ||
    actType.includes('tro-choi') ||
    data.isNewGame === true ||
    actLabel.includes('trò chơi')
  ) {
    return 'new-game';
  }

  // Thể chất / Thể dục
  if (
    actType === 'pt-the-chat' ||
    actType === 'the-chat' ||
    actType.includes('the-chat') ||
    actLabel.includes('thể chất') ||
    actLabel.includes('thể dục')
  ) {
    // Nếu tên bài rõ ràng là tiết âm nhạc (múa, vỗ tay, dạy hát, nghe hát, gõ đệm, vận động âm nhạc...) thì ưu tiên đúng chuyên môn âm nhạc
    if (
      /múa|vỗ\s*tay|gõ\s*đệm|dạy\s+hát|nghe\s+hát|hát|bài\s+hát|tiết\s*tấu|theo\s*phách|theo\s*nhịp|âm\s*nhạc|nhạc\s*cụ|nhún\s*nhảy|hòa\s*tấu|vũ\s*đạo|khiêu\s*vũ|vận\s*động\s*(?:theo\s*nhạc|minh\s*họa|âm\s*nhạc|vỗ\s*tay|múa)/i.test(name) ||
      (isNhaTre && /vận\s*động/i.test(name) && !/vận\s*động\s*cơ\s*bản|vận\s*động\s*tinh|bò|trườn|bật|ném|chạy|đi\s*trong\s*đường|thể\s*dục|xếp|xâu|gắp|luồn|cài|vặn|nhặt|đóng\s*mở/i.test(name))
    ) {
      return 'music';
    }
    return 'physical-edu';
  }

  // Khám phá khoa học / Khám phá xã hội / MTXQ (Môi trường xung quanh) / Nhận thức
  if (
    actType === 'kham-pha-xa-hoi' ||
    actType === 'kpxh' ||
    actType.includes('kham-pha-xa-hoi') ||
    actType === 'kham-pha' ||
    actType.includes('kham-pha') ||
    actType === 'nhan-thuc' ||
    actLabel.includes('khám phá') ||
    actLabel.includes('môi trường xung quanh') ||
    actLabel.includes('môi trường') ||
    actLabel.includes('mtxq') ||
    actLabel.includes('nhận thức')
  ) {
    if (actType === 'kham-pha-xa-hoi' || actType === 'kpxh' || actLabel.includes('xã hội')) {
      return 'social-discovery';
    }
    return 'discovery';
  }

  // Tạo hình
  if (
    actType === 'tao-hinh' ||
    actType === 'nghe-thuat-tao-hinh' ||
    actLabel.includes('tạo hình') ||
    actLabel.includes('mỹ thuật')
  ) {
    // Nếu tên bài rõ ràng là tiết âm nhạc (dạy múa, vỗ tay, dạy hát, vận động...) thì ưu tiên đúng chuyên môn âm nhạc
    if (
      /múa|vỗ\s*tay|gõ\s*đệm|dạy\s+hát|nghe\s+hát|hát|vận\s*động|tiết\s*tấu|theo\s*phách|theo\s*nhịp|âm\s*nhạc|bài\s*hát|nhạc\s*cụ|nhún\s*nhảy|hòa\s*tấu|vũ\s*đạo|khiêu\s*vũ/i.test(name)
    ) {
      return 'music';
    }
    return 'art';
  }

  // Làm quen với toán
  if (
    actType === 'lam-quen-toan' ||
    actType === 'toan' ||
    actLabel.includes('toán')
  ) {
    return 'math';
  }

  // Làm quen văn học (Thơ, Truyện)
  if (
    actType === 'lam-quen-van-hoc' ||
    actType === 'van-hoc' ||
    actLabel.includes('văn học')
  ) {
    return 'literature';
  }

  // Phát triển ngôn ngữ / Làm quen chữ cái
  if (
    actType === 'lq-chu-cai' ||
    actType === 'chu-cai' ||
    actLabel.includes('chữ cái') ||
    actLabel.includes('chữ viết') ||
    actLabel.includes('tập tô')
  ) {
    return 'letters';
  }

  // Âm nhạc
  if (
    actType === 'am-nhac' ||
    actLabel.includes('âm nhạc') ||
    actLabel.includes('ca nhạc')
  ) {
    return 'music';
  }

  // Tình cảm - Kỹ năng xã hội
  if (
    actType === 'tinh-cam-xa-hoi' ||
    actType === 'tc-xh' ||
    actType === 'pt-tinh-cam' ||
    actType === 'phat-trien-tinh-cam' ||
    actType === 'pttc' ||
    actType === 'pttc-knxh' ||
    actType.includes('tinh-cam') ||
    actLabel.includes('tình cảm') ||
    actLabel.includes('kỹ năng sống')
  ) {
    return 'social-emotional';
  }

  // Hoạt động với đồ vật (Nhà trẻ)
  if (
    actType === 'hoat-dong-voi-do-vat' ||
    actType === 'hd-voi-do-vat' ||
    actType === 'hdvdv' ||
    actLabel.includes('với đồ vật') ||
    actLabel.includes('thao tác đồ vật') ||
    actLabel.includes('hđvđv')
  ) {
    return 'object-activity';
  }

  // Ngôn ngữ nhà trẻ
  if (actType === 'ngon-ngu' || actLabel.includes('ngôn ngữ')) {
    if (/múa|hát|vỗ\s*tay|nhạc|giai\s*điệu|tiết\s*tấu|gõ\s*đệm|nhún\s*nhảy|theo\s*phách|theo\s*nhịp|âm\s*nhạc|vận\s*động\s*(?:theo\s*nhạc|minh\s*họa|âm\s*nhạc)/i.test(name)) {
      return 'music';
    }
    return isNhaTre ? 'language-toddler' : 'literature';
  }

  // Nghệ thuật (ở Nhà trẻ, Nghệ thuật bao gồm cả Âm nhạc và Tạo hình)
  if (actType === 'nghe-thuat' || actLabel.includes('nghệ thuật')) {
    if (/múa|hát|vỗ\s*tay|nhạc|giai\s*điệu|tiết\s*tấu|gõ\s*đệm|nhún\s*nhảy|theo\s*phách|theo\s*nhịp|vận\s*động|hòa\s*tấu|vũ\s*đạo|khiêu\s*vũ/i.test(name)) {
      return 'music';
    }
    return 'art';
  }

  // Hoạt động thường nhật
  if (actType === 'hd-ngoai-troi' || actType === 'ngoai-troi' || actLabel.includes('ngoài trời')) return 'outdoor';
  if (actType === 'hd-goc' || actType === 'hoat-dong-goc' || actLabel.includes('góc')) return 'corners';
  if (actType === 'hd-chieu' || actType === 'hoat-dong-chieu' || actType === 'sinh-hoat-chieu' || actLabel.includes('chiều')) return 'afternoon';

  // =========================================================================
  // 2. CHỈ KHI KHÔNG CÓ LỰA CHỌN MÔN (actType/actLabel TRỐNG), MỚI DỰA VÀO TÊN BÀI
  // =========================================================================
  if (/^(dạy\s+|tổ\s+chức\s+)?trò\s+chơi|\btrò\s+chơi\b/i.test(name)) return 'new-game';
  if (/thể dục|vận động cơ bản|bật |ném |bò |trườn |chạy /i.test(name)) return 'physical-edu';
  if (/xếp chồng|lồng hộp|xâu vòng|xâu hoa|đóng cọc|xếp đường đi|xếp hàng rào|hoạt động với đồ vật/i.test(name)) return 'object-activity';
  if (/khám phá|tìm hiểu về nghề|công việc của|bác nông dân|chú bộ đội|chú cảnh sát|bác sĩ|cô giáo|gia đình|trường mầm non|quê hương|bản làng|phương tiện giao thông|ngày hội|lễ hội|ngày tết|môi trường xung quanh/i.test(name)) return 'social-discovery';
  if (/^vẽ |^nặn |^xé dán |^cắt dán |^tô màu |tạo hình|gấp giấy/i.test(name)) return 'art';
  if (/đếm |số lượng|tách gộp|toán|hình tròn|hình vuông|phía trên|phía dưới/i.test(name)) return 'math';
  if (/làm quen chữ|chữ cái|tập tô|tô chữ|đồ nét|tập đồ|tô nét|nét chữ/i.test(name)) return 'letters';
  if (/thơ |truyện |kể chuyện|đọc thơ/i.test(name)) return 'literature';
  if (/múa|vỗ\s*tay|dạy\s+hát|nghe\s+hát|hát|vận\s*động|bài\s+hát|gõ\s*đệm|tiết\s*tấu|theo\s*phách|theo\s*nhịp|\bâm\s*nhạc\b|giai\s*điệu|nhạc\s*cụ|nhún\s*nhảy|hòa\s*tấu|vũ\s*đạo|khiêu\s*vũ/i.test(name) && !/vận\s*động\s*cơ\s*bản|thể\s*dục/i.test(name)) return 'music';
  if (/kỹ năng|chào hỏi|rửa tay|lau mặt|chia sẻ|bỏ rác|đi dép|tình cảm|cảm xúc|lễ phép|xin lỗi|cảm ơn|an toàn|phòng tránh|tự phục vụ|nhường nhịn|yêu thương/i.test(name)) return 'social-emotional';
  if (/ngoài trời|dạo chơi ngoài trời/i.test(name)) return 'outdoor';
  if (/hoạt động góc|chơi ở các góc/i.test(name)) return 'corners';
  if (/hoạt động chiều|sinh hoạt chiều|nêu gương cuối ngày/i.test(name)) return 'afternoon';

  return 'discovery';
}

function cleanText(text: string): string {
  if (!text) return '';
  return text.replace(/\*\*/g, '').replace(/\*/g, '').trim();
}

export type MathBranch = 'geometry' | 'spatial' | 'measurement' | 'pattern' | 'counting';

/**
 * Phân định chính xác 5 phân môn Toán mầm non theo tên bài học:
 * 1. Hình học & Hình khối (hình tròn, vuông, tam giác, chữ nhật, khối cầu, trụ...)
 * 2. Định hướng không gian (phía trên - dưới, trước - sau, phải - trái)
 * 3. Kích thước & Đo lường (to - nhỏ, dài - ngắn, cao - thấp, rộng - hẹp, đo độ dài)
 * 4. Sắp xếp theo quy tắc (quy luật, xen kẽ)
 * 5. Số lượng & Đếm (đếm trong phạm vi, chữ số, thêm bớt, tách gộp)
 */
export function detectMathBranch(lessonName: string, description?: string): MathBranch {
  const s = `${lessonName || ''} ${description || ''}`.toLowerCase();

  // 1. Hình học, hình dạng, hình khối (Geometry & Shapes)
  const hasShapeKeywords =
    /hình\s*(?:tròn|vuông|tam\s*giác|chữ\s*nhật|thoi|bầu\s*dục|elip|oval|dẹt|phẳng|học|dạng|khối)|khối\s*(?:cầu|trụ|vuông|chữ\s*nhật|lập\s*phương|hộp|nón|tam\s*giác|chóp)|các\s+hình|các\s+khối|nhận\s*biết.*?\bhình|phân\s*biệt.*?\bhình|gọi\s*tên.*?\bhình|khám\s*phá.*?\bhình|ôn.*?\bhình|chắp\s*ghép.*?\bhình|ghép\s+hình|xếp\s+hình|hình\s*khối|khối\s*hình|\b(?:tròn|vuông|tam\s*giác|chữ\s*nhật)\b/i.test(s);

  // Nếu bài học có từ khóa đếm/chữ số rõ rệt VÀ không phải bài nhận biết/phân biệt hình học:
  const isPureCounting =
    /đếm\s+(?:đến|trong\s*phạm\s*vi)|nhận\s*biết\s+chữ\s*số|chữ\s*số\s+\d+|tách\s*gộp|thêm\s*bớt/i.test(s) &&
    !/nhận\s*biết.*?\bhình|phân\s*biệt.*?\bhình|hình\s*học|hình\s*dạng|các\s+hình/i.test(s);

  if (hasShapeKeywords && !isPureCounting) {
    return 'geometry';
  }

  // 2. Định hướng trong không gian (Spatial Orientation)
  if (
    /phía\s*(?:trên|dưới|trước|sau|phải|trái)|bên\s*(?:phải|trái)|định\s*hướng\s*không\s*gian|vị\s*trí\s*(?:của\s*)?(?:đồ\s*vật|bản\s*thân)/i.test(s)
  ) {
    return 'spatial';
  }

  // 3. Kích thước, so sánh, đo lường (Measurement)
  if (
    /to\s*hơn|nhỏ\s*hơn|dài\s*hơn|ngắn\s*hơn|cao\s*hơn|thấp\s*hơn|rộng\s*hơn|hẹp\s*hơn|dày\s*hơn|mỏng\s*hơn|đo\s*độ\s*dài|đo\s*dung\s*tích|so\s*sánh\s*kích\s*thước/i.test(s)
  ) {
    return 'measurement';
  }

  // 4. Sắp xếp theo quy tắc (Patterns)
  if (
    /quy\s*tắc|quy\s*luật|xếp\s*xen\s*kẽ|sắp\s*xếp\s*theo/i.test(s)
  ) {
    return 'pattern';
  }

  // 5. Mặc định: Đếm, số lượng và chữ số (Counting & Numbers)
  return 'counting';
}

export type MusicBranch = 'movement' | 'singing' | 'listening';

/**
 * Phân định chính xác 3 dạng tiết Âm nhạc mầm non theo tên bài học:
 * 1. Vận động theo nhạc (Dạy múa, Dạy vỗ tay theo nhịp/phách/tiết tấu, Vận động minh họa, Gõ đệm...)
 * 2. Nghe hát là trọng tâm
 * 3. Dạy hát là trọng tâm
 */
export function detectMusicBranch(lessonName: string, description?: string): MusicBranch {
  const s = `${lessonName || ''} ${description || ''}`.toLowerCase();

  // 1. Dạng tiết Vận động theo nhạc (Movement / Dance / Clapping / Rhythmic percussion)
  if (
    /múa|vỗ\s*tay|vận\s*động|gõ\s*đệm|nhún\s*nhảy|tiết\s*tấu|theo\s*phách|theo\s*nhịp|nhạc\s*cụ|hòa\s*tấu|vũ\s*đạo|khiêu\s*vũ/i.test(s)
  ) {
    return 'movement';
  }

  // 2. Dạng tiết Nghe hát là trọng tâm
  if (/^nghe\s+hát|trọng\s*tâm\s*nghe\s*hát|nghe\s*âm\s*nhạc|thưởng\s*thức\s*âm\s*nhạc/i.test(s)) {
    return 'listening';
  }

  // 3. Mặc định: Dạy hát là trọng tâm
  return 'singing';
}

/**
 * Trích xuất các hình học / hình khối xuất hiện trong tên đề tài
 */
export function extractShapesFromTopic(lessonName: string): {
  hasCircle: boolean;
  hasTriangle: boolean;
  hasSquare: boolean;
  hasRectangle: boolean;
  hasSphere: boolean;
  hasCylinder: boolean;
  hasCube: boolean;
  hasCuboid: boolean;
  shapeNames: string[];
} {
  const s = (lessonName || '').toLowerCase();
  const hasCircle = /hình\s*tròn|\btròn\b/i.test(s);
  const hasTriangle = /hình\s*tam\s*giác|\btam\s*giác\b/i.test(s);
  const hasSquare = /hình\s*vuông|\bvuông\b/i.test(s);
  const hasRectangle = /hình\s*chữ\s*nhật|\bchữ\s*nhật\b/i.test(s);
  const hasSphere = /khối\s*cầu/i.test(s);
  const hasCylinder = /khối\s*trụ/i.test(s);
  const hasCube = /khối\s*vuông|khối\s*lập\s*phương/i.test(s);
  const hasCuboid = /khối\s*chữ\s*nhật|khối\s*hộp/i.test(s);

  const shapeNames: string[] = [];
  if (hasCircle) shapeNames.push('Hình tròn');
  if (hasTriangle) shapeNames.push('Hình tam giác');
  if (hasSquare) shapeNames.push('Hình vuông');
  if (hasRectangle) shapeNames.push('Hình chữ nhật');
  if (hasSphere) shapeNames.push('Khối cầu');
  if (hasCylinder) shapeNames.push('Khối trụ');
  if (hasCube) shapeNames.push('Khối vuông');
  if (hasCuboid) shapeNames.push('Khối chữ nhật');

  if (shapeNames.length === 0) {
    if (/khối/i.test(s)) {
      shapeNames.push('Khối cầu', 'Khối trụ');
    } else {
      shapeNames.push('Hình tròn', 'Hình vuông');
    }
  }

  return {
    hasCircle,
    hasTriangle,
    hasSquare,
    hasRectangle,
    hasSphere,
    hasCylinder,
    hasCube,
    hasCuboid,
    shapeNames
  };
}

/**
 * Trích xuất tên các chữ cái mục tiêu từ tên bài học
 * Ví dụ: "Làm quen chữ cái o, ô, ơ" -> "o, ô, ơ"
 * "Tập tô chữ cái o,ô,ơ .(NN 4.2)" -> "o, ô, ơ"
 * "Làm quen chữ cái e, ê" -> "e, ê"
 */
export function extractTargetLetters(rawName?: string): string {
  if (!rawName) return 'o, ô, ơ';
  let name = rawName
    .replace(/\([A-Z]{1,4}\s*[\d\.]+\)/gi, '')
    .replace(/\[[A-Z]{1,4}\s*[\d\.]+\]/gi, '')
    .replace(/["\n\r]/g, ' ')
    .trim();

  // Danh sách các tiền tố sư phạm mầm non từ dài nhất đến ngắn nhất
  const prefixPatterns = [
    /^(?:bài\s*(?:dạy|học)?\s*:?\s*)/i,
    /^(?:tiết\s*(?:dạy|học)?\s*:?\s*)/i,
    /^(?:hoạt\s*động\s*(?:học\s*)?(?:làm\s*quen\s*(?:với\s*)?chữ\s*cái)?\s*:?\s*)/i,
    /^(?:làm\s*quen\s*(?:với\s*)?(?:nhóm\s*)?chữ\s*cái\s*:?\s*)/i,
    /^(?:làm\s*quen\s*(?:với\s*)?(?:nhóm\s*)?chữ\s*:?\s*)/i,
    /^(?:làm\s*quen\s*:?\s*)/i,
    /^(?:tập\s*tô\s*(?:nhóm\s*)?chữ\s*cái\s*:?\s*)/i,
    /^(?:tập\s*tô\s*(?:nét\s*)?chữ\s*:?\s*)/i,
    /^(?:tập\s*tô\s*:?\s*)/i,
    /^(?:tập\s*đồ\s*(?:nhóm\s*)?chữ\s*cái\s*:?\s*)/i,
    /^(?:tập\s*đồ\s*(?:nét\s*)?chữ\s*:?\s*)/i,
    /^(?:tập\s*đồ\s*:?\s*)/i,
    /^(?:tô\s*chữ\s*cái\s*:?\s*)/i,
    /^(?:tô\s*chữ\s*:?\s*)/i,
    /^(?:đồ\s*chữ\s*cái\s*:?\s*)/i,
    /^(?:đồ\s*chữ\s*:?\s*)/i,
    /^(?:trò\s*chơi\s*(?:với\s*)?(?:nhóm\s*)?chữ\s*cái\s*:?\s*)/i,
    /^(?:trò\s*chơi\s*(?:với\s*)?chữ\s*:?\s*)/i,
    /^(?:ôn\s*(?:tập|luyện)?\s*(?:nhóm\s*)?chữ\s*cái\s*:?\s*)/i,
    /^(?:ôn\s*(?:tập|luyện)?\s*chữ\s*:?\s*)/i,
    /^(?:nhận\s*biết\s*(?:và\s*phát\s*âm\s*)?(?:nhóm\s*)?chữ\s*cái\s*:?\s*)/i,
    /^(?:nhận\s*biết\s*(?:và\s*phát\s*âm\s*)?chữ\s*:?\s*)/i,
    /^(?:nhóm\s*chữ\s*cái\s*:?\s*)/i,
    /^(?:nhóm\s*chữ\s*:?\s*)/i,
    /^(?:chữ\s*cái\s*:?\s*)/i,
    /^(?:chữ\s*:?\s*)/i
  ];

  for (const p of prefixPatterns) {
    name = name.replace(p, '').trim();
  }

  // Loại bỏ dấu câu và chuẩn hóa dấu phân cách
  name = name.replace(/[\.\:\;\(\)]/g, '').trim();
  name = name.replace(/\s*[\-–]\s*/g, ', ');
  name = name.replace(/\s+và\s+/gi, ', ');
  name = name.replace(/,\s*/g, ', ').trim();

  if (name.length > 0 && name.length <= 30) {
    return name;
  }
  return 'o, ô, ơ';
}

/**
 * Trích xuất danh sách các chữ cái mục tiêu dạng mảng string
 * Ví dụ: "Làm quen chữ cái o, ô, ơ" -> ["o", "ô", "ơ"]
 */
export function parseTargetLetterList(rawName?: string): string[] {
  const lettersStr = extractTargetLetters(rawName);
  return lettersStr
    .split(',')
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Phân loại chính xác bản chất bài học chữ cái:
 * - 'tap-to': Tiết Tập tô chữ cái / Tập đồ nét chữ (rèn tư thế ngồi chuẩn, cầm bút 3 ngón, tô trùng khít nét chấm mờ).
 * - 'tro-choi': Tiết Trò chơi chữ cái / Ôn tập chữ cái (ôn luyện củng cố qua hệ thống trò chơi).
 * - 'lam-quen': Tiết Làm quen chữ cái mới (nhận biết phát âm, phân tích cấu tạo nét, giới thiệu các kiểu chữ, so sánh nét).
 */
export function detectLetterLessonType(
  lessonName?: string,
  activityType?: string,
  activityTypeLabel?: string
): 'tap-to' | 'tro-choi' | 'lam-quen' {
  const norm = (lessonName || '').toLowerCase();
  const act = (activityType || '').toLowerCase();
  const label = (activityTypeLabel || '').toLowerCase();

  if (
    /tập tô|tô nét|đồ nét|tô chữ|tập đồ|tập viết|vở tập tô|đồ chữ/i.test(norm) ||
    /tập tô|đồ nét|tô chữ|tập đồ/i.test(act) ||
    /tập tô|đồ nét|tô chữ|tập đồ/i.test(label)
  ) {
    return 'tap-to';
  }

  if (
    /trò chơi chữ|trò chơi với chữ|ôn tập chữ|ôn chữ|luyện tập chữ|giao lưu chữ/i.test(norm) ||
    /trò chơi chữ/i.test(act)
  ) {
    return 'tro-choi';
  }

  return 'lam-quen';
}

/**
 * Builds base metadata for any synthesized lesson plan
 */
function createBaseLessonPlan(data: any, lessonName: string, integration: string): any {
  const domain = data.domain || detectActivityDomain(data);
  return {
    id: data.id || ('lesson-' + Date.now()),
    createdAt: data.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    schoolName: data.schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN',
    locationName: data.locationName || 'XÃ DÀO SAN',
    ageGroup: data.ageGroup,
    ageGroupLabel: data.ageGroupLabel || 'Mẫu giáo',
    ghepType: data.ghepType,
    activityType: data.activityType,
    activityTypeLabel: data.activityTypeLabel,
    domain,
    planFormat: data.planFormat || 'khong-du-an',
    mainTheme: data.mainTheme || 'Chủ đề năm học',
    subTheme: data.subTheme || 'Chủ đề nhánh',
    lessonName: cleanText(data.lessonName || lessonName),
    duration: data.duration || (data.ageGroup?.includes('thang') ? '15 - 20 phút' : '25 - 30 phút'),
    teacherName: data.teacherName || 'Giáo viên phụ trách',
    teachingDate: data.teachingDate || new Date().toISOString().split('T')[0],
    integration
  };
}

// =========================================================================
// HELPER: RESOLVE SPECIFIC LESSON TYPE & PEDAGOGY
// =========================================================================
export function resolveSpecificLessonType(domain: ActivityDomain, data: any): string {
  const name = (data.lessonName || '').toLowerCase();
  const actType = (data.activityType || '').toLowerCase();
  const actLabel = (data.activityTypeLabel || '').toLowerCase();
  const isNhaTre = data.ageGroup === '18-24-thang' || data.ageGroup === '24-36-thang';
  const isSteam = data.planFormat === 'theo-du-an';

  if (isSteam) {
    return 'Dự án STEAM (Quy trình Thiết kế Kỹ thuật EDP 5 bước hoặc mô hình 5E)';
  }

  if (isNhaTre) {
    if (domain === 'object-activity' || /xếp chồng|lồng hộp|xâu|đóng cọc/i.test(name)) {
      return 'Hoạt động với đồ vật (rèn vận động tinh của đôi bàn tay, ngón tay)';
    }
    if (domain === 'language-toddler' || /tập nói|nói|con |bạn |quả |hoa /i.test(name)) {
      return 'Nhận biết tập nói (rèn phát âm, từ ngữ ngắn, trực quan sinh động)';
    }
    if (domain === 'math' || /to|nhỏ|màu đỏ|màu vàng|màu xanh/i.test(name)) {
      return 'Nhận biết phân biệt (to - nhỏ, màu sắc cơ bản)';
    }
    if (domain === 'music') {
      return 'Giáo dục âm nhạc (nghe hát, tập vỗ tay và vận động theo nhạc vui tươi)';
    }
    if (domain === 'art') {
      return 'Tiếp xúc nghệ thuật tạo hình trải nghiệm';
    }
    return 'Hoạt động nhận thức & thao tác với đồ vật';
  }

  switch (domain) {
    case 'new-game':
      return 'Dạy trò chơi mới (giới thiệu tên trò chơi, cách chơi, luật chơi chuẩn xác, cô chơi mẫu, trẻ thực hành, nhận xét và hồi tĩnh)';

    case 'art':
      if (/ý thích|tự chọn|sáng tạo tự do/i.test(name)) {
        return 'Tạo hình theo ý thích (trẻ tự chọn ý tưởng, nội dung, màu sắc, vật liệu)';
      }
      if (/mẫu|hướng dẫn vẽ|tập vẽ|tập nặn|tập xé/i.test(name) && !/đề tài/i.test(name)) {
        return 'Tạo hình theo mẫu (cô làm mẫu chi tiết, thị phạm kỹ năng thao tác mới)';
      }
      return 'Tạo hình theo đề tài (cô gợi mở đề tài chung, trẻ chủ động phát triển ý tưởng sáng tạo)';

    case 'music': {
      const musicBranch = detectMusicBranch(name, data?.description);
      if (musicBranch === 'movement') {
        return 'Vận động theo nhạc là trọng tâm (múa minh họa / vỗ tay theo phách, nhịp, tiết tấu); Kết hợp nghe hát & trò chơi';
      }
      if (musicBranch === 'listening') {
        return 'Nghe hát là trọng tâm; Kết hợp hưởng ứng cảm thụ âm nhạc & trò chơi âm nhạc';
      }
      return 'Dạy hát là trọng tâm; Kết hợp nghe hát & trò chơi âm nhạc';
    }

    case 'literature':
      if (/thơ|bài thơ|đọc thơ/i.test(name)) {
        return 'Dạy trẻ đọc thơ diễn cảm (thơ mới)';
      }
      if (/kịch|đóng kịch/i.test(name)) {
        return 'Đóng kịch theo tác phẩm văn học';
      }
      return 'Dạy trẻ kể chuyện (nghe kể chuyện diễn cảm, đàm thoại trích dẫn, hiểu nội dung cốt truyện)';

    case 'letters': {
      const letterType = detectLetterLessonType(name, actType, actLabel);
      if (letterType === 'tap-to') {
        return 'Tập tô chữ cái (rèn tư thế ngồi chuẩn, cách cầm bút 3 ngón, tô nét trùng khít vào vở tập tô)';
      }
      if (letterType === 'tro-choi') {
        return 'Trò chơi chữ cái (ôn luyện củng cố, nhận diện chữ trong từ qua hệ thống trò chơi)';
      }
      return 'Làm quen chữ cái mới (nhận biết phát âm, phân tích cấu tạo nét, giới thiệu các kiểu chữ, so sánh nét)';
    }

    case 'math':
      if (/ôn|luyện tập|trò chơi/i.test(name)) {
        return 'Ôn tập củng cố biểu tượng toán học qua trò chơi và rèn luyện kỹ năng';
      }
      return 'Hình thành biểu tượng toán học mới (dạy mới về số lượng, đếm, so sánh, hình khối, định hướng không gian)';

    case 'physical-edu':
      return 'Dạy Vận động cơ bản mới (làm mẫu 2 lần, phân tích kỹ thuật chuẩn xác, luyện tập phân hóa) + Trò chơi vận động';

    case 'social-discovery':
      if (isNhaTre) {
        return 'Nhận biết tập nói về đối tượng xã hội (người thân, cô giáo, bác cấp dưỡng, bạn bè, đồ dùng gần gũi, phương tiện giao thông)';
      }
      if (/nghề|bác sĩ|công an|chú bộ đội|nông dân|thợ xây|giáo viên|đầu bếp/i.test(name)) {
        return 'Khám phá xã hội - Tìm hiểu về nghề nghiệp (trang phục, dụng cụ, công việc, sản phẩm và ý nghĩa xã hội)';
      }
      if (/gia đình|bố mẹ|ông bà|nhà của bé|trường|lớp|bạn bè/i.test(name)) {
        return 'Khám phá xã hội - Tìm hiểu về bản thân, gia đình và trường mầm non (mối quan hệ, sự gắn kết, tình cảm)';
      }
      if (/danh lam|thắng cảnh|quê hương|đất nước|bác hồ|hà nội|lễ hội|ngày tết|trung thu/i.test(name)) {
        return 'Khám phá xã hội - Tìm hiểu danh lam thắng cảnh, nét đẹp văn hóa truyền thống và lễ hội quê hương';
      }
      return 'Khám phá xã hội (trải nghiệm thực tế, đàm thoại tìm hiểu đặc điểm, ý nghĩa và giáo dục lòng biết ơn)';

    case 'discovery':
      if (/thí nghiệm|vật chìm|nước|không khí|đất|cát|nam châm/i.test(name)) {
        return 'Khám phá khoa học (thí nghiệm thực nghiệm, quan sát hiện tượng tự nhiên bằng đa giác quan)';
      }
      if (/bác nông dân|chú bộ đội|công an|nghề|gia đình|trường|lễ hội/i.test(name)) {
        return 'Khám phá xã hội (tìm hiểu nghề nghiệp, con người, nét đẹp văn hóa truyền thống)';
      }
      return 'Khám phá khoa học / Khám phá xã hội (trải nghiệm thực tế)';

    case 'social-emotional':
      return 'Kỹ năng sống và hành vi xã hội (tình huống ứng xử, thói quen tự phục vụ, gắn kết tình cảm)';

    case 'outdoor':
      return 'Hoạt động ngoài trời (Hoạt động có mục đích + TCVĐ + Chơi tự do)';

    case 'corners':
      return 'Hoạt động góc (Thỏa thuận trước khi chơi + Quá trình chơi + Nhận xét sau chơi)';

    case 'afternoon':
      return 'Hoạt động chiều (Vận động nhẹ + Hoạt động trọng tâm ôn luyện + Bình cờ nêu gương)';

    default:
      return 'Hoạt động giáo dục mầm non phát triển toàn diện';
  }
}

// =========================================================================
// CREATIVE OPENING SYSTEM (7 DIVERSE STYLES & DYNAMIC ROTATION)
// Re-exported from openingPedagogy for modularity and maintainability
// =========================================================================
export {
  OPENING_STYLES,
  resolveOpeningStyle,
  generateCreativeOpening,
  type OpeningStyleId,
  type OpeningStyleInfo,
  type CreativeOpeningResult
} from './openingPedagogy';
import { generateCreativeOpening, resolveOpeningStyle, OPENING_STYLES } from './openingPedagogy';

export {
  TEACHING_FORMS,
  resolveTeachingForm,
  adaptTeachingFormForDomain,
  type TeachingFormId,
  type TeachingFormInfo
} from './teachingPedagogy';
import { resolveTeachingForm, adaptTeachingFormForDomain, TEACHING_FORMS, type TeachingFormInfo } from './teachingPedagogy';

// =========================================================================
// 1. TẠO HÌNH (ART)
// =========================================================================
export function synthesizeTaoHinhLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'Vẽ hoa mùa xuân');
  const isNhaTre = data.ageGroup === '18-24-thang' || data.ageGroup === '24-36-thang';
  const isGhep = data.ageGroup === 'lop-ghep';

  const steps = [
    {
      stepNumber: 1,
      stepTitle: '1. Khởi động và gây hứng thú',
      ...generateCreativeOpening(data, 'art')
    },
    {
      stepNumber: 2,
      stepTitle: '2. Quan sát và đàm thoại tác phẩm mẫu',
      teacherActivity: [
        `- Cô đưa ra 2 - 3 tác phẩm mẫu gợi ý về ${lessonName} với các góc nhìn và cách thể hiện phong phú (bố cục, màu sắc, chất liệu).`,
        `- Cô đặt hệ thống câu hỏi đàm thoại gợi mở thẩm mỹ:`,
        `  + "Các con nhìn xem bức tranh/sản phẩm ${lessonName} này có những đặc điểm gì nổi bật?"`,
        `  + "Được tạo nên bằng những nét vẽ/hình khối và màu sắc như thế nào?"`,
        `  + "Bố cục của bức tranh được sắp xếp ra sao (chi tiết chính ở đâu, chi tiết phụ xung quanh thế nào)?"`,
        `- Cho trẻ nhận xét về chất liệu, sự hài hòa của màu sắc và cảm nhận cái đẹp.`,
        ...(isGhep ? [
          `- Phân hóa quan sát theo lứa tuổi:`,
          `  + Trẻ 3 tuổi: Nhận biết màu sắc cơ bản và hình dáng tổng thể của ${lessonName}.`,
          `  + Trẻ 4 tuổi: Nhận xét được chi tiết chính và cách sắp xếp bố cục.`,
          `  + Trẻ 5 tuổi: Phát hiện sự phối hợp màu đậm - nhạt, các chi tiết sáng tạo phụ họa thêm cho sinh động.`
        ] : []),
        `- Cô chốt lại đặc điểm thẩm mỹ đặc trưng của ${lessonName}.`
      ],
      childrenActivity: [
        '- Trẻ chăm chú ngắm nhìn các tác phẩm mẫu của cô.',
        `- Trẻ hào hứng giơ tay phát biểu ý kiến: + "Thưa cô, ${lessonName} có màu sắc rất tươi sáng, hình dáng cân đối ạ!"`,
        '- Trẻ nhận xét về đường nét, cách sắp xếp và màu sắc trong tranh.',
        '- Trẻ ghi nhớ đặc điểm để vận dụng vào bài làm của mình.'
      ]
    },
    {
      stepNumber: 3,
      stepTitle: '3. Cô hướng dẫn thao tác kỹ năng và thăm dò ý tưởng của trẻ',
      teacherActivity: [
        `- Cô thị phạm kỹ năng tạo hình trọng tâm phù hợp với bài ${lessonName}:`,
        `  + Hướng dẫn tư thế ngồi ngay ngắn, lưng thẳng, đầu hơi cúi, cách cầm bút/dụng cụ bằng 3 đầu ngón tay của bàn tay phải, tay trái giữ mép giấy nhẹ nhàng.`,
        `  + Cô làm mẫu và phân tích kỹ thuật: cách tạo hình dáng chính, cách phối hợp màu sắc hài hòa, kỹ thuật di màu mịn đều hoặc thao tác lăn dài/xoay tròn/ấn dẹt (nếu nặn), bôi hồ mặt trái (nếu xé dán).`,
        `- Cô thăm dò ý tưởng sáng tạo độc đáo của trẻ:`,
        `  + "Con dự định sẽ tạo hình ${lessonName} như thế nào?"`,
        `  + "Con sẽ chọn những màu sắc gì? Có thêm chi tiết phụ nào (ông mặt trời, hoa, cỏ, mây...) để bức tranh thêm sinh động không?"`,
        `- Cô khích lệ trẻ tự tin thực hiện theo ý tưởng riêng, không rập khuôn máy móc.`
      ],
      childrenActivity: [
        '- Trẻ chú ý quan sát cô hướng dẫn các thao tác kỹ năng và ghi nhớ kỹ thuật tạo hình.',
        `- 2 - 3 trẻ tự tin đứng dậy chia sẻ ý tưởng sáng tạo của bản thân: + "Thưa cô, con sẽ tạo hình ${lessonName} thật đẹp và vẽ thêm hoa lá xung quanh ạ!"`,
        '- Trẻ chuẩn bị tâm thế hào hứng bước vào phần thực hành.'
      ]
    },
    {
      stepNumber: 4,
      stepTitle: '4. Trẻ thực hành sáng tạo',
      teacherActivity: [
        `- Cô phát đồ dùng tạo hình cho từng trẻ: giấy vẽ, sáp màu, đất nặn, bảng con, khăn lau tay ẩm...`,
        `- Cô mở nhạc không lời nhẹ nhàng, êm dịu tạo không gian nghệ thuật khơi nguồn cảm xúc.`,
        `- Trẻ thực hành, cô đi từng bàn quan sát, bao quát lớp học:`,
        `  + Động viên, khuyến khích những trẻ còn nhút nhát hoặc kỹ năng còn lúng túng.`,
        `  + Gợi mở cho trẻ khá giỏi sáng tạo thêm các chi tiết mới lạ, phối màu độc đáo.`,
        `  + Nhắc nhở trẻ giữ gìn vệ sinh, không bôi bẩn ra bàn và giữ tư thế ngồi chuẩn.`,
        ...(isGhep ? [
          `- Hỗ trợ phân hóa theo độ tuổi:`,
          `  + Nhóm 3 tuổi: Cô hướng dẫn cầm bút, di màu hoặc nặn khối cơ bản.`,
          `  + Nhóm 4 tuổi: Cô nhắc nhở bố cục ở giữa trang giấy và phối 3 - 4 màu sắc.`,
          `  + Nhóm 5 tuổi: Cô khuyến khích hoàn thiện tác phẩm có chiều sâu và nhiều chi tiết phụ sinh động.`
        ] : [])
      ],
      childrenActivity: [
        '- Trẻ về chỗ ngồi, nhanh nhẹn đón nhận đồ dùng tạo hình.',
        '- Trẻ chăm chú, say sưa thực hành tạo hình sản phẩm của riêng mình trên nền nhạc nhẹ.',
        '- Trẻ thể hiện sự khéo léo, tự tin lựa chọn màu sắc và nguyên vật liệu.',
        '- Trẻ biết lau tay vào khăn ẩm khi hoàn thành sản phẩm.'
      ]
    },
    {
      stepNumber: 5,
      stepTitle: '5. Trưng bày và nhận xét sản phẩm',
      teacherActivity: [
        `- Cho trẻ mang sản phẩm lên giá trưng bày nghệ thuật của lớp.`,
        `- Cô cho cả lớp đứng ngắm nhìn chung toàn bộ các tác phẩm vừa hoàn thành.`,
        `- Cô mời 2 - 3 trẻ lên tự giới thiệu về sản phẩm của mình: + "Con đã tạo hình ${lessonName} như thế nào? Con thích nhất điều gì ở bài của mình?"`,
        `- Cô cho trẻ nhận xét sản phẩm của bạn: + "Con thích sản phẩm của bạn nào nhất? Vì sao con thích?"`,
        `- Cô nhận xét chung: tuyên dương những sản phẩm có bố cục cân đối, màu sắc hài hòa, sáng tạo độc đáo; động viên, khích lệ những trẻ còn chưa hoàn thiện để giờ sau cố gắng hơn.`,
        `- Cho trẻ cùng cô thu dọn đồ dùng gọn gàng vào góc tạo hình.`
      ],
      childrenActivity: [
        '- Trẻ hào hứng mang sản phẩm lên giá trưng bày.',
        `- Trẻ tự tin lên giới thiệu sản phẩm của bản thân trước cô và các bạn.`,
        `- Trẻ nhận xét sản phẩm của bạn bằng lời nói trong sáng, lịch sự.`,
        '- Trẻ vui vẻ lắng nghe cô tuyên dương và cùng cô thu dọn đồ dùng học tập ngăn nắp.'
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Âm nhạc (Nhạc không lời êm dịu kích thích cảm xúc nghệ thuật); Phát triển ngôn ngữ (Đàm thoại, chia sẻ cảm nhận về tác phẩm thẩm mỹ); Giáo dục kỹ năng sống (Ý thức giữ gìn vệ sinh, trân trọng sản phẩm lao động)`),
    objectives: {
      title: 'I. Mục tiêu',
      knowledge: [
        `- Trẻ biết tên bài học: Tạo hình ${lessonName}.`,
        `- Trẻ nhận biết đặc điểm hình dáng, màu sắc, đường nét và bố cục của ${lessonName}.`,
        `- Trẻ biết phối hợp các kỹ năng tạo hình (vẽ, tô màu, nặn, xé dán...) để tạo ra sản phẩm hoàn chỉnh.`
      ],
      skills: [
        `- Rèn luyện kỹ năng tạo hình đặc trưng: cầm bút bằng 3 ngón tay, tư thế ngồi đúng, di màu đều tay không lem ra ngoài / xoay tròn, lăn dài, ấn dẹt / xé dải, bôi hồ khéo léo.`,
        `- Phát triển sự khéo léo của đôi bàn tay, ngón tay, phát triển thị giác và óc sáng tạo thẩm mỹ.`,
        `- Rèn kỹ năng tự tin chia sẻ cảm nghĩ và nhận xét sản phẩm của mình, của bạn.`
      ],
      qualities: [
        `- Yêu thương: Biết yêu cái đẹp, trân trọng sản phẩm do chính mình và các bạn tạo ra.`,
        `- Tự tin: Mạnh dạn giới thiệu ý tưởng sáng tạo và tác phẩm của mình trước tập thể.`,
        `- Trách nhiệm: Giữ gìn vệ sinh chung, không làm bẩn bàn ghế, biết dọn dẹp đồ dùng sau giờ học.`,
        `- Trung thực: Biết khen ngợi sản phẩm đẹp của bạn một cách chân thành.`
      ],
      competencies: [
        `- Năng lực giao tiếp: Tự tin sử dụng ngôn từ mạch lạc để chia sẻ ý tưởng tạo hình, lắng nghe và nhận xét sản phẩm của mình, của bạn.`,
        `- Năng lực hợp tác: Biết chia sẻ đồ dùng, màu vẽ, nguyên vật liệu tạo hình và cùng bạn giữ gìn góc nghệ thuật chung.`,
        `- Năng lực tự lực: Tự giác chuẩn bị và cất đồ dùng, tập trung, kiên trì hoàn thành sản phẩm ${lessonName} từ đầu đến cuối.`,
        `- Năng lực giải quyết vấn đề và sáng tạo: Cảm nhận vẻ đẹp thẩm mỹ, linh hoạt lựa chọn màu sắc, đường nét và sáng tạo thêm các chi tiết mới lạ.`,
        `- Năng lực thích ứng: Điều chỉnh tư thế ngồi ngay ngắn, sử dụng khéo léo đôi bàn tay và tuân thủ nền nếp trong giờ hoạt động tạo hình.`
      ],
      yccdCodes: ['TM1.1', 'TM2.2', 'NN3.1']
    },
    preparation: {
      teacherItems: [
        `- 2 - 3 tác phẩm mẫu gợi ý về ${lessonName} đẹp mắt, bố cục rõ nét.`,
        `- Giá trưng bày sản phẩm nghệ thuật của trẻ, que chỉ.`,
        `- Nhạc không lời êm dịu, bài hát chủ đề vui tươi.`,
        `- Bàn ghế kê khoa học, đủ ánh sáng.`
      ],
      childrenItems: [
        `- Giấy vẽ A4/A3, hộp sáp màu, đất nặn, bảng con, khăn ẩm lau tay, đĩa đựng hồ dán.`
      ],
      parentCoordination: [
        `- Phối hợp phụ huynh sưu tầm các nguyên vật liệu thiên nhiên, vỏ hộp tái chế phục vụ hoạt động tạo hình.`,
        `- Khuyến khích phụ huynh cùng con rèn luyện đôi tay khéo léo tại nhà qua việc vẽ tranh, gấp giấy.`
      ]
    },
    procedure: {
      title: 'III. Tiến hành hoạt động',
      steps
    },
    evaluationNotes: [
      `- Trẻ đạt tốt: Đa số trẻ nắm vững kỹ năng tạo hình, bố cục tranh hài hòa, màu sắc tươi sáng và hoàn thành sản phẩm đẹp mắt.`,
      `- Trẻ cần hỗ trợ thêm: Một số trẻ còn lúng túng trong cách cầm bút hoặc phối màu, giáo viên tiếp tục rèn thêm trong giờ hoạt động góc và hoạt động chiều.`,
      `- Điều chỉnh phương pháp: Chuẩn bị thêm các nguyên vật liệu mở phong phú hơn để kích thích sự sáng tạo tối đa của trẻ.`
    ]
  };
}

// =========================================================================
// 2. LÀM QUEN VỚI TOÁN (MATH) - ĐA PHÂN MÔN SƯ PHẠM MẦM NON
// =========================================================================

/**
 * 2.1. TOÁN HÌNH HỌC VÀ HÌNH KHỐI (GEOMETRY & SHAPES)
 * Dạy đúng phương pháp hình học: sờ đường bao, đếm cạnh/góc, lăn thử hình,
 * so sánh điểm giống/khác, liên hệ đồ vật xung quanh, ghép tranh hình học.
 * TUYỆT ĐỐI KHÔNG DẠY ĐẾM SỐ LƯỢNG HAY XẾP 1-1!
 */
export function synthesizeToanHinhHocLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'Nhận biết, phân biệt hình tròn, hình tam giác');
  const isNhaTre = data.ageGroup === '18-24-thang' || data.ageGroup === '24-36-thang';
  const isGhep = data.ageGroup === 'lop-ghep';
  const { hasCircle, hasTriangle, hasSquare, hasRectangle, hasSphere, hasCylinder, hasCube, hasCuboid, shapeNames } = extractShapesFromTopic(lessonName);

  const mainShapesText = shapeNames.join(', ');

  // Đối với Nhà trẻ (18 - 24 và 24 - 36 tháng): Nhận biết hình dạng đơn giản
  if (isNhaTre) {
    const stepsNhaTre = [
      {
        stepNumber: 1,
        stepTitle: '1. Khởi động và tạo hứng thú',
        ...generateCreativeOpening(data, 'math')
      },
      {
        stepNumber: 2,
        stepTitle: '2. Nhận biết và gọi tên hình dạng trực quan',
        teacherActivity: [
          `- Cô đưa hộp quà bí mật, rút ra từng hình học trực quan sắc màu (hình tròn màu đỏ, hình vuông/tam giác màu vàng) đặt lên bàn.`,
          `- Cô giơ hình tròn lên trước mặt trẻ, phát âm to, rõ ràng, chậm rãi 3 lần: + "Hình tròn! Đây là hình tròn!"`,
          `- Cô hướng dẫn trẻ cầm hình tròn, sờ quanh đường viền tròn trịa và lăn thử trên bàn: + "Hình tròn lăn được đấy các con ạ!"`,
          `- Cô đến gần từng trẻ, cầm tay trẻ sờ hình và âu yếm khuyến khích trẻ phát âm: + "Bé giỏi nhắc lại cùng cô nào: 'Hình tròn', 'Lăn được'!"`,
          `- Tiếp theo, cô giơ hình thứ hai (${hasTriangle ? 'hình tam giác' : 'hình vuông'}) lên, phát âm mẫu: + "${hasTriangle ? 'Hình tam giác' : 'Hình vuông'}!"`,
          `- Cho trẻ sờ góc nhọn/cạnh thẳng của hình và lăn thử: + "Hình không lăn được vì có góc cạnh!"`
        ],
        childrenActivity: [
          `- Trẻ tròn xoe mắt chăm chú nhìn các hình học nhiều màu sắc trên tay cô.`,
          `- Cả lớp cùng bập bẹ gọi tên hình theo cô: + "Hình tròn ạ!"`,
          `- Từng trẻ cầm hình tròn lăn qua lăn lại trên bàn và cười thích thú: + "Lăn được ạ!"`,
          `- Trẻ bập bẹ phát âm tên hình thứ hai và cảm nhận góc cạnh của hình.`
        ]
      },
      {
        stepNumber: 3,
        stepTitle: '3. Bé chọn hình theo yêu cầu của cô',
        teacherActivity: [
          `- Cô phát cho mỗi trẻ một rổ nhỏ có các hình học bài học (${mainShapesText}).`,
          `- Cô yêu cầu trẻ chọn theo hiệu lệnh:`,
          `  + Lần 1: Cô gọi tên hình, trẻ chọn giơ lên: + "Bé hãy tìm hình tròn giơ lên cho cô xem nào!"`,
          `  + Lần 2: Cô đổi hiệu lệnh: + "Bé tìm cho cô hình lăn được nào! / Bé tìm hình có góc nhọn nào!"`,
          `- Cô quan sát, tiến đến từng bàn cầm tay giúp những trẻ còn lúng túng chọn đúng hình và khen ngợi kịp thời.`
        ],
        childrenActivity: [
          `- Trẻ đón nhận rổ đồ chơi bằng hai tay ngoan ngoãn.`,
          `- Trẻ nhanh mắt tìm đúng hình tròn trong rổ giơ cao lên trước mặt.`,
          `- Trẻ đồng thanh nói to: + "Hình tròn ạ!", + "Lăn được ạ!"`,
          `- Trẻ tự tin chọn hình theo hiệu lệnh của cô và giơ lên khoe với cô.`
        ]
      },
      {
        stepNumber: 4,
        stepTitle: '4. Trò chơi củng cố: "Về đúng nhà hình"',
        teacherActivity: [
          `- Cô giới thiệu 2 ngôi nhà dán hình biểu tượng: Ngôi nhà hình tròn và Ngôi nhà ${hasTriangle ? 'hình tam giác' : 'hình vuông'}.`,
          `- Cô hướng dẫn cách chơi nhẹ nhàng: + "Mỗi bé cầm một hình trên tay đi dạo chơi theo nhạc. Khi cô nói 'Tìm nhà!', bạn nào cầm hình tròn thì chạy về nhà hình tròn nhé!"`,
          `- Tổ chức cho trẻ chơi 2 - 3 lượt vui nhộn, cô cùng trẻ kiểm tra và ôm từng bé vào lòng khen ngợi.`
        ],
        childrenActivity: [
          `- Trẻ hào hứng cầm hình trên tay, lẫm chẫm bước đi dạo chơi theo nhịp nhạc vui tươi.`,
          `- Khi nghe hiệu lệnh, trẻ nhanh nhẹn chạy về đúng ngôi nhà có hình giống hình trẻ đang cầm.`,
          `- Trẻ vỗ tay reo vui cùng cô và các bạn.`
        ]
      },
      {
        stepNumber: 5,
        stepTitle: '5. Khen ngợi, củng cố và kết thúc',
        teacherActivity: [
          `- Cô tập trung trẻ, âu yếm khen ngợi: + "Hôm nay các bé của cô bạn nào cũng rất giỏi, nhận biết hình tròn, hình ${hasTriangle ? 'tam giác' : 'vuông'} rất ngoan!"`,
          `- Hướng dẫn trẻ cùng cô cất các hình học vào rổ gọn gàng.`,
          `- Cho trẻ nối đuôi nhau làm đoàn tàu nhỏ nhẹ nhàng chuyển hoạt động.`
        ],
        childrenActivity: [
          `- Trẻ sà vào lòng cô đón nhận lời khen ngọt ngào.`,
          `- Trẻ tự giác cất hình vào rổ ngay ngắn.`,
          `- Trẻ làm đoàn tàu nhỏ đi rửa tay sạch sẽ.`
        ]
      }
    ];

    return {
      ...createBaseLessonPlan(data, lessonName, `Phát triển nhận thức (Hình học: ${mainShapesText}); Phát triển ngôn ngữ (Tập phát âm tên hình); Giáo dục kỹ năng ngăn nắp`),
      objectives: {
        title: 'I. Mục đích',
        knowledge: [
          `- Trẻ nhận biết tên bài học: ${lessonName}.`,
          `- Trẻ nhận biết và gọi đúng tên hình học cơ bản: ${mainShapesText}.`,
          `- Trẻ nhận biết đặc điểm trực quan nổi bật: hình tròn có đường bao cong tròn lăn được, hình có góc cạnh không lăn được.`
        ],
        skills: [
          `- Rèn kỹ năng quan sát, dùng tay sờ đường bao và lăn thử hình trên mặt bàn.`,
          `- Rèn kỹ năng chọn đúng hình theo hiệu lệnh của cô và phát âm từ ngữ ngắn 2 - 3 từ ("Hình tròn", "Hình vuông", "Lăn được").`,
          `- Rèn phản xạ nhanh nhẹn khi tham gia trò chơi "Về đúng nhà hình".`
        ],
        qualities: [
          `- Yêu thương: Hào hứng tham gia hoạt động cùng cô giáo và các bạn.`,
          `- Tự tin: Mạnh dạn giơ hình và tập phát âm tên hình to, rõ trước cô giáo.`,
          `- Kỷ luật: Biết nghe hiệu lệnh của cô và tự giác cất đồ chơi gọn gàng sau khi học.`
        ],
        competencies: [
          `- Năng lực giao tiếp: Hiểu chỉ dẫn đơn giản của cô và phát âm tên hình rõ ràng.`,
          `- Năng lực tự lực: Tự tay cầm chọn đúng hình trong rổ theo yêu cầu của cô.`,
          `- Năng lực thích ứng: Nhanh nhẹn chạy về đúng ngôi nhà hình học theo hiệu lệnh.`
        ],
        yccdCodes: ['NT1.1', 'NT2.1', 'NN1.1']
      },
      preparation: {
        teacherItems: [
          `- Bộ hình học mẫu kích thước lớn của cô: ${mainShapesText} có màu sắc tươi sáng.`,
          `- 2 ngôi nhà hình học cho trò chơi củng cố.`,
          `- Nhạc bài hát thiếu nhi vui nhộn về các hình.`
        ],
        childrenItems: [
          `- Mỗi trẻ một rổ đựng các hình học theo bài học (${mainShapesText}), chất liệu xốp/nhựa an toàn, nhẵn mép.`
        ],
        parentCoordination: [
          `- Phối hợp cha mẹ ở nhà chỉ cho trẻ xem các đồ dùng có dạng hình tròn, hình vuông quen thuộc.`
        ]
      },
      procedure: {
        title: 'III. Tiến hành hoạt động',
        steps: stepsNhaTre
      },
      evaluationNotes: [
        '- Trẻ đạt: Đa số trẻ nhận biết, gọi tên đúng và lăn thử hình hào hứng.',
        '- Trẻ cần hỗ trợ: Hướng dẫn thêm cho những trẻ còn rụt rè hoặc chưa chọn đúng hình.'
      ]
    };
  }

  // Đối với Mẫu giáo (3-4, 4-5, 5-6 tuổi và Lớp ghép)
  const isCircleTriangle = hasCircle && hasTriangle;
  const isSquareRectangle = hasSquare && hasRectangle;
  const isSphereCylinder = hasSphere && hasCylinder;

  const stepsMG = [
    {
      stepNumber: 1,
      stepTitle: '1. Bước 1: Gây hứng thú',
      teacherActivity: [
        `- Cô tạo bất ngờ xuất hiện "Chiếc túi kỳ diệu" (hoặc "Hộp quà bí mật") trên nền nhạc vui tươi: + "Ting ting! Hôm nay cô mang đến cho lớp mình một chiếc túi vô cùng kỳ diệu chứa đựng những điều bí mật!"`,
        `- Cô mời 1 - 2 trẻ lên thò tay vào trong túi, dùng các ngón tay sờ, cảm nhận và phán đoán xem bên trong có những đồ vật gì: + "Con sờ thấy đồ vật này như thế nào? Bề mặt phẳng hay cong? Có góc nhọn hay trơn nhẵn?"`,
        `- Cô cùng trẻ mở túi và khám phá các hình học sắc màu (${mainShapesText}).`,
        `- Cô dẫn dắt tự nhiên, lôi cuốn vào bài học: + "Để biết được những hình học này có tên gọi là gì, đặc điểm đường bao, cạnh, góc và khả năng lăn của chúng kỳ diệu như thế nào, hôm nay cô mời các con cùng bước vào bài học: '${lessonName}' nhé!"`
      ],
      childrenActivity: [
        `- Cả lớp hào hứng chú ý lên chiếc túi kỳ diệu của cô với ánh mắt tò mò, thích thú.`,
        `- Đại diện trẻ lên thò tay vào túi sờ nắn, nét mặt ngạc nhiên và phát biểu cảm nhận: + "Thưa cô, con sờ thấy có đồ vật trơn nhẵn lăn được, có đồ vật có cạnh và góc nhọn ạ!"`,
        `- Trẻ òa lên vui sướng khi cô lấy các hình học ra khỏi túi.`,
        `- Trẻ vỗ tay đồng thanh sẵn sàng bước vào bài học mới.`
      ]
    },
    {
      stepNumber: 2,
      stepTitle: '2. Bước 2: Khám phá – Trải nghiệm',
      teacherActivity: [
        `- Cô phát rổ đồ dùng học hình học cho từng trẻ (trong rổ có đầy đủ các hình: ${mainShapesText}).`,
        `* HOẠT ĐỘNG 1: KHÁM PHÁ VÀ NHẬN BIẾT ĐẶC ĐIỂM TỪNG HÌNH THEO ĐÚNG PHƯƠNG PHÁP HÌNH HỌC:`,
        ...(isCircleTriangle ? [
          `  + Khám phá HÌNH TRÒN:`,
          `    * Cho trẻ chọn hình tròn đặt ra trước mặt: "Các con đang cầm hình gì trên tay? Hình tròn này có màu gì?"`,
          `    * Hướng dẫn trẻ dùng ngón tay trỏ của bàn tay phải sờ men theo đường bao của hình tròn: "Các con sờ xem đường bao của hình tròn như thế nào?" -> Cô khẳng định: Đường bao cong tròn khép kín, nhẵn mịn, không có cạnh và không có góc.`,
          `    * Cho trẻ đặt hình tròn xuống bàn lăn thử sang trái, sang phải, lăn về phía trước: "Các con thấy hình tròn có lăn được không? Vì sao hình tròn lăn được?" (Vì hình tròn có đường bao cong tròn).`,
          `    * Cô chốt lại chuẩn xác: "Hình tròn có đường bao cong tròn khép kín và lăn được về mọi phía."`,
          `  + Khám phá HÌNH TAM GIÁC:`,
          `    * Cho trẻ chọn hình tam giác trong rổ đặt ra bàn: "Đây là hình gì? Hình tam giác có màu gì?"`,
          `    * Hướng dẫn trẻ dùng ngón tay sờ đường bao và đếm số cạnh: "Các con cùng đếm số cạnh của hình tam giác với cô nào: 1, 2, 3 cạnh - Tất cả có 3 cạnh thẳng."`,
          `    * Cho trẻ chỉ tay vào các góc nhọn và đếm: "1, 2, 3 góc - Tất cả có 3 góc."`,
          `    * Cho trẻ đặt hình tam giác xuống bàn lăn thử: "Hình tam giác có lăn được không? Vì sao không lăn được?" (Hình tam giác không lăn được vì có các cạnh thẳng và có các góc cản lại).`,
          `    * Cô chốt lại chuẩn xác: "Hình tam giác có 3 cạnh, 3 góc, đường bao thẳng và không lăn được."`
        ] : isSquareRectangle ? [
          `  + Khám phá HÌNH VUÔNG:`,
          `    * Cho trẻ lấy hình vuông đặt ra bàn, gọi tên hình và nhận biết màu sắc.`,
          `    * Hướng dẫn trẻ dùng ngón tay trỏ sờ và đếm số cạnh: "1, 2, 3, 4 cạnh - Tất cả có 4 cạnh."`,
          `    * Cho trẻ đếm số góc: "1, 2, 3, 4 góc - Tất cả có 4 góc."`,
          `    * Cho trẻ đo/chồng các cạnh của hình vuông: "4 cạnh của hình vuông như thế nào với nhau?" -> 4 cạnh dài bằng nhau.`,
          `    * Cho trẻ lăn thử hình vuông: "Hình vuông không lăn được vì có 4 cạnh và 4 góc."`,
          `  + Khám phá HÌNH CHỮ NHẬT:`,
          `    * Cho trẻ lấy hình chữ nhật, sờ và đếm 4 cạnh, 4 góc.`,
          `    * Hướng dẫn trẻ so sánh độ dài các cạnh: có 2 cạnh dài bằng nhau và 2 cạnh ngắn bằng nhau.`,
          `    * Lăn thử hình chữ nhật: Không lăn được vì có cạnh và góc.`
        ] : [
          `  + Cho trẻ lần lượt lấy từng hình trong rổ (${mainShapesText}) đặt ra bàn.`,
          `  + Hướng dẫn trẻ dùng ngón tay trỏ sờ đường bao của từng hình để nhận biết đường bao cong tròn hay đường bao thẳng.`,
          `  + Hướng dẫn trẻ chỉ tay đếm số cạnh và số góc của từng hình cụ thể.`,
          `  + Cho trẻ thực hành lăn thử từng hình trên mặt bàn để kiểm chứng hình nào lăn được và hình nào không lăn được, giải thích nguyên nhân.`
        ]),
        `* HOẠT ĐỘNG 2: SO SÁNH PHÂN BIỆT ĐIỂM GIỐNG NHAU VÀ KHÁC NHAU GIỮA CÁC HÌNH:`,
        ...(isCircleTriangle ? [
          `  + Điểm khác nhau:`,
          `    * Hình tròn: Có đường bao cong tròn khép kín, không có cạnh, không có góc, lăn được về mọi phía.`,
          `    * Hình tam giác: Có đường bao thẳng, có 3 cạnh, có 3 góc, không lăn được.`,
          `  + Điểm giống nhau: Đều là các hình học phẳng, đều có bề mặt phẳng nhẵn.`
        ] : isSquareRectangle ? [
          `  + Điểm khác nhau: Hình vuông có 4 cạnh dài bằng nhau. Hình chữ nhật có 2 cạnh dài bằng nhau và 2 cạnh ngắn bằng nhau.`,
          `  + Điểm giống nhau: Đều có 4 cạnh, 4 góc, đường bao thẳng và đều không lăn được.`
        ] : [
          `  + Cho trẻ so sánh điểm giống nhau (đều là hình học phẳng) và khác nhau về cấu tạo đường bao, số cạnh, số góc và khả năng lăn.`
        ]),
        ...(isGhep ? [
          `* PHÂN HÓA NHIỆM VỤ THEO LỨA TUỔI TRONG LỚP GHÉP:`,
          `  + Trẻ 3 tuổi: Nhận biết, gọi đúng tên hình, biết sờ đường bao và lăn hình dưới sự giúp đỡ của các anh chị lớn.`,
          `  + Trẻ 4 tuổi: Đếm được số cạnh, số góc, phân biệt được hình tròn lăn được và hình tam giác/vuông không lăn được.`,
          `  + Trẻ 5 tuổi: So sánh rành mạch điểm giống và khác nhau, giải thích nguyên nhân vì sao hình lăn được hay không lăn được và hướng dẫn em nhỏ thao tác.`
        ] : [])
      ],
      childrenActivity: [
        `- Trẻ hào hứng nhận rổ đồ dùng, đặt ngay ngắn trước mặt.`,
        `- Trẻ lấy hình tròn giơ cao và phát âm to, dứt khoát: + "Hình tròn ạ! Hình tròn màu đỏ ạ!"`,
        `- Trẻ dùng ngón tay trỏ sờ miết theo đường bao cong tròn của hình tròn và hào hứng trả lời: + "Đường viền cong tròn trơn nhẵn, không có góc cạnh ạ!"`,
        `- Trẻ đặt hình tròn xuống bàn lăn sang trái, sang phải và thích thú reo lên: + "Thưa cô, hình tròn lăn được về mọi phía ạ!"`,
        `- Trẻ lấy hình thứ hai (${hasTriangle ? 'hình tam giác' : 'hình vuông'}), sờ cạnh và đồng thanh đếm to: + "${hasTriangle ? '1, 2, 3 cạnh ạ! 1, 2, 3 góc ạ!' : '1, 2, 3, 4 cạnh ạ!'}"`,
        `- Trẻ đặt hình xuống bàn lăn thử và trả lời câu hỏi của cô: + "Thưa cô, hình bị vướng không lăn được vì có các cạnh và góc ạ!"`,
        `- Trẻ tự tin phân tích điểm giống và khác nhau rõ ràng: + "Hình tròn lăn được, hình tam giác không lăn được ạ!"`,
        ...(isGhep ? [
          `- Trẻ 5 tuổi ân cần cầm tay chỉ dẫn các em 3 - 4 tuổi sờ đường viền hình và lăn thử hình trên bàn.`
        ] : [])
      ]
    },
    {
      stepNumber: 3,
      stepTitle: '3. Bước 3: Chia sẻ – Thảo luận',
      teacherActivity: [
        `- Cô mời đại diện từng tổ / cá nhân trẻ đứng dậy giơ hình và tự tin chia sẻ lại đặc điểm của từng hình trước cả lớp.`,
        `- Cô thao tác trên bộ hình kích thước lớn gắn bảng, chuẩn hóa và chính xác hóa kiến thức hình học cho cả lớp.`,
        `- Cô mở rộng liên hệ thực tế gần gũi: + "Các con hãy dùng đôi mắt tinh nhanh nhìn xung quanh lớp mình xem đồ dùng, đồ chơi nào có dạng ${mainShapesText}?"`,
        `- Cô gợi ý trẻ tìm: mặt đồng hồ tròn, cái đĩa tròn, bánh xe ô tô, biển báo giao thông tam giác, lá cờ đuôi nheo, khung tranh ảnh...`,
        `- Cô giáo dục trẻ: Hình học xuất hiện ở khắp mọi nơi xung quanh chúng ta, giúp tạo nên những đồ dùng vô cùng hữu ích.`
      ],
      childrenActivity: [
        `- Đại diện trẻ các nhóm tự tin đứng dậy cầm hình giơ cao và trình bày rành mạch đặc điểm của từng hình.`,
        `- Cả lớp chăm chú quan sát cô chuẩn hóa trên bảng và đồng thanh nhắc lại đặc điểm cốt lõi.`,
        `- Nhiều cánh tay giơ lên hào hứng tìm đồ vật quanh lớp:`,
        `  + Trẻ chỉ tay: + "Thưa cô, mặt đồng hồ treo tường có dạng hình tròn ạ!"`,
        `  + Trẻ phát biểu: + "Chiếc đĩa đựng hoa quả có dạng hình tròn ạ!"`,
        `  + Trẻ tìm thấy: + "Biển báo giao thông ở góc xây dựng có dạng hình tam giác ạ!"`,
        `- Trẻ vui vẻ, khắc sâu kiến thức hình học vào đời sống thực tế.`
      ]
    },
    {
      stepNumber: 4,
      stepTitle: '4. Bước 4: Vận dụng – Mở rộng',
      teacherActivity: [
        `- Cô tổ chức hệ thống trò chơi củng cố hình học đa dạng, hấp dẫn:`,
        `  + TRÒ CHƠI 1: "THI XEM AI NHANH TAY" (Củng cố phản xạ nhận diện):`,
        `    * Lần 1 (Theo tên gọi): Cô gọi tên hình nào, trẻ nhanh tay tìm đúng hình đó trong rổ giơ lên và phát âm to tên hình.`,
        `    * Lần 2 (Theo đặc điểm): Cô nêu đặc điểm ("Hình có 3 cạnh 3 góc", "Hình có đường bao cong tròn lăn được"), trẻ suy nghĩ nhanh, chọn đúng hình giơ lên và gọi to tên hình.`,
        `  + TRÒ CHƠI 2: "VỀ ĐÚNG NHÀ HÌNH HỌC" (Vận động theo nhóm):`,
        `    * Cô bố trí các ngôi nhà có biểu tượng các hình (${mainShapesText}).`,
        `    * Mỗi trẻ cầm một hình học trên tay, vừa đi vừa hát bài "Bạn ơi có biết". Khi có hiệu lệnh "Tìm nhà! Tìm nhà!", trẻ phải chạy nhanh về đúng ngôi nhà có hình giống với hình mình đang cầm.`,
        `    * Cho trẻ đổi hình và chơi 2 - 3 lần sôi nổi, cô và cả lớp cùng kiểm tra kết quả.`,
        `  + TRÒ CHƠI 3: "BÉ KHÉO TAY GHÉP HÌNH SÁNG TẠO":`,
        `    * Cho trẻ sử dụng các hình học (${mainShapesText}) kết hợp với nhau để ghép thành những sản phẩm độc đáo: ngôi nhà, chiếc thuyền buồm, ô tô tải, cây kem ốc quế, chú hề ngộ nghĩnh.`
      ],
      childrenActivity: [
        `- Trẻ chăm chú lắng nghe cô hướng dẫn cách chơi và luật chơi.`,
        `- Trẻ tham gia trò chơi "Thi xem ai nhanh tay" với tinh thần hào hứng, phản xạ nhanh mắt tìm đúng hình giơ lên và đọc to tên hình.`,
        `- Trẻ hăng hái tham gia trò chơi "Về đúng nhà", chạy nhanh về đúng ngôi nhà hình học của mình trong tiếng cười giòn giã.`,
        `- Trẻ say sưa ghép các hình học thành bức tranh ngôi nhà, con thuyền, ô tô sáng tạo và tự hào khoe sản phẩm với cô và bạn.`
      ]
    },
    {
      stepNumber: 5,
      stepTitle: '5. Bước 5: Đánh giá – Điều chỉnh',
      teacherActivity: [
        `- Cô tập trung trẻ quây quần bên cô, nhận xét và đánh giá tiết học:`,
        `  + Khen ngợi tinh thần tập trung, khả năng quan sát, sờ đường bao và nhận biết, phân biệt chính xác ${mainShapesText} của cả lớp.`,
        `  + Động viên, khích lệ các bạn còn chậm hoặc chưa mạnh dạn.`,
        `- Dặn dò liên hệ gia đình: Về nhà các con hãy quan sát xem trong nhà mình có những đồ vật gì có dạng ${mainShapesText} để ngày mai kể cho cô và các bạn nghe nhé!`,
        `- Hướng dẫn trẻ cùng cô thu dọn đồ dùng học hình học xếp gọn gàng vào rổ và cất vào góc toán.`
      ],
      childrenActivity: [
        `- Trẻ chú ý lắng nghe cô nhận xét, tươi cười rạng rỡ khi được cô khen ngợi.`,
        `- Trẻ đồng thanh đáp lời cô: + "Vâng ạ! Về nhà chúng con sẽ tìm đồ vật hình học để kể cho bố mẹ nghe ạ!"`,
        `- Trẻ tự giác thu dọn đồ dùng học tập ngay ngắn, cất đúng nơi quy định trong lớp.`
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Phát triển nhận thức (Hình học: ${mainShapesText}); Phát triển ngôn ngữ (Thuật ngữ hình học: đường bao, cạnh, góc, lăn được); Tạo hình (Chắp ghép hình học sáng tạo)`),
    objectives: {
      title: 'I. Mục tiêu',
      knowledge: [
        `- Trẻ biết tên bài học: ${lessonName}.`,
        `- Trẻ nhận biết và gọi đúng tên các hình học/hình khối: ${mainShapesText}.`,
        `- Trẻ hiểu bản chất hình học: nhận biết rõ đặc điểm đường bao (cong tròn khép kín hay đường bao thẳng), số lượng cạnh, số lượng góc và khả năng lăn được hay không lăn được của từng hình.`,
        `- Trẻ phân biệt được điểm giống nhau và khác nhau giữa các hình trong bài học (${isCircleTriangle ? 'hình tròn lăn được vì đường bao cong; hình tam giác không lăn được vì có 3 cạnh, 3 góc' : isSquareRectangle ? 'hình vuông có 4 cạnh bằng nhau; hình chữ nhật có 2 cạnh dài bằng nhau và 2 cạnh ngắn bằng nhau' : 'theo đặc điểm cấu tạo và khả năng lăn'}).`,
        `- Trẻ nhận biết và chỉ ra được các đồ dùng, đồ chơi quen thuộc xung quanh lớp học và trong gia đình có dạng hình học tương ứng.`
      ],
      skills: [
        `- Rèn kỹ năng quan sát, tri giác bằng ngón tay trỏ sờ đường bao của hình, đếm số cạnh, số góc và lăn thử hình trên mặt phẳng.`,
        `- Rèn kỹ năng so sánh, phân biệt và phân loại hình học theo đặc điểm hình dạng, màu sắc hoặc kích thước.`,
        `- Rèn kỹ năng sử dụng ngôn ngữ toán học mạch lạc, phát âm chuẩn xác tên hình và diễn đạt trọn câu ("Hình tròn có đường bao cong tròn và lăn được", "Hình tam giác có 3 cạnh, 3 góc và không lăn được").`,
        `- Rèn kỹ năng chắp ghép các hình học tạo thành hình mới (ngôi nhà, chiếc thuyền buồm, ô tô...).`
      ],
      qualities: [
        `- Yêu thương: Hào hứng hợp tác, chia sẻ đồ dùng học tập cùng bạn trong nhóm.`,
        `- Tự tin: Mạnh dạn giơ tay phát biểu, tự tin giơ hình và mô tả đặc điểm hình học trước lớp.`,
        `- Trách nhiệm: Giữ gìn đồ dùng học tập cẩn thận, không làm gãy gập mép hình, xếp đồ chơi ngăn nắp.`,
        `- Trung thực: Thật thà nhận diện và chọn đúng hình theo hiệu lệnh của cô trong các trò chơi.`
      ],
      competencies: [
        `- Năng lực giao tiếp: Sử dụng ngôn ngữ hình học rõ ràng, mạch lạc để mô tả đặc điểm đường bao, cạnh, góc của hình.`,
        `- Năng lực hợp tác: Phối hợp nhịp nhàng cùng bạn trong trò chơi tiếp sức và hoạt động ghép tranh hình học nhóm.`,
        `- Năng lực tự lực: Tự giác thực hiện các thao tác lấy hình, sờ đường bao, lăn hình và chọn đúng hình trong rổ của mình.`,
        `- Năng lực giải quyết vấn đề và sáng tạo: Linh hoạt nhận biết các hình dạng trong không gian thực tế và sáng tạo ghép các hình học tạo nên sản phẩm đẹp mắt.`,
        `- Năng lực thích ứng: Nhanh nhẹn phản xạ trước các hiệu lệnh thay đổi trò chơi và tuân thủ nghiêm túc luật chơi hình học.`
      ],
      yccdCodes: ['NT1.2', 'NT2.2', 'NN1.2']
    },
    preparation: {
      teacherItems: [
        `- Bộ hình học kích thước lớn của cô để gắn bảng: ${mainShapesText} (màu sắc tươi sáng, có nam châm).`,
        `- Một số đồ vật thật quen thuộc có dạng hình học: cái đĩa tròn, đồng hồ tròn, bánh xe, lá cờ tam giác, biển báo tam giác, hộp quà vuông...`,
        `- Các ngôi nhà hình học phục vụ trò chơi "Về đúng nhà".`,
        `- Chiếc túi kỳ diệu / Hộp quà bí mật; Nhạc bài hát: "Bạn ơi có biết", "Vui học các hình".`
      ],
      childrenItems: [
        `- Mỗi trẻ một rổ đựng đầy đủ các hình học theo bài học (${mainShapesText}), chất liệu bìa cứng/nhựa an toàn, nhẵn mép.`,
        `- Giấy nền và que ghép hình cho hoạt động sáng tạo.`
      ],
      parentCoordination: [
        `- Tuyên truyền phụ huynh đố vui các con về hình dạng của các đồ vật quen thuộc trong gia đình (cái đĩa, mặt bàn, hộp bánh...).`
      ]
    },
    procedure: {
      title: isGhep ? 'III. TIẾN HÀNH' : 'III. TỔ CHỨC HOẠT ĐỘNG',
      steps: stepsMG
    },
    evaluationNotes: [
      `- Trẻ đạt tốt: Đa số trẻ nhận biết, gọi đúng tên và phân biệt chính xác đặc điểm của ${mainShapesText}; chơi trò chơi nhanh nhẹn, hào hứng.`,
      `- Trẻ cần hỗ trợ thêm: Một vài trẻ còn nhầm lẫn cạnh và góc hoặc chưa lăn thử hình dứt khoát, cô chú ý rèn thêm trong giờ hoạt động góc toán.`,
      `- Điều chỉnh: Tăng cường các câu hỏi liên hệ thực tế các đồ vật xung quanh lớp để trẻ khắc sâu biểu tượng.`
    ]
  };
}

/**
 * 2.2. TOÁN ĐỊNH HƯỚNG KHÔNG GIAN (SPATIAL ORIENTATION)
 * Dạy xác định vị trí đồ vật so với bản thân hoặc so với đối tượng khác
 */
export function synthesizeToanDinhHuongLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'Xác định phía trên - phía dưới, phía trước - phía sau của bản thân');
  const isGhep = data.ageGroup === 'lop-ghep';

  const steps = [
    {
      stepNumber: 1,
      stepTitle: '1. Bước 1: Gây hứng thú',
      teacherActivity: [
        `- Cô tập trung trẻ bằng trò chơi vận động sôi nổi: "Trời tối - Trời sáng" hoặc bài hát "Tay thơm tay ngoan".`,
        `- Cô tạo tình huống đố vui: Cho một chú gấu bông xuất hiện ở các vị trí khác nhau để trẻ quan sát.`,
        `- Dẫn dắt vào bài học định hướng không gian: "${lessonName}".`
      ],
      childrenActivity: [
        `- Cả lớp hào hứng vận động theo nhạc và chăm chú quan sát chú gấu bông.`,
        `- Trẻ hào hứng trả lời câu hỏi và sẵn sàng bước vào bài học mới.`
      ]
    },
    {
      stepNumber: 2,
      stepTitle: '2. Bước 2: Khám phá – Trải nghiệm',
      teacherActivity: [
        `- Hoạt động 1: Xác định vị trí các phía của bản thân trẻ:`,
        `  + Cho trẻ ngước mắt nhìn lên: "Phía trên đầu các con có gì?" (Bóng đèn, quạt trần, trần nhà). -> Cô chốt: Những gì ở trên đầu gọi là PHÍA TRÊN.`,
        `  + Cho trẻ nhìn xuống chân: "Dưới chân các con có gì?" (Đôi dép, sàn nhà, tấm thảm). -> Cô chốt: Những gì ở dưới chân gọi là PHÍA DƯỚI.`,
        `  + Cho trẻ nhìn thẳng về trước: "Phía trước mặt các con có ai, có gì?" (Cô giáo, bạn ngồi trước, bảng). -> Cô chốt: PHÍA TRƯỚC.`,
        `  + Cho trẻ quay đầu nhìn lại sau: "Phía sau lưng các con có gì?" (Bức tường, bạn ngồi sau). -> Cô chốt: PHÍA SAU.`,
        `- Hoạt động 2: Trẻ thực hành đặt đồ dùng theo yêu cầu:`,
        `  + Cho trẻ đặt đồ chơi ở phía trên, phía dưới, phía trước, phía sau theo hiệu lệnh dứt khoát của cô.`
      ],
      childrenActivity: [
        `- Trẻ ngước nhìn lên và đồng thanh trả lời: + "Quạt trần, bóng đèn ở phía trên ạ!"`,
        `- Trẻ nhìn xuống chân: + "Sàn nhà, đôi dép ở phía dưới ạ!"`,
        `- Trẻ tự tin chỉ tay xác định phía trước mặt và phía sau lưng.`,
        `- Trẻ nhanh tay đặt đồ chơi ở đúng các phía theo hiệu lệnh của cô.`
      ]
    },
    {
      stepNumber: 3,
      stepTitle: '3. Bước 3: Chia sẻ – Thảo luận',
      teacherActivity: [
        `- Cô mời từng trẻ đứng dậy xác định và nói to các phía của bản thân trước lớp.`,
        `- Cô chuẩn hóa kiến thức định hướng không gian chính xác, khen ngợi trẻ.`,
        `- Mở rộng: Cho trẻ tìm các đồ vật xung quanh lớp nằm ở phía trên, phía dưới, phía trước, phía sau.`
      ],
      childrenActivity: [
        `- Trẻ tự tin đứng lên nói rõ ràng các phía của bản thân.`,
        `- Cả lớp chú ý lắng nghe và nhận xét bạn.`
      ]
    },
    {
      stepNumber: 4,
      stepTitle: '4. Bước 4: Vận dụng – Mở rộng',
      teacherActivity: [
        `- Trò chơi 1: "Ai nhanh hơn" - Cô nói tên phía, trẻ làm động tác nhanh (Ví dụ: "Phía trên" -> Trẻ giơ 2 tay lên cao; "Phía dưới" -> Trẻ cúi chỉ chân).`,
        `- Trò chơi 2: "Trốn tìm cùng bạn gấu" - Trẻ nhắm mắt, bạn gấu trốn ở các phía, trẻ mở mắt và nói đúng gấu đang ở phía nào của mình.`
      ],
      childrenActivity: [
        `- Trẻ hào hứng làm động tác nhanh nhẹn theo hiệu lệnh.`,
        `- Tiếng cười nói rộn rã khắp lớp học khi tìm được chú gấu.`
      ]
    },
    {
      stepNumber: 5,
      stepTitle: '5. Bước 5: Đánh giá – Điều chỉnh',
      teacherActivity: [
        `- Cô nhận xét, tuyên dương tinh thần học tập và kỹ năng định hướng không gian của cả lớp.`,
        `- Hướng dẫn trẻ cất đồ dùng gọn gàng vào góc học tập.`
      ],
      childrenActivity: [
        `- Trẻ lắng nghe cô nhận xét và cất đồ dùng ngăn nắp.`
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Phát triển nhận thức (Định hướng không gian); Phát triển thể chất; Ngôn ngữ`),
    objectives: {
      title: 'I. Mục tiêu',
      knowledge: [
        `- Trẻ biết tên bài học: ${lessonName}.`,
        `- Trẻ xác định đúng các vị trí trong không gian theo đề tài (phía trên - dưới, trước - sau, phải - trái) so với bản thân trẻ.`,
        `- Trẻ nhận biết được các đồ vật xung quanh ở các vị trí tương ứng.`
      ],
      skills: [
        `- Rèn kỹ năng định hướng không gian chính xác, phản xạ nhanh trước hiệu lệnh.`,
        `- Rèn kỹ năng nói đủ câu, sử dụng đúng thuật ngữ toán học định hướng không gian.`
      ],
      qualities: [
        `- Tự tin, trách nhiệm và trung thực trong học tập và trò chơi.`
      ],
      competencies: [
        `- Năng lực giao tiếp, tự lực, hợp tác và thích ứng không gian.`
      ],
      yccdCodes: ['NT1.3', 'NN1.2']
    },
    preparation: {
      teacherItems: [`- Gấu bông, đồ chơi trực quan, tranh ảnh minh họa các phía.`],
      childrenItems: [`- Mỗi trẻ một rổ đồ chơi nhỏ để thực hành đặt theo phía.`],
      parentCoordination: [`- Phối hợp bố mẹ hỏi con về vị trí đồ vật trong nhà.`]
    },
    procedure: {
      title: isGhep ? 'III. TIẾN HÀNH' : 'III. TỔ CHỨC HOẠT ĐỘNG',
      steps
    },
    evaluationNotes: [
      `- Trẻ đạt tốt: Đa số trẻ xác định đúng các phía của bản thân và phản xạ nhanh.`
    ]
  };
}

/**
 * 2.3. TOÁN KÍCH THƯỚC VÀ ĐO LƯỜNG (MEASUREMENT)
 */
export function synthesizeToanKichThuocLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'So sánh to hơn - nhỏ hơn');
  const isGhep = data.ageGroup === 'lop-ghep';

  const steps = [
    {
      stepNumber: 1,
      stepTitle: '1. Bước 1: Gây hứng thú',
      teacherActivity: [
        `- Cô kể câu chuyện ngắn hoặc hát bài hát dẫn dắt xuất hiện 2 nhân vật (Gấu to và Gấu nhỏ, hoặc 2 chiếc ô tô to - nhỏ).`,
        `- Cô đặt vấn đề bài học: "${lessonName}".`
      ],
      childrenActivity: [
        `- Trẻ chăm chú lắng nghe cô và hào hứng quan sát 2 đối tượng.`
      ]
    },
    {
      stepNumber: 2,
      stepTitle: '2. Bước 2: Khám phá – Trải nghiệm',
      teacherActivity: [
        `- Cô phát rổ đồ dùng gồm 2 đối tượng có kích thước khác nhau rõ rệt cho từng trẻ.`,
        `- Hướng dẫn trẻ thao tác so sánh kích thước đúng kỹ thuật:`,
        `  + Đặt 2 đối tượng cạnh nhau trên cùng một mặt phẳng nằm ngang.`,
        `  + Chồng đối tượng thứ nhất lên đối tượng thứ hai: Quan sát phần thừa ra.`,
        `  + Đối tượng nào có phần thừa ra thì đối tượng đó TO HƠN / DÀI HƠN / CAO HƠN.`,
        `  + Đối tượng nào bị che khuất hoàn toàn thì đối tượng đó NHỎ HƠN / NGẮN HƠN / THẤP HƠN.`,
        `- Cô cho trẻ phát âm rõ ràng từ ngữ so sánh kích thước.`
      ],
      childrenActivity: [
        `- Trẻ lấy đồ dùng đặt cạnh nhau và chồng lên nhau quan sát.`,
        `- Trẻ chỉ vào phần thừa ra và phát biểu: + "Vật này to hơn ạ! Vật này nhỏ hơn ạ!"`
      ]
    },
    {
      stepNumber: 3,
      stepTitle: '3. Bước 3: Chia sẻ – Thảo luận',
      teacherActivity: [
        `- Cô mời trẻ đứng dậy giơ đồ vật to hơn/nhỏ hơn và giải thích vì sao.`,
        `- Cô chuẩn hóa kiến thức so sánh trên bảng.`,
        `- Cho trẻ tìm đồ vật to hơn - nhỏ hơn xung quanh lớp học.`
      ],
      childrenActivity: [
        `- Trẻ giơ đồ vật và tự tin giải thích phần thừa ra.`
      ]
    },
    {
      stepNumber: 4,
      stepTitle: '4. Bước 4: Vận dụng – Mở rộng',
      teacherActivity: [
        `- Trò chơi 1: "Thi xem ai chọn đúng" (Cô nói "To hơn", trẻ giơ vật to hơn).`,
        `- Trò chơi 2: "Tặng quà cho bạn" (Tặng đồ to cho gấu to, đồ nhỏ cho gấu nhỏ).`
      ],
      childrenActivity: [
        `- Trẻ hào hứng tham gia các trò chơi sôi nổi.`
      ]
    },
    {
      stepNumber: 5,
      stepTitle: '5. Bước 5: Đánh giá – Điều chỉnh',
      teacherActivity: [
        `- Cô nhận xét, tuyên dương tinh thần học tập của trẻ và cho thu dọn đồ dùng.`
      ],
      childrenActivity: [
        `- Trẻ lắng nghe và cất đồ dùng ngay ngắn.`
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Phát triển nhận thức (Kích thước); Ngôn ngữ`),
    objectives: {
      title: 'I. Mục tiêu',
      knowledge: [
        `- Trẻ biết tên bài học: ${lessonName}.`,
        `- Trẻ nhận biết và so sánh được kích thước giữa 2 đối tượng (to hơn - nhỏ hơn, dài hơn - ngắn hơn, cao hơn - thấp hơn).`,
        `- Trẻ hiểu bản chất so sánh qua thao tác đặt cạnh nhau và chồng lên nhau nhận biết phần thừa ra.`
      ],
      skills: [
        `- Rèn kỹ năng quan sát, thao tác đặt cạnh, chồng khít các đối tượng để so sánh.`,
        `- Rèn kỹ năng nói đúng thuật ngữ kích thước.`
      ],
      qualities: [`- Tự tin, trách nhiệm, trung thực.`],
      competencies: [`- Giao tiếp toán học, tự lực, hợp tác.`],
      yccdCodes: ['NT1.2', 'NN1.2']
    },
    preparation: {
      teacherItems: [`- Đồ dùng mẫu to - nhỏ của cô để thao tác gắn bảng.`],
      childrenItems: [`- Mỗi trẻ 1 rổ đựng 2 đối tượng có kích thước khác nhau.`],
      parentCoordination: [`- Phối hợp cha mẹ ở nhà cho trẻ so sánh đồ vật to - nhỏ trong gia đình.`]
    },
    procedure: {
      title: isGhep ? 'III. TIẾN HÀNH' : 'III. TỔ CHỨC HOẠT ĐỘNG',
      steps
    },
    evaluationNotes: [`- Đa số trẻ thực hiện đúng thao tác so sánh và phân biệt chính xác.`]
  };
}

/**
 * 2.4. TOÁN SẮP XẾP THEO QUY TẮC (PATTERNS)
 */
export function synthesizeToanQuyTacLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'Sắp xếp theo quy tắc 1 - 1');
  const isGhep = data.ageGroup === 'lop-ghep';

  const steps = [
    {
      stepNumber: 1,
      stepTitle: '1. Bước 1: Gây hứng thú',
      teacherActivity: [
        `- Cô cho trẻ xem dải hoa văn hoặc chuỗi hạt nhiều màu sắc được xâu rất đẹp mắt.`,
        `- Cô đặt vấn đề bài học: "${lessonName}".`
      ],
      childrenActivity: [
        `- Trẻ trầm trồ ngắm nhìn chuỗi hoa văn và hào hứng vào bài học.`
      ]
    },
    {
      stepNumber: 2,
      stepTitle: '2. Bước 2: Khám phá – Trải nghiệm',
      teacherActivity: [
        `- Cô cho trẻ phát hiện quy luật sắp xếp của chuỗi mẫu (Ví dụ: 1 hoa đỏ - 1 hoa vàng - 1 hoa đỏ - 1 hoa vàng...).`,
        `- Hướng dẫn trẻ thao tác tự xếp chuỗi theo quy tắc với đồ dùng trong rổ.`,
        `- Cô quan sát, uốn nắn trẻ xếp đúng quy luật lặp lại.`
      ],
      childrenActivity: [
        `- Trẻ phát hiện và đồng thanh nói quy luật sắp xếp.`,
        `- Trẻ tự tay xếp các đối tượng theo đúng quy tắc lặp lại từ trái qua phải.`
      ]
    },
    {
      stepNumber: 3,
      stepTitle: '3. Bước 3: Chia sẻ – Thảo luận',
      teacherActivity: [
        `- Cho trẻ giơ bài làm và đọc lại chuỗi quy tắc của mình.`,
        `- Cô chuẩn hóa kiến thức sắp xếp theo quy tắc trên bảng.`
      ],
      childrenActivity: [
        `- Trẻ tự tin đọc chuỗi quy tắc của mình trước lớp.`
      ]
    },
    {
      stepNumber: 4,
      stepTitle: '4. Bước 4: Vận dụng – Mở rộng',
      teacherActivity: [
        `- Trò chơi 1: "Ai xếp đúng" (Xếp tiếp theo mẫu còn thiếu).`,
        `- Trò chơi 2: "Trang trí dây hoa văn / Xâu vòng tặng mẹ".`
      ],
      childrenActivity: [
        `- Trẻ nhanh tay xếp tiếp chuỗi quy tắc và xâu vòng hào hứng.`
      ]
    },
    {
      stepNumber: 5,
      stepTitle: '5. Bước 5: Đánh giá – Điều chỉnh',
      teacherActivity: [
        `- Nhận xét, tuyên dương tinh thần sáng tạo của trẻ và cho thu dọn học liệu.`
      ],
      childrenActivity: [
        `- Trẻ lắng nghe và cất đồ dùng gọn gàng.`
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Phát triển nhận thức (Quy tắc sắp xếp); Nghệ thuật; Ngôn ngữ`),
    objectives: {
      title: 'I. Mục tiêu',
      knowledge: [
        `- Trẻ biết tên bài học: ${lessonName}.`,
        `- Trẻ nhận ra quy luật sắp xếp và biết sắp xếp các đối tượng theo quy tắc cho trước.`
      ],
      skills: [
        `- Rèn kỹ năng quan sát, tư duy logic phát hiện quy luật và xếp tiếp chuỗi theo quy tắc.`,
        `- Rèn sự khéo léo của đôi bàn tay.`
      ],
      qualities: [`- Kiên trì, tỉ mỉ, ngăn nắp.`],
      competencies: [`- Giải quyết vấn đề và sáng tạo, tự lực, giao tiếp.`],
      yccdCodes: ['NT1.2', 'NN1.2']
    },
    preparation: {
      teacherItems: [`- Chuỗi hoa văn mẫu, đồ dùng gắn bảng.`],
      childrenItems: [`- Mỗi trẻ 1 rổ đựng các đối tượng hoa lá hoặc hạt nhiều màu để xếp theo quy tắc.`],
      parentCoordination: [`- Phối hợp cha mẹ cho trẻ quan sát các họa tiết lặp lại trên quần áo, gạch lát sàn.`]
    },
    procedure: {
      title: isGhep ? 'III. TIẾN HÀNH' : 'III. TỔ CHỨC HOẠT ĐỘNG',
      steps
    },
    evaluationNotes: [`- Đa số trẻ nhận biết quy luật và xếp tiếp chính xác.`]
  };
}

/**
 * 2.5. TOÁN SỐ LƯỢNG VÀ ĐẾM (COUNTING & NUMBERS)
 * Dạy đếm, xếp tương ứng 1-1, so sánh nhiều hơn - ít hơn, tạo sự bằng nhau, nhận biết chữ số
 */
export function synthesizeToanSoLuongLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'Đếm đến 5, nhận biết chữ số 5');
  const isGhep = data.ageGroup === 'lop-ghep';

  const steps = [
    {
      stepNumber: 1,
      stepTitle: '1. Bước 1: Gây hứng thú',
      ...generateCreativeOpening(data, 'math')
    },
    {
      stepNumber: 2,
      stepTitle: '2. Bước 2: Khám phá – Trải nghiệm',
      teacherActivity: [
        `- Cô phát rổ đồ dùng học toán cho từng trẻ.`,
        `- Cô hướng dẫn trẻ thao tác cụ thể với đồ dùng theo chuẩn phương pháp toán học:`,
        `  + Cho trẻ xếp các đối tượng trong rổ ra trước mặt thành một hàng ngang, xếp tuần tự từ trái sang phải, cách đều nhau.`,
        `  + Xếp nhóm đối tượng thứ hai tương ứng 1 - 1 với nhóm thứ nhất (xếp dưới mỗi đối tượng thứ nhất là một đối tượng thứ hai).`,
        `- Cô yêu cầu trẻ đếm số lượng của từng nhóm đối tượng (đếm từ trái qua phải, nhấn mạnh vào số cuối cùng).`,
        `- Cô gợi mở so sánh: + "Các con nhìn xem số lượng của hai nhóm đối tượng này như thế nào với nhau? Nhóm nào nhiều hơn, nhiều hơn là mấy? Nhóm nào ít hơn, ít hơn là mấy?"`,
        `- "Muốn hai nhóm bằng nhau ta phải làm thế nào?" (Thêm vào hoặc bớt đi 1 đối tượng).`,
        ...(isGhep ? [
          `- Phân hóa nhiệm vụ theo độ tuổi:`,
          `  + Trẻ 3 tuổi: Đếm và xếp tương ứng 1-1 trong phạm vi nhỏ, nhận biết nhiều hơn - ít hơn.`,
          `  + Trẻ 4 tuổi: Đếm tuần tự, so sánh và tạo sự bằng nhau giữa 2 nhóm.`,
          `  + Trẻ 5 tuổi: Đếm thành thạo, gắn đúng thẻ số tương ứng, giải thích rõ nguyên nhân nhiều hơn - ít hơn.`
        ] : [])
      ],
      childrenActivity: [
        '- Trẻ nhận rổ đồ dùng, đặt ngay ngắn trước mặt.',
        '- Trẻ thực hiện thao tác xếp các đối tượng ra bàn thành hàng ngang từ trái sang phải đúng kỹ thuật.',
        '- Trẻ đếm to, rõ ràng từng đối tượng cùng cô.',
        `- Trẻ suy nghĩ và trả lời câu hỏi so sánh: + "Thưa cô, nhóm trên nhiều hơn nhóm dưới là 1 ạ! Con sẽ thêm vào 1 để hai nhóm bằng nhau ạ!"`
      ]
    },
    {
      stepNumber: 3,
      stepTitle: '3. Bước 3: Chia sẻ – Thảo luận',
      teacherActivity: [
        `- Cô tiến hành thao tác mẫu trên bảng của cô để cả lớp cùng quan sát và đối chiếu.`,
        `- Cô chính xác hóa kiến thức toán học:`,
        `  + Khẳng định lại số lượng của các nhóm đối tượng sau khi thêm/bớt.`,
        `  + Lời khẳng định của cô: + "Đúng rồi! Khi chúng ta thêm 1 đối tượng, hai nhóm đã có số lượng bằng nhau và đều bằng...!"`,
        `  + Cô cho trẻ làm quen chữ số tương ứng với bài học: ${lessonName}.`,
        `  + Cô phân tích cấu tạo chữ số, đọc mẫu rõ ràng.`,
        `- Cho cả lớp, từng tổ, nhóm và cá nhân đọc lại chữ số toán học.`,
        `- Cho trẻ tìm chữ số trong rổ và gắn cạnh nhóm đối tượng tương ứng.`
      ],
      childrenActivity: [
        '- Trẻ chú ý quan sát cô thao tác trên bảng và so sánh với bài làm của mình.',
        '- Cả lớp đồng thanh đọc to kết quả và tên chữ số.',
        '- Từng tổ, cá nhân đứng dậy phát âm rõ ràng, chuẩn xác.',
        '- Trẻ chọn đúng thẻ số trong rổ và đặt cạnh nhóm đồ dùng của mình.'
      ]
    },
    {
      stepNumber: 4,
      stepTitle: '4. Bước 4: Vận dụng – Mở rộng',
      teacherActivity: [
        `- Hoạt động 1: Luyện tập cá nhân - Cho trẻ bớt dần từng đối tượng vào rổ (vừa bớt vừa đếm lùi, cất thẻ số).`,
        `- Hoạt động 2: Trò chơi toán học sôi nổi:`,
        `  + Trò chơi: "Tìm đúng nhà toán học" (hoặc "Ai nhanh mắt hơn", "Tiếp sức đếm số").`,
        `  + Cô nêu rõ tên trò chơi, cách chơi chi tiết và luật chơi công bằng, an toàn.`,
        `  + Cách chơi: Trẻ lắng nghe hiệu lệnh của cô, kết bạn hoặc chạy nhanh về ngôi nhà có số lượng chấm tròn/chữ số tương ứng với bài học.`,
        `  + Luật chơi: Bạn nào tìm nhầm nhà sẽ phải nhảy lò cò hoặc đếm lại để tìm đúng.`,
        `- Cho trẻ chơi 2 - 3 lần sôi nổi, cô kiểm tra kết quả sau mỗi lượt chơi, tạo không khí hào hứng.`
      ],
      childrenActivity: [
        '- Trẻ cất đồ dùng vào rổ tuần tự theo hướng dẫn của cô.',
        '- Trẻ chăm chú lắng nghe cô phổ biến luật chơi và cách chơi.',
        '- Trẻ hào hứng tham gia trò chơi toán học, nhanh nhẹn đếm và tìm đúng nhà theo hiệu lệnh.',
        '- Trẻ vui vẻ chúc mừng các bạn thắng cuộc.'
      ]
    },
    {
      stepNumber: 5,
      stepTitle: '5. Bước 5: Đánh giá – Điều chỉnh',
      teacherActivity: [
        `- Cô tập trung trẻ, nhận xét đánh giá tiết học:`,
        `  + Khen ngợi tinh thần tập trung, kỹ năng đếm và thao tác đồ dùng nhanh nhẹn, chính xác của cả lớp.`,
        `  + Động viên các bạn còn hơi chậm giờ sau cố gắng hơn.`,
        `- Giáo dục trẻ ứng dụng toán học vào đời sống: biết đếm bát đũa khi dọn cơm giúp bố mẹ, sắp xếp đồ chơi ngăn nắp theo thứ tự.`,
        `- Cho trẻ cùng cô thu dọn đồ dùng học tập gọn gàng vào góc toán.`
      ],
      childrenActivity: [
        '- Trẻ chú ý lắng nghe cô nhận xét và tuyên dương.',
        `- Trẻ đồng thanh đáp: + "Vâng ạ! Về nhà chúng con sẽ đếm đồ dùng giúp bố mẹ ạ!"`,
        '- Trẻ tự giác xếp gọn rổ đồ dùng và cất đúng nơi quy định trong lớp.'
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Âm nhạc (Vận động theo bài hát đếm ngón tay/chữ số); Phát triển ngôn ngữ (Phát âm rõ chữ số, diễn đạt câu toán học mạch lạc); Giáo dục kỹ năng sống (Tính cẩn thận, ngăn nắp, tinh thần đồng đội)`),
    objectives: {
      title: 'I. Mục tiêu',
      knowledge: [
        `- Trẻ biết tên bài học: ${lessonName}.`,
        `- Trẻ hiểu bản chất toán học: nhận biết số lượng, tạo nhóm, so sánh, nhận biết chữ số tương ứng.`,
        `- Trẻ biết xếp tương ứng 1-1, đếm tuần tự từ trái sang phải không bỏ sót đối tượng.`
      ],
      skills: [
        `- Rèn luyện kỹ năng xếp hàng ngang từ trái qua phải ngay ngắn, kỹ năng đếm dứt khoát, kỹ năng so sánh số lượng nhiều hơn - ít hơn.`,
        `- Rèn tư duy logic, khả năng quan sát, ghi nhớ có chủ định và phản xạ nhanh qua các trò chơi toán học.`,
        `- Rèn kỹ năng trả lời trọn câu, sử dụng đúng thuật ngữ toán học mầm non.`
      ],
      qualities: [
        `- Tự tin: Hăng hái giơ tay phát biểu, trả lời rõ ràng các câu hỏi tư duy logic.`,
        `- Trách nhiệm: Giữ gìn đồ dùng học tập cẩn thận, không làm rơi vãi đồ chơi trong khi học.`,
        `- Trung thực: Báo cáo đúng kết quả đếm, chấp hành đúng luật chơi trong các trò chơi toán học.`
      ],
      competencies: [
        `- Năng lực giao tiếp: Sử dụng ngôn ngữ toán học mạch lạc, trả lời rõ ràng các câu hỏi đếm, so sánh và suy luận logic.`,
        `- Năng lực hợp tác: Phối hợp nhịp nhàng cùng bạn trong các trò chơi tiếp sức và hoạt động toán học theo nhóm.`,
        `- Năng lực tự lực: Tự giác thao tác với đồ dùng trực quan, tập trung đếm và kiên trì hoàn thành bài tập toán học chính xác.`,
        `- Năng lực giải quyết vấn đề và sáng tạo: Vận dụng kiến thức ${lessonName} để giải quyết linh hoạt các tình huống toán học thực tế.`,
        `- Năng lực thích ứng: Nhanh nhẹn phản xạ trước các hiệu lệnh thay đổi trò chơi và tuân thủ nghiêm túc luật chơi toán học.`
      ],
      yccdCodes: ['NT1.1', 'NT2.3', 'NN1.2']
    },
    preparation: {
      teacherItems: [
        `- Bộ đồ dùng trực quan của cô có kích thước lớn để thao tác trên bảng.`,
        `- Các thẻ chữ số, bảng gắn đồ dùng, que chỉ.`,
        `- Nhạc các bài hát toán học vui tươi, các ngôi nhà toán học cho trò chơi củng cố.`
      ],
      childrenItems: [
        `- Mỗi trẻ một rổ đựng đầy đủ đồ dùng học toán (đối tượng học, thẻ số) sạch sẽ, an toàn.`
      ],
      parentCoordination: [
        `- Tuyên truyền phụ huynh đố vui các con về số lượng của các đồ vật quen thuộc trong gia đình.`
      ]
    },
    procedure: {
      title: isGhep ? 'III. TIẾN HÀNH' : 'III. TỔ CHỨC HOẠT ĐỘNG',
      steps
    },
    evaluationNotes: [
      `- Trẻ đạt tốt: Phần lớn trẻ thực hiện thao tác xếp và đếm dứt khoát, nhận biết chính xác kiến thức toán học và chơi trò chơi hào hứng.`,
      `- Trẻ cần hỗ trợ thêm: Một vài trẻ đếm còn nhảy cóc hoặc nhầm lẫn chữ số, cô chú ý rèn thêm trong giờ hoạt động góc toán.`,
      `- Điều chỉnh: Tăng cường các câu hỏi liên hệ thực tế gần gũi với trẻ.`
    ]
  };
}

/**
 * Điều hướng tổng thể môn Toán: Tự động phân định chính xác phân môn
 * Hình học -> synthesizeToanHinhHocLessonPlan
 * Định hướng không gian -> synthesizeToanDinhHuongLessonPlan
 * Kích thước / Đo lường -> synthesizeToanKichThuocLessonPlan
 * Quy tắc sắp xếp -> synthesizeToanQuyTacLessonPlan
 * Số lượng / Đếm -> synthesizeToanSoLuongLessonPlan
 */
export function synthesizeToanLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'Đếm đến 5, nhận biết chữ số 5');
  const mathBranch = detectMathBranch(lessonName, data.description);

  switch (mathBranch) {
    case 'geometry':
      return synthesizeToanHinhHocLessonPlan(data);
    case 'spatial':
      return synthesizeToanDinhHuongLessonPlan(data);
    case 'measurement':
      return synthesizeToanKichThuocLessonPlan(data);
    case 'pattern':
      return synthesizeToanQuyTacLessonPlan(data);
    case 'counting':
    default:
      return synthesizeToanSoLuongLessonPlan(data);
  }
}

// =========================================================================
// 3. LÀM QUEN VÀ TẬP TÔ CHỮ CÁI (LETTERS & HANDWRITING)
// =========================================================================

/**
 * Mô tả cấu tạo nét và quy tắc viết/tô chuẩn sư phạm cho từng nhóm chữ cái mầm non:
 */
export function getLetterStrokeDescription(lettersStr: string): string {
  const clean = extractTargetLetters(lettersStr);
  const norm = clean.toLowerCase().replace(/[^a-zà-ỹđ\s\,]/gi, ' ').trim();
  const list = norm.split(/[\,\s]+/).filter(Boolean);

  if (list.length === 1 && list[0] === 'c') {
    return 'chữ c là một nét cong tròn hở phải, đặt bút từ phía trên lia nét cong tròn đều sang trái rồi dừng bút ở phía dưới bên phải';
  }
  if (list.some(x => ['o', 'ô', 'ơ'].includes(x)) && !list.some(x => ['i', 't', 'b', 'd', 'a', 'e'].includes(x))) {
    return 'chữ o là một nét cong tròn khép kín từ trên xuống dưới, từ trái sang phải; chữ ô gồm nét cong tròn khép kín và dấu mũ nhọn xuôi trên đầu; chữ ơ gồm nét cong tròn khép kín và một nét móc nhỏ ở phía trên bên phải';
  }
  if (list.some(x => ['a', 'ă', 'â'].includes(x)) && !list.some(x => ['o', 'e', 'u'].includes(x))) {
    return 'chữ a gồm một nét cong tròn khép kín và một nét móc ngược sát bên phải; chữ ă thêm dấu mũ cong ngửa phía trên; chữ â thêm dấu mũ nhọn xuôi phía trên';
  }
  if (list.some(x => ['e', 'ê'].includes(x)) && !list.some(x => ['a', 'o'].includes(x))) {
    return 'chữ e gồm nét gạch ngang nối liền nét cong tròn hở phải; chữ ê thêm dấu mũ nhọn xuôi phía trên';
  }
  if (list.some(x => ['u', 'ư'].includes(x)) && !list.some(x => ['o', 'a'].includes(x))) {
    return 'chữ u gồm nét xiên ngắn và hai nét móc ngược nối liền nhau; chữ ư thêm nét móc nhỏ ở phía trên bên phải';
  }
  if (list.some(x => ['b', 'd', 'đ'].includes(x))) {
    return 'chữ b gồm nét khuyết trên nối liền nét thắt nhỏ; chữ d gồm nét cong tròn khép kín và nét móc ngược dài bên phải; chữ đ thêm nét gạch ngang ngắn ở thân chữ';
  }
  if (list.some(x => ['i', 't'].includes(x)) || (list.includes('c') && list.some(x => ['i', 't'].includes(x)))) {
    return 'chữ i gồm nét xiên ngắn, nét móc ngược và dấu chấm trên đầu; chữ t gồm nét xiên ngắn, nét móc ngược dài và nét gạch ngang ngắn; chữ c là một nét cong hở phải';
  }
  if (list.some(x => ['l', 'm', 'n'].includes(x))) {
    return 'chữ l là một nét khuyết trên nối liền nét móc ngược; chữ m gồm một nét móc xuôi và hai nét móc hai đầu; chữ n gồm một nét móc xuôi và một nét móc hai đầu';
  }
  if (list.some(x => ['h', 'k'].includes(x))) {
    return 'chữ h gồm nét khuyết trên và nét móc hai đầu; chữ k gồm nét khuyết trên và nét thắt ở giữa';
  }
  if (list.some(x => ['p', 'q'].includes(x))) {
    return 'chữ p gồm nét xiên ngắn, nét sổ thẳng xuống dưới và nét cong tròn kín; chữ q gồm nét cong tròn kín và nét sổ thẳng dài bên phải';
  }
  if (list.some(x => ['g', 'y'].includes(x))) {
    return 'chữ g gồm nét cong tròn kín và nét khuyết dưới; chữ y gồm nét xiên ngắn, nét móc ngược và nét khuyết dưới';
  }
  if (list.some(x => ['v', 'r'].includes(x))) {
    return 'chữ v gồm nét móc hai đầu và nét thắt nhỏ; chữ r gồm nét thắt nhỏ và nét móc ngược';
  }
  if (list.some(x => ['s', 'x'].includes(x))) {
    return 'chữ s là một nét uốn cong uyển chuyển; chữ x gồm hai nét cong đối lưng vào nhau';
  }
  return `các nét cơ bản của chữ cái ${clean}: đặt bút đúng từ điểm xuất phát, lia bút nắn nót theo chiều mũi tên và đường chấm mờ liền mạch, không nhấc bút giữa chừng`;
}

/**
 * Câu hỏi gợi mở và câu trả lời tương tác đa giác quan trên khay cát / thẻ rãnh chữ:
 */
export function getLetterTransformDialogue(lettersStr: string): { question: string; answer: string } {
  const clean = extractTargetLetters(lettersStr);
  const norm = clean.toLowerCase().replace(/[^a-zà-ỹđ\s\,]/gi, ' ').trim();
  const list = norm.split(/[\,\s]+/).filter(Boolean);

  if (list.some(x => ['o', 'ô', 'ơ'].includes(x)) && !list.some(x => ['i', 't', 'b', 'd', 'a', 'e'].includes(x))) {
    return {
      question: '“Khi ngón tay con đi một vòng khép kín từ trên xuống dưới, con thấy nét vẽ trên cát giống chữ cái nào chúng mình đã học? Nếu con muốn biến chữ o này thành chữ ô hay chữ ơ, ngón tay của con sẽ phải làm thêm thao tác gì?”',
      answer: 'Trẻ hào hứng trả lời: “Giống chữ o cô ạ! Con gạt thêm cái mũ nhọn ở trên đầu thành chữ ô, con móc thêm cái râu bên cạnh là thành chữ ơ.”'
    };
  }
  if (list.some(x => ['a', 'ă', 'â'].includes(x)) && !list.some(x => ['o', 'e', 'u'].includes(x))) {
    return {
      question: '“Khi ngón tay con vẽ nét cong tròn khép kín và thêm nét móc ngược sát bên phải, con thấy giống chữ gì? Làm thế nào để tạo thành chữ ă và chữ â?”',
      answer: 'Trẻ hào hứng trả lời: “Thưa cô là chữ a ạ! Con thêm cái mũ cong ngửa ở trên là chữ ă, thêm cái mũ nhọn xuôi là thành chữ â ạ!”'
    };
  }
  if (list.some(x => ['e', 'ê'].includes(x)) && !list.some(x => ['a', 'o'].includes(x))) {
    return {
      question: '“Khi ngón tay con đưa nét ngang nối liền nét cong hở phải, con tạo được chữ cái nào? Thêm gì để biến thành chữ ê?”',
      answer: 'Trẻ hào hứng trả lời: “Thưa cô là chữ e ạ! Con thêm chiếc mũ nhọn xuôi trên đầu là thành chữ ê ạ!”'
    };
  }
  if (list.some(x => ['u', 'ư'].includes(x)) && !list.some(x => ['o', 'a'].includes(x))) {
    return {
      question: '“Ngón tay con đi các nét móc ngược tạo thành chữ gì? Làm sao để biến chữ u thành chữ ư?”',
      answer: 'Trẻ hào hứng trả lời: “Thưa cô là chữ u ạ! Con thêm nét móc nhỏ bên phải là thành chữ ư ạ!”'
    };
  }
  if (list.some(x => ['b', 'd', 'đ'].includes(x))) {
    return {
      question: '“Con cảm nhận nét khuyết trên và nét cong tròn tạo ra những chữ cái nào? Chữ đ khác chữ d ở nét nào?”',
      answer: 'Trẻ hào hứng trả lời: “Thưa cô là chữ b và chữ d ạ! Chữ đ có thêm một nét gạch ngang ngắn ở thân chữ ạ!”'
    };
  }
  if (list.length === 1 && list[0] === 'c') {
    return {
      question: '“Khi ngón tay con đưa một nét cong tròn hở sang phía bên phải, con thấy tạo thành chữ cái nào?”',
      answer: 'Trẻ hào hứng trả lời: “Thưa cô là chữ c ạ! Chữ c là một nét cong hở bên phải ạ!”'
    };
  }
  return {
    question: `“Khi ngón tay con lần theo đường rãnh nổi và vẽ lên cát, con thấy đường nét của chữ ${clean} đi như thế nào?”`,
    answer: `Trẻ hào hứng trả lời: “Con thấy đường nét rất mịn màng, ngón tay đưa từ trên xuống dưới theo đúng hình dáng chữ ${clean} ạ!”`
  };
}

/**
 * Hồ sơ sư phạm chi tiết và chuẩn hóa cho tất cả các nhóm chữ cái mầm non:
 * Cung cấp:
 * - Hướng dẫn từng chữ (từ trọn vẹn, phát âm, cấu tạo nét, câu trả lời của trẻ, kiểu chữ)
 * - So sánh điểm giống và khác nhau
 * - Trò chơi củng cố
 * - Thực hành trải nghiệm
 */
export function getVietnameseLetterPedagogy(rawLettersStr?: string) {
  const lettersStr = extractTargetLetters(rawLettersStr);
  const norm = lettersStr.toLowerCase().replace(/[^a-zà-ỹđ\s\,]/gi, ' ').trim();
  const list = norm.split(/[\,\s]+/).filter(Boolean);

  // 1. NHÓM O, Ô, Ơ (Hoặc các chữ lẻ o, ô, ơ)
  if (list.some(x => ['o', 'ô', 'ơ'].includes(x)) && !list.some(x => ['i', 't', 'b', 'd', 'a', 'e'].includes(x))) {
    return {
      lettersStr: 'o, ô, ơ',
      lettersList: ['o', 'ô', 'ơ'],
      isSingleLetter: list.length === 1,
      strokeSummary: 'Chữ o là nét cong tròn khép kín; chữ ô gồm nét cong tròn khép kín và dấu mũ xuôi trên đầu; chữ ơ gồm nét cong tròn khép kín và một nét móc nhỏ (dấu râu) phía trên bên phải',
      individualGuides: [
        {
          letter: 'o',
          sampleWord: 'Quả bóng (từ "quả bóng" có chứa chữ o)',
          pronunciationGuide: 'Cô phát âm mẫu "o" dứt khoát 2 - 3 lần (khẩu hình mở tròn môi, không chúm môi, âm tròn trịa). Cho cả lớp, từng tổ, nhóm và cá nhân trẻ phát âm to, rõ ràng.',
          strokeStructure: 'Chữ o là một nét cong tròn khép kín từ trên xuống dưới, từ trái sang phải.',
          childStrokeResponse: 'Thưa cô, chữ o là một nét cong tròn khép kín ạ!',
          fontForms: 'Chữ o in hoa, chữ o in thường và chữ o viết thường.'
        },
        {
          letter: 'ô',
          sampleWord: 'Cái ô (từ "cái ô" có chứa chữ ô)',
          pronunciationGuide: 'Cô phát âm mẫu "ô" 2 - 3 lần (khẩu hình chúm môi hơn chữ o, luồng hơi đẩy nhẹ ra ngoài). Cho cả lớp, từng tổ, nhóm và cá nhân trẻ phát âm chuẩn xác.',
          strokeStructure: 'Chữ ô gồm một nét cong tròn khép kín và có thêm một dấu mũ nhọn xuôi ở phía trên đầu.',
          childStrokeResponse: 'Thưa cô, chữ ô gồm nét cong tròn khép kín và có dấu mũ nhọn xuôi trên đầu ạ!',
          fontForms: 'Chữ ô in hoa, chữ ô in thường và chữ ô viết thường.'
        },
        {
          letter: 'ơ',
          sampleWord: 'Lá cờ (từ "lá cờ" có chứa chữ ơ)',
          pronunciationGuide: 'Cô phát âm mẫu "ơ" 2 - 3 lần (khẩu hình mở tự nhiên, hai mép hơi kéo nhẹ sang hai bên). Cho cả lớp, từng tổ, nhóm và cá nhân trẻ phát âm rõ ràng.',
          strokeStructure: 'Chữ ơ gồm một nét cong tròn khép kín và có thêm một nét móc nhỏ (dấu râu) ở phía trên bên phải.',
          childStrokeResponse: 'Thưa cô, chữ ơ gồm nét cong tròn khép kín và một nét móc nhỏ ở phía trên bên phải ạ!',
          fontForms: 'Chữ ơ in hoa, chữ ơ in thường và chữ ơ viết thường.'
        }
      ],
      comparison: {
        hasComparison: true,
        similarities: 'Cả ba chữ o, ô, ơ đều có cấu tạo chung là một nét cong tròn khép kín.',
        differences: 'Chữ o không có dấu; chữ ô có thêm dấu mũ nhọn xuôi trên đầu; chữ ơ có thêm nét móc nhỏ (dấu râu) ở phía trên bên phải.',
        childCompareResponse: 'Thưa cô, 3 chữ đều có nét cong tròn khép kín; chữ ô có thêm cái mũ trên đầu, chữ ơ có thêm cái râu móc nhỏ bên phải, còn chữ o không có dấu gì ạ!'
      },
      games: {
        game1Title: 'Thi xem ai nhanh tìm đúng thẻ chữ o, ô, ơ',
        game1Desc: 'Cô phát âm âm chữ cái nào hoặc nói đặc điểm cấu tạo nét (ví dụ: "Tìm cho cô chữ có nét cong tròn khép kín có mũ nhọn"), trẻ nhanh tay tìm đúng thẻ chữ o, ô hoặc ơ trong rổ giơ lên cao và phát âm chuẩn xác.',
        game2Title: 'Về đúng nhà chữ cái o, ô, ơ',
        game2Desc: 'Mỗi trẻ cầm 1 thẻ chữ o, ô hoặc ơ, vừa đi vừa hát theo giai điệu vui nhộn. Khi nghe hiệu lệnh "Về đúng nhà", trẻ quan sát và chạy thật nhanh về đúng ngôi nhà mang chữ cái trùng khớp với thẻ chữ trên tay.'
      },
      practical: {
        group1Desc: 'Dùng hạt ngô, hạt gấc, sỏi màu xếp khéo léo thành các chữ o, ô, ơ ngay ngắn trên bảng con.',
        group2Desc: 'Dùng đất nặn dẻo lăn tròn uốn nét cong tạo chữ o, nặn thêm mũ nhọn tạo chữ ô, nặn thêm nét móc nhỏ tạo chữ ơ.',
        group3Desc: 'Tô màu trang trí chữ cái rỗng o, ô, ơ hoặc gạch chân các chữ o, ô, ơ xuất hiện trong bài thơ đồng dao.'
      }
    };
  }

  // 2. NHÓM A, Ă, Â
  if (list.some(x => ['a', 'ă', 'â'].includes(x)) && !list.some(x => ['o', 'e', 'u'].includes(x))) {
    return {
      lettersStr: 'a, ă, â',
      lettersList: ['a', 'ă', 'â'],
      isSingleLetter: list.length === 1,
      strokeSummary: 'Chữ a gồm một nét cong tròn khép kín và một nét móc ngược bên phải; chữ ă thêm dấu mũ cong ngửa phía trên; chữ â thêm dấu mũ nhọn xuôi phía trên',
      individualGuides: [
        {
          letter: 'a',
          sampleWord: 'Con cá (từ "con cá" có chứa chữ a)',
          pronunciationGuide: 'Cô phát âm mẫu "a" dứt khoát 2 - 3 lần (khẩu hình miệng mở rộng tự nhiên). Cả lớp, tổ, nhóm, cá nhân phát âm.',
          strokeStructure: 'Chữ a gồm một nét cong tròn khép kín và một nét móc ngược sát bên phải.',
          childStrokeResponse: 'Thưa cô, chữ a gồm nét cong tròn khép kín và nét móc ngược bên phải ạ!',
          fontForms: 'Chữ a in hoa, chữ a in thường và chữ a viết thường.'
        },
        {
          letter: 'ă',
          sampleWord: 'Mặt trăng (từ "mặt trăng" có chứa chữ ă)',
          pronunciationGuide: 'Cô phát âm mẫu "ă" 2 - 3 lần (khẩu hình mở hơi dẹt). Cả lớp, tổ, cá nhân phát âm chuẩn.',
          strokeStructure: 'Chữ ă gồm một nét cong tròn khép kín, một nét móc ngược bên phải và dấu mũ cong ngửa ở phía trên.',
          childStrokeResponse: 'Thưa cô, chữ ă có nét cong tròn, nét móc ngược và dấu mũ cong ngửa ở trên ạ!',
          fontForms: 'Chữ ă in hoa, chữ ă in thường và chữ ă viết thường.'
        },
        {
          letter: 'â',
          sampleWord: 'Cái ấm (từ "cái ấm" có chứa chữ â)',
          pronunciationGuide: 'Cô phát âm mẫu "â" 2 - 3 lần (khẩu hình mở vừa, đẩy hơi ngắn). Cả lớp, tổ, cá nhân phát âm chuẩn.',
          strokeStructure: 'Chữ â gồm một nét cong tròn khép kín, một nét móc ngược bên phải và dấu mũ nhọn xuôi ở phía trên.',
          childStrokeResponse: 'Thưa cô, chữ â có nét cong tròn, nét móc ngược và dấu mũ nhọn xuôi ở trên ạ!',
          fontForms: 'Chữ â in hoa, chữ â in thường và chữ â viết thường.'
        }
      ],
      comparison: {
        hasComparison: true,
        similarities: 'Cả ba chữ a, ă, â đều có một nét cong tròn khép kín và một nét móc ngược sát bên phải.',
        differences: 'Chữ a không có dấu; chữ ă có thêm dấu mũ cong ngửa; chữ â có thêm dấu mũ nhọn xuôi ở phía trên.',
        childCompareResponse: 'Thưa cô, giống nhau là đều có nét cong tròn và nét móc ngược; khác nhau là chữ ă có mũ cong ngửa, chữ â có mũ nhọn xuôi, chữ a không có dấu ạ!'
      },
      games: {
        game1Title: 'Thi xem ai nhanh tìm đúng thẻ chữ a, ă, â',
        game1Desc: 'Cô phát âm hoặc nêu cấu tạo nét, trẻ nhanh tay tìm đúng thẻ chữ a, ă hoặc â trong rổ giơ lên và phát âm to rõ ràng.',
        game2Title: 'Về đúng nhà chữ cái a, ă, â',
        game2Desc: 'Trẻ cầm thẻ chữ a, ă, â vừa đi vừa hát, nghe hiệu lệnh "Về đúng nhà" thì chạy về đúng ngôi nhà có chữ cái tương ứng.'
      },
      practical: {
        group1Desc: 'Xếp hột hạt thành các chữ a, ă, â ngay ngắn.',
        group2Desc: 'Nặn chữ a, ă, â bằng đất nặn khéo léo.',
        group3Desc: 'Tô nét rỗng hoặc gạch chân chữ a, ă, â trong bài thơ.'
      }
    };
  }

  // 3. NHÓM E, Ê
  if (list.some(x => ['e', 'ê'].includes(x)) && !list.some(x => ['a', 'o'].includes(x))) {
    return {
      lettersStr: 'e, ê',
      lettersList: ['e', 'ê'],
      isSingleLetter: list.length === 1,
      strokeSummary: 'Chữ e gồm nét gạch ngang nối liền nét cong tròn hở phải; chữ ê thêm dấu mũ nhọn xuôi phía trên',
      individualGuides: [
        {
          letter: 'e',
          sampleWord: 'Em bé (từ "em bé" có chứa chữ e)',
          pronunciationGuide: 'Cô phát âm mẫu "e" 2 - 3 lần (khẩu hình miệng mở vừa, hai mép kéo sang hai bên). Cả lớp, tổ, nhóm, cá nhân phát âm.',
          strokeStructure: 'Chữ e gồm một nét gạch ngang nối liền nét cong tròn hở phải.',
          childStrokeResponse: 'Thưa cô, chữ e gồm một nét gạch ngang nối liền nét cong tròn hở phải ạ!',
          fontForms: 'Chữ e in hoa, chữ e in thường và chữ e viết thường.'
        },
        {
          letter: 'ê',
          sampleWord: 'Cái bập bênh (từ "bập bênh" có chứa chữ ê)',
          pronunciationGuide: 'Cô phát âm mẫu "ê" 2 - 3 lần (khẩu hình hơi hẹp hơn chữ e, phát âm dứt khoát). Cả lớp, tổ, cá nhân phát âm chuẩn.',
          strokeStructure: 'Chữ ê gồm một nét gạch ngang nối liền nét cong tròn hở phải và có thêm dấu mũ nhọn xuôi ở phía trên.',
          childStrokeResponse: 'Thưa cô, chữ ê có nét gạch ngang nối nét cong hở phải và có thêm dấu mũ nhọn xuôi trên đầu ạ!',
          fontForms: 'Chữ ê in hoa, chữ ê in thường và chữ ê viết thường.'
        }
      ],
      comparison: {
        hasComparison: true,
        similarities: 'Cả hai chữ e, ê đều có nét gạch ngang nối liền nét cong tròn hở phải.',
        differences: 'Chữ e không có dấu; chữ ê có thêm dấu mũ nhọn xuôi ở phía trên đầu.',
        childCompareResponse: 'Thưa cô, giống nhau là đều có nét ngang nối nét cong hở phải; khác nhau là chữ ê có mũ trên đầu còn chữ e không có mũ ạ!'
      },
      games: {
        game1Title: 'Bé tìm thẻ chữ e, ê',
        game1Desc: 'Trẻ lắng nghe cô phát âm hoặc tả nét, nhanh tay chọn thẻ chữ e hoặc ê giơ lên và đọc to.',
        game2Title: 'Về đúng nhà chữ cái e, ê',
        game2Desc: 'Trẻ chạy về đúng ngôi nhà mang chữ cái e hoặc ê theo hiệu lệnh của cô.'
      },
      practical: {
        group1Desc: 'Xếp sỏi màu thành hình chữ e, ê.',
        group2Desc: 'Nặn chữ e, ê bằng đất nặn.',
        group3Desc: 'Tô nét rỗng chữ e, ê.'
      }
    };
  }

  // 4. NHÓM U, Ư
  if (list.some(x => ['u', 'ư'].includes(x)) && !list.some(x => ['o', 'a'].includes(x))) {
    return {
      lettersStr: 'u, ư',
      lettersList: ['u', 'ư'],
      isSingleLetter: list.length === 1,
      strokeSummary: 'Chữ u gồm nét xiên ngắn và hai nét móc ngược nối liền nhau; chữ ư có thêm nét móc nhỏ ở phía trên bên phải',
      individualGuides: [
        {
          letter: 'u',
          sampleWord: 'Cái mũ (từ "cái mũ" có chứa chữ u)',
          pronunciationGuide: 'Cô phát âm mẫu "u" dứt khoát (khẩu hình chúm môi tròn nhỏ). Cả lớp, tổ, cá nhân phát âm.',
          strokeStructure: 'Chữ u gồm một nét xiên ngắn và hai nét móc ngược nối liền nhau.',
          childStrokeResponse: 'Thưa cô, chữ u gồm nét xiên ngắn và hai nét móc ngược nối nhau ạ!',
          fontForms: 'Chữ u in hoa, chữ u in thường và chữ u viết thường.'
        },
        {
          letter: 'ư',
          sampleWord: 'Lá thư (từ "lá thư" có chứa chữ ư)',
          pronunciationGuide: 'Cô phát âm mẫu "ư" (khẩu hình dẹt, răng hơi hé). Cả lớp, tổ, cá nhân phát âm.',
          strokeStructure: 'Chữ ư gồm cấu tạo như chữ u và có thêm một nét móc nhỏ ở phía trên bên phải.',
          childStrokeResponse: 'Thưa cô, chữ ư có nét móc ngược giống chữ u và có thêm nét móc nhỏ ở bên phải ạ!',
          fontForms: 'Chữ ư in hoa, chữ ư in thường và chữ ư viết thường.'
        }
      ],
      comparison: {
        hasComparison: true,
        similarities: 'Cả hai chữ u, ư đều có hai nét móc ngược.',
        differences: 'Chữ u không có râu; chữ ư có thêm một nét móc nhỏ ở phía trên bên phải.',
        childCompareResponse: 'Thưa cô, giống nhau là đều có nét móc ngược; khác nhau là chữ ư có râu móc nhỏ, còn chữ u không có ạ!'
      },
      games: {
        game1Title: 'Thi xem ai nhanh tìm thẻ chữ u, ư',
        game1Desc: 'Trẻ tìm thẻ chữ u hoặc ư theo hiệu lệnh và phát âm to rõ ràng.',
        game2Title: 'Về đúng nhà chữ cái u, ư',
        game2Desc: 'Trẻ chạy về đúng ngôi nhà mang chữ u hoặc ư tương ứng với thẻ trên tay.'
      },
      practical: {
        group1Desc: 'Dùng hột hạt xếp chữ u, ư.',
        group2Desc: 'Nặn chữ u, ư bằng đất nặn.',
        group3Desc: 'Gạch chân chữ u, ư trong bài đồng dao.'
      }
    };
  }

  // 5. NHÓM B, D, Đ
  if (list.some(x => ['b', 'd', 'đ'].includes(x))) {
    return {
      lettersStr: 'b, d, đ',
      lettersList: ['b', 'd', 'đ'],
      isSingleLetter: list.length === 1,
      strokeSummary: 'Chữ b gồm nét sổ thẳng bên trái và nét cong tròn bên phải phía dưới; chữ d gồm nét cong tròn bên trái và nét sổ thẳng bên phải; chữ đ có thêm nét gạch ngang ngắn ở thân chữ',
      individualGuides: [
        {
          letter: 'b',
          sampleWord: 'Con bướm (từ "con bướm" có chứa chữ b)',
          pronunciationGuide: 'Cô phát âm mẫu "b" (khẩu hình bặm môi đẩy hơi). Cả lớp, tổ, cá nhân phát âm.',
          strokeStructure: 'Chữ b gồm một nét sổ thẳng dài bên trái và một nét cong tròn khép kín phía dưới bên phải.',
          childStrokeResponse: 'Thưa cô, chữ b có nét sổ thẳng bên trái và nét cong tròn bên phải ạ!',
          fontForms: 'Chữ b in hoa, chữ b in thường và chữ b viết thường.'
        },
        {
          letter: 'd',
          sampleWord: 'Quả dưa (từ "quả dưa" có chứa chữ d)',
          pronunciationGuide: 'Cô phát âm mẫu "d" (đầu lưỡi chạm nướu phát âm dứt khoát). Cả lớp, tổ, cá nhân phát âm.',
          strokeStructure: 'Chữ d gồm một nét cong tròn khép kín bên trái và một nét sổ thẳng dài bên phải.',
          childStrokeResponse: 'Thưa cô, chữ d có nét cong tròn bên trái và nét sổ thẳng dài bên phải ạ!',
          fontForms: 'Chữ d in hoa, chữ d in thường và chữ d viết thường.'
        },
        {
          letter: 'đ',
          sampleWord: 'Đèn lồng (từ "đèn lồng" có chứa chữ đ)',
          pronunciationGuide: 'Cô phát âm mẫu "đ" dứt khoát. Cả lớp, tổ, cá nhân phát âm chuẩn.',
          strokeStructure: 'Chữ đ gồm nét cong tròn bên trái, nét sổ thẳng bên phải và có thêm một nét gạch ngang ngắn ở thân trên.',
          childStrokeResponse: 'Thưa cô, chữ đ giống chữ d và có thêm nét gạch ngang ngắn ở trên ạ!',
          fontForms: 'Chữ đ in hoa, chữ đ in thường và chữ đ viết thường.'
        }
      ],
      comparison: {
        hasComparison: true,
        similarities: 'Chữ d và đ đều có nét cong tròn bên trái và nét sổ thẳng bên phải.',
        differences: 'Chữ b nét sổ thẳng bên trái, nét cong bên phải; chữ d nét cong bên trái, nét sổ thẳng bên phải; chữ đ có thêm nét gạch ngang ngắn.',
        childCompareResponse: 'Thưa cô, chữ b có nét cong bên phải, chữ d có nét cong bên trái, còn chữ đ có thêm nét gạch ngang ngắn ạ!'
      },
      games: {
        game1Title: 'Bé tìm nhanh thẻ chữ b, d, đ',
        game1Desc: 'Trẻ lắng nghe cô gọi nét hoặc phát âm để tìm đúng thẻ chữ b, d hoặc đ giơ lên.',
        game2Title: 'Về đúng nhà b, d, đ',
        game2Desc: 'Trẻ di chuyển về đúng ngôi nhà mang chữ cái b, d, đ.'
      },
      practical: {
        group1Desc: 'Xếp hạt thành chữ b, d, đ.',
        group2Desc: 'Nặn chữ b, d, đ bằng đất nặn.',
        group3Desc: 'Tô nét rỗng chữ b, d, đ.'
      }
    };
  }

  // 6. NHÓM I, T, C (HOẶC CHỮ C ĐƠN LẺ)
  if (list.length === 1 && list[0] === 'c') {
    return {
      lettersStr: 'c',
      lettersList: ['c'],
      isSingleLetter: true,
      strokeSummary: 'Chữ c là một nét cong tròn hở phải',
      individualGuides: [
        {
          letter: 'c',
          sampleWord: 'Con cá (từ "con cá" có chứa chữ c)',
          pronunciationGuide: 'Cô phát âm mẫu "c" (khẩu hình miệng mở tự nhiên, phát âm dứt khoát "cờ/c"). Cho cả lớp, từng tổ, nhóm và cá nhân trẻ phát âm to, rõ ràng.',
          strokeStructure: 'Chữ c là một nét cong tròn hở phải, đặt bút từ trên lia nét cong sang trái rồi dừng bút ở phía dưới bên phải.',
          childStrokeResponse: 'Thưa cô, chữ c là một nét cong tròn hở phải ạ!',
          fontForms: 'Chữ c in hoa, chữ c in thường và chữ c viết thường.'
        }
      ],
      comparison: {
        hasComparison: false,
        similarities: '',
        differences: '',
        childCompareResponse: ''
      },
      games: {
        game1Title: 'Thi xem ai nhanh tìm đúng thẻ chữ c',
        game1Desc: 'Cô phát âm "c" hoặc nói cấu tạo "nét cong hở phải", trẻ nhanh tay tìm đúng thẻ chữ c trong rổ giơ lên và phát âm to rõ ràng.',
        game2Title: 'Về đúng nhà chữ cái c',
        game2Desc: 'Trẻ cầm thẻ chữ c vừa đi vừa hát, nghe hiệu lệnh chạy nhanh về đúng ngôi nhà mang chữ c.'
      },
      practical: {
        group1Desc: 'Dùng hạt ngô, sỏi màu xếp thành hình chữ c trên bảng.',
        group2Desc: 'Dùng đất nặn lăn dài uốn cong hở phải tạo chữ c.',
        group3Desc: 'Tô màu chữ c rỗng và gạch chân chữ c trong bài thơ.'
      }
    };
  }

  if (list.some(x => ['i', 't'].includes(x)) || (list.includes('c') && list.some(x => ['i', 't'].includes(x)))) {
    return {
      lettersStr: 'i, t, c',
      lettersList: ['i', 't', 'c'],
      isSingleLetter: false,
      strokeSummary: 'Chữ i gồm nét xiên ngắn, nét móc ngược và dấu chấm trên đầu; chữ t gồm nét xiên ngắn, nét móc ngược dài và nét gạch ngang ngắn; chữ c là một nét cong tròn hở phải',
      individualGuides: [
        {
          letter: 'i',
          sampleWord: 'Viên bi (từ "viên bi" có chứa chữ i)',
          pronunciationGuide: 'Cô phát âm mẫu "i" (khẩu hình hé mở, hai mép kéo sang hai bên). Cả lớp, tổ, cá nhân phát âm.',
          strokeStructure: 'Chữ i gồm một nét xiên ngắn, một nét móc ngược nhỏ và một dấu chấm ở trên đầu.',
          childStrokeResponse: 'Thưa cô, chữ i có nét móc ngược và dấu chấm trên đầu ạ!',
          fontForms: 'Chữ i in hoa, chữ i in thường và chữ i viết thường.'
        },
        {
          letter: 't',
          sampleWord: 'Tàu hỏa (từ "tàu hỏa" có chứa chữ t)',
          pronunciationGuide: 'Cô phát âm mẫu "t" (đầu lưỡi chạm răng trên phát âm dứt khoát). Cả lớp, tổ, cá nhân phát âm.',
          strokeStructure: 'Chữ t gồm nét xiên ngắn, một nét móc ngược dài và một nét gạch ngang ngắn ở thân trên.',
          childStrokeResponse: 'Thưa cô, chữ t có nét móc ngược dài và nét gạch ngang ngắn ở thân trên ạ!',
          fontForms: 'Chữ t in hoa, chữ t in thường và chữ t viết thường.'
        },
        {
          letter: 'c',
          sampleWord: 'Con cá (từ "con cá" có chứa chữ c)',
          pronunciationGuide: 'Cô phát âm mẫu "c" dứt khoát. Cả lớp, tổ, cá nhân phát âm.',
          strokeStructure: 'Chữ c là một nét cong tròn hở phải.',
          childStrokeResponse: 'Thưa cô, chữ c là một nét cong tròn hở phải ạ!',
          fontForms: 'Chữ c in hoa, chữ c in thường và chữ c viết thường.'
        }
      ],
      comparison: {
        hasComparison: true,
        similarities: 'Chữ i và t đều có nét xiên ngắn và nét móc ngược.',
        differences: 'Chữ i có dấu chấm trên đầu; chữ t có nét gạch ngang ngắn; chữ c là một nét cong tròn hở phải khác biệt hoàn toàn.',
        childCompareResponse: 'Thưa cô, chữ i có chấm trên đầu, chữ t có nét gạch ngang, còn chữ c là nét cong hở phải ạ!'
      },
      games: {
        game1Title: 'Bé chọn đúng thẻ chữ i, t, c',
        game1Desc: 'Trẻ lắng nghe cô phát âm hoặc tả nét để chọn nhanh thẻ chữ i, t hoặc c giơ lên.',
        game2Title: 'Về đúng nhà i, t, c',
        game2Desc: 'Trẻ chạy về đúng ngôi nhà mang chữ cái tương ứng với thẻ trên tay.'
      },
      practical: {
        group1Desc: 'Xếp hạt tạo chữ i, t, c.',
        group2Desc: 'Nặn chữ i, t, c bằng đất nặn.',
        group3Desc: 'Tô nét rỗng chữ i, t, c.'
      }
    };
  }

  // 6. NHÓM L, M, N
  if (list.some(x => ['l', 'm', 'n'].includes(x))) {
    return {
      lettersStr: 'l, m, n',
      lettersList: ['l', 'm', 'n'],
      isSingleLetter: list.length === 1,
      strokeSummary: 'Chữ l là một nét sổ thẳng dài; chữ m gồm nét sổ thẳng ngắn và hai nét móc xuôi; chữ n gồm nét sổ thẳng ngắn và một nét móc xuôi',
      individualGuides: [
        {
          letter: 'l',
          sampleWord: 'Hoa loa kèn (từ "loa kèn" có chứa chữ l)',
          pronunciationGuide: 'Cô phát âm mẫu "l" (đầu lưỡi uốn cong lên chạm vào vòm họng trên, luồng hơi bật ra dứt khoát). Cho cả lớp, tổ, cá nhân luyện phát âm to, rõ ràng, không ngọng.',
          strokeStructure: 'Chữ l gồm một nét sổ thẳng cao (dài) từ trên xuống dưới.',
          childStrokeResponse: 'Thưa cô, chữ l là một nét sổ thẳng cao ạ!',
          fontForms: 'Chữ l in hoa, chữ l in thường và chữ l viết thường.'
        },
        {
          letter: 'm',
          sampleWord: 'Quả me (từ "quả me" có chứa chữ m)',
          pronunciationGuide: 'Cô phát âm mẫu "m" (hai môi khép nhẹ, luồng hơi thoát ra qua đường mũi). Cho cả lớp, tổ, nhóm và cá nhân trẻ phát âm chuẩn xác.',
          strokeStructure: 'Chữ m gồm một nét sổ thẳng ngắn bên trái và hai nét móc xuôi liền kề bên phải.',
          childStrokeResponse: 'Thưa cô, chữ m gồm nét sổ thẳng ngắn và 2 nét móc xuôi ạ!',
          fontForms: 'Chữ m in hoa, chữ m in thường và chữ m viết thường.'
        },
        {
          letter: 'n',
          sampleWord: 'Nụ hoa (từ "nụ hoa" có chứa chữ n)',
          pronunciationGuide: 'Cô phát âm mẫu "n" (đầu lưỡi đặt sát nướu răng trên rồi hạ nhanh xuống, không uốn lưỡi). Cho cả lớp, tổ, cá nhân luyện phát âm phân biệt với l.',
          strokeStructure: 'Chữ n gồm một nét sổ thẳng ngắn bên trái và một nét móc xuôi bên phải.',
          childStrokeResponse: 'Thưa cô, chữ n gồm nét sổ thẳng ngắn và 1 nét móc xuôi ạ!',
          fontForms: 'Chữ n in hoa, chữ n in thường và chữ n viết thường.'
        }
      ],
      comparison: {
        hasComparison: true,
        similarities: 'Chữ m và chữ n đều có một nét sổ thẳng ngắn bên trái và nét móc xuôi.',
        differences: 'Chữ m có hai nét móc xuôi; chữ n chỉ có một nét móc xuôi. Chữ l là nét sổ thẳng cao, khác hẳn về cấu tạo nét.',
        childCompareResponse: 'Thưa cô, chữ m và chữ n đều có nét sổ thẳng và nét móc xuôi; chữ m có 2 nét móc, còn chữ n chỉ có 1 nét móc thôi ạ!'
      },
      games: {
        game1Title: 'Thi xem ai nhanh tìm thẻ chữ l, m, n',
        game1Desc: 'Cô phát âm hoặc nêu cấu tạo nét, trẻ nhanh tay chọn đúng thẻ chữ l, m hoặc n giơ lên và phát âm to rõ ràng.',
        game2Title: 'Về đúng nhà chữ cái l, m, n',
        game2Desc: 'Trẻ vừa đi vừa hát, nghe hiệu lệnh cô hô tìm nhà thì nhanh chân chạy về ngôi nhà mang chữ cái tương ứng với thẻ trên tay.'
      },
      practical: {
        group1Desc: 'Dùng que tính, hột hạt xếp chữ l, m, n.',
        group2Desc: 'Nặn chữ l, m, n bằng đất nặn khéo léo.',
        group3Desc: 'Gạch chân chữ l, m, n trong bài thơ hoa thơm.'
      }
    };
  }

  // 7. NHÓM H, K
  if (list.some(x => ['h', 'k'].includes(x))) {
    return {
      lettersStr: 'h, k',
      lettersList: ['h', 'k'],
      isSingleLetter: list.length === 1,
      strokeSummary: 'Chữ h gồm nét sổ thẳng dài bên trái và nét móc xuôi bên phải; chữ k gồm nét sổ thẳng dài bên trái và hai nét xiên ngắn (xiên trái và xiên phải) ở bên phải',
      individualGuides: [
        {
          letter: 'h',
          sampleWord: 'Hoa hồng (từ "hoa hồng" có chứa chữ h)',
          pronunciationGuide: 'Cô phát âm mẫu "h" (miệng mở tự nhiên, hơi đẩy nhẹ từ cuống họng ra ngoài). Cho trẻ luyện phát âm to, rõ ràng.',
          strokeStructure: 'Chữ h gồm một nét sổ thẳng dài bên trái và một nét móc xuôi bên phải.',
          childStrokeResponse: 'Thưa cô, chữ h gồm một nét sổ thẳng dài bên trái và một nét móc xuôi bên phải ạ!',
          fontForms: 'Chữ h in hoa, chữ h in thường và chữ h viết thường.'
        },
        {
          letter: 'k',
          sampleWord: 'Cái kéo (từ "cái kéo" có chứa chữ k)',
          pronunciationGuide: 'Cô phát âm mẫu "k" (cuống lưỡi chạm ngạc mềm rồi bật mạnh hơi ra). Cho trẻ phát âm to, dứt khoát.',
          strokeStructure: 'Chữ k gồm một nét sổ thẳng dài bên trái và hai nét xiên ngắn nối vào nhau ở bên phải.',
          childStrokeResponse: 'Thưa cô, chữ k gồm một nét sổ thẳng dài và hai nét xiên ngắn bên phải ạ!',
          fontForms: 'Chữ k in hoa, chữ k in thường và chữ k viết thường.'
        }
      ],
      comparison: {
        hasComparison: true,
        similarities: 'Cả hai chữ h và k đều có một nét sổ thẳng dài ở phía bên trái.',
        differences: 'Chữ h có thêm một nét móc xuôi bên phải; còn chữ k có hai nét xiên ngắn ở bên phải.',
        childCompareResponse: 'Thưa cô, giống nhau là đều có nét sổ thẳng dài bên trái; khác nhau là chữ h có nét móc xuôi, còn chữ k có hai nét xiên ngắn ạ!'
      },
      games: {
        game1Title: 'Bật nhảy vào ô chữ h, k',
        game1Desc: 'Trẻ bật nhảy liên tục qua các ô vòng và đọc to chữ cái h, k khi chân chạm đất.',
        game2Title: 'Về đúng nhà chữ cái h, k',
        game2Desc: 'Trẻ cầm thẻ chữ chạy về đúng ngôi nhà mang chữ h hoặc k.'
      },
      practical: {
        group1Desc: 'Dùng cúc áo, sỏi màu xếp chữ h, k.',
        group2Desc: 'Nặn chữ h, k bằng đất nặn.',
        group3Desc: 'Tô màu các bức tranh có từ chứa chữ h, k.'
      }
    };
  }

  // CÁC NHÓM KHÁC (P, Q / G, Y / S, X / V, R hoặc chữ đơn)
  const safeLettersStr = lettersStr || 'o, ô, ơ';
  const safeList = list.length > 0 ? list : ['o', 'ô', 'ơ'];
  return {
    lettersStr: safeLettersStr,
    lettersList: safeList,
    isSingleLetter: safeList.length === 1,
    strokeSummary: `Cấu tạo các nét đặc trưng của chữ cái ${safeLettersStr}`,
    individualGuides: safeList.map(ch => ({
      letter: ch,
      sampleWord: `Tranh ảnh minh họa có từ chứa chữ cái ${ch}`,
      pronunciationGuide: `Cô phát âm mẫu chuẩn âm "${ch}" rõ ràng 2 - 3 lần. Cho cả lớp, từng tổ, nhóm và cá nhân trẻ phát âm to, rõ ràng.`,
      strokeStructure: `Cấu tạo nét cơ bản chuẩn xác của chữ cái ${ch}.`,
      childStrokeResponse: `Thưa cô, chữ ${ch} được tạo nên từ các nét cơ bản ạ!`,
      fontForms: `Chữ ${ch} in hoa, chữ ${ch} in thường và chữ ${ch} viết thường.`
    })),
    comparison: {
      hasComparison: safeList.length > 1,
      similarities: `Đặc điểm cấu tạo nét tương đồng của nhóm chữ ${safeLettersStr}.`,
      differences: `Dấu hiệu nét phân biệt riêng của từng chữ cái trong nhóm ${safeLettersStr}.`,
      childCompareResponse: `Trẻ nhận xét phân biệt đúng các nét của chữ cái trong nhóm ${safeLettersStr}.`
    },
    games: {
      game1Title: `Thi xem ai nhanh tìm đúng thẻ chữ ${safeLettersStr}`,
      game1Desc: `Cô phát âm hoặc nêu cấu tạo nét, trẻ nhanh tay tìm đúng thẻ chữ cái ${safeLettersStr} trong rổ giơ lên và phát âm to rõ ràng.`,
      game2Title: `Về đúng nhà chữ cái ${safeLettersStr}`,
      game2Desc: `Trẻ cầm thẻ chữ cái vừa đi vừa hát, nghe hiệu lệnh chạy nhanh về đúng ngôi nhà mang chữ cái ${safeLettersStr} tương ứng.`
    },
    practical: {
      group1Desc: `Dùng hạt ngô, sỏi màu xếp thành chữ cái ${safeLettersStr}.`,
      group2Desc: `Nặn chữ cái ${safeLettersStr} bằng đất nặn khéo léo.`,
      group3Desc: `Tô nét chữ rỗng và gạch chân chữ cái ${safeLettersStr} trong bài thơ.`
    }
  };
}

/**
 * Soạn giáo án chuẩn TIẾT TẬP TÔ CHỮ CÁI (Chuẩn cấu trúc mô hình đổi mới theo tệp đính kèm):
 * - I. YÊU CẦU CẦN ĐẠT: Kiến thức (cấu tạo nét, tư thế ngồi, cách cầm bút 3 ngón tay phải), Kỹ năng (vận động tinh, kỹ thuật tô trùng khít, so sánh nét), Phẩm chất (kiên nhẫn cẩn thận, trách nhiệm, yêu thương, trung thực), Năng lực (tự lực, giao tiếp, hợp tác, giải quyết vấn đề), Tăng cường tiếng Việt.
 * - II. CHUẨN BỊ: Cô (phòng học đủ sáng, bảng tương tác/khung kẻ mẫu khổ lớn, thẻ chữ cái rỗng có rãnh dập nổi định vị, nhạc không lời), Trẻ (khay cát mịn/bột mì màu, vở tập tô nét chấm mờ sắc nét, bút chì 2B gọt sẵn, khăn lau ẩm), Phối hợp phụ huynh.
 * - III. CÁCH TIẾN HÀNH:
 *   1. Khởi động (3 – 4 phút): Nhạc nhẹ, trò chơi "Ngón tay khiêu vũ" khởi động khớp cổ tay và ngón tay; khám phá hộp cát mịn biến ngón tay trỏ thành bút vẽ.
 *   2. Trải nghiệm (8 – 10 phút): Chia nhóm khay cát mịn và thẻ rãnh chữ dập nổi đa giác quan; đặt câu hỏi gợi mở biến đổi chữ; tập tô khan trên không trung.
 *   3. Chia sẻ và giải thích (6 – 8 phút): Trẻ chia sẻ đường đi của nét vẽ; cô tổng hợp quy tắc trên bảng mẫu lớn; chuẩn hóa tư thế ngồi lưng thẳng và cách cầm bút bằng 3 đầu ngón tay phải; chuẩn hóa quy tắc tô từ trái sang phải, tô hết dòng trên xuống dòng dưới.
 *   4. Áp dụng – Giải quyết vấn đề (10 – 12 phút): Thử thách nhà thư pháp nhí vào vở tập tô với nhạc không lời; cô bao quát uốn nắn tư thế ngồi thẳng lưng, sửa cách cầm bút, cầm tay hướng dẫn bạn run tay.
 *   5. Mở rộng và kết thúc (2 – 3 phút): Dừng bút, chiêm ngưỡng trang viết, trẻ chia sẻ cảm nhận; cô khen ngợi sự tập trung và tư thế ngồi thẳng; dặn dò tìm chữ trên bao bì/truyện tranh ở nhà; thu dọn đồ dùng gọn gàng.
 */
export function synthesizeTapToChuCaiLessonPlan(data: any): LessonPlan {
  const lettersStr = extractTargetLetters(data.lessonName || 'o, ô, ơ');
  const lessonName = cleanText(data.lessonName || `Tập tô chữ cái ${lettersStr}`);
  const strokeDesc = getLetterStrokeDescription(lettersStr);
  const dialogue = getLetterTransformDialogue(lettersStr);
  const ageGroup = data.ageGroup || '5-6-tuoi';
  const ageText = ageGroup === '4-5-tuoi' ? '4–5 tuổi' : '5–6 tuổi';
  const timeText = ageGroup === '4-5-tuoi' ? '25–30 phút' : '30–35 phút';

  const steps = [
    {
      stepNumber: 1,
      stepTitle: 'Bước 1: Khởi động (3 – 4 phút)',
      teacherActivity: [
        `- Cô bật một bản nhạc nhẹ vui tươi, giơ hai bàn tay lên cao và vẫy gọi trẻ:`,
        `  + "Các ngón tay xinh của lớp mình hôm nay đã thức dậy chưa nhỉ? Chúng mình cùng chơi trò 'Ngón tay khiêu vũ' nào!"`,
        `- Cô cùng trẻ khởi động khớp cổ tay và các ngón tay qua bài tập ngón tay co duỗi, xoay tròn cổ tay nhẹ nhàng để các khớp ngón tay linh hoạt, mềm mại.`,
        `- Cô đưa ra một hộp cát mịn trên bàn và gợi mở bất ngờ:`,
        `  + "Hôm nay ngón tay trỏ thần kỳ của các con sẽ biến thành một chiếc bút vẽ đặc biệt. Đố bạn nào dùng ngón tay vẽ được một nét thật đẹp và tròn trĩnh trên khay cát này?"`
      ],
      childrenActivity: [
        `- Trẻ quây quần quanh cô, hào hứng đưa hai bàn tay lên đáp: + "Ngón tay thức dậy rồi ạ!"`,
        `- Trẻ thực hiện xoay cổ tay, co duỗi và đan các ngón tay nhịp nhàng theo động tác của cô.`,
        `- Trẻ mắt sáng lên, hào hứng giơ tay xung phong:`,
        `  + "Con vẽ được ạ!"`,
        `  + "Con muốn thử vẽ một nét cong thật tròn xoe!"`
      ]
    },
    {
      stepNumber: 2,
      stepTitle: 'Bước 2: Trải nghiệm (8 – 10 phút)',
      teacherActivity: [
        `- Cô chia trẻ về các nhóm nhỏ (4–5 trẻ/nhóm), mỗi nhóm có 1 khay đựng cát mịn và thẻ rãnh chữ cái ${lettersStr} dập nổi bằng bìa cứng/mica:`,
        `  + "Cô mời các con cùng chạm ngón tay vào rãnh chữ nổi và vẽ thử hình dạng chữ cái ${lettersStr} lên cát xem ngón tay chúng mình cảm nhận thế nào nhé!"`,
        `- Cô đi đến từng nhóm, quan sát trẻ thao tác, khích lệ trẻ trải nghiệm đa giác quan (xúc giác ngón tay tiếp xúc rãnh chữ và mặt cát mịn màng).`,
        `- Cô gợi mở cho từng nhóm:`,
        `  + ${dialogue.question}`,
        `- Quan sát trẻ thử nghiệm tô trên không trung:`,
        `  + "Bây giờ chúng mình cùng giơ ngón trỏ tay phải lên cao, vẽ chữ cái ${lettersStr} vào không khí xem điểm bắt đầu xuất phát từ đâu nhé!"`
      ],
      childrenActivity: [
        `- Trẻ về vị trí nhóm, dùng ngón trỏ lần theo đường rãnh dập nổi của thẻ chữ ${lettersStr}, sau đó đặt ngón tay xuống mặt cát gạt nhẹ tạo hình nét chữ.`,
        `- Trẻ trao đổi râm ran đầy hào hứng:`,
        `  + "Tớ sờ thấy rãnh này trơn tuột và uốn lượn thích quá!"`,
        `  + "Cát mát mịn quá, tớ đã vẽ được hình chữ cái lên cát rồi này!"`,
        `- ${dialogue.answer}`,
        `- Trẻ đứng thẳng, giơ ngón trỏ tay phải lên cao, lia ngón tay theo đường nét chữ ${lettersStr} từ trên xuống dưới, từ trái qua phải một cách nhịp nhàng trong không trung.`
      ]
    },
    {
      stepNumber: 3,
      stepTitle: 'Bước 3: Chia sẻ và giải thích (6 – 8 phút)',
      teacherActivity: [
        `- Cô vỗ tay nhẹ tập hợp trẻ hướng về phía bảng mẫu khổ lớn (có kẻ dòng và nét chấm mờ chuẩn nét ${lettersStr}):`,
        `  + "Vừa rồi các con đã cho ngón tay vẽ trên cát và trong không trung rất điêu luyện. Bạn nào có thể chia sẻ xem khi vẽ nét chữ ${lettersStr}, con đưa tay từ đâu đến đâu?"`,
        `- Cô lắng nghe nhiều ý kiến từ trẻ và tổng hợp:`,
        `  + "Đúng rồi, khi viết hoặc tô chữ cái ${lettersStr}, chúng ta bắt đầu từ điểm đặt bút trên cao, lia bút nắn nót theo chiều từ trên xuống dưới, từ trái sang phải để hoàn thành nét chữ."`,
        `- Cô mô phỏng cầm bút trên bảng lớn và hỏi tiếp:`,
        `  + "Muốn nét bút đi thật chuẩn mà không bị mỏi tay, chúng mình cầm bút bằng bàn tay nào và bằng mấy ngón tay?"`,
        `- Cô chuẩn hóa thao tác chuẩn mực (THỊ PHẠM MẪU):`,
        `  + Tư thế ngồi: Lưng thẳng, hai chân đặt vuông góc với sàn nhà, đầu hơi cúi, ngực không tì vào mép bàn, mắt cách mặt bàn 25–30cm, tay trái đặt nhẹ giữ mép vở.`,
        `  + Cách cầm bút: Cầm bút bằng tay phải với 3 ngón tay: ngón cái và ngón trỏ giữ hai bên thân bút, ngón giữa đỡ ở phía dưới, ngón tay cách đầu ngòi bút khoảng 2,5 cm, cán bút nghiêng nhẹ.`,
        `  + Quy tắc tô: Đặt ngòi bút đúng vào điểm chấm mờ xuất phát, rê bút từ từ trùng khít lên đường nét chấm mờ, nét tô liền mạch không đứt đoạn, không chờm ra ngoài. Tô nét chính trước, sau đó lia bút tô nét phụ (dấu mũ, nét móc...) đúng vị trí cân đối.`,
        `  + Quy tắc dòng: Tô từ trái sang phải, hoàn thành hết dòng trên rồi mới chuyển xuống dòng dưới.`
      ],
      childrenActivity: [
        `- Trẻ hướng mắt lên bảng mẫu, một số trẻ tự tin giơ tay phát biểu:`,
        `  + "Thưa cô, con đưa tay từ trên xuống dưới rồi lượn lên ạ!"`,
        `  + "Con vẽ từ trái sang phải liền mạch ạ!"`,
        `  + "Có lúc con vẽ hơi bị lệch vì gạt cát vội quá ạ."`,
        `- Trẻ quan sát tay cô và đồng thanh trả lời:`,
        `  + "Cầm bút bằng tay phải ạ!"`,
        `  + "Dùng 3 ngón tay: ngón cái, ngón trỏ với ngón giữa để giữ bút ạ!"`,
        `- Trẻ ngồi ngay ngắn trên ghế, cùng cô thị phạm lại động tác giả định:`,
        `  + Trẻ thực hiện tư thế cầm bút tượng trưng bằng 3 ngón tay của bàn tay phải.`,
        `  + Tay trái đưa ra làm động tác giữ mép trang vở phẳng phiu.`,
        `  + Tự giác chỉnh lưng thẳng đứng, không cúi sát mặt xuống bàn.`
      ]
    },
    {
      stepNumber: 4,
      stepTitle: 'Bước 4: Áp dụng – Giải quyết vấn đề (10 – 12 phút)',
      teacherActivity: [
        `- Cô mở nhạc không lời nhẹ nhàng êm dịu, trao vở tập tô và bút chì 2B đã gọt sẵn cho từng trẻ:`,
        `  + "Bây giờ, thử thách dành cho các nhà thư pháp nhí: Hãy dùng đôi mắt tinh và bàn tay khéo để tô trùng khít những dòng chữ ${lettersStr} trên trang vở này nhé!"`,
        `- Cô đi từng bàn quan sát bao quát toàn bộ lớp học:`,
        `  + Nhắc nhở những bạn ngồi chưa đúng tư thế: "Minh ơi, con ngồi thẳng lưng lên một chút để mắt không bị mỏi và bảo vệ cột sống nhé."`,
        `  + Hỗ trợ bạn cầm bút chưa chuẩn: "Bảo An thử đặt ngón giữa đỡ xuống phía dưới thân bút xem tay con có thấy nhẹ nhàng và chắc chắn hơn không?"`,
        `  + Đặt câu hỏi tương tác cho trẻ đang thực hiện: "Con đang tô chữ cái gì đấy? Điểm xuất phát con sẽ đặt bút từ đâu?"`,
        `  + Động viên trẻ tô chậm rãi, nét liền mạch, nắn nót, không nhấc bút giữa chừng khi chưa hoàn thành nét chữ.`
      ],
      childrenActivity: [
        `- Trẻ nhận vở, mở đúng trang bài tập tô chữ cái ${lettersStr}.`,
        `- Trẻ tự giác chỉnh lại ghế ngồi, lưng thẳng ngay ngắn, ngực không tì vào bàn, tay trái giữ chặt mép vở.`,
        `- Trẻ cầm bút chì 2B bằng 3 đầu ngón tay phải, đặt ngòi bút từ dấu chấm mờ đầu tiên và bắt đầu tô:`,
        `  + Trẻ tập trung cao độ, lia bút chì cẩn thận theo đường chấm nét chữ ${lettersStr}.`,
        `  + Một số trẻ gặp khó khăn khi lia bút: "Cô ơi, chữ đầu tiên con bị chờm ra ngoài một tí ạ." (Được cô khích lệ liền hít một hơi sâu và nắn nót tô chữ tiếp theo đẹp hơn).`,
        `  + Trẻ tô xong hàng chữ thứ nhất thì chuyển sang các hàng chữ tiếp theo của nhóm ${lettersStr} từ trên xuống dưới một cách kiên trì.`
      ]
    },
    {
      stepNumber: 5,
      stepTitle: 'Bước 5: Mở rộng và kết thúc (2 – 3 phút)',
      teacherActivity: [
        `- Cô ra tín hiệu gõ nhẹ nhàng: "Hết giờ rồi, cô mời các bạn đặt bút chì vào khay và cùng chiêm ngưỡng trang viết của mình nào!"`,
        `- Cô cho trẻ ngồi tại chỗ nâng nhẹ trang vở lên để cùng nhau ngắm nhìn và chia sẻ với bạn bên cạnh.`,
        `- Cô gọi 1–2 trẻ chia sẻ cảm nhận:`,
        `  + "Hôm nay con thấy ngón tay của mình tô dòng chữ nào khéo nhất? Có gặp khó khăn ở đoạn nào không?"`,
        `- Cô nhận xét chung:`,
        `  + Khen ngợi sự tập trung, nỗ lực ngồi thẳng lưng và kỹ năng cầm bút tiến bộ của cả lớp.`,
        `  + Biểu dương những bài tô nét trùng khít, trang vở sạch sẽ, phẳng phiu.`,
        `- Cô hướng dẫn trẻ đóng vở gọn gàng và dặn dò liên hệ thực tế:`,
        `  + "Về nhà, các con có thể tìm xem trên bao bì hộp sữa, quyển truyện tranh hay biển hiệu có những chữ ${lettersStr} nào và chỉ cho bố mẹ xem nhé!"`,
        `- Cô cho trẻ cùng thu dọn bút chì, xếp vở ngăn nắp vào giá góc học tập.`
      ],
      childrenActivity: [
        `- Trẻ dừng bút, đặt bút chì vào khay đựng đồ dùng ngay ngắn.`,
        `- Trẻ nâng nhẹ trang vở của mình lên ngắm nhìn và vui vẻ quay sang khoe thành quả với bạn ngồi cạnh.`,
        `- Trẻ tự tin đứng lên phát biểu:`,
        `  + "Con thấy chữ đầu tiên con tô tròn nhất, chữ tiếp theo cái móc hơi khó một tí nhưng con làm được rồi ạ!"`,
        `  + "Con không bị mỏi lưng vì hôm nay con luôn ngồi thẳng lưng ạ!"`,
        `- Trẻ chăm chú lắng nghe cô dặn dò, hào hứng với nhiệm vụ tìm chữ cái ${lettersStr} ở nhà cùng bố mẹ.`,
        `- Cả lớp cùng đứng lên, tự giác mang vở và bút về đúng kệ đồ dùng góc học tập gọn gàng, ngăn nắp.`
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Nghệ thuật (tô màu tranh và nét chữ đều đẹp); Thể chất (rèn tư thế ngồi chuẩn, vận động tinh ngón tay và cổ tay, cầm bút 3 ngón tay phải); Ngôn ngữ (phát âm chuẩn xác tên chữ cái và các từ liên quan)`),
    objectives: {
      title: 'I. YÊU CẦU CẦN ĐẠT',
      knowledge: [
        `- Trẻ nhận biết đúng cấu tạo nét và quy tắc viết/tô chữ cái ${lettersStr}: ${strokeDesc}.`,
        `- Trẻ hiểu cách phối hợp tư thế ngồi ngay ngắn (lưng thẳng, ngực không tì vào bàn) và cách cầm bút bằng 3 đầu ngón tay của bàn tay phải để tô trùng khít lên đường chấm mờ.`
      ],
      skills: [
        `- Trẻ rèn kỹ năng vận động tinh của các ngón tay và cổ tay linh hoạt, khéo léo.`,
        `- Trẻ thực hiện đúng kỹ thuật tô: đặt bút từ điểm xuất phát, tô liền mạch theo chiều mũi tên/đường chấm mờ, không chờm ra ngoài viền nét.`,
        `- Kỹ năng quan sát, so sánh dấu hiệu khác biệt giữa cách viết/tô của các chữ cái trong nhóm ${lettersStr}.`
      ],
      qualities: [
        `- Tính kiên nhẫn, cẩn thận: Trẻ tỉ mỉ tô từng nét, giữ gìn trang vở sạch đẹp, không làm quăn mép hay rách giấy.`,
        `- Trách nhiệm: Trẻ hoàn thành nhiệm vụ được giao và chủ động cất dọn bút chì, vở vào đúng nơi quy định sau khi học xong.`,
        `- Yêu thương: Trẻ biết nâng niu giữ gìn sách vở và đồ dùng học tập sạch đẹp.`,
        `- Trung thực: Thật thà, tự giác hoàn thành trang viết của chính mình.`
      ],
      competencies: [
        `- Năng lực tự lực: Trẻ tự chuẩn bị đồ dùng, tự điều chỉnh tư thế ngồi và chủ động hoàn thành trang viết của mình.`,
        `- Năng lực giao tiếp: Trẻ tự tin mô tả đường đi của nét bút, chia sẻ với cô và bạn về cảm giác khi thao tác ngón tay trên các chất liệu khác nhau.`,
        `- Năng lực hợp tác: Biết phối hợp cùng bạn trong nhóm chia sẻ khay cát, đồ dùng học tập hòa thuận.`,
        `- Năng lực giải quyết vấn đề và sáng tạo: Khéo léo điều chỉnh lực tay khi rê bút nắn nót và giải quyết khi gặp đoạn nét khó.`,
        `- Năng lực thích ứng: Nhanh chóng thích nghi với nề nếp ngồi học nghiêm túc, chuẩn bị tâm thế sẵn sàng vào lớp 1.`
      ],
      vietnameseEnhancement: [
        `- Luyện cho trẻ phát âm chuẩn xác, rõ ràng tên chữ cái ${lettersStr} và các từ ngữ liên quan.`,
        `- Rèn cho trẻ thói quen nói đủ câu, diễn đạt tự tin, mạch lạc khi mô tả đường nét của chữ cái và trả lời cô.`
      ],
      yccdCodes: ['NN2.1', 'NN3.2', 'NN4.2']
    },
    preparation: {
      teacherItems: [
        `- Phòng học đủ ánh sáng tự nhiên, bàn ghế đúng chuẩn kích thước lứa tuổi ${ageText}.`,
        `- Bảng tương tác hoặc khung viết mẫu khổ lớn có kẻ dòng/đường chấm mờ chuẩn nét chữ cái ${lettersStr}; bút dạ.`,
        `- Thẻ chữ cái rỗng ${lettersStr} bằng bìa cứng hoặc mica có gắn rãnh định vị hướng di ngón tay.`,
        `- Nhạc không lời êm dịu, âm lượng vừa phải khi trẻ thực hành.`
      ],
      childrenItems: [
        `- Khay đựng cát mịn/bột mì màu cho mỗi nhóm (4–5 trẻ/khay).`,
        `- Vở tập tô/phiếu bài tập có dòng kẻ và nét chấm mờ chữ cái ${lettersStr} sắc nét, rõ ràng cho từng trẻ.`,
        `- Bút chì 2B đã được gọt sẵn, đầu chì không quá nhọn để tránh làm rách vở (mỗi trẻ 1 bút).`,
        `- Khăn lau tay ẩm sạch sẽ cho các nhóm.`
      ],
      parentCoordination: [
        `- Nhắc phụ huynh chú ý tư thế ngồi học và cách cầm bút khi hướng dẫn trẻ tham gia các hoạt động vẽ/viết tại nhà.`
      ]
    },
    procedure: {
      title: 'III. CÁCH TIẾN HÀNH',
      steps
    },
    evaluationNotes: [
      `- Trẻ đạt tốt: Đa số trẻ ngồi đúng tư thế lưng thẳng, cầm bút chuẩn bằng 3 đầu ngón tay phải, tô nét trùng khít và giữ vở phẳng phiu, sạch đẹp.`,
      `- Trẻ cần hỗ trợ thêm: Một vài trẻ ngón tay còn run hoặc có xu hướng cúi sát đầu, cô chú ý uốn nắn thường xuyên trong các giờ học tiếp theo.`,
      `- Điều chỉnh: Tiếp tục tăng cường hoạt động vận động tinh cổ tay và ngón tay trước giờ viết để tạo tâm thế thư thái cho trẻ.`
    ]
  };
}

/**
 * Soạn giáo án chuẩn TIẾT LÀM QUEN CHỮ CÁI MỚI (LQCC):
 * Rút chữ cái từ từ trọn vẹn, phát âm mẫu, phân tích cấu tạo nét, giới thiệu các kiểu chữ (in hoa, in thường, viết thường),
 * so sánh nét chữ, tổ chức trò chơi củng cố và thực hành trải nghiệm.
 */
export function synthesizeLamQuenChuCaiLessonPlan(data: any): LessonPlan {
  const lettersStr = extractTargetLetters(data.lessonName || 'o, ô, ơ');
  const lessonName = cleanText(data.lessonName || `Làm quen chữ cái ${lettersStr}`);
  const p = getVietnameseLetterPedagogy(lettersStr);

  const steps = [
    {
      stepNumber: 1,
      stepTitle: 'Bước 1: Gây hứng thú',
      ...generateCreativeOpening(data, 'letters')
    },
    {
      stepNumber: 2,
      stepTitle: 'Bước 2: Khám phá - Trải nghiệm (Làm quen chữ cái mới)',
      teacherActivity: [
        `- Bước 2.1: Giới thiệu lần lượt và rút chữ cái cần làm quen ra khỏi từ trọn vẹn:`,
        ...p.individualGuides.map(g => `  + Cô đưa tranh ảnh "${g.sampleWord}", cho cả lớp đọc từ dưới tranh. Cô mời 1 trẻ lên tìm các chữ cái đã học, sau đó giới thiệu chữ cái mới hôm nay: "${g.letter}".`),
        `- Bước 2.2: Hướng dẫn phát âm chuẩn và luyện phát âm từng chữ cái:`,
        ...p.individualGuides.map(g => `  + Chữ "${g.letter}": ${g.pronunciationGuide}`),
        `- Bước 2.3: Quan sát và phân tích cấu tạo nét chữ:`,
        ...p.individualGuides.map(g => `  + Chữ "${g.letter}": Cô cho trẻ tri giác (sờ đường nét rỗng, dùng ngón tay trỏ vẽ trong không gian). Cô hỏi: "Bạn nào tinh mắt cho cô biết chữ ${g.letter} được tạo nên từ những nét gì?". Cô chính xác hóa: ${g.strokeStructure}`),
        `- Bước 2.4: Giới thiệu các kiểu chữ (in hoa, in thường, viết thường):`,
        ...p.individualGuides.map(g => `  + Cô giới thiệu các kiểu chữ của chữ "${g.letter}": ${g.fontForms} (tuy cấu tạo và cách viết khác nhau nhưng đều phát âm giống nhau là "${g.letter}").`),
        ...(p.comparison.hasComparison ? [
          `- Bước 2.5: So sánh điểm giống nhau và khác nhau giữa các chữ cái:`,
          `  + Điểm giống nhau: ${p.comparison.similarities}`,
          `  + Điểm khác nhau: ${p.comparison.differences}`
        ] : [])
      ],
      childrenActivity: [
        `- Trẻ quan sát tranh ảnh sinh động, đọc từ trọn vẹn và 1 bạn lên bảng tìm chữ cái theo hướng dẫn của cô.`,
        ...p.individualGuides.map(g => `- Trẻ chú ý quan sát khẩu hình miệng của cô; cả lớp, từng tổ và từng cá nhân hào hứng luyện phát âm to, rõ ràng chữ "${g.letter}".`),
        ...p.individualGuides.map(g => `- Trẻ giơ ngón trỏ vẽ chữ "${g.letter}" trong không gian và tự tin trả lời: + "${g.childStrokeResponse}"`),
        `- Trẻ chăm chú quan sát các kiểu chữ in hoa, in thường, viết thường và đồng thanh nhắc lại tên chữ cái.`,
        ...(p.comparison.hasComparison ? [
          `- Trẻ quan sát kỹ và hào hứng giơ tay phát biểu: + "${p.comparison.childCompareResponse}"`
        ] : [])
      ]
    },
    {
      stepNumber: 3,
      stepTitle: 'Bước 3: Chia sẻ - Thảo luận (Trò chơi củng cố chữ cái)',
      teacherActivity: [
        `- Trò chơi 1: "${p.games.game1Title}":`,
        `  + ${p.games.game1Desc}`,
        `- Trò chơi 2: "${p.games.game2Title}":`,
        `  + ${p.games.game2Desc}`,
        `- Cô tổ chức cho trẻ chơi sôi nổi 2 - 3 lần đổi thẻ chữ cho nhau, cô bao quát, kiểm tra và động viên trẻ kịp thời.`
      ],
      childrenActivity: [
        `- Trẻ nhanh nhẹn tìm đúng thẻ chữ cái ${p.lettersStr} trong rổ giơ lên cao và phát âm to, rõ ràng.`,
        `- Trẻ hào hứng cầm thẻ chữ vừa đi vừa hát vòng tròn quanh lớp theo giai điệu vui tươi.`,
        `- Khi nghe hiệu lệnh "Về đúng nhà", trẻ quan sát và chạy thật nhanh về đúng ngôi nhà mang chữ cái ${p.lettersStr} trùng khớp với thẻ chữ trên tay.`,
        `- Trẻ vui vẻ đổi thẻ chữ cho bạn để tiếp tục lượt chơi sau.`
      ]
    },
    {
      stepNumber: 4,
      stepTitle: 'Bước 4: Vận dụng - Mở rộng (Thực hành trải nghiệm với chữ cái)',
      teacherActivity: [
        `- Hoạt động thực hành: Cho trẻ về 3 nhóm trải nghiệm sáng tạo với chữ cái ${p.lettersStr}:`,
        `  + Nhóm 1: ${p.practical.group1Desc}`,
        `  + Nhóm 2: ${p.practical.group2Desc}`,
        `  + Nhóm 3: ${p.practical.group3Desc}`,
        `- Cô hướng dẫn tư thế ngồi ngay ngắn, thẳng lưng, không tì ngực vào bàn.`,
        `- Cô đi bao quát các nhóm, động viên và cầm tay hỗ trợ những trẻ còn lúng túng.`
      ],
      childrenActivity: [
        `- Trẻ vui vẻ về nhóm thực hành đã lựa chọn.`,
        `- Nhóm 1 khéo léo dùng ngón tay xếp các hạt thành hình chữ cái ${p.lettersStr} ngay ngắn trên bảng.`,
        `- Nhóm 2 lăn dài đất nặn, khéo léo uốn nặn tạo hình chữ cái ${p.lettersStr}.`,
        `- Nhóm 3 tập trung dùng bút màu tô nét chữ rỗng hoặc gạch chân đúng các chữ cái ${p.lettersStr} trong bài thơ.`,
        `- Trẻ hào hứng trao đổi và khoe sản phẩm sáng tạo cùng các bạn trong nhóm.`
      ]
    },
    {
      stepNumber: 5,
      stepTitle: 'Bước 5: Đánh giá - Điều chỉnh (Nhận xét và kết thúc)',
      teacherActivity: [
        `- Cô tập trung trẻ, tuyên dương tinh thần học tập hăng hái của cả lớp trong giờ học chữ cái ${p.lettersStr}.`,
        `- Khen ngợi những trẻ phát âm chuẩn xác, tìm thẻ chữ nhanh và khéo léo tạo hình chữ cái ${p.lettersStr}.`,
        `- Nhắc nhở trẻ về nhà tìm chữ cái ${p.lettersStr} trên sách báo, lịch treo tường, bao bì hộp bánh để đọc cho ông bà, bố mẹ nghe.`,
        `- Cho cả lớp hát một bài hát vui tươi về chữ cái và thu dọn đồ dùng học tập gọn gàng.`
      ],
      childrenActivity: [
        `- Trẻ chú ý lắng nghe cô nhận xét và vui mừng khi được cô khen ngợi.`,
        `- Trẻ tự hào về sản phẩm chữ cái ${p.lettersStr} của mình và đồng thanh: + "Về nhà con sẽ đọc chữ cái ${p.lettersStr} cho bố mẹ nghe ạ!"`,
        `- Trẻ cùng cô cất dọn thẻ chữ, bảng con và đồ dùng học tập ngăn nắp đúng nơi quy định.`
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Âm nhạc (Hát bài hát vui nhộn về bảng chữ cái); Vận động (Trò chơi chạy về đúng nhà chữ cái ${p.lettersStr}); Giáo dục thẩm mỹ (Xếp chữ cái bằng hạt màu, nặn chữ cái)`),
    objectives: {
      title: 'I. MỤC TIÊU',
      knowledge: [
        `- Trẻ nhận biết đúng mặt chữ, phát âm to, rõ ràng và chuẩn xác các chữ cái: ${p.lettersStr}.`,
        `- Trẻ nắm vững cấu tạo nét đặc trưng của từng chữ cái trong bài học: ${p.strokeSummary}.`,
        `- Trẻ phân biệt và gọi đúng tên các kiểu chữ: chữ in hoa, in thường và viết thường của nhóm chữ ${p.lettersStr}.`,
        ...(p.comparison.hasComparison ? [
          `- Trẻ phân biệt được điểm giống nhau và khác nhau giữa các chữ cái: ${p.comparison.similarities} ${p.comparison.differences}.`
        ] : [])
      ],
      skills: [
        `- Rèn kỹ năng phát âm to, rõ ràng, không nói ngọng, không nuốt âm khi phát âm các chữ cái ${p.lettersStr}.`,
        `- Rèn kỹ năng quan sát, tri giác, nhận biết nhanh các chữ cái ${p.lettersStr} trong từ trọn vẹn và môi trường chữ xung quanh lớp.`,
        `- Kỹ năng so sánh, phân biệt cấu tạo nét và dấu phụ của các chữ cái trong nhóm ${p.lettersStr}.`,
        `- Rèn sự khéo léo của các ngón tay qua hoạt động xếp hột hạt, nặn đất hoặc tô nét tạo hình chữ cái ${p.lettersStr}.`
      ],
      qualities: [
        `- Yêu thương: Hào hứng tìm kiếm và thêm yêu nét chữ tiếng Việt, biết gìn giữ đồ dùng học tập sạch đẹp.`,
        `- Tự tin: Tự tin phát âm to, rõ ràng trước cô và các bạn; mạnh dạn xung phong lên bảng tìm chữ cái ${p.lettersStr}.`,
        `- Trách nhiệm: Tập trung chú ý trong giờ học, tích cực tham gia các hoạt động tập thể cùng nhóm bạn.`,
        `- Trung thực: Thật thà trong vui chơi và học tập, tôn trọng luật chơi của các trò chơi chữ cái.`
      ],
      competencies: [
        `- Năng lực giao tiếp: Phát âm chuẩn xác, rõ ràng chữ cái ${p.lettersStr}, tự tin đối thoại và sử dụng từ ngữ mạch lạc.`,
        `- Năng lực hợp tác: Phối hợp vui vẻ cùng bạn trong các trò chơi chữ cái, hỗ trợ bạn tìm và ghép đúng thẻ chữ ${p.lettersStr}.`,
        `- Năng lực tự lực: Tự giác tham gia xếp chữ, nặn chữ và kiên trì tìm kiếm chữ cái ${p.lettersStr} trong sách báo, tranh ảnh.`,
        `- Năng lực giải quyết vấn đề và sáng tạo: Nhanh nhẹn nhận diện chữ cái trong từ và sáng tạo cách tạo hình chữ cái ${p.lettersStr} bằng hột hạt, đất nặn.`,
        `- Năng lực thích ứng: Tập trung chú ý theo hiệu lệnh, điều chỉnh phản xạ nhanh nhẹn khi tham gia trò chơi chữ cái.`
      ],
      vietnameseEnhancement: [
        `- Luyện phát âm chuẩn xác, rõ ràng các chữ cái ${p.lettersStr} và các từ trọn vẹn chứa chữ cái trong bài học.`,
        `- Rèn cho trẻ khả năng nói tròn câu, diễn đạt mạch lạc khi trả lời cô.`
      ],
      yccdCodes: ['NN1.1', 'NN2.1', 'NN3.2']
    },
    preparation: {
      teacherItems: [
        `- Tranh minh họa có từ chứa chữ cái ${p.lettersStr} (${p.individualGuides.map(g => g.sampleWord).join(', ')}).`,
        `- Thẻ chữ cái cỡ lớn ${p.lettersStr} của cô (gồm chữ in hoa, in thường, viết thường), các nét chữ rời để ghép chữ.`,
        `- Ngôi nhà chữ cái ${p.lettersStr} phục vụ trò chơi vận động.`,
        `- Nhạc các bài hát về chữ cái vui nhộn.`
      ],
      childrenItems: [
        `- Mỗi trẻ một rổ gồm các thẻ chữ cái ${p.lettersStr}, hột hạt/đất nặn, bảng con.`,
        `- Phiếu bài tập/tranh vẽ có chữ cái ${p.lettersStr} rỗng hoặc bài thơ để gạch chân chữ.`
      ],
      parentCoordination: [
        `- Không yêu cầu`
      ]
    },
    procedure: {
      title: 'III. TỔ CHỨC HOẠT ĐỘNG',
      steps
    },
    evaluationNotes: [
      `- Trẻ đạt tốt: Đa số trẻ nhận biết mặt chữ nhanh, phát âm chuẩn xác và nắm vững cấu tạo nét chữ ${p.lettersStr}.`,
      `- Trẻ cần hỗ trợ thêm: Một số trẻ phát âm còn ngọng hoặc chưa phân biệt rõ các kiểu chữ, cô chú ý kèm cặp thêm trong giờ hoạt động chiều.`,
      `- Điều chỉnh: Đa dạng hóa các trò chơi tương tác với chữ cái ${p.lettersStr} để trẻ thêm hào hứng.`
    ]
  };
}

/**
 * Dispatcher chính cho lĩnh vực Chữ cái:
 * - Tự động nhận diện bài 'Tập tô' -> gọi synthesizeTapToChuCaiLessonPlan
 * - Tự động nhận diện bài 'Làm quen chữ cái' -> gọi synthesizeLamQuenChuCaiLessonPlan
 */
export function synthesizeChuCaiLessonPlan(data: any): LessonPlan {
  const letterType = detectLetterLessonType(data.lessonName, data.activityType, data.activityTypeLabel);
  if (letterType === 'tap-to') {
    return synthesizeTapToChuCaiLessonPlan(data);
  }
  return synthesizeLamQuenChuCaiLessonPlan(data);
}

// =========================================================================
// 4. LÀM QUEN VĂN HỌC (LITERATURE - THƠ / TRUYỆN)
// =========================================================================
export function synthesizeVanHocLessonPlan(data: any): LessonPlan {
  const rawLesson = cleanText(data.lessonName || 'Thơ: Bé làm bao nhiêu nghề');
  const isTruyen = /truyện|kể chuyện|sự tích|cổ tích/i.test(rawLesson);
  const lessonName = rawLesson;
  const isGhep = data.ageGroup === 'lop-ghep';

  const steps = isTruyen ? [
    {
      stepNumber: 1,
      stepTitle: '1. Khởi động và gây hứng thú',
      ...generateCreativeOpening(data, 'literature')
    },
    {
      stepNumber: 2,
      stepTitle: '2. Cô kể chuyện diễn cảm',
      teacherActivity: [
        `- Lần 1: Cô kể diễn cảm toàn bộ câu chuyện bằng cử chỉ, điệu bộ, ánh mắt và ngữ điệu giọng nói phù hợp với tính cách của từng nhân vật trong truyện (không dùng tranh).`,
        `- Sau lần 1, cô hỏi trẻ tên câu chuyện vừa nghe.`,
        `- Lần 2: Cô kể chuyện diễn cảm kết hợp với tranh minh họa/sa bàn hoặc video hoạt hình sinh động để làm nổi bật bối cảnh và diễn biến câu chuyện.`
      ],
      childrenActivity: [
        '- Trẻ ngồi ngay ngắn, chăm chú lắng nghe cô kể chuyện, đắm chìm vào thế giới cổ tích.',
        `- Trẻ trả lời tên câu chuyện sau lần kể thứ nhất: + "Thưa cô, câu chuyện ${lessonName} ạ!"`,
        '- Trẻ hào hứng quan sát các hình ảnh minh họa sống động trên sa bàn ở lần kể thứ hai.'
      ]
    },
    {
      stepNumber: 3,
      stepTitle: '3. Đàm thoại, trích dẫn và làm rõ nội dung câu chuyện',
      teacherActivity: [
        `- Cô đặt hệ thống câu hỏi đàm thoại theo tiến trình cốt truyện:`,
        `  + "Trong câu chuyện có những nhân vật nào?"`,
        `  + "Điều gì đã xảy ra với nhân vật ở phần đầu câu chuyện?"`,
        `  + "Khi gặp khó khăn, nhân vật đã làm gì và nói những lời gì?"`,
        `  + "Kết thúc câu chuyện ra sao? Con thích nhân vật nào nhất? Vì sao?"`,
        `- Cô trích dẫn lời thoại tiêu biểu của nhân vật để làm sáng tỏ các tình tiết.`,
        `- Giảng giải từ khó hoặc từ láy trong câu chuyện để mở rộng vốn từ cho trẻ.`,
        `- Giáo dục bài học đạo đức: giáo dục lòng nhân ái, sự biết ơn, dũng cảm, biết giúp đỡ bạn bè và vâng lời ông bà cha mẹ.`
      ],
      childrenActivity: [
        '- Trẻ hăng hái giơ tay phát biểu trả lời các câu hỏi về cốt truyện.',
        `- Trẻ nêu tên các nhân vật và kể lại hành động của nhân vật: + "Bạn ấy rất tốt bụng và biết giúp đỡ mọi người ạ!"`,
        '- Trẻ lắng nghe cô giải thích từ khó và ghi nhớ bài học ý nghĩa từ câu chuyện.'
      ]
    },
    {
      stepNumber: 4,
      stepTitle: '4. Trẻ tham gia kể lại chuyện hoặc đóng kịch theo vai',
      teacherActivity: [
        `- Cô là người dẫn truyện, khuyến khích trẻ cùng nhắc lại lời thoại quan trọng của các nhân vật.`,
        `- Cô cho một nhóm trẻ lên đội mũ nhân vật, nhập vai diễn lại một trích đoạn tiêu biểu của câu chuyện.`,
        `- Cô hướng dẫn trẻ thể hiện ngữ điệu, nét mặt và hành động đặc trưng của nhân vật.`
      ],
      childrenActivity: [
        '- Trẻ hào hứng nhắc lại lời thoại quen thuộc của nhân vật cùng cô.',
        '- Các bạn đóng kịch tự tin lên sân khấu thể hiện nét mặt và cử chỉ của nhân vật.',
        '- Cả lớp cổ vũ nhiệt tình cho các diễn viên nhí.'
      ]
    },
    {
      stepNumber: 5,
      stepTitle: '5. Nhận xét và kết thúc',
      teacherActivity: [
        `- Cô nhận xét tiết học, khen ngợi sự tập trung lắng nghe và khả năng nhập vai xuất sắc của trẻ.`,
        `- Nhắc nhở trẻ luôn ghi nhớ và học tập theo những phẩm chất tốt đẹp của các nhân vật ngoan trong truyện.`,
        `- Cho trẻ hát một bài hát vui tươi kết thúc hoạt động.`
      ],
      childrenActivity: [
        '- Trẻ vui vẻ lắng nghe lời khen ngợi của cô.',
        '- Trẻ cùng cô hát vang bài hát kết thúc giờ học văn học.'
      ]
    }
  ] : [
    // BÀI THƠ
    {
      stepNumber: 1,
      stepTitle: '1. Khởi động và gây hứng thú',
      ...generateCreativeOpening(data, 'literature')
    },
    {
      stepNumber: 2,
      stepTitle: '2. Cô đọc thơ diễn cảm',
      teacherActivity: [
        `- Lần 1: Cô đọc thơ diễn cảm toàn bài, kết hợp cử chỉ điệu bộ và ánh mắt trìu mến (thể hiện đúng nhịp điệu bài thơ).`,
        `- Cô hỏi lại trẻ tên bài thơ và tên tác giả.`,
        `- Lần 2: Cô đọc thơ kết hợp hình ảnh minh họa trên slide hoặc tranh thơ sinh động.`
      ],
      childrenActivity: [
        '- Trẻ ngồi ngay ngắn, chăm chú lắng nghe cô đọc thơ.',
        `- Trẻ nhắc lại tên bài thơ và tên tác giả: + "Bài thơ ${lessonName} ạ!"`,
        '- Trẻ ngắm nhìn các hình ảnh minh họa tương ứng với từng câu thơ ở lần đọc thứ hai.'
      ]
    },
    {
      stepNumber: 3,
      stepTitle: '3. Trích dẫn, đàm thoại và giải thích từ khó',
      teacherActivity: [
        `- Cô đọc từng đoạn thơ, trích dẫn nội dung và đặt câu hỏi gợi mở cho trẻ:`,
        `  + "Đoạn thơ vừa rồi nhắc đến hình ảnh gì?"`,
        `  + "Những câu thơ nào miêu tả vẻ đẹp của...?"`,
        `  + "Tác giả muốn nhắn gửi chúng mình điều gì qua bài thơ?"`,
        `- Cô giải thích các từ khó, từ láy tượng thanh, tượng hình trong bài thơ bằng lời giải thích mộc mạc, gần gũi.`,
        `- Giáo dục trẻ tình yêu quê hương, gia đình, thầy cô, bạn bè gắn với nội dung bài thơ.`
      ],
      childrenActivity: [
        '- Trẻ sôi nổi giơ tay trả lời các câu hỏi đàm thoại của cô.',
        '- Trẻ đọc lại những câu thơ hay có chứa từ khó vừa được giải thích.',
        '- Trẻ hiểu được ý nghĩa cao đẹp mà bài thơ muốn truyền tải.'
      ]
    },
    {
      stepNumber: 4,
      stepTitle: '4. Dạy trẻ đọc thơ diễn cảm',
      teacherActivity: [
        `- Cô cho cả lớp đọc thơ cùng cô từ đầu đến cuối 2 - 3 lần (rèn ngắt nghỉ đúng nhịp thơ).`,
        `- Cho từng tổ thi đua nhau đọc thơ diễn cảm.`,
        `- Cho nhóm bạn trai, nhóm bạn gái đọc đối đáp nối tiếp theo cử chỉ tay của cô.`,
        `- Mời cá nhân trẻ lên đọc thơ diễn cảm trước lớp (cô sửa ngữ điệu, sửa ngọng cho trẻ).`,
        `- Cho cả lớp đọc thơ nâng cao (đọc thơ to - nhỏ, đọc nối tiếp theo hiệu lệnh).`
      ],
      childrenActivity: [
        '- Cả lớp đọc thơ to, rõ ràng, đúng nhịp cùng cô.',
        '- Từng tổ hào hứng thi đua thể hiện giọng đọc thơ diễn cảm.',
        '- Nhóm bạn trai, bạn gái phối hợp đọc thơ đối đáp nhịp nhàng.',
        '- Cá nhân trẻ tự tin lên đọc thơ trước các bạn với ngữ điệu ngọt ngào.'
      ]
    },
    {
      stepNumber: 5,
      stepTitle: '5. Củng cố và kết thúc',
      teacherActivity: [
        `- Cho cả lớp cùng ngâm thơ hoặc vận động minh họa nhẹ nhàng theo nhịp điệu của bài thơ.`,
        `- Cô nhận xét tiết học, tuyên dương giọng đọc diễn cảm của cả lớp.`,
        `- Khuyến khích trẻ về nhà đọc bài thơ này cho ông bà, cha mẹ cùng nghe.`
      ],
      childrenActivity: [
        '- Trẻ vừa đọc thơ vừa làm động tác minh họa nhẹ nhàng, uyển chuyển.',
        '- Trẻ vui vẻ đón nhận lời khen ngợi của cô và cất dọn chỗ ngồi ngăn nắp.'
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Âm nhạc (Vận động theo nhịp điệu bài thơ/bài hát chủ đề); Tạo hình (Vẽ hoặc tô màu nhân vật trong truyện/hình ảnh bài thơ); Giáo dục cảm xúc và đạo đức`),
    objectives: {
      title: 'I. Mục tiêu',
      knowledge: [
        `- Trẻ nhớ tên tác phẩm: ${lessonName}, nhớ tên tác giả.`,
        `- Trẻ hiểu nội dung chính của bài thơ/câu chuyện, nhớ tên các nhân vật hoặc những hình ảnh thơ tiêu biểu.`,
        `- Trẻ hiểu ý nghĩa nhân văn và bài học giáo dục sâu sắc qua tác phẩm.`
      ],
      skills: [
        `- Rèn kỹ năng đọc thơ diễn cảm, ngắt nghỉ đúng nhịp điệu / kỹ năng lắng nghe và ghi nhớ diễn biến câu chuyện.`,
        `- Phát triển ngôn ngữ mạch lạc, rèn kỹ năng trả lời trọn câu và biết thể hiện cảm xúc qua giọng nói.`,
        `- Rèn sự tự tin khi biểu diễn đọc thơ hoặc đóng kịch trước đám đông.`
      ],
      qualities: [
        `- Yêu thương: Biết đồng cảm, yêu thương và giúp đỡ mọi người xung quanh.`,
        `- Tự tin: Mạnh dạn thể hiện giọng đọc thơ/nhập vai nhân vật trước lớp.`,
        `- Trách nhiệm: Biết vâng lời người lớn, chăm chỉ rèn luyện bản thân theo gương tốt trong truyện.`
      ],
      competencies: [
        `- Năng lực giao tiếp: Diễn đạt rõ ràng, truyền cảm, tự tin đọc thơ/kể chuyện và trả lời câu hỏi đàm thoại về tác phẩm.`,
        `- Năng lực hợp tác: Biết lắng nghe bạn, phối hợp nhịp nhàng khi đọc thơ nối tiếp hoặc phân vai đóng kịch cùng nhóm bạn.`,
        `- Năng lực tự lực: Chủ động bộc lộ cảm xúc, tự tin thể hiện giọng điệu và cử chỉ của nhân vật trước tập thể lớp.`,
        `- Năng lực giải quyết vấn đề và sáng tạo: Cảm nhận vẻ đẹp ngôn từ, liên hệ thực tế và sáng tạo ngữ điệu hoặc kết thúc mới cho câu chuyện.`,
        `- Năng lực thích ứng: Nhận biết hành vi tốt - xấu của nhân vật, điều chỉnh hành vi của bản thân theo bài học giáo dục trong tác phẩm.`
      ],
      yccdCodes: ['NN2.2', 'NN3.1', 'TM2.1']
    },
    preparation: {
      teacherItems: [
        `- Tranh minh họa bài thơ/truyện hoặc sa bàn, rối tay, slide trình chiếu hình ảnh sống động.`,
        `- Nhạc nền êm dịu phục vụ việc đọc thơ/kể chuyện và mũ nhân vật cho trẻ đóng kịch.`
      ],
      childrenItems: [
        `- Tâm thế sẵn sàng, trang phục gọn gàng, mũ hóa trang nhân vật (nếu có).`
      ],
      parentCoordination: [
        `- Khuyến khích cha mẹ dành 15 phút mỗi tối đọc truyện, đọc thơ cho con nghe trước giờ đi ngủ.`
      ]
    },
    procedure: {
      title: 'III. Tiến hành hoạt động',
      steps
    },
    evaluationNotes: [
      `- Trẻ đạt tốt: Đa số trẻ thuộc bài thơ/nhớ truyện, đọc thơ diễn cảm và trả lời đúng trọng tâm các câu hỏi.`,
      `- Trẻ cần hỗ trợ thêm: Một số trẻ còn nhút nhát hoặc ngọng từ khó, cô tiếp tục rèn thêm trong các giờ sinh hoạt chiều.`,
      `- Đổi mới: Sử dụng thêm đạo cụ sân khấu hóa để kích thích khả năng diễn xuất của trẻ.`
    ]
  };
}

// =========================================================================
// 5. HOẠT ĐỘNG ÂM NHẠC (MUSIC)
// =========================================================================
export function synthesizeAmNhacLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'Dạy hát: Cháu yêu cô chú công nhân');
  const isGhep = data.ageGroup === 'lop-ghep';
  const isNhaTre = data.ageGroup === '18-24-thang' || data.ageGroup === '24-36-thang';
  const musicBranch = detectMusicBranch(lessonName, data.description);
  const isMovement = musicBranch === 'movement';
  const isDance = /múa|minh\s*họa/i.test(lessonName);
  const isClappingNhip = /theo\s*nhịp/i.test(lessonName);
  const isClappingPhach = /theo\s*phách/i.test(lessonName);
  const isClappingTietTau = /tiết\s*tấu/i.test(lessonName);

  // CHUYÊN BIỆT CHO NHÀ TRẺ (24-36 THÁNG):
  // Trẻ 24-36 tháng phát triển vận động âm nhạc qua bắt chước trực quan, câu ngắn 2-3 từ,
  // cô làm mẫu âu yếm, cầm tay bé vỗ nhịp / múa đơn giản, không chia tổ hay thi đua phức tạp.
  if (isNhaTre) {
    const nhaTreMovementTitle = isDance
      ? 'Bước 2: Khám phá - Trải nghiệm (Nội dung trọng tâm: Dạy múa minh họa theo nhạc)'
      : 'Bước 2: Khám phá - Trải nghiệm (Nội dung trọng tâm: Dạy vận động vỗ tay theo nhạc)';

    const nhaTreTeacherStep2 = isDance
      ? [
          `- Bước 2.1: Cô làm mẫu múa minh họa theo bài hát "${lessonName}":`,
          `  + Lần 1: Cô múa trọn vẹn kết hợp hát, nét mặt tươi vui rạng rỡ, ánh mắt âu yếm nhìn trẻ; động tác tay chân mềm mại, đơn giản và gần gũi với trẻ nhà trẻ (vẫy tay, cuộn hai bàn tay xinh, nhún chân tại chỗ).`,
          `  + Lần 2: Cô múa mẫu chậm rãi từng câu hát, kết hợp lời nói ngắn gọn gợi mở để trẻ bắt chước: "Bé giơ tay đón nắng", "Bé nhún chân nhịp nhàng", "Bé quay một vòng vui vẻ".`,
          `- Bước 2.2: Dạy trẻ tập múa theo cô:`,
          `  + Cả lớp đứng quanh cô cùng tập múa từng động tác theo lời ca 2 - 3 lần (cô khuyến khích trẻ nhún nhảy và cử động tay chân vui tươi).`,
          `  + Cô đến từng nhóm nhỏ 2 - 3 trẻ, ân cần cầm nhẹ tay từng bé uốn nắn động tác cuộn tay, lắc lư theo điệu nhạc.`,
          `  + Động viên từng bé còn rụt rè tự tin đứng múa cùng cô và các bạn, vỗ về khích lệ bé kịp thời.`
        ]
      : [
          `- Bước 2.1: Cô làm mẫu vận động vỗ tay theo bài hát "${lessonName}":`,
          `  + Lần 1: Cô vừa hát vừa vỗ tay mẫu trọn vẹn toàn bài thật vui tươi, dứt khoát và nhịp nhàng (vỗ hai bàn tay xinh vào nhau theo nhịp tiếng hát).`,
          `  + Lần 2: Cô làm mẫu chậm rãi, vừa làm vừa hướng dẫn bé: Bé vỗ tay vào nhau theo tiếng hát "Vỗ - mở, vỗ - mở", thật đều và nhẹ nhàng.`,
          `- Bước 2.2: Dạy trẻ tập vỗ tay theo nhạc:`,
          `  + Cả lớp cùng đứng quây quần vỗ tay theo nhịp bài hát cùng cô 2 - 3 lần không nhạc rồi kết hợp nhạc đệm vui nhộn.`,
          `  + Cô đến bên từng trẻ, nhẹ nhàng cầm hai bàn tay bé vỗ nhịp theo câu hát: "Vỗ - mở, vỗ - mở", sửa sai nhịp cho bé bằng cử chỉ âu yếm.`,
          `  + Cô phát cho trẻ xắc xô nhỏ / trống lắc nhỏ để trẻ hào hứng lắc tay theo nhịp điệu rộn rã của bài hát.`
        ];

    const nhaTreChildrenStep2 = isDance
      ? [
          '- Trẻ tròn xoe mắt chăm chú ngắm nhìn cô múa mẫu, ánh mắt thích thú dõi theo từng cử chỉ đáng yêu của cô.',
          '- Cả lớp cùng đứng lên lắc lư người, nhún chân và cuộn hai bàn tay xinh xắn múa theo cô.',
          '- Trẻ vui mừng khi được cô cầm tay hướng dẫn động tác múa, tự tin cười tươi biểu diễn cùng bạn.'
        ]
      : [
          '- Trẻ chú ý quan sát cô vỗ tay mẫu và hào hứng đưa hai bàn tay xinh xắn ra sẵn sàng.',
          '- Cả lớp cùng vỗ tay giòn giã theo nhịp bắt của cô trong tiếng hát vui tươi.',
          '- Từng bé rạng rỡ cười vui khi được cô âu yếm cầm tay vỗ nhịp và hào hứng lắc xắc xô nhỏ theo nhạc.'
        ];

    const nhaTreSteps = [
      {
        stepNumber: 1,
        stepTitle: 'Bước 1: Gây hứng thú',
        teacherActivity: [
          `- Cô mở một đoạn giai điệu âm nhạc rộn rã, âu yếm vẫy tay gọi trẻ: + "Các bé ơi, lại đây cùng cô lắng nghe âm thanh vui tươi nào!"`,
          `- Cô tạo bất ngờ với chiếc hộp quà âm nhạc xinh xắn (hoặc bạn búp bê biết nhảy múa), dẫn dắt trẻ vào bài học âm nhạc "${lessonName}".`
        ],
        childrenActivity: [
          '- Trẻ vui tươi chạy ùa lại quây quần bên cô giáo, ánh mắt háo hức ngắm nhìn bạn búp bê và hộp quà xinh.',
          '- Trẻ mỉm cười phấn khởi, hào hứng chuẩn bị tham gia giờ học âm nhạc cùng cô.'
        ]
      },
      {
        stepNumber: 2,
        stepTitle: nhaTreMovementTitle,
        teacherActivity: nhaTreTeacherStep2,
        childrenActivity: nhaTreChildrenStep2
      },
      {
        stepNumber: 3,
        stepTitle: 'Bước 3: Chia sẻ - Thảo luận',
        teacherActivity: [
          `- Cô trò chuyện âu yếm cùng trẻ: + "Hôm nay các con được cô dạy múa / vỗ tay theo bài hát gì nhỉ?", + "Các con có thấy vui không nào?"`,
          `- Cô ôm từng bé vào lòng, vuốt tóc khen ngợi: + "Hôm nay bé nào của cô cũng múa đẹp, vỗ tay thật là giỏi!"`
        ],
        childrenActivity: [
          `- Trẻ tươi cười bập bẹ trả lời cô: + "Bài ${lessonName} ạ!", + "Con thích lắm ạ!"`,
          '- Trẻ rạng rỡ đón nhận lời khen và cử chỉ yêu thương ấm áp từ cô giáo.'
        ]
      },
      {
        stepNumber: 4,
        stepTitle: 'Bước 4: Vận dụng - Mở rộng',
        teacherActivity: [
          `- Hoạt động kết hợp: Nghe hát bài hát êm dịu, tình cảm gắn liền với chủ đề:`,
          `  + Cô hát tặng các bé nghe bài hát bằng giọng hát trong trẻo, ngọt ngào và dạt dào cảm xúc.`,
          `  + Cô mời các bé cùng đứng dậy đung đưa người, lắc lư theo điệu nhạc cùng cô.`,
          `- Trò chơi âm nhạc đơn giản: "Bé lắng nghe âm thanh" (Cô lắc xắc xô ở các phía, đố bé phát hiện tiếng xắc xô reo ở đâu).`
        ],
        childrenActivity: [
          '- Trẻ ngồi ngoan quây quần bên cô, chăm chú lắng nghe cô hát tặng bài hát.',
          '- Trẻ đứng lên đung đưa người nhẹ nhàng, nhoẻn miệng cười theo điệu nhạc.',
          '- Trẻ hào hứng chỉ tay về phía có tiếng xắc xô reo vui mừng.'
        ]
      },
      {
        stepNumber: 5,
        stepTitle: 'Bước 5: Đánh giá - Điều chỉnh',
        teacherActivity: [
          `- Cô nhận xét, tuyên dương cả lớp hôm nay bạn nào cũng ngoan, múa dẻo và vỗ tay theo nhạc rất giỏi.`,
          `- Cô hướng dẫn trẻ cất nhạc cụ xắc xô vào rổ gọn gàng và nhẹ nhàng chuyển sang hoạt động tiếp theo.`
        ],
        childrenActivity: [
          '- Trẻ vui vẻ vỗ tay reo mừng đón nhận lời khen của cô giáo.',
          '- Trẻ tự giác cùng cô cất xắc xô gọn gàng và nhẹ nhàng đi rửa tay sạch sẽ.'
        ]
      }
    ];

    return {
      ...createBaseLessonPlan(data, lessonName, `Phát triển thể chất (Vận động theo tiết tấu nhịp nhàng); Phát triển ngôn ngữ (Bập bẹ từ ngắn theo lời ca); Giáo dục thẩm mỹ (Cảm thụ giai điệu vui tươi)`),
      domain: 'music',
      objectives: {
        title: 'I. MỤC TIÊU',
        knowledge: [
          `- Trẻ nhận biết tên bài hát, nhớ bài vận động / múa: "${lessonName}".`,
          `- Trẻ cảm nhận được giai điệu vui tươi, rộn rã của bài hát và bước đầu biết bắt chước động tác vận động theo nhạc (múa / vỗ tay theo nhịp).`,
          `- Trẻ thích thú lắng nghe cô hát và hứng thú tham gia trò chơi âm nhạc đơn giản.`
        ],
        skills: [
          `- Rèn kỹ năng bắt chước vận động nhịp nhàng: cuộn tay, vẫy tay, nhún chân hoặc vỗ hai bàn tay vào nhau theo nhịp bài hát.`,
          `- Phát triển thính giác âm nhạc, khả năng phản xạ nhanh với âm thanh và nhịp điệu vui nhộn.`,
          `- Rèn cho trẻ sự mạnh dạn, tự tin thể hiện cảm xúc âm nhạc trước cô và các bạn.`
        ],
        qualities: [
          `- Tự tin: Tự tin đứng múa và vỗ tay hòa cùng bạn bè trong lớp.`,
          `- Yêu thương: Hào hứng, vui vẻ, thích ca hát và yêu quý cô giáo, bạn bè.`,
          `- Trách nhiệm: Biết cất dọn xắc xô, đồ chơi âm nhạc gọn gàng sau khi chơi.`
        ],
        competencies: [
          `- Năng lực giao tiếp: Trẻ tự tin bập bẹ nói tên bài hát và giao lưu cảm xúc tươi vui cùng cô giáo.`,
          `- Năng lực thích ứng: Thích nghi nhanh với âm thanh, nhịp điệu bài hát và nề nếp hoạt động của nhóm lớp.`,
          `- Năng lực tự lực: Tự tin đứng nhún nhảy, cử động đôi bàn tay xinh xắn theo điệu nhạc.`
        ],
        vietnameseEnhancement: [
          `- Dạy trẻ phát âm rõ ràng các từ ngắn gắn với bài học: "${lessonName}", "vỗ tay", "múa đẹp", "xắc xô".`,
          `- Rèn trẻ nói đủ từ, lễ phép khi trò chuyện cùng cô giáo.`
        ]
      },
      preparation: {
        teacherItems: [
          `- Loa bluetooth, đàn organ hoặc file nhạc mp3 bài hát "${lessonName}" giai điệu trong trẻo, vui tươi.`,
          `- Hộp quà âm nhạc bất ngờ, bạn búp bê ngộ nghĩnh hoặc nơ tay hoa cho trẻ.`,
          `- Nhạc cụ âm nhạc nhỏ an toàn: xắc xô, trống lắc mini cho cô và trẻ.`
        ],
        childrenItems: [
          `- Mỗi trẻ một nơ hoa xinh xắn đeo tay (hoặc xắc xô nhỏ vừa tay cầm).`,
          `- Tâm thế thoải mái, trang phục gọn gàng, sạch sẽ.`
        ],
        parentCoordination: [
          `- Khuyến khích phụ huynh mở bài hát thiếu nhi vui nhộn cho bé nghe và tập vỗ tay cùng bé tại nhà.`
        ]
      },
      procedure: {
        title: 'III. TỔ CHỨC HOẠT ĐỘNG',
        steps: nhaTreSteps
      },
      evaluationNotes: [
        '- Trẻ đạt tốt: Đa số trẻ thích thú nhún nhảy, vỗ tay theo nhạc nhịp nhàng và hào hứng tham gia trò chơi.',
        '- Trẻ cần hỗ trợ thêm: Một vài trẻ mới đi học còn nhút nhát, cô chú ý vỗ về và cầm tay trẻ rèn thêm trong giờ hoạt động chiều.',
        '- Nội dung điều chỉnh: Tiếp tục cho trẻ làm quen với các giai điệu âm nhạc vui tươi trong các ngày tiếp theo.'
      ]
    };
  }

  let step2Teacher: string[];
  let step2Children: string[];
  let step2Title: string;

  if (isMovement) {
    if (isDance) {
      step2Title = '2. Hoạt động trọng tâm: Dạy múa (Vận động minh họa)';
      step2Teacher = [
        `- Bước 2.1: Cô múa mẫu:`,
        `  + Lần 1: Cô múa mẫu trọn vẹn toàn bài kết hợp âm nhạc, nét mặt tươi vui rạng rỡ, động tác mềm mại, duyên dáng và chuẩn xác.`,
        `  + Lần 2: Cô múa mẫu chậm rãi kết hợp phân tích kỹ thuật từng động tác tay, chân, đầu, thân mình theo từng câu hát:`,
        `    * Câu 1: Hai tay cuộn hoa nhẹ nhàng sang hai bên, chân nhún nhịp nhàng theo giai điệu mở đầu.`,
        `    * Câu 2: Một tay chống hông, một tay đưa ra phía trước vẫy nhẹ đón chào bạn, nghiêng đầu duyên dáng.`,
        `    * Câu 3: Đưa hai tay lên cao uốn lượn mềm mại như cánh hoa đón nắng, chân bước sang ngang nhịp nhàng.`,
        `    * Câu 4: Nhẹ nhàng xoay tròn một vòng tại chỗ, kết hợp cúi chào khán giả với nụ cười rạng rỡ.`,
        `- Bước 2.2: Dạy trẻ múa:`,
        `  + Cả lớp tập múa cùng cô từng động tác nối tiếp theo lời ca 2 - 3 lần (cô chú ý uốn nắn tư thế múa, sửa sai động tác tay chân cho trẻ).`,
        `  + Cho từng tổ thi đua nhau thể hiện bài múa trên nền nhạc vui tươi.`,
        `  + Cho nhóm bạn trai, nhóm bạn gái luân phiên biểu diễn kết hợp nơ tay xinh xắn và mũ múa hoa.`,
        `  + Mời cá nhân trẻ tự tin lên sân khấu mini biểu diễn múa cho cả lớp chiêm ngưỡng (cô khen ngợi nét mặt biểu cảm và động tác dẻo dai).`
      ];
      step2Children = [
        '- Trẻ chăm chú quan sát cô múa mẫu, ánh mắt thích thú dõi theo từng động tác tay chân duyên dáng của cô.',
        '- Cả lớp hào hứng tập múa từng động tác cùng cô, nhún chân và cuộn tay nhịp nhàng theo lời ca.',
        '- Từng tổ đứng lên tự tin múa đều và đẹp mắt trong sự cổ vũ của các bạn.',
        '- Trẻ đeo nơ hoa, mũ múa biểu diễn say sưa, duyên dáng trong tiếng nhạc rộn rã.',
        '- Cá nhân trẻ tự tin bước lên sân khấu thể hiện động tác múa mềm mại, bạn phía dưới vỗ tay cổ vũ nhiệt tình.'
      ];
    } else {
      let clapRule = 'vỗ vào phách mạnh (tiếng hát nhấn), mở ra ở phách nhẹ (Vỗ - mở, Vỗ - mở)';
      if (isClappingPhach) clapRule = 'vỗ đều đặn vào từng phách của bài hát (cả phách mạnh và phách nhẹ), tiếng vỗ đều và nhịp nhàng không ngắt quãng';
      if (isClappingTietTau) clapRule = 'vỗ 3 cái mở 1 cái theo tiết tấu chậm (1 - 2 - 3 - mở), tương ứng với từng ca từ';

      step2Title = '2. Hoạt động trọng tâm: Dạy vận động vỗ tay / gõ đệm theo nhạc';
      step2Teacher = [
        `- Bước 2.1: Cô làm mẫu vận động gõ đệm / vỗ tay:`,
        `  + Lần 1: Cô hát kết hợp vỗ tay mẫu trọn vẹn toàn bài từ đầu đến cuối thật nhịp nhàng, dứt khoát và vui tươi.`,
        `  + Lần 2: Cô làm mẫu chậm rãi, vừa làm vừa phân tích quy tắc vỗ tay chuẩn xác: ${clapRule}. Chỉ rõ tiếng hát nào vỗ tay, tiếng nào mở tay.`,
        `- Bước 2.2: Dạy trẻ thực hành vận động vỗ tay / gõ đệm:`,
        `  + Cả lớp vỗ tay theo nhịp cùng cô 2 - 3 lần không nhạc rồi kết hợp nhạc đệm.`,
        `  + Từng tổ dùng nhạc cụ dân gian (phách tre, xắc xô, trống lắc) gõ đệm hòa tấu sôi nổi.`,
        `  + Nhóm bạn trai, nhóm bạn gái hát đối đáp và gõ đệm luân phiên.`,
        `  + Cá nhân trẻ tự tin lên sân khấu mini biểu diễn gõ đệm trước lớp (cô bao quát sửa sai nhịp cho trẻ).`
      ];
      step2Children = [
        '- Trẻ chú ý quan sát cô vỗ tay mẫu và lắng nghe cô phân tích quy tắc vỗ.',
        '- Cả lớp cùng vỗ tay nhịp nhàng theo nhịp bắt của cô.',
        '- Từng tổ cầm xắc xô, phách tre gõ đệm đúng nhịp điệu bài hát.',
        '- Trẻ hòa tấu nhạc cụ sôi nổi, nhịp nhàng theo từng câu hát.',
        '- Cá nhân trẻ tự tin gõ đệm biểu diễn trên sân khấu mini.'
      ];
    }
  } else {
    step2Title = '2. Hoạt động trọng tâm: Dạy hát / Vận động âm nhạc';
    step2Teacher = [
      `- Bước 2.1: Cô hát/thể hiện mẫu:`,
      `  + Lần 1: Cô hát mẫu trọn vẹn toàn bài kết hợp đàn và nét mặt vui tươi, giàu cảm xúc.`,
      `  + Lần 2: Cô hát kết hợp phân tích nội dung lời ca và hướng dẫn cách lấy hơi, nhả chữ đúng cao độ, trường độ.`,
      `- Bước 2.2: Dạy trẻ hát:`,
      `  + Cả lớp hát cùng cô từ đầu đến cuối bài hát 2 - 3 lần (cô chú ý bắt nhịp và sửa sai cao độ, nhịp điệu cho trẻ).`,
      `  + Cho từng tổ thi đua nhau thể hiện giọng hát.`,
      `  + Cho nhóm bạn trai, nhóm bạn gái hát đối đáp, luân phiên.`,
      `  + Mời cá nhân trẻ tự tin lên sân khấu biểu diễn (cô động viên, khích lệ trẻ thể hiện nét mặt rạng rỡ).`,
      `- Bước 2.3: Vận động gõ đệm kết hợp nhạc cụ:`,
      `  + Cô hướng dẫn trẻ sử dụng các nhạc cụ dân gian (phách tre, xắc xô, trống lắc, chuông reo...) gõ đệm theo tiết tấu (tiết tấu chậm, tiết tấu phối hợp hoặc múa minh họa).`,
      `  + Cả lớp vừa hát vừa gõ đệm hòa tấu sôi động.`
    ];
    step2Children = [
      '- Trẻ chăm chú lắng nghe cô hát mẫu và quan sát nét mặt rạng rỡ của cô.',
      '- Cả lớp cùng hát vang bài hát theo nhịp bắt của cô.',
      '- Từng tổ đứng lên thi đua hát to, rõ lời và đúng giai điệu.',
      '- Trẻ cầm nhạc cụ gõ đệm nhịp nhàng theo từng câu hát vui tươi.',
      '- Cá nhân trẻ tự tin đứng trên sân khấu mini biểu diễn cho cả lớp xem.'
    ];
  }

  const steps = [
    {
      stepNumber: 1,
      stepTitle: '1. Khởi động và gây hứng thú',
      ...generateCreativeOpening(data, 'music')
    },
    {
      stepNumber: 2,
      stepTitle: step2Title,
      teacherActivity: step2Teacher,
      childrenActivity: step2Children
    },
    {
      stepNumber: 3,
      stepTitle: '3. Hoạt động kết hợp: Nghe hát',
      teacherActivity: [
        `- Cho trẻ nghe bài hát: một ca khúc mang giai điệu êm dịu, sâu lắng gắn liền với chủ đề.`,
        `- Lần 1: Cô hát cho trẻ nghe trọn vẹn bài hát, kết hợp cử chỉ điệu bộ uyển chuyển.`,
        `- Cô cho trẻ biết tên bài hát, tên tác giả và trò chuyện về cảm xúc của bài hát mang lại.`,
        `- Lần 2: Cô hát kết hợp mở nhạc và mời cả lớp đứng dậy cùng múa phụ họa, hưởng ứng cảm xúc theo nhạc cùng cô.`
      ],
      childrenActivity: [
        '- Trẻ ngồi thả lỏng cơ thể, chăm chú lắng nghe cô hát tặng bài hát.',
        `- Trẻ bày tỏ cảm nhận về giai điệu: + "Bài hát nghe rất êm dịu và tình cảm ạ!"`,
        '- Trẻ đứng dậy múa phụ họa, đung đưa người theo giai điệu cùng cô.'
      ]
    },
    {
      stepNumber: 4,
      stepTitle: '4. Trò chơi âm nhạc',
      teacherActivity: [
        `- Cô tổ chức trò chơi âm nhạc sôi động: "Tai ai tinh" (hoặc "Vũ điệu tượng đá", "Chiếc ghế âm nhạc").`,
        `- Cô phổ biến cách chơi chi tiết và luật chơi vui nhộn, công bằng.`,
        `- Cách chơi: Khi nhạc bật lên, trẻ nhảy múa tự do theo giai điệu nhanh/chậm. Khi nhạc dừng đột ngột, trẻ phải đứng im như bức tượng ở tư thế ngộ nghĩnh nhất. Bạn nào cử động sẽ phải hát một bài.`,
        `- Cho trẻ chơi 3 - 4 lần hào hứng, cô nhận xét sau mỗi lượt chơi.`
      ],
      childrenActivity: [
        '- Trẻ chăm chú lắng nghe cô phổ biến luật chơi.',
        '- Trẻ hào hứng nhún nhảy theo giai điệu âm nhạc và đứng im đóng giả tượng khi nhạc dừng.',
        '- Tiếng cười rộn rã khắp lớp học khi tham gia trò chơi.'
      ]
    },
    {
      stepNumber: 5,
      stepTitle: '5. Nhận xét và kết thúc',
      teacherActivity: [
        `- Cô nhận xét tiết học, khen ngợi tinh thần biểu diễn tự tin, say sưa của các nghệ sĩ nhí trong lớp.`,
        `- Cho trẻ cùng vận động / hát vang bài hát chính và nhẹ nhàng đi ra ngoài sân chơi.`
      ],
      childrenActivity: [
        '- Trẻ vui tươi đón nhận lời khen của cô.',
        '- Trẻ hát vang bài hát và chuyển hoạt động nhẹ nhàng.'
      ]
    }
  ];

  const knowledgeObjectives = isMovement
    ? [
        `- Trẻ nhớ tên bài hát, nhớ bài vận động / múa: ${lessonName}, nhớ tên tác giả.`,
        `- Trẻ hiểu nội dung ý nghĩa lời ca và nắm được kỹ thuật động tác múa minh họa mềm mại (hoặc quy tắc vỗ tay / gõ đệm theo nhịp, phách) của bài hát.`,
        `- Trẻ biết tên bài nghe hát và biết cách chơi trò chơi âm nhạc sôi nổi.`
      ]
    : [
        `- Trẻ nhớ tên bài hát chính: ${lessonName}, nhớ tên tác giả.`,
        `- Trẻ hiểu nội dung lời ca và giai điệu vui tươi, trong sáng của bài hát.`,
        `- Trẻ biết tên bài nghe hát và biết cách chơi trò chơi âm nhạc.`
      ];

  const skillsObjectives = isMovement
    ? [
        `- Rèn kỹ năng vận động nhịp nhàng, múa dẻo dai theo giai điệu hoặc kỹ năng vỗ tay, gõ đệm nhạc cụ đúng nhịp, đúng phách của bài hát.`,
        `- Rèn sự phối hợp khéo léo giữa tay, chân, đầu, thân mình và nét mặt biểu cảm tươi vui khi biểu diễn.`,
        `- Rèn khả năng cảm thụ âm nhạc tinh tế và phản xạ thính giác nhanh nhẹn qua trò chơi.`
      ]
    : [
        `- Rèn kỹ năng hát đúng giai điệu, đúng cao độ, trường độ và phát âm rõ lời ca.`,
        `- Rèn kỹ năng gõ đệm nhạc cụ theo tiết tấu hoặc múa minh họa nhịp nhàng theo lời bài hát.`,
        `- Rèn khả năng cảm thụ âm nhạc và phản xạ nhanh với các tín hiệu âm thanh qua trò chơi.`
      ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Phát triển thể chất (Vận động theo tiết tấu nhịp nhàng); Phát triển ngôn ngữ (Phát âm chuẩn lời ca, làm giàu vốn từ); Giáo dục thẩm mỹ (Cảm thụ giai điệu, tự tin biểu diễn)`),
    objectives: {
      title: 'I. Mục tiêu',
      knowledge: knowledgeObjectives,
      skills: skillsObjectives,
      qualities: [
        `- Tự tin: Tự tin đứng trên sân khấu mini biểu diễn trước cô và bạn bè.`,
        `- Yêu đời: Nuôi dưỡng tâm hồn vui tươi, lạc quan và yêu âm nhạc.`,
        `- Hợp tác: Biết phối hợp hòa tấu nhạc cụ cùng các bạn trong dàn đồng ca.`
      ],
      competencies: [
        `- Năng lực giao tiếp: Thể hiện cảm xúc bài hát ${lessonName} qua giọng hát trong sáng, lời ca rõ ràng và giao lưu tự nhiên với khán giả.`,
        `- Năng lực hợp tác: Biết lắng nghe bè bạn, hòa giọng nhịp nhàng và phối hợp ăn ý trong dàn đồng ca hoặc trò chơi âm nhạc.`,
        `- Năng lực tự lực: Tự tin bước lên sân khấu biểu diễn, chủ động lựa chọn dụng cụ gõ đệm theo sở thích cá nhân.`,
        `- Năng lực giải quyết vấn đề và sáng tạo: Cảm nhận sắc thái giai điệu, sáng tạo động tác múa minh họa độc đáo và cách gõ đệm mới lạ.`,
        `- Năng lực thích ứng: Nhanh nhẹn thích ứng với sự thay đổi của nhịp điệu bài hát (nhanh - chậm, to - nhỏ) và không gian biểu diễn.`
      ],
      yccdCodes: ['TM1.2', 'TM2.3', 'NN1.3']
    },
    preparation: {
      teacherItems: [
        `- Đàn organ (hoặc loa bluetooth, file nhạc beat và nhạc có lời bài hát chất lượng cao: "${lessonName}").`,
        `- Đạo cụ biểu diễn: nơ tay hoa, mũ múa hoa, sân khấu mini lung linh.`,
        `- Nhạc cụ gõ đệm dân gian cho cô và trẻ: phách tre, xắc xô, trống lắc, chuông reo.`
      ],
      childrenItems: [
        `- Mỗi trẻ đeo nơ tay hoa / mũ múa hoa xinh xắn.`,
        `- Nhạc cụ gõ đệm dân gian tự chọn cho từng trẻ: phách tre, xắc xô, trống lắc.`
      ],
      parentCoordination: [
        `- Khuyến khích phụ huynh cùng con nghe và ôn luyện động tác múa / ca hát các ca khúc thiếu nhi tại nhà.`
      ]
    },
    procedure: {
      title: 'III. Tiến hành hoạt động',
      steps
    },
    evaluationNotes: [
      `- Trẻ đạt tốt: Đa số trẻ nắm vững động tác múa dẻo dai / vỗ tay gõ đệm đúng nhịp điệu, biểu diễn tự tin và tham gia trò chơi hào hứng.`,
      `- Trẻ cần hỗ trợ thêm: Một số trẻ còn nhút nhát hoặc động tác tay chân chưa đều, cô chú ý rèn thêm trong giờ hoạt động chiều.`,
      `- Đổi mới: Cho trẻ tự do sáng tạo thêm các động tác múa minh họa theo cảm xúc của riêng mình.`
    ]
  };
}

// =========================================================================
// SOCIAL-EMOTIONAL & SOCIAL DISCOVERY CLASSIFIERS
// =========================================================================
export type SocialDiscoveryCategory = 'festival' | 'homeland' | 'school' | 'family' | 'traffic' | 'profession' | 'costume' | 'nature-life' | 'custom-community' | 'topic-specific';
export type SocialEmotionalCategory = 'emotion' | 'manners' | 'sharing-empathy' | 'self-care' | 'safety' | 'environment' | 'topic-specific';

export function detectSocialDiscoveryCategory(lessonName: string, data?: any): SocialDiscoveryCategory {
  const text = ((lessonName || '') + ' ' + (data?.mainTheme || '') + ' ' + (data?.subTheme || '')).toLowerCase();
  
  if (/tết|trung thu|rằm tháng tám|trăng rằm|noel|giáng sinh|khai giảng|ngày hội|20\/11|nhà giáo|8\/3|phụ nữ|20\/10|1\/6|thiếu nhi|đền hùng|giỗ tổ|chợ tết|lễ hội|hội làng|ngày tết|rước đèn|phá cỗ|chị hằng|chú cuội/i.test(text)) {
    return 'festival';
  }
  if (/quê hương|đất nước|việt nam|bác hồ|thủ đô|hà nội|lăng bác|hồ gươm|chùa một cột|danh lam|thắng cảnh|biển đảo|hoàng sa|trường sa|cờ đỏ sao vàng|quốc kỳ/i.test(text)) {
    return 'homeland';
  }
  if (/trang phục|quần áo|váy|áo dài|nón lá|khăn piêu|khăn rằn|mũ nón|giày dép|khố|trang phục dân tộc/i.test(text)) {
    return 'costume';
  }
  if (/bản làng|làng quê|phố phường|khu phố|chợ quê|siêu thị|công viên|lối sống|nếp sống|văn minh/i.test(text)) {
    return 'custom-community';
  }
  if (/cây lúa|hạt gạo|hoa sen|hoa quả quê hương|cây ăn quả|động vật nuôi trong gia đình|vật nuôi gần gũi/i.test(text)) {
    return 'nature-life';
  }
  if (/công an|cảnh sát|bác sĩ|bộ đội|thợ xây|thợ may|thợ mộc|nông dân|giáo viên|cô giáo|thầy giáo|đầu bếp|họa sĩ|phi công|bác đưa thư|lính cứu hỏa|y tá|thợ điện|chú thợ|chú bộ đội|nghề nghiệp|người lao động|chú công nhân|cô cấp dưỡng|bác bảo vệ/i.test(text)) {
    return 'profession';
  }
  if (/trường mầm non|trường của bé|lớp học|lớp của bé|góc chơi|đồ dùng trong lớp|đồ chơi ngoài trời|sân trường/i.test(text)) {
    return 'school';
  }
  if (/gia đình|ngôi nhà|mái ấm|nhà của bé|đồ dùng gia đình|đồ dùng trong nhà|phòng khách|phòng ngủ|bữa cơm gia đình|bố mẹ|ông bà|anh chị em/i.test(text)) {
    return 'family';
  }
  if (/giao thông|phương tiện|xe máy|ô tô|xe buýt|xe bus|máy bay|tàu hỏa|tàu thủy|thuyền|ca nô|xe đạp|xe hơi|xe cứu thương|xe cứu hỏa|xe tải|trực thăng|đèn tín hiệu|đèn giao thông|biển báo|vạch kẻ đường|đội mũ bảo hiểm|đường bộ|đường sắt|đường thủy|đường hàng không/i.test(text)) {
    return 'traffic';
  }
  return 'topic-specific';
}

export function detectSocialEmotionalCategory(lessonName: string, data?: any): SocialEmotionalCategory {
  const text = ((lessonName || '') + ' ' + (data?.mainTheme || '') + ' ' + (data?.subTheme || '')).toLowerCase();

  if (/cảm xúc|vui|buồn|tức giận|giận dữ|sợ hãi|ngạc nhiên|bình tĩnh|nụ cười|khóc|gương mặt|tâm trạng|nét mặt|nhận biết cảm xúc|thể hiện cảm xúc/i.test(text)) {
    return 'emotion';
  }
  if (/tự phục vụ|rửa tay|lau mặt|đi dép|mặc áo|cởi áo|xúc ăn|uống nước|cất dọn|gấp quần áo|đánh răng|buộc tóc|vệ sinh cá nhân|tự lập|tự giác|chải tóc|đeo khẩu trang|cài cúc áo/i.test(text)) {
    return 'self-care';
  }
  if (/an toàn|phòng tránh|người lạ|lạc đường|bỏng|điện|vật sắc nhọn|leo trèo|đuối nước|khi bị lạc|cháy nổ|cứu nạn|nguy hiểm|tự bảo vệ/i.test(text)) {
    return 'safety';
  }
  if (/môi trường|bỏ rác|rác thải|tiết kiệm nước|tiết kiệm điện|chăm sóc cây|không ngắt hoa|bảo vệ cây xanh|phân loại rác|bảo vệ môi trường/i.test(text)) {
    return 'environment';
  }
  if (/chia sẻ|nhường nhịn|hợp tác|giúp đỡ|yêu thương|quan tâm|đoàn kết|an ủi|bạn bè|ông bà|cha mẹ|thương yêu|chơi cùng bạn|yêu quý|kính yêu/i.test(text)) {
    return 'sharing-empathy';
  }
  if (/chào hỏi|lễ phép|cảm ơn|xin lỗi|lịch sự|vâng lời|dạ vâng|nghe lời|gọi dạ bảo vâng/i.test(text)) {
    return 'manners';
  }
  return 'topic-specific';
}

// =========================================================================
// 6. TÌNH CẢM VÀ KỸ NĂNG XÃ HỘI (SOCIAL-EMOTIONAL / LIFE SKILLS)
// =========================================================================
export function synthesizeTinhCamXaHoiLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'Kỹ năng chào hỏi lễ phép');
  const isNhaTre = data.ageGroup === '18-24-thang' || data.ageGroup === '24-36-thang';
  const isGhep = data.ageGroup === 'lop-ghep';
  const category = detectSocialEmotionalCategory(lessonName, data);
  const opening = generateCreativeOpening(data, 'social-emotional');

  let steps: any[] = [];
  let knowledge: string[] = [];
  let skills: string[] = [];
  let qualities: string[] = [];
  let competencies: string[] = [];
  let teacherItems: string[] = [...opening.prepItems];
  let childrenItems: string[] = [];

  if (isNhaTre) {
    // NHÀ TRẺ (18-24 THÁNG & 24-36 THÁNG): TÌNH CẢM & KỸ NĂNG XÃ HỘI
    let step2Teacher: string[] = [];
    let step2Children: string[] = [];
    let step3Teacher: string[] = [];
    let step3Children: string[] = [];

    if (category === 'emotion') {
      step2Teacher = [
        `- Cô cho bé soi gương và nhìn tranh em bé cười tươi: + "Em bé đang cười này! Bé cười cùng cô nào!"`,
        `- Cô làm mẫu nét mặt vui tươi, vỗ tay hoan hô: + "Bé ngoan vui vẻ đến lớp!"`,
        `- Cô đến từng bé, trò chuyện nhẹ nhàng và gọi tên bé.`
      ];
      step2Children = [
        `- Trẻ thích thú nhìn vào gương và mỉm cười rạng rỡ theo cô.`,
        `- Trẻ vỗ tay bập bẹ: + "Vui quá!", + "Bé cười!"`,
        `- Trẻ vui vẻ đón nhận sự ân cần động viên của cô.`
      ];
      step3Teacher = [
        `- Cô cho trẻ ôm bạn gấu bông và thơm bạn: + "Bé yêu bạn gấu, bé mỉm cười với bạn nhé!"`,
        `- Cô tạo tình huống khi bạn buồn/khóc: hướng dẫn trẻ vỗ về bạn: + "Bạn nín đi, bé thương bạn!"`
      ];
      step3Children = [
        `- Trẻ ôm gấu bông vào lòng, thơm nhẹ lên má bạn gấu.`,
        `- Trẻ xoa lưng bạn bên cạnh với ánh mắt yêu thương.`
      ];
    } else if (category === 'self-care') {
      step2Teacher = [
        `- Cô cho trẻ quan sát đồ dùng thực tế (khăn mặt mềm/đôi dép xinh): + "Đây là gì nào? Dép xinh của bé!"`,
        `- Cô phát âm mẫu chậm, rõ ràng 2-3 lần: + "${lessonName}"`,
        `- Cô khuyến khích bé nói theo: + "Dép xinh!", + "Bé ngoan tự làm!"`
      ];
      step2Children = [
        `- Trẻ tròn xoe mắt quan sát đồ dùng quen thuộc cô giơ lên.`,
        `- Trẻ bập bẹ nhắc lại từ khóa theo cô: + "Dép xinh!", + "Tay sạch!"`,
        `- Trẻ giơ đôi bàn tay nhỏ xinh ra phía trước.`
      ];
      step3Teacher = [
        `- Cô hướng dẫn bé thao tác chậm rãi, vừa làm vừa nói ngắn gọn: + "Xỏ chân vào dép!", + "Lau mặt sạch!"`,
        `- Cô cầm tay bé, ân cần hỗ trợ từng thao tác đầu tiên và khen ngợi bé kịp thời.`
      ];
      step3Children = [
        `- Trẻ hào hứng làm theo sự hướng dẫn ân cần của cô.`,
        `- Trẻ tự xỏ chân vào dép hoặc tự áp khăn lên mặt xoa nhẹ.`
      ];
    } else if (category === 'sharing-empathy') {
      step2Teacher = [
        `- Cô đưa ra đồ chơi đẹp (quả bóng/búp bê): + "Cô có quả bóng đẹp, cô chia cho bé ngoan nhé!"`,
        `- Cô đưa bóng cho trẻ và dạy trẻ nhận bằng hai tay: + "Bé xin cô ạ!"`,
        `- Cô khuyến khích trẻ đưa bóng cho bạn bên cạnh: + "Bé đưa cho bạn cùng chơi nào!"`
      ];
      step2Children = [
        `- Trẻ mỉm cười hớn hở, đưa hai tay đón lấy đồ chơi từ cô: + "Con xin ạ!"`,
        `- Trẻ cầm đồ chơi đưa sang cho bạn ngồi cạnh: + "Bạn này!"`,
        `- Hai trẻ cùng cười đùa hòa thuận.`
      ];
      step3Teacher = [
        `- Cô cho cả lớp ngồi quây quần, cùng chuyền tay nhau quả bóng/đồ chơi: + "Cùng chơi vui nhé!"`,
        `- Cô vỗ tay khen ngợi các bé biết chơi ngoan, không tranh giành đồ chơi của nhau.`
      ];
      step3Children = [
        `- Trẻ chuyền đồ chơi cho bạn nhịp nhàng theo lời hát của cô.`,
        `- Trẻ vỗ tay vui sướng khi hoàn thành lượt chơi.`
      ];
    } else {
      // Manners / Safety / General
      step2Teacher = [
        `- Cô làm mẫu cử chỉ khoanh tay lễ phép, giọng ngọt ngào: + "Cháu chào cô ạ! Chào bạn!"`,
        `- Cô đến từng bé, làm mẫu và nhẹ nhàng đỡ tay bé khoanh trước ngực: + "Bé chào cô nào!"`,
        `- Cô khuyến khích trẻ phát âm câu ngắn 2-3 từ: + "Chào cô ạ!", + "Dạ bảo!"`
      ];
      step2Children = [
        `- Trẻ chăm chú nhìn cô và bắt chước khoanh hai tay trước ngực.`,
        `- Từng trẻ bập bẹ phát âm lời chào lễ phép: + "Chào cô ạ!"`,
        `- Trẻ mỉm cười ngoan ngoãn đón nhận lời khen ngợi của cô.`
      ];
      step3Teacher = [
        `- Cô cho bạn búp bê/chú gấu đến lớp, gợi ý trẻ chào bạn: + "Búp bê đến thăm, bé chào búp bê đi!"`,
        `- Cô nhắc trẻ vẫy tay tạm biệt khi búp bê về: + "Tạm biệt bạn nhé!"`
      ];
      step3Children = [
        `- Trẻ khoanh tay cúi đầu chào búp bê: + "Chào bạn ạ!"`,
        `- Trẻ tươi cười vẫy tay: + "Bai bai bạn!"`
      ];
    }

    steps = [
      {
        stepNumber: 1,
        stepTitle: '1. Khởi động và tạo cảm xúc ấm áp',
        teacherActivity: opening.teacherActivity,
        childrenActivity: opening.childrenActivity
      },
      {
        stepNumber: 2,
        stepTitle: '2. Quan sát nhận biết hành vi / cảm xúc gần gũi',
        teacherActivity: step2Teacher,
        childrenActivity: step2Children
      },
      {
        stepNumber: 3,
        stepTitle: '3. Bé thực hành thao tác / biểu cảm yêu thương',
        teacherActivity: step3Teacher,
        childrenActivity: step3Children
      },
      {
        stepNumber: 4,
        stepTitle: '4. Trò chơi tương tác vui vẻ củng cố thói quen',
        teacherActivity: [
          `- Cô tổ chức trò chơi nhẹ nhàng gắn với ${lessonName} kết hợp âm nhạc rộn ràng.`,
          `- Cô vỗ tay nhịp nhàng, gọi tên từng trẻ lên thực hiện cử chỉ ngoan và khen ngợi nồng nhiệt.`
        ],
        childrenActivity: [
          `- Trẻ hào hứng tham gia trò chơi cùng cô và các bạn.`,
          `- Trẻ thể hiện hành vi ngoan ngoãn, cười tươi và vỗ tay hưởng ứng.`
        ]
      },
      {
        stepNumber: 5,
        stepTitle: '5. Khen ngợi và kết thúc vui tươi',
        teacherActivity: [
          `- Cô ôm ấp từng trẻ vào lòng, âu yếm xoa đầu khen: + "Hôm nay các bé của cô thật là ngoan ngoãn và giỏi giang!"`,
          `- Cô cùng trẻ hát và lắc lư theo bài hát thiếu nhi vui nhộn, chuyển sang hoạt động tiếp theo.`
        ],
        childrenActivity: [
          `- Trẻ sà vào lòng cô, mỉm cười tự hào và hạnh phúc.`,
          `- Trẻ vui vẻ lắc lư theo điệu nhạc cùng cô giáo.`
        ]
      }
    ];

    knowledge = [
      `- Trẻ nhận biết được hành vi/cảm xúc tích cực: ${lessonName}.`,
      `- Trẻ biết nghe lời cô, bập bẹ nhắc lại từ khóa gắn với bài học.`
    ];
    skills = [
      `- Bước đầu hình thành thói quen nề nếp tốt, biết bắt chước cử chỉ chuẩn mực của cô.`,
      `- Rèn phản xạ ngôn ngữ ngắn gọn 2-4 từ, rèn sự tự tin và thân thiện với cô và bạn bè.`
    ];
    qualities = [
      `- Yêu thương: Thể hiện tình cảm gắn bó với cô giáo, bố mẹ và bạn bè trong lớp.`,
      `- Ngoan ngoãn: Lễ phép, biết nghe lời chỉ bảo ân cần của cô giáo.`
    ];
    competencies = [
      `- Năng lực giao tiếp: Bước đầu dùng cử chỉ và lời nói ngắn để biểu đạt nhu cầu và tình cảm.`,
      `- Năng lực thích ứng: Dần thích nghi với nền nếp sinh hoạt ấm áp tại lớp mầm non.`
    ];
    teacherItems.push(
      `- Gương soi mini, bạn búp bê/gấu bông xinh xắn, tranh ảnh trực quan biểu cảm rõ nét.`,
      `- Loa nghe nhạc, các bài hát thiếu nhi vui nhộn rộn ràng.`
    );
    childrenItems = [
      `- Trang phục sạch sẽ, gọn gàng, tâm thế thoải mái, vui tươi.`
    ];

    return {
      ...createBaseLessonPlan(data, lessonName, `Phát triển ngôn ngữ (Bập bẹ từ khóa ngắn, giao tiếp yêu thương); Giáo dục cảm xúc - kỹ năng xã hội (Gắn kết tình cảm cô - trò, nếp ngoan)`),
      objectives: {
        title: 'I. Mục đích',
        knowledge,
        skills,
        qualities,
        competencies,
        yccdCodes: ['TC-NT1.1', 'TC-NT1.2', 'NN-NT2.1']
      },
      preparation: {
        teacherItems,
        childrenItems
      },
      procedure: {
        title: 'III. Tiến hành hoạt động',
        steps
      },
      evaluationNotes: [
        `- Trẻ đạt tốt: Đa số trẻ vui vẻ, bập bẹ nói theo cô và hào hứng làm theo cử chỉ mẫu.`,
        `- Trẻ cần hỗ trợ thêm: Một số trẻ mới đến lớp còn khóc nhè, cô ân cần bế ẵm vỗ về.`,
        `- Đổi mới: Đưa thêm các bạn rối tay ngộ nghĩnh để tăng tương tác tình cảm.`
      ]
    };
  }

  // =========================================================================
  // MẪU GIÁO (3-4, 4-5, 5-6 TUỔI & LỚP GHÉP): PHÁT TRIỂN TÌNH CẢM - KỸ NĂNG XÃ HỘI
  // =========================================================================
  let step2Teacher: string[] = [];
  let step2Children: string[] = [];
  let step3Teacher: string[] = [];
  let step3Children: string[] = [];
  let step4Teacher: string[] = [];
  let step4Children: string[] = [];

  if (category === 'emotion') {
    // NHẬN BIẾT VÀ QUẢN LÝ CẢM XÚC
    step2Teacher = [
      `- Cô cho trẻ xem các bức tranh/video clip thể hiện các gương mặt cảm xúc khác nhau (vui sướng, buồn rầu, tức giận, ngạc nhiên, lo lắng):`,
      `  + "Các con nhìn xem bạn trong tranh đang có nét mặt như thế nào? Miệng bạn cười hay trĩu xuống? Mắt bạn ra sao?"`,
      `  + "Điều gì đã khiến bạn cảm thấy vui vẻ / buồn bã / tức giận như vậy?"`,
      `  + "Khi các con vui vẻ, các con cảm thấy trong người thế nào? Còn khi buồn bã hay tức giận thì sao?"`,
      `- Cô đàm thoại mở, khuyến khích trẻ tự do chia sẻ những tình huống từng khiến mình vui hoặc buồn.`
    ];
    step2Children = [
      `- Trẻ chăm chú quan sát các bức tranh cảm xúc và hào hứng giơ tay phát biểu: + "Bạn đang mỉm cười rất tươi vì được mẹ khen ạ!"`,
      `- Trẻ tự tin chia sẻ cảm xúc cá nhân: + "Khi con được chơi cùng bạn con thấy rất vui ạ!", + "Khi bị bạn giật đồ chơi con cảm thấy tức giận ạ!"`
    ];
    step3Teacher = [
      `- Cô hướng dẫn cách nhận diện và giải tỏa cảm xúc tiêu cực, lan tỏa cảm xúc tích cực:`,
      `  + Khi vui vẻ: Biết lan tỏa nụ cười rạng rỡ, chia sẻ niềm vui với cô và các bạn.`,
      `  + Khi tức giận hoặc buồn bã: Không la hét, không đánh bạn; dừng lại, hít một hơi thật sâu, thở ra từ từ và tìm cô giáo/người lớn để tâm sự.`,
      `- Cô cùng trẻ làm mẫu động tác hít thở bình tĩnh và nở nụ cười tươi xinh.`
    ];
    step3Children = [
      `- Trẻ quan sát cô thị phạm, đặt tay lên ngực hít thở sâu 3 lần để giữ bình tĩnh.`,
      `- Cả lớp cùng mỉm cười rạng rỡ trao nhau ánh mắt thân thiện.`
    ];
    step4Teacher = [
      `- Trò chơi: "Chiếc hộp cảm xúc kỳ diệu" & "Gương mặt biết nói".`,
      `  + Trẻ bốc thăm thẻ cảm xúc, thể hiện biểu cảm gương mặt để các bạn đoán tên cảm xúc và nói cách ứng xử tương ứng.`,
      `- Tình huống đóng vai: "Bạn thân bị buồn" -> trẻ đến bên ôm bạn, nói lời an ủi động viên.`
    ];
    step4Children = [
      `- Trẻ hào hứng bốc thẻ, diễn xuất nét mặt sinh động, cả lớp cùng hào hứng đoán.`,
      `- Trẻ thực hành đến ôm bạn, vỗ về: + "Bạn đừng buồn nhé, mình cùng chơi xếp hình nào!"`
    ];
    teacherItems.push(
      `- Bộ thẻ tranh các gương mặt cảm xúc (vui, buồn, tức giận, ngạc nhiên, yêu thương).`,
      `- Chiếc hộp cảm xúc, gương soi cho trẻ quan sát biểu cảm.`
    );
    childrenItems = [
      `- Mỗi trẻ 1 bộ thẻ biểu tượng cảm xúc mặt cười / mặt buồn mini.`
    ];
  } else if (category === 'self-care') {
    // KỸ NĂNG TỰ PHỤC VỤ & VỆ SINH
    step2Teacher = [
      `- Đàm thoại khơi gợi ý thức tự lập:`,
      `  + "Hằng ngày, ai là người thường làm việc này cho các con? Tại sao các bạn nhỏ lớp mình cần tự thực hiện ${lessonName}?"`,
      `  + "Nếu chúng ta tự biết làm việc này thì bản thân mình và bố mẹ sẽ cảm thấy như thế nào?"`,
      `- Cho trẻ tự do trao đổi, nêu lý do vì sao trẻ cần tự phục vụ bản thân sạch sẽ, gọn gàng.`
    ];
    step2Children = [
      `- Trẻ tích cực giơ tay trả lời: + "Tự làm sẽ giúp con lớn khôn và bố mẹ vui lòng ạ!", + "Giúp cơ thể sạch sẽ, không bị ốm ạ!"`
    ];
    step3Teacher = [
      `- Cô làm mẫu quy trình thao tác kỹ năng ${lessonName} một cách chuẩn xác, chậm rãi từng bước:`,
      `  + Bước 1: Chuẩn bị đúng tư thế và dụng cụ cần thiết.`,
      `  + Bước 2: Thao tác kỹ thuật chính xác, khéo léo (cô phân tích chi tiết từng động tác của đôi tay).`,
      `  + Bước 3: Hoàn thành, kiểm tra lại kết quả và cất dọn đồ dùng đúng nơi quy định.`,
      `- Mời 1-2 trẻ lên làm thử, cô và cả lớp quan sát, nhận xét và hoàn thiện thao tác.`
    ];
    step3Children = [
      `- Trẻ chăm chú dõi theo từng thao tác mẫu của cô, ghi nhớ thứ tự các bước.`,
      `- 2 trẻ đại diện tự tin lên thao tác mẫu trước lớp, thực hiện chuẩn xác và nhận tràng vỗ tay khen ngợi.`
    ];
    step4Teacher = [
      `- Cô chia lớp về các nhóm/trạm thực hành trực tiếp kỹ năng ${lessonName}.`,
      `- Cô bao quát từng nhóm, ân cần hỗ trợ trẻ lúng túng, khích lệ trẻ thao tác thuần thục, nhanh nhẹn.`
    ];
    step4Children = [
      `- Từng nhóm trẻ hào hứng bước vào vị trí thực hành, tự giác thao tác chuẩn xác từng bước.`,
      `- Trẻ tự hào khoe thành quả với cô và các bạn: + "Thưa cô, con đã tự làm xong rồi ạ!"`
    ];
    teacherItems.push(
      `- Đồ dùng thực hành mẫu chuẩn mực cho bài học: ${lessonName}.`,
      `- Video clip/hình ảnh quy trình thao tác các bước trực quan sinh động.`
    );
    childrenItems = [
      `- Đầy đủ đồ dùng/học liệu thực hành cá nhân cho từng trẻ theo tên bài.`
    ];
  } else if (category === 'sharing-empathy') {
    // CHIA SẺ, HỢP TÁC, YÊU THƯƠNG & GIÚP ĐỠ
    step2Teacher = [
      `- Cô đưa ra tình huống thực tế qua video ngắn hoặc tiểu phẩm: Hai bạn cùng muốn chơi một món đồ chơi đẹp / Bạn bị ngã đau cần giúp đỡ.`,
      `  + "Theo các con, nếu hai bạn giằng co đồ chơi thì điều gì sẽ xảy ra? Đồ chơi có bị hỏng không? Bạn có vui không?"`,
      `  + "Làm thế nào để cả hai bạn đều được chơi vui vẻ cùng nhau?"`,
      `  + "Khi thấy người thân hoặc bạn bè gặp khó khăn, chúng mình cần làm gì?"`
    ];
    step2Children = [
      `- Trẻ sôi nổi bày tỏ quan điểm: + "Nếu giằng nhau đồ chơi sẽ vỡ và bạn sẽ khóc ạ!", + "Chúng mình phải chia sẻ và nhường nhịn bạn ạ!"`
    ];
    step3Teacher = [
      `- Cô hướng dẫn trẻ cách chia sẻ và hợp tác bằng hành động và lời nói văn minh:`,
      `  + Cách 1: Nói lời đề nghị thân thiện: + "Bạn chơi trước nhé, lát cho mình chơi cùng!", + "Chúng mình cùng xây chung ngôi nhà này nhé!"`,
      `  + Cách 2: Biết nhường nhịn đồ chơi cho bạn, biết dang tay giúp đỡ bạn khi bạn cần.`,
      `- Cô mời 2 bạn lên làm mẫu hành động chia sẻ và bắt tay thân ái.`
    ];
    step3Children = [
      `- 2 trẻ lên đóng vai, tươi cười đưa đồ chơi cho bạn mượn: + "Mình cho bạn mượn này, chúng mình cùng chơi nhé!"`,
      `- Cả lớp vỗ tay tán thưởng hành vi đẹp của hai bạn.`
    ];
    step4Teacher = [
      `- Trò chơi vận dụng: "Đôi bạn thân thiết cùng chung sức" & "Vòng tròn đoàn kết sẻ chia".`,
      `- Cho trẻ ghép cặp cùng chơi một bộ đồ chơi xếp hình / cùng chung sức chuyển các khối gỗ xây dựng công trình yêu thương.`
    ];
    step4Children = [
      `- Trẻ kết bạn theo cặp, tự giác phân chia đồ chơi hòa thuận, vừa làm vừa trò chuyện ríu rít.`,
      `- Không có hiện tượng tranh giành, trẻ biết hỗ trợ nhau hoàn thành công việc chung.`
    ];
    teacherItems.push(
      `- Video/tiểu phẩm tình huống chia sẻ - giúp đỡ bạn bè, tranh ảnh hành vi đẹp.`,
      `- Các bộ đồ chơi ghép đôi, đồ chơi xây dựng tập thể.`
    );
    childrenItems = [
      `- Rổ đồ chơi dùng chung cho từng cặp bạn cùng tiến.`
    ];
  } else if (category === 'safety') {
    // AN TOÀN & PHÒNG TRÁNH NGUY HIỂM
    step2Teacher = [
      `- Cô đưa ra các hình ảnh/tình huống có nguy cơ mất an toàn gắn với ${lessonName}:`,
      `  + "Nếu gặp tình huống này, điều nguy hiểm gì có thể xảy ra với các con?"`,
      `  + "Vì sao chúng ta tuyệt đối không được làm như vậy?"`
    ];
    step2Children = [
      `- Trẻ chú ý quan sát, nhanh chóng nhận diện nguy hiểm và trả lời: + "Rất nguy hiểm, có thể bị thương hoặc bị lạc ạ!"`
    ];
    step3Teacher = [
      `- Cô hướng dẫn nguyên tắc an toàn vàng:`,
      `  + Bước 1: Dừng lại ngay lập tức, lùi xa khỏi vị trí nguy hiểm.`,
      `  + Bước 2: Nói to, dứt khoát lời từ chối: + "Không!", + "Cứu cháu với!"`,
      `  + Bước 3: Chạy nhanh về phía người lớn tin cậy (cô giáo, bố mẹ, chú bảo vệ/chú công an).`,
      `- Cô thị phạm từng phản xạ chuẩn xác.`
    ];
    step3Children = [
      `- Trẻ hô to lời từ chối và chạy về vị trí an toàn theo hướng dẫn của cô.`
    ];
    step4Teacher = [
      `- Diễn tập tình huống giả định an toàn: Từng nhóm trẻ vào tình huống thực tế và phản ứng tự bảo vệ bản thân.`
    ];
    step4Children = [
      `- Trẻ bình tĩnh xử lý tình huống nhanh trí, thực hiện đúng các bước an toàn cô đã dạy.`
    ];
    teacherItems.push(
      `- Bộ tranh ảnh các tình huống an toàn / nguy hiểm, video hoạt hình giáo dục kỹ năng tự bảo vệ.`
    );
    childrenItems = [
      `- Thẻ mặt cười (an toàn) và mặt mếu (nguy hiểm) để trẻ nhận định.`
    ];
  } else if (category === 'environment') {
    // Ý THỨC CỘNG ĐỒNG & BẢO VỆ MÔI TRƯỜNG
    step2Teacher = [
      `- Cô trình chiếu hình ảnh đối lập: Một khu vườn/lớp học sạch đẹp nhiều hoa lá vs một nơi ngập tràn rác bẩn, nước chảy lãng phí:`,
      `  + "Các con thích ở trong không gian nào hơn? Vì sao?"`,
      `  + "Để trường lớp và môi trường xung quanh luôn xanh - sạch - đẹp, các bạn nhỏ cần làm những việc gì?"`
    ];
    step2Children = [
      `- Trẻ hào hứng trả lời: + "Con thích nơi sạch đẹp nhiều cây xanh ạ!", + "Chúng mình phải bỏ rác đúng nơi quy định và tiết kiệm nước ạ!"`
    ];
    step3Teacher = [
      `- Cô làm mẫu hành vi văn minh bảo vệ môi trường: Nhặt rác bằng hai tay, bỏ vào đúng thùng rác có nắp đậy, tắt vòi nước sau khi dùng xong, tưới nước chăm sóc cây xanh nhẹ nhàng.`,
      `- Hướng dẫn trẻ phân loại rác đơn giản (rác giấy/lá cây vs rác nhựa).`
    ];
    step3Children = [
      `- Trẻ chú ý quan sát cô làm mẫu và nhắc lại các bước bảo vệ môi trường.`
    ];
    step4Teacher = [
      `- Hoạt động trải nghiệm: "Biệt đội dũng sĩ bảo vệ môi trường mầm non".`,
      `- Cho trẻ chia nhóm đi nhặt lá rụng trên sân, lau dọn kệ đồ chơi và phân loại rác vào đúng thùng rác lớp học.`
    ];
    step4Children = [
      `- Trẻ hào hứng đeo găng tay an toàn, cùng bạn nhặt lá và thu gom rác bỏ vào thùng rác gọn gàng.`
    ];
    teacherItems.push(
      `- Thùng rác phân loại, găng tay an toàn trẻ em, bình tưới cây, tranh ảnh môi trường.`
    );
    childrenItems = [
      `- Khăn lau cá nhân, thùng gom rác mini cho các nhóm.`
    ];
  } else {
    // MANNERS: LỄ PHÉP, CHÀO HỎI, CẢM ƠN, XIN LỖI, VĂN MINH
    step2Teacher = [
      `- Cô đặt các câu hỏi gợi mở tư duy đạo đức và chuẩn mực ứng xử:`,
      `  + "Vì sao chúng ta cần thực hiện ${lessonName}?"`,
      `  + "Khi thực hiện ${lessonName}, nét mặt, ánh mắt, tư thế của chúng ta phải như thế nào?"`,
      `  + "Khi nhận được lời chào, lời cảm ơn hay xin lỗi chân thành, người đối diện sẽ cảm thấy như thế nào?"`,
      `- Cô đàm thoại mở, cho trẻ nêu ý kiến và trải nghiệm của bản thân.`
    ];
    step2Children = [
      `- Trẻ tích cực giơ tay chia sẻ: + "Khi chào hỏi phải khoanh tay trước ngực, mỉm cười và cúi đầu chào lễ phép ạ!"`,
      `- Trẻ hiểu được ý nghĩa của hành vi văn minh: làm cho mọi người yêu quý và gắn kết hơn.`
    ];
    step3Teacher = [
      `- Cô làm mẫu quy trình kỹ năng ${lessonName} một cách chuẩn xác, tỉ mỉ từng bước:`,
      `  + Bước 1: Tư thế chuẩn bị (đứng ngay ngắn, hướng ánh mắt nhìn về phía người đối diện, nét mặt tươi cười).`,
      `  + Bước 2: Thao tác cử chỉ chuẩn mực (khoanh hai tay trước ngực, cúi đầu nhẹ nhàng / cử chỉ thân ái).`,
      `  + Bước 3: Lời nói chuẩn mực (nói to, rõ ràng, lễ phép: 'Cháu chào cô ạ!', 'Con cảm ơn mẹ ạ!', 'Mình xin lỗi bạn!').`,
      `- Mời 1-2 trẻ lên thực hành thử, cô và cả lớp quan sát, nhận xét và khen ngợi.`
    ];
    step3Children = [
      `- Trẻ chú ý quan sát từng bước cô làm mẫu và lắng nghe lời giải thích.`,
      `- 2 trẻ lên thực hành thử trước lớp, thực hiện tự tin và đúng thao tác.`
    ];
    step4Teacher = [
      `- Cô tổ chức các trạm tình huống thực tế giả định:`,
      `  + Tình huống 1: Bé đến lớp gặp cô giáo, bác bảo vệ và các bạn.`,
      `  + Tình huống 2: Bé ở nhà có khách quý đến chơi hoặc khi được người lớn tặng quà.`,
      `  + Tình huống 3: Bé vô tình va vào bạn khi chơi đùa.`,
      `- Trẻ lần lượt đóng vai xử lý tình huống trực tiếp. Cô đi từng nhóm khích lệ và uốn nắn kịp thời.`
    ];
    step4Children = [
      `- Trẻ hào hứng bắt cặp đóng vai cùng bạn, tự tin thể hiện lời nói lễ phép và cử chỉ chuẩn mực trong từng tình huống cụ thể.`
    ];
    teacherItems.push(
      `- Video ngắn hoặc tiểu phẩm tình huống giao tiếp thực tế, tranh ảnh minh họa các hành vi ứng xử văn minh.`,
      `- Đạo cụ phục vụ hoạt động đóng vai xử lý tình huống của trẻ.`
    );
    childrenItems = [
      `- Trang phục gọn gàng, tâm thế thoải mái, vui vẻ.`
    ];
  }

  steps = [
    {
      stepNumber: 1,
      stepTitle: '1. Khởi động và tạo tình huống thực tế',
      teacherActivity: opening.teacherActivity,
      childrenActivity: opening.childrenActivity
    },
    {
      stepNumber: 2,
      stepTitle: '2. Thảo luận và phân tích hành vi chuẩn mực',
      teacherActivity: step2Teacher,
      childrenActivity: step2Children
    },
    {
      stepNumber: 3,
      stepTitle: '3. Cô hướng dẫn thao tác kỹ năng mẫu chuẩn xác',
      teacherActivity: step3Teacher,
      childrenActivity: step3Children
    },
    {
      stepNumber: 4,
      stepTitle: '4. Trẻ thực hành trải nghiệm và đóng vai xử lý tình huống',
      teacherActivity: step4Teacher,
      childrenActivity: step4Children
    },
    {
      stepNumber: 5,
      stepTitle: '5. Tổng kết, khắc sâu thói quen tốt và kết thúc',
      teacherActivity: [
        `- Cô tập trung trẻ lại, tuyên dương tinh thần học tập nghiêm túc, sự tự tin và những bạn thực hành kỹ năng xuất sắc.`,
        `- Khắc sâu thông điệp: Nhắc nhở trẻ luôn thực hiện ${lessonName} mọi lúc, mọi nơi: khi ở trường mầm non cũng như ở gia đình và nơi công cộng.`,
        `- Cho cả lớp hát vang một bài hát ý nghĩa về kỹ năng sống (ví dụ: 'Lời chào của em', 'Bé ngoan', 'Tìm bạn thân'...) và kết thúc vui tươi.`
      ],
      childrenActivity: [
        `- Trẻ lắng nghe lời căn dặn yêu thương của cô.`,
        `- Trẻ đồng thanh hứa: + "Chúng con sẽ luôn ghi nhớ và thực hiện tốt ạ!"`,
        `- Trẻ vui vẻ cùng nhau hát vang bài hát kết thúc.`
      ]
    }
  ];

  knowledge = [
    `- Trẻ hiểu ý nghĩa và tầm quan trọng của bài học: ${lessonName}.`,
    `- Trẻ biết quy trình các bước thực hiện hành vi/kỹ năng chuẩn mực (tư thế, lời nói, cử chỉ, hành động cụ thể).`,
    `- Trẻ phân biệt được hành vi đúng và hành vi chưa đúng trong sinh hoạt và giao tiếp hàng ngày.`
  ];

  skills = [
    `- Rèn kỹ năng ứng xử văn minh, thao tác đúng kỹ thuật và biết xử lý linh hoạt các tình huống thực tế.`,
    `- Rèn sự tự tin, mạnh dạn trong giao tiếp với người lớn và bạn bè xung quanh.`,
    `- Rèn kỹ năng làm việc nhóm, chia sẻ, lắng nghe và hợp tác cùng các bạn.`
  ];

  qualities = [
    `- Yêu thương: Biết quan tâm, tôn trọng và yêu quý mọi người xung quanh.`,
    `- Tự tin: Không e dè, mạnh dạn thể hiện hành vi văn minh trước đám đông.`,
    `- Trách nhiệm: Tự giác thực hiện các quy tắc ứng xử tốt đẹp mỗi ngày.`
  ];

  competencies = [
    `- Năng lực giao tiếp: Sử dụng lời nói lễ phép, cử chỉ văn minh, tự tin bày tỏ cảm xúc và nhu cầu cá nhân rõ ràng.`,
    `- Năng lực hợp tác: Biết chia sẻ, giúp đỡ bạn bè, phối hợp làm việc nhóm và thiết lập mối quan hệ thân thiện với mọi người.`,
    `- Năng lực tự lực: Tự giác thực hiện các hành vi ứng xử chuẩn mực hàng ngày mà không cần người lớn nhắc nhở.`,
    `- Năng lực giải quyết vấn đề và sáng tạo: Nhận biết đúng - sai, linh hoạt và chủ động xử lý các tình huống giao tiếp đời thường.`,
    `- Năng lực thích ứng: Điều chỉnh cảm xúc và hành vi phù hợp với quy tắc ứng xử của lớp học, gia đình và nơi công cộng.`
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Phát triển ngôn ngữ (Giao tiếp lễ phép, ứng xử văn minh); Kỹ năng sống (Hình thành thói quen nề nếp tốt); Phát triển thẩm mỹ (Nét mặt vui tươi, tư thế đẹp)`),
    objectives: {
      title: 'I. Mục tiêu',
      knowledge,
      skills,
      qualities,
      competencies,
      yccdCodes: ['TC1.1', 'TC2.2', 'NN1.2']
    },
    preparation: {
      teacherItems,
      childrenItems,
      parentCoordination: [
        `- Phối hợp phụ huynh làm gương và nhắc nhở con thực hành kỹ năng hàng ngày tại gia đình.`
      ]
    },
    procedure: {
      title: 'III. Tiến hành hoạt động',
      steps
    },
    evaluationNotes: [
      `- Trẻ đạt tốt: Đa số trẻ nắm vững các bước kỹ năng, thể hiện tự nhiên, lễ phép và xử lý tình huống linh hoạt.`,
      `- Trẻ cần hỗ trợ thêm: Một vài trẻ còn rụt rè, cô chú ý động viên và khen ngợi kịp thời để trẻ tự tin hơn.`,
      `- Duy trì: Tiếp tục nhắc nhở và rèn luyện nề nếp này vào mọi thời điểm trong ngày ở trường.`
    ]
  };
}

// =========================================================================
// 7. HOẠT ĐỘNG NGOÀI TRỜI (OUTDOOR ACTIVITIES - 5 BƯỚC SƯ PHẠM CHUẨN)
// =========================================================================
export function synthesizeHdNgoaiTroiLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'Quan sát thời tiết, cây cối sân trường; TCVĐ: Mèo đuổi chuột; Chơi tự do');
  const isNhaTre = data.ageGroup === '18-24-thang' || data.ageGroup === '24-36-thang';
  const isGhep = data.ageGroup === 'lop-ghep';

  const steps = [
    {
      stepNumber: 1,
      stepTitle: 'Bước 1. Khởi động',
      teacherActivity: [
        `- Kiểm tra sĩ số, trang phục, giày dép gọn gàng, kiểm tra tình hình sức khỏe của toàn bộ trẻ trước khi di chuyển ra sân.`,
        `- Cô tập trung trẻ, dẫn dắt tạo tâm thế háo hức và giới thiệu nội dung buổi hoạt động ngoài trời: "${lessonName}".`,
        `- Khởi động nhẹ nhàng: Cho trẻ làm các động tác khởi động xoay cổ tay, cánh tay, xoay hông và chân theo nhịp điệu bài hát vui tươi về thiên nhiên.`,
        `- Phổ biến nội quy an toàn sân trường: không chạy nhảy xô đẩy nhau, không leo trèo lên lan can, không ngắt hoa bẻ cành và không cho vật lạ vào miệng.`
      ],
      childrenActivity: [
        '- Trẻ chỉnh đốn trang phục ngay ngắn, xếp hàng theo tổ và hào hứng đón nhận nhiệm vụ buổi chơi.',
        '- Trẻ cùng cô khởi động các khớp nhẹ nhàng theo nhịp điệu rộn rã.',
        '- Trẻ đồng thanh nhắc lại các quy định an toàn khi hoạt động ngoài trời.'
      ]
    },
    {
      stepNumber: 2,
      stepTitle: 'Bước 2. Khám phá - Trải nghiệm',
      teacherActivity: [
        `- Cô dẫn dắt trẻ đến địa điểm quan sát trọng tâm ngoài sân trường theo nội dung bài học "${lessonName}".`,
        `- Hướng dẫn trẻ trực tiếp khám phá đối tượng bằng đa giác quan (mắt nhìn, tai nghe, tay sờ, mũi ngửi):`,
        `  + Quan sát hình dáng, màu sắc, đặc điểm nổi bật và những nét đẹp thiên nhiên của "${lessonName}".`,
        `  + Khuyến khích trẻ chạm nhẹ, lắng nghe âm thanh từ thiên nhiên xung quanh.`,
        `- Hệ thống câu hỏi gợi mở khơi gợi tư duy khám phá:`,
        `  + "Các con nhìn thấy điều gì đặc biệt ở ${lessonName} hôm nay?"`,
        `  + "Thời tiết và không gian thiên nhiên xung quanh có những gì thú vị?"`,
        `  + "Khi chạm tay vào, con cảm nhận thấy như thế nào?"`,
        isGhep ? `- Phân hóa theo độ tuổi: Gợi ý trẻ nhỏ gọi tên màu sắc, hình dáng cơ bản; trẻ lớn mô tả chi tiết đặc điểm, quy luật và mối liên hệ với môi trường sống.` : `- Cô khích lệ từng trẻ tự do tương tác, đưa ra câu hỏi và phát hiện mới của bản thân.`
      ],
      childrenActivity: [
        '- Trẻ di chuyển trật tự theo hướng dẫn của cô đến khu vực quan sát.',
        '- Trẻ hào hứng dùng mắt ngắm nhìn, đưa tay chạm nhẹ và quan sát tỉ mỉ từng chi tiết của đối tượng khám phá.',
        `- Trẻ sôi nổi trả lời câu hỏi: + "Thưa cô, con thấy ${lessonName} hôm nay rất đẹp và có nhiều điều mới lạ ạ!"`,
        '- Trẻ trao đổi hào hứng với bạn bên cạnh về những điều mình vừa phát hiện.'
      ]
    },
    {
      stepNumber: 3,
      stepTitle: 'Bước 3. Chia sẻ',
      teacherActivity: [
        `- Cô tập trung trẻ lại dưới bóng cây mát râm ran, gợi mở cho trẻ tự do chia sẻ những cảm nhận và phát hiện mới sau khi khám phá "${lessonName}".`,
        `- Cô lắng nghe, chính xác hóa và mở rộng thêm kiến thức khoa học đời sống bổ ích cho trẻ.`,
        `- Giáo dục tình cảm và thái độ sống tích cực:`,
        `  + Giáo dục tình yêu thiên nhiên, ý thức giữ gìn vệ sinh môi trường sân trường sạch đẹp.`,
        `  + Nhắc nhở trẻ không xả rác bừa bãi, biết chăm sóc bảo vệ cây xanh và cảnh quan trường mầm non.`
      ],
      childrenActivity: [
        '- Trẻ ngồi quây quần bên cô, chăm chú lắng nghe các bạn chia sẻ.',
        `- Từng trẻ tự tin giơ tay trình bày cảm nghĩ: + "Con rất thích khám phá ${lessonName}, con hứa sẽ luôn chăm sóc và bảo vệ cảnh quan sân trường sạch đẹp ạ!"`,
        '- Trẻ đồng thanh bày tỏ tình yêu thiên nhiên và ý thức bảo vệ môi trường.'
      ]
    },
    {
      stepNumber: 4,
      stepTitle: 'Bước 4. Vận dụng - Mở rộng',
      teacherActivity: [
        `- 1. Trò chơi vận động (TCVĐ):`,
        `  + Trò chơi vận động sôi nổi gắn với chủ đề bài học: "Mèo đuổi chuột" (hoặc "Cáo và thỏ", "Chạy tiếp sức", "Rồng rắn lên mây").`,
        `  + Nhắc lại cách chơi và luật chơi rõ ràng; cho trẻ chơi 3 - 4 lượt hào hứng, luân phiên đổi vai chơi.`,
        `- 2. Chơi tự do có định hướng tại các khu vực ngoài trời phong phú:`,
        `  + Khu vực 1: Chơi với thiết bị đồ chơi liên hoàn ngoài trời (cầu trượt, xích đu, bập bênh).`,
        `  + Khu vực 2: Sáng tạo với nguyên vật liệu thiên nhiên (nhặt lá cây xếp hình, vẽ phấn trên sân, chơi với sỏi màu).`,
        `  + Khu vực 3: Vận động với bóng nhựa, vòng thể dục theo nhóm.`,
        `- Cô bao quát toàn diện sân chơi, đảm bảo an toàn tuyệt đối và gợi ý trẻ mở rộng các tình huống chơi sáng tạo.`
      ],
      childrenActivity: [
        '- Trẻ hào hứng tham gia trò chơi vận động, chạy nhảy nhanh nhẹn và phối hợp đoàn kết cùng bạn bè.',
        '- Trẻ chủ động lựa chọn khu vực chơi yêu thích, chơi hòa thuận, không tranh giành đồ chơi.',
        '- Trẻ sáng tạo xếp lá cây, vẽ tranh cát sỏi hoặc chơi vui vẻ cùng các thiết bị ngoài sân trường.'
      ]
    },
    {
      stepNumber: 5,
      stepTitle: 'Bước 5. Đánh giá – Điều chỉnh',
      teacherActivity: [
        `- Cô dùng hiệu lệnh xắc xô/tiếng còi nhẹ nhàng báo hiệu hết giờ chơi, tập trung trẻ lại.`,
        `- Kiểm tra sĩ số trẻ đầy đủ, kiểm tra sức khỏe và trang phục của từng bạn.`,
        `- Cô nhận xét, đánh giá tinh thần tham gia buổi hoạt động ngoài trời: biểu dương những cá nhân và nhóm chơi ngoan, đoàn kết, sáng tạo; đồng thời nhắc nhở điều chỉnh nhẹ nhàng những hành vi chưa an toàn để trẻ khắc phục trong các giờ chơi sau.`,
        `- Cho trẻ cùng cô thu gom đồ dùng đồ chơi cất vào nơi quy định, nhặt lá rụng bỏ vào thùng rác.`,
        `- Hướng dẫn trẻ rửa tay sạch sẽ bằng xà phòng dưới vòi nước chảy, chỉnh đốn trang phục và bước vào lớp.`
      ],
      childrenActivity: [
        '- Khi nghe hiệu lệnh, trẻ dừng chơi ngay và xếp hàng ngay ngắn theo tổ.',
        '- Trẻ lắng nghe cô nhận xét đánh giá, tự giác rút kinh nghiệm về các hành vi cần điều chỉnh.',
        '- Trẻ cùng bạn thu dọn đồ chơi ngoài trời gọn gàng, nhặt rác bỏ vào thùng.',
        '- Trẻ rửa tay sạch sẽ bằng xà phòng và trật tự nối đuôi nhau vào lớp.'
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Khám phá khoa học (Tìm hiểu môi trường tự nhiên); Phát triển thể chất (Vận động chạy nhảy rèn luyện thể lực); Giáo dục kỹ năng sống (Ý thức an toàn, đoàn kết và bảo vệ môi trường)`),
    objectives: {
      title: isNhaTre ? 'I. Mục đích' : 'I. Mục tiêu',
      knowledge: [
        `- Trẻ được tiếp xúc với thiên nhiên, mở rộng hiểu biết về đối tượng quan sát ngoài trời: ${lessonName}.`,
        `- Trẻ nắm vững tên trò chơi, luật chơi và cách chơi trò chơi vận động sôi nổi.`,
        `- Trẻ biết cách chơi an toàn với các thiết bị đồ chơi và nguyên vật liệu ngoài sân trường.`
      ],
      skills: [
        `- Rèn kỹ năng quan sát, so sánh và phán đoán các hiện tượng tự nhiên qua trải nghiệm thực tế.`,
        `- Phát triển thể lực, sức bền, sự nhanh nhẹn và khéo léo qua trò chơi vận động.`,
        `- Rèn kỹ năng giữ thăng bằng và tự bảo vệ an toàn cho bản thân khi hoạt động ngoài trời.`
      ],
      qualities: [
        `- Tự tin: Hào hứng khám phá thế giới xung quanh một cách chủ động, tích cực.`,
        `- Trách nhiệm: Chấp hành nghiêm túc các quy tắc an toàn ngoài sân trường.`,
        `- Yêu thiên nhiên: Có ý thức bảo vệ cây xanh, giữ gìn môi trường xanh - sạch - đẹp.`
      ],
      competencies: [
        `- Năng lực giao tiếp: Cởi mở trò chuyện cùng cô và bạn bè giữa không gian thiên nhiên rộng mở.`,
        `- Năng lực hợp tác: Đoàn kết, chia sẻ đồ chơi ngoài trời và phối hợp ăn ý cùng bạn trong các trò chơi nhóm.`,
        `- Năng lực tự lực: Tự giác chấp hành quy định an toàn sân trường, tự mang giày dép, đội mũ khi hoạt động.`,
        `- Năng lực giải quyết vấn đề và sáng tạo: Tò mò quan sát, đặt câu hỏi về các hiện tượng tự nhiên và sáng tạo trò chơi từ lá cây, cát sỏi.`,
        `- Năng lực thích ứng: Thích ứng tốt với điều kiện thời tiết ngoài trời, điều chỉnh hành vi phù hợp với không gian sinh hoạt công cộng.`
      ],
      yccdCodes: ['TC1.2', 'NT2.1', 'TX3.2']
    },
    preparation: {
      teacherItems: [
        `- Địa điểm quan sát sạch sẽ, an toàn, không có vật sắc nhọn hoặc trơn trượt.`,
        `- Còi báo hiệu, xắc xô, mũ phục vụ trò chơi vận động.`,
        `- Phấn vẽ sân, bóng nhựa, vòng thể dục, lá cây cho trẻ chơi tự do.`
      ],
      childrenItems: [
        `- Trang phục thể thao gọn gàng, giày dép chắc chắn, mũ che nắng.`
      ],
      parentCoordination: [
        `- Nhắc nhở phụ huynh chuẩn bị trang phục phù hợp với thời tiết cho con.`
      ]
    },
    procedure: {
      title: 'III. Tiến hành hoạt động',
      steps
    },
    evaluationNotes: [
      `- Trẻ đạt tốt: Trẻ hào hứng tham gia các hoạt động, chạy nhảy khỏe khoắn, chơi trò chơi đúng luật và đảm bảo an toàn tuyệt đối.`,
      `- Trẻ cần hỗ trợ thêm: Giáo viên chú ý theo sát một vài trẻ hiếu động để nhắc nhở an toàn kịp thời.`,
      `- Vệ sinh: Đảm bảo trẻ rửa tay sạch sẽ bằng xà phòng sau khi chơi ngoài trời.`
    ]
  };
}

// =========================================================================
// 8. HOẠT ĐỘNG GÓC (CORNER PLAY - 5 BƯỚC SƯ PHẠM CHUẨN)
// =========================================================================
export function synthesizeHdGocLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'Hoạt động góc: Góc phân vai, xây dựng, nghệ thuật, học tập, thiên nhiên');
  const isNhaTre = data.ageGroup === '18-24-thang' || data.ageGroup === '24-36-thang';
  const isGhep = data.ageGroup === 'lop-ghep';

  const steps = [
    {
      stepNumber: 1,
      stepTitle: 'Bước 1. Khởi động',
      teacherActivity: [
        `- Cô tập trung trẻ bằng một bài hát/trò chơi tập thể vui nhộn gắn với chủ đề: ${data.mainTheme || 'Trường mầm non thân thiện'}.`,
        `- Trò chuyện gợi mở về chủ đề chơi và tạo tâm thế hứng khởi cho ngày hoạt động ở các góc: "${lessonName}".`,
        `- Các góc chơi đã chuẩn bị phong phú: Góc phân vai (gia đình, phòng khám, siêu thị), Góc xây dựng (công trình ước mơ), Góc nghệ thuật (tạo hình, âm nhạc), Góc học tập - sách truyện, Góc thiên nhiên.`,
        `- Cho trẻ tự do lựa chọn góc chơi yêu thích, tự thỏa thuận vai chơi, bầu nhóm trưởng và xác định nhiệm vụ trọng tâm của từng góc.`,
        `- Nhắc nhở quy tắc ứng xử văn minh trong góc chơi: nói năng nhẹ nhàng vừa đủ nghe, hợp tác đoàn kết, không tranh giành đồ dùng và biết giữ gìn đồ chơi sạch sẽ.`
      ],
      childrenActivity: [
        '- Trẻ xúm xít quanh cô, tươi cười hưởng ứng bài hát và trò chuyện sôi nổi về chủ đề chơi.',
        '- Trẻ chủ động chọn góc chơi mình yêu thích và đăng ký vai chơi cùng các bạn.',
        '- Nhóm trưởng các góc nhận nhiệm vụ và cùng các bạn nhắc lại nội quy phòng chơi.'
      ]
    },
    {
      stepNumber: 2,
      stepTitle: 'Bước 2. Khám phá - Trải nghiệm',
      teacherActivity: [
        `- Cho trẻ về các góc chơi, nhận thẻ đeo vai chơi và kiểm tra các nguyên vật liệu, học liệu chuẩn bị sẵn tại góc.`,
        `- Trẻ thực hành nhập vai và thực hiện các thao tác hành động mang tính chất xã hội theo vai chơi:`,
        `  + Góc phân vai: Mẹ khéo léo nấu ăn, chăm sóc con; Bác sĩ ân cần khám bệnh và dặn dò uống thuốc; Người bán hàng niềm nở giới thiệu sản phẩm và cảm ơn khách hàng.`,
        `  + Góc xây dựng: Các chú công nhân lắp ghép hàng rào, xây dựng công trình quy mô, sắp xếp cây xanh và hoa cỏ hài hòa.`,
        `  + Góc nghệ thuật: Tự tay vẽ, nặn, xé dán sản phẩm độc đáo theo chủ đề, hòa tấu nhạc cụ dân gian.`,
        `  + Góc học tập: Trải nghiệm ghép chữ cái, số đếm, ghép tranh logic theo nhóm.`,
        `  + Góc thiên nhiên: Chăm sóc bồn cây, đong nước, lau lá và gieo hạt.`,
        `- Cô đóng vai trò quan sát viên hoặc nhập vai người cùng chơi để hỗ trợ các góc khi cần thiết.`
      ],
      childrenActivity: [
        '- Trẻ nhanh nhẹn về các góc chơi, đeo bảng tên vai chơi và bắt tay vào công việc.',
        '- Trẻ say sưa thực hiện các hành động nhập vai, giao tiếp tự nhiên và lịch thiệp với bạn cùng góc.',
        '- Trẻ phối hợp nhịp nhàng, khéo léo hoàn thành từng hạng mục công việc được phân công.'
      ]
    },
    {
      stepNumber: 3,
      stepTitle: 'Bước 3. Chia sẻ',
      teacherActivity: [
        `- Cô quan sát và tạo điều kiện kết nối, thúc đẩy sự chia sẻ, giao lưu tích cực giữa các góc chơi:`,
        `  + Hướng dẫn góc gia đình đi siêu thị mua sắm thực phẩm và chào hỏi văn minh.`,
        `  + Gợi ý các bác thợ xây dựng sang phòng khám để kiểm tra sức khỏe định kỳ.`,
        `  + Khuyến khích góc nghệ thuật mang tranh hoa sang tặng công trình góc xây dựng.`,
        `- Cô khích lệ trẻ trao đổi kinh nghiệm, chia sẻ đồ dùng đồ chơi và hỗ trợ bạn khi bạn gặp khó khăn.`
      ],
      childrenActivity: [
        '- Trẻ hào hứng giao lưu, mang sản phẩm của góc mình đi chia sẻ với các góc bạn.',
        '- Các vai chơi đối thoại thân thiện, tạo nên không khí hoạt động xã hội thu nhỏ ấm áp và sống động.',
        '- Trẻ biết lắng nghe ý kiến của bạn, hỗ trợ bạn bè khi thực hiện thao tác khó.'
      ]
    },
    {
      stepNumber: 4,
      stepTitle: 'Bước 4. Vận dụng - Mở rộng',
      teacherActivity: [
        `- Cô gợi mở các tình huống chơi mới để trẻ vận dụng kỹ năng đã học giải quyết vấn đề sáng tạo:`,
        `  + Góc xây dựng: Bổ sung thêm lối đi cho người khuyết tật, thêm bồn hoa và đèn chiếu sáng công cộng.`,
        `  + Góc phân vai: Đưa tình huống một vị khách khó tính hoặc một em bé bị sốt để bác sĩ và gia đình phối hợp xử lý chu đáo.`,
        `  + Vận dụng nguyên vật liệu mở (vỏ hộp, lõi giấy, nắp chai, lá cây) để chế tạo thêm đồ dùng phục vụ trò chơi.`,
        `- Cô đi từng góc khích lệ sự sáng tạo độc đáo của từng nhóm.`
      ],
      childrenActivity: [
        '- Trẻ nhanh trí phối hợp cùng bạn giải quyết các tình huống phát sinh do cô gợi mở.',
        '- Trẻ hào hứng tận dụng nguyên vật liệu tái chế để sáng tạo thêm các vật dụng phục vụ cho vai chơi.',
        '- Công trình xây dựng và sản phẩm ở các góc ngày càng phong phú, hoàn thiện đẹp mắt.'
      ]
    },
    {
      stepNumber: 5,
      stepTitle: 'Bước 5. Đánh giá – Điều chỉnh',
      teacherActivity: [
        `- Cô dùng hiệu lệnh âm nhạc/xắc xô nhẹ nhàng báo hiệu kết thúc giờ chơi ở các góc.`,
        `- Cô tập trung trẻ lại tại 1 - 2 góc chơi tiêu biểu trong ngày (ví dụ: công trình tiêu biểu của góc xây dựng).`,
        `- Mời đại diện nhóm trưởng chia sẻ về công trình, vai chơi và những điều nhóm đã làm được.`,
        `- Cho trẻ các góc khác nhận xét, nêu cảm nhận và đóng góp ý kiến xây dựng thân ái.`,
        `- Cô nhận xét đánh giá tổng kết: khen ngợi tinh thần hợp tác, sáng tạo của trẻ; nhắc nhở điều chỉnh kịp thời những góc chưa liên kết tốt hoặc chưa cất đồ chơi đúng chỗ để làm tốt hơn ở giờ chơi sau.`,
        `- Hướng dẫn toàn bộ trẻ cùng nhau phân loại, thu dọn đồ dùng đồ chơi về đúng giá góc ngăn nắp, gọn gàng.`
      ],
      childrenActivity: [
        '- Khi nghe hiệu lệnh dừng chơi, trẻ tập trung tại góc chơi tiêu biểu theo chỉ dẫn của cô.',
        '- Đại diện nhóm tự tin giới thiệu công trình và chia sẻ quá trình hoạt động của nhóm mình.',
        '- Trẻ đóng góp ý kiến nhận xét chân thành cho nhóm bạn và lắng nghe cô đánh giá, điều chỉnh.',
        '- Toàn bộ trẻ tự giác phân loại và xếp đồ dùng đồ chơi vào đúng kệ góc ngay ngắn, trật tự.'
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Phát triển tình cảm và kỹ năng xã hội (Giao lưu, thỏa thuận, hợp tác); Phát triển ngôn ngữ (Giao tiếp theo vai chơi); Phát triển thẩm mỹ và sáng tạo`),
    objectives: {
      title: isNhaTre ? 'I. Mục đích' : 'I. Mục tiêu',
      knowledge: [
        `- Trẻ biết tên các góc chơi, nhận biết các đồ dùng đồ chơi và vai chơi tương ứng trong chủ đề.`,
        `- Trẻ hiểu mối quan hệ xã hội giữa các vai chơi và biết liên kết, chia sẻ giữa các góc với nhau.`,
        `- Trẻ biết luật chơi và nội quy giữ gìn đồ dùng đồ chơi trong lớp mầm non.`
      ],
      skills: [
        `- Rèn kỹ năng nhập vai, thể hiện hành động và lời nói phù hợp với vai chơi.`,
        `- Rèn kỹ năng thao tác với đồ vật, kỹ năng xây dựng lắp ghép khéo léo và sáng tạo.`,
        `- Rèn kỹ năng giao tiếp, thương lượng, giải quyết mâu thuẫn nhỏ và phối hợp nhóm.`
      ],
      qualities: [
        `- Tự tin: Tự do thể hiện ý tưởng và vai chơi của mình trước tập thể.`,
        `- Trách nhiệm: Có ý thức bảo quản đồ chơi, tự giác thu dọn sau khi chơi.`,
        `- Thân thiện: Hòa đồng, nhường nhịn và biết chia sẻ đồ chơi cùng bạn bè.`
      ],
      competencies: [
        `- Năng lực giao tiếp: Nhập vai tự nhiên, đối thoại lịch sự, biểu cảm phù hợp với từng vai chơi trong góc hoạt động.`,
        `- Năng lực hợp tác: Thỏa thuận vai chơi ăn ý, chia sẻ đồ chơi, liên kết các góc chơi và cùng bạn hoàn thành công trình chung.`,
        `- Năng lực tự lực: Tự chọn góc chơi yêu thích, tự hoàn thành nhiệm vụ của vai chơi và chủ động thu dọn đồ chơi ngăn nắp sau khi chơi.`,
        `- Năng lực giải quyết vấn đề và sáng tạo: Tự do sáng tạo ra các tình huống chơi phong phú, linh hoạt giải quyết mâu thuẫn nhỏ khi chơi.`,
        `- Năng lực thích ứng: Chấp hành tốt nội quy góc chơi, biết kiềm chế cảm xúc, kiên nhẫn chờ đến lượt và nhường nhịn bạn bè.`
      ],
      yccdCodes: ['TC2.1', 'NN1.3', 'TX2.2']
    },
    preparation: {
      teacherItems: [
        `- Các góc chơi được sắp xếp khoa học, có ranh giới rõ ràng, đồ chơi phong phú, sạch sẽ và an toàn.`,
        `- Bảng tên vai chơi, trang phục bác sĩ, tạp dề bán hàng, mũ thợ xây...`
      ],
      childrenItems: [
        `- Tâm thế vui vẻ, sẵn sàng tham gia hoạt động góc.`
      ],
      parentCoordination: [
        `- Phối hợp phụ huynh ủng hộ các nguyên vật liệu mở, hộp giấy, chai lọ tái chế phục vụ hoạt động góc.`
      ]
    },
    procedure: {
      title: 'III. Tiến hành hoạt động',
      steps
    },
    evaluationNotes: [
      `- Trẻ đạt tốt: Trẻ nhập vai tự nhiên, thể hiện tốt mối quan hệ giữa các vai chơi, công trình xây dựng phong phú và tự giác thu dọn đồ chơi.`,
      `- Trẻ cần hỗ trợ thêm: Giáo viên chú ý hỗ trợ thêm kỹ năng liên kết giữa các góc cho những trẻ còn lúng túng.`,
      `- Vệ sinh: Thường xuyên khử khuẩn, lau chùi đồ chơi ở các góc đảm bảo an toàn.`
    ]
  };
}

// =========================================================================
// 9. HOẠT ĐỘNG CHIỀU (AFTERNOON ACTIVITIES - 5 BƯỚC SƯ PHẠM CHUẨN)
// =========================================================================
export function synthesizeHdChieuLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'Sinh hoạt chiều: Vận động nhẹ, ôn luyện bài cũ, rèn kỹ năng, bình cờ nêu gương');
  const isNhaTre = data.ageGroup === '18-24-thang' || data.ageGroup === '24-36-thang';
  const isGhep = data.ageGroup === 'lop-ghep';

  const steps = [
    {
      stepNumber: 1,
      stepTitle: 'Bước 1. Khởi động',
      teacherActivity: [
        `- Cô mở một bản nhạc không lời êm dịu, đánh thức trẻ dậy nhẹ nhàng, tạo cảm giác khoan khoái, không giật mình.`,
        `- Hướng dẫn trẻ làm các động tác vận động nhẹ nhàng sau giấc ngủ trưa: vươn vai, xoay cổ tay, nghiêng lườn, thở sâu để cơ thể sảng khoái, tỉnh táo.`,
        `- Hướng dẫn trẻ tự giác xếp chăn gối cá nhân gọn gàng vào ngăn tủ lớp học.`,
        `- Cho trẻ đi vệ sinh, rửa mặt, chải đầu ngay ngắn.`,
        `- Tổ chức cho trẻ ăn quà chiều theo thực đơn của trường: nhắc trẻ mời cô và mời bạn lịch sự, ăn hết suất, nhai kỹ, không rơi vãi và uống nước sau khi ăn.`
      ],
      childrenActivity: [
        '- Trẻ thức dậy vui vẻ, tập các động tác vận động nhẹ theo sự dẫn dắt ấm áp của cô.',
        '- Trẻ tự giác xếp chăn gối vuông vắn cất vào tủ cá nhân.',
        '- Trẻ rửa mặt, chải tóc sạch sẽ và ngồi ngay ngắn vào bàn ăn.',
        `- Trẻ lễ phép mời cô và các bạn: + "Chúng con mời cô và các bạn cùng ăn quà chiều ạ!"`,
        '- Trẻ ăn ngon miệng, tự giác xếp bát thìa đúng nơi quy định.'
      ]
    },
    {
      stepNumber: 2,
      stepTitle: 'Bước 2. Khám phá - Trải nghiệm',
      teacherActivity: [
        `- Cô tập trung trẻ, dẫn dắt vào nội dung trọng tâm của buổi sinh hoạt chiều: "${lessonName}".`,
        `- Tổ chức cho trẻ trực tiếp trải nghiệm hoạt động trọng tâm theo kế hoạch:`,
        `  + Nếu là ôn luyện kiến thức: Cô cho trẻ nhắc lại nội dung bài học buổi sáng (bài thơ, bài hát, chữ số, khám phá khoa học), đàm thoại và củng cố kiến thức sâu sắc.`,
        `  + Nếu là rèn kỹ năng sống tự phục vụ: Cô làm mẫu thao tác (gấp quần áo, xếp ba lô, đi tất, cài cúc áo...), sau đó hướng dẫn từng trẻ tự tay thực hành trải nghiệm trực tiếp.`,
        `  + Nếu là làm quen kiến thức mới: Cho trẻ quan sát trước tranh ảnh, hiện vật gợi mở của bài học ngày mai.`,
        `- Cô ân cần theo sát, động viên khích lệ trẻ rụt rè và hỗ trợ kịp thời.`
      ],
      childrenActivity: [
        '- Trẻ chú ý lắng nghe cô phổ biến nội dung trọng tâm buổi chiều.',
        '- Trẻ tích cực tham gia trải nghiệm: ôn bài say sưa hoặc tự tay thực hành các thao tác kỹ năng sống.',
        `- Trẻ hào hứng trả lời câu hỏi và tự tay làm các thao tác: + "Thưa cô, con đã tự làm được rồi ạ!"`
      ]
    },
    {
      stepNumber: 3,
      stepTitle: 'Bước 3. Chia sẻ',
      teacherActivity: [
        `- Cô tạo không khí cởi mở để trẻ tự tin chia sẻ những điều mình vừa thực hiện được trong nội dung trọng tâm "${lessonName}".`,
        `- Cho trẻ giơ sản phẩm (quần áo đã gấp gọn, thẻ chữ/số, tranh tô) hoặc đứng lên thể hiện lại kỹ năng trước cả lớp.`,
        `- Cô khuyến khích trẻ chia sẻ kinh nghiệm: "Làm thế nào để các con gấp áo nhanh và thẳng mép như vậy?", "Bạn nào có mẹo nhớ bài nhanh chia sẻ cho cả lớp cùng nghe nào!"`,
        `- Cô ghi nhận, động viên sự tiến bộ của từng cá nhân.`
      ],
      childrenActivity: [
        '- Trẻ tự tin mang sản phẩm lên khoe với cô và các bạn.',
        '- Trẻ hào hứng chia sẻ kinh nghiệm và cách làm của mình với nụ cười tự hào.',
        '- Cả lớp vỗ tay khen ngợi tinh thần cố gắng của bạn.'
      ]
    },
    {
      stepNumber: 4,
      stepTitle: 'Bước 4. Vận dụng - Mở rộng',
      teacherActivity: [
        `- Cô tổ chức hoạt động vận dụng thực tế sôi nổi hoặc trò chơi dân gian nhẹ nhàng gắn với "${lessonName}":`,
        `  + Tổ chức trò chơi dân gian vui nhộn: "Nu na nu nống", "Tập tầm vông", "Chi chi chành chành", "Dung dăng dung dẻ".`,
        `  + Cho trẻ vận dụng kỹ năng vào thực tế: tự kiểm tra đồ dùng trong ba lô cá nhân, giúp bạn chỉnh lại cổ áo, lau sạch bàn ghế lớp học.`,
        `  + Cho trẻ chơi tự do theo ý thích ở các góc tĩnh (xem tranh truyện, xếp hình thông minh, tô màu).`,
        `- Cô quan sát, bao quát trẻ chơi an toàn, thân ái.`
      ],
      childrenActivity: [
        '- Trẻ hào hứng tham gia trò chơi dân gian cùng bạn bè, tiếng đọc vần vè rộn vang khắp lớp.',
        '- Trẻ vận dụng kỹ năng tự giác giúp đỡ bạn và kiểm tra đồ dùng cá nhân cẩn thận.',
        '- Trẻ về các góc tĩnh chơi ngoan, hòa đồng và giữ trật tự.'
      ]
    },
    {
      stepNumber: 5,
      stepTitle: 'Bước 5. Đánh giá – Điều chỉnh',
      teacherActivity: [
        `- Sinh hoạt nêu gương cuối ngày:`,
        `  + Cô nhắc lại 3 tiêu chuẩn bé ngoan trong ngày (chuyên cần đúng giờ; ăn ngủ ngoan; chăm chỉ học tập, vâng lời và đoàn kết với bạn).`,
        `  + Cho trẻ tự nhận xét bản thân và nhận xét các bạn trong tổ một cách trung thực, khách quan.`,
        `  + Cô nhận xét chung toàn lớp: biểu dương, khen ngợi những tiến bộ vượt bậc; đồng thời nhẹ nhàng nhắc nhở điều chỉnh những hành vi chưa ngoan để trẻ rút kinh nghiệm sửa đổi vào ngày mai.`,
        `  + Mời các bé đạt tiêu chuẩn lên cắm cờ bé ngoan / nhận hoa bé ngoan trong tiếng vỗ tay của cả lớp.`,
        `- Vệ sinh cá nhân, sửa sang trang phục ngay ngắn, nhắc trẻ lấy đúng ba lô của mình.`,
        `- Trả trẻ: Trao đổi ngắn gọn với phụ huynh về tình hình sức khỏe, ăn ngủ và học tập trong ngày của bé. Dạy trẻ lễ phép khoanh tay chào cô và chào bố mẹ khi ra về.`
      ],
      childrenActivity: [
        '- Trẻ ngồi ngay ngắn, tự tin nhận xét về tinh thần học tập của mình và của bạn trong ngày.',
        '- Trẻ lắng nghe lời nhận xét, điều chỉnh của cô với tinh thần cầu thị.',
        '- Trẻ hãnh diện lên cắm cờ bé ngoan trên bảng thi đua.',
        `- Trẻ tự giác đeo ba lô, lễ phép khoanh tay chào: + "Con chào cô con về ạ! Cháu chào bố mẹ ạ!"`
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Phát triển tình cảm và kỹ năng xã hội (Tự nhận xét, rèn nề nếp tự phục vụ); Phát triển ngôn ngữ (Giao tiếp chào hỏi lễ phép); Rèn luyện thể lực nhẹ nhàng`),
    objectives: {
      title: isNhaTre ? 'I. Mục đích' : 'I. Mục tiêu',
      knowledge: [
        `- Trẻ được ôn luyện, củng cố vững chắc các kiến thức, kỹ năng đã học trong ngày: ${lessonName}.`,
        `- Trẻ hiểu và nắm rõ các tiêu chuẩn bé ngoan cuối ngày.`,
        `- Trẻ biết các bước vệ sinh cá nhân và kỹ năng tự phục vụ bản thân.`
      ],
      skills: [
        `- Rèn kỹ năng tự phục vụ: tự gấp chăn gối, tự mặc quần áo, cài cúc, đi giày dép.`,
        `- Rèn kỹ năng tự nhận xét bản thân và nhận xét bạn một cách trung thực, khách quan.`,
        `- Rèn thói quen lễ phép: biết chào hỏi người lớn khi đến lớp cũng như khi ra về.`
      ],
      qualities: [
        `- Trung thực: Thật thà nhận khuyết điểm và khen ngợi bạn xứng đáng nhận cờ bé ngoan.`,
        `- Tự lập: Tự làm những việc vừa sức của mình, không ỷ lại vào người lớn.`,
        `- Chăm ngoan: Luôn có ý thức rèn luyện để trở thành con ngoan trò giỏi.`
      ],
      competencies: [
        `- Năng lực giao tiếp: Trò chuyện lễ phép, biết chào hỏi cô và bố mẹ, tự tin chia sẻ những điều thú vị đã trải nghiệm trong ngày.`,
        `- Năng lực hợp tác: Giúp đỡ bạn cùng thu dọn đệm gối, đồ dùng cá nhân và đồ chơi gọn gàng trước giờ ra về.`,
        `- Năng lực tự lực: Thành thạo các kỹ năng tự phục vụ (tự mặc quần áo, mang dép, lấy ba lô cá nhân) không ỷ lại người lớn.`,
        `- Năng lực giải quyết vấn đề và sáng tạo: Nhận biết hành vi đúng - sai của bản thân trong ngày, tự kiểm tra đồ dùng cá nhân cẩn thận.`,
        `- Năng lực thích ứng: Nhanh nhẹn chuyển đổi trạng thái từ ngủ dậy sang hoạt động chiều và ổn định nền nếp đón trả trẻ.`
      ],
      yccdCodes: ['TC1.3', 'TX2.1', 'NN1.1']
    },
    preparation: {
      teacherItems: [
        `- Bảng bé ngoan, cờ bé ngoan, hoa bé ngoan đầy đủ cho các tổ.`,
        `- Khăn mặt sạch, lược chải đầu, nước uống ấm cho trẻ.`,
        `- Học liệu phục vụ nội dung ôn luyện chiều.`
      ],
      childrenItems: [
        `- Ba lô, đồ dùng cá nhân được xếp ngăn nắp.`
      ],
      parentCoordination: [
        `- Trao đổi thường xuyên với phụ huynh về sự tiến bộ hàng ngày của con để cùng phối hợp giáo dục.`
      ]
    },
    procedure: {
      title: 'III. Tiến hành hoạt động',
      steps
    },
    evaluationNotes: [
      `- Trẻ đạt tốt: Trẻ tham gia hoạt động chiều vui vẻ, thực hiện tốt kỹ năng tự phục vụ và tự giác nêu gương bình cờ.`,
      `- Trẻ cần hỗ trợ thêm: Giáo viên tiếp tục động viên các trẻ còn nhút nhát để trẻ mạnh dạn hơn khi nhận xét trước lớp.`,
      `- Đảm bảo an toàn tuyệt đối trong giờ trả trẻ, chỉ trả trẻ cho người giám hộ hợp pháp.`
    ]
  };
}

// =========================================================================
// =========================================================================
// 9b. DẠY TRÒ CHƠI MỚI (NEW GAME PEDAGOGY ACROSS ALL CURRICULA)
// =========================================================================

export interface AuthenticGameDetails {
  fieldName: string;
  programTitle: string;
  knowledgeSpecific: string;
  skillSpecific: string;
  equipmentTeacher: string[];
  equipmentChildren: string[];
  cachChoiText: string;
  luatChoiText: string;
  coLamMau: string[];
  daMThoai: string[];
  playRounds: {
    round1: string;
    round2: string;
    round3: string;
  };
  childrenStep2: string[];
  childrenStep3: string[];
  step4Discussion: string[];
  step5CoolDown: string[];
  vietnameseEnhancement: string[];
}

export function getAuthenticGamePedagogy(gameName: string, programType: string, ageGroup?: string): AuthenticGameDetails {
  const norm = gameName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const lower = gameName.toLowerCase();

  // 1. KÉO CO (Chuẩn xác 100% theo phương pháp giáo dục thể chất mầm non)
  if (/kéo\s*co/i.test(lower) || /keo\s*co/i.test(norm)) {
    return {
      fieldName: 'GIÁO DỤC PHÁT TRIỂN THỂ CHẤT',
      programTitle: 'Phát triển Thể chất (Trò chơi dân gian rèn thể lực)',
      knowledgeSpecific: `Trẻ nhớ và biết chính xác tên trò chơi dân gian rèn thể lực: "Kéo co". Nắm vững tư thế đứng (chân trước chân sau), cách cầm dây thừng, quy tắc hạ thấp trọng tâm, ngả người về sau và dùng lực phối hợp kéo dây theo hiệu lệnh còi.`,
      skillSpecific: `Rèn luyện sức mạnh cơ bắp toàn thân (cơ tay, cơ chân, cơ lưng), sức bền, khả năng giữ thăng bằng và kỹ năng phối hợp lực nhịp nhàng, ăn ý với các thành viên trong đội.`,
      equipmentTeacher: [
        `Một sợi dây thừng thể dục mềm mại, chắc chắn dài 6 - 8m, ở chính giữa sợi dây buộc một dải vải (hoặc dải lụa) màu đỏ tươi làm mốc ranh giới.`,
        `Sân chơi rộng rãi, bằng phẳng, sạch sẽ, khô ráo, tuyệt đối an toàn chống trơn trượt.`,
        `Vạch ranh giới trung tâm và hai vạch giới hạn hai bên được vẽ rõ ràng trên mặt đất bằng vôi trắng hoặc băng dính nổi bật.`,
        `Còi trọng tài, xắc xô, hệ thống loa đài và nhạc nền thiếu nhi vui tươi, sôi động kích thích tinh thần thi đấu.`
      ],
      equipmentChildren: [
        `Trang phục thể dục mầm non gọn gàng, thoáng mát, đi giày bata hoặc giày vải mềm có đế cao su ma sát tốt.`,
        `Dải băng vải màu đeo tay phân biệt hai đội (Đội Đỏ và Đội Xanh).`
      ],
      cachChoiText: `Để chơi trò chơi kéo co, đầu tiên hai đội với số lượng thành viên bằng nhau sẽ đứng đối diện nhau qua một vạch ranh giới trung tâm được vẽ trên mặt đất, đồng thời cùng nắm chặt vào một sợi dây thừng có buộc một dải vải màu làm mốc ở chính giữa sao cho dải vải này nằm ngay trên vạch ranh giới. Khi nghe thấy tiếng còi hoặc hiệu lệnh bắt đầu của trọng tài, tất cả các thành viên của cả hai bên phải lập tức hạ thấp trọng tâm, bám chặt chân xuống đất, ngả người về phía sau và dùng tổng lực phối hợp nhịp nhàng để kéo sợi dây thừng về phía phần sân của mình. Quá trình thi đấu diễn ra liên tục cho đến khi dải vải màu ở giữa sợi dây bị kéo hoàn toàn qua vạch ranh giới về phía một đội, lúc đó đội kéo được dải vải về sân mình sẽ được tuyên bố là đội chiến thắng hiệp đấu.`,
      luatChoiText: `Chỉ được kéo khi nghe thấy tiếng còi hoặc hiệu lệnh bắt đầu của trọng tài. Các thành viên phải nắm chắc dây thừng, tuyệt đối không được buông tay bất thình lình để tránh làm ngã bạn. Đội nào kéo được dải vải màu vượt hoàn toàn qua vạch ranh giới sang phần sân của mình trước là đội chiến thắng hiệp đấu đó. Nếu có thành viên bị ngã hoặc vi phạm xuất phát trước hiệu lệnh thì hiệp đấu sẽ được tổ chức lại để đảm bảo công bằng.`,
      coLamMau: [
        `Lần 1: Cô làm mẫu tư thế đứng và cách cầm dây: đứng chân trước chân sau vững chãi bám chặt xuống đất, hai bàn tay nắm chắc dây thừng (tay thuận ở phía sau), hạ thấp trọng tâm, người hơi ngả về phía sau để giữ thăng bằng và dồn tổng lực kéo.`,
        `Lần 2: Cô mời 2 bạn đội trưởng đại diện lên đứng đối diện qua vạch ranh giới, cùng cầm dây thừng để cả lớp quan sát mốc dải vải màu nằm chính giữa vạch chuẩn, làm mẫu nhịp hô phối hợp 'Một, hai... kéo!' để cả lớp nắm vững nhịp phối hợp lực.`
      ],
      daMThoai: [
        `Cô hỏi trẻ: + "Bạn nào nhắc lại cho cô và cả lớp biết tên trò chơi hôm nay chúng mình học là gì?"`,
        `+ "Để kéo được dây thừng về phía đội mình, tư thế đứng chân và cách cầm dây thừng của các con như thế nào?"`,
        `+ "Khi thi đấu kéo co, vì sao chúng mình tuyệt đối không được buông tay bất thình lình?"`,
        `+ "Điều kiện nào để phân định một đội giành chiến thắng hiệp đấu?"`
      ],
      playRounds: {
        round1: `LƯỢT 1 (Chơi thử làm quen): Mỗi đội cử 4 - 5 bạn lên cầm dây kéo thử 1 hiệp ngắn. Cô đứng sát vạch ranh giới làm trọng tài, hướng dẫn trẻ cách hạ trọng tâm, ngả người và phối hợp kéo đều tay theo tiếng hô, kịp thời uốn nắn những bạn nắm dây chưa đúng cách.`,
        round2: `LƯỢT 2 (Thi đấu chính thức - Hiệp 1 & Hiệp 2 đổi sân): Cả hai đội bước vào thi đấu chính thức với đủ quân số. Bật nhạc cổ vũ sôi động. Cô thổi còi dứt khoát điều khiển trận đấu. Các bạn đứng ngoài reo hò cổ vũ nhiệt tình: "Kéo co... kéo co... đội mình cố lên!". Sau hiệp 1, hai đội đổi sân để đảm bảo công bằng.`,
        round3: `LƯỢT 3 (Hiệp đấu quyết định / Giao lưu nâng cao): Nếu tỉ số hòa 1-1, tổ chức hiệp 3 quyết định; hoặc cho các bạn nữ thi đấu với nhau, các bạn nam thi đấu với nhau tạo không khí hào hứng, kịch tính.`
      },
      childrenStep2: [
        `- Trẻ chăm chú lắng nghe cô giải thích cách chơi kéo co và ghi nhớ các quy định an toàn của luật chơi.`,
        `- Cả lớp dõi mắt quan sát cô hướng dẫn thế đứng chân trước chân sau, cách nắm dây thừng và ngả người về sau.`,
        `- Trẻ tự tin nhắc lại tên trò chơi, nhịp hô đồng đội và điều kiện giành chiến thắng hiệp đấu.`
      ],
      childrenStep3: [
        `- Trẻ hào hứng tham gia lượt chơi thử, bám chặt chân xuống sàn và học cách ngả người kéo dây theo hiệu lệnh.`,
        `- Hai đội thi đấu hết mình, nắm chắc dây thừng và phối hợp dùng tổng lực kéo dải vải màu về phần sân của mình.`,
        `- Trẻ bên ngoài vỗ tay hò reo cổ vũ cuồng nhiệt: "Đội Đỏ cố lên! Đội Xanh cố lên!" tạo không khí vô cùng sôi nổi.`
      ],
      step4Discussion: [
        `- Cô cho trẻ ngồi quây quần thả lỏng tay chân, hỏi đội chiến thắng: + "Bí quyết nào giúp đội của các con kéo được dải vải màu về sân mình nhanh như vậy?"`,
        `- Cô phân tích: + "Đó là nhờ tất cả các bạn trong đội đã bám chặt chân xuống sàn, cùng ngả người về sau và kéo thật đều tay theo nhịp hô đấy!"`,
        `- Tuyên dương tinh thần đoàn kết, chơi trung thực và an toàn của cả hai đội.`
      ],
      step5CoolDown: [
        `- Bật nhạc êm dịu, cho trẻ thực hiện các động tác hồi tĩnh: thả lỏng cổ tay, rung nhẹ bắp tay bắp chân, đi dạo nhẹ nhàng quanh sân hít thở sâu đưa nhịp tim về trạng thái ổn định.`,
        `- Cùng cô cuộn gọn dây thừng cất vào nơi quy định.`
      ],
      vietnameseEnhancement: [`"Kéo co"`, `"Hạ trọng tâm"`, `"Bám chặt chân"`, `"Ngả người"`, `"Đồng tâm hiệp lực"`]
    };
  }

  // 2. MÈO ĐUỔI CHUỘT
  if (/mèo\s*đuổi\s*chuột/i.test(lower) || /meo\s*duoi\s*chuot/i.test(norm)) {
    return {
      fieldName: 'GIÁO DỤC PHÁT TRIỂN THỂ CHẤT',
      programTitle: 'Phát triển Thể chất (Trò chơi vận động dân gian)',
      knowledgeSpecific: `Trẻ nhớ và biết tên trò chơi dân gian: "Mèo đuổi chuột". Nắm vững cách thức đóng vai (Mèo, Chuột hoặc các bạn làm cửa hang), biết chạy luồn lách qua các hang theo đúng quy định.`,
      skillSpecific: `Rèn luyện sự nhanh nhẹn, khéo léo khi chạy đổi hướng, khả năng định hướng không gian và phản xạ luồn lách qua các khoảng trống hẹp.`,
      equipmentTeacher: [
        `Sân chơi rộng rãi, bằng phẳng, sạch sẽ, không có chướng ngại vật nguy hiểm.`,
        `1 mũ nhân vật Mèo và 1 mũ nhân vật Chuột đáng yêu, xinh xắn.`,
        `Xắc xô hoặc còi, bài hát/bài đồng dao "Mèo đuổi chuột".`
      ],
      equipmentChildren: [
        `Trang phục gọn gàng, giày dép chắc chắn.`,
        `Tâm thế hào hứng, sẵn sàng nắm tay nhau tạo thành vòng tròn làm hang.`
      ],
      cachChoiText: `Cả lớp đứng thành một vòng tròn rộng rãi, các con nắm chặt tay nhau giơ cao qua đầu để tạo thành các "cửa hang". Chọn ra 2 bạn: 1 bạn đội mũ Mèo và 1 bạn đội mũ Chuột đứng quay lưng vào nhau ở giữa vòng tròn. Khi nghe cô hô hiệu lệnh "Bắt đầu!" hoặc tiếng xắc xô, Chuột nhanh nhẹn luồn lách qua các hang (khoảng trống giữa các bạn) để chạy trốn; Mèo phải chú ý quan sát thật nhanh và đuổi theo đúng những cửa hang mà Chuột vừa chui qua để tìm cách chạm tay vào Chuột. Các bạn đứng vòng tròn vừa vỗ tay vừa đọc nhịp nhàng bài đồng dao "Mèo đuổi chuột" hoặc hát cổ vũ náo nhiệt.`,
      luatChoiText: `Mèo bắt buộc phải chui đúng vào những cửa hang mà Chuột vừa chạy qua; nếu Mèo chui tắt hoặc chui sai hang là phạm quy và không được tính điểm. Chuột bị Mèo chạm nhẹ vào người xem như bị bắt và phải đổi vai chơi (hoặc nhảy lò cò quanh vòng tròn chúc mừng bạn). Các bạn đứng làm hang không được hạ tay cản đường khi Mèo và Chuột đang chui qua.`,
      coLamMau: [
        `Lần 1: Cô đóng vai Mèo, mời 1 bạn nhanh nhẹn đóng vai Chuột để làm mẫu cách luồn lách qua cửa hang: Chuột chui qua hang nào thì Mèo phải chạy đúng vào hang đó.`,
        `Lần 2: Mời 2 trẻ lên đóng vai Mèo và Chuột chơi thử một đoạn ngắn dưới sự hướng dẫn trực tiếp của cô.`
      ],
      daMThoai: [
        `+ "Khi Mèo đuổi Chuột, Mèo phải chạy như thế nào mới đúng luật?"`,
        `+ "Các bạn đứng vòng tròn làm hang phải giơ tay ra sao để bạn chui qua an toàn?"`,
        `+ "Khi nào thì Chuột bị coi là bị bắt?"`
      ],
      playRounds: {
        round1: `LƯỢT 1: Cho một cặp đôi chơi thử 1 vòng để cả lớp làm quen nhịp điệu và ghi nhớ luật chui đúng hang.`,
        round2: `LƯỢT 2: Cho 2 - 3 cặp đôi Mèo và Chuột thay phiên nhau thi tài đuổi bắt sôi nổi. Các bạn vòng tròn đọc to bài đồng dao cổ vũ.`,
        round3: `LƯỢT 3: Tăng thêm độ khó: Cùng lúc có 2 Chuột và 2 Mèo đuổi bắt trong vòng tròn, rèn luyện tối đa khả năng quan sát và phản xạ.`
      },
      childrenStep2: [
        `- Trẻ chăm chú lắng nghe cô phân tích quy tắc Mèo phải chui đúng hang của Chuột.`,
        `- Quan sát cô và bạn làm mẫu các thao tác luồn lách an toàn.`
      ],
      childrenStep3: [
        `- Bạn làm Chuột chạy khéo léo, bạn làm Mèo tập trung đuổi bám sát nút.`,
        `- Cả lớp nắm tay giơ cao, đọc vang bài đồng dao: "Chuột nhắt le te / Luồn các lỗ hổng...".`
      ],
      step4Discussion: [
        `- Khen ngợi bạn làm Chuột luồn lách nhanh nhẹn và bạn làm Mèo kiên trì, quan sát tinh mắt.`
      ],
      step5CoolDown: [
        `- Trẻ nắm tay nhau đi vòng tròn nhẹ nhàng, hít thở sâu, làm động tác mèo vươn vai thư giãn.`
      ],
      vietnameseEnhancement: [`"Mèo đuổi chuột"`, `"Cửa hang"`, `"Luồn lách"`, `"Đuổi bắt"`, `"Nhanh mắt"`]
    };
  }

  // 3. CÁO VÀ THỎ
  if (/cáo\s*và\s*thỏ/i.test(lower) || /cao\s*va\s*tho/i.test(norm)) {
    return {
      fieldName: 'GIÁO DỤC PHÁT TRIỂN THỂ CHẤT',
      programTitle: 'Phát triển Thể chất (Trò chơi vận động mô phỏng)',
      knowledgeSpecific: `Trẻ nhớ tên trò chơi vận động: "Cáo và thỏ". Nắm vững vai chơi của chú thỏ đi kiếm ăn và phản xạ chạy nhanh về chuồng khi nghe hiệu lệnh Cáo xuất hiện.`,
      skillSpecific: `Rèn luyện kỹ năng bật nhảy chụm chân mô phỏng thỏ nhảy, chạy nhanh đổi hướng và phản xạ thính giác nhạy bén trước hiệu lệnh.`,
      equipmentTeacher: [
        `1 mũ Cáo hung dữ, nhiều mũ Thỏ trắng tai dài cho cả lớp.`,
        `Các vòng thể dục hoặc vòng tròn vẽ trên sân làm "chuồng thỏ" (mỗi chuồng đủ 1 - 2 trẻ).`,
        `Xắc xô và bài hát "Trời nắng, trời mưa".`
      ],
      equipmentChildren: [
        `Mỗi trẻ đội một chiếc mũ thỏ xinh xắn, trang phục gọn gàng.`
      ],
      cachChoiText: `Cô chọn 1 bạn đóng vai Cáo ngồi thu mình ngủ gật ở góc sân (hang cáo). Các bạn còn lại đóng vai những chú Thỏ trắng xinh xắn đi kiếm ăn quanh sân, vừa đi vừa nhảy chân sáo hai tay giơ lên đầu làm tai thỏ vẫy vẫy và cùng đọc bài thơ "Trời nắng, trời mưa". Khi nghe cô hô to "Cáo xuất hiện rồi!", chú Cáo lập tức tỉnh dậy gầm gừ lao ra bắt thỏ; các chú thỏ phải nhanh chân chạy thật nhanh về đúng chuồng của mình (các vòng tròn hoặc khu vực được quy định sẵn trên sân) để trốn thoát.`,
      luatChoiText: `Mỗi chuồng chỉ chứa được 1 - 2 chú thỏ theo quy định. Chú thỏ nào chạy chậm bị Cáo chạm vào người khi chưa kịp vào chuồng sẽ bị Cáo bắt và phải đổi vai làm Cáo ở lượt tiếp theo (hoặc phải nhảy lò cò một vòng quanh chuồng).`,
      coLamMau: [
        `Lần 1: Cô làm mẫu động tác thỏ nhảy kiếm ăn (chụm 2 chân bật nhẹ nhàng, 2 tay đưa lên đầu làm tai vẫy) và phản xạ chạy nhanh về chuồng khi có báo động Cáo đến.`,
        `Lần 2: Mời 1 bạn làm Cáo, 2 bạn làm Thỏ thị phạm trực tiếp cho cả lớp xem.`
      ],
      daMThoai: [
        `+ "Khi trời nắng ấm, các chú thỏ đi kiếm ăn làm động tác như thế nào?"`,
        `+ "Khi nghe tiếng cô hô 'Cáo xuất hiện rồi!', các con phải làm gì thật nhanh?"`,
        `+ "Mỗi chuồng được chứa mấy chú thỏ?"`
      ],
      playRounds: {
        round1: `LƯỢT 1: Cả lớp làm thỏ đi kiếm ăn, cô đóng vai Cáo để làm quen tình huống và rèn phản xạ chạy về chuồng an toàn.`,
        round2: `LƯỢT 2: Chọn trẻ nhanh nhẹn lên đóng vai Cáo, cả lớp hào hứng nhảy kiếm ăn và chạy trốn khi có hiệu lệnh.`,
        round3: `LƯỢT 3: Tăng thêm 2 chú Cáo, giảm bớt 1 - 2 chuồng thỏ để tăng độ kịch tính và rèn phản xạ nhanh nhẹn.`
      },
      childrenStep2: [
        `- Trẻ hứng thú xem cô làm mẫu tai thỏ vẫy vẫy và bật nhảy chụm chân.`,
        `- Ghi nhớ quy tắc mỗi chuồng chỉ chứa 1 - 2 bạn.`
      ],
      childrenStep3: [
        `- Trẻ bật nhảy vui vẻ quanh sân, miệng đọc thơ: "Trời nắng, trời mưa thỏ đi tắm nắng...".`,
        `- Khi có báo động, trẻ chạy thoăn thoắt về đúng chuồng nép mình trốn Cáo.`
      ],
      step4Discussion: [
        `- Nhận xét những chú thỏ nhanh chân và chú cáo rình mồi kiên nhẫn.`
      ],
      step5CoolDown: [
        `- Trẻ làm thỏ con ngoan ngoãn đi dạo nhẹ nhàng quanh chuồng, vuốt ve đôi tai xinh xắn.`
      ],
      vietnameseEnhancement: [`"Cáo và thỏ"`, `"Tai thỏ"`, `"Bật nhảy"`, `"Về chuồng"`, `"Trốn thoát"`]
    };
  }

  // 4. RỒNG RẮN LÊN MÂY
  if (/rồng\s*rắn\s*lên\s*mây/i.test(lower) || /rong\s*ran/i.test(norm)) {
    return {
      fieldName: 'HOẠT ĐỘNG NGOÀI TRỜI (TRÒ CHƠI DÂN GIAN)',
      programTitle: 'Hoạt động Ngoài trời (Trò chơi dân gian tập thể)',
      knowledgeSpecific: `Trẻ nhớ tên trò chơi dân gian: "Rồng rắn lên mây". Thuộc lời bài ca dao đồng dao đối đáp với thầy thuốc, nắm rõ vai mẹ rồng rắn dang tay che chở và khúc đuôi luồn lách né tránh.`,
      skillSpecific: `Rèn luyện sự phối hợp vận động tập thể nhịp nhàng khi di chuyển uốn lượn, phản xạ né tránh linh hoạt và không làm đứt hàng.`,
      equipmentTeacher: [
        `Sân trường rộng rãi, rợp bóng cây xanh mát, sạch sẽ, an toàn.`,
        `1 mũ hoặc gậy Thầy thuốc dân gian, trang phục thoải mái.`,
        `Xắc xô gõ nhịp điệu đồng dao.`
      ],
      equipmentChildren: [
        `Trang phục vận động thoải mái, tâm thế vui vẻ, gắn kết.`
      ],
      cachChoiText: `Chọn 1 bạn đóng vai Thầy thuốc ngồi ở một vị trí cố định. Các bạn còn lại túm vạt áo hoặc đặt tay lên vai nhau tạo thành đoàn "rồng rắn" dài, bạn đầu hàng là mẹ rồng rắn dang tay bảo vệ. Đoàn rồng rắn vừa đi uốn lượn nhịp nhàng vừa đọc vang bài đồng dao: "Rồng rắn lên mây / Có cây lúc lắc / Có nhà điểm binh / Thầy thuốc có nhà hay không?". Khi đến trước mặt thầy thuốc, đôi bên đối đáp hỏi thăm chữa bệnh. Đến câu "Tha hồ thầy đuổi! Thầy đuổi khúc nào? - Thầy đuổi khúc đuôi!", Thầy thuốc lập tức lao ra tìm cách bắt bạn cuối hàng (khúc đuôi), người đầu hàng dang rộng hai tay chạy cản đường che chở, cả đoàn người phải uốn lượn né tránh khéo léo để đuôi không bị chạm vào.`,
      luatChoiText: `Đoàn rồng rắn không được để đứt khúc (buông tay). Nếu đoàn bị đứt khúc hoặc khúc đuôi bị Thầy thuốc chạm vào người thì bạn khúc đuôi sẽ phải đổi vai làm Thầy thuốc.`,
      coLamMau: [
        `Lần 1: Cô làm mẹ rồng rắn, hướng dẫn các con túm vạt áo nhau cách đi uốn lượn và đối đáp lời đồng dao.`,
        `Lần 2: Thị phạm động tác dang tay cản đường của người đứng đầu và cách cả đoàn uốn lượn che chắn cho khúc đuôi.`
      ],
      daMThoai: [
        `+ "Khi Thầy thuốc đòi đuổi khúc đuôi, người đứng đầu phải làm gì?"`,
        `+ "Cả đoàn rồng rắn phải di chuyển thế nào để không bị đứt khúc?"`
      ],
      playRounds: {
        round1: `LƯỢT 1: Cả lớp nối thành 1 đoàn rồng rắn đi dạo làm quen bài đồng dao và cách đối đáp nhịp nhàng với Thầy thuốc.`,
        round2: `LƯỢT 2: Thầy thuốc đuổi bắt quyết liệt, mẹ rồng rắn dang tay che chở, khúc đuôi né tránh thoăn thoắt.`,
        round3: `LƯỢT 3: Chia lớp thành 2 đoàn rồng rắn thi đua xem đoàn nào giữ hàng nguyên vẹn và bảo vệ khúc đuôi giỏi nhất.`
      },
      childrenStep2: [
        `- Trẻ thuộc lòng bài đồng dao và hiểu rõ nhiệm vụ bảo vệ bạn cuối hàng.`
      ],
      childrenStep3: [
        `- Trẻ nắm chắc vạt áo bạn, bước đi nhịp nhàng uốn lượn như rồng rắn, cất vang tiếng hát đồng dao.`,
        `- Hò reo vui vẻ khi che chở được bạn cuối hàng.`
      ],
      step4Discussion: [
        `- Khen ngợi tinh thần đoàn kết không rời tay của đoàn rồng rắn.`
      ],
      step5CoolDown: [
        `- Đoàn rồng rắn đi chậm rãi, nhẹ nhàng hít thở không khí trong lành ngoài trời.`
      ],
      vietnameseEnhancement: [`"Rồng rắn lên mây"`, `"Thầy thuốc"`, `"Khúc đuôi"`, `"Che chở"`, `"Không đứt khúc"`]
    };
  }

  // 5. BỊT MẮT BẮT DÊ
  if (/bịt\s*mắt\s*bắt\s*dê/i.test(lower) || /bit\s*mat/i.test(norm)) {
    return {
      fieldName: 'HOẠT ĐỘNG NGOÀI TRỜI (TRÒ CHƠI DÂN GIAN)',
      programTitle: 'Hoạt động Ngoài trời (Trò chơi dân gian rèn thính giác)',
      knowledgeSpecific: `Trẻ nhớ tên trò chơi dân gian: "Bịt mắt bắt dê". Hiểu rõ quy tắc lắng nghe âm thanh tiếng chuông lắc và tiếng kêu "be be" để định hướng người cần tìm.`,
      skillSpecific: `Phát triển thính giác định hướng không gian, rèn tính cẩn trọng, khéo léo và phản xạ né tránh nhẹ nhàng của cơ thể.`,
      equipmentTeacher: [
        `Khăn vải mềm, sạch sẽ dùng để bịt mắt an toàn.`,
        `1 chiếc chuông nhỏ lắc tay hoặc xắc xô con.`,
        `Vòng tròn sân chơi an toàn, bằng phẳng.`
      ],
      equipmentChildren: [
        `Trang phục gọn gàng, nắm tay tạo vòng tròn rào chắn.`
      ],
      cachChoiText: `Cả lớp nắm tay nhau đứng thành một vòng tròn khép kín làm hàng rào an toàn. Chọn 2 bạn vào giữa vòng tròn: 1 bạn dùng khăn vải mềm bịt kín mắt đóng vai "Người bắt", 1 bạn cầm chiếc chuông nhỏ đóng vai "Chú dê nhí". Khi trò chơi bắt đầu, chú dê thỉnh thoảng rung chuông và cất tiếng kêu "be be" rồi né tránh khéo léo; bạn bịt mắt phải lắng tai định hướng nguồn âm thanh tiếng chuông và tiếng gọi để phán đoán hướng di chuyển, nhẹ nhàng tiến đến chạm tay vào bạn làm dê.`,
      luatChoiText: `Người bắt không được ti hí mắt; chú dê phải di chuyển trong phạm vi vòng tròn, không được chạy thoát ra ngoài hàng rào; khi người bắt chạm vào dê thì đôi bạn đổi vai chơi hoặc chọn đôi bạn mới.`,
      coLamMau: [
        `Lần 1: Cô làm mẫu cách bịt mắt nhẹ nhàng, đứng lắng nghe tiếng chuông lắc từ các hướng để phán đoán vị trí.`,
        `Lần 2: Mời 2 trẻ lên đóng vai chú dê và người tìm chơi thử một đoạn ngắn.`
      ],
      daMThoai: [
        `+ "Khi bị bịt mắt, con làm cách nào để biết chú dê đang ở hướng nào?"`,
        `+ "Chú dê phải làm gì để báo hiệu vị trí cho bạn tìm?"`
      ],
      playRounds: {
        round1: `LƯỢT 1: 1 cặp trẻ chơi thử, cả lớp đứng vòng tròn reo hò cổ vũ vừa phải để bạn bịt mắt tập trung nghe tiếng chuông.`,
        round2: `LƯỢT 2: Đổi các cặp chơi khác nhau, khích lệ trẻ tự tin thể hiện vai chơi.`,
        round3: `LƯỢT 3: Tăng thêm 2 chú dê cùng lắc chuông để thử thách tài nghe của bạn bịt mắt.`
      },
      childrenStep2: [
        `- Trẻ chăm chú xem cô thị phạm cách lắng tai định vị âm thanh.`
      ],
      childrenStep3: [
        `- Trẻ lắng tai nghe tiếng "be be", bước đi nhẹ nhàng, cẩn thận chạm tay vào chú dê trong tiếng reo hò của các bạn.`
      ],
      step4Discussion: [
        `- Khen ngợi đôi tai thính nhạy của bạn bắt dê và sự khéo léo của chú dê.`
      ],
      step5CoolDown: [
        `- Tháo khăn bịt mắt, cả lớp xoa nhẹ mắt, chớp mắt nhẹ nhàng và đi dạo thả lỏng.`
      ],
      vietnameseEnhancement: [`"Bịt mắt bắt dê"`, `"Tiếng chuông"`, `"Lắng nghe"`, `"Định hướng"`, `"Be be"`]
    };
  }

  // 6. TÌM ĐÚNG SỐ NHÀ / VỀ ĐÚNG CHUỒNG (Toán học)
  if (/tìm.*(số\s*nhà|nhà)/i.test(lower) || /về\s*đúng\s*chuồng/i.test(lower) || /tim\s*dung\s*nha/i.test(norm)) {
    return {
      fieldName: 'PHÁT TRIỂN NHẬN THỨC (LÀM QUEN VỚI TOÁN)',
      programTitle: 'Làm quen với Toán (Trò chơi học tập nhận biết số lượng & hình khối)',
      knowledgeSpecific: `Trẻ nhớ tên trò chơi toán học: "${gameName}". Nhận biết chính xác các chữ số, số lượng chấm tròn hoặc hình khối tương ứng trên thẻ và biển số nhà.`,
      skillSpecific: `Rèn luyện kỹ năng quan sát, đếm nhanh, so sánh tương ứng 1-1 và khả năng định hướng không gian nhanh nhạy.`,
      equipmentTeacher: [
        `3 - 4 mô hình ngôi nhà (hoặc chiếc cổng chuồng) có gắn biển số (1, 2, 3, 4, 5) hoặc hình học (tròn, vuông, tam giác) rõ nét.`,
        `Rổ đựng thẻ số / thẻ chấm tròn / thẻ hình cho từng trẻ.`,
        `Xắc xô, loa đài phát các bài hát về ngôi nhà ấm áp.`
      ],
      equipmentChildren: [
        `Mỗi trẻ cầm trên tay 1 thẻ số hoặc thẻ hình học theo yêu cầu bài học.`
      ],
      cachChoiText: `Cô bố trí các góc sân làm "ngôi nhà" hoặc "chuồng" có gắn bảng chữ số (1, 2, 3, 4, 5...) hoặc thẻ chấm tròn/hình khối rõ ràng. Mỗi trẻ cầm trên tay một thẻ số hoặc thẻ chấm tròn. Trẻ vừa đi dạo quanh lớp vừa hát vang bài hát theo nhịp điệu. Khi nghe hiệu lệnh bất ngờ của cô: "Tìm nhà! Tìm nhà!" hoặc tiếng trống dồn dập, trẻ phải quan sát thật nhanh thẻ số trên tay mình và chạy thật nhanh về đúng ngôi nhà có chữ số/số chấm tròn tương ứng với thẻ đang cầm.`,
      luatChoiText: `Phải về đúng ngôi nhà có số lượng hoặc chữ số trùng khớp với thẻ trên tay mình; bạn nào về nhầm nhà hoặc chạy sau khi hết hiệu lệnh sẽ phải nhảy lò cò một vòng hoặc cùng bạn kiểm tra lại thẻ số.`,
      coLamMau: [
        `Lần 1: Cô cầm thẻ số 3 trên tay, đi dạo theo nhạc, khi có hiệu lệnh cô quan sát tìm đúng ngôi nhà số 3 và đứng trước cửa nhà giải thích rõ vì sao về nhà này.`,
        `Lần 2: Mời 2 trẻ cầm thẻ số 1 và số 2 thực hiện mẫu cho cả lớp xem.`
      ],
      daMThoai: [
        `+ "Trên tay con đang cầm thẻ có mấy chấm tròn (hoặc số mấy)?"`,
        `+ "Khi nghe cô hô 'Tìm nhà!', con phải chạy về ngôi nhà có biển số nào?"`
      ],
      playRounds: {
        round1: `LƯỢT 1: Cả lớp đi dạo vừa hát vừa làm quen vị trí các ngôi nhà, khi có hiệu lệnh chạy về nhà và đối chiếu thẻ.`,
        round2: `LƯỢT 2: Trẻ đổi thẻ số cho nhau để khám phá ngôi nhà mới, tăng tốc độ phản xạ.`,
        round3: `LƯỢT 3: Cô tráo đổi vị trí các ngôi nhà trên sân, đòi hỏi trẻ phải quan sát tinh mắt hơn.`
      },
      childrenStep2: [
        `- Trẻ hào hứng nhận thẻ số của mình, đọc to chữ số trên thẻ và quan sát các ngôi nhà xung quanh lớp.`
      ],
      childrenStep3: [
        `- Trẻ đi dạo nhún nhảy theo nhạc, khi nghe tiếng hô thì nhanh mắt tìm nhà và reo vang khi về đúng nhà.`
      ],
      step4Discussion: [
        `- Cô và các bạn cùng đi kiểm tra từng ngôi nhà, trẻ giơ cao thẻ số của mình đối chiếu với biển số nhà.`
      ],
      step5CoolDown: [
        `- Trẻ cất thẻ số gọn gàng vào rổ, nhẹ nhàng đi dạo quanh ngôi nhà thân yêu của mình.`
      ],
      vietnameseEnhancement: [`"Tìm đúng số nhà"`, `"Chữ số"`, `"Số lượng"`, `"Tương ứng"`, `"Đúng chuồng"`]
    };
  }

  // 7. CHIẾC TÚI KỲ DIỆU / CHIẾC HỘP BÍ MẬT (Khám phá)
  if (/túi\s*kỳ\s*diệu/i.test(lower) || /hộp\s*bí\s*mật/i.test(lower) || /tui\s*ky\s*dieu/i.test(norm) || /đoán\s*vật/i.test(lower)) {
    return {
      fieldName: 'PHÁT TRIỂN NHẬN THỨC (KHÁM PHÁ KHOA HỌC)',
      programTitle: 'Khám phá Khoa học (Trò chơi rèn luyện xúc giác & tư duy phán đoán)',
      knowledgeSpecific: `Trẻ nhớ tên trò chơi khám phá: "Chiếc túi kỳ diệu". Biết sử dụng đôi bàn tay để sờ nắn, cảm nhận hình dạng (tròn, dài, vuông), bề mặt (nhẵn, sần sùi) và độ cứng/mềm của đồ vật giấu kín.`,
      skillSpecific: `Rèn luyện xúc giác, khả năng liên tưởng, phán đoán và diễn đạt đặc điểm đồ vật bằng ngôn ngữ mạch lạc, chuẩn xác.`,
      equipmentTeacher: [
        `Một chiếc túi vải mềm bí mật hoặc chiếc hộp có khoét lỗ luồn tay vừa vặn.`,
        `Các mẫu vật phẩm thật an toàn: quả cam, quả chuối, củ cà rốt, khối gỗ, bóng tròn, gấu bông...`,
        `Khay đựng và hoa điểm tốt khen thưởng.`
      ],
      equipmentChildren: [
        `Tâm thế hào hứng, tò mò, ngồi quây quần hình chữ U quanh cô.`
      ],
      cachChoiText: `Cô chuẩn bị một chiếc túi vải bí mật chứa nhiều đồ vật/mẫu vật an toàn. Từng bạn lên tham gia sẽ luồn một tay vào miệng túi, dùng các ngón tay và lòng bàn tay sờ nắn, cảm nhận hình dáng, độ cứng, độ mềm, bề mặt nhẵn mịn hay sần sùi của đồ vật mà tuyệt đối không nhìn mắt vào túi. Trẻ diễn đạt to đặc điểm mình cảm nhận được trước lớp rồi nói tên phán đoán của mình: "Con sờ thấy vật này tròn xoe, vỏ hơi sần sùi, con đoán là quả cam!". Sau đó từ từ rút vật ra để cả lớp cùng kiểm chứng kết quả.`,
      luatChoiText: `Tuyệt đối không được mở miệng túi để nhìn trộm; chỉ được dùng bàn tay cảm nhận xúc giác; bạn nào đoán đúng tên và miêu tả được đặc điểm nổi bật sẽ được cả lớp thưởng một tràng pháo tay giòn giã.`,
      coLamMau: [
        `Lần 1: Cô luồn tay vào túi bí mật, vừa sờ vừa miêu tả cảm giác của các ngón tay cho cả lớp nghe, đoán tên rồi rút vật ra minh chứng.`,
        `Lần 2: Mời 1 bạn tự tin lên sờ thử và diễn đạt cảm giác dưới sự gợi mở của cô.`
      ],
      daMThoai: [
        `+ "Khi thò tay vào túi, các ngón tay của con cảm thấy đồ vật như thế nào?"`,
        `+ "Vì sao chúng mình không được nhìn mắt vào trong túi?"`
      ],
      playRounds: {
        round1: `LƯỢT 1: Cho các bạn lên khám phá các đồ vật quen thuộc có hình dáng đối lập rõ rệt (quả cam tròn - quả chuối dài).`,
        round2: `LƯỢT 2: Thử thách nâng cao với các vật có chất liệu đặc biệt (khối gỗ cứng - miếng xốp mềm, vỏ quả nhẵn - vỏ quả sần sùi).`,
        round3: `LƯỢT 3: Thi đua giữa 2 đội: Cô nêu tên vật cần tìm, trẻ luồn tay tìm đúng vật đó trong túi và lôi ra.`
      },
      childrenStep2: [
        `- Trẻ tròn xoe mắt tò mò nhìn chiếc túi bí mật, chăm chú nghe cô giải thích cách dùng tay cảm nhận.`
      ],
      childrenStep3: [
        `- Từng trẻ hào hứng lên luồn tay vào túi, nét mặt thích thú khi chạm vào đồ vật bí mật và nói to phán đoán của mình.`
      ],
      step4Discussion: [
        `- Khen ngợi đôi bàn tay kỳ diệu của các bé đã khám phá chính xác thế giới xung quanh.`
      ],
      step5CoolDown: [
        `- Cho trẻ xoa hai bàn tay vào nhau làm ấm đôi tay, múa bài múa ngón tay nhẹ nhàng.`
      ],
      vietnameseEnhancement: [`"Chiếc túi kỳ diệu"`, `"Sờ nắn"`, `"Cảm nhận"`, `"Tròn xoe"`, `"Sần sùi"`, `"Cứng mềm"`]
    };
  }

  // 8. CHIẾC GHẾ ÂM NHẠC / AI NHANH NHẤT (Âm nhạc)
  if (/ghế\s*âm\s*nhạc/i.test(lower) || /ai\s*nhanh\s*nhất/i.test(lower) || /ghe\s*am\s*nhac/i.test(norm)) {
    return {
      fieldName: 'GIÁO DỤC ÂM NHẠC',
      programTitle: 'Giáo dục Âm nhạc (Trò chơi rèn luyện tai nghe và phản xạ vận động)',
      knowledgeSpecific: `Trẻ nhớ tên trò chơi âm nhạc: "Chiếc ghế âm nhạc". Nhận biết được khi nào âm nhạc đang phát và khi nào âm nhạc đột ngột dừng lại để phản xạ hành động.`,
      skillSpecific: `Phát triển tai nghe âm nhạc, khả năng cảm thụ nhịp điệu tiết tấu và phản xạ ngồi nhanh, khéo léo vào ghế mà không xô đẩy bạn.`,
      equipmentTeacher: [
        `5 - 6 chiếc ghế mầm non xếp thành vòng tròn quay lưng vào nhau.`,
        `Đàn organ hoặc loa bluetooth với các đoạn nhạc thiếu nhi lúc vui nhộn dồn dập, lúc ngắt quãng bất ngờ.`,
        `Mũ múa hoặc hoa cài áo tặng người chiến thắng.`
      ],
      equipmentChildren: [
        `Trang phục gọn gàng, giày dép chắc chắn.`
      ],
      cachChoiText: `Cô xếp các chiếc ghế thành một vòng tròn quay lưng vào nhau ở giữa lớp, số lượng ghế luôn ít hơn số trẻ tham gia là 1 chiếc (ví dụ 6 trẻ thì xếp 5 ghế). Khi cô bật một bản nhạc sôi động vang lên, các con cùng đi vòng quanh các chiếc ghế, nhún nhảy và vỗ tay nhịp nhàng theo giai điệu. Khi bản nhạc bất ngờ tắt phụt, tất cả các bạn phải phản xạ cực nhanh để tìm và ngồi vào một chiếc ghế trống bất kỳ.`,
      luatChoiText: `Không được ngồi vào ghế khi nhạc chưa dừng; không được kéo ghế hoặc xô đẩy bạn; bạn nào không tìm được ghế khi nhạc tắt sẽ tạm dừng lượt chơi này hoặc biểu diễn một bài hát ngắn tặng cả lớp.`,
      coLamMau: [
        `Lần 1: Cô cùng 3 trẻ đi vòng quanh ghế nhún nhảy theo nhạc, khi nhạc dừng cô nhanh nhẹn ngồi vào ghế thị phạm phản xạ.`,
        `Lần 2: Nhắc nhở trẻ giữ khoảng cách an toàn, không chen lấn xô đẩy.`
      ],
      daMThoai: [
        `+ "Khi bản nhạc đang vang lên, chúng mình phải làm gì?"`,
        `+ "Khi nhạc bất ngờ tắt, các con phải làm gì thật nhanh?"`
      ],
      playRounds: {
        round1: `LƯỢT 1: Nhóm 6 trẻ lên chơi thử 1 vòng để làm quen tai nghe nhạc dừng.`,
        round2: `LƯỢT 2: Sau mỗi lượt nhạc tắt loại 1 ghế và 1 bạn, tiếp tục cho đến khi tìm ra người chiến thắng cuối cùng giành được chiếc ghế duy nhất.`,
        round3: `LƯỢT 3: Cho nhóm trẻ tiếp theo lên thi tài trong tiếng reo hò cổ vũ của cả lớp.`
      },
      childrenStep2: [
        `- Trẻ hào hứng đếm số ghế và nhận ra số ghế ít hơn số người chơi 1 chiếc.`
      ],
      childrenStep3: [
        `- Trẻ đi dạo nhún nhảy vui vẻ theo điệu nhạc, tai chăm chú lắng nghe và nhanh chân tìm ghế ngồi khi nhạc tắt.`
      ],
      step4Discussion: [
        `- Tuyên dương đôi tai thính nhạy và đôi chân nhanh nhẹn của các bé.`
      ],
      step5CoolDown: [
        `- Cả lớp ngồi trên ghế, cùng hát nhẹ nhàng một bài hát ru êm dịu thả lỏng tinh thần.`
      ],
      vietnameseEnhancement: [`"Chiếc ghế âm nhạc"`, `"Tai nghe nhạc"`, `"Nhạc dừng"`, `"Phản xạ nhanh"`, `"Ngồi ghế"`]
    };
  }

  // 9. TẬP TẦM VÔNG (Hoạt động chiều / Dân gian)
  if (/tập\s*tầm\s*vông/i.test(lower) || /tap\s*tam\s*vong/i.test(norm)) {
    return {
      fieldName: 'HOẠT ĐỘNG CHIỀU (TRÒ CHƠI DÂN GIAN NHẸ NHÀNG)',
      programTitle: 'Hoạt động Chiều (Trò chơi dân gian rèn quan sát và phán đoán)',
      knowledgeSpecific: `Trẻ nhớ tên bài đồng dao và trò chơi dân gian: "Tập tầm vông". Thuộc lời đồng dao, biết cách giấu đồ vật trong lòng bàn tay và nắm chặt xoay vòng.`,
      skillSpecific: `Rèn vận động tinh của các ngón tay, khả năng tập trung chú ý quan sát và phán đoán nhanh nhẹn.`,
      equipmentTeacher: [
        `Chiếu ngồi sạch sẽ, không gian ấm cúng.`,
        `Các viên sỏi tròn nhẵn an toàn, hạt gấm màu to hoặc khối đồ chơi nhỏ vừa lòng bàn tay trẻ.`
      ],
      equipmentChildren: [
        `Mỗi đôi bạn 1 viên sỏi nhỏ hoặc đồ chơi giấu tay.`
      ],
      cachChoiText: `Hai bạn ngồi đối diện nhau hoặc một bạn ngồi đối diện cô giáo. Bạn giấu vật cầm một viên sỏi/đồ chơi nhỏ trong một bàn tay, sau đó giấu hai tay ra sau lưng rồi nắm chặt hai tay đưa ra phía trước xoay vòng theo nhịp điệu bài đồng dao: "Tập tầm vông / Tay không tay có / Tập tầm vó / Tay có tay không...". Khi dứt câu "Tay nào có / Đố bạn biết tay nào không?", bạn đối diện phải quan sát tinh mắt và chỉ tay vào một bàn tay mà mình phán đoán có đồ vật. Bạn giấu vật từ từ xòe tay ra để kiểm tra.`,
      luatChoiText: `Đoán đúng theo lượt; bạn đoán đúng sẽ được nhận đồ vật và đổi vai làm người giấu vật ở lượt tiếp theo.`,
      coLamMau: [
        `Lần 1: Cô làm mẫu cùng 1 trẻ: giấu đồ chơi ra sau lưng, nắm chặt xoay 2 nắm tay trước mặt và đọc nhịp nhàng bài đồng dao.`,
        `Lần 2: Hướng dẫn trẻ cách quan sát cử chỉ và đoán đúng tay.`
      ],
      daMThoai: [
        `+ "Lời bài đồng dao Tập tầm vông như thế nào?"`,
        `+ "Khi đọc dứt câu đố, con phải làm gì để tìm đồ chơi?"`
      ],
      playRounds: {
        round1: `LƯỢT 1: Cô chơi cùng cả lớp, cả lớp cùng đoán xem đồ chơi giấu trong tay trái hay tay phải của cô.`,
        round2: `LƯỢT 2: Trẻ ngồi thành từng đôi đối diện nhau, thay phiên nhau giấu vật và đoán tay trong tiếng đọc đồng dao rộn rã.`,
        round3: `LƯỢT 3: Thi đua giữa các cặp đôi xem bạn nào đoán đúng liên tiếp nhiều lần nhất.`
      },
      childrenStep2: [
        `- Trẻ thích thú xem cô nắm tay xoay tròn và háo hức đoán tay có vật.`
      ],
      childrenStep3: [
        `- Từng đôi bạn ngồi quây quần, miệng đọc vang đồng dao, hai bàn tay nhỏ nhắn xoay đều nhịp nhàng.`
      ],
      step4Discussion: [
        `- Khen ngợi tinh thần chơi hòa thuận, vui vẻ của các đôi bạn.`
      ],
      step5CoolDown: [
        `- Trẻ xòe 10 ngón tay múa hát nhẹ nhàng bài "Xòe bàn tay, đếm ngón tay".`
      ],
      vietnameseEnhancement: [`"Tập tầm vông"`, `"Tay không tay có"`, `"Giấu vật"`, `"Đoán đúng"`, `"Xoay đều"`]
    };
  }

  // 10. CHẠY TIẾP SỨC
  if (/chạy\s*tiếp\s*sức/i.test(lower) || /tiếp\s*sức/i.test(lower) || /chay\s*tiep\s*suc/i.test(norm)) {
    return {
      fieldName: 'GIÁO DỤC PHÁT TRIỂN THỂ CHẤT',
      programTitle: 'Phát triển Thể chất (Trò chơi vận động tiếp sức)',
      knowledgeSpecific: `Trẻ nhớ tên trò chơi: "Chạy tiếp sức". Hiểu rõ quy tắc xếp hàng dọc, cầm gậy tiếp sức chạy vòng qua cờ mốc và trao tận tay cho bạn tiếp theo.`,
      skillSpecific: `Rèn luyện tốc độ chạy nhanh, kỹ năng phối hợp trao - nhận gậy tiếp sức nhịp nhàng và ý thức thi đua đồng đội.`,
      equipmentTeacher: [
        `2 - 3 chiếc gậy tiếp sức bằng nhựa hoặc ống giấy cuộn tròn mềm mại, an toàn.`,
        `2 - 3 lá cờ mốc ở đích, vạch xuất phát kẻ rõ ràng.`,
        `Còi trọng tài và loa phát nhạc cổ vũ sôi động.`
      ],
      equipmentChildren: [
        `Trang phục thể dục gọn gàng, giày bata bám đất tốt.`
      ],
      cachChoiText: `Chia lớp thành 2 - 3 đội có số lượng thành viên bằng nhau, xếp thành các hàng dọc đứng sau vạch xuất phát. Bạn đầu hàng của mỗi đội cầm một chiếc gậy tiếp sức (hoặc quả bóng/lá cờ). Khi có hiệu lệnh còi "Bắt đầu!", bạn đầu hàng chạy thật nhanh về phía cờ mốc ở đích, vòng qua cờ mốc rồi chạy thật nhanh về trao tận tay gậy tiếp sức cho bạn số hai, sau đó đi về đứng ở cuối hàng. Bạn số hai nhận được gậy mới được xuất phát và thực hiện tương tự cho đến bạn cuối cùng.`,
      luatChoiText: `Chỉ được xuất phát khi bạn phía trước đã chạy về và trao tận tay gậy tiếp sức, không được xuất phát trước vạch; làm rơi gậy phải nhặt lên tại chỗ rồi mới chạy tiếp; đội nào hoàn thành lượt chạy của tất cả thành viên trước là đội chiến thắng.`,
      coLamMau: [
        `Lần 1: Cô làm mẫu toàn bộ quy trình: cầm gậy xuất phát, chạy vòng qua cờ mốc và trao gậy vào tay bạn tiếp theo.`,
        `Lần 2: Mời 2 trẻ làm mẫu động tác trao và nhận gậy chính xác.`
      ],
      daMThoai: [
        `+ "Khi nào bạn tiếp theo mới được phép chạy xuất phát?"`,
        `+ "Nếu chẳng may làm rơi gậy tiếp sức giữa đường, con phải làm gì?"`
      ],
      playRounds: {
        round1: `LƯỢT 1: Mỗi đội cho 3 bạn chạy thử để làm quen kỹ năng trao gậy tận tay.`,
        round2: `LƯỢT 2: Toàn bộ thành viên các đội thi đấu chính thức trong tiếng hò reo cổ vũ cuồng nhiệt.`,
        round3: `LƯỢT 3: Tăng thêm khoảng cách cờ mốc ở đích để thử thách thêm sức bền của trẻ.`
      },
      childrenStep2: [
        `- Trẻ ghi nhớ quy tắc không được chạy trước khi bạn trao gậy.`
      ],
      childrenStep3: [
        `- Trẻ chạy hết tốc lực về đích, vòng qua cờ mốc và trao gậy chuẩn xác cho bạn.`
      ],
      step4Discussion: [
        `- Tuyên dương đội phối hợp ăn ý và động viên đội về sau cố gắng ở lần sau.`
      ],
      step5CoolDown: [
        `- Trẻ đi dạo quanh sân hít thở sâu, thả lỏng cơ chân và cơ tay.`
      ],
      vietnameseEnhancement: [`"Chạy tiếp sức"`, `"Gậy tiếp sức"`, `"Vòng qua mốc"`, `"Trao gậy"`, `"Cố lên"`]
    };
  }

  // 11. BẬT QUA VẬT CẢN CẮP CỜ / CẮP CỜ
  if (/bật\s*qua\s*vật\s*cản/i.test(lower) || /cắp\s*cờ/i.test(lower) || /cướp\s*cờ/i.test(lower)) {
    return {
      fieldName: 'GIÁO DỤC PHÁT TRIỂN THỂ CHẤT',
      programTitle: 'Phát triển Thể chất (Trò chơi vận động rèn sức bật)',
      knowledgeSpecific: `Trẻ nhớ tên trò chơi: "Bật qua vật cản cắp cờ". Nắm vững kỹ thuật bật chụm hai chân qua các vật cản liên tiếp mà không chạm chân vào vật, chạy lên cắp cờ mang về.`,
      skillSpecific: `Rèn sức bật của đôi chân, khả năng giữ thăng bằng khi tiếp đất bằng mũi bàn chân và tính nhanh nhẹn.`,
      equipmentTeacher: [
        `6 - 8 chướng ngại vật mềm xốp (cao 10 - 15cm) hoặc vòng thể dục đặt nối tiếp nhau.`,
        `2 ống cắm cờ và rổ đựng cờ màu đỏ, màu xanh ở cuối đường.`,
        `Vạch xuất phát và còi hiệu lệnh.`
      ],
      equipmentChildren: [
        `Trang phục gọn gàng, giày thể thao mềm.`
      ],
      cachChoiText: `Chia lớp thành 2 đội đứng sau vạch chuẩn. Phía trước mỗi đội bố trí 3 - 4 chướng ngại vật/vòng thể dục cách đều nhau, phía cuối đường là rổ cờ. Khi có hiệu lệnh, bạn đầu hàng dùng sức bật chụm chân liên tục qua các vật cản mà không chạm chân vào vật, chạy nhanh lên lấy 1 lá cờ cắm vào ống cờ của đội mình rồi chạy nhanh về cuối hàng. Bạn tiếp theo tiếp tục thực hiện.`,
      luatChoiText: `Chân chạm vào vật cản phải bật lại; mỗi lượt chỉ được cắp 1 lá cờ; đội nào cắp được nhiều cờ hơn trong thời gian một bản nhạc sẽ chiến thắng.`,
      coLamMau: [
        `Lần 1: Cô làm mẫu tư thế chuẩn bị: đứng trước vạch, nhún gối bật liên tục qua các vật cản tiếp đất nhẹ nhàng bằng nửa bàn chân trên, chạy cắp cờ cắm vào ống.`,
        `Lần 2: Mời 1 trẻ lên thực hiện mẫu cho cả lớp xem.`
      ],
      daMThoai: [
        `+ "Khi bật qua vật cản, con phải chú ý điều gì để không phạm quy?"`,
        `+ "Mỗi lượt chạy lên, con được cắp mấy lá cờ?"`
      ],
      playRounds: {
        round1: `LƯỢT 1: Mỗi đội 2 bạn chơi thử làm quen kỹ thuật bật nhún gối.`,
        round2: `LƯỢT 2: Cả hai đội thi đua cắp cờ tính điểm theo thời gian bản nhạc.`,
        round3: `LƯỢT 3: Tăng thêm 1 vật cản để nâng cao thử thách độ khéo léo.`
      },
      childrenStep2: [
        `- Quan sát cô hướng dẫn cách nhún gối lấy đà và bật chụm chân êm ái.`
      ],
      childrenStep3: [
        `- Trẻ bật nhảy thoăn thoắt, cắp cờ cắm ngay ngắn vào ống trong tiếng reo hò.`
      ],
      step4Discussion: [
        `- Cả lớp cùng đếm số cờ của hai đội và chúc mừng đội chiến thắng.`
      ],
      step5CoolDown: [
        `- Đi dạo rung lắc nhẹ cơ chân, thả lỏng cơ thể.`
      ],
      vietnameseEnhancement: [`"Bật qua vật cản"`, `"Cắp cờ"`, `"Nhún gối"`, `"Tiếp đất nhẹ"`, `"Chiến thắng"`]
    };
  }

  // 12. VÒNG QUAY CHỮ CÁI KỲ DIỆU / BẾN XE CHỮ CÁI
  if (/chữ\s*cái/i.test(lower) || /vòng\s*quay/i.test(lower) || /bến\s*xe/i.test(lower) || /chu\s*cai/i.test(norm)) {
    return {
      fieldName: 'PHÁT TRIỂN NGÔN NGỮ',
      programTitle: 'Phát triển Ngôn ngữ (Trò chơi nhận biết và phát âm chữ cái)',
      knowledgeSpecific: `Trẻ nhớ tên trò chơi chữ cái: "${gameName}". Nhận biết chính xác mặt chữ cái mục tiêu, cấu tạo nét chữ và cách phát âm chuẩn xác.`,
      skillSpecific: `Rèn luyện thính giác ngôn ngữ, phát âm to, rõ ràng, phản xạ nhận diện nhanh mặt chữ cái trong rổ đồ chơi.`,
      equipmentTeacher: [
        `Vòng quay chữ cái kỳ diệu gắn các chữ cái đã học (hoặc mô hình các bến xe chữ cái).`,
        `Rổ đựng thẻ chữ cái cho từng trẻ, loa đài phát nhạc nhẹ.`
      ],
      equipmentChildren: [
        `Mỗi trẻ một rổ nhỏ đựng các thẻ chữ cái tương ứng.`
      ],
      cachChoiText: `Cô đặt một vòng quay có gắn các ô chữ cái đã học. Trẻ đại diện lên dùng tay quay mạnh vòng quay. Khi vòng quay dừng lại, kim chỉ vào ô chữ cái nào thì tất cả các con phải nhanh mắt quan sát, tìm thật nhanh thẻ chữ cái tương ứng trong rổ của mình, giơ cao lên và phát âm to, dõng dạc 2 - 3 lần.`,
      luatChoiText: `Phải tìm đúng thẻ chữ cái kim đang chỉ và phát âm chuẩn xác khẩu hình; bạn nào tìm nhầm sẽ được bạn bên cạnh chỉ giúp và đọc lại cùng cả lớp.`,
      coLamMau: [
        `Lần 1: Cô quay mẫu vòng quay, kim chỉ chữ cái, cô tìm thẻ giơ lên và phát âm mẫu rõ nét khẩu hình.`,
        `Lần 2: Mời 1 trẻ lên quay và cả lớp cùng tìm thẻ thực hiện mẫu.`
      ],
      daMThoai: [
        `+ "Mũi tên đang chỉ vào chữ cái gì đây các con?"`,
        `+ "Chữ cái này gồm có những nét gì?"`
      ],
      playRounds: {
        round1: `LƯỢT 1: Quay chậm, cho trẻ quan sát kỹ và tìm thẻ phát âm cùng cô.`,
        round2: `LƯỢT 2: Thi đua giữa các tổ xem tổ nào giơ thẻ nhanh và phát âm đồng thanh to nhất.`,
        round3: `LƯỢT 3: Cô phát âm âm thanh chữ cái, trẻ quay kim về đúng chữ cái đó.`
      },
      childrenStep2: [
        `- Trẻ chăm chú nhìn vòng quay nhiều màu sắc và chuẩn bị rổ thẻ chữ cái sẵn sàng.`
      ],
      childrenStep3: [
        `- Trẻ nhanh mắt tìm đúng thẻ chữ cái, giơ cao và phát âm dõng dạc: "Chữ O... Chữ Ô...".`
      ],
      step4Discussion: [
        `- Khen ngợi các bé phát âm tròn vành rõ chữ và nhận diện chữ cái rất nhanh.`
      ],
      step5CoolDown: [
        `- Trẻ xếp thẻ chữ cái ngay ngắn vào rổ, hát nhẹ bài ca bảng chữ cái tiếng Việt.`
      ],
      vietnameseEnhancement: [`"Chữ cái"`, `"Vòng quay kỳ diệu"`, `"Phát âm chuẩn"`, `"Giơ thẻ"`, `"Mặt chữ"`]
    };
  }

  // 13. HEURISTIC ENGINE (DYNAMIC FALLBACK FOR ANY PRESCHOOL GAME)
  // Ensures that whatever game a teacher enters, it gets authentic, pedagogically rigorous, non-generic steps!
  let detectedField = 'PHÁT TRIỂN THỂ CHẤT';
  let detectedProgram = 'Phát triển Thể chất';
  let specificCachChoi = '';
  let specificLuatChoi = '';
  let specificCoLamMau: string[] = [];
  let specificDaMThoai: string[] = [];
  let specificEquipment: string[] = [];
  let specificVietnamese = [`"${gameName}"`, `"Đoàn kết"`, `"Khéo léo"`, `"Nhanh nhẹn"`, `"Tự tin"`];

  if (programType === 'toan' || /đếm|số|hình|toán/i.test(lower)) {
    detectedField = 'PHÁT TRIỂN NHẬN THỨC (TOÁN HỌC)';
    detectedProgram = 'Làm quen với Toán';
    specificEquipment = [
      `Không gian lớp học thoáng mát, sạch sẽ, bố trí các góc chơi mang chữ số, hình khối rõ ràng.`,
      `Các bộ thẻ số từ 1 đến 5 (hoặc 10), thẻ hình học, rổ đựng đồ chơi phục vụ trò chơi "${gameName}".`,
      `Loa đài phát nhạc nhẹ nhàng và hoa điểm tốt khen thưởng.`
    ];
    specificCachChoi = `Cô phổ biến cách chơi: Mỗi trẻ được phát một bộ học liệu (thẻ số, thẻ chấm tròn hoặc hình học). Khi có hiệu lệnh âm nhạc hoặc câu hỏi gợi mở của cô, các con quan sát nhanh, đếm số lượng và thực hiện thao tác tương ứng của trò chơi "${gameName}" (chạy về đích đúng số, ghép cặp tương ứng 1-1, hoặc phân loại hình khối vào đúng ô quy định).`;
    specificLuatChoi = `Phải chọn đúng thẻ hoặc về đúng vị trí khớp với yêu cầu của cô. Bạn nào nhầm lẫn sẽ được bạn trong đội gợi ý và thực hiện lại cùng cả lớp.`;
    specificCoLamMau = [
      `Lần 1: Cô thực hiện mẫu trọn vẹn thao tác đối chiếu số lượng và vị trí mốc của trò chơi "${gameName}".`,
      `Lần 2: Mời 1 trẻ đại diện lên chơi mẫu để các bạn phía dưới cùng quan sát thực tế.`
    ];
  } else if (programType === 'ngon-ngu' || /chữ|từ|vần|đọc|kể/i.test(lower)) {
    detectedField = 'PHÁT TRIỂN NGÔN NGỮ';
    detectedProgram = 'Phát triển Ngôn ngữ';
    specificEquipment = [
      `Bảng gắn chữ cái, tranh từ ngữ minh họa sinh động.`,
      `Rổ đựng thẻ chữ cái, thẻ hình ảnh hoặc xúc xắc ngôn ngữ phục vụ trò chơi "${gameName}".`
    ];
    specificCachChoi = `Hướng dẫn cách chơi: Khi có hiệu lệnh của cô hoặc vòng xoay dừng lại, các con chú ý quan sát thật nhanh thẻ chữ/thẻ từ của trò chơi "${gameName}", giơ cao thẻ lên trước ngực và phát âm to, rõ ràng, dõng dạc 2 - 3 lần.`;
    specificLuatChoi = `Phải giơ đúng thẻ và phát âm đúng khẩu hình mới được tính điểm cho đội mình.`;
    specificCoLamMau = [
      `Lần 1: Cô làm mẫu thao tác tìm thẻ và phát âm chuẩn xác từng âm tiết.`,
      `Lần 2: Cho 1 - 2 trẻ làm mẫu cùng cô trước cả lớp.`
    ];
  } else if (programType === 'am-nhac' || /hát|nhạc|múa|tiết tấu/i.test(lower)) {
    detectedField = 'GIÁO DỤC ÂM NHẠC';
    detectedProgram = 'Giáo dục Âm nhạc';
    specificEquipment = [
      `Đàn organ hoặc loa bluetooth chất lượng cao, các trích đoạn giai điệu âm nhạc rộn rã.`,
      `Dụng cụ gõ đệm (xắc xô, thanh gõ) và đạo cụ trò chơi "${gameName}".`
    ];
    specificCachChoi = `Cô bật giai điệu âm nhạc vui tươi. Cả lớp đi vòng tròn nhún nhảy, vỗ tay hoặc tạo dáng theo nhịp bài hát. Khi âm nhạc bất ngờ dừng lại hoặc chuyển đổi tiết tấu, các con phải nhanh trí thực hiện ngay nhiệm vụ của trò chơi "${gameName}" (đoán tên bài hát, tạo dáng tượng đá, hoặc ngồi vào vị trí quy định).`;
    specificLuatChoi = `Phải lắng nghe nhạc thật kỹ, không được hành động trước khi nhạc dừng và không xô đẩy bạn bè.`;
    specificCoLamMau = [
      `Lần 1: Cô cùng trẻ làm mẫu cách lắng nghe giai điệu và phản xạ chuẩn xác khi nhạc ngắt.`,
      `Lần 2: Mời 2 trẻ lên thị phạm trước lớp.`
    ];
  } else if (programType === 'kham-pha' || /khám phá|túi|hộp|vật|chìm|nổi/i.test(lower)) {
    detectedField = 'PHÁT TRIỂN NHẬN THỨC (KHÁM PHÁ)';
    detectedProgram = 'Khám phá Khoa học / Xã hội';
    specificEquipment = [
      `Các mẫu vật phẩm thật an toàn, khay đựng, hộp bí mật hoặc bảng tương tác cho trò chơi "${gameName}".`,
      `Huy hiệu bé ngoan và hoa điểm thưởng.`
    ];
    specificCachChoi = `Trẻ sử dụng các giác quan (thị giác, xúc giác, thính giác) để quan sát, sờ nắn hoặc trải nghiệm trực tiếp với đồ vật trong trò chơi "${gameName}", sau đó nói to đặc điểm nổi bật và phân loại vào đúng nhóm quy định.`;
    specificLuatChoi = `Thực hiện đúng theo lượt, tuân thủ quy định an toàn và tôn trọng ý kiến phán đoán của bạn bè.`;
    specificCoLamMau = [
      `Lần 1: Cô làm mẫu thao tác khám phá, hướng dẫn cách cảm nhận và diễn đạt thành câu hoàn chỉnh.`,
      `Lần 2: Cho 1 trẻ lên thực hiện mẫu dưới sự hướng dẫn của cô.`
    ];
  } else if (/đuổi|bắt/i.test(lower)) {
    detectedField = 'GIÁO DỤC PHÁT TRIỂN THỂ CHẤT';
    detectedProgram = 'Phát triển Thể chất (Trò chơi rượt đuổi vận động)';
    specificEquipment = [
      `Sân tập rộng rãi, bằng phẳng, sạch sẽ, an toàn tuyệt đối.`,
      `Mũ nhân vật phân vai, xắc xô hiệu lệnh.`
    ];
    specificCachChoi = `Chọn 1 - 2 bạn đóng vai người đi tìm/người đuổi đứng ở vị trí quy định. Các bạn còn lại đứng tự do trong sân. Khi có hiệu lệnh "Bắt đầu!", người đuổi nhanh nhẹn chạy tìm cách chạm tay vào các bạn; các bạn phải chạy nhanh về khu vực an toàn (chuồng/nhà) hoặc luồn lách né tránh khéo léo để không bị bắt.`;
    specificLuatChoi = `Chỉ được chạy trong phạm vi sân chơi quy định. Bạn nào bị chạm vào người trước khi về khu an toàn sẽ phải đổi vai chơi hoặc nhảy lò cò.`;
    specificCoLamMau = [
      `Lần 1: Cô làm mẫu cách né tránh và chạy an toàn không va chạm bạn.`,
      `Lần 2: Cho 2 trẻ đóng vai chơi mẫu thử 1 đoạn ngắn.`
    ];
  } else {
    detectedField = 'GIÁO DỤC PHÁT TRIỂN THỂ CHẤT';
    detectedProgram = 'Phát triển Thể chất';
    specificEquipment = [
      `Sân chơi rộng rãi, bằng phẳng, khô ráo và an toàn tuyệt đối cho trẻ mầm non.`,
      `Đồ dùng phục vụ trò chơi: Vạch mốc xuất phát, cờ đích, đạo cụ đặc trưng của trò chơi "${gameName}".`,
      `Hệ thống loa đài và nhạc nền thiếu nhi vui nhộn.`
    ];
    specificCachChoi = `Cô chia lớp thành các đội đứng ngay ngắn trước vạch xuất phát. Khi nghe tiếng còi hoặc hiệu lệnh bắt đầu, bạn đại diện của các đội nhanh nhẹn vận động, phối hợp khéo léo thực hiện nhiệm vụ đặc thù của trò chơi "${gameName}", sau đó chuyển lượt cho bạn tiếp theo để cả đội cùng hoàn thành bài chơi.`;
    specificLuatChoi = `Chỉ được xuất phát khi có hiệu lệnh của cô; thực hiện đúng thao tác và thứ tự lượt chơi; đội nào phối hợp ăn ý và hoàn thành nhiệm vụ đúng luật sẽ giành chiến thắng.`;
    specificCoLamMau = [
      `Lần 1: Cô làm mẫu toàn bộ các thao tác của trò chơi "${gameName}" chậm rãi, vừa làm vừa phân tích rõ ràng từng động tác.`,
      `Lần 2: Mời 1 - 2 trẻ nhanh nhẹn lên chơi mẫu cùng cô để cả lớp cùng quan sát thực tế.`
    ];
  }

  specificDaMThoai = [
    `Cô hỏi trẻ: + "Bạn nào nhắc lại cho cô và cả lớp cùng nghe tên trò chơi là gì nào?"`,
    `+ "Khi nghe thấy hiệu lệnh bắt đầu của cô, các con phải thực hiện động tác gì?"`,
    `+ "Những hành động nào bị coi là phạm quy trong trò chơi này?"`
  ];

  return {
    fieldName: detectedField,
    programTitle: detectedProgram,
    knowledgeSpecific: `Trẻ nhớ và biết chính xác tên trò chơi mới: "${gameName}". Nắm vững quy tắc chơi, cách thức phối hợp vận động/thao tác và các hiệu lệnh xuất phát của trò chơi.`,
    skillSpecific: `Rèn luyện các tố chất vận động hoặc năng lực nhận thức chuyên biệt; rèn phản xạ chuẩn xác, kịp thời và khả năng hợp tác đồng đội ăn ý.`,
    equipmentTeacher: specificEquipment,
    equipmentChildren: [
      `Trang phục gọn gàng, thoải mái, phù hợp thời tiết, đi giày dép chắc chắn an toàn cho vận động.`,
      `Tâm thế vui tươi, hào hứng, sẵn sàng tham gia trò chơi cùng cô và các bạn.`
    ],
    cachChoiText: specificCachChoi,
    luatChoiText: specificLuatChoi,
    coLamMau: specificCoLamMau,
    daMThoai: specificDaMThoai,
    playRounds: {
      round1: `LƯỢT 1 (Chơi thử làm quen): Cho một nhóm đại diện hoặc cả lớp cùng tham gia chơi thử 1 lượt. Cô quan sát bao quát, đứng cạnh hỗ trợ những trẻ còn lúng túng, nhắc nhở trẻ tuân thủ đúng hiệu lệnh và sửa sai kịp thời giúp trẻ tự tin.`,
      round2: `LƯỢT 2 (Thi đua giữa các tổ/đội): Cô chia lớp thành các đội thi đua. Bật nhạc nền rộn rã, sôi động. Cô đóng vai trò trọng tài công tâm, cất tiếng hô hiệu lệnh dứt khoát, cổ vũ tinh thần thi đua hết mình của các bé.`,
      round3: `LƯỢT 3 (Nâng cao thử thách / Đổi vai chơi): Cô tăng thêm độ khó cho trò chơi (ví dụ: rút ngắn thời gian nhạc, tăng khoảng cách di chuyển, hoặc hoán đổi vai chơi giữa các bạn). Khuyến khích trẻ phát huy tối đa sự nhanh nhẹn, khéo léo và phối hợp đồng đội.`
    },
    childrenStep2: [
      `- Trẻ chăm chú lắng nghe cô giải thích cách chơi và ghi nhớ các quy định của luật chơi.`,
      `- Cả lớp dõi mắt theo từng cử chỉ, thao tác cô làm mẫu và bạn chơi mẫu trên sân.`,
      `- Trẻ tích cực giơ tay trả lời các câu hỏi của cô về tên trò chơi, cách chơi và hiệu lệnh xuất phát.`
    ],
    childrenStep3: [
      `- Trẻ hào hứng tham gia lượt chơi thử, làm quen nhịp điệu và phối hợp nhịp nhàng theo hiệu lệnh của cô.`,
      `- Các đội bước vào lượt thi đua với khí thế sôi nổi, từng bé nhanh nhẹn hoàn thành nhiệm vụ của mình.`,
      `- Trẻ ở ngoài hàng hò reo, vỗ tay cổ vũ nồng nhiệt: "Bạn ơi cố lên! Đội mình cố lên!".`
    ],
    step4Discussion: [
      `- Cho trẻ ngồi quây quần bên cô, cùng thả lỏng và chia sẻ cảm xúc: + "Các con cảm thấy thế nào sau khi tham gia trò chơi '${gameName}' vừa rồi?"`,
      `- Cô hỏi đội chiến thắng: + "Bí quyết nào giúp đội của các con hoàn thành nhanh nhất và phối hợp ăn ý như vậy?"`,
      `- Nhận xét công tâm kết quả, tuyên dương tinh thần trung thực, đoàn kết của tất cả các đội chơi.`,
      `- Dặn dò trẻ rủ bạn bè và người thân cùng chơi trò chơi này vào giờ chơi ngoài trời hoặc khi về nhà.`
    ],
    step5CoolDown: [
      `- Bật nhạc không lời êm dịu, cho trẻ thực hiện các động tác hồi tĩnh nhẹ nhàng, thả lỏng tay chân, hít thở sâu đưa cơ thể về trạng thái thư thái.`,
      `- Tổng kết khen ngợi cả lớp, cùng cô thu dọn đồ dùng trò chơi gọn gàng vào nơi quy định.`
    ],
    vietnameseEnhancement: specificVietnamese
  };
}

export function synthesizeTroChoiMoiLessonPlan(data: any): LessonPlan {
  const rawGameProgram = (data.gameProgram || '').toLowerCase();
  const actType = (data.activityType || '').toLowerCase();
  const actLabel = (data.activityTypeLabel || '').toLowerCase();
  const rawLessonName = cleanText(data.lessonName || 'Kéo co');

  // Detect which curriculum/program the game belongs to
  let programType: 'the-chat' | 'toan' | 'ngon-ngu' | 'am-nhac' | 'kham-pha' | 'ngoai-troi' | 'hd-chieu' = 'the-chat';
  
  if (rawGameProgram.includes('toan') || actType === 'lam-quen-toan' || actLabel.includes('toán') || /đếm|số|hình|toán/i.test(rawLessonName)) {
    programType = 'toan';
  } else if (rawGameProgram.includes('ngon-ngu') || rawGameProgram.includes('chu-cai') || actType === 'lq-chu-cai' || actLabel.includes('ngôn ngữ') || actLabel.includes('chữ cái') || /chữ|vần|từ|phát âm/i.test(rawLessonName)) {
    programType = 'ngon-ngu';
  } else if (rawGameProgram.includes('am-nhac') || actType === 'am-nhac' || actLabel.includes('âm nhạc') || /hát|nhạc|giai điệu|tiết tấu|ghế âm nhạc/i.test(rawLessonName)) {
    programType = 'am-nhac';
  } else if (rawGameProgram.includes('kham-pha') || actType === 'kham-pha-xa-hoi' || actLabel.includes('khám phá') || /túi kỳ diệu|vật chìm|tiếng kêu/i.test(rawLessonName)) {
    programType = 'kham-pha';
  } else if (rawGameProgram.includes('ngoai-troi') || actType === 'hd-ngoai-troi' || actLabel.includes('ngoài trời') || /dân gian|rồng rắn|bịt mắt|kéo co/i.test(rawLessonName)) {
    programType = 'ngoai-troi';
  } else if (rawGameProgram.includes('chieu') || actType === 'hd-chieu' || actLabel.includes('chiều') || /tập tầm vông|chi chi chành chành/i.test(rawLessonName)) {
    programType = 'hd-chieu';
  } else {
    programType = 'the-chat';
  }

  let gameName = rawLessonName
    .replace(/^dạy\s+trò\s+chơi\s+mới\s*[:\-\—]?\s*/i, '')
    .replace(/^trò\s+chơi\s+mới\s*[:\-\—]?\s*/i, '')
    .replace(/^trò\s+chơi\s*[:\-\—]?\s*/i, '')
    .trim();

  if (!gameName) {
    if (programType === 'toan') gameName = 'Tìm đúng số nhà';
    else if (programType === 'ngon-ngu') gameName = 'Vòng quay chữ cái';
    else if (programType === 'am-nhac') gameName = 'Nghe giai điệu đoán tên bài hát';
    else if (programType === 'kham-pha') gameName = 'Chiếc túi kỳ diệu';
    else if (programType === 'ngoai-troi') gameName = 'Rồng rắn lên mây';
    else if (programType === 'hd-chieu') gameName = 'Tập tầm vông';
    else gameName = 'Kéo co';
  }

  const formattedLessonName = `Dạy trò chơi mới: ${gameName}`;
  const details = getAuthenticGamePedagogy(gameName, programType, data.ageGroup);

  const steps = [
    {
      stepNumber: 1,
      stepTitle: 'Bước 1. Gây hứng thú – Giới thiệu trò chơi mới',
      teacherActivity: [
        `- Cô tập trung trẻ bằng một tình huống bất ngờ (mở chiếc hộp quà bí mật, nhân vật hoạt hình gửi một bức thư thử thách hoặc bản nhạc sôi động vang lên).`,
        `- Cô trò chuyện khơi gợi: + "Hôm nay cô có một món quà vô cùng đặc biệt muốn dành tặng cho cả lớp mình. Các con có muốn biết đó là gì không nào?"`,
        `- Cô dẫn dắt tự nhiên giới thiệu tên bài: + "Đó chính là một trò chơi mới toanh, vô cùng sôi nổi và hào hứng mang tên: Trò chơi '${gameName}' thuộc chương trình ${details.programTitle}!"`,
        `- Khơi gợi sự tò mò, háo hức của trẻ: + "Các con đã sẵn sàng cùng cô khám phá xem trò chơi này chơi như thế nào chưa nào?"`
      ],
      childrenActivity: [
        `- Trẻ hào hứng xúm xít quanh cô, đôi mắt tròn xoe chăm chú hướng về hộp quà bí mật.`,
        `- Trẻ đồng thanh reo vui hưởng ứng: + "Có ạ!"`,
        `- Cả lớp hào hứng nhắc lại tên trò chơi mới: + "Trò chơi: ${gameName} ạ!"`,
        `- Trẻ tươi cười, vỗ tay rộn rã thể hiện tâm thế sẵn sàng tham gia hoạt động.`
      ]
    },
    {
      stepNumber: 2,
      stepTitle: 'Bước 2. Khám phá – Hướng dẫn cách chơi, luật chơi và cô chơi mẫu',
      teacherActivity: [
        `- Mục đích và ý nghĩa của trò chơi: + "Trò chơi '${gameName}' sẽ giúp chúng mình thêm nhanh nhẹn, khéo léo, khỏe mạnh và biết phối hợp thật ăn ý với các bạn trong đội đấy!"`,
        `- CÔ GIẢNG GIẢI CÁCH CHƠI TƯỜNG TẬN, CHUẨN XÁC, DỄ HIỂU:`,
        `  + ${details.cachChoiText}`,
        `- CÔ PHỔ BIẾN LUẬT CHƠI RÕ RÀNG:`,
        `  + ${details.luatChoiText}`,
        `- CÔ THỊ PHẠM / CHƠI MẪU:`,
        ...details.coLamMau.map(m => `  + ${m}`),
        `- ĐÀM THOẠI CỦNG CỐ CÁCH CHƠI VÀ LUẬT CHƠI:`,
        ...details.daMThoai.map(d => `  + ${d}`),
        `- Cô chốt lại những điểm then chốt của luật chơi, nhắc nhở các con chơi an toàn, trung thực và đoàn kết.`
      ],
      childrenActivity: details.childrenStep2
    },
    {
      stepNumber: 3,
      stepTitle: 'Bước 3. Bé thực hành trải nghiệm trò chơi',
      teacherActivity: [
        `- Tổ chức cho trẻ tham gia trò chơi qua các lượt từ làm quen đến thi đua nâng cao:`,
        `  + ${details.playRounds.round1}`,
        `  + ${details.playRounds.round2}`,
        `  + ${details.playRounds.round3}`,
        `- Cô bao quát toàn bộ sân chơi, giữ vai trò trọng tài công tâm, đảm bảo an toàn tuyệt đối và khích lệ trẻ cổ vũ văn minh cho bạn bè.`
      ],
      childrenActivity: details.childrenStep3
    },
    {
      stepNumber: 4,
      stepTitle: 'Bước 4. Chia sẻ – Nhận xét sau khi chơi & Mở rộng',
      teacherActivity: details.step4Discussion.map(item => `- ${item}`),
      childrenActivity: [
        `- Trẻ tươi cười rạng rỡ, hào hứng chia sẻ cảm xúc sau khi chơi cùng cô và các bạn.`,
        `- Cả lớp cùng vỗ tay giòn giã chúc mừng kết quả của các đội bạn và đội của mình.`,
        `- Trẻ lắng nghe cô nhận xét, rút kinh nghiệm cho những lần chơi sau.`,
        `- Trẻ hào hứng hứa với cô sẽ rủ bạn bè và người thân cùng chơi trò chơi này.`
      ]
    },
    {
      stepNumber: 5,
      stepTitle: 'Bước 5. Đánh giá – Điều chỉnh & Hồi tĩnh / Kết thúc',
      teacherActivity: details.step5CoolDown.map(item => `- ${item}`),
      childrenActivity: [
        `- Trẻ thực hiện các động tác hồi tĩnh nhẹ nhàng theo điệu nhạc êm dịu, thả lỏng cơ thể.`,
        `- Trẻ tươi cười, khoanh tay cảm ơn cô giáo: + "Chúng con cảm ơn cô ạ!"`,
        `- Trẻ tự giác cùng cô thu dọn đồ dùng, đạo cụ trò chơi xếp gọn gàng vào nơi quy định.`
      ]
    }
  ];

  return {
    id: `tro-choi-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    schoolName: data.schoolName || 'TRƯỜNG MẦM NON',
    locationName: data.locationName || 'XÃ DÀO SAN',
    ageGroup: data.ageGroup,
    ageGroupLabel: data.ageGroupLabel || 'Mẫu giáo',
    ghepType: data.ghepType,
    activityType: 'tro-choi-moi' as ActivityType,
    activityTypeLabel: `Dạy trò chơi mới (${details.programTitle})`,
    planFormat: data.planFormat || 'khong-du-an',
    mainTheme: data.mainTheme || 'Trò chơi rèn luyện kỹ năng và tinh thần đồng đội',
    subTheme: data.subTheme || gameName,
    lessonName: formattedLessonName,
    duration: data.duration || (data.ageGroup === '5-6-tuoi' ? '30 – 35 phút' : '25 – 30 phút'),
    teacherName: data.teacherName || 'Giáo viên',
    teachingDate: data.teachingDate || new Date().toLocaleDateString('vi-VN'),
    isNewGame: true,
    gameProgram: programType,
    integration: `Tích hợp Giáo dục Âm nhạc (nhạc nền trò chơi), Ngôn ngữ (hiệu lệnh, giao tiếp nhóm) và Giáo dục Kỹ năng sống (tinh thần đồng đội, chơi trung thực, an toàn).`,
    objectives: {
      title: 'I. MỤC ĐÍCH YÊU CẦU',
      knowledge: [
        details.knowledgeSpecific,
        `Trẻ hiểu được các quy tắc, hiệu lệnh bắt đầu và điều kiện phân định thắng thua của trò chơi.`,
        `Trẻ nắm được nhiệm vụ cá nhân trong mối quan hệ hợp tác gắn bó với các thành viên trong đội.`
      ],
      skills: [
        details.skillSpecific,
        `Rèn kỹ năng chơi trò chơi đúng luật, thao tác nhanh nhẹn, khéo léo và không phạm quy.`,
        `Phát triển kỹ năng giao tiếp, tinh thần đồng đội, biết lắng nghe, phối hợp ăn ý và hỗ trợ bạn cùng chơi.`
      ],
      qualities: [
        'Yêu thương: Thể hiện tình đoàn kết, biết quan tâm, động viên, cổ vũ bạn và giúp đỡ bạn cùng chơi trong đội.',
        'Tự tin: Hào hứng, tự tin, mạnh dạn xung phong tham gia trò chơi và vui vẻ thể hiện vai chơi trước tập thể.',
        'Trách nhiệm: Có ý thức chấp hành nghiêm túc luật chơi, tuân thủ hiệu lệnh của cô giáo, cùng bạn thu dọn và bảo quản đồ dùng đồ chơi.',
        'Trung thực: Chơi trung thực, không gian lận, không phạm quy, biết tôn trọng kết quả và vui vẻ chúc mừng đội bạn.'
      ],
      competencies: [
        'Năng lực giao tiếp: Trẻ biết lắng nghe hiệu lệnh, trao đổi phối hợp với bạn trong đội, trả lời to rõ ràng các câu hỏi về luật chơi.',
        'Năng lực hợp tác: Biết phối hợp nhịp nhàng, ăn ý với đồng đội để cùng nhau hoàn thành nhiệm vụ trò chơi.',
        'Năng lực tự lực: Tự giác tham gia vào lượt chơi, chủ động xử lý tình huống cá nhân theo đúng luật quy định.',
        'Năng lực giải quyết vấn đề và sáng tạo: Nhanh trí tìm cách di chuyển hoặc phản xạ khéo léo để đạt hiệu quả cao nhất mà không phạm quy.',
        'Năng lực thích ứng: Nhanh chóng hòa nhập vào nhịp độ trò chơi, làm quen với các thử thách mới hoặc khi tăng độ khó.'
      ],
      vietnameseEnhancement: details.vietnameseEnhancement
    },
    preparation: {
      teacherItems: details.equipmentTeacher,
      childrenItems: details.equipmentChildren,
      parentCoordination: [
        'Không yêu cầu (Khuyến khích phụ huynh cùng con chơi lại trò chơi này tại nhà để rèn luyện phản xạ và gắn kết gia đình).'
      ]
    },
    procedure: {
      title: 'III. Tiến hành hoạt động',
      steps
    },
    evaluationNotes: [
      `Trẻ đạt tốt (khoảng 85 - 90%): Trẻ nhớ tên trò chơi, nắm chắc luật chơi và cách chơi, phản xạ nhanh nhẹn, tự tin thi đua và đoàn kết với bạn.`,
      `Trẻ cần hỗ trợ thêm: Quan sát và nhắc nhở 1 - 2 trẻ còn nhút nhát hoặc phản xạ chưa kịp thời để bồi dưỡng thêm trong giờ chơi tự do.`
    ]
  };
}

// =========================================================================
// 10. KHÁM PHÁ (DISCOVERY - KHOA HỌC / XÃ HỘI)
// =========================================================================
export function synthesizeKhamPhaLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'Khám phá sự kỳ diệu của nước');
  const isGhep = data.ageGroup === 'lop-ghep';

  const steps = [
    {
      stepNumber: 1,
      stepTitle: 'Bước 1: Gây hứng thú',
      ...generateCreativeOpening(data, 'discovery')
    },
    {
      stepNumber: 2,
      stepTitle: 'Bước 2: Khám phá - Trải nghiệm',
      teacherActivity: [
        `- Cô chia trẻ về các nhóm nhỏ, phát khay học liệu trải nghiệm thực tế về ${lessonName} cho từng nhóm.`,
        `- Hướng dẫn trẻ sử dụng đa giác quan để khám phá đối tượng:`,
        `  + Thị giác: Quan sát hình dáng, màu sắc, kích thước, các bộ phận bên ngoài.`,
        `  + Xúc giác: Dùng tay sờ, cầm nắm, cảm nhận độ trơn, nhẵn, sần sùi, cứng, mềm, nóng, lạnh.`,
        `  + Khứu giác / Vị giác (nếu an toàn): Ngửi mùi thơm, nếm vị đặc trưng.`,
        `- Cho trẻ làm các thử nghiệm đơn giản (ví dụ: vật chìm - vật nổi, hòa tan trong nước, pha màu...).`,
        `- Cô đến từng nhóm đặt câu hỏi kích thích tư duy phản biện: + "Các con thấy điều gì đang xảy ra? Vì sao lại như vậy?"`
      ],
      childrenActivity: [
        '- Trẻ về nhóm, chăm chú dùng tay sờ, mắt nhìn và thao tác trực tiếp với vật thật.',
        '- Trẻ cùng nhau làm thử nghiệm nhỏ, hào hứng quan sát hiện tượng đổi màu hoặc chuyển động.',
        `- Trẻ ngạc nhiên thốt lên: + "Ôi lạ quá cô ơi, vật này nổi trên mặt nước này!"`
      ]
    },
    {
      stepNumber: 3,
      stepTitle: 'Bước 3: Chia sẻ - Thảo luận',
      teacherActivity: [
        `- Cô mời đại diện từng nhóm lên chia sẻ kết quả khám phá của nhóm mình trước lớp.`,
        `- Đàm thoại mở rộng cùng trẻ:`,
        `  + "Nhóm con vừa khám phá được những đặc điểm gì của ${lessonName}?"`,
        `  + "${lessonName} có lợi ích gì đối với cuộc sống của con người và môi trường xung quanh?"`,
        `  + "Chúng mình cần làm gì để bảo vệ và sử dụng ${lessonName} đúng cách?"`,
        `- Cô hệ thống hóa kiến thức bằng hình ảnh sinh động, khẳng định các đặc tính khoa học chuẩn mực.`,
        `- Giáo dục trẻ ý thức giữ gìn, bảo vệ môi trường và trân trọng nguồn tài nguyên.`
      ],
      childrenActivity: [
        '- Đại diện nhóm tự tin đứng dậy trình bày các phát hiện thú vị của nhóm mình.',
        '- Trẻ trả lời câu hỏi về công dụng và lợi ích thực tế của đối tượng trong đời sống.',
        '- Trẻ chăm chú theo dõi cô đúc kết kiến thức khoa học và ghi nhớ bài học.'
      ]
    },
    {
      stepNumber: 4,
      stepTitle: 'Bước 4: Vận dụng - Mở rộng',
      teacherActivity: [
        `- Cô tổ chức trò chơi khoa học củng cố kiến thức: "Đội viên tài ba" (hoặc "Ai nhanh mắt hơn", "Phân loại thông minh").`,
        `- Cô nêu rõ cách chơi, luật chơi: Trẻ phải vượt qua chướng ngại vật để gắn đúng các thẻ hình thể hiện đặc điểm/công dụng của ${lessonName} lên bảng của đội mình.`,
        `- Cho 2 đội thi đua nhau tiếp sức trong thời gian một bản nhạc sôi động.`,
        `- Cô cùng cả lớp kiểm tra kết quả của 2 đội, tuyên dương đội chiến thắng.`
      ],
      childrenActivity: [
        '- Trẻ chăm chú lắng nghe luật chơi.',
        '- Hai đội hào hứng thi đua tiếp sức, nhanh nhẹn lựa chọn đúng các hình ảnh tương ứng.',
        '- Cả lớp vỗ tay reo hò cổ vũ nhiệt tình cho các bạn thi đấu.'
      ]
    },
    {
      stepNumber: 5,
      stepTitle: 'Bước 5: Đánh giá - Điều chỉnh',
      teacherActivity: [
        `- Cô nhận xét tiết học, khen ngợi tinh thần say mê tìm tòi, khám phá khoa học của cả lớp.`,
        `- Gợi mở cho trẻ tiếp tục quan sát và tìm hiểu thêm về ${lessonName} khi về nhà cùng cha mẹ.`,
        `- Cho trẻ cùng cô thu dọn đồ dùng thí nghiệm gọn gàng, sạch sẽ.`
      ],
      childrenActivity: [
        '- Trẻ vui vẻ lắng nghe cô nhận xét.',
        `- Trẻ đồng thanh: + "Về nhà con sẽ làm thử nghiệm cho bố mẹ xem ạ!"`,
        '- Trẻ tự giác giúp cô cất dọn khay học liệu ngăn nắp.'
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Ngôn ngữ (Diễn đạt suy nghĩ, nhận xét khoa học); Kỹ năng sống (Bảo vệ môi trường, tiết kiệm tài nguyên); Thể chất (Trò chơi tiếp sức sôi nổi)`),
    objectives: {
      title: 'I. Mục tiêu',
      knowledge: [
        `- Trẻ nhận biết tên gọi, các đặc điểm nổi bật, tính chất và công dụng của ${lessonName}.`,
        `- Trẻ hiểu được mối quan hệ giữa ${lessonName} với đời sống con người và môi trường xung quanh.`,
        `- Trẻ biết cách sử dụng an toàn và giữ gìn đối tượng khám phá.`
      ],
      skills: [
        `- Rèn kỹ năng quan sát đa giác quan (nhìn, sờ, ngửi, nghe), kỹ năng so sánh, phân loại và phán đoán khoa học.`,
        `- Rèn kỹ năng làm việc nhóm, chia sẻ phát hiện và thuyết trình trước tập thể.`,
        `- Rèn kỹ năng giải quyết vấn đề đơn giản qua các thử nghiệm thực tế.`
      ],
      qualities: [
        `- Tò mò: Đam mê khám phá, thích tìm tòi những điều mới lạ trong thế giới tự nhiên.`,
        `- Trách nhiệm: Biết bảo vệ môi trường, giữ gìn tài nguyên sạch sẽ, không lãng phí.`,
        `- Trung thực: Báo cáo đúng những hiện tượng mà mình quan sát được.`
      ],
      competencies: [
        `- Năng lực giao tiếp: Tự tin đặt câu hỏi tìm tòi, sử dụng ngôn từ rõ ràng để diễn đạt các phát hiện khoa học về ${lessonName}.`,
        `- Năng lực hợp tác: Làm việc nhóm tích cực, biết phân công, chia sẻ dụng cụ thí nghiệm và cùng bạn thảo luận tìm ra kết quả.`,
        `- Năng lực tự lực: Tự chủ thực hiện các thao tác thử nghiệm, quan sát tỉ mỉ và kiên trì theo dõi diễn biến hiện tượng từ đầu đến cuối.`,
        `- Năng lực giải quyết vấn đề và sáng tạo: Vận dụng tư duy logic để so sánh, phán đoán và đề xuất các giải pháp khám phá sáng tạo mới mẻ.`,
        `- Năng lực thích ứng: Thích ứng tốt với môi trường trải nghiệm thực tế, nghiêm túc tuân thủ các quy tắc an toàn trong giờ khám phá.`
      ],
      yccdCodes: ['NT1.3', 'NT2.2', 'NN2.3']
    },
    preparation: {
      teacherItems: [
        `- Hộp bí mật, các video hoặc slide hình ảnh thực tế về ${lessonName}.`,
        `- Bảng thi đua, nhạc trò chơi sôi động.`
      ],
      childrenItems: [
        `- Khay học liệu trải nghiệm cho từng nhóm: các mẫu vật thật an toàn, kính lúp, cốc thìa thí nghiệm.`
      ],
      parentCoordination: [
        `- Khuyến khích phụ huynh cùng con làm các thí nghiệm vui đơn giản tại nhà.`
      ]
    },
    procedure: {
      title: 'III. Tiến hành hoạt động',
      steps
    },
    evaluationNotes: [
      `- Trẻ đạt tốt: Đa số trẻ say mê khám phá, nhận biết rõ đặc điểm của đối tượng và trả lời câu hỏi tự tin.`,
      `- Trẻ cần hỗ trợ thêm: Một số trẻ còn thụ động trong nhóm, giáo viên chú ý đặt câu hỏi trực tiếp để khích lệ trẻ.`,
      `- Đổi mới: Đưa thêm các dụng cụ trực quan sinh động để trẻ được thao tác nhiều hơn.`
    ]
  };
}

// =========================================================================
// 10B. KHÁM PHÁ XÃ HỘI (SOCIAL DISCOVERY: NGHỀ NGHIỆP, CON NGƯỜI, VĂN HÓA, LỄ HỘI, QUÊ HƯƠNG)
// =========================================================================
export function synthesizeKhamPhaXaHoiLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'Tìm hiểu về ngày Tết Trung thu');
  const isNhaTre = data.ageGroup === '18-24-thang' || data.ageGroup === '24-36-thang';
  const isMG34 = data.ageGroup === '3-4-tuoi';
  const isMG45 = data.ageGroup === '4-5-tuoi';
  const isMG56 = data.ageGroup === '5-6-tuoi';
  const isGhep = data.ageGroup === 'lop-ghep';
  const subTopic = detectSocialDiscoveryCategory(lessonName, data);
  const opening = generateCreativeOpening(data, 'social-discovery');

  let steps: any[] = [];
  let knowledge: string[] = [];
  let skills: string[] = [];
  let qualities: string[] = [];
  let competencies: string[] = [];
  let teacherItems: string[] = [...opening.prepItems];
  let childrenItems: string[] = [];
  let integrationText = '';

  if (isNhaTre) {
    // NHÀ TRẺ (18-24 THÁNG & 24-36 THÁNG): KHÁM PHÁ XÃ HỘI
    let step2Teacher: string[] = [];
    let step2Children: string[] = [];
    let step3Teacher: string[] = [];
    let step3Children: string[] = [];
    let step4Teacher: string[] = [];
    let step4Children: string[] = [];

    if (subTopic === 'festival') {
      // LỄ HỘI / TẾT TRUNG THU / NGÀY HỘI CHO NHÀ TRẺ
      step2Teacher = [
        `- Cô đưa chiếc đèn ông sao lấp lánh và chiếc bánh trung thu thơm lừng ra trước mắt trẻ: + "Đố các bé đây là gì? Đèn ông sao xinh đẹp của bé này!"`,
        `- Cô phát âm mẫu to, rõ ràng, ngọt ngào 2 - 3 lần: + "${lessonName}!", + "Đèn ông sao!", + "Bánh dẻo!"`,
        `- Cô đến từng bé, khuyến khích bé sờ vào cánh sao lấp lánh và bập bẹ nói theo cô: + "Đèn sao!", + "Bánh ngon!"`,
        `- Cô chỉ vào màu sắc rực rỡ của đèn và chiếc bánh tròn xoe: + "Đèn màu đỏ, màu vàng đẹp quá! Tết Trung thu vui quá!"`
      ];
      step2Children = [
        `- Trẻ tròn xoe mắt ngắm nhìn chiếc đèn ông sao rực rỡ và chiếc bánh thơm lừng.`,
        `- Cả lớp cùng bập bẹ nhắc lại từ khóa theo cô: + "Đèn sao!", + "Bánh ngon!"`,
        `- Từng trẻ đưa bàn tay nhỏ xinh chạm vào cánh sao và mỉm cười hớn hở.`
      ];
      step3Teacher = [
        `- Cô phát cho mỗi bé một chiếc đèn ông sao mini hoặc đèn lồng nhỏ.`,
        `- Cô mở bài hát 'Rước đèn tháng Tám' rộn rã, hướng dẫn trẻ cầm đèn vẫy vẫy theo nhịp: + "Bé cầm đèn đi chơi Trung thu cùng cô nào!"`
      ];
      step3Children = [
        `- Trẻ vui sướng đón nhận chiếc đèn nhỏ bằng hai tay.`,
        `- Trẻ cầm đèn vẫy nhẹ nhàng và chập chững bước đi theo cô trong tiếng nhạc rộn ràng.`
      ];
      step4Teacher = [
        `- Trò chơi củng cố: "Bé chọn đèn đẹp" (hoặc "Tìm quả bưởi tròn").`,
        `- Cô để đèn ông sao và đồ chơi quen thuộc trên thảm, gọi tên từng trẻ lên nhặt đúng chiếc đèn ông sao giơ lên.`
      ];
      step4Children = [
        `- Trẻ hào hứng bò/đi lên nhặt đúng chiếc đèn ông sao giơ cao reo vui: + "Đèn sao đây ạ!"`,
        `- Cả lớp vỗ tay hoan hô bạn.`
      ];
      teacherItems.push(
        `- Chiếc đèn ông sao lớn nhiều màu sắc, bánh dẻo/bánh nướng mẫu, quả bưởi tròn xoe.`,
        `- Đầu lân mini, trống lắc, loa phát nhạc các bài hát Trung thu vui nhộn.`
      );
      childrenItems.push(
        `- Mỗi trẻ 1 chiếc đèn ông sao mini hoặc đèn lồng giấy an toàn.`
      );
      integrationText = 'Phát triển ngôn ngữ (Nhận biết tập nói về ngày hội Tết Trung thu); Phát triển thể chất (Cầm đèn dạo chơi theo nhạc)';
    } else if (subTopic === 'traffic') {
      step2Teacher = [
        `- Cô đưa mô hình xe ô tô / xe máy có tiếng còi bíp bíp ra: + "Xe gì đây các bé? Xe ô tô chạy bon bon!"`,
        `- Cô phát âm mẫu to, rõ: + "Xe ô tô!", + "Bíp bíp!"`,
        `- Cô cho từng bé chạm tay vào bánh xe lăn tròn: + "Bánh xe lăn tròn này!"`
      ];
      step2Children = [
        `- Trẻ chăm chú nhìn chiếc xe chuyển động và bập bẹ: + "Ô tô!", + "Bíp bíp!"`,
        `- Trẻ thích thú dùng tay đẩy nhẹ cho xe lăn bánh.`
      ];
      step3Teacher = [
        `- Cô hướng dẫn bé làm động tác bác tài xế lái xe ô tô: hai tay cầm vô lăng xoay tròn: + "Bé lái ô tô bon bon!"`
      ];
      step3Children = [
        `- Trẻ hào hứng đưa hai tay ra làm vô lăng xoay lắc lư theo cô.`
      ];
      step4Teacher = [
        `- Trò chơi: "Ô tô về bến". Cô làm bến đỗ, gọi tên trẻ lái xe về bến với cô.`
      ];
      step4Children = [
        `- Trẻ chạy lon ton về phía cô, miệng kêu "bíp bíp" vui vẻ.`
      ];
      teacherItems.push(`- Mô hình xe ô tô, xe máy to đẹp, còi kêu vui tai.`);
      childrenItems.push(`- Mỗi trẻ một chiếc xe ô tô đồ chơi nhỏ an toàn.`);
      integrationText = 'Phát triển ngôn ngữ (Nhận biết tập nói tên phương tiện giao thông); Vận động theo nhạc';
    } else {
      // General / Family / School / Profession
      step2Teacher = [
        `- Cô cho trẻ quan sát hình ảnh thật / mô hình trực quan sinh động về ${lessonName}, giọng điệu ngọt ngào, âu yếm: + "Ai đến thăm lớp chúng mình đây các bé? Cùng xem nào!"`,
        `- Cô phát âm mẫu to, chậm, rõ ràng 2 - 3 lần: + "${lessonName}"`,
        `- Cô đến gần từng trẻ, nhẹ nhàng khuyến khích: + "Bé ngoan nhắc lại cùng cô nào: '${lessonName}'!"`,
        `- Cô chỉ vào đặc điểm nổi bật nhất: + "Đây là gì nào? Đẹp quá đúng không các con?"`
      ];
      step2Children = [
        `- Trẻ tròn xoe mắt chăm chú nhìn cô và hình ảnh trực quan, mỉm cười rạng rỡ.`,
        `- Cả lớp cùng bập bẹ nhắc lại từ khóa theo cô: + "${lessonName}!"`,
        `- Từng trẻ phát âm từ ngữ ngắn gọn với sự âu yếm động viên của cô.`
      ];
      step3Teacher = [
        `- Cô tổ chức tình huống gắn kết tình cảm thực tế: Cho trẻ cầm nắm, sờ nắn đồ vật hoặc thể hiện cử chỉ yêu thương.`,
        `- Cô phát cho mỗi bé một món đồ chơi/học liệu an toàn gắn với ${lessonName} để bé trải nghiệm.`
      ];
      step3Children = [
        `- Trẻ vui sướng đón nhận đồ dùng từ tay cô bằng hai tay.`,
        `- Trẻ vui vẻ khám phá và cùng cười đùa hòa thuận.`
      ];
      step4Teacher = [
        `- Trò chơi củng cố: "Bé tìm đúng đồ dùng/hình ảnh". Cô gọi tên đối tượng, khuyến khích trẻ tìm đúng và giơ cao.`
      ];
      step4Children = [
        `- Trẻ hào hứng chọn đúng tranh/đồ chơi và reo vui khoe với cô.`
      ];
      teacherItems.push(`- Tranh ảnh to rõ nét, mô hình sinh động về ${lessonName}, loa nghe nhạc.`);
      childrenItems.push(`- Đồ dùng an toàn cho trẻ thao tác.`);
      integrationText = 'Phát triển ngôn ngữ (Nhận biết tập nói về đối tượng gần gũi); Tình cảm - Kỹ năng xã hội';
    }

    steps = [
      {
        stepNumber: 1,
        stepTitle: '1. Khởi động và tạo cảm xúc ấm áp',
        teacherActivity: opening.teacherActivity,
        childrenActivity: opening.childrenActivity
      },
      {
        stepNumber: 2,
        stepTitle: '2. Nhận biết tập nói về đối tượng xã hội gần gũi',
        teacherActivity: step2Teacher,
        childrenActivity: step2Children
      },
      {
        stepNumber: 3,
        stepTitle: '3. Trải nghiệm tương tác và rèn thói quen tốt',
        teacherActivity: step3Teacher,
        childrenActivity: step3Children
      },
      {
        stepNumber: 4,
        stepTitle: '4. Trò chơi củng cố vui tươi',
        teacherActivity: step4Teacher,
        childrenActivity: step4Children
      },
      {
        stepNumber: 5,
        stepTitle: '5. Đánh giá và kết thúc vui vẻ',
        teacherActivity: [
          `- Cô âu yếm vuốt ve, khen ngợi các bé hôm nay học ngoan, biết nói to rõ ràng từ khóa về ${lessonName}.`,
          `- Bật bài hát thiếu nhi vui tươi phù hợp với bài học, cô và trẻ cùng nhún nhảy nhẹ nhàng chuyển sang hoạt động tiếp theo.`
        ],
        childrenActivity: [
          `- Trẻ vui sướng sà vào lòng cô, lắng nghe lời khen ấm áp.`,
          `- Trẻ nhún nhảy nhịp nhàng vỗ tay theo bài hát vui tươi.`
        ]
      }
    ];

    knowledge = [
      `- Trẻ nhận biết và phát âm được tên gọi bài học: ${lessonName}.`,
      `- Trẻ nhận biết được 1 - 2 đặc điểm nổi bật nhất của đối tượng khám phá.`,
      `- Trẻ cảm nhận được không khí vui tươi, gần gũi của môi trường xung quanh.`
    ];
    skills = [
      `- Rèn kỹ năng phát âm rõ ràng từ khóa, nói câu ngắn từ 2 - 4 từ.`,
      `- Rèn kỹ năng chỉ tay đúng đối tượng và phản xạ khi nghe cô gọi tên.`,
      `- Rèn vận động khéo léo của đôi bàn tay khi cầm nắm, thao tác với đồ vật.`
    ];
    qualities = [
      `- Thân thiện: Hòa đồng, vui vẻ đến lớp, thích khám phá thế giới xung quanh.`,
      `- Ngoan ngoãn: Biết vâng lời cô giáo, biết chia sẻ đồ chơi cùng bạn.`
    ];
    competencies = [
      `- Năng lực giao tiếp: Bước đầu dùng cử chỉ và ngôn ngữ ngắn gọn để biểu lộ cảm xúc và gọi tên đối tượng.`,
      `- Năng lực thích ứng: Gắn bó với cô giáo, bạn bè và hứng thú tham gia các hoạt động tập thể.`
    ];

    return {
      ...createBaseLessonPlan(data, lessonName, integrationText),
      objectives: {
        title: 'I. Mục đích',
        knowledge,
        skills,
        qualities,
        competencies,
        yccdCodes: ['KPXH-NT1.1', 'NN-NT2.1', 'TC-NT1.2']
      },
      preparation: {
        teacherItems,
        childrenItems
      },
      procedure: {
        title: 'III. Tiến hành hoạt động',
        steps
      },
      evaluationNotes: [
        `- Trẻ đạt tốt: Đa số trẻ vui vẻ, bập bẹ nói theo cô và hào hứng tương tác với đồ dùng khám phá.`,
        `- Trẻ cần hỗ trợ thêm: Một vài trẻ còn rụt rè, cô ân cần cầm tay dắt trẻ cùng tham gia.`
      ]
    };
  }

  // =========================================================================
  // MẪU GIÁO (3-4, 4-5, 5-6 TUỔI VÀ LỚP GHÉP): KHÁM PHÁ XÃ HỘI
  // =========================================================================
  let step2Teacher: string[] = [];
  let step2Children: string[] = [];
  let step3Teacher: string[] = [];
  let step3Children: string[] = [];
  let step4Teacher: string[] = [];
  let step4Children: string[] = [];

  if (subTopic === 'festival') {
    // 1. LỄ HỘI / TẾT TRUNG THU / NGÀY HỘI VĂN HÓA TRUYỀN THỐNG
    step2Teacher = [
      `- Cô cho trẻ về các nhóm, cùng hướng mắt lên màn hình xem video clip phóng sự rực rỡ về không khí ngày Tết Trung thu / ngày hội:`,
      `  + "Các con vừa được xem những hình ảnh về ngày gì? Ngày hội diễn ra vào thời điểm nào trong năm?"`,
      `  + "Vì sao ngày Tết Trung thu còn được gọi là Tết thiếu nhi, Tết đoàn viên? Ai là nhân vật cổ tích gắn liền với đêm rằm (Chị Hằng Nga, Chú Cuội)?"`,
      `- Cô dẫn dắt trẻ khám phá các biểu tượng và đồ vật đặc trưng qua các khay trải nghiệm thực tế tại từng bàn:`,
      `  + Mâm cỗ trông trăng: Các loại hoa quả mùa thu (bưởi tạo hình chú cún, hồng đỏ, chuối chín, thanh long...).`,
      `  + Bánh Trung thu: Bánh nướng vàng ươm, bánh dẻo trắng ngần với hoa văn tinh xảo; mùi thơm nức bùi ngậy.`,
      `  + Đèn Trung thu: Đèn ông sao 5 cánh, đèn lồng kéo quân, đèn cù... với nan tre, giấy bóng kính sặc sỡ.`,
      `  + Đồ chơi lễ hội: Đầu lân sư rồng rực rỡ, mặt nạ chú Tễu, chiếc trống gõ tùng cắc tùng sôi động.`,
      `- Cho trẻ trải nghiệm đa giác quan: Được sờ nan tre đèn ông sao, ngửi mùi thơm ngậy của bánh nướng, nếm thử một miếng bánh dẻo ngọt bùi, đội thử đầu lân và gõ nhịp trống lân giòn giã.`,
      isGhep ? `- Phân hóa lớp ghép: Trẻ 3-4 tuổi gọi tên các loại bánh, quả, đèn; Trẻ 4-5 tuổi nêu đặc điểm, hương vị và ý nghĩa mâm cỗ; Trẻ 5-6 tuổi kể lại phong tục rước đèn phá cỗ và sự tích chú Cuội, chị Hằng.` : ``
    ].filter(Boolean);
    step2Children = [
      `- Trẻ hào hứng xem video, ánh mắt lấp lánh niềm vui đón Tết Trung thu.`,
      `- Trẻ tích cực giơ tay đàm thoại: + "Thưa cô, Tết Trung thu có chị Hằng, chú Cuội và múa lân sư rồng ạ!"`,
      `- Trẻ về nhóm hào hứng sờ cánh đèn ông sao, ngửi mùi thơm của bánh nướng bánh dẻo: + "Bánh thơm lừng, ngọt bùi lắm ạ!"`,
      `- Từng bạn được đội thử đầu lân, cầm dùi gõ trống tùng dinh dinh trong tiếng hò reo của các bạn.`
    ];
    step3Teacher = [
      `- Cô mở rộng kiến thức về các hoạt động đặc sắc trong đêm hội:`,
      `  + Trẻ em khắp mọi miền đất nước cùng rước đèn dưới ánh trăng rằm, xem múa lân, cùng gia đình và bè bạn phá cỗ trông trăng.`,
      `  + Giới thiệu thêm nét đẹp của các lễ hội truyền thống khác của quê hương Việt Nam.`,
      `- Giáo dục tình cảm và thái độ văn hóa:`,
      `  + "Để các con có một ngày Tết Trung thu vui tươi, ấm áp, ai là người đã vất vả chuẩn bị mâm cỗ và đèn đẹp cho chúng mình?" (Bố mẹ, cô giáo).`,
      `  + Giáo dục trẻ lòng biết ơn cha mẹ, thầy cô; rèn tinh thần đoàn kết, biết chia sẻ bánh kẹo, đồ chơi cùng các bạn; tự hào về nét đẹp văn hóa cổ truyền của dân tộc.`
    ];
    step3Children = [
      `- Trẻ chăm chú lắng nghe, say mê tìm hiểu về phong tục tập quán tốt đẹp của dân tộc.`,
      `- Trẻ xúc động bày tỏ lòng biết ơn: + "Con cảm ơn bố mẹ và cô giáo đã tổ chức Trung thu cho chúng con ạ!"`,
      `- Trẻ vui vẻ chia sẻ: + "Con sẽ chia bánh kẹo cho các bạn và cùng bạn rước đèn hòa thuận ạ!"`
    ];
    step4Teacher = [
      `- Trò chơi 1 (Nhận thức - Phản xạ nhanh): "Bé thông thái chọn đúng đồ dùng ngày hội".`,
      `  + Cô đọc câu đố hoặc nêu đặc điểm (ví dụ: 'Năm cánh ngôi sao lấp lánh / Chiếc bánh vuông tròn ngọt bùi...'), trẻ nhanh tay tìm đúng thẻ lô tô giơ cao và gọi to tên.`,
      `- Trò chơi 2 (Vận động tiếp sức đồng đội): "Tiếp sức rước đèn / Bày mâm cỗ đón trăng".`,
      `  + Cách chơi: Chia lớp làm 2 đội. Các thành viên bật qua các vòng thể dục, lên bàn chọn đúng một thứ quả / chiếc bánh / chiếc đèn lồng mang về trang trí mâm cỗ của đội mình, rồi chạy về đập tay tiếp sức cho bạn.`,
      `  + Luật chơi: Chơi trong thời gian một bản nhạc Trung thu sôi động. Đội nào bày được mâm cỗ đẹp mắt, đúng và nhanh nhất sẽ giành chiến thắng.`
    ];
    step4Children = [
      `- Trẻ chăm chú lắng nghe câu đố, nhanh tay chọn đúng lô tô đèn ông sao, bánh dẻo, đầu lân reo to.`,
      `- Hai đội tập hợp khẩn trương, khéo léo bật qua vòng thể dục mang hoa quả, đèn lồng về bày mâm cỗ.`,
      `- Cả lớp reo hò cổ vũ náo nhiệt trong tiếng nhạc Trung thu rộn ràng.`
    ];
    teacherItems.push(
      `- Mâm cỗ Trung thu mẫu rực rỡ: Đèn ông sao lớn, đèn lồng, bánh nướng, bánh dẻo, các loại hoa quả mùa thu (bưởi, hồng, chuối, thanh long).`,
      `- Đầu lân, đuôi lân, mặt nạ chú Tễu, trống lân giòn giã, video clip ngày hội Trung thu, nhạc rước đèn.`,
      `- Vòng thể dục, bàn bày mâm cỗ thi đua cho 2 đội.`
    );
    childrenItems.push(
      `- Mỗi trẻ 1 chiếc đèn ông sao hoặc đèn lồng mini, rổ tranh lô tô các món đồ ngày Tết Trung thu.`
    );
    integrationText = 'Âm nhạc (Hát múa rước đèn tháng Tám); Ngôn ngữ (Đàm thoại, kể chuyện chú Cuội chị Hằng); Văn hóa dân gian';
  } else if (subTopic === 'homeland') {
    // 2. QUÊ HƯƠNG, ĐẤT NƯỚC, BÁC HỒ & DANH LAM THẮNG CẢNH
    step2Teacher = [
      `- Cô trình chiếu video clip / tranh ảnh sắc nét về ${lessonName} (cảnh đẹp danh lam thắng cảnh, Thủ đô Hà Nội, Lăng Bác Hồ, Biển đảo quê hương):`,
      `  + "Các con đang được chiêm ngưỡng hình ảnh của địa danh nào? Nơi đây có những cảnh đẹp, công trình gì nổi tiếng?"`,
      `  + "Cảnh sắc thiên nhiên, con người nơi đây có nét gì đặc biệt?"`,
      `  + "Hình ảnh Bác Hồ kính yêu với các cháu thiếu nhi thể hiện tình cảm ấm áp như thế nào?"`,
      `- Cho trẻ quan sát các tư liệu, hiện vật mô hình thu nhỏ và đàm thoại sôi nổi.`
    ];
    step2Children = [
      `- Trẻ ngắm nhìn phong cảnh quê hương đất nước với niềm tự hào to lớn.`,
      `- Trẻ tích cực giơ tay trả lời: + "Thưa cô, đây là Thủ đô Hà Nội có Hồ Gươm, Lăng Bác Hồ ạ!", + "Bác Hồ rất yêu thương các bạn nhỏ mầm non ạ!"`
    ];
    step3Teacher = [
      `- Cô mở rộng kiến thức về các vùng miền, đặc sản và truyền thống lịch sử hào hùng của dân tộc Việt Nam.`,
      `- Giáo dục tình yêu quê hương đất nước, lòng kính yêu vô hạn đối với Chủ tịch Hồ Chí Minh, ý thức giữ gìn danh lam thắng cảnh sạch đẹp.`
    ];
    step3Children = [
      `- Trẻ lắng nghe và tự hào là người con đất Việt.`,
      `- Trẻ hứa: + "Con sẽ chăm ngoan học giỏi để xứng đáng là cháu ngoan Bác Hồ ạ!"`
    ];
    step4Teacher = [
      `- Trò chơi 1: "Du lịch qua màn ảnh nhỏ - Đoán tên danh lam".`,
      `- Trò chơi 2: "Tiếp sức xây dựng quê hương / Ghép tranh phong cảnh đất nước".`
    ];
    step4Children = [
      `- Trẻ hào hứng tham gia trò chơi, phối hợp cùng bạn ghép hoàn chỉnh bức tranh danh lam thắng cảnh.`
    ];
    teacherItems.push(`- Video, tranh ảnh khổ lớn về quê hương, Lăng Bác, cờ Tổ quốc, khối lắp ghép mô hình.`);
    childrenItems.push(`- Tranh ghép phong cảnh quê hương đất nước cho từng nhóm.`);
    integrationText = 'Văn học (Đọc thơ về quê hương, Bác Hồ); Âm nhạc (Hát ca ngợi Tổ quốc)';
  } else if (subTopic === 'school') {
    // 3. TRƯỜNG MẦM NON & LỚP HỌC CỦA BÉ
    step2Teacher = [
      `- Cô cho trẻ quan sát hình ảnh/video các khu vực trong trường mầm non và lớp học của bé:`,
      `  + "Trường mầm non của chúng mình tên là gì? Trong trường có những khu vực nào (sân chơi, vườn cổ tích, các phòng học)?"`,
      `  + "Trong lớp mình có những góc chơi nào? Đồ dùng đồ chơi được sắp xếp ra sao?"`,
      `  + "Hằng ngày, ai là người chăm sóc, dạy dỗ và nấu những bữa ăn ngon cho các con?"`
    ];
    step2Children = [
      `- Trẻ vui vẻ gọi đúng tên trường, tên lớp học thân yêu.`,
      `- Trẻ kể tên các góc chơi quen thuộc: góc xây dựng, góc phân vai, góc sách truyện...`
    ];
    step3Teacher = [
      `- Cô trò chuyện về nề nếp lớp học, sự tận tụy của cô giáo, bác bảo vệ, cô cấp dưỡng.`,
      `- Giáo dục trẻ tình yêu trường mến lớp, đoàn kết với bạn bè, chơi xong biết cất đồ chơi gọn gàng đúng nơi quy định.`
    ];
    step3Children = [
      `- Trẻ thấu hiểu và yêu quý ngôi trường mầm non như ngôi nhà thứ hai của mình.`,
      `- Trẻ đồng thanh hứa luôn giữ gìn lớp học sạch đẹp.`
    ];
    step4Teacher = [
      `- Trò chơi 1: "Tìm nhanh đồ dùng về đúng góc chơi".`,
      `- Trò chơi 2: "Tiếp sức trang trí lớp học mầm non xinh tươi".`
    ];
    step4Children = [
      `- Trẻ nhanh nhẹn phân loại đồ chơi về đúng góc và trang trí lớp học cùng bạn.`
    ];
    teacherItems.push(`- Hình ảnh thực tế trường lớp, sơ đồ các góc chơi, đồ chơi lớp mầm non.`);
    childrenItems.push(`- Tranh lô tô đồ chơi góc, hoa giấy trang trí lớp.`);
    integrationText = 'Tình cảm - Kỹ năng xã hội (Nề nếp lớp học, giữ gìn đồ chơi); Tạo hình';
  } else if (subTopic === 'family') {
    // 4. GIA ĐÌNH & NGÔI NHÀ CỦA BÉ
    step2Teacher = [
      `- Cô trình chiếu ảnh chụp gia đình ấm áp của các bé:`,
      `  + "Gia đình con gồm có những ai? Mọi người trong nhà yêu thương, chăm sóc nhau như thế nào?"`,
      `  + "Ngôi nhà của con có những phòng nào? Có những đồ dùng sinh hoạt tiện ích gì?"`,
      `  + "Bố mẹ thường làm những công việc gì để chăm lo cho gia đình?"`
    ];
    step2Children = [
      `- Trẻ tự hào giới thiệu về các thành viên trong gia đình mình: ông bà, bố mẹ, anh chị em.`,
      `- Trẻ kể về những khoảnh khắc vui vẻ quây quần bên mâm cơm ấm cúng.`
    ];
    step3Teacher = [
      `- Cô mở rộng về tình cảm gia đình, sự hy sinh vất vả của cha mẹ.`,
      `- Giáo dục lòng hiếu thảo, biết vâng lời ông bà cha mẹ, biết làm những việc nhỏ vừa sức giúp đỡ gia đình (quét nhà, cất đồ chơi, lấy nước mời ông bà).`
    ];
    step3Children = [
      `- Trẻ xúc động bày tỏ tình cảm yêu thương gia đình.`,
      `- Trẻ hứa luôn là con ngoan trò giỏi, vâng lời người lớn.`
    ];
    step4Teacher = [
      `- Trò chơi 1: "Tìm đúng đồ dùng gia đình".`,
      `- Trò chơi 2: "Tiếp sức cùng bé bày mâm cơm gia đình ấm áp".`
    ];
    step4Children = [
      `- Trẻ hào hứng chọn đúng đồ dùng gia đình và cùng bạn bày biện mâm cơm mô hình ngăn nắp.`
    ];
    teacherItems.push(`- Tranh ảnh về gia đình, mô hình ngôi nhà, bộ đồ dùng gia đình an toàn.`);
    childrenItems.push(`- Ảnh gia đình của trẻ, rổ lô tô đồ dùng gia đình.`);
    integrationText = 'Kỹ năng sống (Hiếu thảo, giúp đỡ gia đình); Âm nhạc (Bài hát về gia đình)';
  } else if (subTopic === 'traffic') {
    // 5. PHƯƠNG TIỆN GIAO THÔNG & AN TOÀN GIAO THÔNG
    step2Teacher = [
      `- Cô cho trẻ quan sát mô hình / video thực tế về ${lessonName}:`,
      `  + "Các con đang quan sát thấy phương tiện gì? Đặc điểm cấu tạo (bánh xe, vô lăng, cánh, thân xe...) ra sao?"`,
      `  + "Phương tiện này hoạt động ở đâu (đường bộ, đường thủy, đường hàng không hay đường sắt)? Tiếng còi kêu như thế nào?"`,
      `  + "Phương tiện này dùng để chở người hay chở hàng hóa?"`
    ];
    step2Children = [
      `- Trẻ quan sát chăm chú và nhanh nhẹn nêu cấu tạo, nơi hoạt động của phương tiện.`,
      `- Trẻ hào hứng bắt chước tiếng còi xe: "Bíp bíp!", "Tu tu xình xịch!"`
    ];
    step3Teacher = [
      `- Cô mở rộng các phương tiện giao thông khác cùng loại và các quy định an toàn giao thông cơ bản:`,
      `  + Khi ngồi trên xe máy phải đội mũ bảo hiểm; đi ô tô phải thắt dây an toàn, không thò đầu thò tay ra ngoài.`,
      `  + Chấp hành tín hiệu đèn giao thông: Đèn đỏ dừng lại, đèn xanh được đi.`
    ];
    step3Children = [
      `- Trẻ ghi nhớ sâu sắc các quy tắc an toàn giao thông và nhắc lại cùng cô.`
    ];
    step4Teacher = [
      `- Trò chơi 1: "Tín hiệu đèn giao thông".`,
      `- Trò chơi 2: "Tiếp sức đưa phương tiện về đúng bến đỗ an toàn".`
    ];
    step4Children = [
      `- Trẻ tham gia trò chơi hào hứng, đi đúng luật giao thông khi gặp tín hiệu đèn.`
    ];
    teacherItems.push(`- Sa bàn giao thông, mô hình phương tiện, đèn tín hiệu xanh đỏ vàng, mũ bảo hiểm trẻ em.`);
    childrenItems.push(`- Mũ phương tiện giao thông, tranh lô tô các loại xe.`);
    integrationText = 'Kỹ năng an toàn giao thông; Giáo dục thể chất qua trò chơi vận động';
  } else {
    // 6. NGHỀ NGHIỆP & NGƯỜI LAO ĐỘNG (Bác sĩ, Công an, Bộ đội, Nông dân, Thợ xây...)
    step2Teacher = [
      `- Cô chia trẻ thành các nhóm nhỏ, phát khay học liệu trải nghiệm trực quan: hình ảnh thật, clip phóng sự ngắn, trang phục và đồ dùng/dụng cụ đặc trưng của ${lessonName}:`,
      `  + "Các con đang quan sát thấy ai? Trang phục, màu sắc, nơi làm việc của họ có gì đặc biệt?"`,
      `  + "Để làm được công việc này, ${lessonName} cần sử dụng những dụng cụ, phương tiện chuyên dụng nào?"`,
      `  + "Hằng ngày, ${lessonName} phải làm những công việc gì? Công việc đó mang lại lợi ích gì cho mọi người?"`,
      isMG45 || isMG56 || isGhep ? `  + "Nếu trong xã hội không có ${lessonName} thì điều gì sẽ xảy ra? Cuộc sống của chúng ta sẽ ra sao?"` : `  + "Con thấy công việc của ${lessonName} có ý nghĩa như thế nào?"`,
      `- Cho trẻ trải nghiệm nhập vai: Đội mũ, mặc áo mô phỏng, cầm dụng cụ đặc trưng thực hiện thử thao tác nghề nghiệp.`
    ].filter(Boolean);
    step2Children = [
      `- Trẻ về nhóm hào hứng quan sát hiện vật thật và xem clip phóng sự thực tế.`,
      `- Trẻ tích cực đàm thoại, tự tin trình bày: + "Thưa cô, ${lessonName} làm việc rất hăng say để phục vụ mọi người ạ!"`,
      `- Trẻ hào hứng khoác áo, cầm dụng cụ mô phỏng và thực hiện động tác lao động chuyên nghiệp.`
    ];
    step3Teacher = [
      `- Cô mở rộng thêm các ngành nghề khác cùng phục vụ cộng đồng xã hội.`,
      `- Giáo dục lòng biết ơn và trân trọng người lao động:`,
      `  + "Để có được cuộc sống bình yên, no ấm như hôm nay, chúng mình phải luôn biết ơn ai?"`,
      `  + "Các con cần có thái độ như thế nào đối với người lao động? Cần làm gì để giữ gìn sản phẩm do họ tạo ra?"`,
      `  + Gợi hỏi ước mơ tương lai: "Sau này lớn lên, các con muốn làm nghề gì để cống hiến cho xã hội?"`
    ];
    step3Children = [
      `- Trẻ lắng nghe cô mở rộng kiến thức, thấu hiểu sự vất vả của người lao động.`,
      `- Trẻ bày tỏ lòng biết ơn sâu sắc: + "Con sẽ luôn kính trọng các cô chú công nhân, bác nông dân ạ!"`,
      `- Từng bạn tự hào chia sẻ ước mơ nghề nghiệp tương lai của mình.`
    ];
    step4Teacher = [
      `- Trò chơi 1: "Bé thông thái chọn đúng dụng cụ nghề nghiệp".`,
      `- Trò chơi 2: "Tiếp sức chuyển đồ dùng hỗ trợ người lao động".`
    ];
    step4Children = [
      `- Trẻ chọn nhanh lô tô dụng cụ và chạy tiếp sức hào hứng sôi nổi.`
    ];
    teacherItems.push(`- Video thực tế, trang phục mẫu, dụng cụ nghề nghiệp an toàn, bảng thi đua.`);
    childrenItems.push(`- Rổ tranh lô tô về trang phục, dụng cụ, sản phẩm nghề nghiệp.`);
    integrationText = 'Ngôn ngữ (Mở rộng vốn từ xã hội); Kỹ năng sống (Lòng biết ơn người lao động)';
  }

  steps = [
    {
      stepNumber: 1,
      stepTitle: 'Bước 1: Gây hứng thú',
      teacherActivity: opening.teacherActivity,
      childrenActivity: opening.childrenActivity
    },
    {
      stepNumber: 2,
      stepTitle: 'Bước 2: Khám phá - Trải nghiệm',
      teacherActivity: step2Teacher,
      childrenActivity: step2Children
    },
    {
      stepNumber: 3,
      stepTitle: 'Bước 3: Chia sẻ - Thảo luận',
      teacherActivity: step3Teacher,
      childrenActivity: step3Children
    },
    {
      stepNumber: 4,
      stepTitle: 'Bước 4: Vận dụng - Mở rộng',
      teacherActivity: step4Teacher,
      childrenActivity: step4Children
    },
    {
      stepNumber: 5,
      stepTitle: 'Bước 5: Đánh giá - Điều chỉnh',
      teacherActivity: [
        `- Cô tập trung trẻ lại, nhận xét giờ học: Khen ngợi tinh thần hăng say tìm hiểu, sự tự tin phát biểu và tinh thần hợp tác đoàn kết của cả lớp.`,
        `- Động viên, nhắc nhở trẻ vận dụng bài học vào cuộc sống hàng ngày (yêu thương gia đình, giữ gìn nét đẹp văn hóa truyền thống, chấp hành an toàn giao thông, kính trọng người lao động).`,
        `- Cho trẻ cùng hát và vận động theo bài hát chủ đề vui tươi rộn rã, cùng cô thu dọn đồ dùng gọn gàng và chuyển hoạt động.`
      ],
      childrenActivity: [
        `- Trẻ vui vẻ lắng nghe cô nhận xét và nở nụ cười tự hào.`,
        `- Trẻ đồng thanh hứa luôn ngoan ngoãn, chăm chỉ và thực hiện tốt điều cô dạy.`,
        `- Trẻ vừa hát vừa làm điệu bộ vui tươi, cùng cô thu dọn đồ dùng ngăn nắp.`
      ]
    }
  ];

  knowledge = [
    isMG34 ? `- Trẻ nhận biết tên gọi và các đặc điểm nổi bật, gần gũi nhất của ${lessonName}.` :
    isMG45 ? `- Trẻ nêu được các đặc điểm nổi bật, biểu tượng đặc trưng, hoạt động diễn ra và ý nghĩa của ${lessonName}; biết so sánh sự giống/khác nhau cơ bản với đối tượng tương tự.` :
    `- Trẻ hiểu sâu sắc bản chất, nét đẹp văn hóa, vai trò và ý nghĩa to lớn của ${lessonName} đối với con người và xã hội; phân tích được các mối quan hệ thực tế và liên hệ với đời sống hàng ngày.`,
    `- Trẻ biết được mối liên hệ gắn bó giữa đối tượng khám phá với bản thân, gia đình và môi trường xã hội xung quanh.`,
    isGhep ? `- Phân hóa theo độ tuổi trong lớp ghép: Trẻ 3-4 tuổi nhận biết gọi tên; Trẻ 4-5 tuổi nêu đặc điểm và hoạt động; Trẻ 5-6 tuổi giải thích ý nghĩa và liên hệ thực tế sâu sắc.` : `- Trẻ lĩnh hội đầy đủ kiến thức xã hội chuẩn mực theo độ tuổi.`
  ];

  skills = [
    `- Rèn kỹ năng quan sát tinh tế, tư duy phân tích, so sánh và phán đoán thông minh bằng đa giác quan.`,
    `- Phát triển ngôn ngữ mạch lạc: nói câu đầy đủ ngữ pháp, biết dùng từ ngữ diễn đạt cảm xúc và nhận thức chính xác, tự tin đàm thoại cùng cô và bạn.`,
    `- Rèn kỹ năng làm việc nhóm, kỹ năng trải nghiệm thực hành và phản xạ nhanh qua các trò chơi củng cố sôi nổi.`
  ];

  qualities = [
    `- Tình cảm xã hội: Yêu quê hương đất nước, tự hào về bản sắc văn hóa dân tộc, yêu thương gia đình, thầy cô và bạn bè.`,
    `- Lòng biết ơn: Biết ơn cha mẹ, thầy cô, kính trọng người lao động và trân trọng các thành quả của xã hội.`,
    `- Trách nhiệm: Có ý thức giữ gìn, bảo vệ di sản văn hóa, bảo vệ môi trường và ứng xử văn minh nơi công cộng.`
  ];

  competencies = [
    `- Năng lực giao tiếp và hợp tác: Tự tin chia sẻ ý kiến, diễn đạt rõ ràng cảm xúc, biết lắng nghe và phối hợp ăn ý với bạn bè trong hoạt động nhóm.`,
    `- Năng lực tự lực và thích ứng: Chủ động tham gia trải nghiệm, tự tin thực hành và linh hoạt thích ứng với các tình huống xã hội thực tế.`,
    `- Năng lực giải quyết vấn đề và sáng tạo: Vận dụng hiểu biết xã hội để xử lý các tình huống đạo đức, văn minh đời thường một cách sáng tạo.`
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, integrationText || `Ngôn ngữ (Đàm thoại, mở rộng vốn từ xã hội); Kỹ năng sống & Tình cảm xã hội (Hành vi văn minh, gắn kết tình cảm); Thể chất (Trò chơi tiếp sức sôi nổi)`),
    objectives: {
      title: 'I. Mục tiêu',
      knowledge,
      skills,
      qualities,
      competencies,
      yccdCodes: ['KPXH1.1', 'KPXH2.2', 'KNXH1.3', 'NN2.1']
    },
    preparation: {
      teacherItems,
      childrenItems,
      parentCoordination: [
        `- Phụ huynh cùng trò chuyện với con ở nhà về chủ đề ${lessonName}, cho con trải nghiệm thực tế để khắc sâu kiến thức bài học.`
      ]
    },
    procedure: {
      title: 'III. Tiến hành hoạt động',
      steps
    },
    evaluationNotes: [
      `- Trẻ đạt tốt: Đa số trẻ hào hứng, hiểu rõ bản chất và ý nghĩa của đối tượng xã hội, tự tin trả lời câu hỏi lưu loát và tích cực tham gia trò chơi.`,
      `- Trẻ cần hỗ trợ thêm: Một vài trẻ còn rụt rè khi phát biểu trước lớp, cô giáo cần động viên và khuyến khích trẻ tham gia cùng nhóm bạn.`,
      `- Hướng phát triển: Tăng cường hoạt động trải nghiệm thực tế và giao lưu góc phân vai để trẻ khắc sâu hơn kiến thức xã hội.`
    ]
  };
}

// =========================================================================
// 11. NHÀ TRẺ (TODDLER 18-24 & 24-36 THÁNG: NHẬN BIẾT TẬP NÓI / THAO TÁC)
// =========================================================================

function getNhaTreContext(lessonName: string) {
  const name = (lessonName || '').toLowerCase();

  if (/gà trống|con gà|gà con/i.test(name)) {
    return {
      sound: 'Ò... ó... o!',
      soundQuestion: 'Bạn nào đang gáy vang gọi các bé đấy nhỉ?',
      callName: 'Bạn gà!',
      action: 'vỗ cánh và làm động tác mổ thóc: "Tốc tốc tốc"',
      groupName: 'các chú gà con',
      giftIntro: 'bạn gà trống có chiếc mào đỏ rực rỡ',
      itemType: 'bạn gà'
    };
  }
  if (/vịt|con vịt/i.test(name)) {
    return {
      sound: 'Cạp... cạp... cạp!',
      soundQuestion: 'Bạn nào đang bơi lội dưới ao cất tiếng gọi các bé nhỉ?',
      callName: 'Bạn vịt!',
      action: 'vẫy hai tay sang hai bên lạch bạch lạch bạch',
      groupName: 'các chú vịt con',
      giftIntro: 'bạn vịt con có bộ lông vàng óng ả',
      itemType: 'bạn vịt'
    };
  }
  if (/mèo|mèo con/i.test(name)) {
    return {
      sound: 'Meo... meo... meo!',
      soundQuestion: 'Ai đang kêu meo meo nũng nịu tìm các bé đấy?',
      callName: 'Bạn mèo!',
      action: 'vuốt râu và làm động tác rửa mặt sạch sẽ',
      groupName: 'các chú mèo con',
      giftIntro: 'bạn mèo con xinh xắn',
      itemType: 'bạn mèo'
    };
  }
  if (/chó|cún|chó con/i.test(name)) {
    return {
      sound: 'Gâu... gâu... gâu!',
      soundQuestion: 'Ai đang vẫy đuôi mừng các bé đến lớp thế nhỉ?',
      callName: 'Bạn cún!',
      action: 'vẫy tay mừng bạn cún ngoan',
      groupName: 'các chú cún đáng yêu',
      giftIntro: 'bạn cún con ngoan ngoãn',
      itemType: 'bạn cún'
    };
  }
  if (/thỏ|thỏ trắng/i.test(name)) {
    return {
      sound: 'Nhảy nhót tung tăng!',
      soundQuestion: 'Bạn nào có đôi tai dài và đuôi ngắn chạy đến lớp mình nhỉ?',
      callName: 'Bạn thỏ!',
      action: 'đưa hai tay lên đầu làm tai thỏ vẫy vẫy nhảy nhót',
      groupName: 'những chú thỏ trắng',
      giftIntro: 'bạn thỏ trắng có đôi mắt tròn xoe',
      itemType: 'bạn thỏ'
    };
  }
  if (/cá|cá vàng|con cá/i.test(name)) {
    return {
      sound: 'Bong bóng nước sủi bọt tung tăng!',
      soundQuestion: 'Ai đang bơi lội dưới làn nước trong xanh thế nhỉ?',
      callName: 'Bạn cá!',
      action: 'chắp hai lòng bàn tay uốn lượn làm cá bơi',
      groupName: 'những chú cá nhỏ',
      giftIntro: 'bạn cá vàng xinh đẹp đang bơi lội',
      itemType: 'bạn cá'
    };
  }
  if (/chim|chim non|chim sẻ/i.test(name)) {
    return {
      sound: 'Hót líu lo líu lo!',
      soundQuestion: 'Tiếng chim gì hót líu lo trên cành cây gọi bé đấy?',
      callName: 'Bạn chim!',
      action: 'dang hai tay vẫy nhẹ làm cánh chim bay',
      groupName: 'những chú chim non',
      giftIntro: 'bạn chim non có tiếng hót líu lo',
      itemType: 'bạn chim'
    };
  }
  if (/ô tô|xe con|xe hơi|xe buýt/i.test(name)) {
    return {
      sound: 'Bíp... bíp... bíp!',
      soundQuestion: 'Tiếng còi xe gì đang reo vang đến thăm lớp mình đấy nhỉ?',
      callName: 'Bác ô tô!',
      action: 'xoay hai tay làm bác tài xế lái xe bon bon',
      groupName: 'các bác tài tí hon',
      giftIntro: 'chiếc ô tô xinh xắn có 4 bánh xe tròn',
      itemType: 'chiếc ô tô'
    };
  }
  if (/tàu hỏa|xe lửa/i.test(name)) {
    return {
      sound: 'Xình... xịch... xình... xịch! Tu... tu...!',
      soundQuestion: 'Đoàn tàu gì đang kéo còi chở các toa chạy đến nhỉ?',
      callName: 'Đoàn tàu!',
      action: 'khuấy cánh tay nhịp nhàng làm bánh xe tàu hỏa chạy',
      groupName: 'đoàn tàu tí xíu',
      giftIntro: 'đoàn tàu hỏa rực rỡ sắc màu',
      itemType: 'đoàn tàu hỏa'
    };
  }
  if (/máy bay/i.test(name)) {
    return {
      sound: 'Ù... ù... ù!',
      soundQuestion: 'Phương tiện gì đang bay lượn trên bầu trời xanh thế nhỉ?',
      callName: 'Máy bay!',
      action: 'dang rộng hai cánh tay nghiêng mình làm máy bay',
      groupName: 'các chú phi công nhí',
      giftIntro: 'chiếc máy bay trắng bay lượn trên mây',
      itemType: 'chiếc máy bay'
    };
  }
  if (/cam|chuối|táo|xoài|dưa|đu đủ|hoa quả|trái cây/i.test(name)) {
    return {
      sound: 'Hương thơm thoang thoảng ngọt ngào!',
      soundQuestion: 'Cô mang giỏ quả thơm phức đến, đố các bé quả gì bên trong?',
      callName: `${lessonName}!`,
      action: 'đưa hai tay lên hít hà hương thơm ngọt lành',
      groupName: 'các bé ngoan',
      giftIntro: `quả thơm ngon ngọt lành: ${lessonName}`,
      itemType: `quả ${lessonName}`
    };
  }
  if (/hoa|bông hoa/i.test(name)) {
    return {
      sound: 'Ôi, rực rỡ sắc màu tươi thắm!',
      soundQuestion: 'Khu vườn mang bông hoa gì xinh xắn đến tặng lớp mình đây?',
      callName: `${lessonName}!`,
      action: 'chụm hai tay lại rồi mở ra làm cánh hoa nở ngát hương',
      groupName: 'những bông hoa nhỏ',
      giftIntro: `bông hoa tươi thắm rực rỡ sắc màu: ${lessonName}`,
      itemType: `bông hoa ${lessonName}`
    };
  }
  if (/áo|mũ|khăn|dép|quần|váy|giày/i.test(name)) {
    return {
      sound: 'Tích tắc tích tắc! Chiếc hộp quà xinh xắn mở ra!',
      soundQuestion: 'Bạn búp bê mang đồ dùng gì xinh xắn đến tặng các bé?',
      callName: `${lessonName}!`,
      action: 'chỉ tay vào và âu yếm vuốt ve đồ dùng sạch sẽ',
      groupName: 'các bé gọn gàng',
      giftIntro: `đồ dùng quen thuộc, xinh xắn của bé: ${lessonName}`,
      itemType: `món ${lessonName}`
    };
  }
  if (/bát|thìa|cốc|ca|bàn chải/i.test(name)) {
    return {
      sound: 'Leng keng leng keng vui tai!',
      soundQuestion: 'Ai mang đồ dùng ăn uống sạch sẽ đến cho các bé thế nhỉ?',
      callName: `${lessonName}!`,
      action: 'làm động tác xúc ăn và uống nước ngoan',
      groupName: 'các bé tự lập',
      giftIntro: `đồ dùng sinh hoạt quen thuộc: ${lessonName}`,
      itemType: `món ${lessonName}`
    };
  }
  if (/bóng|quả bóng/i.test(name)) {
    return {
      sound: 'Tưng... tưng... tưng! Quả gì tròn xoe lăn tới?',
      soundQuestion: 'Đố các bé quả gì tròn lăn đến bên chân cô đây?',
      callName: 'Quả bóng!',
      action: 'chụm hai tay làm quả bóng tròn lăn tưng tưng',
      groupName: 'các bạn nhỏ nhanh nhẹn',
      giftIntro: 'quả bóng tròn xoe rực rỡ sắc màu',
      itemType: 'quả bóng'
    };
  }
  if (/cô giáo|mẹ|bố|bà|ông|bạn/i.test(name)) {
    return {
      sound: 'Nụ cười rạng rỡ và cái ôm ấm áp!',
      soundQuestion: 'Ai luôn yêu thương, chăm sóc và vỗ về các bé mỗi ngày nhỉ?',
      callName: `${lessonName}!`,
      action: 'khoanh hai tay trước ngực cúi đầu chào lễ phép',
      groupName: 'các bé hiếu thảo',
      giftIntro: `người thân yêu thương của bé: ${lessonName}`,
      itemType: `${lessonName}`
    };
  }

  return {
    sound: 'Ú... òa! Chiếc hộp kỳ diệu mở ra!',
    soundQuestion: 'Món quà bất ngờ gì đang chờ đón các bé khám phá đây nhỉ?',
    callName: `${lessonName}!`,
    action: 'vỗ tay hào hứng làm quen',
    groupName: 'các bé yêu',
    giftIntro: `đối tượng quen thuộc và đáng yêu: ${lessonName}`,
    itemType: `món ${lessonName}`
  };
}

export function synthesizeNhaTreLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'Nhận biết tập nói: Con gà trống');
  const ctx = getNhaTreContext(lessonName);
  const opening = generateCreativeOpening(data, 'language-toddler');

  const steps = [
    {
      stepNumber: 1,
      stepTitle: '1. Hoạt động 1: Tạo hứng thú và định hướng khám phá',
      teacherActivity: opening.teacherActivity,
      childrenActivity: opening.childrenActivity
    },
    {
      stepNumber: 2,
      stepTitle: '2. Hoạt động 2: Quan sát, trải nghiệm và khám phá đặc điểm',
      teacherActivity: [
        `- Cô chỉ tay vào vật thật ${lessonName}, phát âm to, rõ ràng, chậm rãi 2 - 3 lần: + "${lessonName}"`,
        `- Cô lại gần từng trẻ, ân cần khích lệ trẻ: + "Bé gọi tên nào! '${lessonName}'"`,
        `- Cô chỉ vào đặc điểm nổi bật nhất (hình dáng, màu sắc, âm thanh/công dụng): + "Cái gì đây con? Màu sắc/đặc điểm thế nào nhỉ?"`,
        `- Cô làm mẫu các động tác đặc trưng: + "Nào, cô mời các bé cùng ${ctx.action} với cô nào!"`
      ],
      childrenActivity: [
        `- Trẻ chăm chú nhìn theo ngón tay cô chỉ và bập bẹ nói theo: + "${lessonName}"`,
        `- Từng bé hào hứng phát âm từng từ ngắn: + "${lessonName} ạ!"`,
        `- Trẻ chỉ tay vào đặc điểm nổi bật và bắt chước phát âm theo cô.`,
        `- Trẻ hào hứng làm động tác ${ctx.action} đáng yêu cùng cô giáo.`
      ]
    },
    {
      stepNumber: 3,
      stepTitle: '3. Hoạt động 3: Thực hành, củng cố kiến thức',
      teacherActivity: [
        `- Cô phát cho mỗi trẻ một đồ chơi/học liệu an toàn gắn với ${lessonName}: + "Cô tặng mỗi bé một ${ctx.itemType} xinh xắn nhé!"`,
        `- Cô hướng dẫn trẻ cầm nắm, sờ và thao tác trực tiếp: + "Bé hãy cầm lên và chỉ xem ${ctx.itemType} của bé đâu nào!"`,
        `- Cô đến từng nhóm nhỏ, âu yếm hướng dẫn bé tập nói với đồ chơi: + "Bé nói: 'Yêu ${ctx.itemType}' nào!"`
      ],
      childrenActivity: [
        `- Trẻ vui mừng giơ hai tay đón lấy đồ chơi từ tay cô và nói: + "Con cảm ơn cô ạ!"`,
        `- Trẻ âu yếm cầm đồ chơi, đưa tay chỉ và khoe với cô ${ctx.itemType} của mình.`,
        `- Trẻ ôm đồ chơi vào lòng và bập bẹ trò chuyện đáng yêu cùng bạn đồ chơi.`
      ]
    },
    {
      stepNumber: 4,
      stepTitle: '4. Hoạt động 4: Vận dụng trong tình huống mới',
      teacherActivity: [
        `- Cô tạo tình huống chơi mới gắn với thực tế: + "Bây giờ các bé hãy cùng đưa ${ctx.itemType} đi dạo chơi trong lớp nhé!"`,
        `- Cô mở nhạc bài hát thiếu nhi vui nhộn, làm tình huống bất ngờ: + "Gió mát thổi rồi, ${ctx.groupName} hãy mau về bên cô nào!"`,
        `- Cô âu yếm đón các bé, hỗ trợ các bé còn rụt rè: + "Bé ngoan đưa ${ctx.itemType} về chỗ an toàn cùng cô nhé!"`
      ],
      childrenActivity: [
        `- Trẻ thích thú cầm đồ chơi trên tay, lẫm chẫm bước đi dạo chơi quanh lớp theo cô.`,
        `- Trẻ nhanh nhẹn ôm đồ chơi chạy ùa về quây quần bên cô giáo trong tiếng cười vui.`,
        `- Trẻ tự tin cầm đồ chơi cùng cô đặt vào đúng vị trí quy định.`
      ]
    },
    {
      stepNumber: 5,
      stepTitle: '5. Hoạt động 5: Củng cố, đánh giá và kết thúc hoạt động',
      teacherActivity: [
        `- Cô quây quần bên trẻ, âu yếm ôm từng bé vào lòng và hỏi: + "Hôm nay các con được chơi và tập nói về gì nhỉ?"`,
        `- Cô khen ngợi, tuyên dương tinh thần học tập của cả lớp: + "Hôm nay các bé của cô bạn nào cũng rất ngoan, nói to và chơi giỏi!"`,
        `- Cô hướng dẫn trẻ cất dọn và chuyển hoạt động: + "Bây giờ các con cùng cô cất đồ chơi gọn gàng và đi rửa tay sạch sẽ nhé!"`
      ],
      childrenActivity: [
        `- Trẻ sà vào lòng cô, tươi cười rạng rỡ và đồng thanh: + "${lessonName} ạ!"`,
        `- Trẻ vỗ tay reo mừng, ánh mắt hân hoan đón nhận lời khen ngọt ngào của cô.`,
        `- Trẻ vui vẻ giúp cô xếp đồ chơi vào giỏ và nối đuôi nhau nhẹ nhàng đi rửa tay.`
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Phát triển vận động (Cầm, nắm, thao tác đồ vật); Tình cảm - Kỹ năng xã hội (Âu yếm vuốt ve đồ chơi); Âm nhạc thiếu nhi nhẹ nhàng`),
    objectives: {
      title: 'I. Mục đích',
      knowledge: [
        `- Trẻ nhận biết và gọi đúng tên: ${lessonName}.`,
        `- Trẻ nhận biết được 1 - 2 đặc điểm nổi bật nhất (tên gọi, hình dáng, màu sắc hoặc tiếng kêu/hành động quen thuộc).`
      ],
      skills: [
        `- Rèn kỹ năng tập nói, phát âm rõ ràng các từ ngữ ngắn từ 2 - 3 từ.`,
        `- Rèn khả năng quan sát, chú ý lắng nghe và làm theo chỉ dẫn đơn giản của cô giáo.`,
        `- Phát triển vận động tinh và sự phối hợp tay - mắt qua thao tác cầm, sờ, chỉ vào đồ vật.`
      ],
      qualities: [
        `- Yêu thương: Thể hiện sự gần gũi, âu yếm, yêu quý cô giáo, bạn bè và đồ dùng, con vật xung quanh.`,
        `- Tự tin: Mạnh dạn bộc lộ cảm xúc, tự tin bập bẹ phát âm và tương tác cùng cô giáo trong giờ học.`,
        `- Trách nhiệm: Bước đầu biết giữ gìn đồ chơi, biết lắng nghe cô và cất dọn đồ chơi gọn gàng đúng nơi quy định.`,
        `- Trung thực: Thật thà, ngoan ngoãn vâng lời cô giáo và chơi hòa đồng, không tranh giành đồ chơi cùng bạn.`
      ],
      competencies: [
        `- Năng lực giao tiếp: Bập bẹ nói, biết dùng cử chỉ, ánh mắt và lời nói ngắn để biểu đạt nhu cầu, tương tác cùng cô và bạn.`,
        `- Năng lực hợp tác: Bước đầu biết chơi cạnh bạn, chia sẻ đồ chơi và đồ dùng dưới sự hướng dẫn âu yếm của cô giáo.`,
        `- Năng lực tự lực: Tự cầm nắm đồ chơi, vật thật ${lessonName}, tự làm một số việc đơn giản vừa sức và cất đồ chơi gọn gàng.`,
        `- Năng lực giải quyết vấn đề và sáng tạo: Tò mò tìm hiểu đồ vật, thử nghiệm các cách thao tác khác nhau với đồ chơi để đạt được mục đích.`,
        `- Năng lực thích ứng: Thích nghi dần với nền nếp sinh hoạt ở nhóm lớp, quen cô, quen bạn và hào hứng tham gia hoạt động.`
      ],
      yccdCodes: ['NT-NT1', 'NN-NT2']
    },
    preparation: {
      teacherItems: [
        ...opening.prepItems,
        `- Mô hình/con rối hoặc vật thật ${lessonName} to, đẹp, màu sắc bắt mắt, an toàn tuyệt đối.`,
        `- Đồ dùng trực quan minh họa, bài hát thiếu nhi vui nhộn phù hợp lứa tuổi Nhà trẻ.`,
        `- Không gian lớp học thoáng mát, sạch sẽ, lót xốp an toàn cho trẻ hoạt động.`
      ],
      childrenItems: [
        `- Mỗi trẻ một đồ chơi/học liệu nhỏ cầm tay an toàn, kích thước vừa tay bé.`
      ]
    },
    procedure: {
      title: 'III. Tiến hành hoạt động',
      steps
    },
    evaluationNotes: [
      `- Trẻ đạt: Đa số trẻ chú ý nhìn cô, phát âm được tên bài và hào hứng tham gia các hoạt động cùng đồ chơi.`,
      `- Cần chú ý: Dành thời gian âu yếm, trò chuyện riêng với những bé còn nhút nhát hoặc mới đi học.`
    ]
  };
}

// =========================================================================
// 11B. HOẠT ĐỘNG VỚI ĐỒ VẬT (OBJECT ACTIVITY - NHÀ TRẺ 18-24 & 24-36 THÁNG)
// =========================================================================
export function synthesizeHoatDongVoiDoVatLessonPlan(data: any): LessonPlan {
  const lessonName = cleanText(data.lessonName || 'Xếp chồng các khối gỗ');
  const opening = generateCreativeOpening(data, 'language-toddler');

  const steps = [
    {
      stepNumber: 1,
      stepTitle: '1. Hoạt động 1: Tạo cảm xúc và hứng thú',
      teacherActivity: opening.teacherActivity,
      childrenActivity: opening.childrenActivity
    },
    {
      stepNumber: 2,
      stepTitle: '2. Hoạt động 2: Quan sát mẫu và hướng dẫn thao tác',
      teacherActivity: [
        `- Cô cầm từng đồ dùng lên giới thiệu tên gọi, hình dạng, màu sắc: + "Đây là khối màu gì con? Khối này to hay nhỏ?"`,
        `- Cô thao tác mẫu thật chậm rãi, rõ ràng từng động tác kỹ năng (${lessonName}):`,
        `  + Lần 1: Làm trọn vẹn không giải thích để trẻ quan sát hình ảnh hoàn chỉnh.`,
        `  + Lần 2: Vừa làm vừa dùng lời chỉ dẫn ngắn gọn, nhấn mạnh kỹ năng cầm bằng các ngón tay, phối hợp mắt và tay khéo léo để đặt khít, chồng thẳng hoặc luồn dây chính xác.`,
        `- Cô nhắc lại tên bài và khuyến khích cả lớp nhắc lại: + "${lessonName}"`
      ],
      childrenActivity: [
        `- Trẻ chăm chú dõi theo từng cử chỉ thao tác khéo léo của bàn tay cô.`,
        `- Trẻ bập bẹ nói theo lời cô: + "Khối đỏ!", + "Khối to!", + "${lessonName}!"`
      ]
    },
    {
      stepNumber: 3,
      stepTitle: '3. Hoạt động 3: Trẻ thực hành thao tác với đồ vật',
      teacherActivity: [
        `- Cô phát rổ đồ dùng cho từng trẻ, nhẹ nhàng hướng dẫn: + "Cô mời các bé cùng lấy đồ chơi ra bàn và trổ tài khéo léo nào!"`,
        `- Trẻ thực hành: Cô đi đến từng trẻ, quan sát và ân cần hỗ trợ:`,
        `  + Với trẻ còn lúng túng: Cô cầm tay trẻ hướng dẫn thao tác cơ bản, động viên trẻ tự tin.`,
        `  + Với trẻ làm tốt: Cô khuyến khích trẻ sáng tạo thêm (xếp cao hơn, phối màu đẹp hơn).`,
        `- Cô trò chuyện cùng trẻ: + "Bé đang làm gì đấy? Khối này màu gì?" (Rèn trẻ phát âm câu ngắn).`
      ],
      childrenActivity: [
        `- Trẻ vui vẻ nhận rổ đồ chơi, tự tay cầm nắm đồ vật đặt lên mặt bàn ngay ngắn.`,
        `- Trẻ tập trung dùng các ngón tay khéo léo thực hiện thao tác: xếp chồng, lồng hộp hoặc xâu dây.`,
        `- Trẻ tươi cười trả lời cô: + "Con xếp nhà ạ!", + "Màu xanh ạ!"`
      ]
    },
    {
      stepNumber: 4,
      stepTitle: '4. Hoạt động 4: Trò chơi vận dụng - Giao lưu sản phẩm',
      teacherActivity: [
        `- Cô tạo tình huống chơi giao lưu vui nhộn: + "Các bé ơi, công trình/sản phẩm của chúng mình đã hoàn thành rồi, hãy cùng mời bạn Búp bê đến ngắm nhé!"`,
        `- Cô bật nhạc bài hát thiếu nhi rộn ràng, cho trẻ cùng chiêm ngưỡng sản phẩm của mình và bạn.`,
        `- Cô gợi mở tình huống vận dụng: + "Chúng mình cùng đưa búp bê đi dạo quanh ngôi nhà vừa xếp nào!"`
      ],
      childrenActivity: [
        `- Trẻ hào hứng ngắm nhìn sản phẩm vừa hoàn thành, vỗ tay hân hoan.`,
        `- Trẻ lẫm chẫm bước đi nhẹ nhàng theo nhịp nhạc, giao lưu vui vẻ cùng bạn bên cạnh.`
      ]
    },
    {
      stepNumber: 5,
      stepTitle: '5. Hoạt động 5: Khen ngợi và cất dọn đồ chơi',
      teacherActivity: [
        `- Cô quây quần bên trẻ, khen ngợi sự khéo léo của đôi bàn tay từng bé: + "Hôm nay đôi bàn tay bé nhỏ của các con rất giỏi, bạn nào cũng thao tác rất khéo!"`,
        `- Cô hướng dẫn trẻ thu dọn đồ dùng: + "Bây giờ các con cùng cô cất đồ chơi gọn gàng vào rổ để bạn búp bê nghỉ ngơi nhé!"`,
        `- Cho trẻ nhẹ nhàng nối đuôi nhau làm đoàn tàu đi rửa tay.`
      ],
      childrenActivity: [
        `- Trẻ vui sướng đón nhận lời khen ngợi của cô giáo.`,
        `- Trẻ tự giác cùng cô nhặt từng khối đồ chơi xếp ngay ngắn vào rổ.`,
        `- Trẻ nối đuôi nhau vui vẻ đi vệ sinh tay sạch sẽ.`
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, lessonName, `Phát triển vận động tinh (Cầm nắm, xếp, lồng, xâu đồ vật); Phát triển ngôn ngữ (Phát âm từ ngữ mô tả thao tác); Tình cảm - Kỹ năng xã hội (Biết cất dọn đồ chơi gọn gàng)`),
    objectives: {
      title: 'I. Mục đích',
      knowledge: [
        `- Trẻ nhận biết tên bài học: ${lessonName}.`,
        `- Trẻ nhận biết đặc điểm, màu sắc hoặc kích thước cơ bản của đồ dùng, đồ chơi trực quan.`
      ],
      skills: [
        `- Phát triển vận động tinh của các ngón tay và bàn tay: kỹ năng cầm, nắm, đặt khít, xếp chồng hoặc luồn dây.`,
        `- Rèn sự phối hợp nhịp nhàng giữa tay và mắt trong quá trình thao tác với đồ vật.`,
        `- Rèn kỹ năng tập nói các từ ngữ ngắn mô tả hoạt động: xếp, chồng, lồng, xâu, to, nhỏ, màu sắc.`
      ],
      qualities: [
        `- Yêu thương: Hào hứng tham gia hoạt động, yêu quý sản phẩm mình làm ra.`,
        `- Tự tin: Tự giác thực hiện thao tác và khoe sản phẩm với cô giáo và bạn bè.`,
        `- Kỷ luật: Biết giữ gìn đồ chơi và bước đầu có thói quen cất đồ chơi gọn gàng vào rổ sau khi chơi.`
      ],
      competencies: [
        `- Năng lực tự lực: Tự tay thực hiện thao tác với đồ dùng đồ chơi của mình.`,
        `- Năng lực thích ứng: Thích nghi với nền nếp hoạt động học tập, thao tác có chủ đích ở nhóm lớp.`,
        `- Năng lực giao tiếp: Biểu đạt cảm xúc vui thích và phát âm từ ngữ ngắn khi giao lưu cùng cô.`
      ],
      yccdCodes: ['HĐVĐV-01', 'VĐ-NT02']
    },
    preparation: {
      teacherItems: [
        ...opening.prepItems,
        `- Đồ dùng mẫu của cô đẹp mắt, màu sắc rõ nét, kích thước chuẩn an toàn (${lessonName}).`,
        `- Nhạc thiếu nhi vui tươi, rộn ràng.`
      ],
      childrenItems: [
        `- Mỗi trẻ một rổ đồ chơi phục vụ bài học (${lessonName}) đảm bảo vệ sinh an toàn.`
      ],
      parentCoordination: [
        `- Phối hợp cha mẹ ở nhà cho trẻ chơi các đồ chơi xếp hình, luồn hạt để rèn đôi bàn tay khéo léo.`
      ]
    },
    procedure: {
      title: 'III. Tiến hành hoạt động',
      steps
    },
    evaluationNotes: [
      `- Trẻ đạt: Đa số trẻ tự tay thao tác được với đồ chơi và phát âm từ ngữ ngắn theo gợi ý của cô.`,
      `- Trẻ cần hỗ trợ: Cô kiên nhẫn cầm tay hướng dẫn từng bước nhỏ cho những trẻ tay còn yếu hoặc chưa tập trung.`
    ]
  };
}

// =========================================================================
// PHYSICAL EDUCATION MOVEMENT CONFIGURATION ENGINE
// =========================================================================
export function getPEMovementConfig(lessonName: string, mainTheme?: string, ageGroup?: string) {
  const name = (lessonName || '').toLowerCase().trim();

  // 1. Đi trong đường hẹp / Đi theo đường hẹp / Đi trên vạch kẻ / Đi dích dắc
  if (/đường hẹp|đường zíc zắc|đường dích dắc|theo đường hẹp|trong đường hẹp|vạch kẻ/i.test(name)) {
    return {
      type: 'walk_narrow',
      warmupLeadIn: 'Lời dẫn vào bài của cô: + "Chào mừng tất cả các vận động viên tí hon đến với Ngày hội Thể thao vui khỏe hôm nay! Trên sân tập hôm nay có một con đường rất xinh xắn nhưng lòng đường khá hẹp. Để rèn luyện đôi chân khéo léo, tự tin bước đi mà không giẫm ra ngoài vạch, cô mời các con cùng bước lên đoàn tàu kỳ diệu để khởi động thật hào hứng nào!"',
      warmupSong: 'Đường em đi',
      btptcSong: 'Em đi qua ngã tư đường phố',
      btptcExercises: [
        '- Động tác tay: Hai tay dang ngang, giơ lên cao (2 lần x 8 nhịp)',
        '- Động tác chân: Hai tay chống hông, bước chân ra trước nhấc cao đùi (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh bổ trợ bước chân)',
        '- Động tác bụng - lườn: Hai tay chống hông, nghiêng người sang trái sang phải (2 lần x 8 nhịp)',
        '- Động tác bật: Bật tiến về phía trước (2 lần x 8 nhịp)'
      ],
      diagramEquipment: 'Vạch xuất phát / Đường hẹp (rộng 20 - 25cm, dài 3 - 4m) / Đích đến',
      questions: [
        '- Khi đi trong đường hẹp, tư thế chuẩn bị của con đứng thế nào?',
        '- Mắt các con nhìn về đâu và bước đi ra sao để chân không giẫm lên mép vạch ranh giới hai bên đường?'
      ],
      roleplayGuidance: [
        'Tư thế chuẩn bị: Các con đứng thẳng người tự nhiên trước vạch xuất phát, hai tay chống hông (hoặc buông tự nhiên) để giữ thăng bằng cơ thể, mắt nhìn thẳng hướng đi.',
        'Động tác thực hiện: Khi có hiệu lệnh, các con bước đi tự nhiên, nhịp nhàng, đặt cả bàn chân tiếp xúc mặt sàn ngay ngắn, bước khéo léo thẳng hướng trong đường hẹp, giữ người ngay ngắn không chệch ra ngoài vạch!',
        'Kết thúc vận động: Đi đến hết đường hẹp, các con bước ra nhẹ nhàng, giữ thăng bằng vững vàng rồi đi về cuối hàng đứng.'
      ],
      emphasisNote: 'Cô chú ý bao quát, nhắc trẻ mắt nhìn thẳng hướng đi, bước chân khéo léo không giẫm lên vạch hai bên và không xô đẩy nhau.',
      gameName: 'Đèn đỏ, đèn xanh',
      gameDescription: [
        '- Cách chơi: Trẻ làm các phương tiện giao thông di chuyển tự do trên sân tập. Khi cô giơ tín hiệu đèn xanh: trẻ đi/chạy nhanh; đèn vàng: trẻ đi chậm lại; đèn đỏ: tất cả trẻ dừng lại giữ thăng bằng đứng yên.',
        '- Luật chơi: Bạn nào vi phạm tín hiệu đèn hoặc mất thăng bằng sẽ phải nhảy lò cò một vòng quanh sân.',
        '- Cho trẻ chơi sôi nổi 3 - 4 lần, cô nhận xét sau mỗi lượt chơi.'
      ],
      gameChildren: '- Trẻ chú ý quan sát tín hiệu đèn của cô và hào hứng tham gia chơi đúng luật 3 - 4 lần.',
      knowledge: `- Trẻ biết tên vận động: ${lessonName}, biết cách bước đi tự nhiên trong đường hẹp đúng kỹ thuật, không giẫm lên vạch hai bên.`,
      skill: `- Rèn kỹ năng đi thăng bằng, phối hợp tay chân nhịp nhàng, khả năng định hướng trong không gian hẹp cho trẻ.`
    };
  }

  // 2. Đi trên ghế thể dục / Cầu thăng bằng / Đi thăng bằng / Đi kiễng gót / Đi bước dồn / Đi đội túi cát
  if (/ghế thể dục|thăng bằng|cầu thăng bằng|kiễng gót|bước dồn|đội túi cát/i.test(name)) {
    return {
      type: 'walk_balance',
      warmupLeadIn: 'Lời dẫn vào bài của cô: + "Chào các bạn nhỏ thân yêu! Hôm nay chúng mình sẽ cùng nhau rèn luyện sự dũng cảm và khả năng giữ thăng bằng tuyệt vời của cơ thể qua thử thách trên chiếc cầu thăng bằng nhé! Nào, các con hãy cùng cô xuất phát khởi động thật khỏe khoắn nào!"',
      warmupSong: 'Đường em đi',
      btptcSong: 'Em đi qua ngã tư đường phố',
      btptcExercises: [
        '- Động tác tay: Hai tay dang ngang, giơ lên cao (2 lần x 8 nhịp)',
        '- Động tác chân: Hai tay dang ngang, bước chân ra trước kiễng gót (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh bổ trợ thăng bằng)',
        '- Động tác bụng - lườn: Hai tay chống hông, nghiêng người sang hai bên (2 lần x 8 nhịp)',
        '- Động tác bật: Bật tách khép chân tại chỗ (2 lần x 8 nhịp)'
      ],
      diagramEquipment: 'Vạch xuất phát / Ghế thể dục (hoặc cầu thăng bằng cao 30cm) / Đệm bảo hiểm',
      questions: [
        '- Khi đi trên ghế thể dục/cầu thăng bằng, con làm thế nào để cơ thể không bị nghiêng ngả?',
        '- Hai tay con đưa ra sao để giữ thăng bằng và khi bước xuống con tiếp đất như thế nào?'
      ],
      roleplayGuidance: [
        'Tư thế chuẩn bị: Các con đứng thẳng người tự nhiên trước đầu ghế, hai tay dang ngang ngang vai để giữ thăng bằng, mắt nhìn thẳng đầu ghế.',
        'Động tác thực hiện: Khi có hiệu lệnh, các con bước từng bước vững chắc lên ghế, bước đi nhẹ nhàng, giữ thân người thẳng không nghiêng ngả, điều chỉnh trọng tâm thăng bằng an toàn.',
        'Kết thúc vận động: Đến đầu kia của ghế, các con bước xuống nhẹ nhàng tiếp đất bằng nửa bàn chân trước rồi hạ cả bàn chân, khuỵu nhẹ gối giữ thăng bằng rồi đi về cuối hàng.'
      ],
      emphasisNote: 'Cô chú ý đứng cạnh ghế bao quát, đảm bảo an toàn tuyệt đối và động viên trẻ tự tin bước đi.',
      gameName: 'Về đúng bến',
      gameDescription: [
        '- Cách chơi: Mỗi góc sân là một bến xe có gắn biển màu khác nhau. Trẻ cầm vô lăng lái xe đi quanh sân. Khi cô hô "Xe về bến màu...", trẻ phải nhanh chân chạy về đúng bến đó.',
        '- Luật chơi: Bạn nào về nhầm bến sẽ phải nhảy lò cò đổi lượt chơi.',
        '- Cho trẻ chơi 3 - 4 lần vui vẻ.'
      ],
      gameChildren: '- Trẻ chăm chú lắng nghe hiệu lệnh và hào hứng chạy về đúng bến 3 - 4 lần.',
      knowledge: `- Trẻ biết tên vận động: ${lessonName}, biết cách giữ thăng bằng cơ thể khi bước đi trên cao.`,
      skill: `- Rèn khả năng giữ thăng bằng, sự tự tin, lòng dũng cảm và phối hợp nhịp nhàng các bộ phận cơ thể.`
    };
  }

  // 3. Đi thường / Đi thay đổi tốc độ / Đi các kiểu
  if (/^đi|đi thường|đi thay đổi|đi nhanh|đi chậm|đi theo/i.test(name)) {
    return {
      type: 'walk_general',
      warmupLeadIn: 'Lời dẫn vào bài của cô: + "Chào mừng các bạn nhỏ đến với sân tập vui tươi hôm nay! Chúng mình sẽ cùng rèn luyện những bước chân nhanh nhẹn, tự tin và phản xạ nhạy bén nhé. Nào, hãy cùng cô bước lên đoàn tàu khởi động nào!"',
      warmupSong: 'Đường em đi',
      btptcSong: 'Bé khỏe bé ngoan',
      btptcExercises: [
        '- Động tác tay: Hai tay đưa ra trước, lên cao (2 lần x 8 nhịp)',
        '- Động tác chân: Chân bước ra trước, nhấc cao đùi nhịp nhàng (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh)',
        '- Động tác bụng: Hai tay chống hông, cúi gập người (2 lần x 8 nhịp)',
        '- Động tác bật: Bật tại chỗ (2 lần x 8 nhịp)'
      ],
      diagramEquipment: 'Vạch xuất phát / Vạch đích / Cờ chuẩn',
      questions: [
        '- Khi chuẩn bị đi tư thế người của con thế nào?',
        '- Mắt các con nhìn về đâu và hai tay đánh ra sao để bước đi đẹp và tự tin?'
      ],
      roleplayGuidance: [
        'Tư thế chuẩn bị: Các con đứng thẳng người tự nhiên trước vạch xuất phát, hai tay buông tự nhiên, mắt nhìn thẳng hướng đi.',
        'Động tác thực hiện: Khi có hiệu lệnh, các con bước đi nhịp nhàng, lưng thẳng, hai tay đánh tự nhiên theo nhịp bước chân, điều chỉnh tốc độ theo đúng yêu cầu bài dạy.',
        'Kết thúc vận động: Đến đích bước đi nhẹ nhàng rồi đi về cuối hàng.'
      ],
      emphasisNote: 'Cô nhắc trẻ giữ thẳng người, mắt nhìn thẳng và bước chân nhịp nhàng.',
      gameName: 'Đèn đỏ, đèn xanh',
      gameDescription: [
        '- Cách chơi: Trẻ di chuyển trên sân theo tín hiệu hiệu lệnh đèn giao thông của cô.',
        '- Luật chơi: Phản xạ đúng tín hiệu đèn, sai sẽ phải nhảy lò cò.',
        '- Cho trẻ chơi 3 - 4 lần.'
      ],
      gameChildren: '- Trẻ chú ý quan sát và chơi hào hứng 3 - 4 lần.',
      knowledge: `- Trẻ biết tên vận động: ${lessonName}, biết bước đi tự nhiên đúng tư thế.`,
      skill: `- Rèn kỹ năng phối hợp tay chân nhịp nhàng và khả năng định hướng không gian.`
    };
  }

  // 4. Chạy (Chạy 15m, Chạy 18m, Chạy chậm 100m, Chạy zíc zắc, Chạy tiếp sức, Chạy đổi hướng...)
  if (/chạy/i.test(name)) {
    return {
      type: 'run',
      warmupLeadIn: 'Lời dẫn vào bài của cô: + "Chào mừng các siêu vận động viên nhí! Hôm nay chúng mình có một chặng đường đua vô cùng hào hứng để rèn luyện sức bền và đôi chân chạy thật nhanh, thật dẻo dai. Nào, cô mời các con cùng khởi động để bước vào đường đua nhé!"',
      warmupSong: 'Đoàn tàu nhỏ xíu',
      btptcSong: 'Bé khỏe bé ngoan',
      btptcExercises: [
        '- Động tác tay: Hai tay đưa ra trước, lên cao (2 lần x 8 nhịp)',
        '- Động tác chân: Chân nhấc cao đùi, dậm chân tại chỗ liên tục (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh bổ trợ đôi chân)',
        '- Động tác bụng: Hai tay chống hông, xoay người sang 2 bên (2 lần x 8 nhịp)',
        '- Động tác bật: Bật tiến về phía trước (2 lần x 8 nhịp)'
      ],
      diagramEquipment: 'Vạch xuất phát / Vạch đích (cách 15 - 20m) / Cột mốc vật chuẩn',
      questions: [
        '- Khi chuẩn bị chạy, tư thế chân các con đứng như thế nào?',
        '- Khi chạy, tay các con đánh ra sao và mắt nhìn về đâu để chạy nhanh và an toàn?'
      ],
      roleplayGuidance: [
        'Tư thế chuẩn bị: Các con đứng chân trước chân sau trước vạch xuất phát, thân người hơi ngả về phía trước, hai tay co tự nhiên ngang eo, mắt nhìn thẳng hướng chạy.',
        'Động tác thực hiện: Khi có hiệu lệnh "Chạy", các con dùng sức đôi chân đạp mạnh xuống sàn lao nhanh về phía trước, hai tay đánh nhịp nhàng cùng nhịp bước chân, chạy thẳng hướng đến đích (hoặc vòng khéo léo qua các vật chuẩn không chạm đổ).',
        'Kết thúc vận động: Chạy qua vạch đích giảm dần tốc độ, không dừng đột ngột rồi nhẹ nhàng đi về cuối hàng.'
      ],
      emphasisNote: 'Cô nhắc trẻ khi chạy không cúi gục đầu, tay đánh nhịp nhàng và không xô đẩy bạn.',
      gameName: 'Mèo đuổi chuột',
      gameDescription: [
        '- Cách chơi: Cả lớp cầm tay nhau đứng thành vòng tròn giơ cao làm hang. Một bạn làm Mèo, một bạn làm Chuột. Khi có hiệu lệnh, Chuột chạy luồn lách qua các hang, Mèo phải chạy đuổi theo đúng đường Chuột chạy.',
        '- Luật chơi: Mèo bắt được Chuột thì đổi vai chơi.',
        '- Cho trẻ chơi 3 - 4 lần sôi nổi.'
      ],
      gameChildren: '- Trẻ cổ vũ nồng nhiệt và hào hứng tham gia trò chơi 3 - 4 lần.',
      knowledge: `- Trẻ biết tên vận động: ${lessonName}, biết tư thế chuẩn bị chân trước chân sau và cách chạy nhanh thẳng hướng.`,
      skill: `- Rèn kỹ năng chạy nhanh, phát triển sức bền, tốc độ và sự phối hợp nhịp nhàng toàn thân.`
    };
  }

  // 5. Bò chui qua cổng / Bò chui qua ống dài / Bò qua vật cản
  if (/bò.*cổng|chui.*cổng|bò chui|chui qua/i.test(name)) {
    return {
      type: 'crawl_gate',
      warmupLeadIn: 'Lời dẫn vào bài của cô: + "Xin chào các chiến sĩ tí hon! Hôm nay doanh trại của chúng mình có một thử thách đặc biệt: bò chui qua những cánh cổng hầm bí mật đòi hỏi sự khéo léo, dẻo dai của cơ thể. Các con đã sẵn sàng chưa? Hãy cùng cô khởi động thật khỏe khoắn để lên đường nhé!"',
      warmupSong: 'Đoàn tàu tí xíu',
      btptcSong: 'Gà trống, mèo con và cún con',
      btptcExercises: [
        '- Động tác tay: Hai tay dang ngang, đưa gập trước ngực (2 lần x 8 nhịp)',
        '- Động tác chân: Ngồi xổm, đứng lên liên tục nhịp nhàng (2 lần x 8 nhịp)',
        '- Động tác bụng - lườn: Hai tay chống hông, cúi gập người sâu và xoay người sang 2 bên (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh bổ trợ lưng bụng)',
        '- Động tác bật: Bật tại chỗ nhẹ nhàng (2 lần x 8 nhịp)'
      ],
      diagramEquipment: 'Vạch xuất phát / Cổng chui thể dục (cao 45 - 50cm) / Thảm thể dục',
      questions: [
        '- Khi bò chui qua cổng các con đặt bàn tay và cẳng chân thế nào?',
        '- Làm sao để phối hợp chân tay nhịp nhàng mà đầu và lưng không chạm vào cổng chui?'
      ],
      roleplayGuidance: [
        'Tư thế chuẩn bị: Các con quỳ gối trước vạch xuất phát, hai bàn tay áp sát sàn, cẳng chân và mu bàn chân áp sát sàn, mắt nhìn thẳng hướng cổng chui.',
        'Động tác thực hiện: Khi có hiệu lệnh, các con phối hợp chân nọ tay kia nhịp nhàng bò tiến về phía trước; khi đến gần cổng, cúi khom đầu và hạ thấp lưng khéo léo chui qua cổng, không để đầu hoặc lưng chạm vào mép cổng.',
        'Kết thúc vận động: Bò qua cổng xong, các con đứng dậy nhẹ nhàng đi về cuối hàng đứng.'
      ],
      emphasisNote: 'Cô chú ý bao quát, nhắc trẻ phối hợp nhịp nhàng chân nọ tay kia, cúi đầu khom lưng khéo léo không chạm cổng.',
      gameName: 'Mèo con bắt chuột',
      gameDescription: [
        '- Cách chơi: Một bạn đóng vai Mèo ngủ ở góc sân, các bạn khác làm những chú chuột bò đi kiếm ăn. Khi Mèo thức dậy kêu "Meo meo", các chú chuột phải nhanh nhẹn bò/chạy thật nhanh chui vào hang của mình.',
        '- Luật chơi: Chú chuột nào chậm chân bị Mèo chạm vào người sẽ phải đổi vai chơi.',
        '- Cho trẻ chơi sôi nổi 3 - 4 lần.'
      ],
      gameChildren: '- Trẻ lắng nghe luật chơi và nhập vai hào hứng, chơi sôi nổi 3 - 4 lần.',
      knowledge: `- Trẻ biết tên vận động: ${lessonName}, biết phối hợp chân nọ tay kia và cúi khom người chui qua cổng không chạm cổng.`,
      skill: `- Rèn kỹ năng bò khéo léo, phát triển cơ bụng, cơ lưng và sự phối hợp vận động toàn thân dẻo dai.`
    };
  }

  // 6. Bò (Bò theo hướng thẳng, Bò bằng bàn tay và cẳng chân, Bò zíc zắc, Bò trèo...)
  if (/bò/i.test(name)) {
    return {
      type: 'crawl_straight',
      warmupLeadIn: 'Lời dẫn vào bài của cô: + "Chào các nhà thám hiểm tí hon! Hôm nay chúng mình sẽ cùng nhau thử tài dẻo dai qua chặng đường bò vượt địa hình vô cùng kỳ thú. Hãy cùng cô khởi động các khớp cổ tay, cổ chân thật dẻo dai nào!"',
      warmupSong: 'Đoàn tàu tí xíu',
      btptcSong: 'Gà trống, mèo con và cún con',
      btptcExercises: [
        '- Động tác tay: Hai tay dang ngang, đưa ra trước (2 lần x 8 nhịp)',
        '- Động tác chân: Ngồi xổm, đứng lên (2 lần x 8 nhịp)',
        '- Động tác bụng - lườn: Cúi gập người sâu, xoay sang 2 bên (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh bổ trợ cơ lưng bụng)',
        '- Động tác bật: Bật tại chỗ (2 lần x 8 nhịp)'
      ],
      diagramEquipment: 'Vạch xuất phát / Vật chuẩn / Thảm thể dục an toàn',
      questions: [
        '- Khi bò các con phối hợp chân nọ tay kia như thế nào?',
        '- Mắt các con nhìn về đâu để bò thẳng hướng và giữ lưng thẳng?'
      ],
      roleplayGuidance: [
        'Tư thế chuẩn bị: Các con quỳ gối trước vạch xuất phát, cẳng chân và mu bàn chân áp sàn, hai bàn tay đặt sát sàn trước vạch, mắt nhìn thẳng hướng đi.',
        'Động tác thực hiện: Khi có hiệu lệnh, các con phối hợp chân nọ tay kia nhịp nhàng, mắt nhìn hướng đi, bò tiến về phía trước (hoặc bò zíc zắc khéo léo qua các vật chuẩn không làm đổ vật chuẩn), giữ lưng thẳng.',
        'Kết thúc vận động: Bò đến đích đứng dậy nhẹ nhàng đi về cuối hàng.'
      ],
      emphasisNote: 'Cô nhắc trẻ bò nhịp nhàng chân nọ tay kia, không lê mu bàn chân và giữ thẳng hướng.',
      gameName: 'Chuột nhắt bò tìm mồi',
      gameDescription: [
        '- Cách chơi: Trẻ đóng vai các chú chuột bò nhanh nhẹn đi tìm mồi trong tiếng nhạc.',
        '- Luật chơi: Khi nghe tiếng còi báo động, các chú chuột phải bò thật nhanh về tổ của mình.',
        '- Cho trẻ chơi 3 - 4 lần.'
      ],
      gameChildren: '- Trẻ bò nhanh nhẹn và hào hứng tham gia trò chơi 3 - 4 lần.',
      knowledge: `- Trẻ biết tên vận động: ${lessonName}, biết bò phối hợp chân nọ tay kia nhịp nhàng đúng kỹ thuật.`,
      skill: `- Rèn kỹ năng bò, phát triển cơ tay, cơ chân và cơ lưng bụng dẻo dai.`
    };
  }

  // 7. Trườn (Trườn sấp, Trườn về phía trước, Trườn kết hợp bò...)
  if (/trườn/i.test(name)) {
    return {
      type: 'creep',
      warmupLeadIn: 'Lời dẫn vào bài của cô: + "Chào mừng các chiến sĩ nhí đến với bài tập huấn luyện hôm nay! Bài tập trườn sấp đòi hỏi sự phối hợp khéo léo của đôi cánh tay và cơ bụng áp sát sàn. Các con hãy cùng cô khởi động thật kỹ các khớp để bước vào luyện tập nhé!"',
      warmupSong: 'Đoàn tàu tí xíu',
      btptcSong: 'Gà trống, mèo con và cún con',
      btptcExercises: [
        '- Động tác tay: Hai tay sang ngang, gập khuỷu tay trước ngực (2 lần x 8 nhịp)',
        '- Động tác chân: Ngồi khuỵu gối, đứng thẳng (2 lần x 8 nhịp)',
        '- Động tác bụng - lườn: Nằm sấp nâng ngực lên cao, cúi gập sâu người (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh)',
        '- Động tác bật: Bật tại chỗ (2 lần x 8 nhịp)'
      ],
      diagramEquipment: 'Vạch xuất phát / Thảm trườn thể dục / Vạch đích',
      questions: [
        '- Khi trườn, bụng và cơ thể của các con áp sát sàn như thế nào?',
        '- Lực đẩy và lực kéo phát ra từ đâu để trườn người tiến về phía trước?'
      ],
      roleplayGuidance: [
        'Tư thế chuẩn bị: Các con nằm sấp sát sàn trước vạch xuất phát, hai bàn tay gập trước ngực, hai chân duỗi thẳng áp sát sàn, cằm và ngực hướng về phía trước.',
        'Động tác thực hiện: Khi có hiệu lệnh, các con dùng lực của hai cánh tay tì xuống sàn kéo người về phía trước, kết hợp mũi hai bàn chân đạp đẩy người đi, bụng luôn áp sát sàn, đầu ngẩng tự nhiên.',
        'Kết thúc vận động: Trườn qua vạch đích đứng dậy nhẹ nhàng đi về cuối hàng.'
      ],
      emphasisNote: 'Cô nhắc trẻ bụng luôn áp sát sàn, kéo tay và đạp chân nhịp nhàng.',
      gameName: 'Vượt chướng ngại vật',
      gameDescription: [
        '- Cách chơi: Chia lớp thành 2 đội thi đua vượt qua các chướng ngại vật trên đường về đích.',
        '- Luật chơi: Đội nào về đích nhanh và đúng luật là đội chiến thắng.',
        '- Cho trẻ chơi 3 - 4 lần.'
      ],
      gameChildren: '- Trẻ cổ vũ sôi nổi và tham gia trò chơi nhiệt tình 3 - 4 lần.',
      knowledge: `- Trẻ biết tên vận động: ${lessonName}, biết cách nằm sấp áp bụng sát sàn và phối hợp tay kéo chân đẩy.`,
      skill: `- Rèn kỹ năng trườn sấp, tăng cường sức mạnh cơ bụng, cơ tay và sức bền toàn thân.`
    };
  }

  // 8. Trèo (Trèo lên xuống thang, Trèo qua ghế, Trèo qua vật cản, Bước lên xuống bậc thang...)
  if (/trèo|leo|thang leo|bậc thang/i.test(name)) {
    return {
      type: 'climb',
      warmupLeadIn: 'Lời dẫn vào bài của cô: + "Chào các vận động viên dũng cảm! Hôm nay chúng mình có một thử thách leo trèo đỉnh núi rất hấp dẫn để rèn luyện sự khéo léo của đôi tay và đôi chân. Cô mời các con cùng khởi động thật khỏe khoắn để chuẩn bị nhé!"',
      warmupSong: 'Đoàn tàu tí xíu',
      btptcSong: 'Bé khỏe bé ngoan',
      btptcExercises: [
        '- Động tác tay: Hai tay đưa ra trước, lên cao bám chắc (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh)',
        '- Động tác chân: Chân bước ra trước, nhấc cao đùi (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh)',
        '- Động tác bụng: Hai tay chống hông, nghiêng người sang hai bên (2 lần x 8 nhịp)',
        '- Động tác bật: Bật tại chỗ (2 lần x 8 nhịp)'
      ],
      diagramEquipment: 'Thang leo thể dục (hoặc ghế thể dục chắc chắn) / Thảm đệm bảo hiểm an toàn',
      questions: [
        '- Khi trèo thang hai tay các con bám thế nào và mắt nhìn về đâu?',
        '- Khi bước lên và bước xuống từng bậc các con làm gì để đảm bảo an toàn tuyệt đối?'
      ],
      roleplayGuidance: [
        'Tư thế chuẩn bị: Các con đứng trước thang leo/ghế, hai tay bám chắc vào gióng thang ngang tầm ngực, mắt nhìn vào gióng thang.',
        'Động tác thực hiện: Khi có hiệu lệnh, các con phối hợp chân nọ tay kia nhịp nhàng, bước một chân lên gióng thang đặt chắc chắn rồi đưa tay bám lên gióng tiếp theo, thân người bám sát thang, trèo từng bậc một cách cẩn thận và an toàn.',
        'Kết thúc vận động: Trèo xuống từng bậc lùi lại cẩn thận, khi hai chân chạm đất đứng vững vàng rồi đi về cuối hàng.'
      ],
      emphasisNote: 'Cô luôn đứng sát cạnh thang bảo hiểm, bao quát và hướng dẫn từng trẻ trèo an toàn.',
      gameName: 'Gấu trèo cây tìm mật',
      gameDescription: [
        '- Cách chơi: Trẻ đóng vai những chú gấu đi kiếm mật hoa quả ngọt, vượt qua chướng ngại vật.',
        '- Luật chơi: Thực hiện đúng yêu cầu, không xô đẩy bạn.',
        '- Cho trẻ chơi 3 - 4 lần.'
      ],
      gameChildren: '- Trẻ chú ý quan sát và hào hứng tham gia trò chơi 3 - 4 lần.',
      knowledge: `- Trẻ biết tên vận động: ${lessonName}, biết cách bám chắc tay và phối hợp chân nọ tay kia khi trèo.`,
      skill: `- Rèn kỹ năng leo trèo an toàn, phát triển cơ tay, cơ chân và lòng dũng cảm cho trẻ.`
    };
  }

  // 9. Lăn bóng / Đập bóng (Lăn bóng bằng 2 tay, Đập và bắt bóng tại chỗ, Đập bóng nảy...)
  if (/lăn bóng|đập bóng|đập và bắt/i.test(name)) {
    return {
      type: 'roll_dribble',
      warmupLeadIn: 'Lời dẫn vào bài của cô: + "Chào mừng tất cả các bé đến với thế giới của những quả bóng tròn xinh xắn hôm nay! Đôi bàn tay khéo léo của chúng mình sẽ được điều khiển quả bóng lăn và nảy thật tài tình. Nào, hãy cùng cô bước lên chuyến tàu khởi động để đôi bàn tay thật dẻo dai nhé!"',
      warmupSong: 'Bóng tròn to',
      btptcSong: 'Quả bóng',
      btptcExercises: [
        '- Động tác tay - vai: Hai tay cầm bóng đưa ra trước, lên cao, gập khuỷu tay (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh)',
        '- Động tác chân: Chân bước ra trước khuỵu gối (2 lần x 8 nhịp)',
        '- Động tác bụng: Cúi gập người sâu về phía trước chạm bóng xuống sàn (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh)',
        '- Động tác bật: Bật tách khép chân tại chỗ (2 lần x 8 nhịp)'
      ],
      diagramEquipment: 'Bóng thể dục vừa tay trẻ / Đường lăn bóng / Rổ đựng bóng',
      questions: [
        '- Khi lăn bóng (hoặc đập bóng), hai bàn tay các con đặt ở vị trí nào của quả bóng?',
        '- Làm thế nào để điều khiển bóng lăn thẳng hướng (hoặc bắt bóng nảy) mà bóng không bị trượt ra ngoài?'
      ],
      roleplayGuidance: [
        'Tư thế chuẩn bị: Các con đứng chân trước chân sau trước vạch xuất phát, cúi khom lưng, hai bàn tay đặt phía sau quả bóng trên sàn, mắt nhìn thẳng hướng lăn.',
        'Động tác thực hiện: Khi có hiệu lệnh, các con dùng lực của các ngón tay và lòng bàn tay đẩy lăn bóng nhẹ nhàng, đều đặn tiến về phía trước theo đúng đường đi (hoặc dùng lòng bàn tay đập bóng thẳng xuống sàn và đón bắt bóng khi bóng nảy lên), kiểm soát bóng khéo léo không để bóng chệch ra ngoài.',
        'Kết thúc vận động: Giữ bóng dừng lại nhẹ nhàng, để bóng vào rổ rồi đi về cuối hàng.'
      ],
      emphasisNote: 'Cô nhắc trẻ khom lưng, dùng lực bàn tay lăn bóng nhẹ nhàng, không đá bóng bằng chân.',
      gameName: 'Lăn bóng tiếp sức',
      gameDescription: [
        '- Cách chơi: Chia 2 đội xếp hàng dọc. Bạn đầu hàng lăn bóng qua các vật chuẩn đến đích rồi chuyền cho bạn tiếp theo.',
        '- Luật chơi: Đội nào lăn bóng khéo léo và về trước là đội chiến thắng.',
        '- Cho trẻ chơi 3 - 4 lần sôi nổi.'
      ],
      gameChildren: '- Trẻ cổ vũ hào hứng và tham gia thi đua lăn bóng 3 - 4 lần.',
      knowledge: `- Trẻ biết tên vận động: ${lessonName}, biết cách dùng hai bàn tay lăn bóng/đập bóng đúng kỹ thuật.`,
      skill: `- Rèn sự khéo léo của các ngón tay, bàn tay, khả năng định hướng và phối hợp mắt - tay.`
    };
  }

  // 10. Tung / Bắt / Chuyền bóng (Tung bóng lên cao và bắt bóng, Tung bắt bóng cùng cô/bạn, Chuyền bóng...)
  if (/tung|bắt bóng|chuyền|bắt/i.test(name)) {
    return {
      type: 'catch_pass',
      warmupLeadIn: 'Lời dẫn vào bài của cô: + "Chào mừng các vận động viên bóng rổ, bóng chuyền nhí! Hôm nay cô mang đến những quả bóng nhiều màu sắc để chúng mình cùng thi tài tung bóng và bắt bóng thật chuẩn xác. Nào, hãy cùng cô khởi động để đôi bàn tay và cơ thể thật dẻo dai nhé!"',
      warmupSong: 'Bóng tròn to',
      btptcSong: 'Quả bóng',
      btptcExercises: [
        '- Động tác tay - vai: Hai tay cầm bóng đưa ra trước, lên cao, dang ngang (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh bổ trợ cơ tay bả vai)',
        '- Động tác chân: Ngồi khuỵu gối, đứng lên (2 lần x 8 nhịp)',
        '- Động tác bụng - lườn: Hai tay cầm bóng đưa lên cao, nghiêng người và xoay người sang 2 bên (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh)',
        '- Động tác bật: Bật tách khép chân tại chỗ (2 lần x 8 nhịp)'
      ],
      diagramEquipment: 'Bóng thể dục / Sân tập bằng phẳng / Rổ đựng bóng',
      questions: [
        '- Khi tung bóng các con tung về hướng nào và tung cao ngang tầm nào?',
        '- Khi đón bắt bóng hai bàn tay các con xòe ra sao để bóng không bị rơi xuống sàn?'
      ],
      roleplayGuidance: [
        'Tư thế chuẩn bị: Các con đứng tự nhiên, hai chân rộng bằng vai, hai tay cầm bóng khéo léo trước ngực, mắt nhìn thẳng quả bóng.',
        'Động tác thực hiện: Khi có hiệu lệnh, các con nhún nhẹ gối tung bóng thẳng lên cao vừa tầm mắt, mắt dõi theo đường đi của bóng, khi bóng rơi xuống xòe 2 bàn tay đón bắt bóng khéo léo bằng các ngón tay, không để bóng rơi và không ôm bóng sát vào ngực (hoặc khéo léo chuyền bóng qua đầu/qua chân cho bạn tiếp nhận).',
        'Kết thúc vận động: Đặt bóng gọn gàng vào rổ rồi đi về cuối hàng.'
      ],
      emphasisNote: 'Cô nhắc trẻ mắt luôn dõi theo bóng, mở rộng bàn tay đón bắt bóng khéo léo không ôm sát ngực.',
      gameName: 'Chuyền bóng nhanh',
      gameDescription: [
        '- Cách chơi: Trẻ đứng thành 2 hàng dọc chuyền bóng qua đầu cho bạn phía sau. Bạn cuối hàng nhận bóng chạy nhanh lên đầu hàng.',
        '- Luật chơi: Không để bóng rơi xuống đất, đội nào hoàn thành trước là chiến thắng.',
        '- Cho trẻ chơi 3 - 4 lần.'
      ],
      gameChildren: '- Trẻ chú ý bắt bóng và hào hứng chuyền bóng tiếp sức 3 - 4 lần.',
      knowledge: `- Trẻ biết tên vận động: ${lessonName}, biết cách tung bóng thẳng lên cao và xòe tay đón bắt bóng đúng kỹ thuật.`,
      skill: `- Rèn kỹ năng phối hợp mắt - tay, khả năng phản xạ nhanh và sự khéo léo của đôi bàn tay.`
    };
  }

  // 11. Ném (Ném xa bằng 1 tay, Ném xa bằng 2 tay, Ném trúng đích nằm ngang, Ném trúng đích thẳng đứng, Ném bóng vào rổ...)
  if (/ném/i.test(name)) {
    return {
      type: 'throw',
      warmupLeadIn: 'Lời dẫn vào bài của cô: + "Chào mừng tất cả các xạ thủ nhí đến với Ngày hội Thể thao bắn ném hôm nay! Chúng mình sẽ cùng nhau thử tài ném bóng thật xa và ngắm trúng đích thật chuẩn xác. Nào, cô mời các con cùng bước lên đoàn tàu khởi động để cơ thể tràn đầy năng lượng nhé!"',
      warmupSong: 'Bóng tròn to',
      btptcSong: 'Quả bóng',
      btptcExercises: [
        '- Động tác tay - vai: Hai tay đưa ra trước, lên cao, dang ngang gập khuỷu tay (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh bổ trợ cơ tay bả vai)',
        '- Động tác chân: Hai tay chống hông, bước chân ra trước khuỵu đầu gối (2 lần x 8 nhịp)',
        '- Động tác bụng - lườn: Hai tay lên cao, nghiêng người sang hai bên (2 lần x 8 nhịp)',
        '- Động tác bật: Bật tách khép chân tại chỗ (2 lần x 8 nhịp)'
      ],
      diagramEquipment: 'Vạch chuẩn / Rổ ném / Đích bóng thể dục (đích ngang hoặc đích đứng) / Bóng hoặc túi cát',
      questions: [
        '- Khi chuẩn bị ném tư thế hai chân các con đứng thế nào?',
        '- Mắt các con phải hướng về đâu và khi ném thì lực phát ra từ bộ phận nào của cơ thể?'
      ],
      roleplayGuidance: [
        'Tư thế chuẩn bị: Các con đứng chân trước chân sau trước vạch xuất phát (chân ngược với tay ném), tay cầm túi cát/bóng bằng các đầu ngón tay đưa ngang tầm mắt, mắt nhìn thẳng vào đích.',
        'Động tác thực hiện: Khi có hiệu lệnh, các con đưa bóng ra sau lấy đà, xoay nhẹ thân người rồi dùng sức của cánh tay và cổ tay ném mạnh bóng thẳng vào đích (hoặc ném xa về phía trước).',
        'Kết thúc vận động: Giữ thăng bằng cơ thể, nhặt bóng để gọn gàng vào rổ rồi về cuối hàng đứng.'
      ],
      emphasisNote: 'Cô chú ý nhắc trẻ đứng đúng tư thế chân trước chân sau, mắt nhìn thẳng đích và dùng lực cánh tay hợp lý.',
      gameName: 'Ném bóng vào rổ',
      gameDescription: [
        '- Cách chơi: Chia lớp thành 2 đội đứng thành 2 hàng dọc trước vạch chuẩn. Khi có hiệu lệnh của cô, từng bạn đầu hàng cầm bóng ngắm và ném khéo léo vào rổ của đội mình rồi chạy về cuối hàng. Bạn tiếp theo tiếp tục thực hiện.',
        '- Luật chơi: Quả bóng nào vào rổ mới được tính điểm. Đội nào ném được nhiều bóng hơn trong thời gian một bản nhạc là đội chiến thắng.',
        '- Cho trẻ chơi sôi nổi 3 - 4 lần, cô nhận xét và tuyên dương sau mỗi lượt chơi.'
      ],
      gameChildren: '- Trẻ chú ý lắng nghe cô hướng dẫn cách chơi và luật chơi, hào hứng thi đua ném bóng vào rổ 3 - 4 lần.',
      knowledge: `- Trẻ biết tên vận động: ${lessonName}, biết tư thế chân trước chân sau và cách ném đúng kỹ thuật.`,
      skill: `- Rèn kỹ năng ném chuẩn xác, phát triển cơ tay, bả vai và sự phối hợp mắt - tay khéo léo cho trẻ.`
    };
  }

  // 12. Bài tập với dụng cụ (Gậy, nơ, vòng, cờ, thể dục buổi sáng...)
  if (/gậy|vòng|nơ|cờ|hoa|thể dục sáng/i.test(name)) {
    return {
      type: 'equipment',
      warmupLeadIn: 'Lời dẫn vào bài của cô: + "Chào các bé yêu! Hôm nay cô mang đến những dụng cụ thể dục nhiều màu sắc rực rỡ để chúng mình cùng đồng diễn những động tác thật đều và đẹp mắt. Nào, hãy cùng cô khởi động thật khỏe khoắn nào!"',
      warmupSong: 'Đoàn tàu nhỏ xíu',
      btptcSong: 'Bé khỏe bé ngoan',
      btptcExercises: [
        '- Động tác tay: Hai tay cầm dụng cụ đưa ra trước, lên cao (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh)',
        '- Động tác chân: Chân bước ra trước khuỵu gối, tay giơ dụng cụ (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh)',
        '- Động tác bụng: Cúi gập người chạm dụng cụ xuống sàn (2 lần x 8 nhịp)',
        '- Động tác bật: Bật tách khép chân tại chỗ (2 lần x 8 nhịp)'
      ],
      diagramEquipment: 'Gậy thể dục / Vòng / Nơ / Cờ thể dục cho mỗi trẻ',
      questions: [
        '- Khi cầm dụng cụ thể dục, tư thế tay và thân người của con thế nào?',
        '- Các động tác cần thực hiện dứt khoát và đều đặn theo nhịp đếm ra sao?'
      ],
      roleplayGuidance: [
        'Tư thế chuẩn bị: Các con đứng thẳng người tự nhiên, hai chân rộng bằng vai, hai tay cầm chắc dụng cụ ngay ngắn trước ngực, mắt nhìn thẳng.',
        'Động tác thực hiện: Khi có hiệu lệnh, các con thực hiện các động tác tay, chân, bụng, bật dứt khoát, đều đặn theo nhịp đếm của cô trên nền nhạc vui tươi.',
        'Kết thúc vận động: Giữ tư thế đứng nghiêm, cất dụng cụ gọn gàng vào nơi quy định.'
      ],
      emphasisNote: 'Cô nhắc trẻ cầm dụng cụ chắc chắn, tập đều và dứt khoát theo nhịp đếm.',
      gameName: 'Kéo co',
      gameDescription: [
        '- Cách chơi: Chia 2 đội có số lượng đều nhau, cầm chắc sợi dây thừng. Khi có hiệu lệnh, hai đội dùng sức kéo mạnh dây về phía đội mình.',
        '- Luật chơi: Đội nào kéo dải lụa đỏ vượt qua vạch chuẩn là đội chiến thắng.',
        '- Cho trẻ chơi 3 - 4 lần sôi nổi.'
      ],
      gameChildren: '- Trẻ reo hò, cổ vũ nồng nhiệt và thi đấu hết mình 3 - 4 lần.',
      knowledge: `- Trẻ biết tên bài tập: ${lessonName}, biết phối hợp cầm dụng cụ tập các động tác thể dục đều và đẹp mắt.`,
      skill: `- Rèn tính kỷ luật, sự dẻo dai và phối hợp đồng đều các nhóm cơ trong cơ thể.`
    };
  }

  // 13. Mặc định: Bật / Nhảy (Bật tại chỗ, Bật tiến về phía trước, Bật xa, Bật tách khép chân, Bật qua vật cản, Bật sâu...)
  return {
    type: 'jump_bounce',
    warmupLeadIn: 'Lời dẫn vào bài của cô: + "Chào mừng tất cả các vận động viên nhí lớp mình đến với Ngày hội Thể thao vui khỏe hôm nay! Các con ơi, để đôi chân chúng mình thật dẻo dai, khỏe mạnh và có những bước bật nhảy thật khéo léo, cô mời các con cùng bước lên đoàn tàu kỳ diệu để khởi động cùng cô nào!"',
    warmupSong: 'Đoàn tàu nhỏ xíu',
    btptcSong: 'Bé khỏe bé ngoan',
    btptcExercises: [
      '- Động tác tay: Hai chân bước rộng bằng vai, hai tay đưa ra trước, lên cao (2 lần x 8 nhịp)',
      '- Động tác chân: Hai tay chống hông, đứng kiễng gót, đầu gối khuỵu nhún (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh bổ trợ sức bật đôi chân)',
      '- Động tác bụng: Hai tay lên cao, cúi gập người xuống (2 lần x 8 nhịp)',
      '- Động tác bật: Bật tại chỗ / Bật tách khép chân (3 - 4 lần x 8 nhịp - Động tác nhấn mạnh bổ trợ)'
    ],
    diagramEquipment: 'Vạch chuẩn / Vòng thể dục / Thảm bật an toàn',
    questions: [
      '- Con vừa quan sát cô thực hiện vận động gì? Khi chuẩn bị con đứng như thế nào?',
      '- Khi bật nhảy con dùng sức của bộ phận nào và khi chạm đất con cần làm gì để giữ thăng bằng an toàn?'
    ],
    roleplayGuidance: [
      'Tư thế chuẩn bị: Các con đứng thẳng người tự nhiên trước vạch xuất phát, hai tay chống hông (hoặc buông tự nhiên đưa nhẹ ra sau), mắt nhìn thẳng phía trước.',
      'Động tác thực hiện: Khi có hiệu lệnh, các con nhún đầu gối xuống lấy đà rồi dùng sức mạnh của đôi chân bật thẳng người lên cao (hoặc bật mạnh về phía trước).',
      'Tiếp đất an toàn: Khi chạm đất, các con nhớ tiếp đất bằng nửa bàn chân trước rồi hạ cả bàn chân, đầu gối hơi khuỵu nhẹ để giữ thăng bằng an toàn, người không bị ngã!'
    ],
    emphasisNote: 'Cô chú ý nhắc trẻ khi bật phải nhún chân lấy đà và khi chạm đất phải tiếp đất bằng nửa bàn chân trước để giảm chấn động và giữ thăng bằng tốt.',
    gameName: 'Cáo và thỏ',
    gameDescription: [
      '- Cách chơi: Một trẻ đóng vai Cáo ngồi ở góc lớp, các trẻ còn lại làm những chú thỏ nhảy đi kiếm ăn. Vừa nhảy chụm chân vừa đọc: "Trên bãi cỏ, các chú thỏ, tìm rau ăn...". Khi nghe tiếng "Cáo xuất hiện", các chú thỏ phải nhanh chân nhảy nhanh về chuồng của mình.',
      '- Luật chơi: Chú thỏ nào bị Cáo chạm vào sẽ phải nhảy lò cò đổi vai chơi.',
      '- Cho trẻ chơi 3 - 4 lần sôi nổi.'
    ],
    gameChildren: '- Trẻ làm những chú thỏ nhảy kiếm ăn và nhanh nhẹn chạy về chuồng khi Cáo đuổi, chơi sôi nổi 3 - 4 lần.',
    knowledge: `- Trẻ biết tên vận động: ${lessonName}, biết nhún gối lấy đà và tiếp đất bằng nửa bàn chân trước giữ thăng bằng.`,
    skill: `- Rèn kỹ năng bật nhảy khéo léo, phát triển cơ chân, sức bật và khả năng giữ thăng bằng cơ thể.`
  };
}

/**
 * SOẠN GIÁO ÁN PHÁT TRIỂN THỂ CHẤT – VẬN ĐỘNG TINH (2, 3, 4, 5 TUỔI)
 * Bám sát cấu trúc mẫu chuẩn của người dùng:
 * - Tiêu đề: GIÁO ÁN PHÁT TRIỂN THỂ CHẤT / Vận động tinh: <Tên bài>
 * - I. MỤC TIÊU: 1. Năng lực theo lĩnh vực, 2. Năng lực cốt lõi (5 NL), 3. Phẩm chất (4 PC)
 * - II. CHUẨN BỊ: 1. Đồ dùng của cô, 2. Đồ dùng của trẻ, 3. Môi trường tổ chức
 * - III. TIẾN TRÌNH THỰC HIỆN: 5 bước chuẩn Vận động tinh (2 cột Hoạt động của cô – Hoạt động của trẻ)
 * - Phân hóa độ khó chuẩn xác cho 2 tuổi (24–36 tháng), 3–4 tuổi, 4–5 tuổi, 5–6 tuổi.
 * - Tuyệt đối không gắn nhãn "Bậc 1/2/3/4" trước câu hỏi.
 */
export function synthesizeFineMotorTheChatLessonPlan(data: any): LessonPlan {
  const rawName = cleanText(data.lessonName || 'Xếp nhà cho thỏ');
  const displayName = rawName.replace(/^vận\s*động\s*tinh\s*:\s*/i, '').trim() || 'Xếp nhà cho thỏ';
  const lower = displayName.toLowerCase();
  const ageGroup = (data.ageGroup || '3-4-tuoi') as AgeGroup;

  const isAge2 = ageGroup === '24-36-thang' || ageGroup === '18-24-thang';
  const isAge3 = ageGroup === '3-4-tuoi';
  const isAge4 = ageGroup === '4-5-tuoi';
  const isAge5 = ageGroup === '5-6-tuoi';

  const duration =
    data.duration ||
    (isAge2 ? '12–15 phút' : isAge3 ? '20–25 phút' : isAge4 ? '25–30 phút' : '30–35 phút');

  const organizationForm = isAge2
    ? 'Cá nhân, nhóm nhỏ.'
    : 'Cả lớp, cá nhân, nhóm nhỏ.';

  const stepTimes = isAge2
    ? ['(2–3 phút)', '(3–4 phút)', '(2–3 phút)', '(4–5 phút)', '(2 phút)']
    : isAge3
    ? ['(3–4 phút)', '(4–5 phút)', '(4–5 phút)', '(7–8 phút)', '(2–3 phút)']
    : isAge4
    ? ['(3–4 phút)', '(5–6 phút)', '(5 phút)', '(9–10 phút)', '(3–4 phút)']
    : ['(4–5 phút)', '(6–7 phút)', '(5–6 phút)', '(10–12 phút)', '(4–5 phút)'];

  const isHouseTopic = /xếp\s+nhà|xây\s+nhà|xếp\s+chuồng/i.test(lower);
  const isStackTopic = !isHouseTopic && /xếp\s+tháp|xếp\s+chồng|xếp\s+cạnh|xếp\s+khối|xếp\s+hình|xếp\s+cầu|xếp\s+cổng|xếp\s+hàng\s+rào|xếp\s+đường|lắp\s+ghép|lồng\s+hộp/i.test(lower);
  const isThreadingTopic = /xâu\s+hạt|xâu\s+vòng|xâu\s+dây|luồn\s+dây|thắt\s+nút|buộc\s+dây|cài\s+cúc|kéo\s+khóa/i.test(lower);
  const isPinchTopic = /gắp\s+|nhặt\s+hạt|dùng\s+kẹp|kẹp\s+gỗ|xúc\s+hạt|vặn\s+nắp|mở\s+nắp|đóng\s+nắp|rót\s+nước|vắt\s+nước|bóc\s+vỏ|cắm\s+/i.test(lower);

  const hasRabbit = /thỏ/i.test(lower);
  const animalChar = hasRabbit ? 'bạn Thỏ bông' : /gà/i.test(lower) ? 'bạn Gà con' : /gấu/i.test(lower) ? 'bạn Gấu bông' : 'bạn Thỏ bông';
  const shortChar = hasRabbit ? 'thỏ' : /gà/i.test(lower) ? 'gà con' : /gấu/i.test(lower) ? 'gấu con' : 'bạn nhỏ';

  const blockCountDesc = isAge2
    ? '2–3 khối lớn'
    : isAge3
    ? '3–4 khối'
    : isAge4
    ? '4–6 khối'
    : '6–8 khối đa dạng (có thân, mái, cửa/sân)';

  const beadCountDesc = isAge2
    ? '3–4 hạt gỗ/nhựa lỗ to'
    : isAge3
    ? '5–6 hạt màu sắc'
    : isAge4
    ? '7–8 hạt theo quy tắc xen kẽ màu'
    : '8–10 hạt kích cỡ nhỏ hơn theo mẫu hoặc quy tắc sáng tạo';

  const pinchCountDesc = isAge2
    ? '3–5 hạt/bông kích thước to, mềm'
    : isAge3
    ? '5–7 hạt/đồ vật vừa tay'
    : isAge4
    ? '8–10 hạt bằng kẹp/dụng cụ gọn nhẹ'
    : '10–12 hạt/vật nhỏ phân loại chính xác theo màu hoặc kích thước';

  const autonomyDesc = isAge2
    ? 'với sự gợi ý và hỗ trợ trực tiếp, gần gũi của giáo viên'
    : isAge3
    ? 'tương đối cân đối, đứng vững, có sự gợi ý, hỗ trợ của giáo viên khi cần'
    : isAge4
    ? 'cân đối, chắc chắn, biết tự quan sát và điều chỉnh khi bị lệch'
    : 'cân đối, vững chắc, thẩm mỹ, chủ động điều chỉnh thao tác và phối hợp sáng tạo cùng bạn';

  let knowledgeItems: string[];
  let skillItems: string[];
  let teacherItems: string[];
  let childrenItems: string[];
  let environmentItems: string[];
  let situationOpening: string[];
  let situationQuestions: string[];
  let situationChildrenReply: string[];
  let handWarmupTeacher: string[];
  let handWarmupChildren: string[];
  let exploreMaterialsTeacher: string[];
  let exploreMaterialsChildren: string[];
  let openTrialTeacher: string[];
  let openTrialChildren: string[];
  let shareExperienceTeacher: string[];
  let shareExperienceChildren: string[];
  let formTechniqueTeacher: string[];
  let formTechniqueChildren: string[];
  let practice1Teacher: string[];
  let practice1Children: string[];
  let differentiationTeacher: string[];
  let differentiationChildren: string[];
  let practice2Teacher: string[];
  let practice2Children: string[];
  let gameTeacher: string[];
  let gameChildren: string[];
  let evalShareTeacher: string[];
  let evalShareChildren: string[];
  let expandTeacher: string[];
  let expandChildren: string[];

  if (isHouseTopic || (!isStackTopic && !isThreadingTopic && !isPinchTopic)) {
    const targetObj = isHouseTopic ? `ngôi nhà${hasRabbit ? ' cho thỏ' : ''}` : `sản phẩm "${displayName}"`;
    knowledgeItems = [
      `- Trẻ biết tên hoạt động "${displayName}", nhận biết tên gọi và đặc điểm bề mặt của các khối xếp hình (khối vuông, khối chữ nhật có mặt phẳng làm thân nhà; khối tam giác có đỉnh nhọn làm mái nhà).`,
      `- Trẻ biết trình tự xếp ${targetObj} từ dưới lên trên (đặt khối phẳng làm thân/nền trước, đặt mái cân đối ở trên sau) để ngôi nhà đứng vững, không bị đổ.`,
    ];
    skillItems = [
      `- Trẻ thực hiện được các thao tác cầm, xoay, đặt, xếp cạnh, xếp chồng các khối để tạo thành ${targetObj}.`,
      `- Trẻ phối hợp bàn tay, ngón tay và mắt; điều chỉnh lực khi cầm, đặt và di chuyển các khối xếp hình.`,
      `- Trẻ xếp được ${targetObj} từ ${blockCountDesc} ${autonomyDesc}.`,
    ];
    teacherItems = [
      `- Nhân vật ${animalChar} (hoặc mô hình nhân vật gần gũi) và bối cảnh khu vườn nhỏ để tạo tình huống học tập.`,
      `- Bộ khối gỗ/xốp/nhựa an toàn, nhẵn mịn, nhiều màu sắc và hình dạng (khối vuông, khối chữ nhật, khối tam giác) kích thước phù hợp độ tuổi.`,
      `- Khay/rổ đựng khối, thảm trải sạch bằng phẳng, nhạc nền êm dịu cho phần khởi động và thư giãn bàn tay.`,
    ];
    childrenItems = [
      `- Mỗi trẻ 1 rổ gồm ${isAge2 ? '3–4 khối lớn nhẹ' : isAge3 ? '5–6 khối' : isAge4 ? '7–8 khối' : '8–10 khối đa dạng'} (khối vuông, khối chữ nhật, khối tam giác) sạch sẽ, không góc sắc nhọn.`,
      `- Trang phục gọn gàng, thoải mái, sẵn sàng vận động đôi tay.`,
    ];
    environmentItems = [
      `- Lớp học thoáng mát, đủ ánh sáng; bố trí thảm ngồi rộng theo hình chữ U hoặc nhóm nhỏ để trẻ dễ quan sát cô và đủ không gian thao tác không va chạm nhau.`,
      `- Khu vực "Ngôi làng nhỏ / Khu vườn xanh" trải thảm phẳng để tổ chức trò chơi vận dụng và trưng bày sản phẩm.`,
    ];
    situationOpening = [
      `- Cô giới thiệu ${animalChar} ghé thăm lớp cùng câu chuyện ngắn gần gũi: ${animalChar} đi chơi gặp trời sắp mưa nên rất cần một ngôi nhà vững chắc để trú mưa, nghỉ ngơi.`,
      `- Cô trò chuyện gợi mở dẫn vào nhiệm vụ "${displayName}":`,
    ];
    situationQuestions = isAge2
      ? [
          `  - Bạn ${shortChar} đang cần gì đây các con?`,
          `  - Mình dùng đôi tay làm gì để giúp bạn ${shortChar} có nhà ở nhỉ?`,
          `  - Đôi tay xinh của con đâu, giơ lên cho cô xem nào?`,
        ]
      : [
          `  - Bạn ${shortChar} đang gặp chuyện gì và cần lớp mình giúp điều gì?`,
          `  - Để giúp bạn ${shortChar} có một ngôi nhà thật vững chắc, chúng mình có thể dùng những đồ dùng gì?`,
          `  - Khi xếp nhà, các con cần phối hợp những bộ phận nào của cơ thể để khối không bị đổ?`,
        ];
    situationChildrenReply = isAge2
      ? [
          `- Trẻ vui vẻ nhìn ${animalChar}, nói câu ngắn theo gợi ý của cô ("Nhà ạ", "Xếp nhà").`,
          `- Trẻ thích thú giơ hai bàn tay lên hưởng ứng cùng cô.`,
        ]
      : [
          `- Trẻ chú ý lắng nghe tình huống, quan sát ${animalChar} và hào hứng trả lời câu hỏi của cô.`,
          `- Trẻ nêu ý tưởng dùng các khối xếp hình và đôi bàn tay khéo léo, đôi mắt tinh anh để xếp nhà giúp bạn ${shortChar}.`,
        ];
    handWarmupTeacher = [
      `**Khởi động bàn tay, ngón tay:**`,
      `- Cô tổ chức cho trẻ vận động làm nóng cơ nhỏ bàn tay, ngón tay theo nhịp điệu vui tươi: xòe – nắm bàn tay, xoay cổ tay nhẹ nhàng, vẫy từng ngón tay ("mưa rơi tí tách"), chạm đầu các ngón tay vào nhau và vỗ nhẹ bàn tay.`,
    ];
    handWarmupChildren = [
      `- Trẻ hào hứng thực hiện các động tác xòe – nắm, xoay cổ tay, vẫy và chạm đầu ngón tay nhịp nhàng cùng cô để sẵn sàng thao tác.`,
    ];
    exploreMaterialsTeacher = [
      `**Khám phá đồ dùng:**`,
      `- Cô phát cho mỗi trẻ 1 rổ khối và cho trẻ tự do cầm, sờ, xoay ngắm các khối trong rổ (tuyệt đối chưa đưa mô hình nhà mẫu hoàn chỉnh trước).`,
      `- Cô đặt câu hỏi ngắn gợi mở trẻ quan sát trực quan:`,
      `  - Trong rổ của con có những khối nào? Mặt khối phẳng hay nhấp nhô?`,
      `  - Con thử cầm khối lên thấy nhẹ hay nặng? Khối nào đặt đứng vững trên thảm, khối nào có đỉnh nhọn giống mái nhà?`,
    ];
    exploreMaterialsChildren = [
      `- Trẻ tò mò cầm từng khối lên sờ, xoay nhẹ, đặt thử xuống thảm và gọi tên hình dạng, màu sắc khối theo khả năng.`,
      `- Trẻ trả lời câu hỏi của cô, nhận ra khối vuông/chữ nhật có mặt phẳng dễ đứng vững, khối tam giác có đỉnh nhọn phù hợp làm mái.`,
    ];
    openTrialTeacher = [
      `**Trải nghiệm ${displayName.toLowerCase()}:**`,
      `- Cô giao nhiệm vụ mở: "Bây giờ các con hãy tự suy nghĩ và dùng đôi tay khéo léo thử xếp một ngôi nhà thật chắc cho bạn ${shortChar} nhé!"`,
      `- Cô quan sát trẻ tự do thử nghiệm xếp cạnh, xếp chồng; lắng nghe và ghi nhận các cách làm khác nhau (ngôi nhà đứng vững, ngôi nhà bị nghiêng hoặc đổ) mà chưa vội sửa ngay.`,
    ];
    openTrialChildren = [
      `- Trẻ chủ động chọn các khối trong rổ, thử đặt cạnh nhau, xếp chồng lên nhau để tạo thành ngôi nhà theo ý tưởng riêng của mình.`,
      `- Một số trẻ xếp được ngôi nhà đứng vững; một số trẻ đặt lệch khiến khối trượt đổ và tự quan sát tìm cách xếp lại.`,
    ];
    shareExperienceTeacher = [
      `**Chia sẻ kinh nghiệm:**`,
      `- Cô mời 2–3 trẻ chia sẻ cách vừa xếp (kể cả cách xếp vững và cách bị đổ):`,
      `  - Con đã chọn khối nào đặt ở dưới cùng làm thân nhà, khối nào đặt ở trên làm mái?`,
      `  - Khi đặt khối lên trên, vì sao có lúc ngôi nhà bị nghiêng hoặc đổ?`,
      `  - Muốn ngôi nhà đứng thật vững, đôi tay của con cần cầm và đặt khối như thế nào?`,
    ];
    shareExperienceChildren = [
      `- Trẻ tự tin giơ tay kể lại cách mình vừa chọn khối và xếp nhà (trẻ nhỏ nói câu ngắn, trẻ lớn diễn đạt rõ trình tự).`,
      `- Trẻ lắng nghe bạn chia sẻ và nhận ra đặt khối lệch hoặc thả tay mạnh sẽ làm nhà bị đổ.`,
    ];
    formTechniqueTeacher = [
      `**Hình thành cách thực hiện vận động tinh:**`,
      `- Từ chia sẻ của trẻ, cô chốt lại và làm mẫu chậm, rõ ràng từng thao tác phối hợp tay – mắt:`,
      `  + Tư thế chuẩn bị: Ngồi ngay ngắn trên thảm, lưng thẳng thoải mái, hai tay đặt gần rổ khối, mắt nhìn thẳng vào vị trí đặt khối.`,
      `  + Cách thực hiện: Cầm chắc từng khối bằng các đầu ngón tay và lòng bàn tay; chọn khối mặt phẳng (khối vuông/chữ nhật) đặt sát, cân đối trên mặt thảm làm thân nhà; dùng hai tay nhẹ nhàng xoay chỉnh cho ngay ngắn; đặt khối tiếp theo/khối tam giác ngay giữa phía trên bằng lực nhẹ rồi từ từ buông tay để ngôi nhà đứng vững.`,
      `- Cô nhắc trẻ thao tác chậm rãi, mắt nhìn kỹ vị trí đặt khối và không đẩy mạnh làm đổ nhà của mình hay của bạn.`,
    ];
    formTechniqueChildren = [
      `- Trẻ chú ý quan sát tư thế ngồi và cách cầm – xoay – đặt khối nhẹ nhàng của cô.`,
      `- Trẻ ghi nhớ trình tự xếp từ dưới lên trên, đặt khối cân đối và thả tay từ từ để ngôi nhà đứng vững.`,
    ];
    practice1Teacher = [
      `**Thực hành lần 1: Đôi tay khéo léo**`,
      `- Cô cho toàn lớp thực hiện xếp ngôi nhà từ ${blockCountDesc} theo cách vừa hình thành.`,
      `- Cô bao quát, nhắc nhở trẻ ngồi đúng tư thế, phối hợp nhịp nhàng giữa mắt và các ngón tay khi đặt từng khối.`,
    ];
    practice1Children = [
      `- Trẻ tập trung lựa chọn khối, cầm chắc và xếp từng phần ngôi nhà cẩn thận, điều chỉnh lực tay nhẹ nhàng để khối không bị lệch.`,
    ];
    differentiationTeacher = [
      `**Phân hóa và hỗ trợ cá nhân:**`,
      `- Mức trẻ thực hiện tốt: Khuyến khích trẻ xếp thêm chi tiết (cửa ra vào, hàng rào, đường đi, ngôi nhà 2 tầng hoặc xếp thêm cây xanh cạnh nhà) bảo đảm cân đối, vững chắc.`,
      `- Mức trẻ đạt yêu cầu cơ bản: Động viên trẻ tự kiểm tra lại độ thẳng của các khối, tự xoay chỉnh lại phần mái cho ngay ngắn.`,
      `- Mức trẻ còn lúng túng/cần hỗ trợ: Cô ngồi cạnh, giảm xuống ${isAge2 ? '2 khối to' : '2–3 khối mặt phẳng lớn'}, gợi ý từng bước ngắn ("Con đặt khối vuông trước nhé – bây giờ đặt mái lên giữa nào") hoặc cầm nhẹ cổ tay hỗ trợ để trẻ thành công và tự tin.`,
    ];
    differentiationChildren = [
      `- Từng trẻ thực hành theo đúng mức độ phù hợp với khả năng của mình: trẻ khéo tay sáng tạo thêm chi tiết, trẻ còn lúng túng tự tin hoàn thành ngôi nhà dưới sự khích lệ của cô.`,
    ];
    practice2Teacher = [
      `**Thực hành lần 2: Thử thách đôi tay**`,
      `- Cô tăng nhẹ thử thách phù hợp độ tuổi ${isAge2 ? '(xếp thêm 1 khối mái hoặc đặt bạn thỏ nhỏ vào cạnh nhà không làm đổ khối)' : isAge3 ? '(xếp thêm cổng hoặc lối đi phía trước nhà bằng 1–2 khối nữa mà không làm đổ ngôi nhà)' : isAge4 ? '(xếp ngôi nhà có 2 tầng hoặc có sân vườn, hàng rào từ 5–6 khối vững chắc)' : '(xếp ngôi nhà vững chắc gồm nhiều khối có bố cục hài hòa, thử chạm nhẹ kiểm tra độ vững)'}.`,
      `- Cô khích lệ trẻ kiên trì thử lại nếu khối bị trượt đổ, không nản chí.`,
    ];
    practice2Children = [
      `- Trẻ hào hứng chinh phục thử thách đôi tay, thao tác khéo léo, kiểm soát lực tay tốt hơn và kiên trì điều chỉnh khi khối bị lệch.`,
    ];
    gameTeacher = [
      `**Trò chơi vận dụng: "Chung tay xây xóm nhà xinh cho ${shortChar}"**`,
      `- Tạo tình huống: Bạn ${shortChar} rủ thêm các bạn nhỏ đến chơi nên cần một khu xóm có nhiều ngôi nhà nối liền nhau thật đẹp.`,
      `- Cách chơi: Chia trẻ thành các cặp đôi hoặc nhóm nhỏ (2–3 trẻ/nhóm) tại khu vực thảm chung. Mỗi nhóm cùng bàn bạc và phối hợp đôi tay khéo léo xếp chung một cụm nhà chắc chắn trong thời gian 1 bản nhạc vui.`,
      `- Luật chơi: Các bạn luân phiên đặt từng khối nhẹ nhàng, không tranh giành hay xô làm đổ khối của bạn; chơi vui vẻ, hợp tác, không đặt nặng thắng thua.`,
    ];
    gameChildren = [
      `- Trẻ hào hứng về nhóm đôi/nhóm nhỏ, biết nhường nhau lấy khối, chờ bạn đặt xong rồi nhẹ nhàng đặt khối tiếp theo để cùng hoàn thành xóm nhà xinh.`,
      `- Trẻ vui vẻ đặt mô hình nhân vật vào cạnh ngôi nhà vừa xếp và ngắm nhìn thành quả chung.`,
    ];
    evalShareTeacher = [
      `**Chia sẻ kết quả:**`,
      `- Cô mời 2–3 trẻ giới thiệu ngôi nhà của mình/nhóm mình: Con đã xếp ngôi nhà như thế nào? Con thích chi tiết nào nhất? Có lúc nào khối bị đổ và con đã sửa lại ra sao?`,
      `**Đánh giá:**`,
      `- Cô nhận xét cụ thể, tích cực về quá trình thao tác của trẻ (khen đôi tay khéo léo biết đặt nhẹ nhàng, khen sự kiên trì xếp lại khi bị đổ, khen tinh thần hợp tác và chia sẻ khối với bạn); không so sánh hay chê bai trẻ.`,
    ];
    evalShareChildren = [
      `- Trẻ tự tin chỉ vào ngôi nhà của mình, chia sẻ ngắn gọn về cách làm và lắng nghe bạn nói.`,
      `- Trẻ vui vẻ, tự hào đón nhận lời khen cụ thể của cô và vỗ tay chúc mừng nhau.`,
    ];
    expandTeacher = [
      `**Mở rộng:**`,
      `- Cô gợi ý trẻ tiếp tục rèn đôi tay khéo léo ở góc xây dựng với các vật liệu mở (khối gỗ, lõi giấy, hộp sữa sạch) hoặc về nhà xếp đồ chơi gọn gàng, giúp bố mẹ sắp xếp đồ dùng ngăn nắp.`,
      `**Thư giãn và kết thúc:**`,
      `- Cô bật nhạc êm dịu, cùng trẻ thả lỏng bàn tay – ngón tay (vẩy nhẹ cổ tay, xoa ấm lòng bàn tay, hít thở nhẹ nhàng).`,
      `- Cô hướng dẫn trẻ cùng thu dọn từng khối xếp hình vào rổ đúng nơi quy định và rửa tay sạch sẽ.`,
    ];
    expandChildren = [
      `- Trẻ hào hứng hưởng ứng gợi ý chơi tiếp ở góc xây dựng và rèn đôi tay khéo léo hằng ngày.`,
      `- Trẻ thả lỏng bàn tay, ngón tay theo nhạc êm dịu, tự giác cất gọn khối vào rổ và đi rửa tay.`,
    ];
  } else if (isStackTopic) {
    knowledgeItems = [
      `- Trẻ biết tên hoạt động "${displayName}", nhận biết hình dạng, kích thước to – nhỏ và mặt phẳng của các khối đồ chơi.`,
      `- Trẻ hiểu cách đặt khối to, mặt phẳng rộng ở dưới làm chân đế và căn giữa khi xếp chồng/xếp cạnh để công trình đứng vững.`,
    ];
    skillItems = [
      `- Trẻ thực hiện được các thao tác cầm, xoay, đặt, xếp cạnh, xếp chồng/lắp ghép các khối phù hợp để thực hiện "${displayName}".`,
      `- Trẻ phối hợp nhịp nhàng bàn tay, ngón tay và mắt; điều chỉnh lực cầm, đặt và căn chỉnh khối cân đối.`,
      `- Trẻ hoàn thành mô hình "${displayName}" từ ${blockCountDesc} ${autonomyDesc}.`,
    ];
    teacherItems = [
      `- Mô hình nhân vật/bối cảnh trực quan (ví dụ: bạn Gấu bông/xe đồ chơi) để tạo tình huống gắn với "${displayName}".`,
      `- Bộ khối gỗ/xốp/nhựa nhẵn mịn, nhiều kích thước và màu sắc phù hợp lứa tuổi.`,
      `- Rổ đựng khối, thảm trải sạch bằng phẳng, loa nhạc nền vui tươi và êm dịu.`,
    ];
    childrenItems = [
      `- Mỗi trẻ 1 rổ gồm ${isAge2 ? '3–4 khối lớn' : isAge3 ? '5–6 khối' : isAge4 ? '7–8 khối' : '8–10 khối/chi tiết'} an toàn, sạch sẽ.`,
      `- Trang phục gọn gàng, tâm thế thoải mái sẵn sàng vận động đôi tay.`,
    ];
    environmentItems = [
      `- Không gian lớp học rộng, sạch, đủ ánh sáng; trải thảm phẳng để trẻ ngồi theo hình chữ U hoặc nhóm nhỏ dễ thao tác.`,
      `- Bố trí khu vực trưng bày sản phẩm bằng phẳng để tổ chức trò chơi vận dụng theo nhóm.`,
    ];
    situationOpening = [
      `- Cô mang đến bối cảnh đồ chơi quen thuộc đang cần công trình "${displayName}" thật chắc chắn để các bạn nhỏ vui chơi an toàn.`,
      `- Cô trò chuyện ngắn gọn, dẫn dắt trực tiếp vào bài "${displayName}":`,
    ];
    situationQuestions = isAge2
      ? [
          `  - Hôm nay cô mang đến những khối gì đây các con?`,
          `  - Mình dùng đôi tay để ${displayName.toLowerCase()} nhé?`,
        ]
      : [
          `  - Theo các con, để thực hiện "${displayName}" thật vững chắc, mình cần chọn những khối nào?`,
          `  - Nếu đặt khối bị lệch hoặc thả tay mạnh thì điều gì sẽ xảy ra?`,
          `  - Đôi tay và đôi mắt của chúng mình cần phối hợp với nhau như thế nào?`,
        ];
    situationChildrenReply = [
      `- Trẻ quan sát hứng thú, trả lời ngắn gọn các câu hỏi của cô và sẵn sàng nhận nhiệm vụ "${displayName}".`,
    ];
    handWarmupTeacher = [
      `**Khởi động bàn tay, ngón tay:**`,
      `- Cô cùng trẻ tập bài khởi động cơ nhỏ bàn tay: nắm – xòe bàn tay, xoay cổ tay, đan các ngón tay kéo nhẹ và vẫy ngón tay theo nhịp nhạc vui.`,
    ];
    handWarmupChildren = [
      `- Trẻ vui vẻ nắm – xòe bàn tay, xoay cổ tay và vẫy các ngón tay đều đặn cùng cô.`,
    ];
    exploreMaterialsTeacher = [
      `**Khám phá đồ dùng:**`,
      `- Cô phát rổ khối để trẻ tự tay cầm, xoay, so sánh khối to – nhỏ, nặng – nhẹ và kiểm tra mặt phẳng (chưa đưa sản phẩm mẫu hoàn chỉnh trước).`,
      `- Cô hỏi gợi mở:`,
      `  - Con thấy khối nào to, nặng và đứng vững nhất?`,
      `  - Con thử đặt hai khối lên nhau xem mặt nào giúp khối đứng thẳng không bị lăn?`,
    ];
    exploreMaterialsChildren = [
      `- Trẻ cầm nắm, xoay lật các khối, cảm nhận độ phẳng – độ nặng và trả lời theo trải nghiệm thật của mình.`,
    ];
    openTrialTeacher = [
      `**Trải nghiệm ${displayName.toLowerCase()}:**`,
      `- Cô mời trẻ tự do thử thực hiện "${displayName}" theo ý nghĩ riêng của mình.`,
      `- Cô quan sát trẻ thao tác, ghi nhận các cách đặt khối khác nhau và những khó khăn trẻ gặp phải (khối nghiêng, đổ, lệch tâm).`,
    ];
    openTrialChildren = [
      `- Trẻ hào hứng tự thử xếp cạnh, xếp chồng các khối để tạo thành "${displayName}", tự quan sát khi khối vững hoặc bị đổ.`,
    ];
    shareExperienceTeacher = [
      `**Chia sẻ kinh nghiệm:**`,
      `- Cô mời 2–3 trẻ chia sẻ kết quả thử nghiệm:`,
      `  - Con đã đặt khối nào trước, khối nào sau?`,
      `  - Vì sao có khối bị trượt đổ và con nghĩ cần đặt lại thế nào cho vững?`,
    ];
    shareExperienceChildren = [
      `- Trẻ tự tin chia sẻ kinh nghiệm của mình và lắng nghe cách làm hay của bạn.`,
    ];
    formTechniqueTeacher = [
      `**Hình thành cách thực hiện vận động tinh:**`,
      `- Cô tổng hợp chia sẻ của trẻ và làm mẫu chậm, chuẩn xác kỹ năng vận động tinh cho "${displayName}":`,
      `  + Tư thế chuẩn bị: Ngồi vững, lưng thẳng thoải mái trên thảm, mắt tập trung vào bề mặt đặt khối.`,
      `  + Cách thực hiện: Cầm chắc khối bằng các ngón tay; đặt khối to/mặt phẳng rộng làm chân đế ngay ngắn trước; căn giữa tâm rồi đặt nhẹ khối tiếp theo chồng lên/cạnh sát; buông tay từ từ và kiểm tra độ cân đối.`,
    ];
    formTechniqueChildren = [
      `- Trẻ quan sát kỹ thao tác cầm, căn chỉnh và thả tay nhẹ nhàng của cô, nắm được cách xếp vững chắc.`,
    ];
    practice1Teacher = [
      `**Thực hành lần 1: Đôi tay khéo léo**`,
      `- Cô tổ chức cho cả lớp thực hiện "${displayName}" với ${blockCountDesc} trên thảm cá nhân.`,
      `- Cô đi từng vị trí quan sát, khích lệ trẻ giữ nhịp tay chậm rãi và phối hợp mắt nhìn thẳng vị trí đặt khối.`,
    ];
    practice1Children = [
      `- Trẻ tập trung thực hiện "${displayName}" cẩn thận, chủ động chỉnh lại khối cho ngay ngắn.`,
    ];
    differentiationTeacher = [
      `**Phân hóa và hỗ trợ cá nhân:**`,
      `- Mức trẻ thực hiện tốt: Gợi ý trẻ tăng thêm 1–2 khối hoặc xếp xen kẽ màu sắc cân đối mà vẫn đứng vững.`,
      `- Mức trẻ đạt mức cơ bản: Nhắc trẻ căn chỉnh tâm khối khi đặt chồng và buông tay thật nhẹ.`,
      `- Mức trẻ cần hỗ trợ: Cô hỗ trợ thu gọn số khối còn ${isAge2 ? '2 khối lớn' : '2–3 khối mặt rộng'}, hướng dẫn từng bước ngắn và cầm nhẹ tay trẻ ở lần đầu để tạo cảm giác thành công.`,
    ];
    differentiationChildren = [
      `- Trẻ thực hành thoải mái theo sức của mình; trẻ gặp khó khăn nhận được hỗ trợ kịp thời và tự tin hoàn thành.`,
    ];
    practice2Teacher = [
      `**Thực hành lần 2: Thử thách đôi tay**`,
      `- Cô nâng nhẹ thử thách phù hợp độ tuổi (${isAge2 ? 'thêm 1 khối nhỏ lên trên cùng' : isAge3 ? 'xếp cao thêm 1 tầng hoặc nối dài thêm chi tiết không làm đổ' : 'kết hợp cả xếp cạnh và xếp chồng tạo công trình vững chắc, cân đối'}).`,
    ];
    practice2Children = [
      `- Trẻ hào hứng thực hiện thử thách mới, điều chỉnh lực ngón tay khéo léo hơn và kiên trì sửa lại nếu bị nghiêng.`,
    ];
    gameTeacher = [
      `**Trò chơi vận dụng: "Đội kiến trúc sư nhí"**`,
      `- Tạo tình huống: Các nhóm cùng chung tay tạo nên một khu mô hình "${displayName}" thật đẹp để trưng bày trong lớp.`,
      `- Cách chơi: Chia lớp thành nhóm 2–3 trẻ; từng bạn lần lượt đặt 1 khối nối tiếp nhau để hoàn thành mô hình chung của nhóm trong 1 bản nhạc.`,
      `- Luật chơi: Mỗi lượt chỉ đặt 1 khối bằng thao tác nhẹ nhàng; cùng giữ vững mô hình chung, không xô đẩy và không đặt nặng thắng thua.`,
    ];
    gameChildren = [
      `- Trẻ vui vẻ phối hợp trong nhóm nhỏ, chờ đến lượt, đặt khối nhẹ nhàng và cùng nhau hoàn thành sản phẩm chung.`,
    ];
    evalShareTeacher = [
      `**Chia sẻ kết quả:**`,
      `- Cô mời đại diện trẻ chia sẻ về sản phẩm "${displayName}" mình vừa hoàn thiện và điều trẻ thấy thú vị nhất khi điều khiển đôi tay.`,
      `**Đánh giá:**`,
      `- Cô nhận xét cụ thể, động viên sự tập trung, đôi tay khéo léo, tính kiên trì và cách hợp tác lịch sự của từng nhóm trẻ.`,
    ];
    evalShareChildren = [
      `- Trẻ tự tin giới thiệu sản phẩm của mình, lắng nghe bạn và vỗ tay vui vẻ.`,
    ];
    expandTeacher = [
      `**Mở rộng:**`,
      `- Cô gợi ý trẻ tiếp tục luyện tập ở góc xây dựng hoặc cùng bố mẹ sắp xếp hộp, sách vở gọn gàng tại nhà.`,
      `**Thư giãn và kết thúc:**`,
      `- Cô mở nhạc êm dịu, cho trẻ thả lỏng cổ tay, xoa nhẹ các ngón tay, sau đó tự giác thu dọn khối vào rổ và rửa tay sạch.`,
    ];
    expandChildren = [
      `- Trẻ thư giãn đôi tay theo điệu nhạc nhẹ nhàng, cất gọn khối vào đúng rổ và đi rửa tay.`,
    ];
  } else if (isThreadingTopic) {
    knowledgeItems = [
      `- Trẻ biết tên hoạt động "${displayName}", nhận biết các đồ dùng thực hành (dây xâu đầu cứng, nút chặn, hạt/lỗ luồn) và quy tắc an toàn không đưa hạt vào miệng.`,
      `- Trẻ hiểu cách cầm sát đầu dây cứng và để hở lỗ hạt để luồn/xâu dây qua dễ dàng, không bị tuột hạt.`,
    ];
    skillItems = [
      `- Trẻ thực hiện được thao tác cầm dây bằng đầu ngón cái – ngón trỏ (gọng kìm), luồn/xâu/cài chính xác qua lỗ theo yêu cầu bài "${displayName}".`,
      `- Trẻ phối hợp nhịp nhàng giữa hai bàn tay (một tay giữ vật, một tay luồn dây) và mắt quan sát điểm đích.`,
      `- Trẻ hoàn thành sản phẩm "${displayName}" gồm ${beadCountDesc} ${autonomyDesc}.`,
    ];
    teacherItems = [
      `- Hộp quà/nhân vật thân quen để tạo tình huống tặng quà gắn với "${displayName}".`,
      `- Dây xâu đầu cứng an toàn (dài vừa tầm tay trẻ), hạt gỗ/nhựa lớn không nuốt được hoặc bảng luồn dây/cài cúc sạch sẽ, bền đẹp.`,
      `- Khay/rổ đựng dụng cụ, nhạc nền khởi động và thư giãn bàn tay.`,
    ];
    childrenItems = [
      `- Mỗi trẻ 1 rổ gồm 1 dây xâu đầu cứng (có nút chặn ở cuối) và ${beadCountDesc} (hoặc bảng thực hành phù hợp bài "${displayName}").`,
      `- Trang phục gọn gàng, tâm thế vui vẻ sẵn sàng thực hành.`,
    ];
    environmentItems = [
      `- Phòng học sạch sẽ, ánh sáng đầy đủ; trẻ ngồi trên thảm hoặc bàn thấp đúng tầm để tì nhẹ khuỷu tay khi thao tác tinh.`,
      `- Sắp xếp khoảng cách ngồi hợp lý giữa các trẻ để dây và hạt không vướng vào nhau.`,
    ];
    situationOpening = [
      `- Cô mở hộp quà bí mật giới thiệu tình huống cần làm món quà nhỏ thật xinh bằng chính đôi tay của mình gắn với "${displayName}".`,
      `- Cô trò chuyện gợi mở dẫn vào bài học:`,
    ];
    situationQuestions = isAge2
      ? [
          `  - Trong rổ có hạt và dây gì đây các con?`,
          `  - Mình cầm dây xâu qua lỗ hạt bằng tay nào nhỉ?`,
        ]
      : [
          `  - Để thực hiện "${displayName}" thật khéo, hai tay của chúng mình cần làm những việc gì?`,
          `  - Con thấy đầu dây cần đưa vào đâu để hạt không bị rơi ra ngoài?`,
          `  - Khi luồn dây qua lỗ nhỏ, đôi mắt của con cần nhìn vào vị trí nào?`,
        ];
    situationChildrenReply = [
      `- Trẻ quan sát hộp quà thích thú, trả lời câu hỏi ngắn gọn của cô và hào hứng muốn thử sức.`,
    ];
    handWarmupTeacher = [
      `**Khởi động bàn tay, ngón tay:**`,
      `- Cô cùng trẻ tập các động tác làm linh hoạt đầu ngón tay: bấm ngón cái chạm lần lượt từng ngón (ngón trỏ, giữa, áp út, út), xoay cổ tay, xòe – nắm bàn tay nhịp nhàng.`,
    ];
    handWarmupChildren = [
      `- Trẻ thực hiện động tác chạm đầu ngón tay, xoay cổ tay và xòe nắm tay vui vẻ cùng cô.`,
    ];
    exploreMaterialsTeacher = [
      `**Khám phá đồ dùng:**`,
      `- Cô cho trẻ cầm dây và hạt/bảng lên quan sát, sờ đầu dây cứng, tìm lỗ xuyên qua hạt (chưa đưa sản phẩm mẫu hoàn chỉnh trước).`,
      `- Cô đặt câu hỏi ngắn:`,
      `  - Đầu dây có gì đặc biệt giúp con dễ cầm?`,
      `  - Con tìm thấy lỗ trên hạt ở đâu? Lỗ đó to hay nhỏ?`,
    ];
    exploreMaterialsChildren = [
      `- Trẻ sờ đầu dây, nhìn xuyên qua lỗ hạt, nhận biết đầu dây cứng và nút chặn ở cuối dây.`,
    ];
    openTrialTeacher = [
      `**Trải nghiệm ${displayName.toLowerCase()}:**`,
      `- Cô mời trẻ tự thử xâu/luồn 1–2 hạt đầu tiên theo cách trẻ nghĩ ra.`,
      `- Cô quan sát tư thế cầm dây, cách giữ hạt và ghi nhận những chỗ trẻ hay bị vướng (cầm dây quá xa đầu dây, cầm che mất lỗ hạt).`,
    ];
    openTrialChildren = [
      `- Trẻ tự thử cầm dây luồn qua lỗ hạt; có trẻ xâu được ngay, có trẻ bị cong dây hoặc trượt lỗ và tìm cách thử lại.`,
    ];
    shareExperienceTeacher = [
      `**Chia sẻ kinh nghiệm:**`,
      `- Cô mời 2–3 trẻ kể lại trải nghiệm vừa thử:`,
      `  - Con cầm gần đầu dây hay xa đầu dây thì dễ đưa qua lỗ hơn?`,
      `  - Tay kia của con giữ hạt thế nào để nhìn rõ lỗ hạt?`,
    ];
    shareExperienceChildren = [
      `- Trẻ chia sẻ cách cầm dây, giữ hạt và nhận ra cầm sát đầu dây cứng, không che lỗ hạt thì xâu rất dễ.`,
    ];
    formTechniqueTeacher = [
      `**Hình thành cách thực hiện vận động tinh:**`,
      `- Cô chốt lại và làm mẫu chậm rãi, rõ ràng từng động tác:`,
      `  + Tư thế chuẩn bị: Ngồi thẳng lưng thoải mái, hai tay đưa ngang tầm mắt vừa phải, mắt tập trung nhìn lỗ hạt.`,
      `  + Cách thực hiện: Một tay cầm hạt bằng ngón cái và ngón trỏ sao cho để hở rõ lỗ xuyên; tay thuận cầm sát đầu cứng của dây bằng kiểu gọng kìm (ngón cái – ngón trỏ); nhẹ nhàng luồn đầu dây qua lỗ hạt, chuyển tay kéo nhẹ đầu dây qua rồi trượt hạt sát xuống cuối dây.`,
    ];
    formTechniqueChildren = [
      `- Trẻ chăm chú quan sát cách cô phối hợp hai tay và ghi nhớ mẹo cầm sát đầu dây, để hở lỗ hạt.`,
    ];
    practice1Teacher = [
      `**Thực hành lần 1: Đôi tay khéo léo**`,
      `- Cô cho cả lớp thực hiện "${displayName}" với ${beadCountDesc}.`,
      `- Cô bao quát, nhắc trẻ không đưa hạt vào miệng, giữ nhịp thao tác bình tĩnh và phối hợp tay – mắt đều đặn.`,
    ];
    practice1Children = [
      `- Trẻ tập trung cầm dây và xâu/luồn từng hạt cẩn thận, khéo léo kéo dây qua lỗ và trượt hạt gọn gàng.`,
    ];
    differentiationTeacher = [
      `**Phân hóa và hỗ trợ cá nhân:**`,
      `- Mức trẻ thực hiện tốt: Gợi ý trẻ xâu xen kẽ 2–3 màu hoặc kết hợp hạt kích thước khác nhau tạo nhịp điệu đẹp mắt.`,
      `- Mức trẻ đạt yêu cầu cơ bản: Động viên trẻ giữ đều tốc độ và tự kiểm tra các hạt đã trượt sát nhau chưa.`,
      `- Mức trẻ còn lúng túng/cần hỗ trợ: Cô đổi hạt lỗ to hơn, giảm số lượng hạt cần hoàn thành và hỗ trợ giữ nhẹ hạt/chỉnh ngón tay cầm sát đầu dây giúp trẻ hoàn thành tự tin.`,
    ];
    differentiationChildren = [
      `- Mỗi trẻ được thực hành đúng nhịp độ của mình, ai cũng hoàn thành được sản phẩm xinh xắn.`,
    ];
    practice2Teacher = [
      `**Thực hành lần 2: Thử thách đôi tay**`,
      `- Cô đưa thử thách nhẹ phù hợp độ tuổi (${isAge2 ? 'xâu thêm 2 hạt màu trẻ thích' : isAge3 ? 'xâu xen kẽ 2 màu theo gợi ý' : 'xâu theo quy luật màu hoặc chọn hạt kích thước nhỏ hơn một bậc đòi hỏi độ chính xác cao hơn'}).`,
    ];
    practice2Children = [
      `- Trẻ thích thú thực hiện thử thách mới, điều chỉnh ngón tay khéo léo và kiên trì hoàn thiện sản phẩm.`,
    ];
    gameTeacher = [
      `**Trò chơi vận dụng: "Chuyền quà đôi tay khéo"**`,
      `- Tạo tình huống: Các cặp bạn nhỏ cùng góp sức hoàn thiện chuỗi quà tặng bạn trong góc chơi.`,
      `- Cách chơi: Hai trẻ ngồi cạnh nhau thành 1 cặp; bạn thứ nhất chọn hạt và giữ ngay ngắn, bạn thứ hai luồn dây qua rồi đổi vai cho nhau cho đến khi hết bản nhạc.`,
      `- Luật chơi: Phối hợp nhẹ nhàng, chờ nhau, không giật mạnh dây; chơi vui vẻ, gắn kết, không đặt nặng thắng thua.`,
    ];
    gameChildren = [
      `- Trẻ hào hứng phối hợp theo cặp, biết đổi vai nhịp nhàng và vui mừng khi hoàn thành chuỗi sản phẩm chung.`,
    ];
    evalShareTeacher = [
      `**Chia sẻ kết quả:**`,
      `- Cô mời 2–3 trẻ giơ cao sản phẩm, chia sẻ về màu sắc và bí quyết giúp đôi tay xâu/luồn nhanh mà không bị trượt.`,
      `**Đánh giá:**`,
      `- Cô khen ngợi cụ thể sự khéo léo của ngón tay, sự tập trung mắt – tay, tính kiên trì và tinh thần hợp tác của trẻ.`,
    ];
    evalShareChildren = [
      `- Trẻ tự tin khoe sản phẩm của mình, chia sẻ ngắn gọn và vỗ tay cổ vũ bạn.`,
    ];
    expandTeacher = [
      `**Mở rộng:**`,
      `- Cô gợi ý trẻ áp dụng sự khéo léo của ngón tay vào góc kỹ năng sống (cài cúc, kéo khóa, luồn dây giày) và sinh hoạt tự phục vụ hằng ngày.`,
      `**Thư giãn và kết thúc:**`,
      `- Cô cùng trẻ thả lỏng cổ tay, xoa nhẹ các đầu ngón tay trên nền nhạc êm, cất gọn hạt – dây vào rổ và rửa tay sạch sẽ.`,
    ];
    expandChildren = [
      `- Trẻ thư giãn nhẹ nhàng bàn tay – ngón tay, cất dọn dụng cụ gọn gàng và đi rửa tay.`,
    ];
  } else {
    // Gắp hạt, nhặt hạt, dùng kẹp, vặn nắp, rót nước, bóc vỏ, cắm hoa...
    knowledgeItems = [
      `- Trẻ biết tên hoạt động "${displayName}", nhận biết tên gọi, công dụng của dụng cụ, đồ vật sử dụng và quy tắc an toàn khi thao tác.`,
      `- Trẻ hiểu cách đặt ngón tay đúng vị trí cầm nắm và điều chỉnh lực tay vừa phải để không làm rơi vãi đồ vật.`,
    ];
    skillItems = [
      `- Trẻ thực hiện được thao tác vận động tinh đặc trưng của bài "${displayName}" (cầm nắm bằng đầu ngón tay/dụng cụ, bóp – nhả/xoay – vặn chính xác).`,
      `- Trẻ phối hợp nhịp nhàng bàn tay, ngón tay và mắt; biết điều chỉnh lực tay vừa phải khi thao tác với đồ dùng.`,
      `- Trẻ hoàn thành nhiệm vụ "${displayName}" với ${pinchCountDesc} ${autonomyDesc}.`,
    ];
    teacherItems = [
      `- Mô hình bối cảnh quen thuộc gắn với đề tài "${displayName}" để dẫn dắt tình huống học tập.`,
      `- Bộ dụng cụ thực hành an toàn, vừa tay trẻ (kẹp gỗ/nhựa mềm, khay đựng, hạt/bông/chai nắp vặn phù hợp chính xác với "${displayName}").`,
      `- Khăn lau sạch, thảm/bàn thấp, loa nhạc nền vui tươi và êm dịu.`,
    ];
    childrenItems = [
      `- Mỗi trẻ 1 bộ khay đồ dùng cá nhân gắn trực tiếp với "${displayName}" gồm ${pinchCountDesc} đã vệ sinh sạch sẽ, bảo đảm an toàn.`,
      `- Trang phục gọn gàng, thoải mái vận động đôi tay.`,
    ];
    environmentItems = [
      `- Không gian lớp sạch sẽ, thoáng mát, đủ ánh sáng; bố trí bàn thấp hoặc thảm phẳng giúp trẻ ngồi thoải mái, dễ điều khiển cổ tay và ngón tay.`,
      `- Các khay đồ dùng đặt gọn trong tầm với, có đủ khoảng trống để trẻ không va chạm nhau khi thao tác.`,
    ];
    situationOpening = [
      `- Cô giới thiệu tình huống gần gũi trong đời sống cần sự giúp đỡ từ những đôi bàn tay khéo léo của lớp mình để thực hiện "${displayName}".`,
      `- Cô trò chuyện ngắn gợi mở dẫn trực tiếp vào bài học:`,
    ];
    situationQuestions = isAge2
      ? [
          `  - Trên khay cô có đồ dùng gì đây các con?`,
          `  - Mình dùng đôi tay làm gì với những đồ dùng này nhỉ?`,
        ]
      : [
          `  - Để thực hiện "${displayName}" gọn gàng không làm rơi vãi, chúng mình cần dùng các ngón tay như thế nào?`,
          `  - Nếu bóp/cầm quá nhẹ hoặc quá mạnh thì chuyện gì sẽ xảy ra?`,
          `  - Chúng mình cần làm gì để giữ an toàn và sạch sẽ khi thực hiện?`,
        ];
    situationChildrenReply = [
      `- Trẻ quan sát đồ dùng thích thú, mạnh dạn trả lời câu hỏi của cô và sẵn sàng khám phá.`,
    ];
    handWarmupTeacher = [
      `**Khởi động bàn tay, ngón tay:**`,
      `- Cô cho trẻ khởi động cơ nhỏ bàn tay: bóp mở bàn tay ("càng cua kẹp"), xoay cổ tay, vẫy từng ngón tay và xoa ấm hai lòng bàn tay theo nhịp nhạc vui.`,
    ];
    handWarmupChildren = [
      `- Trẻ vui vẻ tập các động tác bóp – mở ngón tay, xoay cổ tay nhịp nhàng cùng cô.`,
    ];
    exploreMaterialsTeacher = [
      `**Khám phá đồ dùng:**`,
      `- Cô phát khay đồ dùng để trẻ cầm, sờ, thử cảm nhận chất liệu, kích cỡ và độ đàn hồi của dụng cụ (chưa làm mẫu hoàn chỉnh trước).`,
      `- Cô hỏi gợi mở:`,
      `  - Con cầm dụng cụ thấy nhẹ hay nặng? Phần nào dùng để cầm cho chắc tay?`,
      `  - Con thử chạm vào vật mẫu thấy trơn, mềm hay cứng?`,
    ];
    exploreMaterialsChildren = [
      `- Trẻ tự tay cầm nắm, quan sát và nêu cảm nhận ngắn gọn về đồ dùng trên khay.`,
    ];
    openTrialTeacher = [
      `**Trải nghiệm ${displayName.toLowerCase()}:**`,
      `- Cô mời trẻ tự do thử thực hiện "${displayName}" với 2–3 vật đầu tiên theo cách riêng.`,
      `- Cô quan sát cách đặt ngón tay, mức lực tay của từng trẻ và ghi nhận những khó khăn tự nhiên (làm rơi, cầm lệch, dùng lực chưa đều).`,
    ];
    openTrialChildren = [
      `- Trẻ chủ động thử thao tác trên khay cá nhân, tự phát hiện cách cầm nào dễ làm hơn và chỗ nào còn hay bị trượt rơi.`,
    ];
    shareExperienceTeacher = [
      `**Chia sẻ kinh nghiệm:**`,
      `- Cô mời 2–3 trẻ chia sẻ điều vừa phát hiện:`,
      `  - Con cầm dụng cụ/đồ vật ở vị trí nào thì chắc tay nhất?`,
      `  - Vì sao có lúc vật bị rơi và con làm thế nào để giữ chắc hơn?`,
    ];
    shareExperienceChildren = [
      `- Trẻ tự tin kể lại cách làm của mình và lắng nghe kinh nghiệm của các bạn.`,
    ];
    formTechniqueTeacher = [
      `**Hình thành cách thực hiện vận động tinh:**`,
      `- Cô tổng hợp ý kiến trẻ và làm mẫu chậm, rõ kỹ năng vận động tinh cho "${displayName}":`,
      `  + Tư thế chuẩn bị: Ngồi thẳng lưng, hai tay đặt cân đối cạnh khay, mắt nhìn tập trung vào điểm thao tác.`,
      `  + Cách thực hiện: Đặt ngón cái và ngón trỏ (kết hợp ngón giữa khi cần) đúng vị trí cầm; điều chỉnh lực bóp/xoay/chuyển nhẹ nhàng, giữ ổn định khi di chuyển sang khay đích rồi từ từ thả tay ngay ngắn.`,
    ];
    formTechniqueChildren = [
      `- Trẻ quan sát kỹ vị trí đặt ngón tay và nhịp điều chỉnh lực của cô để áp dụng vào bài thực hành.`,
    ];
    practice1Teacher = [
      `**Thực hành lần 1: Đôi tay khéo léo**`,
      `- Cô tổ chức cho cả lớp thực hiện "${displayName}" với ${pinchCountDesc}.`,
      `- Cô bao quát, nhắc trẻ giữ tư thế ngồi đẹp, không bỏ vật nhỏ vào miệng và thao tác chậm rãi, chính xác.`,
    ];
    practice1Children = [
      `- Trẻ tập trung thao tác cẩn thận từng lượt, phối hợp mắt – tay và hoàn thành phần thực hành lần 1.`,
    ];
    differentiationTeacher = [
      `**Phân hóa và hỗ trợ cá nhân:**`,
      `- Mức trẻ thực hiện tốt: Khuyến khích trẻ phân loại thêm theo màu sắc/kích cỡ hoặc thao tác với vật kích thước nhỏ hơn một bậc.`,
      `- Mức trẻ đạt yêu cầu cơ bản: Động viên trẻ giữ nhịp đều tay, tự điều chỉnh khi vật bị trượt nhẹ.`,
      `- Mức trẻ cần hỗ trợ: Cô đổi sang vật kích thước lớn, dễ bám hơn, giảm số lượng mục tiêu và trực tiếp hướng dẫn vị trí đặt ngón tay để trẻ thực hiện thành công.`,
    ];
    differentiationChildren = [
      `- Mỗi trẻ thực hành thoải mái đúng với năng lực của bản thân, tự tin khi thấy mình làm được.`,
    ];
    practice2Teacher = [
      `**Thực hành lần 2: Thử thách đôi tay**`,
      `- Cô nâng nhẹ thử thách phù hợp độ tuổi (${isAge2 ? 'chuyển thêm 2–3 vật lớn sang rổ màu tương ứng' : isAge3 ? 'thực hiện chính xác theo hai khay màu phân biệt' : 'kết hợp phân loại theo màu/kích cỡ hoặc chuyển qua khoảng cách rộng hơn không làm rơi'}).`,
    ];
    practice2Children = [
      `- Trẻ hào hứng thực hiện thử thách đôi tay, kiểm soát lực ngón tay linh hoạt và chính xác hơn.`,
    ];
    gameTeacher = [
      `**Trò chơi vận dụng: "Đôi tay tiếp sức"**`,
      `- Tạo tình huống: Các bạn nhỏ cùng hợp sức hoàn thành nhiệm vụ "${displayName}" để chuẩn bị đồ dùng cho góc chơi của lớp.`,
      `- Cách chơi: Chia nhóm đôi hoặc nhóm 3 trẻ; các bạn luân phiên nhau thực hiện từng lượt thao tác chuyển/hoàn thiện vào khay chung của nhóm trong 1 bản nhạc vui.`,
      `- Luật chơi: Chờ đến lượt, thao tác cẩn thận không làm rơi đổ; cổ vũ nhau vui vẻ, không đặt nặng thắng thua.`,
    ];
    gameChildren = [
      `- Trẻ tích cực tham gia trò chơi theo nhóm, chờ đến lượt, thao tác khéo léo và cổ vũ bạn sôi nổi.`,
    ];
    evalShareTeacher = [
      `**Chia sẻ kết quả:**`,
      `- Cô mời 2–3 trẻ chia sẻ cảm xúc sau khi hoàn thành "${displayName}" và cách mình giữ cho đồ vật không bị rơi.`,
      `**Đánh giá:**`,
      `- Cô khen ngợi cụ thể từng nỗ lực của trẻ về độ khéo léo của bàn tay – ngón tay, sự cẩn thận, kiên trì và tinh thần hợp tác nhóm.`,
    ];
    evalShareChildren = [
      `- Trẻ tự tin chia sẻ trải nghiệm của mình và vui vẻ vỗ tay khen ngợi cả lớp.`,
    ];
    expandTeacher = [
      `**Mở rộng:**`,
      `- Cô gợi ý trẻ vận dụng sự khéo léo của đôi tay khi tự xúc ăn, mở nắp hộp đồ dùng, cài cúc áo và phụ giúp việc nhỏ vừa sức ở nhà.`,
      `**Thư giãn và kết thúc:**`,
      `- Cô bật nhạc nhẹ, cùng trẻ thả lỏng cổ tay, xoa ấm lòng bàn tay và rung nhẹ các ngón tay; hướng dẫn trẻ cất gọn khay đồ dùng và rửa tay sạch.`,
    ];
    expandChildren = [
      `- Trẻ thư giãn đôi tay theo nhạc êm dịu, tự giác thu dọn đồ dùng đúng vị trí và đi rửa tay.`,
    ];
  }

  const verifiedYccdCodes = isAge2
    ? ['TC 4.1', 'TC 1.1', 'TC 1.2']
    : ['TC 4.1', 'TC 1.1', 'TC 1.5'];

  const coreCompetencies = [
    `- Tự lực: Trẻ chủ động lựa chọn đồ dùng và tự thực hiện nhiệm vụ "${displayName}" theo khả năng của bản thân.`,
    `- Giải quyết vấn đề: Trẻ biết quan sát, thử lại và điều chỉnh cách cầm, đặt hoặc lực tay khi thao tác chưa thành công.`,
    `- Giao tiếp: Trẻ nghe hiểu hướng dẫn ngắn gọn của cô và diễn đạt được cách làm, cảm nhận của mình về "${displayName}".`,
    `- Hợp tác: Trẻ biết chia sẻ đồ dùng, chờ đến lượt và phối hợp cùng bạn trong trò chơi vận dụng theo cặp/nhóm nhỏ.`,
    `- Thích ứng: Trẻ tham gia tích cực, linh hoạt khi cô điều chỉnh mức độ thử thách và chuyển đổi giữa thực hành cá nhân – nhóm.`,
  ];

  const fourQualities = [
    `- Yêu thương: Biết quan tâm, hào hứng thực hiện nhiệm vụ giúp nhân vật/bạn nhỏ và vui vẻ khích lệ bạn bè xung quanh.`,
    `- Tôn trọng: Biết lắng nghe cô và bạn chia sẻ, chờ đến lượt và giữ gìn sản phẩm của bạn, không phá hoặc xô đẩy.`,
    `- Trung thực: Thật thà chia sẻ trải nghiệm khi làm được hoặc khi còn lúng túng, thực hiện đúng cách chơi cùng bạn.`,
    `- Trách nhiệm: Cẩn thận, kiên trì hoàn thành nhiệm vụ của mình, giữ an toàn cho bản thân – bạn bè và tự giác thu dọn đồ dùng gọn gàng sau khi chơi.`,
  ];

  const steps: LessonActivityStep[] = [
    {
      stepNumber: 1,
      stepTitle: `${FINE_MOTOR_PE_STANDARD_STEPS[0]} ${stepTimes[0]}`,
      teacherActivity: [
        ...situationOpening,
        ...situationQuestions,
        ...handWarmupTeacher,
      ],
      childrenActivity: [
        ...situationChildrenReply,
        ...handWarmupChildren,
      ],
    },
    {
      stepNumber: 2,
      stepTitle: `${FINE_MOTOR_PE_STANDARD_STEPS[1]} ${stepTimes[1]}`,
      teacherActivity: [
        ...exploreMaterialsTeacher,
        ...openTrialTeacher,
      ],
      childrenActivity: [
        ...exploreMaterialsChildren,
        ...openTrialChildren,
      ],
    },
    {
      stepNumber: 3,
      stepTitle: `${FINE_MOTOR_PE_STANDARD_STEPS[2]} ${stepTimes[2]}`,
      teacherActivity: [
        ...shareExperienceTeacher,
        ...formTechniqueTeacher,
      ],
      childrenActivity: [
        ...shareExperienceChildren,
        ...formTechniqueChildren,
      ],
    },
    {
      stepNumber: 4,
      stepTitle: `${FINE_MOTOR_PE_STANDARD_STEPS[3]} ${stepTimes[3]}`,
      teacherActivity: [
        ...practice1Teacher,
        ...differentiationTeacher,
        ...practice2Teacher,
        ...gameTeacher,
      ],
      childrenActivity: [
        ...practice1Children,
        ...differentiationChildren,
        ...practice2Children,
        ...gameChildren,
      ],
    },
    {
      stepNumber: 5,
      stepTitle: `${FINE_MOTOR_PE_STANDARD_STEPS[4]} ${stepTimes[4]}`,
      teacherActivity: [
        ...evalShareTeacher,
        ...expandTeacher,
      ],
      childrenActivity: [
        ...evalShareChildren,
        ...expandChildren,
      ],
    },
  ];

  const stageKey = isAge2 ? 'nha-tre' : 'mau-giao';

  return {
    ...createBaseLessonPlan(
      data,
      displayName,
      `Ngôn ngữ (trò chuyện, chia sẻ kinh nghiệm và gọi tên đồ dùng); Nhận thức (nhận biết hình dạng, kích thước, vị trí không gian); Tình cảm – Kỹ năng xã hội (hợp tác, chia sẻ đồ chơi và giữ gìn sản phẩm)`
    ),
    duration,
    domain: 'physical-edu',
    peActivityForm: data.peActivityForm || 'hoat-dong-hoc',
    peSubType: 'van-dong-tinh',
    organizationForm,
    objectives: {
      title: 'I. MỤC TIÊU',
      knowledge: knowledgeItems,
      skills: skillItems,
      competencies: coreCompetencies,
      qualities: fourQualities,
      vietnameseEnhancement: [
        `- Tăng cường nghe – nói từ ngữ trực tiếp gắn với bài "${displayName}" (tên đồ dùng, động từ thao tác tay – ngón tay và từ chỉ vị trí trên, dưới, cạnh, giữa).`,
      ],
      yccdCodes: verifiedYccdCodes,
    },
    preparation: {
      teacherItems,
      childrenItems,
      environment: environmentItems,
      parentCoordination: environmentItems,
    },
    procedure: {
      title: 'III. TIẾN TRÌNH THỰC HIỆN',
      steps,
    },
    safetyConditions: [...PE_SAFETY_STANDARDS.checklistByStage[stageKey]],
    inclusiveAdjustments: [...PE_INCLUSIVE_UDL_ADJUSTMENTS.byNeed.slice(0, 4)],
    observationCriteria: [...PE_ASSESSMENT_BY_STAGE[stageKey].criteria],
    evaluationNotes: [
      `- Quan sát vận động tinh: Mức độ khéo léo khi cầm – xoay – đặt/thao tác, khả năng phối hợp tay – mắt và điều chỉnh lực của từng trẻ.`,
      `- Quan sát thái độ & hợp tác: Sự tập trung, kiên trì thử lại khi gặp khó khăn và phối hợp với bạn trong trò chơi vận dụng.`,
      `- Điều chỉnh cho hoạt động tiếp theo: Ghi nhận trẻ cần hỗ trợ thêm về vận động tinh và trẻ sẵn sàng cho mức thử thách cao hơn ở góc chơi.`,
    ],
  };
}

/**
 * Tra cứu Cách chơi & Luật chơi chuẩn xác, an toàn cho các Trò chơi vận động (TC) phổ biến
 * và sinh quy tắc phù hợp độ tuổi cho mọi tên trò chơi người dùng nhập.
 */
function getGrossMotorGameSpec(tcName: string, ageGroup: string): {
  cachChoi: string;
  luatChoi: string;
  prepExtra?: string;
} {
  const lower = (tcName || '').toLowerCase();
  const isNhaTre = ageGroup === '18-24-thang' || ageGroup === '24-36-thang';

  if (/kéo\s*cưa\s*lừa\s*xẻ/i.test(lower)) {
    return {
      cachChoi: 'Hai trẻ ngồi đối diện, nắm tay nhau, chân đặt thoải mái; luân phiên nghiêng người nhẹ theo lời đồng dao Kéo cưa lừa xẻ.',
      luatChoi: 'Phối hợp nhịp nhàng, không giật tay, không kéo mạnh làm bạn ngã.',
    };
  }
  if (/ném\s*vòng\s*cổ\s*chai|ném\s*vòng/i.test(lower)) {
    const dist = isNhaTre ? '0,8–1m' : ageGroup === '3-4-tuoi' ? '1–1,2m' : ageGroup === '4-5-tuoi' ? '1,2–1,5m' : '1,5–1,8m';
    return {
      cachChoi: `Trẻ đứng sau vạch chuẩn cách cổ chai ${dist}, cầm từng chiếc vòng bằng một tay, nhắm thẳng vào cổ chai rồi tung nhẹ sao cho vòng lọt vào cổ chai.`,
      luatChoi: 'Đứng đúng sau vạch, ném từng vòng khi bạn phía trước đã rời khu vực đích, không ném vòng về phía bạn.',
      prepExtra: 'Chai nhựa có cát/nước giữ vững làm đích và vòng nhựa nhẹ nhiều màu.',
    };
  }
  if (/kéo\s*co/i.test(lower)) {
    return {
      cachChoi: isNhaTre
        ? 'Hai nhóm nhỏ cầm dây vải mềm kéo nhẹ nhàng theo nhịp hô của cô, vui vẻ phối hợp cùng bạn.'
        : 'Chia lớp thành hai đội ngang sức đứng hai bên vạch giữa, hai tay nắm chắc dây thừng mềm; khi có hiệu lệnh, cả hai đội cùng kéo dây về phía mình.',
      luatChoi: 'Chỉ kéo khi có hiệu lệnh, không buông dây đột ngột làm bạn ngã và không giẫm chân lên nhau.',
      prepExtra: 'Dây kéo co mềm có buộc nơ đánh dấu tâm dây và vạch kẻ giữa sân.',
    };
  }
  if (/ai\s*nhanh\s*nhất/i.test(lower)) {
    return {
      cachChoi: isNhaTre
        ? 'Trẻ đi nhanh hoặc chạy bước nhỏ theo hiệu lệnh của cô đến lấy cờ/bóng ở rổ phía trước rồi mang về đặt vào rổ của đội mình.'
        : 'Chia trẻ thành hai đội đứng sau vạch xuất phát; khi có hiệu lệnh, lần lượt từng bạn chạy nhanh lên lấy một đồ vật/cờ ở đích mang về rổ của đội rồi chạm tay bạn tiếp theo.',
      luatChoi: 'Chỉ xuất phát khi có hiệu lệnh hoặc khi bạn trước đã về đến vạch; mỗi lượt chỉ lấy một đồ vật, chạy đúng làn không va chạm bạn.',
      prepExtra: 'Rổ đựng và cờ/bóng nhỏ bằng số lượng trẻ cho hai đội chơi.',
    };
  }
  if (/mèo\s*đuổi\s*chuột|mèo\s*con\s*bắt\s*chuột/i.test(lower)) {
    return {
      cachChoi: 'Các bạn nắm tay nhau tạo thành vòng tròn rộng giơ cao tay làm hang; một bạn làm Mèo và một bạn làm Chuột chạy luồn qua các hang theo nhịp bài đồng dao.',
      luatChoi: 'Chuột chạy qua hang nào Mèo phải đuổi theo đúng hang đó; chạy nhẹ nhàng không xô đẩy bạn đứng vòng tròn.',
    };
  }
  if (/chuyền\s*bóng/i.test(lower)) {
    return {
      cachChoi: 'Trẻ đứng hoặc ngồi thành hàng/vòng tròn, khi có nhạc hoặc hiệu lệnh lần lượt chuyền bóng bằng hai tay cho bạn bên cạnh mà không làm rơi bóng.',
      luatChoi: 'Chuyền bóng nhẹ nhàng bằng hai tay, không ném bóng vào bạn; nếu rơi bóng thì nhặt lên tiếp tục chơi.',
      prepExtra: 'Bóng nhựa nhẹ vừa tay trẻ cho các nhóm chơi.',
    };
  }
  if (/cáo\s*và\s*thỏ/i.test(lower)) {
    return {
      cachChoi: 'Một bạn làm Cáo ngồi ở góc sân, các bạn khác làm Thỏ nhảy nhẹ đi kiếm ăn; khi Cáo xuất hiện, các chú Thỏ nhanh chân chạy về đúng chuồng của mình.',
      luatChoi: 'Về đúng chuồng an toàn, không chen lấn hay đẩy bạn khi chạy.',
    };
  }
  if (/đèn\s*đỏ.*đèn\s*xanh|tín\s*hiệu/i.test(lower)) {
    return {
      cachChoi: 'Trẻ đi hoặc chạy nhẹ trong phạm vi sân tập theo tín hiệu màu của cô: đèn xanh đi/chạy nhanh vừa sức, đèn vàng đi chậm lại, đèn đỏ đứng yên giữ thăng bằng.',
      luatChoi: 'Quan sát tín hiệu kịp thời, dừng lại an toàn không va vào bạn phía trước.',
      prepExtra: 'Thẻ tín hiệu màu xanh, vàng, đỏ.',
    };
  }
  if (/ô\s*tô\s*và\s*chim\s*sẻ/i.test(lower)) {
    return {
      cachChoi: 'Trẻ làm chim sẻ tung tăng kiếm ăn trong sân; khi cô giả tiếng còi ô tô, các chú chim sẻ nhanh chân bay về tổ hai bên sân.',
      luatChoi: 'Chạy nhẹ nhàng về tổ khi nghe tiếng còi, không xô đẩy bạn.',
    };
  }
  if (/trời\s*nắng.*trời\s*mưa/i.test(lower)) {
    return {
      cachChoi: 'Trẻ đi chơi tự do khi cô hô trời nắng; khi cô hô trời mưa, trẻ nhanh chân chạy tìm chỗ trú trong các vòng tròn đã đặt sẵn.',
      luatChoi: 'Không chen lấn xô đẩy bạn khi vào vòng trú mưa.',
      prepExtra: 'Các vòng tròn thể dục đặt rải đều trên sân làm chỗ trú mưa.',
    };
  }
  return {
    cachChoi: isNhaTre
      ? `Cô cùng trẻ thực hiện trò chơi "${tcName}" theo nhóm nhỏ với động tác đơn giản, vui vẻ theo hiệu lệnh của cô.`
      : `Chia trẻ thành hai nhóm đứng ở vị trí quy định; khi có hiệu lệnh, trẻ lần lượt phối hợp thực hiện trò chơi "${tcName}" nhịp nhàng, vui vẻ.`,
    luatChoi: 'Lắng nghe hiệu lệnh của cô, chờ đến lượt, phối hợp cùng bạn và bảo đảm an toàn không xô đẩy.',
  };
}

/**
 * SOẠN GIÁO ÁN PHÁT TRIỂN THỂ CHẤT – VẬN ĐỘNG CƠ BẢN (VĐCB + TC)
 * Áp dụng chuẩn bố cục mẫu cho các lứa tuổi từ 18 tháng đến 5–6 tuổi:
 * LĨNH VỰC: PHÁT TRIỂN THỂ CHẤT / VĐCB: ... / TC: ...
 * I. Mục tiêu (+ ...)
 * II. Chuẩn bị (1. Đồ dùng của cô: / 2. Đồ dùng của trẻ:)
 * III. Tiến hành hoạt động (1. Gây hứng thú – Tạo tình huống -> 5. Đánh giá – Hồi tĩnh)
 */
export function synthesizeGrossMotorTheChatLessonPlan(data: any): LessonPlan {
  const ageGroup: AgeGroup = data.ageGroup || '4-5-tuoi';
  const profile = detectPEAgeProfile(ageGroup);
  const cfg = getPEMovementConfig(data.lessonName || '', data.mainTheme, ageGroup);
  const parsedTitle = parseGrossMotorLessonTitle(data.lessonName || 'Bò bằng bàn tay, bàn chân 3–4m', data.tcTitle || cfg.gameName);
  const vdcb = parsedTitle.vdcb;
  const tc = parsedTitle.tc || cfg.gameName || 'Kéo cưa lừa xẻ';
  const fullDisplayName = `${vdcb}. TC: ${tc}`;

  const is1824 = ageGroup === '18-24-thang';
  const is2436 = ageGroup === '24-36-thang';
  const isNhaTre = is1824 || is2436;
  const is34 = ageGroup === '3-4-tuoi';
  const is45 = ageGroup === '4-5-tuoi';

  const durationDefault = is1824
    ? '12–15 phút'
    : is2436
    ? '15–18 phút'
    : is34
    ? '20–25 phút'
    : is45
    ? '25–30 phút'
    : '30–35 phút';

  const lowerVdcb = vdcb.toLowerCase();
  const gameSpec = getGrossMotorGameSpec(tc, ageGroup);

  // Tùy chỉnh chi tiết chuyên môn theo từng nhóm VĐCB
  const isBoBanTayBanChan = /bò.*bàn\s*tay.*bàn\s*chân|bò.*bàn\s*chân.*bàn\s*tay/i.test(lowerVdcb);
  const isBoChui = /bò.*chui|chui.*cổng/i.test(lowerVdcb);
  const isBo = /bò/i.test(lowerVdcb);
  const isNem = /ném/i.test(lowerVdcb);
  const isChuyenBong = /chuyền\s*bóng/i.test(lowerVdcb);
  const isTungBatDapBong = /tung|bắt\s*bóng|đập\s*bóng|lăn\s*bóng|đá\s*bóng/i.test(lowerVdcb);
  const isChay = /chạy/i.test(lowerVdcb);
  const isBatNhay = /bật|nhảy/i.test(lowerVdcb);
  const isDi = /^đi|\bđi\s+/i.test(lowerVdcb);

  // Số nhịp BTPTC phù hợp từng lứa tuổi (18 tháng -> 5–6 tuổi)
  const repNormal = is1824 ? '2 lần x 4 nhịp' : is2436 ? '3 lần x 4 nhịp' : is34 ? '4 lần x 4 nhịp' : is45 ? '4 lần x 4 nhịp' : '4 lần x 4 nhịp';
  const repEmphasis = is1824 ? '3 lần x 4 nhịp' : is2436 ? '4 lần x 4 nhịp' : is34 ? '4 lần x 4 nhịp' : is45 ? '5 lần x 4 nhịp' : '6 lần x 4 nhịp';

  const emphasizeArm = isBo || isNem || isChuyenBong || isTungBatDapBong;
  const emphasizeLeg = isBo || isChay || isBatNhay || isDi;
  const emphasizeBelly = isChuyenBong || isBoChui;
  const emphasizeJump = isBatNhay;

  const btptcLines: string[] = [
    `- Động tác tay: ${isNem || isChuyenBong ? 'Hai tay đưa ra trước, lên cao, gập khuỷu tay' : 'Hai tay đưa ra trước, lên cao'} (${emphasizeArm ? repEmphasis : repNormal}).`,
    `- Động tác bụng: ${isChuyenBong ? 'Hai tay giơ cao cúi gập người, vặn mình sang hai bên' : 'Cúi người về trước'} (${emphasizeBelly ? repEmphasis : repNormal}).`,
    `- Động tác chân: ${isChay || isDi ? 'Bước chân ra trước, nhấc cao đùi' : 'Khuỵu gối'} (${emphasizeLeg ? repEmphasis : repNormal}).`,
    `- Động tác bật: ${is1824 ? 'Nhún nhẹ hai chân tại chỗ' : 'Bật tại chỗ'} (${emphasizeJump ? repEmphasis : repNormal}).`,
  ];

  // Nội dung đặc thù theo từng nhóm vận động
  let objKnowledge = `+ Trẻ biết tên vận động, biết cách thực hiện ${vdcb.toLowerCase()}; biết cách chơi trò chơi ${tc}.`;
  let objSkill = `+ Trẻ phối hợp tay, chân và mắt nhịp nhàng, giữ thăng bằng tốt và thực hiện đúng kỹ thuật ${vdcb.toLowerCase()}.`;
  const objAttitude = isNhaTre
    ? '+ Trẻ vui vẻ tập luyện cùng cô và bạn, biết chờ đến lượt và nghe hiệu lệnh để bảo đảm an toàn.'
    : '+ Trẻ chủ động tập luyện, phối hợp cùng bạn, chờ đến lượt và tuân thủ hiệu lệnh để bảo đảm an toàn.';

  let prepTeacherSpec = `- Khu vực tập phù hợp cho bài ${vdcb}, có vạch xuất phát, vạch đích và dụng cụ an toàn.`;
  let prepChildSpec = '- Vị trí chờ được đánh dấu rõ ràng.';
  let exploreAction = `- Cho trẻ quan sát khu vực tập và dụng cụ của bài ${vdcb}, thử thao tác ban đầu ở vị trí riêng.`;
  let exploreQuestion = isNhaTre
    ? `+ Con thực hiện ${vdcb.toLowerCase()} như thế nào cho an toàn?`
    : `+ Làm thế nào để thực hiện ${vdcb.toLowerCase()} đúng kỹ thuật và giữ thăng bằng tốt?`;
  let exploreTry = '- Mời trẻ thử thao tác ban đầu, cô quan sát và bảo đảm không va chạm.';
  let demoAnalysis = `- Cô làm mẫu lần 2 kết hợp phân tích: Đứng ngay ngắn trước vạch xuất phát, mắt nhìn thẳng về phía trước. Khi có hiệu lệnh, phối hợp tay chân nhịp nhàng thực hiện ${vdcb.toLowerCase()} đúng kỹ thuật, giữ thăng bằng rồi đi về cuối hàng.`;
  let practiceL1 = `- Lần 1: Lần lượt từng trẻ ở mỗi làn thực hiện ${vdcb.toLowerCase()}, trẻ sau xuất phát khi làn đã trống.`;
  let practiceL2 = isNhaTre
    ? `- Lần 2: Từng nhóm nhỏ lần lượt thực hiện nhẹ nhàng, cô đứng sát động viên và hỗ trợ khi cần.`
    : `- Lần 2: Hai nhóm lần lượt thực hiện, chú ý đúng kỹ thuật hơn tốc độ.`;
  let practiceSupport = `- Trẻ còn khó khăn được cô hướng dẫn lại tư thế chuẩn bị và tập từng bước ngắn trước khi thực hiện trọn vẹn.`;

  if (isBoBanTayBanChan) {
    const distMatch = vdcb.match(/(\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?\s*m)/i);
    const dist = distMatch ? distMatch[1] : (isNhaTre ? '2–3m' : '3–4m');
    objKnowledge = `+ Trẻ biết tên vận động, biết bò bằng bàn tay và bàn chân trên quãng đường ${dist}; biết cách chơi trò chơi ${tc}.`;
    objSkill = '+ Trẻ phối hợp tay nọ chân kia, giữ thăng bằng, bò liên tục tới đích, không đặt đầu gối xuống sàn.';
    prepTeacherSpec = `- Hai làn bò dài ${dist}, vạch xuất phát và đích, thảm chống trượt nếu cần.`;
    exploreAction = '- Cho trẻ quan sát làn bò, thử chống hai bàn tay và hai bàn chân trên sàn ở vị trí riêng.';
    exploreQuestion = isNhaTre
      ? '+ Con chống hai tay, hai chân thế nào để đầu gối không chạm sàn?'
      : '+ Làm thế nào để di chuyển mà đầu gối không chạm sàn?';
    exploreTry = '- Mời trẻ thử vài bước, cô quan sát và bảo đảm không va chạm.';
    demoAnalysis = `- Cô làm mẫu lần 2 kết hợp phân tích: Đứng trước vạch, cúi người, chống hai bàn tay xuống sàn, hai bàn chân chạm sàn, nâng gối. Khi có hiệu lệnh, bò phối hợp tay nọ chân kia, nhìn về phía trước, bò hết ${dist} rồi đứng dậy đi về cuối hàng.`;
    practiceL1 = '- Lần 1: Lần lượt từng trẻ ở mỗi làn bò hết quãng đường, trẻ sau xuất phát khi làn đã trống.';
    practiceSupport = '- Trẻ còn khó khăn được tập chống tay, nâng gối và bò vài bước trước khi thực hiện đủ quãng đường.';
  } else if (isBoChui) {
    objKnowledge = `+ Trẻ biết tên vận động, biết ${vdcb.toLowerCase()} khéo léo không chạm cổng; biết cách chơi trò chơi ${tc}.`;
    objSkill = '+ Trẻ phối hợp chân nọ tay kia nhịp nhàng, cúi đầu khom lưng chui qua cổng an toàn, không làm đổ cổng.';
    prepTeacherSpec = '- Hai làn tập có vạch xuất phát, cổng chui thể dục chắc chắn, thảm chống trượt và vạch đích.';
    exploreAction = '- Cho trẻ quan sát cổng chui và làn bò, thử cúi thấp người ước lượng chiều cao cổng ở vị trí riêng.';
    exploreQuestion = '+ Khi bò qua cổng, đầu và lưng các con cần giữ như thế nào để không chạm cổng?';
    exploreTry = '- Mời trẻ thử tư thế chống tay, cúi đầu bò vài bước; cô quan sát bảo đảm an toàn.';
    demoAnalysis = '- Cô làm mẫu lần 2 kết hợp phân tích: Quỳ gối trước vạch, hai bàn tay và cẳng chân áp sát sàn, mắt nhìn thẳng. Khi có hiệu lệnh, bò phối hợp chân nọ tay kia tiến về trước; tới cổng cúi khom đầu và lưng chui qua nhẹ nhàng không chạm cổng, bò hết đoạn đường rồi đứng dậy về cuối hàng.';
    practiceL1 = '- Lần 1: Lần lượt từng trẻ ở mỗi làn bò chui qua cổng hết quãng đường, trẻ sau xuất phát khi bạn trước đã ra khỏi cổng.';
    practiceSupport = '- Trẻ còn rụt rè được cô đứng bên cạnh nâng đỡ nhẹ, nhắc cúi đầu khi chui qua cổng.';
  } else if (isBo) {
    objKnowledge = `+ Trẻ biết tên vận động, biết ${vdcb.toLowerCase()} thẳng hướng tới đích; biết cách chơi trò chơi ${tc}.`;
    objSkill = '+ Trẻ phối hợp tay nọ chân kia nhịp nhàng, giữ lưng thẳng, bò liên tục tới đích đúng kỹ thuật.';
    prepTeacherSpec = '- Hai làn bò có vạch xuất phát, vật chuẩn/đích và thảm chống trượt an toàn.';
    exploreAction = '- Cho trẻ quan sát làn bò, thử đặt tư thế chống tay và chân trên thảm ở vị trí riêng.';
    exploreQuestion = '+ Khi bò, tay và chân các con phối hợp như thế nào để di chuyển vững vàng?';
    exploreTry = '- Mời trẻ thử bò vài bước ngắn, cô quan sát và bảo đảm không va chạm.';
    demoAnalysis = `- Cô làm mẫu lần 2 kết hợp phân tích: Chuẩn bị tư thế trước vạch, mắt nhìn hướng đích. Khi có hiệu lệnh, bò phối hợp tay nọ chân kia nhịp nhàng theo đúng yêu cầu ${vdcb.toLowerCase()}, đến đích đứng dậy đi về cuối hàng.`;
    practiceL1 = '- Lần 1: Lần lượt từng trẻ ở mỗi làn bò hết quãng đường, trẻ sau xuất phát khi làn đã trống.';
    practiceSupport = '- Trẻ còn khó khăn được cô hướng dẫn phối hợp chậm từng nhịp tay – chân trước khi bò đủ quãng đường.';
  } else if (isNem) {
    const isOneHand = /1\s*tay|một\s*tay/i.test(lowerVdcb);
    const dist = isNhaTre ? '1–1,2m' : is34 ? '1,2–1,5m' : is45 ? '1,5m' : '1,5–2m';
    objKnowledge = `+ Trẻ biết tên vận động, biết cách ${vdcb.toLowerCase()} từ vạch chuẩn; biết cách chơi trò chơi ${tc}.`;
    objSkill = `+ Trẻ đứng đúng tư thế chân trước chân sau, mắt ngắm đích, dùng lực ${isOneHand ? 'một tay đưa từ trước lên cao ra sau rồi ném thẳng vào đích' : 'hai tay phối hợp nhịp nhàng ném trúng đích'}.`;
    prepTeacherSpec = `- Hai làn ném có vạch xuất phát, đích ném chắc chắn cách vạch ${dist}, rổ đựng túi cát/bóng mềm đủ cho trẻ.`;
    prepChildSpec = '- Vị trí chờ được đánh dấu an toàn phía sau vạch ném.';
    exploreAction = `- Cho trẻ quan sát vạch ném, đích ném và cầm thử túi cát/bóng mềm cảm nhận trọng lượng ở vị trí riêng.`;
    exploreQuestion = isNhaTre
      ? '+ Con nhìn vào đâu và đưa tay thế nào để ném trúng đích?'
      : '+ Khi ném, chân đứng thế nào và tay đưa ra sao để ném thẳng trúng đích?';
    exploreTry = '- Mời trẻ đứng thử tư thế chân trước chân sau và vung tay không có bóng, cô quan sát điều chỉnh khoảng cách an toàn.';
    demoAnalysis = isOneHand
      ? '- Cô làm mẫu lần 2 kết hợp phân tích: Đứng chân trước chân sau sát vạch chuẩn (chân cùng phía tay ném đặt sau), tay cầm túi cát đưa từ trước lên cao ra sau ngang vai, mắt ngắm thẳng vào đích. Khi có hiệu lệnh, dùng sức cánh tay và cổ tay ném mạnh túi cát hướng thẳng vào đích rồi đi vòng bên ngoài về cuối hàng.'
      : '- Cô làm mẫu lần 2 kết hợp phân tích: Đứng chân trước chân sau sát vạch chuẩn, hai tay cầm túi cát/bóng đưa qua đầu ngả nhẹ người ra sau, mắt nhìn thẳng vào đích. Khi có hiệu lệnh, dùng sức hai tay ném thẳng hướng vào đích rồi đi vòng bên ngoài về cuối hàng.';
    practiceL1 = '- Lần 1: Lần lượt từng trẻ ở mỗi làn lên ném 2–3 lượt, chỉ nhặt bóng khi tất cả trẻ trong lượt đã ném xong.';
    practiceSupport = '- Trẻ ném còn lệch hoặc chưa đủ lực được cô điều chỉnh tư thế chân, hướng cổ tay và tập ở vạch gần hơn trước khi lùi về vạch chuẩn.';
  } else if (isChuyenBong) {
    const isOverHeadLeg = /qua\s*đầu.*qua\s*chân|qua\s*chân.*qua\s*đầu/i.test(lowerVdcb);
    objKnowledge = `+ Trẻ biết tên vận động, biết cách ${vdcb.toLowerCase()} nhịp nhàng cùng bạn; biết cách chơi trò chơi ${tc}.`;
    objSkill = isOverHeadLeg
      ? '+ Trẻ biết dùng hai tay cầm bóng đưa qua đầu và cúi người chuyền bóng qua hai chân cho bạn phía sau, không làm rơi bóng.'
      : '+ Trẻ dùng hai tay cầm và chuyền bóng nhịp nhàng, khéo léo cho bạn, giữ thăng bằng và không làm rơi bóng.';
    prepTeacherSpec = '- Hai đến ba quả bóng nhựa nhẹ vừa tay trẻ, vạch xếp hàng dọc giãn cách đều và an toàn.';
    prepChildSpec = '- Vị trí đứng theo hàng dọc được đánh dấu khoảng cách hợp lý (cách nhau một cánh tay).';
    exploreAction = '- Cho trẻ cầm bóng bằng hai tay, ước lượng khoảng cách với bạn phía trước và phía sau ở vị trí của mình.';
    exploreQuestion = isOverHeadLeg
      ? '+ Làm thế nào để chuyền bóng qua đầu và qua chân cho bạn phía sau mà không làm rơi bóng?'
      : '+ Khi chuyền bóng cho bạn, hai tay các con cầm và đưa bóng thế nào để không bị rơi?';
    exploreTry = '- Mời 2–3 trẻ thử chuyền bóng chậm một lượt, cô quan sát khoảng cách và tư thế đứng.';
    demoAnalysis = isOverHeadLeg
      ? '- Cô làm mẫu lần 2 kết hợp phân tích: Đứng chân rộng bằng vai thành hàng dọc. Bạn đầu hàng cầm bóng bằng hai tay đưa thẳng lên cao qua đầu ra phía sau; bạn thứ hai đón bóng bằng hai tay, cúi người đưa bóng qua giữa hai chân cho bạn thứ ba; tiếp tục luân phiên qua đầu – qua chân cho đến hết hàng mà không làm rơi bóng.'
      : `- Cô làm mẫu lần 2 kết hợp phân tích: Đứng vững chân rộng bằng vai, hai tay cầm chắc bóng, mắt nhìn bạn nhận bóng. Khi có hiệu lệnh, thực hiện ${vdcb.toLowerCase()} nhẹ nhàng đúng nhịp đến hết hàng.`;
    practiceL1 = '- Lần 1: Chia thành hai hàng dọc, từng hàng thực hiện chậm và đúng thứ tự chuyền bóng cho đến hết hàng.';
    practiceL2 = isNhaTre
      ? '- Lần 2: Hai nhóm nhỏ thực hiện lại nhẹ nhàng theo nhịp đếm của cô, chú ý đón bóng bằng hai tay.'
      : '- Lần 2: Hai hàng lần lượt thực hiện nhịp nhàng, chú ý chuyền đúng kỹ thuật và không làm rơi bóng hơn là tốc độ.';
    practiceSupport = '- Trẻ còn lúng túng khi đón bóng được cô đứng cạnh nhắc tư thế giơ tay/cúi người và tập chuyền chậm cùng 1–2 bạn.';
  } else if (isTungBatDapBong) {
    objKnowledge = `+ Trẻ biết tên vận động, biết cách ${vdcb.toLowerCase()} đúng kỹ thuật; biết cách chơi trò chơi ${tc}.`;
    objSkill = '+ Trẻ phối hợp linh hoạt tay và mắt, khéo léo điều chỉnh lực tay khi thao tác với bóng, không để bóng lăn xa.';
    prepTeacherSpec = '- Bóng nhựa/bóng cao su mềm nhẹ đủ cho trẻ tập theo đôi hoặc nhóm, vạch đứng giãn cách an toàn.';
    exploreAction = '- Cho trẻ cầm bóng bằng hai tay, làm quen độ nảy và trọng lượng bóng ở vị trí riêng.';
    exploreQuestion = '+ Mắt con cần nhìn vào đâu và hai tay đón bóng thế nào để không bị tuột bóng?';
    exploreTry = '- Mời trẻ thử thao tác nhẹ với bóng tại chỗ, cô quan sát giữ khoảng cách an toàn.';
    demoAnalysis = `- Cô làm mẫu lần 2 kết hợp phân tích: Đứng chân rộng bằng vai, mắt nhìn theo bóng, hai tay mở tự nhiên. Thực hiện ${vdcb.toLowerCase()} với lực vừa phải, đón bóng bằng các đầu ngón tay và lòng bàn tay gọn gàng, không ôm bóng vào ngực.`;
    practiceL1 = '- Lần 1: Trẻ đứng theo hai hàng đối diện hoặc vị trí giãn cách, lần lượt thực hiện 3–4 lượt theo hiệu lệnh.';
    practiceSupport = '- Trẻ còn hay làm rơi bóng được cô hỗ trợ dùng bóng lớn hơn một chút và tập ở khoảng cách gần.';
  } else if (isChay) {
    objKnowledge = `+ Trẻ biết tên vận động, biết tư thế xuất phát và cách ${vdcb.toLowerCase()} thẳng hướng tới đích; biết cách chơi trò chơi ${tc}.`;
    objSkill = '+ Trẻ biết đứng chân trước chân sau trước vạch, phối hợp tay đánh nhịp nhàng với bước chân, chạy liên tục tới đích không va chạm bạn.';
    prepTeacherSpec = `- Đường chạy thẳng bằng phẳng có vạch xuất phát và vạch đích phù hợp bài ${vdcb}, cờ/chóp đánh dấu làn chạy an toàn.`;
    exploreAction = '- Cho trẻ quan sát vạch xuất phát, đường chạy và vạch đích; thử đứng tư thế chân trước chân sau tại vị trí riêng.';
    exploreQuestion = isNhaTre
      ? '+ Khi chạy, con nhìn về đâu và bước chân thế nào cho an toàn?'
      : '+ Khi chạy nhanh về đích, chân đứng xuất phát thế nào và hai tay đánh ra sao để chạy vững và nhanh?';
    exploreTry = '- Mời trẻ thử đứng tư thế xuất phát và chạy bước nhỏ tại chỗ vài nhịp, cô quan sát khoảng cách.';
    demoAnalysis = `- Cô làm mẫu lần 2 kết hợp phân tích: Đứng chân trước chân sau sát vạch xuất phát, thân người hơi ngả về trước, hai tay co tự nhiên ngang eo, mắt nhìn thẳng vạch đích. Khi có hiệu lệnh, đạp chân chạy nhanh thẳng hướng theo làn, tay đánh nhịp nhàng theo bước chân, chạy qua vạch đích mới giảm tốc độ rồi đi về cuối hàng.`;
    practiceL1 = '- Lần 1: Lần lượt 2 trẻ ở hai làn chạy hết quãng đường theo hiệu lệnh, trẻ sau xuất phát khi làn đã trống.';
    practiceSupport = '- Trẻ chạy còn chậm hoặc hay cúi đầu được cô nhắc ngẩng cao đầu nhìn đích và tập chạy từng chặng ngắn trước khi chạy đủ cự ly.';
  } else if (isBatNhay) {
    objKnowledge = `+ Trẻ biết tên vận động, biết cách nhún gối lấy đà và ${vdcb.toLowerCase()} tiếp đất nhẹ nhàng; biết cách chơi trò chơi ${tc}.`;
    objSkill = '+ Trẻ phối hợp tay vung và chân bật nhịp nhàng, tiếp đất bằng nửa bàn chân trước rồi hạ cả bàn chân, khuỵu gối giữ thăng bằng.';
    prepTeacherSpec = `- Hai làn bật có vạch xuất phát, vật chuẩn/ô vòng phù hợp độ tuổi cho bài ${vdcb}, mặt sân không trơn trượt.`;
    exploreAction = '- Cho trẻ quan sát vạch xuất phát và khoảng cách/vật chuẩn, thử nhún gối và vung tay tại vị trí riêng.';
    exploreQuestion = '+ Làm thế nào để bật qua và tiếp đất nhẹ nhàng mà không bị ngã?';
    exploreTry = '- Mời trẻ thử nhún gối bật nhẹ tại chỗ 1–2 lần, cô quan sát tư thế tiếp đất.';
    demoAnalysis = `- Cô làm mẫu lần 2 kết hợp phân tích: Đứng khép chân sát vạch xuất phát, hai tay đưa ra trước rồi vòng ra sau đồng thời khuỵu gối tạo đà. Khi có hiệu lệnh, nhún mạnh hai chân kết hợp vung tay ra trước bật thực hiện ${vdcb.toLowerCase()}, tiếp đất bằng nửa bàn chân trước rồi cả bàn chân, khuỵu nhẹ gối giữ thăng bằng, sau đó đi về cuối hàng.`;
    practiceL1 = '- Lần 1: Lần lượt từng trẻ ở mỗi làn thực hiện vận động, trẻ sau chỉ bật khi làn phía trước đã trống.';
    practiceSupport = '- Trẻ còn rụt rè được cô hạ thấp độ cao hoặc thu ngắn khoảng cách, nắm tay hỗ trợ 1–2 lần để tạo tự tin.';
  } else if (isDi) {
    objKnowledge = `+ Trẻ biết tên vận động, biết tư thế thẳng người và cách ${vdcb.toLowerCase()} đúng kỹ thuật; biết cách chơi trò chơi ${tc}.`;
    objSkill = '+ Trẻ giữ thăng bằng cơ thể, mắt nhìn thẳng hướng đi, bước chân đều và khéo léo hoàn thành quãng đường an toàn.';
    prepTeacherSpec = `- Hai làn đi có vạch xuất phát, vạch đích và dụng cụ phù hợp bài ${vdcb} (đường hẹp/ghế thể dục/vật chuẩn chắc chắn).`;
    exploreAction = '- Cho trẻ quan sát làn đi và dụng cụ, thử dang tay hoặc đặt chân giữ thăng bằng tại vị trí riêng.';
    exploreQuestion = '+ Khi đi, mắt con nhìn về đâu và hai tay giữ thế nào để người không bị nghiêng ngả?';
    exploreTry = '- Mời trẻ bước thử vài bước ngắn giữ thăng bằng, cô quan sát bảo đảm an toàn.';
    demoAnalysis = `- Cô làm mẫu lần 2 kết hợp phân tích: Đứng thẳng người trước vạch xuất phát, mắt nhìn thẳng, hai tay dang ngang hoặc buông tự nhiên giữ thăng bằng. Khi có hiệu lệnh, bước từng bước nhịp nhàng thực hiện ${vdcb.toLowerCase()}, giữ người ngay ngắn không bước ra ngoài vạch, đi hết quãng đường rồi về cuối hàng.`;
    practiceL1 = '- Lần 1: Lần lượt từng trẻ ở mỗi làn thực hiện hết quãng đường, trẻ sau xuất phát khi bạn trước đã qua nửa làn an toàn.';
    practiceSupport = '- Trẻ còn mất thăng bằng được cô đi sát bên cạnh dìu nhẹ tay hoặc nhắc mở rộng hai tay giữ thăng bằng.';
  }

  const teacherPrepItems: string[] = [
    '- Sân tập bằng phẳng, sạch, có khoảng cách an toàn giữa các làn tập.',
    prepTeacherSpec,
    ...(gameSpec.prepExtra ? [`- ${gameSpec.prepExtra}`] : []),
  ];

  const childPrepItems: string[] = [
    '- Trang phục gọn gàng, giày dép phù hợp, tâm thế sẵn sàng.',
    prepChildSpec,
  ];

  const warmupWalkLine = is1824
    ? '- Cho trẻ đi vòng tròn nhẹ nhàng: đi thường, đi bước nhỏ, chạy bước nhỏ chậm rồi đứng giãn cách theo nhóm.'
    : is2436
    ? '- Cho trẻ đi vòng tròn: đi thường, đi bằng mũi bàn chân, đi thường, chạy chậm vừa sức rồi về đội hình hai hàng ngang giãn cách.'
    : '- Cho trẻ đi vòng tròn: đi thường, đi bằng mũi bàn chân, đi thường, đi bằng gót chân, đi thường, chạy chậm, chạy nhanh vừa sức, chạy chậm dần rồi về đội hình hai hàng ngang giãn cách.';

  const steps: LessonActivityStep[] = [
    {
      stepNumber: 1,
      stepTitle: GROSS_MOTOR_PE_STANDARD_STEPS[0],
      teacherActivity: [
        '- Cô tập trung trẻ, kiểm tra sức khỏe, giới thiệu nhiệm vụ vận động.',
        warmupWalkLine,
        '- Tập bài tập phát triển chung theo nhịp đếm của cô.',
        ...btptcLines,
        '- Cô quan sát, điều chỉnh tư thế, nhịp tập và khoảng cách giữa trẻ.',
      ],
      childrenActivity: [
        '- Trẻ tập trung ngay ngắn, thoải mái lắng nghe cô giới thiệu nhiệm vụ vận động.',
        isNhaTre
          ? '- Trẻ vui vẻ đi vòng tròn và chạy chậm nhẹ nhàng theo hiệu lệnh của cô.'
          : '- Trẻ thực hiện nhịp nhàng các kiểu đi, chạy vòng tròn rồi đứng về hai hàng ngang giãn cách đều.',
        '- Trẻ tập bài tập phát triển chung đều, rõ các động tác tay, bụng, chân, bật theo nhịp đếm của cô.',
        '- Trẻ điều chỉnh tư thế và giữ khoảng cách an toàn với bạn bên cạnh.',
      ],
    },
    {
      stepNumber: 2,
      stepTitle: GROSS_MOTOR_PE_STANDARD_STEPS[1],
      teacherActivity: [
        exploreAction,
        exploreQuestion,
        exploreTry,
      ],
      childrenActivity: [
        '- Trẻ chú ý quan sát khu vực tập, dụng cụ và thử tư thế ban đầu ở vị trí của mình.',
        isNhaTre
          ? '- Trẻ trả lời ngắn gọn theo hiểu biết của mình và làm thử động tác.'
          : '- Trẻ suy nghĩ, trao đổi và nêu cách thực hiện theo quan sát của bản thân.',
        '- Trẻ thử nghiệm vài động tác ban đầu cẩn thận, giữ khoảng cách không va chạm bạn.',
      ],
    },
    {
      stepNumber: 3,
      stepTitle: GROSS_MOTOR_PE_STANDARD_STEPS[2],
      teacherActivity: [
        `- Cô giới thiệu vận động: ${vdcb}.`,
        '- Cô làm mẫu lần 1 hoàn chỉnh, không giải thích.',
        demoAnalysis,
        '- Mời 1–2 trẻ thực hiện mẫu, cô và các bạn quan sát, nhận xét điểm cần lưu ý.',
      ],
      childrenActivity: [
        `- Trẻ lắng nghe và nhắc lại tên vận động "${vdcb}".`,
        '- Trẻ chăm chú quan sát cô làm mẫu lần 1 trọn vẹn.',
        '- Trẻ quan sát kỹ từng động tác cô phân tích và ghi nhớ cách thực hiện an toàn.',
        '- 1–2 trẻ lên thực hiện mẫu tự tin; cả lớp quan sát, nhận xét nhẹ nhàng cùng cô.',
      ],
    },
    {
      stepNumber: 4,
      stepTitle: GROSS_MOTOR_PE_STANDARD_STEPS[3],
      teacherActivity: [
        practiceL1,
        practiceL2,
        practiceSupport,
        `- Trò chơi vận động: ${tc}.`,
        `- Cách chơi: ${gameSpec.cachChoi}`,
        `- Luật chơi: ${gameSpec.luatChoi}`,
        '- Tổ chức chơi 2–3 lượt, cô quan sát và động viên; dừng ngay khi có dấu hiệu mất an toàn.',
      ],
      childrenActivity: [
        '- Từng trẻ lần lượt thực hiện vận động ở làn của mình, chờ đến lượt khi làn đã trống.',
        '- Hai nhóm tích cực thực hiện, chú ý làm đúng kỹ thuật và bảo đảm an toàn.',
        '- Trẻ còn khó khăn kiên trì tập theo hướng dẫn, hỗ trợ của cô để hoàn thành vận động.',
        `- Trẻ lắng nghe cách chơi, luật chơi trò chơi "${tc}" và tham gia chơi 2–3 lượt vui vẻ, đúng luật, an toàn cùng bạn.`,
      ],
    },
    {
      stepNumber: 5,
      stepTitle: GROSS_MOTOR_PE_STANDARD_STEPS[4],
      teacherActivity: [
        '- Cho trẻ đi nhẹ nhàng, thả lỏng tay chân, hít thở tự nhiên.',
        '+ Hôm nay các con thực hiện vận động gì?',
        '- Cô nhận xét kỹ thuật, sự cố gắng và khả năng phối hợp của trẻ; tuyên dương sự tiến bộ, chuyển hoạt động.',
      ],
      childrenActivity: [
        '- Trẻ đi lại nhẹ nhàng quanh sân, thả lỏng tay chân và hít thở điều hòa.',
        `- Trẻ vui vẻ trả lời tên vận động "${vdcb}" và trò chơi "${tc}".`,
        '- Trẻ lắng nghe nhận xét, vỗ tay tuyên dương sự cố gắng của mình và các bạn, chuyển hoạt động.',
      ],
    },
  ];

  const verifiedYccd = selectVerifiedPEYccd(ageGroup, vdcb, 'hoat-dong-hoc');
  const yccdCodes = verifiedYccd.map((y) => y.code);
  const stageKey = isNhaTre ? 'nha-tre' : 'mau-giao';

  return {
    ...createBaseLessonPlan(
      data,
      fullDisplayName,
      `Âm nhạc (nhịp đếm/nhạc vận động); Ngôn ngữ (gọi tên vận động ${vdcb} và trò chơi ${tc}); Giáo dục an toàn vận động`
    ),
    duration: data.duration || durationDefault,
    domain: 'physical-edu',
    peActivityForm: 'hoat-dong-hoc',
    peSubType: 'van-dong-tho',
    vdcbTitle: vdcb,
    tcTitle: tc,
    objectives: {
      title: 'I. Mục tiêu',
      items: [objKnowledge, objSkill, objAttitude],
      knowledge: [objKnowledge.replace(/^\+\s*/, '- ')],
      skills: [objSkill.replace(/^\+\s*/, '- ')],
      qualities: [
        `- Yêu thương: Biết quan tâm, cổ vũ và phối hợp vui vẻ cùng bạn khi tập ${vdcb.toLowerCase()} và chơi ${tc}.`,
        `- Tự tin: Mạnh dạn thử nghiệm, tự tin thực hiện vận động ${vdcb.toLowerCase()} trước cô và bạn.`,
        `- Trách nhiệm: Chờ đến lượt, tuân thủ hiệu lệnh của cô và giữ an toàn trên sân tập.`,
        `- Trung thực: Thực hiện đúng kỹ thuật, đúng luật chơi "${tc}" không chen lấn xô đẩy.`,
      ],
      competencies: [
        `- Năng lực giao tiếp: Trả lời ngắn gọn, rõ ràng câu hỏi của cô về vận động ${vdcb.toLowerCase()} và trao đổi với bạn.`,
        `- Năng lực hợp tác: Phối hợp nhịp nhàng cùng bạn theo nhóm và trong trò chơi vận động "${tc}".`,
        `- Năng lực tự lực: Chủ động thực hiện vận động theo đúng lượt và tự chỉnh trang phục gọn gàng.`,
        `- Năng lực giải quyết vấn đề và sáng tạo: Thử nghiệm, điều chỉnh tư thế tay chân để thực hiện ${vdcb.toLowerCase()} hiệu quả và an toàn.`,
        `- Năng lực thích ứng: Tuân thủ hiệu lệnh, giữ khoảng cách an toàn và thích ứng tốt với nhịp vận động – hồi tĩnh.`,
      ],
      vietnameseEnhancement: [
        `- Nghe hiểu và gọi đúng tên vận động "${vdcb}" và trò chơi "${tc}".`,
      ],
      yccdCodes,
    },
    preparation: {
      teacherItems: teacherPrepItems,
      childrenItems: childPrepItems,
      parentCoordination: [],
    },
    procedure: {
      title: 'III. Tiến hành hoạt động',
      steps,
    },
    safetyConditions: [...PE_SAFETY_STANDARDS.checklistByStage[stageKey]],
    inclusiveAdjustments: [...PE_INCLUSIVE_UDL_ADJUSTMENTS.byNeed.slice(0, 3)],
    observationCriteria: [...PE_ASSESSMENT_BY_STAGE[stageKey].criteria],
    evaluationNotes: [
      `- Kỹ thuật vận động: Ghi nhận mức độ thực hiện ${vdcb.toLowerCase()} của trẻ và điểm cần củng cố.`,
      `- An toàn và phối hợp: Ghi nhận ý thức chờ đến lượt, phối hợp nhóm và trẻ cần hỗ trợ thêm ở hoạt động sau.`,
    ],
  };
}

/**
 * SOẠN GIÁO ÁN THỂ CHẤT DÀNH RIÊNG CHO NHÀ TRẺ (3–12, 12–18, 18–24, 24–36 THÁNG)
 * Tuân thủ nghiêm ngặt Chuyên đề 3 (MD3), QĐ 388/QĐ-BGDĐT, Chuyên đề 5 (An toàn) và Chuyên đề 6 (Hòa nhập UDL).
 * - Hoạt động học: Cấu trúc 3 phần chuẩn (Phần 1. Khởi động – Phần 2. Trọng động [BTPTC, VĐCB, TCVĐ] – Phần 3. Hồi tĩnh).
 * - Hoạt động chơi: Cấu trúc 4 bước chuẩn Chuyên đề 3.
 * - Tích hợp sinh hoạt hằng ngày: Cấu trúc 3 phần chuẩn Chuyên đề 3.
 * Tuyệt đối KHÔNG áp đặt quy trình 5 bước khám phá – tự thảo luận kỹ thuật của Mẫu giáo cho trẻ Nhà trẻ.
 */
export function synthesizeNhaTreTheChatLessonPlan(data: any): LessonPlan {
  if (isFineMotorPhysicalEducationLesson(data)) {
    return synthesizeFineMotorTheChatLessonPlan(data);
  }
  if (isGrossMotorMovementPELesson(data)) {
    return synthesizeGrossMotorTheChatLessonPlan(data);
  }
  const lessonName = cleanText(data.lessonName || 'Đi trong đường hẹp');
  const peForm: PEActivityForm = data.peActivityForm || 'hoat-dong-hoc';
  const profile = detectPEAgeProfile(data.ageGroup);
  const cfg = getPEMovementConfig(lessonName, data.mainTheme, data.ageGroup);
  const verifiedYccd = selectVerifiedPEYccd(data.ageGroup, lessonName, peForm);
  const yccdCodes = verifiedYccd.map((y) => y.code);
  const stepTitles = getPEProcedureSteps(data.ageGroup, peForm);

  const isInfant = profile.ageGroup === '3-12-thang';
  const isEarlyToddler = profile.ageGroup === '12-18-thang';
  const is2436 = profile.ageGroup === '24-36-thang';

  const groupFormText = isInfant
    ? 'từng trẻ (1 cô – 1 trẻ) hoặc nhóm nhỏ 2–3 trẻ trên thảm xốp mềm'
    : isEarlyToddler
    ? 'cá nhân kết hợp nhóm nhỏ 2–4 trẻ, cô trực tiếp đứng sát dìu đỡ'
    : is2436
    ? 'nhóm nhỏ 4–6 trẻ luân phiên liên tục, mỗi trẻ thực hiện 2–3 lần công bằng'
    : 'cá nhân kết hợp nhóm nhỏ 3–5 trẻ, mỗi trẻ thực hiện 2–3 lần nhẹ nhàng';

  const ageSupportText = isInfant
    ? 'Cô chạm nhẹ âu yếm, dùng đồ chơi phát âm thanh thu hút ánh nhìn, đỡ nhẹ hông/vai giúp trẻ hoàn thành vận động theo mốc tháng tuổi; tuyệt đối không ép buộc.'
    : isEarlyToddler
    ? 'Cô nói câu ngắn 2–4 từ ấm áp, làm mẫu chậm rõ từng cử động và dìu tay hỗ trợ những trẻ bước đi còn chập chững.'
    : is2436
    ? 'Cô làm mẫu trực quan ngắn gọn, bố trí 2 vạch mức (mức gần cho trẻ cần hỗ trợ và mức chuẩn 1,2m cho trẻ vững) để mọi trẻ đều tự tin thành công.'
    : 'Cô làm mẫu trực quan rõ ràng, khích lệ bằng lời nói ấm áp, đứng gần bảo hiểm an toàn và cầm tay hỗ trợ trẻ còn nhút nhát.';

  let steps: LessonActivityStep[] = [];

  if (peForm === 'hoat-dong-choi') {
    steps = [
      {
        stepNumber: 1,
        stepTitle: stepTitles[0],
        teacherActivity: [
          `- Cô kiểm tra sức khỏe, trang phục gọn nhẹ và rà soát mặt thảm/sân chơi mềm, sạch, không có vật nhỏ gây nguy hiểm.`,
          `- Cô nở nụ cười ấm áp, dùng âm thanh vui tai/bài hát ngắn "${cfg.warmupSong}" thu hút trẻ đến khu vực vận động: + "Bé ngoan ơi, mình cùng chơi vui với ${lessonName.toLowerCase()} nhé!"`,
          `- Cô cùng trẻ khởi động nhẹ đôi tay, đôi chân bằng vài động tác bắt chước quen thuộc (vẫy tay, lắc lư, bước nhẹ).`,
        ],
        childrenActivity: [
          `- Trẻ thoải mái, vui vẻ lại gần cô và hưởng ứng nụ cười của cô.`,
          `- Trẻ chú ý nhìn, lắng nghe âm thanh vui tai và mỉm cười thích thú.`,
          `- Trẻ bắt chước vẫy tay, nhún nhảy nhẹ nhàng cùng cô.`,
        ],
      },
      {
        stepNumber: 2,
        stepTitle: stepTitles[1],
        teacherActivity: [
          `- Cô giới thiệu dụng cụ vận động mềm, an toàn (${cfg.diagramEquipment}) cho trẻ sờ, cầm nắm và làm quen bằng đa giác quan.`,
          `- Cô làm mẫu trực quan thao tác gắn với "${lessonName}" thật chậm, rõ ràng và mời trẻ chơi theo hình thức ${groupFormText}.`,
          `- ${ageSupportText}`,
        ],
        childrenActivity: [
          `- Trẻ tò mò chạm tay, cầm nắm đồ chơi mềm và gọi tên ngắn theo cô.`,
          `- Trẻ chăm chú nhìn cô làm mẫu và hào hứng tham gia chơi thử 2–3 lần.`,
          `- Trẻ vui vẻ thực hiện vận động với sự khích lệ, dìu đỡ gần gũi của cô.`,
        ],
      },
      {
        stepNumber: 3,
        stepTitle: stepTitles[2],
        teacherActivity: [
          `- Khi trẻ đã quen nhịp chơi, cô mở rộng nhẹ tình huống chơi (đổi vị trí đồ chơi, thêm rổ màu sắc hoặc rủ thêm 1–2 bạn chơi cạnh nhau) vừa sức với độ tuổi ${profile.shortLabel}.`,
          `- Cô tương tác bằng câu ngắn gần gũi: + "Con mang bóng vào rổ nào!", + "Giỏi quá, mình làm lại một lần nữa nhé!"`,
          `- Cô quan sát sát sắc mặt, nhịp thở của trẻ; dừng nghỉ linh hoạt nếu thấy trẻ mệt, không tạo áp lực thắng thua.`,
        ],
        childrenActivity: [
          `- Trẻ hào hứng chơi tiếp theo gợi ý mới của cô, thích thú khi hoàn thành.`,
          `- Trẻ đáp lại bằng nụ cười, tiếng nói ngắn hoặc cử chỉ thân thiện với bạn bên cạnh.`,
          `- Trẻ vận động vui tươi, an toàn và thoải mái.`,
        ],
      },
      {
        stepNumber: 4,
        stepTitle: stepTitles[3],
        teacherActivity: [
          `- Cô mở nhạc êm dịu, cùng trẻ đi nhẹ nhàng hoặc vẫy tay thả lỏng cơ thể thư giãn.`,
          `- Cô ôm ấp, vỗ tay khen ngợi cảm xúc tích cực và sự cố gắng của từng trẻ (không so sánh, không xếp loại).`,
          `- Cô hướng dẫn trẻ cùng bỏ đồ chơi vào rổ, lau mồ hôi, rửa tay sạch và uống nước ấm.`,
        ],
        childrenActivity: [
          `- Trẻ thả lỏng tay chân, hít thở nhẹ nhàng theo điệu nhạc êm.`,
          `- Trẻ tươi cười, vỗ tay vui vẻ khi được cô khen.`,
          `- Trẻ cầm đồ chơi bỏ vào rổ cùng cô và đi rửa tay.`,
        ],
      },
    ];
  } else if (peForm === 'sinh-hoat-hang-ngay') {
    steps = [
      {
        stepNumber: 1,
        stepTitle: stepTitles[0],
        teacherActivity: [
          `- Đón trẻ niềm nở, âu yếm, trao đổi nhanh với phụ huynh về tình trạng sức khỏe, giấc ngủ và bữa sáng của trẻ.`,
          `- Tổ chức thể dục sáng ngắn gọn (3–5 phút) phù hợp lứa tuổi ${profile.shortLabel} trên nền nhạc "${cfg.warmupSong}": các động tác vươn tay, nghiêng người, nhún chân nhẹ nhàng dễ bắt chước.`,
          `- Kiểm tra trang phục gọn gàng, giày dép mềm và không gian sàn tập sạch, không trơn trượt.`,
        ],
        childrenActivity: [
          `- Trẻ vui vẻ chào cô, cảm thấy an toàn và gắn bó khi vào nhóm lớp.`,
          `- Trẻ hào hứng bắt chước các động tác thể dục sáng nhẹ nhàng theo cô.`,
          `- Trẻ thoải mái, sẵn sàng cho các hoạt động chăm sóc và vận động trong ngày.`,
        ],
      },
      {
        stepNumber: 2,
        stepTitle: stepTitles[1],
        teacherActivity: [
          `- Tích hợp vận động "${lessonName}" vào giờ chơi ngoài trời/hoạt động góc theo hình thức ${groupFormText}, kết hợp phương pháp chăm sóc đáp ứng (dành thời gian – chạm – giao tiếp – dạy).`,
          `- ${ageSupportText}`,
          `- Lồng ghép rèn kỹ năng tự phục vụ và vệ sinh phù hợp độ tuổi (rửa tay trước khi ăn và sau vận động, tự cầm cốc uống nước/tự xúc ăn có cô hỗ trợ, cất đồ chơi vào rổ).`,
        ],
        childrenActivity: [
          `- Trẻ vui vẻ thực hiện vận động "${lessonName}" nhẹ nhàng, tự nhiên trong quá trình chơi.`,
          `- Trẻ tương tác tích cực với cô bằng ánh mắt, cử chỉ và lời nói ngắn.`,
          `- Trẻ thực hiện thao tác rửa tay, uống nước và cất đồ chơi với sự hướng dẫn của cô.`,
        ],
      },
      {
        stepNumber: 3,
        stepTitle: stepTitles[2],
        teacherActivity: [
          `- Cho trẻ thả lỏng nhẹ nhàng, lau mồ hôi, uống nước ấm và chuyển sang hoạt động tĩnh (nghe nhạc ru, xem tranh mềm).`,
          `- Quan sát và ghi chép ngắn 3 nội dung theo Chuyên đề 3: tình trạng sức khỏe, trạng thái cảm xúc và biểu hiện kỹ năng vận động của từng trẻ.`,
          `- Trao đổi tích cực với phụ huynh lúc đón trẻ về mức độ hứng thú và thói quen vận động – ăn – ngủ trong ngày.`,
        ],
        childrenActivity: [
          `- Trẻ thư giãn, hít thở đều và nghỉ ngơi thoải mái.`,
          `- Trẻ vui vẻ, hợp tác với cô trong các hoạt động chuyển tiếp.`,
          `- Trẻ tươi cười gặp bố mẹ và vẫy tay chào cô.`,
        ],
      },
    ];
  } else {
    // HOẠT ĐỘNG HỌC THỂ CHẤT NHÀ TRẺ: CẤU TRÚC 3 PHẦN CHUẨN CHUYÊN ĐỀ 3 (TR. 39–40)
    steps = [
      {
        stepNumber: 1,
        stepTitle: stepTitles[0],
        teacherActivity: [
          `- Cô rà soát nhanh sân/thảm tập sạch, phẳng, chống trơn trượt; kiểm tra trang phục gọn nhẹ và tình trạng sức khỏe của từng trẻ.`,
          `- Cô thu hút sự chú ý bằng giọng nói ấm áp và bài hát quen thuộc "${cfg.warmupSong}": + "${isInfant ? 'Bé yêu ơi, mình cùng nghe nhạc vui và vẫy tay với cô nào!' : `Các bé ngoan ơi, mình cùng đi chơi nhẹ nhàng theo nhạc với cô nhé!`}"`,
          `- ${isInfant ? 'Cô bế đỡ/ngồi cùng trẻ trên thảm xốp mềm, cho trẻ co duỗi tay chân, lắc lư người nhẹ nhàng theo nhịp nhạc tạo tâm thế vui vẻ.' : 'Cô cùng trẻ đi vòng tròn kết hợp các kiểu đi đơn giản (đi thường – đi chậm – bước nhỏ – dừng lại), thời gian ngắn 1–2 phút giúp cơ thể nóng ấm tự nhiên.'}`,
        ],
        childrenActivity: [
          `- Trẻ thoải mái, vui vẻ ngồi/đứng gần cô trong không gian an toàn.`,
          `- Trẻ chú ý nhìn cô, mỉm cười hưởng ứng theo giai điệu bài hát.`,
          `- ${isInfant ? 'Trẻ vui thích đạp chân, với tay và lắc lư nhẹ theo nhịp cô hỗ trợ.' : 'Trẻ đi nhẹ nhàng, bắt chước động tác theo cô một cách hứng thú.'}`,
        ],
      },
      {
        stepNumber: 2,
        stepTitle: stepTitles[1],
        teacherActivity: [
          `a. Bài tập phát triển chung (BTPTC):`,
          `- Cô cho trẻ tập các động tác đơn giản gắn hình ảnh bắt chước trên nền nhạc "${cfg.btptcSong}" (mỗi động tác 2 lần x 2–4 nhịp, ưu tiên nhóm cơ bổ trợ cho "${lessonName}"):`,
          `  + Động tác tay: Giơ hai tay lên cao vẫy như chim bay/bông hoa nở, rồi hạ xuống nhẹ nhàng.`,
          `  + Động tác bụng – lưng: ${isInfant ? 'Ngồi vững nghiêng người nhẹ sang trái – phải có cô đỡ.' : 'Cúi người chạm đầu gối như nhặt quả, rồi đứng thẳng lên.'}`,
          `  + Động tác chân: ${isInfant ? 'Đạp chân luân phiên trên thảm mềm theo nhịp đếm êm ái.' : 'Ngồi xổm đứng lên nhẹ nhàng (hoặc nhún gối theo nhịp).'}`,
          `b. Vận động cơ bản (VĐCB): ${lessonName}`,
          `- Cô giới thiệu ngắn gọn tên vận động gắn với đồ dùng trực quan (${cfg.diagramEquipment}): + "Các con nhìn xem cô làm mẫu nhé!"`,
          `- Cô làm mẫu trực quan rõ ràng 2 lần: lần 1 làm trọn vẹn chậm rãi; lần 2 vừa làm vừa nói câu ngắn 2–4 từ dễ nhớ về tư thế an toàn.`,
          `- Cô tổ chức cho trẻ thực hiện theo hình thức ${groupFormText} (mỗi trẻ thực hiện tối thiểu 2–3 lần công bằng, vừa sức).`,
          `- ${ageSupportText}`,
          `c. Trò chơi vận động (TCVĐ): ${cfg.gameName}`,
          `- Cô giới thiệu trò chơi với luật rất đơn giản, dễ hiểu; mọi trẻ đều được tham gia vui vẻ, không gây quá sức và không đặt nặng thắng thua.`,
          `- Cô cùng chơi với trẻ 2–3 lượt nhẹ nhàng, kịp thời khen ngợi từng trẻ bằng lời nói ấm áp và cái vỗ tay khích lệ.`,
        ],
        childrenActivity: [
          `- Trẻ nhìn cô và bắt chước tập các động tác BTPTC vui vẻ, vừa sức.`,
          `- Trẻ chú ý quan sát cô làm mẫu vận động "${lessonName}".`,
          `- Từng trẻ hoặc nhóm nhỏ hào hứng lên thực hiện vận động "${lessonName}" 2–3 lần theo khả năng với sự dìu đỡ, khích lệ của cô.`,
          `- Trẻ bập bẹ/nói từ ngắn gọi tên vận động hoặc đồ dùng cùng cô.`,
          `- Trẻ vui vẻ tham gia trò chơi vận động "${cfg.gameName}" cùng cô và bạn trong không khí thoải mái, không căng thẳng.`,
        ],
      },
      {
        stepNumber: 3,
        stepTitle: stepTitles[2],
        teacherActivity: [
          `- Cô bật nhạc không lời êm dịu, cho trẻ ${isInfant ? 'nằm/ngồi thư giãn trên thảm mềm, cô vuốt nhẹ tay chân giúp trẻ thả lỏng' : 'đi lại nhẹ nhàng 1–2 vòng quanh lớp, vẫy tay như lá rơi, hít thở sâu ổn định nhịp thở'}.`,
          `- Cô trò chuyện âu yếm, ôm và khen ngợi sự cố gắng của từng trẻ (tuyệt đối không xếp loại hay so sánh trẻ).`,
          `- Cô hướng dẫn trẻ cùng cất đồ dùng gọn gàng, lau mồ hôi, rửa tay sạch sẽ và uống nước ấm.`,
        ],
        childrenActivity: [
          `- Trẻ thả lỏng cơ thể nhẹ nhàng, nhịp thở dần ổn định trong điệu nhạc êm.`,
          `- Trẻ tươi cười, vỗ tay vui vẻ đón nhận lời khen và cử chỉ âu yếm của cô.`,
          `- Trẻ cầm đồ chơi cất vào rổ cùng cô, lau mồ hôi và rửa tay sạch sẽ.`,
        ],
      },
    ];
  }

  return {
    ...createBaseLessonPlan(
      data,
      lessonName,
      `Ngôn ngữ (nghe hiểu câu ngắn, gọi tên vận động và đồ chơi); Nghệ thuật (vận động nhẹ theo nhạc "${cfg.warmupSong}"); Chăm sóc sức khỏe và an toàn`
    ),
    duration: data.duration || profile.durationRange,
    domain: 'physical-edu',
    peActivityForm: peForm,
    objectives: {
      title: 'I. MỤC TIÊU',
      knowledge: [
        `- Trẻ nhận biết và gọi tên ngắn gọn vận động "${lessonName}" cùng đồ dùng quen thuộc (${cfg.diagramEquipment}) phù hợp lứa tuổi ${profile.shortLabel}.`,
        `- Trẻ bước đầu cảm nhận và nhận ra cách thực hiện động tác an toàn theo làm mẫu trực quan của cô.`,
      ],
      skills: [
        `- Rèn kỹ năng thực hiện vận động "${lessonName}" phù hợp khả năng từng trẻ (tự thực hiện hoặc thực hiện với sự hỗ trợ, dìu đỡ của cô).`,
        `- Phát triển phối hợp vận động cơ thể, khả năng giữ thăng bằng ban đầu và phản xạ linh hoạt khi tham gia trò chơi vận động nhẹ nhàng.`,
      ],
      qualities: [
        `- Yêu thương: Cảm thấy gần gũi, tin cậy cô giáo, vui vẻ tương tác và biết thân thiện khi chơi cạnh bạn.`,
        `- Tôn trọng: Biết lắng nghe hiệu lệnh nhẹ nhàng của cô, chờ đến lượt khi lên tập cùng bạn.`,
        `- Trung thực: Hồn nhiên bộc lộ cảm xúc, thực hiện theo khả năng thật của bản thân và báo khi mệt hoặc khó chịu.`,
        `- Trách nhiệm: Bước đầu biết giữ an toàn không xô đẩy bạn và cùng cô thu dọn đồ chơi vào rổ sau khi tập.`,
      ],
      competencies: [
        `- Năng lực giao tiếp: Giao tiếp bằng ánh mắt, cử chỉ và lời nói ngắn (2–4 từ) khi hưởng ứng lời gọi, câu hỏi và khích lệ của cô về "${lessonName}".`,
        `- Năng lực hợp tác: Vui vẻ chơi cạnh bạn và phối hợp đơn giản cùng cô, bạn trong trò chơi vận động "${cfg.gameName}".`,
        `- Năng lực tự lực: Cố gắng tự thực hiện vận động "${lessonName}" theo khả năng với sự hỗ trợ giảm dần của cô và tự cất đồ chơi.`,
        `- Năng lực giải quyết vấn đề và sáng tạo: Tò mò thử nghiệm cách di chuyển, cầm nắm và thao tác với dụng cụ mềm an toàn.`,
        `- Năng lực thích ứng: Thích nghi vui vẻ với không gian tập luyện, nhịp điệu âm nhạc và sự chuyển tiếp giữa vận động – nghỉ ngơi.`,
      ],
      vietnameseEnhancement: [
        `- Tăng cường nghe – nói từ ngắn trực tiếp gắn với bài "${lessonName}" (tên vận động, tên đồ dùng, từ chỉ hành động: đi, bò, lăn, ném, bật, cất đồ chơi).`,
        `- Cô nói chậm, phát âm rõ ràng, lặp lại tự nhiên kết hợp cử chỉ minh họa để trẻ dễ hiểu và bắt chước nói theo.`,
      ],
      yccdCodes,
    },
    preparation: {
      teacherItems: [
        `- Mặt sàn/thảm xốp mềm sạch sẽ, bằng phẳng, chống trơn trượt, không có góc nhọn hay vật nhỏ gây nguy hiểm.`,
        `- Dụng cụ vận động mềm, nhẹ, an toàn đã vệ sinh sạch: ${cfg.diagramEquipment}.`,
        `- Loa nhạc bài "${cfg.warmupSong}", "${cfg.btptcSong}" và nhạc không lời êm dịu cho phần hồi tĩnh; khăn lau mồ hôi và nước ấm cho trẻ.`,
      ],
      childrenItems: [
        `- Trang phục gọn nhẹ, thấm hút mồ hôi, đi tất chống trượt hoặc chân trần sạch trên thảm xốp an toàn.`,
        `- Sức khỏe ổn định, tâm thế thoải mái, vui vẻ sẵn sàng tham gia chơi – tập cùng cô.`,
      ],
      parentCoordination: [
        `- Phụ huynh cho trẻ mặc trang phục thoải mái, thông báo tình trạng sức khỏe buổi sáng cho cô giáo và khuyến khích trẻ vận động nhẹ an toàn tại nhà.`,
      ],
    },
    procedure: {
      title: 'III. TIẾN HÀNH',
      steps,
    },
    safetyConditions: [...PE_SAFETY_STANDARDS.checklistByStage['nha-tre']],
    inclusiveAdjustments: [...PE_INCLUSIVE_UDL_ADJUSTMENTS.byNeed.slice(0, 4)],
    observationCriteria: [...PE_ASSESSMENT_BY_STAGE['nha-tre'].criteria],
    evaluationNotes: [
      `- Sức khỏe & cảm xúc: Trẻ tham gia vui vẻ, thoải mái, không có dấu hiệu mệt mỏi; bảo đảm an toàn tuyệt đối.`,
      `- Biểu hiện vận động: Ghi nhận mức độ thực hiện của từng trẻ (tự thực hiện / cần cô hỗ trợ) để điều chỉnh linh hoạt cường độ ở hoạt động sau.`,
      `- Lưu ý Chuyên đề 3: Không xếp loại, không so sánh trẻ; ưu tiên khích lệ từng tiến bộ nhỏ.`,
    ],
  };
}

export function synthesizeTheChatLessonPlan(data: any): LessonPlan {
  // Đề tài Vận động tinh cho các độ tuổi 2, 3, 4, 5 tuổi -> áp dụng mẫu chuẩn Vận động tinh
  if (isFineMotorPhysicalEducationLesson(data)) {
    return synthesizeFineMotorTheChatLessonPlan(data);
  }
  // Đề tài Vận động cơ bản (VĐCB + TC) cho các độ tuổi từ 18 tháng đến 5–6 tuổi -> áp dụng mẫu chuẩn VĐCB + TC
  if (isGrossMotorMovementPELesson(data)) {
    return synthesizeGrossMotorTheChatLessonPlan(data);
  }
  // TÁCH BIỆT TUYỆT ĐỐI NHÀ TRẺ (CHUYÊN ĐỀ 3) VÀ MẪU GIÁO (CHUYÊN ĐỀ 4)
  if (isNhaTreAgeGroup(data?.ageGroup)) {
    return synthesizeNhaTreTheChatLessonPlan(data);
  }

  const lessonName = cleanText(data.lessonName || 'Bật tại chỗ');
  const peForm: PEActivityForm = data.peActivityForm || 'hoat-dong-hoc';
  const profile = detectPEAgeProfile(data.ageGroup, data.ghepType);
  const cfg = getPEMovementConfig(lessonName, data.mainTheme, data.ageGroup);
  const verifiedYccd = selectVerifiedPEYccd(data.ageGroup, lessonName, peForm);
  const yccdCodes = verifiedYccd.map((y) => y.code);
  const stepTitles = getPEProcedureSteps(data.ageGroup, peForm);

  const isMG34 = profile.ageGroup === '3-4-tuoi';
  const isMG56 = profile.ageGroup === '5-6-tuoi';

  const challengeLevelsText = isMG34
    ? '2 mức thử thách phù hợp (Mức 1: khoảng cách ngắn/vật cản thấp dễ thực hiện; Mức 2: khoảng cách chuẩn của độ tuổi 3–4 tuổi)'
    : isMG56
    ? '3 mức thử thách cá thể hóa (Mức 1: cự ly cơ bản để củng cố tư thế; Mức 2: cự ly chuẩn 5–6 tuổi theo QĐ 388; Mức 3: cự ly mở rộng hoặc kết hợp chướng ngại vật nâng cao)'
    : '2–3 mức thử thách cá thể hóa (Mức cơ bản – Mức chuẩn 4–5 tuổi – Mức nâng cao nhẹ về khoảng cách/kích cỡ dụng cụ)';

  const situationPrompt = `Cô đưa ra tình huống thực tế gắn trực tiếp với đề tài "${lessonName}" trong chủ đề "${data.mainTheme || 'sinh hoạt hằng ngày'}": + "Hôm nay lớp mình cần hoàn thành nhiệm vụ ${lessonName.toLowerCase()} để vượt qua chặng đường thử thách trong sân chơi. Theo các con, làm thế nào để thực hiện ${lessonName.toLowerCase()} vừa hiệu quả lại vừa an toàn?"`;

  let steps: LessonActivityStep[] = [];

  if (peForm === 'hoat-dong-choi') {
    steps = [
      {
        stepNumber: 1,
        stepTitle: stepTitles[0],
        teacherActivity: [
          `- Cô kiểm tra sân chơi bằng phẳng, khô ráo, dụng cụ chắc chắn; kiểm tra trang phục, giày dép và sức khỏe của trẻ.`,
          `- Cho trẻ đi, chạy nhẹ kết hợp xoay các khớp tay, chân, vai theo nhạc "${cfg.warmupSong}" để làm nóng cơ thể.`,
          `- Cô giới thiệu các khu vực học liệu mở (${cfg.diagramEquipment}, vòng, bóng, vạch màu) và khơi gợi ý tưởng chơi gắn với "${lessonName}": + "Với những dụng cụ này, các con muốn cùng nhau chơi trò vận động gì để rèn luyện ${lessonName.toLowerCase()}?"`,
        ],
        childrenActivity: [
          `- Trẻ chỉnh đốn trang phục, giày dép gọn gàng và báo cáo sức khỏe với cô.`,
          `- Trẻ hào hứng đi, chạy nhẹ và khởi động các khớp nhịp nhàng theo nhạc.`,
          `- Trẻ quan sát học liệu mở và sôi nổi nêu ý tưởng trò chơi vận động của mình.`,
        ],
      },
      {
        stepNumber: 2,
        stepTitle: stepTitles[1],
        teacherActivity: [
          `- Cô gợi mở để trẻ tự lập nhóm chơi (3–5 trẻ/nhóm), tự chọn dụng cụ và thống nhất cách chơi, thứ tự lượt chơi.`,
          `- Cô cùng trẻ nhắc lại quy tắc bảo đảm an toàn trên sân (giữ khoảng cách giữa các bạn, không xô đẩy, dừng lại ngay khi nghe tín hiệu còi/xắc xô).`,
        ],
        childrenActivity: [
          `- Trẻ tự phân nhóm, thảo thuận lựa chọn dụng cụ và cách chơi theo ý thích.`,
          `- Trẻ đồng thuận quy tắc an toàn và sẵn sàng bước vào khu vực chơi.`,
        ],
      },
      {
        stepNumber: 3,
        stepTitle: stepTitles[2],
        teacherActivity: [
          `- Cô tổ chức cho các nhóm chủ động thực hiện hoạt động chơi vận động gắn với "${lessonName}" với ${challengeLevelsText}.`,
          `- Cô di chuyển bao quát toàn sân, quan sát quá trình chơi, hỗ trợ theo mức độ (scaffolding) khi trẻ gặp khó khăn và khích lệ tinh thần hợp tác.`,
        ],
        childrenActivity: [
          `- Trẻ tích cực chơi vận động theo kế hoạch nhóm, chủ động chọn mức độ phù hợp và tự điều chỉnh động tác.`,
          `- Trẻ biết chờ đến lượt, cổ vũ và hỗ trợ bạn trong nhóm cùng hoàn thành lượt chơi.`,
        ],
      },
      {
        stepNumber: 4,
        stepTitle: stepTitles[3],
        teacherActivity: [
          `- Dựa trên quan sát thực tế, cô gợi mở trẻ mở rộng trò chơi (kết nối 2 nhóm chơi, thay đổi khoảng cách/độ cao thử thách hoặc sáng tạo thêm chặng vận động phụ).`,
          `- Cô bảo đảm cường độ vận động vừa sức, không đặt nặng thắng thua và giữ an toàn tuyệt đối.`,
        ],
        childrenActivity: [
          `- Trẻ hào hứng thử nghiệm biến thể mới của trò chơi, phối hợp linh hoạt với nhiều bạn hơn.`,
          `- Trẻ chơi sôi nổi, trung thực theo luật đã thỏa thuận.`,
        ],
      },
      {
        stepNumber: 5,
        stepTitle: stepTitles[4],
        teacherActivity: [
          `- Cô mở nhạc êm dịu cho trẻ đi nhẹ nhàng 1–2 vòng quanh sân, hít thở sâu, thả lỏng tay vai chân hồi tĩnh.`,
          `- Cô mời trẻ chia sẻ cảm xúc, cách chơi sáng tạo của nhóm và nhận xét tích cực về sự hợp tác của bạn.`,
          `- Cô ghi nhận sự tiến bộ của cả lớp, cùng trẻ thu dọn dụng cụ gọn gàng, nhắc lau mồ hôi, rửa tay và uống nước.`,
        ],
        childrenActivity: [
          `- Trẻ đi nhẹ nhàng, hít thở sâu và thả lỏng cơ thể theo nhạc.`,
          `- Trẻ tự tin chia sẻ trải nghiệm chơi và khen ngợi bạn bè.`,
          `- Trẻ tự giác thu dọn đồ dùng, rửa tay sạch sẽ.`,
        ],
      },
    ];
  } else if (peForm === 'sinh-hoat-hang-ngay') {
    steps = [
      {
        stepNumber: 1,
        stepTitle: stepTitles[0],
        teacherActivity: [
          `- Đón trẻ, thăm hỏi sức khỏe và kiểm tra trang phục, giày dép an toàn.`,
          `- Tổ chức thể dục sáng linh hoạt theo nhạc "${cfg.warmupSong}" kết hợp mô phỏng động tác tự nhiên (đủ nhóm cơ tay, chân, bụng/lườn, bật) tạo năng lượng tích cực đầu ngày.`,
        ],
        childrenActivity: [
          `- Trẻ vui vẻ chào cô, chào bạn và tự cất đồ dùng cá nhân gọn gàng.`,
          `- Trẻ tập thể dục sáng đều đặn, hào hứng cùng cả lớp.`,
        ],
      },
      {
        stepNumber: 2,
        stepTitle: stepTitles[1],
        teacherActivity: [
          `- Trong hoạt động ngoài trời, cô tổ chức rèn luyện vận động "${lessonName}" dưới hình thức trải nghiệm nhẹ với ${challengeLevelsText}.`,
          `- Tổ chức trò chơi vận động "${cfg.gameName}" và chơi tự do với thiết bị sân trường; cô giám sát chặt khoảng cách và độ an toàn thiết bị.`,
        ],
        childrenActivity: [
          `- Trẻ chủ động tham gia trải nghiệm "${lessonName}" và chọn mức thử thách vừa sức.`,
          `- Trẻ chơi trò chơi vận động đoàn kết, tuân thủ quy tắc an toàn sân trường.`,
        ],
      },
      {
        stepNumber: 3,
        stepTitle: stepTitles[2],
        teacherActivity: [
          `- Hướng dẫn trẻ thực hành rửa tay 6 bước bằng xà phòng sau vận động và trước bữa ăn; trò chuyện ngắn về mối liên hệ giữa luyện tập thể dục, ăn đa dạng nhóm chất và uống đủ nước.`,
          `- Rèn kỹ năng tự phục vụ trong ăn uống, vệ sinh và đi ngủ đúng giờ.`,
        ],
        childrenActivity: [
          `- Trẻ tự giác rửa tay đúng quy trình, ăn uống văn minh và uống đủ nước.`,
          `- Trẻ thực hành tự phục vụ gọn gàng trong giờ ăn và giờ ngủ.`,
        ],
      },
      {
        stepNumber: 4,
        stepTitle: stepTitles[3],
        teacherActivity: [
          `- Sau giờ ngủ trưa, cho trẻ vận động nhẹ đánh thức cơ thể và ôn tập lại kỹ năng "${lessonName}" bằng trò chơi nhẹ nhàng.`,
          `- Đưa ra 1 tình huống nhỏ giúp trẻ nhận diện và thực hành quy tắc bảo đảm an toàn khi chạy nhảy, vận động.`,
        ],
        childrenActivity: [
          `- Trẻ vận động nhẹ tươi tỉnh, hào hứng ôn lại kỹ năng vận động đã học.`,
          `- Trẻ nêu được cách giữ an toàn cho bản thân và bạn khi vui chơi.`,
        ],
      },
      {
        stepNumber: 5,
        stepTitle: stepTitles[4],
        teacherActivity: [
          `- Cho trẻ thả lỏng nhẹ, tự chia sẻ 1 việc tốt hoặc kỹ năng vận động con làm tốt trong ngày.`,
          `- Cô ghi nhận quá trình phát triển thể chất của trẻ và trao đổi với phụ huynh về chế độ vận động – dinh dưỡng – sức khỏe tại nhà.`,
        ],
        childrenActivity: [
          `- Trẻ tự tin chia sẻ với cô và bạn về những trải nghiệm vận động trong ngày.`,
          `- Trẻ vui vẻ thu dọn đồ dùng, chào cô và ra về cùng bố mẹ.`,
        ],
      },
    ];
  } else {
    // HOẠT ĐỘNG HỌC GDTC MẪU GIÁO: 5 BƯỚC TIẾP CẬN NĂNG LỰC CHUẨN CHUYÊN ĐỀ 4 (TR. 48–52)
    const op = generateCreativeOpening(data, 'pe');
    const customLead = (op.teacherActivity && op.teacherActivity.length > 0)
      ? op.teacherActivity[0]
      : cfg.warmupLeadIn;

    steps = [
      {
        stepNumber: 1,
        stepTitle: stepTitles[0],
        teacherActivity: [
          `- Cô kiểm tra sân tập bằng phẳng, khô ráo, dụng cụ chắc chắn; kiểm tra trang phục thể thao, giày dép quai hậu và thăm hỏi sức khỏe của từng trẻ.`,
          customLead,
          `- Cô cho trẻ đi, chạy kết hợp các kiểu đi (đi thường -> đi bằng mũi bàn chân -> đi bằng gót chân -> đi khom lưng -> chạy chậm -> chạy nhanh dần -> chạy chậm -> đi thường hít thở sâu) và khởi động các khớp cổ tay, cổ chân, vai, gối theo nhạc bài "${cfg.warmupSong}".`,
          `- ${situationPrompt}`,
          `- Cô khuyến khích trẻ nêu ý kiến ban đầu (chưa vội giới thiệu hay áp đặt cách làm mẫu ngay).`,
        ],
        childrenActivity: [
          `- Trẻ chỉnh đốn trang phục, kiểm tra giày dép gọn gàng và báo cáo tình trạng sức khỏe.`,
          `- Trẻ hào hứng lắng nghe, hưởng ứng không khí sôi nổi của giờ học.`,
          `- Trẻ đi, chạy nhịp nhàng kết hợp các kiểu đi và khởi động kỹ các khớp theo nhạc.`,
          `- Trẻ quan sát tình huống, trao đổi nhanh với cô và bạn, mạnh dạn đề xuất những cách thực hiện ban đầu của mình.`,
        ],
      },
      {
        stepNumber: 2,
        stepTitle: stepTitles[1],
        teacherActivity: [
          `a. Bài tập phát triển chung (BTPTC) làm nóng nhóm cơ trọng tâm:`,
          `- Trẻ tập đồng diễn trên nền nhạc "${cfg.btptcSong}" (nhấn mạnh động tác bổ trợ trực tiếp cho "${lessonName}"):`,
          ...cfg.btptcExercises,
          `b. Khám phá – Trải nghiệm nhiệm vụ vận động: ${lessonName}`,
          `- Cô bố trí khu vực trải nghiệm an toàn với dụng cụ (${cfg.diagramEquipment}), nêu rõ nhiệm vụ vận động và quy tắc giữ khoảng cách an toàn.`,
          `- Cô mời trẻ tự thử nghiệm thực hiện "${lessonName}" theo cách của mình (cô KHÔNG làm mẫu áp đặt ngay từ đầu) để trẻ trực tiếp cảm nhận tư thế, lực và sự thăng bằng.`,
          `- Trong lúc trẻ thử nghiệm, cô quan sát kỹ cách đứng, hướng nhìn, cách phối hợp tay – chân và đặt câu hỏi gợi mở ngắn gọn để trẻ tự phát hiện điểm thuận lợi và khó khăn:`,
          `  - Con vừa thử thực hiện vận động theo cách nào?`,
          `  - Theo con, vì sao lần thử vừa rồi mình làm được (hoặc chưa đạt)?`,
        ],
        childrenActivity: [
          `- Trẻ tập nhịp nhàng đủ 4 động tác BTPTC theo nhạc, chú trọng động tác bổ trợ.`,
          `- Trẻ quan sát khu vực dụng cụ và lắng nghe rõ nhiệm vụ, quy tắc an toàn.`,
          `- Trẻ hào hứng trực tiếp thử thực hiện "${lessonName}" theo suy nghĩ và cách làm riêng của mình.`,
          `- Trẻ chú ý cảm nhận động tác cơ thể và trao đổi bước đầu với cô, bạn về trải nghiệm vừa thử.`,
        ],
      },
      {
        stepNumber: 3,
        stepTitle: stepTitles[2],
        teacherActivity: [
          `- Cô mời 1–2 trẻ đại diện chia sẻ cách thực hiện hiệu quả mà con vừa khám phá được, nêu điểm làm tốt và điều cần điều chỉnh.`,
          `- Cô đặt hệ thống câu hỏi ngắn gọn, rõ ràng dẫn dắt trẻ cùng rút ra kỹ thuật cốt lõi:`,
          `  - Khi chuẩn bị thực hiện ${lessonName}, hai chân và hai tay của các con nên đặt như thế nào?`,
          `  - ${cfg.questions[0].replace(/^[-*•\s]+/, '')}`,
          `  - ${cfg.questions[1].replace(/^[-*•\s]+/, '')}`,
          `  - Khi kết thúc động tác, các con cần làm gì để giữ thăng bằng và bảo đảm an toàn?`,
          `- Sau khi trẻ đã chia sẻ, cô mới làm mẫu trọn vẹn và chuẩn hóa kỹ thuật cốt lõi thật ngắn gọn, dễ nhớ cho bài "${lessonName}":`,
          `  + ${cfg.roleplayGuidance[0]}`,
          `  + ${cfg.roleplayGuidance[1]}`,
          `  + ${cfg.roleplayGuidance[2]}`,
          `- Cô nhấn mạnh điểm then chốt cần lưu ý: "${cfg.emphasisNote}" và mời 1–2 trẻ thực hiện lại để cả lớp quan sát, củng cố cách làm đúng.`,
        ],
        childrenActivity: [
          `- Trẻ tự tin chia sẻ trước lớp về cách thực hiện hiệu quả và điều mình vừa rút ra sau khi thử nghiệm.`,
          `- Trẻ lắng nghe và trả lời lần lượt từng câu hỏi của cô bằng ngôn ngữ rõ ràng, đúng kỹ thuật.`,
          `- Trẻ chăm chú quan sát cô làm mẫu chuẩn hóa kỹ thuật và ghi nhớ các điểm cốt lõi của vận động "${lessonName}".`,
          `- 1–2 trẻ lên thực hiện lại tự tin; các bạn phía dưới quan sát và nhận xét tích cực.`,
        ],
      },
      {
        stepNumber: 4,
        stepTitle: stepTitles[3],
        teacherActivity: [
          `- Thực hành cá thể hóa theo nhiều mức độ thử thách: Cô chia lớp thành các nhóm nhỏ thực hành song song với ${challengeLevelsText}, khuyến khích mỗi trẻ tự chọn mức độ phù hợp và tự điều chỉnh sau mỗi lượt (mỗi trẻ thực hiện 3–5 lần).`,
          `- Cô di chuyển bao quát các nhóm, quan sát tiến bộ, hỗ trợ kịp thời cho trẻ còn lúng túng và khích lệ trẻ thử thách mức cao hơn khi đã thuần thục (áp dụng điều chỉnh hòa nhập UDL cho trẻ cần hỗ trợ riêng).`,
          `- Trò chơi vận động gắn tình huống: ${cfg.gameName}`,
          `- Cô phổ biến tên trò chơi, cách chơi và luật chơi an toàn, nhấn mạnh tinh thần hợp tác và không đặt nặng thắng thua:`,
          ...cfg.gameDescription,
          `- Tổ chức cho trẻ chơi 2–3 lượt sôi nổi, luân phiên đổi vai/đổi mức thử thách phù hợp thể lực cả lớp.`,
        ],
        childrenActivity: [
          `- Trẻ về nhóm nhỏ, chủ động lựa chọn mức độ thử thách phù hợp với bản thân và tích cực luyện tập "${lessonName}" nhiều lần.`,
          `- Trẻ tự điều chỉnh tư thế, giữ khoảng cách an toàn, biết chờ đến lượt và cổ vũ bạn trong nhóm.`,
          `- Trẻ chú ý lắng nghe cách chơi, luật chơi an toàn của trò chơi "${cfg.gameName}".`,
          cfg.gameChildren,
          `- Trẻ tham gia trò chơi sôi nổi, hợp tác nhịp nhàng cùng đồng đội và tôn trọng luật chơi.`,
        ],
      },
      {
        stepNumber: 5,
        stepTitle: stepTitles[4],
        teacherActivity: [
          `- Hồi tĩnh: Cô mở nhạc không lời êm dịu, hướng dẫn trẻ đi lại nhẹ nhàng 1–2 vòng quanh sân, vươn vai hít thở sâu, thả lỏng tay – vai – chân để cơ thể trở về trạng thái bình thường.`,
          `- Tự đánh giá và chia sẻ kinh nghiệm: Cô gợi mở để trẻ tự nhận xét kết quả thực hiện của mình, chia sẻ kinh nghiệm giúp làm tốt "${lessonName}" và khen ngợi 1 điểm tích cực ở bạn.`,
          `- Đánh giá quá trình của giáo viên: Cô ghi nhận nỗ lực, sự tự tin, tinh thần hợp tác và tiến bộ của cả lớp cũng như các cá nhân; tránh so sánh chê bai.`,
          `- Giáo dục sức khỏe và kết thúc: Nhắc trẻ lau mồ hôi, rửa tay bằng xà phòng, uống nước hợp lý và cùng cô thu dọn dụng cụ thể dục gọn gàng vào nơi quy định.`,
        ],
        childrenActivity: [
          `- Trẻ đi lại nhẹ nhàng, hít thở sâu và thả lỏng toàn thân trên nền nhạc êm dịu.`,
          `- Trẻ mạnh dạn tự đánh giá mức độ thực hiện của mình, chia sẻ bí quyết và dành lời khen tích cực cho bạn.`,
          `- Trẻ vui vẻ lắng nghe cô ghi nhận, vỗ tay chúc mừng sự tiến bộ của cả lớp.`,
          `- Trẻ tự giác cùng cô thu dọn dụng cụ gọn gàng, lau mồ hôi và đi rửa tay.`,
        ],
      },
    ];
  }

  return {
    ...createBaseLessonPlan(
      data,
      lessonName,
      `Âm nhạc ("${cfg.warmupSong}", "${cfg.btptcSong}"); Ngôn ngữ (chia sẻ kinh nghiệm, tự nhận xét); Giáo dục sức khỏe và an toàn`
    ),
    duration: data.duration || profile.durationRange,
    domain: 'physical-edu',
    peActivityForm: peForm,
    objectives: {
      title: 'I. MỤC TIÊU',
      knowledge: [
        cfg.knowledge,
        `- Trẻ nhận biết được cách phối hợp tư thế, lực và giữ thăng bằng an toàn khi thực hiện "${lessonName}"; hiểu cách chơi và quy tắc an toàn của trò chơi vận động "${cfg.gameName}".`,
      ],
      skills: [
        cfg.skill,
        `- Phát triển khả năng kiểm soát vận động, giữ thăng bằng, sức bền và kỹ năng tự điều chỉnh động tác phù hợp mức thử thách của độ tuổi ${profile.shortLabel}.`,
      ],
      qualities: [
        `- Yêu thương: Quan tâm, cổ vũ và sẵn sàng giúp đỡ bạn bè khi cùng luyện tập và chơi trò chơi vận động.`,
        `- Tôn trọng: Biết lắng nghe bạn chia sẻ cách làm, chờ đến lượt và tôn trọng quy tắc chung trên sân tập.`,
        `- Trung thực: Thực hiện đúng vạch chuẩn, tuân thủ luật chơi và trung thực khi tự đánh giá kết quả của mình.`,
        `- Trách nhiệm: Có ý thức giữ an toàn cho bản thân và bạn bè, tự giác cất dọn dụng cụ và giữ vệ sinh sau vận động.`,
      ],
      competencies: [
        `- Năng lực giao tiếp: Lắng nghe hiệu lệnh, tự tin trao đổi cách thực hiện "${lessonName}" và nhận xét tích cực cùng cô, bạn.`,
        `- Năng lực hợp tác: Phối hợp nhịp nhàng trong nhóm nhỏ và gắn kết, hỗ trợ đồng đội trong trò chơi "${cfg.gameName}".`,
        `- Năng lực tự lực: Chủ động chọn mức độ thử thách phù hợp, kiên trì luyện tập và tự điều chỉnh tư thế khi chưa đạt.`,
        `- Năng lực giải quyết vấn đề và sáng tạo: Chủ động thử nghiệm, phát hiện nguyên nhân chưa đạt và tìm cách phối hợp lực – hướng để hoàn thành nhiệm vụ "${lessonName}".`,
        `- Năng lực thích ứng: Phản xạ linh hoạt trước sự thay đổi tốc độ, khoảng cách, hiệu lệnh và điều kiện sân tập.`,
      ],
      vietnameseEnhancement: [
        `- Sử dụng rõ ràng, mạch lạc các từ ngữ chỉ tư thế, phương hướng và kỹ thuật gắn với "${lessonName}".`,
        `- Rèn kỹ năng nói đủ câu khi chia sẻ kinh nghiệm thực hiện và tự đánh giá sau vận động.`,
      ],
      yccdCodes,
    },
    preparation: {
      teacherItems: [
        `- Sân tập rộng rãi, bằng phẳng, khô ráo, không trơn trượt, có thảm giảm chấn tại vị trí cần thiết; khoảng cách các làn tập tối thiểu 1,5–2m.`,
        `- Dụng cụ phục vụ bài dạy bố trí theo nhiều mức thử thách: ${cfg.diagramEquipment}, vạch chuẩn nhiều màu, xắc xô/còi hiệu lệnh.`,
        `- Loa, nhạc khởi động ("${cfg.warmupSong}"), nhạc BTPTC ("${cfg.btptcSong}"), nhạc trò chơi và nhạc không lời êm dịu cho phần hồi tĩnh.`,
      ],
      childrenItems: [
        `- Trang phục thể thao gọn gàng, thấm hút mồ hôi, đi giày mềm/dép quai hậu vừa chân chắc chắn.`,
        `- Sức khỏe ổn định, tâm thế vui tươi, hào hứng sẵn sàng trải nghiệm.`,
      ],
      parentCoordination: [
        `- Phối hợp phụ huynh chuẩn bị trang phục thể thao, giày mềm vừa chân cho trẻ vào ngày có hoạt động thể chất và khuyến khích trẻ vận động an toàn tại nhà.`,
      ],
    },
    procedure: {
      title: 'III. TIẾN HÀNH',
      steps,
    },
    safetyConditions: [...PE_SAFETY_STANDARDS.checklistByStage['mau-giao']],
    inclusiveAdjustments: [...PE_INCLUSIVE_UDL_ADJUSTMENTS.byNeed],
    observationCriteria: [...PE_ASSESSMENT_BY_STAGE['mau-giao'].criteria],
    evaluationNotes: [
      `- Mức độ hứng thú và chủ động: Đa số trẻ tích cực thử nghiệm, tự chọn mức thử thách phù hợp và hào hứng tham gia trò chơi.`,
      `- Kỹ năng vận động và tự điều chỉnh: Ghi nhận số trẻ thực hiện đúng kỹ thuật, số trẻ biết tự điều chỉnh tư thế và trẻ cần hỗ trợ thêm ở hoạt động ngoài trời.`,
      `- An toàn và hòa nhập: Bảo đảm an toàn tuyệt đối trên sân tập; điều chỉnh kịp thời mức độ hỗ trợ cho trẻ có nhu cầu riêng.`,
    ],
  };
}

// =========================================================================
// 13. DỰ ÁN STEAM MẦM NON (QUY TRÌNH EDP 5 BƯỚC / MÔ HÌNH 5E)
// Theo nguồn sách gốc mầm non & chuẩn sư phạm đổi mới
// =========================================================================
export function formatSteamLessonName(rawName: string, activityTypeLabel?: string): string {
  const name = cleanText(rawName || 'Thiết kế trang phục từ nguyên vật liệu mở');
  if (/^[\p{L}\s]+[“"'].+[”"']$/u.test(name)) {
    return name;
  }
  const subjectPrefix = (activityTypeLabel || '').replace(/^Hoạt động\s+/i, '').trim();
  const actPrefixRegex = /^(Tạo hình|Khám phá khoa học|Khám phá|Làm quen với toán|Toán|Kỹ thuật|Âm nhạc|Văn học)[\s:–-]+/i;
  let cleanTopic = name.replace(actPrefixRegex, '').trim();
  cleanTopic = cleanTopic.replace(/^[“"']+|[”"']+$/g, '').trim();
  const prefix = subjectPrefix || 'Tạo hình';
  return `${prefix} “${cleanTopic}”`;
}

/**
 * Phân định mô hình STEAM: 5E (Engage - Explore - Explain - Elaborate - Evaluate) hay EDP (Quy trình Thiết kế Kỹ thuật 5 bước)
 */
export function detectSteamModel(data: any): '5E' | 'EDP' {
  if (data?.steamModel === '5E' || data?.steamModel === 'EDP') {
    return data.steamModel;
  }
  const name = cleanText(data?.lessonName || '').toLowerCase();
  const act = (data?.activityType || '').toLowerCase();

  // Thơ, truyện, văn học, âm nhạc, chữ cái -> chắc chắn là tiết 5E
  if (act === 'lam-quen-van-hoc' || act === 'am-nhac' || act === 'lq-chu-cai' || act === 'ngon-ngu') {
    return '5E';
  }
  if (/thơ|truyện|kể chuyện|bài hát|âm nhạc|hát|chữ cái/i.test(name)) {
    return '5E';
  }

  // Chế tạo, thiết kế sản phẩm kỹ thuật vật lý (thuyền, xe, cầu, nhà, trang phục, chong chóng, đồ chơi...) -> EDP
  if (/thiết kế|chế tạo|làm |gấp |lắp ráp|thuyền|bè nổi|ô tô|xe|chong chóng|diều|cầu|nhà|tháp|lọc nước|trang phục|đồ chơi|khẩu trang|bình lọc|mô hình/i.test(name)) {
    return 'EDP';
  }

  // Khám phá khoa học / hiện tượng tự nhiên -> 5E
  if (/khám phá|tìm hiểu|hiện tượng|thí nghiệm|vòng tuần hoàn|nam châm|ánh sáng|bóng tối|nước|không khí/i.test(name) || act === 'kham-pha-xa-hoi' || act === 'nhan-thuc') {
    return '5E';
  }

  // Tạo hình mỹ thuật mở -> EDP
  if (act === 'tao-hinh') {
    return 'EDP';
  }

  return '5E';
}

/**
 * 1. SOẠN GIÁO ÁN STEAM THEO MÔ HÌNH 5E (CHUẨN ĐÚNG KHUNG MẪU NGƯỜI DÙNG)
 * Dành cho: Thơ, truyện, văn học, âm nhạc, khám phá khoa học...
 */
export function synthesizeSteam5ELessonPlan(data: any): LessonPlan {
  const rawLessonName = cleanText(data.lessonName || 'Thơ: Nghe lời cô giáo');
  const isPoem = /thơ|bài thơ/i.test(rawLessonName) || data.activityType === 'lam-quen-van-hoc';
  const isStory = /truyện|kể chuyện|sự tích/i.test(rawLessonName);
  const isMusic = /hát|âm nhạc|múa|bài hát|vận động/i.test(rawLessonName) || data.activityType === 'am-nhac';

  // Nhận diện đề tài và tác giả
  let topicTitle = rawLessonName;
  let authorName = '';
  if (/nghe lời cô giáo/i.test(rawLessonName)) {
    topicTitle = 'Thơ: Nghe lời cô giáo';
    authorName = 'Nguyễn Văn Chương';
  } else if (/cô dạy con/i.test(rawLessonName)) {
    topicTitle = 'Thơ: Cô dạy con';
    authorName = 'Bùi Thị Tình';
  } else if (/chú bộ đội/i.test(rawLessonName)) {
    topicTitle = 'Thơ: Chú bộ đội hành quân trong mưa';
    authorName = 'Vũ Thùy Hương';
  } else if (/bàn tay cô giáo/i.test(rawLessonName)) {
    topicTitle = 'Thơ: Bàn tay cô giáo';
    authorName = 'Định Hải';
  } else if (/hạt gạo làng ta/i.test(rawLessonName)) {
    topicTitle = 'Thơ: Hạt gạo làng ta';
    authorName = 'Trần Đăng Khoa';
  } else if (/hoa cúc vàng/i.test(rawLessonName)) {
    topicTitle = 'Thơ: Hoa cúc vàng';
    authorName = 'Nguyễn Viết Bình';
  } else if (/gấu con chia quà/i.test(rawLessonName)) {
    topicTitle = 'Truyện: Gấu con chia quà';
  }

  const school = data.schoolName || 'Mầm non Yên Lư';
  const ageLabel = data.ageGroupLabel || '4 - 5 tuổi';
  const locationClass = `Lớp ${ageLabel} trường ${school}.`;

  const scienceObjectives = isPoem ? [
    `- Trẻ biết tên bài thơ “${topicTitle.replace(/^thơ:\s*/i, '')}”${authorName ? `, biết tên tác giả ${authorName}` : ''}.`,
    `- Trẻ nắm được nội dung bài thơ, biết trả lời các câu hỏi đàm thoại của cô.`
  ] : isStory ? [
    `- Trẻ biết tên câu chuyện “${topicTitle.replace(/^truyện:\s*/i, '')}”${authorName ? `, tác giả ${authorName}` : ''}, nhớ tên và đặc điểm các nhân vật trong truyện.`,
    `- Trẻ hiểu nội dung và ý nghĩa câu chuyện, trả lời rõ ràng câu hỏi đàm thoại.`
  ] : isMusic ? [
    `- Trẻ biết tên bài hát “${topicTitle}”${authorName ? `, nhạc và lời của ${authorName}` : ''}, hiểu nội dung giai điệu vui tươi của bài hát.`,
    `- Trẻ cảm nhận được sắc thái tình cảm trong bài hát và hưởng ứng hát cùng cô.`
  ] : [
    `- Trẻ biết tên đối tượng/hiện tượng khám phá: “${topicTitle}”.`,
    `- Trẻ nhận biết đặc điểm, tính chất, quy luật tự nhiên và công dụng thực tế của đối tượng khám phá.`
  ];

  const techObjectives = [
    `- Máy tính, ti vi, slide trình chiếu sinh động, video clip AI minh họa bài học.`,
    `- Trẻ biết sử dụng những bức tranh nhỏ để ghép lại thành bức tranh cụ thể (hoặc nhận diện hình ảnh số/thao tác công nghệ phù hợp).`
  ];

  const engObjectives = isPoem ? [
    `- Trẻ có kỹ năng trả lời câu hỏi rõ ràng, mạch lạc, nói đủ câu, đúng nội dung bài thơ.`,
    `- Trẻ có kỹ năng đọc thơ diễn cảm theo nội dung bài thơ.`,
    `- Rèn kỹ năng chú ý, ghi nhớ, phát triển vốn từ và cách phát âm cho trẻ. Phát triển khả năng chú ý, tưởng tượng của trẻ.`
  ] : isStory ? [
    `- Trẻ có kỹ năng trả lời câu hỏi mạch lạc, kể lại được đoạn truyện theo tranh gợi ý.`,
    `- Rèn kỹ năng lắng nghe, ghi nhớ trình tự diễn biến cốt truyện và diễn đạt ngôn ngữ rõ ràng.`
  ] : isMusic ? [
    `- Trẻ có kỹ năng hát đúng giai điệu, lời ca, hát rõ lời và diễn cảm.`,
    `- Rèn kỹ năng gõ đệm theo nhịp/tiết tấu và vận động minh họa nhịp nhàng theo bài hát.`
  ] : [
    `- Rèn kỹ năng quan sát, so sánh, phán đoán và làm thí nghiệm/thao tác trải nghiệm.`,
    `- Trẻ có kỹ năng diễn đạt kết quả quan sát rõ ràng, mạch lạc bằng lời nói.`
  ];

  const artObjectives = [
    `- Trẻ hứng thú tham gia vào giờ học, vâng lời cô giáo.`,
    `- Trẻ yêu thương trường lớp, gia đình, bạn bè; biết mời ông bà cha mẹ, biết nhường nhịn em bé và biết giữ gìn vệ sinh.`
  ];

  const teacherPrep = [
    `- Máy tính, Ti vi, nhạc, Tranh ảnh, bài giảng điện tử (paiboi) về ${topicTitle}, video clip AI minh họa.`,
    `- Trang phục gọn gàng. Tâm lý thoải mái, mũ mây/mũ hoa, đạo cụ giảng dạy.`
  ];

  const childrenPrep = [
    `- Chiếu ngồi, ghế ngồi bố trí đội hình hợp lý.`,
    `- Trang phục gọn gàng. Tâm lý thoải mái, vui vẻ.`,
    `- Bộ tranh ghép hình, các mảnh ghép tranh rời cho các đội để tham gia hoạt động.`
  ];

  const steps: LessonActivityStep[] = [
    {
      stepNumber: 1,
      stepTitle: '*E1: Khơi gợi, gắn kết:',
      teacherActivity: [
        '- Chào mừng các bé đến với câu lạc bộ "Bé yêu thơ" (hoặc câu lạc bộ học tập) ngày hôm nay!',
        '- Đến với câu lạc bộ ngày hôm nay chúng mình được tham gia trò chơi “Bé khéo léo” với sự tham gia của các đội:',
        '  + Đội chim non, đội gà con và đội thỏ ngọc.',
        `  + Đồng hành với các bé là cô giáo ${data.teacherName || 'chủ nhiệm'}.`,
        '- Với trò chơi này lần lượt từng bạn sẽ bật liên tục qua 3 vòng và lên lấy một mảnh ghép gắn lên bảng để tạo thành bức tranh hoàn chỉnh.',
        '- Khi trẻ thực hiện xong cô hỏi từng đội:',
        '  + "Đội 1 các con ghép được bức tranh nói về điều gì?"',
        '  + "Đội 2 các con ghép được bức tranh gì?"',
        '  + "Đội 3 các con ghép được bức tranh gì?"',
        '- Cô khái quát các bức tranh của các đội vừa ghép được.',
        '- Cô tạo tình huống bất ngờ: "Bây giờ cô cũng có một món quà đặc biệt muốn dành tặng lớp chúng mình đấy!"'
      ],
      childrenActivity: [
        '- Trẻ hào hứng vỗ tay hưởng ứng.',
        '- 3 Đội: chim non, gà con và thỏ ngọc đứng lên chào cô và các bạn.',
        '- Trẻ vỗ tay đón chào cô.',
        '- Trẻ hào hứng tham gia chơi trò chơi, bật qua các vòng thể dục theo giai điệu bản nhạc vui nhộn.',
        '- Trẻ trả lời theo ý hiểu của từng đội:',
        '  + Đội 1 trả lời tranh ghép được.',
        '  + Đội 2 trả lời.',
        '  + Đội 3 trả lời.',
        '- Trẻ chăm chú lắng nghe cô khái quát và tò mò chờ đón món quà của cô.'
      ]
    },
    {
      stepNumber: 2,
      stepTitle: '*E2: Khám phá:',
      teacherActivity: [
        '- Cô tặng cho mỗi đội những bức tranh thật đẹp và chúng mình hãy sắp xếp, quan sát, thảo luận và tưởng tượng các bức tranh nói về điều gì nhé!',
        '- Cô mời đại diện của ba tổ lên sắp xếp các bức tranh theo ý hiểu của trẻ, trẻ mang tranh lên bảng gắn theo ý của trẻ.',
        '- Cô không nhận xét đúng sai vội mà khích lệ sự tự tin sáng tạo của trẻ.',
        '- Cô mời đại diện từng đội lên nói ý tưởng của từng bức tranh:',
        '  + Đội chim non: Sắp xếp và giới thiệu bức tranh bé đi học.',
        '  + Đội gà con: Sắp xếp và giới thiệu bức tranh em bé rửa tay trước khi ăn.',
        '  + Đội thỏ ngọc: Sắp xếp và giới thiệu bức tranh em bé hát cho cả nhà nghe.',
        '- Cô nhận xét chung: Cô thấy cả ba đội đều giới thiệu những bức tranh rất sinh động về em bé ngoan, rất biết nghe lời cô giáo.',
        `- Cô đọc lần 1 (hoặc kể/hướng dẫn lần 1): Cô đọc diễn cảm, kết hợp thể hiện điệu bộ, cử chỉ, ánh mắt trìu mến.`,
        '- Cô hỏi trẻ: "Đố các con biết cô vừa đọc bài gì?"',
        `- Cô nói với cả lớp: "Cô vừa đọc cho chúng mình nghe ${topicTitle}${authorName ? ` của tác giả ${authorName}` : ''} đấy!"`,
        `- Cô cho cả lớp nhắc lại tên ${topicTitle}${authorName ? ` của tác giả ${authorName}` : ''}.`,
        '- Cô hỏi lại: "Bạn nào giỏi cho cô biết cô vừa đọc bài gì? Của tác giả nào?"',
        `- "Vừa rồi chúng mình vừa được nghe cô thể hiện ${topicTitle}, bây giờ chúng mình có muốn lên thay đổi, sắp xếp lại các bức tranh theo đúng nội dung bài không nào?"`,
        '- Cô mời đại diện 3 đội lên sắp xếp lại các bức tranh theo đúng trình tự nội dung vừa nghe.'
      ],
      childrenActivity: [
        '- Trẻ về chỗ ngồi theo 3 nhóm, cùng nhau quan sát, trao đổi, sắp xếp và tưởng tượng nội dung các bức tranh.',
        '- Đại diện các tổ mang tranh lên bảng gắn theo ý hiểu của nhóm mình.',
        '- Trẻ tự tin nói lên ý tưởng của bức tranh nhóm mình.',
        '- Trẻ chú ý lắng nghe cô khái quát.',
        '- Trẻ ngồi ngay ngắn, mắt hướng về cô, chăm chú lắng nghe cô đọc diễn cảm.',
        '- Trẻ hào hứng giơ tay trả lời theo cảm nhận của mình.',
        '- Trẻ chăm chú lắng nghe cô.',
        `- Trẻ nhắc lại tên ${topicTitle}${authorName ? ` của tác giả ${authorName}` : ''}.`,
        `- "Thưa cô, ${topicTitle} ạ!" (2 - 3 trẻ trả lời).`,
        authorName ? `- "${authorName} ạ!"` : '- Trẻ trả lời tên tác giả.',
        '- Trẻ hào hứng reo to: "Có ạ!"',
        '- Đại diện 3 đội lên bảng sắp xếp lại các bức tranh theo đúng diễn biến của bài.'
      ]
    },
    {
      stepNumber: 3,
      stepTitle: '*E3: Giải thích:',
      teacherActivity: [
        '- Cô đọc/thể hiện lần 2: Kết hợp với hình ảnh minh họa sinh động trên màn hình ti vi.',
        '* Đàm thoại theo nội dung bài học:',
        '  + "Cô vừa thể hiện bài thơ/bài học nào? Của tác giả nào?"',
        '  + "Trong bài có những ai?"',
        '  + "Em bé mới được đi học khi về nhà như thế nào? (Bé hát rất ngoan)"',
        '  + "Em bé biết làm gì trước khi ăn cơm? (Rửa tay sạch sẽ)"',
        '  + "Ai đã dạy em bé những điều đó nhỉ? (Cô giáo dạy bảo)"',
        '  + "Khi ngồi vào bàn ăn, em bé biết mời ai? (Mời ông bà, bố mẹ)"',
        '  + "Với các em nhỏ hơn thì bé đối xử ra sao? (Biết nhường nhịn em bé)"',
        '  + "Em bé đã luôn ghi nhớ lời của ai?"',
        '* Cô giảng từ khó (ví dụ từ “Nghe lời”):',
        '  + Trong bài, từ “nghe lời” có nghĩa là các bạn nhỏ luôn biết lắng nghe, ghi nhớ và làm theo những lời chỉ bảo ân cần, đúng đắn của cô giáo và người lớn đấy!',
        '* Cô giảng nội dung bài:',
        `  + Nội dung bài nói về các bạn nhỏ rất ngoan ngoãn, biết nghe lời cô giáo dạy, biết giữ gìn vệ sinh rửa tay trước khi ăn, biết lễ phép mời ông bà bố mẹ và luôn yêu thương, nhường nhịn em nhỏ.`,
        '* Giáo dục trẻ: Giáo dục các con luôn ngoan ngoãn, vâng lời cô giáo, nghe lời ông bà cha mẹ, biết giữ gìn vệ sinh thân thể sạch sẽ.',
        '* Dạy trẻ luyện tập / đọc thơ:',
        '  + Cô mời cả lớp đọc cùng cô từng câu một.',
        '  + Cả lớp cùng đọc với cô 2 - 3 lần.',
        '  + Cô chú ý lắng nghe, kịp thời sửa ngọng, sửa sai ngữ điệu cho trẻ.',
        '  + Cô tổ chức cho trẻ đọc theo nhiều hình thức: Thi đua giữa các tổ (Tổ chim non, Tổ gà con, Tổ thỏ ngọc), nhóm bạn trai, nhóm bạn gái, nhóm đôi, cá nhân trẻ lên đọc.',
        '  + Cô chú ý động viên và sửa sai, khích lệ trẻ đọc diễn cảm.'
      ],
      childrenActivity: [
        '- Trẻ chăm chú quan sát màn hình ti vi và lắng nghe cô thể hiện.',
        '- Trẻ tích cực giơ tay trả lời câu hỏi đàm thoại của cô:',
        `  + "${topicTitle} của tác giả ${authorName || 'ạ'}!"`,
        '  + "Có cô giáo, có em bé ạ!"',
        '  + "Khi về bé hát rất ngoan ạ!"',
        '  + "Bé biết rửa tay sạch sẽ trước khi ăn ạ!"',
        '  + "Cô giáo dạy bảo em bé ạ!"',
        '  + "Em bé biết mời ông bà, bố mẹ ăn cơm ạ!"',
        '  + "Em biết nhường nhịn em nhỏ ạ!"',
        '  + "Em bé nhớ lời cô giáo dạy ạ!"',
        '- Trẻ lắng nghe cô giải thích từ khó và ghi nhớ ý nghĩa.',
        '- Trẻ lắng nghe cô giảng nội dung bài.',
        '- Trẻ lắng nghe lời cô dặn dò giáo dục.',
        '- Cả lớp đọc theo cô từng câu một rõ ràng, mạch lạc.',
        '- Cả lớp đọc cùng cô 2 - 3 lần với ngữ điệu vui tươi.',
        '- Từng tổ, nhóm bạn trai, bạn gái, cá nhân hào hứng đứng lên đọc diễn cảm, thể hiện cử chỉ điệu bộ đáng yêu.',
        '- Trẻ tiếp thu sự uốn nắn sửa sai của cô và đọc chuẩn xác hơn.'
      ]
    },
    {
      stepNumber: 4,
      stepTitle: '*E4: Củng cố:',
      teacherActivity: [
        '- Cô tạo bất ngờ: Cho trẻ xem bài học được chuyển thể thành phim hoạt hình AI sống động trên màn hình lớn.',
        '- Hỏi lại trẻ: "Bộ phim AI vừa rồi kể về bài thơ/bài học gì?"',
        '- Cô lồng ghép giáo dục nhẹ nhàng: Nhắc nhở trẻ luôn ghi nhớ và thực hành những hành vi văn minh, lễ phép, sạch sẽ trong sinh hoạt hằng ngày ở trường cũng như ở nhà.'
      ],
      childrenActivity: [
        '- Trẻ vô cùng hào hứng, chăm chú xem đoạn phim hoạt hình AI chuyển thể bài học.',
        `- Trẻ đồng thanh trả lời: "Thưa cô, ${topicTitle} ạ!"`,
        '- Trẻ lắng nghe và ghi nhớ những bài học bổ ích.'
      ]
    },
    {
      stepNumber: 5,
      stepTitle: '*E5: Đánh giá:',
      teacherActivity: [
        '- Cô hỏi trẻ: "Sau khi học xong bài này, các con có cảm nhận gì về bài học? Các con học tập được điều gì từ bạn nhỏ?"',
        '- Cô lắng nghe trẻ chia sẻ, gợi mở để trẻ tự do bộc lộ cảm xúc chân thật.',
        '- Cô nhận xét, động viên, khen ngợi tinh thần học tập tích cực, sự tự tin và diễn cảm của cả ba đội chơi.',
        '- Cô tuyên dương và kết thúc giờ học trong nền nhạc rộn rã.'
      ],
      childrenActivity: [
        '- 3 - 4 trẻ đứng lên nói cảm nhận chân thực của mình: "Con thấy bài học rất hay, con sẽ luôn vâng lời cô giáo, mời ông bà bố mẹ trước khi ăn cơm và yêu thương nhường nhịn em nhỏ ạ!"',
        '- Trẻ lắng nghe cô nhận xét, cùng nhau vỗ tay tự hào về kết quả học tập của mình.',
        '- Trẻ vui vẻ hưởng ứng giai điệu kết thúc.'
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, topicTitle, 'Tích hợp liên môn STEAM: Khoa học (S), Công nghệ (T), Kỹ thuật (E), Nghệ thuật (A)'),
    planFormat: 'theo-du-an',
    steamModel: '5E',
    objectives: {
      title: 'I. MỤC ĐÍCH - YÊU CẦU',
      knowledge: scienceObjectives,
      skills: engObjectives,
      qualities: artObjectives,
      competencies: [
        '- Năng lực giao tiếp: Nói năng rõ ràng, mạch lạc, trả lời đủ câu và tự tin diễn đạt cảm xúc.',
        '- Năng lực hợp tác: Biết phối hợp làm việc nhóm khi tham gia ghép tranh và đọc thơ thi đua cùng các bạn.',
        '- Năng lực tự lực: Chủ động, tích cực tham gia vào các hoạt động học tập không cần cô nhắc nhở.',
        '- Năng lực thích ứng và thẩm mỹ: Cảm thụ được vẻ đẹp của vần thơ, hình ảnh nghệ thuật và bài học đạo đức.'
      ],
      steam5E: {
        science: scienceObjectives,
        technology: techObjectives,
        engineering: engObjectives,
        art: artObjectives
      }
    },
    preparation: {
      location: locationClass,
      teacherItems: teacherPrep,
      childrenItems: childrenPrep,
      parentCoordination: ['- Không yêu cầu']
    },
    procedure: {
      title: 'III. CÁCH TIẾN HÀNH',
      steps
    },
    evaluationNotes: [
      '- Trẻ đạt tốt: Đa số trẻ nắm vững nội dung bài học, thuộc thơ, đọc diễn cảm và hào hứng trả lời câu hỏi đàm thoại.',
      '- Trẻ cần hỗ trợ thêm: Một số trẻ còn nhút nhát hoặc phát âm chưa tròn vành rõ chữ, cô tiếp tục rèn luyện thêm trong giờ đón trả trẻ.',
      '- Nội dung cần điều chỉnh: Tiếp tục khai thác các hình ảnh công nghệ AI và trò chơi ghép tranh trực quan để trẻ hứng thú hơn.'
    ]
  };
}

/**
 * 2. SOẠN GIÁO ÁN STEAM THEO QUY TRÌNH THIẾT KẾ KỸ THUẬT EDP (CHUẨN ĐÚNG KHUNG MẪU NGƯỜI DÙNG)
 * Dành cho: Thiết kế thuyền nổi trên mặt nước, chế tạo ô tô phản lực, trang phục từ vật liệu mở, chong chóng...
 */
export function synthesizeSteamEDPLessonPlan(data: any): LessonPlan {
  const rawLessonName = cleanText(data.lessonName || 'Thiết kế thuyền nổi trên mặt nước');
  const isBoat = /thuyền|bè|nổi|chở hàng/i.test(rawLessonName);
  const isVehicle = /ô tô|xe|phản lực|bóng bay/i.test(rawLessonName);
  const isFashion = /trang phục|quần áo|thời trang|váy|áo|túi nilon/i.test(rawLessonName);
  const isBridgeHouse = /cầu|nhà|tháp|xây dựng/i.test(rawLessonName);
  const isSpinToy = /chong chóng|diều|dù|quay|gió/i.test(rawLessonName);
  const isWaterFilter = /lọc nước|nước sạch/i.test(rawLessonName);

  let productName = 'chiếc thuyền nổi trên mặt nước';
  let productShortName = 'chiếc thuyền';
  let formattedActivityName = rawLessonName;
  let materialDesc = 'que kem, xốp, chai lọ nhựa, nắp chai, ống hút, lá cây khô, bìa carton, túi nilon';
  let materialProps = 'Chìm-nổi, thấm nước- không thấm nước';
  let productGoal = 'làm thuyền nổi';
  let testAction = 'thả thuyền vào bể nước thử nghiệm xem thuyền có nổi thăng bằng và chở được các viên sỏi/đồ chơi không bị lật chìm';

  if (isBoat) {
    productName = 'chiếc thuyền nổi trên mặt nước';
    productShortName = 'chiếc thuyền';
    formattedActivityName = 'Thiết kế thuyền nổi trên mặt nước';
    materialDesc = 'xốp, que kem gỗ, chai nhựa, nắp chai, ống hút, lá cây khô, bìa chống thấm';
    materialProps = 'Chìm-nổi, thấm nước- không thấm nước';
    productGoal = 'làm thuyền nổi';
    testAction = 'thả thuyền vào bể nước thử nghiệm xem thuyền có nổi thăng bằng và chở được các viên sỏi/đồ chơi không bị lật chìm';
  } else if (isVehicle) {
    productName = 'chiếc ô tô chạy bằng phản lực khí';
    productShortName = 'chiếc ô tô';
    formattedActivityName = 'Chế tạo ô tô chạy bằng phản lực khí';
    materialDesc = 'vỏ hộp sữa, nắp chai nhựa, que xiên tre, ống hút, bóng bay cao su';
    materialProps = 'nhẹ, cứng cáp, đàn hồi và độ kín khí của bóng bay';
    productGoal = 'ô tô chạy nhanh, thẳng hướng và bền chắc';
    testAction = 'thổi căng bóng bay rồi thả tay trên đường đua xem ô tô có chạy nhanh và thẳng hướng không';
  } else if (isFashion) {
    productName = 'bộ trang phục từ nguyên vật liệu mở';
    productShortName = 'bộ trang phục';
    formattedActivityName = 'Thiết kế trang phục từ nguyên vật liệu mở';
    materialDesc = 'túi nilon nhiều màu, giấy báo cũ, lá cây khô, bìa carton, dây ruy băng';
    materialProps = 'mỏng nhẹ, dai, không thấm nước, dễ gấp nếp và màu sắc phong phú';
    productGoal = 'trang phục vừa vặn người mẫu, bền đẹp và chắc chắn khi vận động';
    testAction = 'mặc thử lên người mẫu nhí, giơ tay và sải bước catwalk xem có vừa vặn và bung mối nối không';
  } else if (isSpinToy) {
    productName = 'chiếc chong chóng quay theo gió';
    productShortName = 'chiếc chong chóng';
    formattedActivityName = 'Thiết kế chong chóng quay theo gió';
    materialDesc = 'giấy màu thủ công, que gỗ, ống hút, đinh ghim an toàn, hạt cườm';
    materialProps = 'mỏng nhẹ, dễ uốn cong đón gió, trục xoay trơn tru';
    productGoal = 'cánh chong chóng cân đối, quay tít khi có gió thổi';
    testAction = 'chạy hoặc dùng quạt gió thổi vào chong chóng xem các cánh có quay đều và tít không';
  } else if (isBridgeHouse) {
    productName = 'mô hình chiếc cầu chịu tải kiên cố';
    productShortName = 'chiếc cầu';
    formattedActivityName = 'Thiết kế chiếc cầu chịu tải kiên cố';
    materialDesc = 'que kem gỗ, bìa carton cứng, ống hút giấy, dây buộc, băng dính xốp';
    materialProps = 'cứng cáp, chịu lực uốn nén, độ bám dính của keo';
    productGoal = 'cầu chịu được tải trọng nhiều đồ chơi mà không bị sập gãy';
    testAction = 'đặt lần lượt các khối gỗ/xe đồ chơi lên mặt cầu để đo tải trọng tối đa';
  } else if (isWaterFilter) {
    productName = 'máy lọc nước mini tự chế';
    productShortName = 'máy lọc nước';
    formattedActivityName = 'Chế tạo máy lọc nước mini tự chế';
    materialDesc = 'chai nhựa trong suốt, bông gòn, cát sạch, than hoạt tính, sỏi nhỏ';
    materialProps = 'khả năng giữ cặn bẩn, độ xốp và tính thấm lọc';
    productGoal = 'lọc được nước đục thành nước trong không còn cặn bẩn';
    testAction = 'rót nước đục vào bình lọc và quan sát giọt nước chảy ra ở đáy chai';
  } else {
    formattedActivityName = rawLessonName.startsWith('Thiết kế') || rawLessonName.startsWith('Chế tạo') ? rawLessonName : `Thiết kế ${rawLessonName}`;
    productName = formattedActivityName.replace(/^(thiết kế|chế tạo)\s+/i, '');
    productShortName = productName;
  }

  const school = data.schoolName || 'Mầm non Yên Lư';
  const ageLabel = data.ageGroupLabel || '4 - 5 tuổi';
  const locationClass = isBoat
    ? 'Ngoài lớp học sạch sẽ, thoáng mát.'
    : `Lớp học ${ageLabel} rộng rãi, an toàn, đủ ánh sáng và bàn ghế làm việc nhóm (Trường Mầm non ${school}).`;

  const scienceKnowledge = [
    `S - Khoa học: Trẻ nêu được tên gọi đặc điểm, cấu tạo, công dụng của ${productShortName}. Mô tả được ý tưởng thiết kế và trình bày được đặc điểm, cấu tạo, hình dạng, nguyên vật liệu cần sử dụng để làm ${productShortName}. Trẻ biết được tính chất của các nguyên vật liệu: ${materialProps}.`
  ];

  const techKnowledge = [
    `T - Công nghệ: Trẻ nêu được các nguyên vật liệu và dụng cụ phù hợp để tạo ra ${productShortName}. Trẻ biết sử dụng các thiết bị công nghệ như điện thoại để xem video hình ảnh về việc chế tạo ${productShortName} hay hình ảnh các loại ${productShortName} khác nhau.`
  ];

  const engKnowledge = [
    `E - Kĩ thuật: Biết cách xây ý tưởng thiết kế, biết cách phối hợp các kỹ năng cắt, dán, tô màu khi thực hiện. Trình bày được các bước và quy trình thiết kế để tạo ra ${productShortName}.`
  ];

  const artKnowledge = [
    `A - Nghệ thuật: Biết cách trang trí để tạo ra sự sáng tạo cho ${productShortName}. Nhận ra vẻ đẹp, hài hoà, cân đối của ${productShortName} được thiết kế, trang trí hoàn thiện. Thể hiện được ý kiến cá nhân bằng lời nói về cái đẹp, hài hoà, cân đối của sản phẩm.`
  ];

  const mathKnowledge = [
    `M - Toán: Trẻ biết cách đo và nói lên được kết quả đo, so sánh, ước lượng kích thước, hình dạng, cân bằng khối lượng để ${productGoal}.`
  ];

  const skillsList = [
    `- Quan sát, tìm tòi, khám phá, đặt câu hỏi liên quan tới ${productShortName} ( S)`,
    `- Lựa chọn được nguyên vật liệu, dụng cụ thiết kế được ${productShortName} (T)`,
    `- Phác thảo được ý tưởng vê ${productShortName} định thiết kế và các bước thiết kế ${productShortName}. Xây dưng được các bước thiết kế ${productShortName} bằng kĩ thuật đo, cắt dán, …( E)`,
    `- Tạo được ${productShortName} từ các nguyên vật liệu và kĩ thuật cắt dán, vẽ trang trí,.. (A)`,
    `- Xác định được kiểu xếp cạnh, hình dạng, số lượng chi tiết của ${productShortName} (M).`
  ];

  const attitudeList = [
    `- Trẻ tự tin, tích cực, sáng tạo, yêu thích khám phá.`,
    `- Mong muốn được chia sẻ với bạn bè và cố gắng hoàn thành công việc được giao.`,
    `- Chủ động biết phối hợp với bạn để thực hiện hoạt động, giữ gìn sản phẩm.`,
    `- Có ý thức tiết kiệm, bảo vệ môi trường qua việc tái chế vật liệu.`
  ];

  const teacherPrep = isBoat ? [
    `- Nhạc không lời, nhạc tiếng gió, bão, nhạc trò chơi vũ điệu hoá đá, nhạc bài hát lý kéo chài, chiếc thuyền nan.`,
    `- Bài giảng Powerpoint`,
    `- Một số thuyền mẫu của cô`,
    `- Giá để tranh, giấy A0 cho trẻ thiết kế.`,
    `- Hồ nước cho trẻ để thuyền ra thử nghiệm xem có nổi trên mặt nước không.`
  ] : [
    `- Video clip tư liệu thực tế, máy tính, ti vi, tranh ảnh về ${productShortName}, mô hình sản phẩm mẫu gợi ý.`,
    `- Bài giảng Powerpoint`,
    `- Một số sản phẩm mẫu của cô`,
    `- Giá để tranh, giấy A0 cho trẻ thiết kế.`,
    `- Khu vực thử nghiệm chuyên dụng (${testAction}).`,
    `- Nhạc nền nhẹ nhàng lúc chế tạo và nhạc sôi động lúc triển lãm, kho nguyên vật liệu mở.`
  ];

  const childrenPrep = isBoat ? [
    `Đồ dùng tham gia trải nghiệm : Khăn lau tay, kéo, bút chì, thước, băng keo xốp 2 mặt, dây len, bàn thấp cho trẻ ngồi theo nhóm.`,
    `Các thiết bị điện tử như điện thoại, ipad,..`,
    `Nguyên vật liệu đa dạng khác nhau: Ống hút nhiều màu, sống lá chuối, lá mít, lá bàng, lá chuối, thân cây bạc hà, xiên que, que đè lưỡi, chai sữa, võ hộp sữa, lon bia, chai nhựa, đũa ăn sẵn, nỉ đỏ, vàng, túi nilong nhiều màu...`
  ] : [
    `Đồ dùng tham gia trải nghiệm: Khăn lau tay, kéo, bút chì, thước, băng keo xốp 2 mặt, dây len, bàn thấp cho trẻ ngồi theo nhóm.`,
    `Các thiết bị điện tử như điện thoại, ipad,..`,
    `Nguyên vật liệu đa dạng khác nhau: ${materialDesc}...`
  ];

  const steps: LessonActivityStep[] = isBoat ? [
    {
      stepNumber: 1,
      stepTitle: '* Hoạt động 1: Ổn định, tạo hứng thú, xác định vấn đề.',
      teacherActivity: [
        `Cô chèo thuyền ra và nói:`,
        `                           Ôi! Bình minh hôm nay đẹp quá.`,
        `                           Ngư dân bên làng chài ra khơi.`,
        `                           Sóng xô chẳng ngại tay ôm cá.`,
        `                           Mang vị biển sâu về đất trời.`,
        ` Các con ơi, chúng ta cùng lên thuyền, tiến ra biển khơi để mang những thuyền đầy ắp tôm cá về nào! Trước khi ra khơi chúng ta hãy mang những chiếc áo phao để đảm bảo an toàn nhé!`,
        `Cô cho trẻ làm động tác chèo thuyền trên nền nhạc động tác "Lý kéo chài"`,
        `- Tạo tình huống gió bão.`,
        `- Ôi bão nổi lên rồi các con ơi, chúng ta hãy nhanh chân chèo thuyền quay vào bờ thôi nào.`,
        `- Các con ơi sau trận bão vừa rồi, thuyền của những người dân làng chài đã bị hư hỏng rất nhiều.Vậy bây giờ chúng ta hãy dùng những đôi bàn tay khéo léo của mình để tạo ra những chiếc thuyền nổi trên mặt nước để tặng cho những người dân ở làng chài nhé!`,
        `- Vậy chúng mình muốn tạo ra một chiếc thuyền thì phải như thế nào nhỉ? (Nổi được, đẹp, sáng tạo).`,
        `- Các con lưu ý khi thiết kế chiếc thuyền thì chúng ta phải đáp ứng các tiêu chí sau:`,
        `+ TC1: Thuyền phải có đầy đủ các phần như thân thuyền và cánh buồm.`,
        `+ TC2: Phải nổi được và không bị chìm khi di chuyển trên bề mặt nước`,
        `+ TC3: Đẹp, kích thước bố cục cân đối, sử dụng sáng tạo các NVL`,
        `- Để tạo được những chiếc thuyền đảm bảo các tiêu chí trên thì bây giờ cô mời các con chúng ta sẽ cùng nhau đi tham quan mô hình những chiếc thuyền cùng cô nhé?`
      ],
      childrenActivity: [
        `- Trẻ hào hứng mặc áo phao, cùng cô lên thuyền và làm động tác chèo thuyền nhịp nhàng trên nền nhạc "Lý kéo chài".`,
        `- Trẻ nhanh chân làm động tác chèo thuyền quay vào bờ tránh bão cùng cô.`,
        `- Trẻ đồng thanh hưởng ứng: "Dạ vâng ạ!" và bày tỏ mong muốn được giúp đỡ những người dân làng chài.`,
        `- Trẻ trả lời: "Nổi được, đẹp, sáng tạo ạ!"`,
        `- Trẻ chú ý lắng nghe và nhắc lại 3 tiêu chí: TC1: Có thân thuyền và cánh buồm; TC2: Nổi được trên mặt nước; TC3: Đẹp, cân đối, sử dụng NVL sáng tạo.`,
        `- Trẻ vui vẻ nối đuôi nhau cùng cô đi tham quan mô hình những chiếc thuyền.`
      ]
    },
    {
      stepNumber: 2,
      stepTitle: '* Hoạt động 2: Tưởng tượng',
      teacherActivity: [
        `- Sau khi tham quan mô hình cô cho trẻ về ngồi hình chữ U và hỏi trẻ:`,
        `+ Vừa rồi các con đã được quan sát cái gì? (Chiếc thuyền)`,
        `+ Vậy bạn nào có thể nhắc lại cho cô về đặc điểm và cấu tạo của chiếc thuyền nào? (thân thuyền, cánh buồm).`,
        `+ Các con hãy suy nghĩ xem có những cách nào để tạo ra chiếc thuyền? (Trẻ tưởng tượng)`,
        `+ Các con định làm chiếc thuyền như thế nào? (Con làm chiếc thuyền buồm)`,
        `+ Bằng NVL gì? ( Dạ NVL từ thân cây bạc hà, chai sữa và lon bia )`,
        `- Để có thể thiết kế được những chiếc thuyền, bây giờ cô mời các con cùng nhau trở về nhóm của mình để thảo luận và tưởng tượng ra cách để thiết kế chiếc thuyền nhé.`,
        `- Trong quá trình các con thảo luận, tưởng tượng để tạo ra chiếc thuyền thì các con có thể sử dụng các thiết bị điện tử như điện thoại, Ipad,.. mà cô đã chuẩn bị để tìm kiếm các thông tin liên quan đến việc thiết kế chiếc thuyền nhé.`,
        `- Trong khi trẻ thảo luận cô sẽ đến các nhóm để hỏi, gợi mở ý tưởng cho trẻ.`,
        `+ Các con đã có ý tưởng của mình chưa? (Dạ rồi ạ )`,
        `+ Nhóm con sẽ dùng kỹ năng gì để chế tạo ra một chiếc thuyền? (Xếp cạnh, sắp xếp, dán, xiên que để kết nối…)`,
        `+ Thân thuyền con sẽ thiết kế như thế nào? (Sắp xếp và dán các bon bia lại với nhau; Sắp xếp bẹ bạc hà và dùng xiên để gắn kết lại; Dùng keo 2 mặt dán các ống hút và các chai sữa lại với nhau)`,
        `+ Còn cánh buồm thì sao? (Dùng đũa dùng 1 lần dán hoặc xiên nỉ lên để làm cánh buồm; dùng lá cây xiên vào xiên que để làm buồm,...)`,
        `+ Con sẽ dùng nguyên vật liệu gì? (Lon bia, thân bạc hà, ống hút, chai sữa, xiên que,..)`,
        `+ Làm xong thuyền con có định trang trí gì cho thuyền của mình thêm đẹp không? (Con gắn lá cờ lên cho đẹp ạ )`,
        `- Hết thời gian thảo luận, bây giờ mời các con về vị trí chúng mình cùng chia sẻ những điều mà các con vừa khám phá và tưởng tượng ra được nhé.`,
        `- Cô hỏi trẻ:`,
        `+ Nếu là nhóm con con sẽ chọn thiết kế chiếc thuyền bằng nguyên vật liệu gì ? (Lon bia, thân bạc hà, ống hút, chai sữa, xiên que,..)`,
        `  NVL đó có đặc điểm như thế nào?  (Dạ phải nhẹ và nổi được ạ)`,
        `+ Chiếc thuyền gồm có những phần nào ? (Thân thuyền, cánh buồm)`,
        `+ Vậy muốn làm được một chiếc thuyền chúng ta sử dụng kĩ năng tạo hình gì ?( Sắp xếp, dán, xiên que để kết nối,...))`,
        `+ Sau khi đã có được các chi tiết cơ bản, chúng ta phải làm công đoạn nào tiếp theo? (Ráp các chi tiết lại với nhau)`,
        `+ Chúng ta ráp các chi tiết như thế nào với nhau? (Dính băng keo hai mặt vào lon bia sau đó sắp xếp và gắn các lon bia lại với nhau; Sắp xếp bẹ bạc hà sau đó dùng xiên để gắn kết lại; Dùng keo 2 mặt dán các ống hút và các chai sữa lại với nhau )`,
        `- Mời nhóm trưởng lên nhận giấy để về lập kế hoạch thiết kế chiếc thuyền nổi cùng nhóm của mình.`
      ],
      childrenActivity: [
        `- Trẻ ngồi hình chữ U, chú ý quan sát và trả lời câu hỏi của cô: "Dạ quan sát chiếc thuyền ạ!", "Có thân thuyền, cánh buồm ạ!"`,
        `- Trẻ tích cực tưởng tượng và nêu ý định làm thuyền buồm từ bẹ bạc hà, chai sữa, lon bia.`,
        `- Trẻ về nhóm, mở điện thoại, iPad tìm kiếm hình ảnh, video chế tạo thuyền nổi.`,
        `- Các nhóm sôi nổi thảo luận, trả lời câu hỏi của cô: nêu kỹ năng xếp cạnh, dán, xiên que; nêu cách làm thân và buồm; nêu NVL lựa chọn; dự định gắn cờ trang trí.`,
        `- Trẻ về vị trí chia sẻ: nêu rõ NVL phải nhẹ và nổi được, nêu các bộ phận và kỹ năng ráp nối các chi tiết.`,
        `- Nhóm trưởng nhanh nhẹn lên nhận giấy A0 mang về cho nhóm mình.`
      ]
    },
    {
      stepNumber: 3,
      stepTitle: '* Hoạt động 3: Lập kế hoạch thiết kế',
      teacherActivity: [
        `- Các con ơi, để thiết kế ra một chiếc thuyền nổi chúng ta phải đảm bảo mấy tiêu chí? (3 tiêu chí )`,
        ` Đó là những tiêu chí gì? Bạn nào có thể nhắc lại cho cô và cả lớp cùng nghe nào? (TC1: Thuyền phải có đầy đủ các phần như thân thuyền và cánh buồm.TC2: Phải nổi được và không bị chìm khi di chuyển trên bề mặt nước.TC3: Đẹp, kích thước bố cục cân đối, sử dụng sáng tạo các NVL)`,
        `- Và để thiết kế ra được chiếc thuyền nổi thì chúng mình cần có một bản kế hoạch rõ ràng, sử dụng nguyên vật liệu theo ý thích của mình. Bây giờ Cô xin mời các con về nhóm của mình cùng nhau vẽ bản thiết kế chiếc thuyền nhé!`,
        `- Cô đi đến các nhóm quan sát, gợi mở và hỗ trợ trẻ:`,
        `  + "Nhóm con vẽ thân thuyền dạng gì? Các con dự kiến dùng bao nhiêu lon bia/chai sữa/bẹ bạc hà?"`,
        `  + "Cột buồm các con cắm ở vị trí nào để thuyền giữ được thăng bằng?"`,
        `  + "Nhớ đánh dấu ký hiệu màu sắc và nguyên vật liệu vào bản thiết kế nhé!"`,
        `- Cho đại diện các nhóm giơ cao bản thiết kế, chia sẻ nhanh ý tưởng trước cả lớp.`,
        `- Mời đại diện các nhóm lên bàn nguyên vật liệu để lựa chọn các nguyên vật liệu theo đúng bản thiết kế mang về nhóm.`
      ],
      childrenActivity: [
        `- Trẻ đồng thanh trả lời: "3 tiêu chí ạ!" và đại diện trẻ nhắc lại rõ ràng 3 tiêu chí TC1, TC2, TC3.`,
        `- Trẻ về nhóm quây quần vẽ bản thiết kế lên giấy A0: vẽ thân thuyền, cánh buồm, phác họa kích thước và đánh dấu các nguyên vật liệu cần dùng.`,
        `- Trẻ tiếp thu gợi ý của cô, đo đạc ước lượng số lượng chi tiết cần thiết.`,
        `- Đại diện nhóm tự tin giơ bản thiết kế lên và thuyết trình: "Thưa cô và các bạn, đây là bản thiết kế chiếc thuyền của nhóm con...!"`,
        `- Đại diện các nhóm nhanh nhẹn lên bàn nguyên vật liệu, lựa chọn đúng lon bia, bẹ bạc hà, que xiên, chai sữa, vải nỉ theo bản thiết kế mang về nhóm.`
      ]
    },
    {
      stepNumber: 4,
      stepTitle: '* Hoạt động 4: Thiết kế và chế tạo',
      teacherActivity: [
        `- Cô mở nhạc không lời nhẹ nhàng tạo không gian tập trung và sáng tạo.`,
        `- Cho trẻ tiến hành chế tạo chiếc thuyền nổi theo đúng bản thiết kế của nhóm mình.`,
        `- Cô bao quát các nhóm, hỗ trợ kỹ năng và đảm bảo an toàn cho trẻ:`,
        `  + Hướng dẫn trẻ cách cầm kéo an toàn, cách bóc và miết chặt băng dính 2 mặt lên lon bia, chai nhựa.`,
        `  + Nhắc trẻ cẩn thận khi dùng xiên que cắm qua bẹ bạc hà, đính cánh buồm và lá cờ trang trí.`,
        `  + Khích lệ trẻ phối hợp ăn ý, giúp đỡ lẫn nhau hoàn thành sản phẩm.`,
        `- Hướng dẫn quy trình Thử nghiệm:`,
        `  + "Khi chiếc thuyền hoàn thành, cô mời các nhóm mang thuyền ra hồ nước để thử nghiệm xem có nổi được trên mặt nước không nhé!"`,
        `  + Đặt câu hỏi kiểm tra: "Thuyền của nhóm con nổi thế nào? Có bị nghiêng hay chìm không?"`,
        `- Nếu thuyền bị nghiêng/lật: Cô gợi mở để trẻ tự thảo luận giải pháp chỉnh sửa (thêm lon bia cân bằng, gia cố băng keo, chỉnh lại cột buồm).`
      ],
      childrenActivity: [
        `- Trẻ say sưa hợp tác chế tạo trong nhóm: bạn đo và cắt băng keo xốp, bạn dán ghép lon bia/ống hút làm thân thuyền, bạn xiên que làm cánh buồm và gắn cờ.`,
        `- Các nhóm hoàn thành thuyền, háo hức mang ra hồ nước thả thử nghiệm xem thuyền có nổi và lướt trên mặt nước không.`,
        `- Trẻ reo vui khi thấy thuyền nổi thăng bằng: "Cô ơi thuyền nhóm con nổi rồi!"`,
        `- Nhóm có thuyền bị nghiêng lập tức mang về bàn thảo luận, dán thêm băng keo, chỉnh lại vị trí cột buồm cho cân đối và thả thử nghiệm lại thành công.`,
        `- Cả nhóm cùng ngắm nhìn sản phẩm hoàn thiện đẹp mắt và chắc chắn.`
      ]
    },
    {
      stepNumber: 5,
      stepTitle: '* Hoạt động 5: Đánh giá và điều chỉnh',
      teacherActivity: [
        `- Cô tập trung trẻ lại quanh hồ nước / khu vực trưng bày, bật nhạc sôi động.`,
        `- Cô mời đại diện từng nhóm mang sản phẩm lên trưng bày, giới thiệu sản phẩm và đối chiếu với 3 tiêu chí ban đầu:`,
        `  + "Tên chiếc thuyền của nhóm con là gì? Được làm từ những nguyên vật liệu nào?"`,
        `  + "Chiếc thuyền của nhóm con đã đạt đủ 3 tiêu chí chưa? (Có thân và buồm; nổi được trên nước; đẹp và cân đối)."`,
        `- Cho từng nhóm thả thuyền trên mặt nước hồ để cả lớp cùng quan sát, kiểm chứng tiêu chí nổi và di chuyển.`,
        `- Cô mời các nhóm bạn nhận xét, khen ngợi vẻ đẹp sáng tạo, cách phối màu của thuyền nhóm bạn.`,
        `- Gợi mở để trẻ suy nghĩ, cải tiến:`,
        `  + "Trong quá trình làm nhóm con gặp khó khăn gì và đã khắc phục ra sao?"`,
        `  + "Nếu có thêm thời gian hoặc làm lần sau, nhóm con muốn điều chỉnh hoặc cải tiến thêm điều gì để chiếc thuyền đẹp và nổi tốt hơn nữa?"`,
        `- Cô nhận xét chung: Khen ngợi tinh thần đoàn kết, sự khéo léo và sáng tạo của tất cả các nhóm; tuyên dương ý thức bảo vệ môi trường qua việc tái chế lon bia, chai nhựa, lá cây thành những chiếc thuyền ý nghĩa tặng người dân làng chài.`,
        `- Hướng dẫn trẻ thu dọn nguyên vật liệu thừa, xếp gọn đồ dùng và đi rửa tay sạch sẽ.`
      ],
      childrenActivity: [
        `- Đại diện từng nhóm tự tin mang thuyền lên trưng bày, giới thiệu sản phẩm của nhóm mình và khẳng định thuyền đạt đủ cả 3 tiêu chí đề ra.`,
        `- Cả lớp hào hứng vỗ tay reo vui khi nhìn thấy thuyền của các bạn nổi thăng bằng và di chuyển trên mặt nước.`,
        `- Trẻ nhóm bạn tích cực giơ tay nhận xét, khen ngợi thuyền của bạn đẹp mắt, sáng tạo.`,
        `- Trẻ chia sẻ khó khăn lúc gắn kết lon bia và cách nhóm khắc phục; hào hứng nêu ý tưởng cải tiến: muốn làm thêm mái che, gắn thêm bánh lái nhỏ phía sau.`,
        `- Trẻ vui vẻ lắng nghe cô nhận xét, cùng cô thu gom vật liệu thừa, xếp gọn đồ dùng và rửa tay sạch sẽ bằng xà phòng.`
      ]
    }
  ] : [
    {
      stepNumber: 1,
      stepTitle: '* Hoạt động 1: Ổn định, tạo hứng thú, xác định vấn đề.',
      teacherActivity: [
        `- Cô tập trung trẻ, tạo không khí háo hức bằng một tình huống thực tế hoặc video clip hấp dẫn có vấn đề gắn liền với ${productShortName}.`,
        `- Cô đàm thoại gợi mở tư duy và đặt câu hỏi thách thức:`,
        `  + "Các con vừa quan sát thấy điều gì? Khi gặp tình huống đó, chúng mình cần có giải pháp gì để giải quyết?"`,
        `  + "Làm thế nào từ những nguyên vật liệu mở sẵn có (${materialDesc}), chúng mình có thể cùng nhau tạo nên ${productName} hoạt động thật hiệu quả và bền đẹp?"`,
        `- Cô cùng trẻ thảo luận và thống nhất xác định 3 tiêu chí cốt lõi (TC1, TC2, TC3) cho ${productShortName}:`,
        `  + TC1: Có đầy đủ các bộ phận cấu tạo chính của ${productShortName}.`,
        `  + TC2: Vận hành hiệu quả, đạt công năng ${productGoal}.`,
        `  + TC3: Hình dáng đẹp, kích thước cân đối, sử dụng sáng tạo các nguyên vật liệu mở.`,
        `- Cho trẻ đi tham quan mô hình mẫu gợi ý của cô.`
      ],
      childrenActivity: [
        '- Trẻ chăm chú theo dõi tình huống thực tế qua video clip, hào hứng bàn luận.',
        '- Trẻ phát biểu ý kiến: nêu nhận xét về vấn đề và hào hứng đề xuất giải pháp.',
        `- Trẻ đồng thanh đón nhận nhiệm vụ và ghi nhớ 3 tiêu chí thiết kế (TC1, TC2, TC3).`,
        '- Trẻ hào hứng đi tham quan mô hình mẫu gợi ý cùng cô.'
      ]
    },
    {
      stepNumber: 2,
      stepTitle: '* Hoạt động 2: Tưởng tượng',
      teacherActivity: [
        `- Cô cho trẻ về ngồi chữ U, đàm thoại về đặc điểm cấu tạo, công dụng của ${productShortName}:`,
        `  + "${productShortName} gồm có những bộ phận chính nào? Bộ phận nào giúp ${productGoal}?"`,
        `  + "Chúng mình sẽ chọn vật liệu gì làm phần khung chính? Ghép nối các bộ phận bằng cách nào cho thật bền chắc?"`,
        `- Mời trẻ về nhóm thảo luận và tưởng tượng cách thiết kế, hướng dẫn trẻ sử dụng các thiết bị điện tử (điện thoại, iPad) mà cô đã chuẩn bị để tra cứu video, hình ảnh liên quan.`,
        `- Trong khi trẻ thảo luận, cô đến các nhóm hỏi gợi mở ý tưởng chi tiết (kỹ năng thao tác, cấu tạo từng phần, vật liệu, trang trí).`,
        `- Hết giờ thảo luận, mời các nhóm chia sẻ những điều khám phá và tưởng tượng được trước lớp.`,
        `- Mời nhóm trưởng lên nhận giấy A0 để về lập kế hoạch thiết kế.`
      ],
      childrenActivity: [
        '- Trẻ ngồi chữ U, tích cực trả lời các câu hỏi khám phá về cấu tạo và nguyên lý của cô.',
        '- Trẻ về nhóm, sử dụng điện thoại, iPad tìm kiếm thông tin, video hình ảnh về sản phẩm.',
        '- Các nhóm ngồi quây quần thảo luận sôi nổi, cùng tưởng tượng và đề xuất các giải pháp thiết kế độc đáo cho nhóm mình.',
        '- Đại diện nhóm tự tin chia sẻ ý tưởng và giải pháp kỹ thuật trước lớp.',
        '- Nhóm trưởng nhanh nhẹn lên nhận giấy A0 mang về cho nhóm.'
      ]
    },
    {
      stepNumber: 3,
      stepTitle: '* Hoạt động 3: Lập kế hoạch thiết kế',
      teacherActivity: [
        `- Cô cùng trẻ nhắc lại 3 tiêu chí thiết kế (TC1, TC2, TC3).`,
        `- Cô phát giấy A0 và bút màu cho các nhóm cùng nhau thảo luận và vẽ bản phác thảo thiết kế sơ đồ sản phẩm:`,
        `  + Gợi ý trẻ phân công bạn vẽ dáng chính, bạn vẽ chi tiết các bộ phận, bạn ghi chú/tô màu ký hiệu nguyên vật liệu sử dụng.`,
        `  + Gợi mở trẻ ước lượng kích thước, hình dạng, số lượng chi tiết cần dùng.`,
        `- Cô đi từng nhóm bao quát, gợi mở giải pháp kỹ thuật nếu ý tưởng của trẻ chưa khả thi.`,
        `- Cô mời đại diện từng nhóm giơ cao bản thiết kế, tự tin chia sẻ nhanh ý tưởng trước cả lớp.`,
        `- Hướng dẫn đại diện các nhóm lên kho nguyên vật liệu mở chọn đúng số lượng và chủng loại vật liệu cần thiết mang về bàn.`
      ],
      childrenActivity: [
        '- Trẻ nhắc lại rõ ràng 3 tiêu chí TC1, TC2, TC3 của sản phẩm.',
        '- Các nhóm cùng nhau chụm đầu vẽ bản thiết kế lên giấy A0: phân công vẽ dáng, chi tiết và ghi chú ký hiệu vật liệu.',
        `- Đại diện nhóm tự tin giơ bản vẽ lên thuyết trình: "Thưa cô và các bạn, đây là bản thiết kế ${productShortName} của nhóm con...!"`,
        '- Đại diện các nhóm nhanh nhẹn lên chọn đúng các nguyên vật liệu theo đúng bản thiết kế mang về nhóm.'
      ]
    },
    {
      stepNumber: 4,
      stepTitle: '* Hoạt động 4: Thiết kế và chế tạo',
      teacherActivity: [
        `- Cô mở nhạc không lời nhẹ nhàng tạo không gian tập trung và sáng tạo.`,
        `- Cô cho trẻ tiến hành chế tạo ${productShortName} theo đúng bản thiết kế của nhóm mình.`,
        `- Cô bao quát lớp, đồng hành, khích lệ và hỗ trợ các nhóm thực hiện đúng theo bản vẽ:`,
        `  + Nhắc nhở trẻ tư thế ngồi an toàn, kỹ năng cầm kéo cắt tỉa, kỹ thuật bóc băng dính 2 mặt miết chặt, kỹ thuật gắn kết các mối nối.`,
        `- Hướng dẫn trẻ quy trình Thử nghiệm:`,
        `  + Khi sản phẩm thành hình, cô hướng dẫn các nhóm mang sản phẩm đến khu vực thử nghiệm thực tế: ${testAction}.`,
        `  + Cô hỏi kiểm tra: "Sản phẩm hoạt động thế nào? Có cân đối, chắc chắn không? Có gặp sự cố hay lỗi gì không?"`,
        `- Nếu phát sinh lỗi: Cô gợi mở để trẻ tự bàn bạc giải pháp chỉnh sửa (gia cố mối nối, cắt tỉa cân đối, dán thêm lớp đệm...).`,
        `- Động viên các nhóm hoàn thiện chi tiết trang trí thẩm mỹ cuối cùng.`
      ],
      childrenActivity: [
        '- Trẻ trong nhóm say sưa hợp tác chế tạo: bạn đo đạc cắt vật liệu, bạn dán ghép các mối nối, bạn trang trí tạo hình.',
        `- Trẻ hào hứng mang sản phẩm đến khu vực thử nghiệm, hồi hộp quan sát kết quả: ${testAction}.`,
        '- Trẻ cùng nhau phát hiện lỗi phát sinh và chỉnh sửa: cùng bàn bạc, gia cố thêm băng dính, điều chỉnh vị trí để sản phẩm hoàn thiện bền đẹp.',
        '- Cả nhóm vui mừng ngắm nhìn sản phẩm hoàn thành kiên cố và đẹp mắt.'
      ]
    },
    {
      stepNumber: 5,
      stepTitle: '* Hoạt động 5: Đánh giá và điều chỉnh',
      teacherActivity: [
        `- Cô bật nhạc sôi động, tổ chức ngày hội "Triển Lãm & Thuyết Trình Dự Án Sáng Tạo".`,
        `- Cô trân trọng mời đại diện từng nhóm lên trưng bày và trình diễn công năng sản phẩm trước cả lớp:`,
        `  + "Tên sản phẩm của nhóm con là gì? Được làm từ những nguyên vật liệu nào?"`,
        `  + "Sản phẩm của nhóm con đã đạt đủ 3 tiêu chí TC1, TC2, TC3 chưa?"`,
        `- Cho sản phẩm vận hành thử nghiệm trước cả lớp.`,
        `- Cô mời các bạn nhóm khác nhận xét, khen ngợi và đặt câu hỏi kích thích tư duy cải tiến:`,
        `  + "Trong quá trình chế tạo và thử nghiệm, nhóm con gặp khó khăn gì và đã khắc phục ra sao?"`,
        `  + "Nếu được làm lại hoặc có thêm thời gian, nhóm con muốn cải tiến thêm chi tiết gì để sản phẩm hoạt động xuất sắc hơn nữa?"`,
        `- Cô nhận xét chung: Tuyên dương tinh thần đoàn kết, tư duy sáng tạo của tất cả các bé; nhấn mạnh ý nghĩa của việc tái chế bảo vệ môi trường.`,
        `- Hướng dẫn trẻ thu gom các mẩu vật liệu thừa vào thùng phân loại rác, cất dụng cụ gọn gàng vào đúng nơi quy định.`
      ],
      childrenActivity: [
        '- Đại diện các nhóm tự tin mang sản phẩm lên sân khấu, thuyết trình rõ ràng về sản phẩm và biểu diễn công năng hoạt động trong tiếng vỗ tay của cả lớp.',
        '- Trẻ nhóm bạn nhiệt tình nhận xét, khen ngợi và học hỏi những sáng kiến hay.',
        '- Trẻ chia sẻ chân thành về khó khăn và giải pháp khắc phục; sôi nổi nêu các ý tưởng cải tiến độc đáo để nâng cấp sản phẩm.',
        '- Trẻ cùng cô thu dọn đồ dùng, phân loại nguyên vật liệu sạch sẽ, ngăn nắp.'
      ]
    }
  ];

  return {
    ...createBaseLessonPlan(data, formattedActivityName, `Tích hợp STEAM: Khoa học (S), Công nghệ (T), Kỹ thuật (E), Nghệ thuật (A), Toán học (M)`),
    planFormat: 'theo-du-an',
    steamModel: 'EDP',
    objectives: {
      title: '1. Kiến thức',
      knowledge: [
        scienceKnowledge[0],
        techKnowledge[0],
        engKnowledge[0],
        artKnowledge[0],
        mathKnowledge[0]
      ],
      skills: skillsList,
      qualities: attitudeList,
      competencies: [
        '- Năng lực giải quyết vấn đề và sáng tạo: Chủ động đề xuất ý tưởng, phát hiện lỗi kỹ thuật và linh hoạt điều chỉnh cải tiến.',
        '- Năng lực giao tiếp và hợp tác: Làm việc nhóm ăn ý, phân công công việc rõ ràng và tự tin thuyết trình về sản phẩm.',
        '- Năng lực tự lực: Tự giác lựa chọn nguyên vật liệu, chủ động thao tác và kiên trì hoàn thành sản phẩm đến cùng.'
      ],
      steamEDP: {
        knowledge: {
          science: scienceKnowledge,
          technology: techKnowledge,
          engineering: engKnowledge,
          art: artKnowledge,
          math: mathKnowledge
        },
        skills: skillsList,
        attitudes: attitudeList
      }
    },
    preparation: {
      location: locationClass,
      teacherItems: teacherPrep,
      childrenItems: childrenPrep,
      parentCoordination: ['- Không yêu cầu']
    },
    procedure: {
      title: 'III. Tổ chức hoạt động:',
      steps
    },
    evaluationNotes: [
      '- Trẻ đạt tốt: Đa số trẻ nắm vững quy trình thiết kế kỹ thuật EDP 5 bước, hào hứng phối hợp nguyên vật liệu mở và hoàn thành sản phẩm sáng tạo, hoạt động hiệu quả.',
      '- Trẻ cần hỗ trợ thêm: Một số trẻ còn lúng túng trong kỹ năng cắt kéo hoặc dán cố định các mối nối, giáo viên tiếp tục hỗ trợ và rèn luyện thêm trong giờ hoạt động góc.',
      '- Điều chỉnh phương pháp: Tiếp tục làm phong phú thêm kho nguyên vật liệu mở của lớp để trẻ thỏa sức sáng tạo đa dạng hơn trong các dự án tiếp theo.'
    ]
  };
}

/**
 * ĐIỀU PHỐI DỰ ÁN STEAM MẦM NON (TỰ ĐỘNG CHỌN TIẾT 5E HOẶC TIẾT EDP)
 */
export function synthesizeSteamProjectLessonPlan(data: any): LessonPlan {
  const model = detectSteamModel(data);
  if (model === '5E') {
    return synthesizeSteam5ELessonPlan(data);
  }
  return synthesizeSteamEDPLessonPlan(data);
}

// =========================================================================
// MASTER ROUTER: SYNTHESIZE LESSON PLAN FOR ANY SUBJECT
// =========================================================================
export function synthesizeUniversalLessonPlan(data: any, customPEPlan?: any): LessonPlan {
  // Helper to ensure 100% 5 steps
  const sanitize = (plan: LessonPlan) => {
    return sanitizeLessonPlanProcedure(plan);
  };

  // Priority: If user chose Lớp ghép (mixed-age group)
  if (data.ageGroup === 'lop-ghep') {
    return sanitize(synthesizeLopGhepLessonPlan(data));
  }

  // If user chose STEAM Project format (Hình thức 2: Theo dự án STEAM)
  if (data.planFormat === 'theo-du-an') {
    return sanitize(synthesizeSteamProjectLessonPlan(data));
  }

  const domain = detectActivityDomain(data);

  // If user chose "Dạy trò chơi mới", route directly to new game pedagogy
  if (domain === 'new-game') {
    return sanitize(synthesizeTroChoiMoiLessonPlan(data));
  }

  // Highest priority: If user chose Physical Education domain, ALWAYS synthesize PE regardless of age group!
  if (domain === 'physical-edu') {
    return sanitize(customPEPlan ? customPEPlan(data) : synthesizeTheChatLessonPlan(data));
  }

  let result: LessonPlan;
  switch (domain) {
    case 'object-activity':
      result = synthesizeHoatDongVoiDoVatLessonPlan(data);
      break;
    case 'art':
      result = synthesizeTaoHinhLessonPlan(data);
      break;
    case 'math':
      result = synthesizeToanLessonPlan(data);
      break;
    case 'letters':
      result = synthesizeChuCaiLessonPlan(data);
      break;
    case 'literature':
      result = synthesizeVanHocLessonPlan(data);
      break;
    case 'music':
      result = synthesizeAmNhacLessonPlan(data);
      break;
    case 'social-emotional':
      result = synthesizeTinhCamXaHoiLessonPlan(data);
      break;
    case 'outdoor':
      result = synthesizeHdNgoaiTroiLessonPlan(data);
      break;
    case 'corners':
      result = synthesizeHdGocLessonPlan(data);
      break;
    case 'afternoon':
      result = synthesizeHdChieuLessonPlan(data);
      break;
    case 'language-toddler':
      result = synthesizeNhaTreLessonPlan(data);
      break;
    case 'social-discovery':
      result = synthesizeKhamPhaXaHoiLessonPlan(data);
      break;
    case 'discovery':
    default:
      if (isNhaTreAgeGroup(data.ageGroup)) {
        result = synthesizeNhaTreLessonPlan(data);
      } else {
        result = synthesizeKhamPhaLessonPlan(data);
      }
      break;
  }
  return sanitize(result);
}

/**
 * Builds AI Prompt containing rich, subject-specific pedagogical instructions for Gemini
 */
export function buildSubjectSpecificAIPrompt(
  data: any,
  recentOpenings?: string[],
  forcedOpeningStyle?: string,
  forcedTeachingForm?: TeachingFormInfo
): string {
  const {
    schoolName,
    locationName,
    ageGroup,
    ageGroupLabel,
    ghepType,
    mainTheme,
    subTheme,
    lessonName,
    activityType,
    activityTypeLabel,
    duration,
    teacherName,
    planFormat,
  } = data;

  const domain = detectActivityDomain(data);
  const isNhaTre = isNhaTreAgeGroup(ageGroup);
  const isMG34 = ageGroup === '3-4-tuoi';
  const isMG45 = ageGroup === '4-5-tuoi';
  const isMG56 = ageGroup === '5-6-tuoi';
  const isGhep = ageGroup === 'lop-ghep';
  const isSteam = planFormat === 'theo-du-an';

  // Priority: If user chose Lớp ghép, dispatch to specialized prompt generator
  if (isGhep) {
    return buildLopGhepAIPrompt(data, recentOpenings, forcedOpeningStyle, forcedTeachingForm);
  }

  const specificLessonType = resolveSpecificLessonType(domain, data);

  const resolvedOpening = forcedOpeningStyle || resolveOpeningStyle(data);
  const openingStyleObj = OPENING_STYLES.find(s => s.id === resolvedOpening) || OPENING_STYLES[0];
  const rawTeachingForm = forcedTeachingForm || resolveTeachingForm(data);
  const teachingFormObj = adaptTeachingFormForDomain(rawTeachingForm, domain, data.lessonName);

  const rawObjectives = data.objectives || data.customObjectives;
  let formattedTargetObjectives = '';
  if (rawObjectives) {
    if (typeof rawObjectives === 'string' && rawObjectives.trim()) {
      formattedTargetObjectives = rawObjectives.trim();
    } else if (Array.isArray(rawObjectives) && rawObjectives.length > 0) {
      formattedTargetObjectives = rawObjectives.join('\n');
    } else if (typeof rawObjectives === 'object') {
      const parts: string[] = [];
      if (rawObjectives.knowledge) parts.push(`- Kiến thức: ${Array.isArray(rawObjectives.knowledge) ? rawObjectives.knowledge.join('; ') : rawObjectives.knowledge}`);
      if (rawObjectives.skills) parts.push(`- Kỹ năng: ${Array.isArray(rawObjectives.skills) ? rawObjectives.skills.join('; ') : rawObjectives.skills}`);
      if (rawObjectives.qualities) parts.push(`- Phẩm chất: ${Array.isArray(rawObjectives.qualities) ? rawObjectives.qualities.join('; ') : rawObjectives.qualities}`);
      if (rawObjectives.competencies) parts.push(`- Năng lực: ${Array.isArray(rawObjectives.competencies) ? rawObjectives.competencies.join('; ') : rawObjectives.competencies}`);
      formattedTargetObjectives = parts.join('\n');
    }
  }

  let domainInstructions = '';

  if (isSteam) {
    const steamModel = detectSteamModel(data);
    if (steamModel === '5E') {
      domainInstructions = `
LĨNH VỰC MÔN HỌC: DỰ ÁN GIÁO DỤC STEAM THEO MÔ HÌNH 5E (ENGAGE - EXPLORE - EXPLAIN - ELABORATE - EVALUATE)
ĐỀ TÀI: "${lessonName}"
CHUẨN BỐ CỤC THEO ĐÚNG KHUNG MẪU SƯ PHẠM TIẾT 5E:
1. TIÊU ĐỀ:
   GIÁO ÁN
   Lĩnh vực: ${activityTypeLabel || 'Phát triển ngôn ngữ'}
   - ${lessonName.includes(':') ? lessonName : (activityType === 'lam-quen-van-hoc' ? `Thơ: ${lessonName}` : lessonName)}

2. PHẦN I. MỤC ĐÍCH - YÊU CẦU:
   BẮT BUỘC ĐỦ CÁC THÀNH TỐ STEAM BÁM SÁT NỘI DUNG BÀI DẠY:
   - S- Khoa học:
     + Trẻ biết tên bài thơ/câu chuyện/bài học, biết tên tác giả (nếu có).
     + Trẻ nắm được nội dung bài học, biết trả lời các câu hỏi đàm thoại của cô rõ ràng, đủ câu.
   - T- Công nghệ:
     + Máy tính, ti vi, slide trình chiếu sinh động, video clip AI minh họa nội dung bài học.
     + Trẻ biết sử dụng những bức tranh nhỏ để ghép lại thành bức tranh cụ thể (hoặc học liệu số/dụng cụ trực quan).
   - E- Kỹ thuật:
     + Trẻ có kỹ năng trả lời câu hỏi rõ ràng, mạch lạc, nói đủ câu, đúng nội dung bài học.
     + Trẻ có kỹ năng đọc thơ/kể chuyện diễn cảm theo nội dung bài.
     + Rèn kỹ năng chú ý, ghi nhớ, phát triển vốn từ và cách phát âm cho trẻ. Phát triển khả năng chú ý, tưởng tượng của trẻ.
   - A- Nghệ thuật:
     + Trẻ hứng thú tham gia vào giờ học, vâng lời cô giáo.
     + Trẻ yêu thương trường lớp, gia đình, bạn bè; biết mời ông bà cha mẹ, biết nhường nhịn em bé và biết giữ gìn vệ sinh.
   (Nếu bài có yếu tố số đếm, hình khối: thêm M- Toán: đếm số lượng, so sánh).

3. PHẦN II. CHUẨN BỊ:
   1. Địa điểm:
      - Lớp ${ageGroupLabel || '4 - 5 tuổi'} trường Mầm non ${schoolName || 'Yên Lư'}.
   2. Đồ dùng của cô:
      - Máy tính, Ti vi, nhạc, Tranh ảnh, bài giảng điện tử (paiboi) về bài học, trang phục gọn gàng, tâm lý thoải mái, mũ mây, đồ dùng biểu diễn...
   3. Đồ dùng của trẻ:
      - Chiếu ngồi, ghế ngồi, trang phục gọn gàng, tâm lý thoải mái, vui vẻ, bộ tranh ghép cho các đội.

4. PHẦN III. CÁCH TIẾN HÀNH (BẢNG 2 CỘT TƯƠNG ỨNG 1-1: HOẠT ĐỘNG CỦA CÔ | HOẠT ĐỘNG CỦA TRẺ):
   *E1: Khơi gợi, gắn kết:
     - Lời chào rộn rã, giới thiệu câu lạc bộ, giới thiệu các đội chơi (Đội chim non, gà con, thỏ ngọc) và cô giáo đồng hành.
     - Trò chơi gắn kết: "Bé khéo léo" bật qua 3 vòng thể dục lấy tranh ghép lên bảng tạo thành bức tranh hoàn chỉnh.
     - Cô hỏi từng đội về tranh ghép được, cô khái quát và tặng quà kết nối vào bài học.
   *E2: Khám phá:
     - Tặng tranh cho các đội về chỗ sắp xếp, thảo luận, tưởng tượng nội dung.
     - Đại diện 3 tổ lên gắn tranh và nói ý tưởng theo ý hiểu của trẻ (cô không vội nhận xét đúng sai).
     - Cô đọc/giới thiệu bài lần 1 diễn cảm, kết hợp điệu bộ cử chỉ.
     - Hỏi trẻ tên bài, tên tác giả; cho cả lớp, cá nhân nhắc lại.
     - Mời đại diện các đội lên sắp xếp lại các bức tranh theo đúng nội dung và trình tự bài vừa nghe.
   *E3: Giải thích:
     - Cô đọc/thể hiện lần 2 kết hợp hình ảnh trình chiếu trên màn hình ti vi.
     - Đàm thoại theo nội dung bài: Đặt hệ thống câu hỏi chi tiết từ nhận biết đến mô tả, suy nghĩ.
     - Giảng từ khó ngắn gọn, dễ hiểu.
     - Giảng nội dung trọng tâm của bài.
     - Giáo dục trẻ nhẹ nhàng (ngoan ngoãn, vâng lời, lễ phép, giữ vệ sinh...).
     - Hướng dẫn trẻ luyện tập/đọc thơ: Cả lớp đọc cùng cô 2-3 lần, thi đua giữa các tổ, nhóm bạn trai/bạn gái, cá nhân; cô chú ý sửa ngọng, sửa sai ngữ điệu.
   *E4: Củng cố:
     - Cho trẻ xem bài học được chuyển thể thành phim/video hoạt hình AI sinh động trên màn hình ti vi.
     - Hỏi trẻ củng cố lại tên bài học, lồng ghép liên hệ giáo dục.
   *E5: Đánh giá:
     - Sau khi học xong bài này con có cảm nhận gì về bài học? Con học tập được điều gì?
     - 3-4 trẻ nói lên cảm nhận chân thực của mình.
     - Cô nhận xét động viên, khen ngợi trẻ tích cực, kết thúc tiết học trong giai điệu vui vẻ.
`;
    } else {
      domainInstructions = `
LĨNH VỰC MÔN HỌC: DỰ ÁN GIÁO DỤC STEAM THEO QUY TRÌNH THIẾT KẾ KỸ THUẬT EDP (ENGINEERING DESIGN PROCESS 5 BƯỚC)
ĐỀ TÀI DỰ ÁN: "${lessonName}"
CHUẨN BỐ CỤC THEO ĐÚNG KHUNG MẪU SƯ PHẠM TIẾT EDP:
1. TIÊU ĐỀ:
   Hoạt động giáo dục STEAM thiết kế quy trình EDP
   Tên hoạt động: ${lessonName.startsWith('Thiết kế') || lessonName.startsWith('Chế tạo') ? lessonName : `Thiết kế ${lessonName}`}

2. PHẦN I. MỤC TIÊU:
   1. Kiến thức:
      - S - Khoa học: Trẻ nêu được tên gọi đặc điểm, cấu tạo, công dụng của sản phẩm. Mô tả được ý tưởng thiết kế và trình bày được đặc điểm, cấu tạo, hình dạng, nguyên vật liệu cần sử dụng để làm sản phẩm. Trẻ biết được tính chất của các nguyên vật liệu: Chìm-nổi, thấm nước- không thấm nước, nhẹ, bền...
      - T - Công nghệ: Trẻ nêu được các nguyên vật liệu và dụng cụ phù hợp để tạo ra sản phẩm. Trẻ biết sử dụng các thiết bị công nghệ như điện thoại, máy tính để xem video hình ảnh về việc chế tạo sản phẩm hay hình ảnh các loại sản phẩm khác nhau.
      - E - Kĩ thuật: Biết cách xây ý tưởng thiết kế, biết cách phối hợp các kỹ năng cắt, dán, tô màu khi thực hiện. Trình bày được các bước và quy trình thiết kế để tạo ra sản phẩm.
      - A - Nghệ thuật: Biết cách trang trí để tạo ra sự sáng tạo cho sản phẩm. Nhận ra vẻ đẹp, hài hoà, cân đối của sản phẩm được thiết kế, trang trí hoàn thiện. Thể hiện được ý kiến cá nhân bằng lời nói về cái đẹp, hài hoà, cân đối của sản phẩm.
      - M - Toán: Trẻ biết cách đo và nói lên được kết quả đo, so sánh, ước lượng kích thước, hình dạng, cân bằng khối lượng để sản phẩm hoạt động hiệu quả.
   2. Kỹ năng:
      - Quan sát, tìm tòi, khám phá, đặt câu hỏi liên quan tới sản phẩm ( S)
      - Lựa chọn được nguyên vật liệu, dụng cụ thiết kế được sản phẩm (T)
      - Phác thảo được ý tưởng vê sản phẩm định thiết kế và các bước thiết kế sản phẩm. Xây dưng được các bước thiết kế sản phẩm bằng kĩ thuật đo, cắt dán, …( E)
      - Tạo được sản phẩm từ các nguyên vật liệu và kĩ thuật cắt dán, vẽ trang trí,.. (A)
      - Xác định được kiểu xếp cạnh, hình dạng, số lượng chi tiết của sản phẩm (M).
   3. Thái độ:
      - Trẻ tự tin, tích cực, sáng tạo, yêu thích khám phá.
      - Mong muốn được chia sẻ với bạn bè và cố gắng hoàn thành công việc được giao.
      - Chủ động biết phối hợp với bạn để thực hiện hoạt động, giữ gìn sản phẩm.
      - Có ý thức tiết kiệm, bảo vệ môi trường qua việc tái chế vật liệu.

3. PHẦN II. CHUẨN BỊ:
   - Không gian tổ chức: Ngoài lớp học sạch sẽ, thoáng mát (hoặc trong lớp học rộng rãi, an toàn).
   - Đồ dùng phương tiện:
   * Đồ dùng của cô.
   - Nhạc không lời, bài giảng Powerpoint, một số sản phẩm/mô hình mẫu của cô, giá để tranh, giấy A0 cho trẻ thiết kế, khu vực/hồ nước thử nghiệm.
   * Đồ dùng của trẻ
   - Đồ dùng tham gia trải nghiệm : Khăn lau tay, kéo, bút chì, thước, băng keo xốp 2 mặt, dây len, bàn thấp cho trẻ ngồi theo nhóm.
   - Các thiết bị điện tử như điện thoại, ipad,..
   - Nguyên vật liệu đa dạng khác nhau: xốp, que kem gỗ, chai nhựa, nắp chai, ống hút, lá cây, bìa carton, nỉ nhiều màu...

4. PHẦN III. TỔ CHỨC HOẠT ĐỘNG (BẢNG 2 CỘT TƯƠNG ỨNG 1-1: HOẠT ĐỘNG CỦA CÔ | HOẠT ĐỘNG CỦA TRẺ):
   * Hoạt động 1: Ổn định, tạo hứng thú, xác định vấn đề.
     - Cô dẫn dắt bằng thơ hoặc tình huống thực tế hấp dẫn có vấn đề gắn liền với sản phẩm.
     - Xác định rõ nhiệm vụ thiết kế và đưa ra 3 tiêu chí cốt lõi (TC1, TC2, TC3) cho sản phẩm (ví dụ với thuyền: TC1: Có thân và buồm; TC2: Nổi được trên mặt nước; TC3: Đẹp, cân đối, sử dụng NVL sáng tạo).
     - Cho trẻ đi quan sát mô hình mẫu gợi ý.
   * Hoạt động 2: Tưởng tượng
     - Cho trẻ ngồi chữ U, đàm thoại về đặc điểm cấu tạo, công dụng, cách làm, nguyên vật liệu.
     - Trẻ về nhóm sử dụng thiết bị điện tử (điện thoại, iPad) để tra cứu video, hình ảnh và thảo luận ý tưởng.
     - Cô đến từng nhóm hỏi gợi mở ý tưởng chi tiết (kỹ năng thao tác, cấu tạo từng phần, vật liệu, trang trí).
     - Trẻ về vị trí chia sẻ ý tưởng và giải pháp kỹ thuật trước lớp.
     - Mời nhóm trưởng lên nhận giấy A0 về lập kế hoạch thiết kế.
   * Hoạt động 3: Lập kế hoạch thiết kế
     - Nhắc lại 3 tiêu chí (TC1, TC2, TC3).
     - Các nhóm cùng nhau vẽ bản thiết kế lên giấy A0, chú thích vật liệu và ước lượng kích thước.
     - Đại diện nhóm tự tin giơ bản thiết kế chia sẻ ý tưởng trước cả lớp.
     - Đại diện nhóm lên kho nguyên vật liệu mở chọn vật liệu mang về bàn.
   * Hoạt động 4: Thiết kế và chế tạo
     - Mở nhạc nhẹ nhàng, trẻ cùng nhau hợp tác chế tạo theo đúng bản vẽ thiết kế.
     - Cô bao quát, hỗ trợ kỹ năng cắt dán, gắn kết mối nối, an toàn.
     - Hướng dẫn trẻ mang sản phẩm ra khu vực thử nghiệm thực tế.
     - Nếu sản phẩm bị lỗi: trẻ tự phát hiện và điều chỉnh, sửa chữa tại chỗ.
   * Hoạt động 5: Đánh giá và điều chỉnh
     - Tổ chức trưng bày, đại diện nhóm thuyết trình và đối chiếu 3 tiêu chí (TC1, TC2, TC3).
     - Cho sản phẩm vận hành thử nghiệm trực tiếp trước lớp.
     - Các nhóm nhận xét sản phẩm của nhau, nêu khó khăn và cách khắc phục; nêu ý tưởng muốn điều chỉnh/cải tiến nếu được làm tiếp.
     - Cô nhận xét chung, tuyên dương tinh thần sáng tạo, ý thức bảo vệ môi trường qua việc tái chế vật liệu, dọn dẹp vệ sinh.
`;
    }
  } else {
    switch (domain) {
    case 'new-game': {
      domainInstructions = `
LĨNH VỰC MÔN HỌC: TIẾT DẠY TRÒ CHƠI MỚI (CHUẨN SƯ PHẠM MẦM NON CHO MỌI CHƯƠNG TRÌNH / LĨNH VỰC)
ĐỀ TÀI: DẠY TRÒ CHƠI MỚI: "${lessonName.replace(/^(dạy\s+)?trò\s+chơi(\s+mới)?\s*[:\-\—]?\s*/i, '')}"
CHƯƠNG TRÌNH GẮN LIỀN: ${data.gameProgram || data.activityTypeLabel || 'Chương trình phát triển toàn diện'}

QUY TẮC ĐẶC BIỆT QUAN TRỌNG VỀ CÁCH CHƠI VÀ LUẬT CHƠI (BẮT BUỘC CHUẨN XÁC NGUYÊN BẢN THEO ĐẶC THÙ CỦA TỪNG TRÒ CHƠI):
1. TUYỆT ĐỐI KHÔNG VIẾT CHUNG CHUNG HOẶC ÁP ĐẶT KHUNG CHẠY TIẾP SỨC QUA CHƯỚNG NGẠI VẬT RỒI ĐẬP TAY CHO MỌI TRÒ CHƠI!
2. Mỗi trò chơi mầm non có luật chơi, cách chơi, đội hình, đồ dùng và cơ chế vận hành hoàn toàn khác nhau. PHẢI viết chuẩn xác 100% nguyên bản của trò chơi đó.
3. VÍ DỤ CHUẨN MỰC BẮT BUỘC CHO TRÒ CHƠI "KÉO CO":
   - CÁCH CHƠI: "Để chơi trò chơi kéo co, đầu tiên hai đội với số lượng thành viên bằng nhau sẽ đứng đối diện nhau qua một vạch ranh giới trung tâm được vẽ trên mặt đất, đồng thời cùng nắm chặt vào một sợi dây thừng có buộc một dải vải màu làm mốc ở chính giữa sao cho dải vải này nằm ngay trên vạch ranh giới. Khi nghe thấy tiếng còi hoặc hiệu lệnh bắt đầu của trọng tài, tất cả các thành viên của cả hai bên phải lập tức hạ thấp trọng tâm, bám chặt chân xuống đất, ngả người về phía sau và dùng tổng lực phối hợp nhịp nhàng để kéo sợi dây thừng về phía phần sân của mình. Quá trình thi đấu diễn ra liên tục cho đến khi dải vải màu ở giữa sợi dây bị kéo hoàn toàn qua vạch ranh giới về phía một đội, lúc đó đội kéo được dải vải về sân mình sẽ được tuyên bố là đội chiến thắng hiệp đấu."
   - LUẬT CHƠI: "Chỉ được kéo khi nghe thấy tiếng còi hoặc hiệu lệnh bắt đầu của trọng tài. Các thành viên phải nắm chắc dây thừng, tuyệt đối không được buông tay bất thình lình để tránh làm ngã bạn. Đội nào kéo được dải vải màu vượt hoàn toàn qua vạch ranh giới sang phần sân của mình trước là đội chiến thắng hiệp đấu đó. Nếu có thành viên bị ngã hoặc vi phạm xuất phát trước hiệu lệnh thì hiệp đấu sẽ được tổ chức lại để đảm bảo công bằng."
4. TƯƠNG TỰ CHO CÁC TRÒ CHƠI KHÁC:
   - MÈO ĐUỔI CHUỘT: Trẻ nắm tay làm hang giơ cao, Mèo đuổi theo đúng hang Chuột vừa chui qua, đọc đồng dao rộn rã.
   - CÁO VÀ THỎ: Thỏ nhảy chụm chân đi kiếm ăn, Cáo xuất hiện thì thỏ chạy nhanh về đúng chuồng của mình (mỗi chuồng 1-2 thỏ).
   - RỒNG RẮN LÊN MÂY: Nối vạt áo uốn lượn đọc đồng dao, đối đáp với Thầy thuốc, người đứng đầu dang tay che chở, đuôi né tránh.
   - BỊT MẮT BẮT DÊ: Khăn bịt mắt an toàn, dê rung chuông kêu be be, người bắt lắng tai định hướng nguồn âm thanh.
   - TÌM ĐÚNG SỐ NHÀ / VỀ ĐÚNG CHUỒNG: Cầm thẻ số lượng/chữ số/hình khối, nghe hiệu lệnh chạy về đúng nhà có biển số/hình tương ứng.
   - CHIẾC GHẾ ÂM NHẠC: Đi vòng quanh nhún nhảy theo nhạc, nhạc tắt đột ngột phản xạ nhanh ngồi vào ghế trống (số ghế ít hơn số trẻ 1 chiếc).
   - CHIẾC TÚI KỲ DIỆU: Luồn tay sờ nắn không nhìn mắt, cảm nhận hình dáng, độ cứng/mềm/sần sùi, miêu tả rồi rút ra kiểm chứng.
   - TẬP TẦM VÔNG: Ngồi đối diện giấu viên sỏi/đồ chơi trong lòng bàn tay, xoay vòng đọc đồng dao, dứt câu đố bạn chỉ đúng tay có vật.

TIẾN TRÌNH HOẠT ĐỘNG BẮT BUỘC ĐỦ 5 BƯỚC SƯ PHẠM DẠY TRÒ CHƠI MỚI (CHUẨN CÔNG VĂN 388):
- Bước 1: 1. Gây hứng thú – Giới thiệu trò chơi mới (Dẫn dắt tự nhiên bằng tình huống thực tế, bài hát vui nhộn hoặc câu đố dí dỏm, tạo không khí hào hứng và giới thiệu tên trò chơi mới "${lessonName}").
- Bước 2: 2. Khám phá – Hướng dẫn cách chơi, luật chơi và cô chơi mẫu (Trọng tâm):
    + Giảng giải CÁCH CHƠI chuẩn xác, chi tiết, dễ hiểu bám đúng luật của trò chơi đó.
    + Phổ biến LUẬT CHƠI rõ ràng, nhấn mạnh các quy tắc an toàn và điều kiện chiến thắng.
    + CÔ CHƠI MẪU: Lần 1: cô làm mẫu toàn bộ thao tác chậm rãi vừa làm vừa phân tích; Lần 2: mời 1-2 trẻ nhanh nhẹn chơi mẫu cùng cô để cả lớp quan sát thực tế.
    + Đàm thoại củng cố: hỏi trẻ tên trò chơi, tư thế/hành động khi nghe hiệu lệnh, các lỗi phạm quy.
- Bước 3: 3. Bé thực hành trải nghiệm trò chơi:
    + Lượt 1: Chơi thử làm quen nhịp điệu (cô bao quát, hướng dẫn trẻ còn lúng túng, uốn nắn tư thế đúng).
    + Lượt 2: Thi đua giữa các tổ/đội sôi nổi (bật nhạc cổ vũ, cô làm trọng tài công tâm).
    + Lượt 3: Nâng cao thử thách / Đổi vai chơi (tăng độ khó, đổi sân hoặc đổi vai chơi tạo không khí hào hứng).
- Bước 4: 4. Chia sẻ – Nhận xét sau khi chơi & Mở rộng:
    + Trẻ chia sẻ cảm xúc, đội thắng chia sẻ bí quyết phối hợp; cô nhận xét công tâm, biểu dương tinh thần đoàn kết, trung thực.
    + Mở rộng: Dặn dò trẻ rủ bạn cùng chơi vào giờ hoạt động ngoài trời, hoạt động góc hoặc khi về nhà.
- Bước 5: 5. Đánh giá – Điều chỉnh & Hồi tĩnh / Kết thúc:
    + Cho trẻ đi dạo thả lỏng tay chân, hồi tĩnh nhẹ nhàng theo điệu nhạc êm dịu.
    + Khen ngợi cả lớp, cùng cô thu dọn đồ dùng đồ chơi gọn gàng vào nơi quy định.`;
      break;
    }

    case 'object-activity':
      domainInstructions = `
LĨNH VỰC MÔN HỌC: HOẠT ĐỘNG VỚI ĐỒ VẬT (NHÀ TRẺ 18 - 24 THÁNG & 24 - 36 THÁNG: RÈN VẬN ĐỘNG TINH)
PHƯƠNG PHÁP BẮT BUỘC (5 BƯỚC SƯ PHẠM HOẠT ĐỘNG VỚI ĐỒ VẬT):
1. ĐỐI TƯỢNG VÀ THAO TÁC: "${lessonName}" tập trung phát triển vận động tinh của ngón tay, bàn tay (xếp chồng, lồng hộp, xâu vòng, đóng cọc, xếp đường đi/hàng rào...).
2. TIẾN TRÌNH 5 BƯỚC:
   - Bước 1: 1. Hoạt động 1: Tạo cảm xúc và hứng thú (Vật thật/đồ chơi trực quan gần gũi, âm thanh vui tai, cô trò chuyện âu yếm vỗ về).
   - Bước 2: 2. Hoạt động 2: Quan sát mẫu và hướng dẫn thao tác (Cô thị phạm chậm rãi từng động tác ngón tay, mắt nhìn, phối hợp tay - mắt, cho trẻ nhắc lại từ ngắn).
   - Bước 3: 3. Hoạt động 3: Trẻ thực hành thao tác với đồ vật (Mỗi trẻ một rổ đồ chơi, cô đến từng trẻ cầm tay uốn nắn, rèn nói từ ngữ thao tác).
   - Bước 4: 4. Hoạt động 4: Trò chơi vận dụng - Giao lưu sản phẩm (Cùng ngắm nhìn sản phẩm, vận dụng tình huống chơi nhẹ nhàng theo nhạc).
   - Bước 5: 5. Hoạt động 5: Khen ngợi và cất dọn đồ chơi (Cô khen ngợi đôi tay khéo léo, trẻ tự xếp đồ chơi vào rổ gọn gàng, rửa tay).`;
      break;

    case 'physical-edu':
      domainInstructions = `
LĨNH VỰC MÔN HỌC: GIÁO DỤC PHÁT TRIỂN THỂ CHẤT (VẬN ĐỘNG CƠ BẢN + TRÒ CHƠI VẬN ĐỘNG)
PHƯƠNG PHÁP BẮT BUỘC KHI SOẠN GIÁO ÁN PHÁT TRIỂN THỂ CHẤT:
1. KHÓA CHUYÊN MÔN: Tên bài "${lessonName}" chứa các động tác bò, đi, chạy, bật, ném, bắt, chuyền, trườn, trèo... BẮT BUỘC LÀ VẬN ĐỘNG CƠ BẢN.
2. TIẾN TRÌNH HOẠT ĐỘNG PHẢI ĐỦ 5 BƯỚC CHUẨN THỂ CHẤT:
   - Bước 1: Bước 1. Khởi động – Tạo tình huống học tập (lời dẫn tạo tình huống bám sát tên bài "${lessonName}", kiểm tra sức khỏe/trang phục, khởi động các khớp theo nhạc, đoàn tàu kết hợp các kiểu đi -> đứng hàng dãn cách).
   - Bước 2: Bước 2. Khám phá – Trải nghiệm nhiệm vụ vận động:
       + a. Bài tập phát triển chung (BTPTC): đủ 4 động tác Tay, Chân, Bụng/Lườn, Bật; ĐỘNG TÁC NHẤN MẠNH BỔ TRỢ PHẢI PHỤC VỤ TRỰC TIẾP CHO VẬN ĐỘNG "${lessonName}".
       + b. Vận động cơ bản: "${lessonName}" (giao nhiệm vụ, cho trẻ thử nghiệm tự khám phá, gợi mở câu hỏi; cô làm mẫu phân tích kỹ thuật chuẩn xác).
   - Bước 3: Bước 3. Chia sẻ – hình thành cách thực hiện (trẻ chia sẻ cách thực hiện hiệu quả; cô chuẩn hóa kỹ thuật; trẻ thực hành lần lượt từng đôi, 2 đội thi đua tiếp sức, cô sửa sai kỹ thuật).
   - Bước 4: Bước 4. Luyện tập – Vận dụng (Trò chơi vận động rèn thể lực phù hợp với bài dạy).
   - Bước 5: Bước 5. Hồi tĩnh – Đánh giá (Nhận xét tuyên dương và hồi tĩnh thả lỏng nhẹ nhàng).
3. TUYỆT ĐỐI KHÔNG SOẠN THEO PHƯƠNG PHÁP KHÁM PHÁ KHOA HỌC HAY MÔN KHÁC.`;
      break;

    case 'art':
      domainInstructions = `
LĨNH VỰC MÔN HỌC: HOẠT ĐỘNG TẠO HÌNH (Vẽ / Nặn / Xé dán / Cắt dán / In ấn / Sáng tạo vật liệu tái chế)
PHƯƠNG PHÁP BẮT BUỘC KHI SOẠN GIÁO ÁN TẠO HÌNH:
1. TIẾN TRÌNH HOẠT ĐỘNG PHẢI ĐỦ 5 BƯỚC CHUẨN SƯ PHẠM TẠO HÌNH:
   - Bước 1: 1. Khởi động và gây hứng thú (câu đố, bài hát, vật thật, tạo tình huống thẩm mỹ về "${lessonName}").
   - Bước 2: 2. Quan sát và đàm thoại tác phẩm mẫu / vật thật (phân tích đường nét, hình khối, màu sắc, bố cục, chất liệu).
   - Bước 3: 3. Cô hướng dẫn thao tác kỹ năng & thăm dò ý tưởng của trẻ (thị phạm kỹ năng vẽ/nặn/xé dán, hỏi trẻ ý tưởng: "Con sẽ vẽ/nặn gì? Chọn màu gì? Có chi tiết phụ nào không?").
   - Bước 4: 4. Trẻ thực hành sáng tạo (trẻ về bàn làm việc, cô mở nhạc không lời êm dịu, bao quát, gợi ý cho trẻ lúng túng, khích lệ trẻ khá sáng tạo).
   - Bước 5: 5. Trưng bày và nhận xét sản phẩm (mang lên giá trưng bày, trẻ tự giới thiệu bài của mình, nhận xét bài của bạn, cô tổng kết tuyên dương).
2. TUYỆT ĐỐI KHÔNG SOẠN THEO PHƯƠNG PHÁP THỂ DỤC HAY KHÁM PHÁ. MỌI HOẠT ĐỘNG ĐỀU QUAY QUANH ĐÔI TAY KHÉO LÉO VÀ SỰ SÁNG TẠO NGHỆ THUẬT.`;
      break;

    case 'math': {
      const mathBranch = detectMathBranch(lessonName, data.description);
      if (mathBranch === 'geometry') {
        const { shapeNames } = extractShapesFromTopic(lessonName);
        const shapesText = shapeNames.join(', ');
        domainInstructions = `
LĨNH VỰC MÔN HỌC: LÀM QUEN VỚI TOÁN - PHÂN MÔN: HÌNH HỌC VÀ HÌNH KHỐI (GEOMETRY & SHAPES)
ĐỀ TÀI: "${lessonName}"
CÁC HÌNH HỌC / HÌNH KHỐI MỤC TIÊU: ${shapesText}

========================================================================================================
CẢNH BÁO QUAN TRỌNG VỀ PHƯƠNG PHÁP BÀI DẠY HÌNH HỌC MẦM NON (TUYỆT ĐỐI TUÂN THỦ 100%):
========================================================================================================
1. BÀI HỌC NÀY DẠY VỀ HÌNH HỌC / HÌNH KHỐI MẦM NON (${shapesText}).
2. NGHIÊM CẤM DẠY SỐ HOẶC ĐẾM SỐ LƯỢNG:
   - TUYỆT ĐỐI KHÔNG dạy đếm số lượng hàng ngang từ trái qua phải!
   - TUYỆT ĐỐI KHÔNG xếp tương ứng 1-1 để so sánh số lượng!
   - TUYỆT ĐỐI KHÔNG thêm bớt tạo sự bằng nhau (như "5 thêm 1 bằng 6", "nhóm này nhiều hơn nhóm kia mấy")!
   - TUYỆT ĐỐI KHÔNG dạy chữ số, không dùng thẻ chữ số, không hỏi "dùng số mấy để chỉ"!
   - TUYỆT ĐỐI KHÔNG tổ chức trò chơi "Ai đếm nhanh"!
3. PHƯƠNG PHÁP DẠY HÌNH HỌC MẦM NON CHUẨN MỰC BẮT BUỘC PHẢI THỰC HIỆN:
   - Tri giác trực quan & Đa giác quan: Trẻ cầm hình trên tay, dùng ngón tay trỏ của bàn tay phải sờ men theo đường bao của hình để cảm nhận đường bao cong tròn khép kín hay đường bao thẳng.
   - Đếm cạnh và đếm góc (đối với hình tam giác, hình vuông, hình chữ nhật): Chỉ tay và đếm từng cạnh thẳng, đếm từng góc nhọn/góc vuông.
   - Thao tác thực nghiệm lăn hình: Cho trẻ đặt hình xuống mặt bàn phẳng và lăn thử sang trái, sang phải, về phía trước. Khẳng định:
     + Hình tròn có đường bao cong tròn khép kín nên LĂN ĐƯỢC về mọi phía.
     + Hình vuông, hình tam giác, hình chữ nhật có các cạnh thẳng và các góc nên KHÔNG LĂN ĐƯỢC.
   - So sánh đặc điểm hình học: So sánh điểm giống nhau và điểm khác nhau giữa các hình (về đường bao cong hay thẳng, số cạnh, số góc, khả năng lăn được hay không lăn được).
   - Mở rộng liên hệ thực tế: Tìm các đồ dùng, đồ chơi xung quanh lớp học hoặc trong gia đình có dạng hình học bài học (ví dụ: cái đĩa tròn, mặt đồng hồ tròn, bánh xe ô tô, khăn quàng tam giác, biển báo tam giác, mặt bàn vuông, viên gạch vuông, khung tranh chữ nhật, cánh cửa chữ nhật...).
   - Trò chơi củng cố hình học đặc thù:
     + Trò chơi 1: "Nhanh mắt nhanh tay / Chọn hình theo hiệu lệnh" (cô gọi tên hình hoặc nêu đặc điểm: "Tìm hình lăn được!", "Tìm hình có 3 cạnh!" -> trẻ chọn nhanh giơ lên và gọi tên).
     + Trò chơi 2: "Về đúng nhà hình" (các ngôi nhà có gắn biểu tượng hình) hoặc "Chắp ghép các hình học tạo thành bức tranh sáng tạo" (ghép hình ngôi nhà, đoàn tàu, ô tô, bông hoa từ các hình học).
4. TIẾN TRÌNH 5 BƯỚC BẮT BUỘC (CHUẨN CÔNG VĂN 388):
   - Bước 1: 1. Khởi động và gây hứng thú (Đồ vật trực quan quen thuộc trong lớp, câu đố vui dí dỏm về đặc điểm các hình, tạo tình huống hào hứng dẫn dắt tự nhiên vào tên bài "${lessonName}"; không dùng rập khuôn hộp thần kỳ).
   - Bước 2: 2. Khám phá – Trải nghiệm (Phát rổ hình học. Lần lượt khám phá từng hình: sờ đường bao, đếm cạnh, đếm góc, lăn thử hình trên bàn; so sánh điểm giống và khác nhau giữa các hình).
   - Bước 3: 3. Chia sẻ – Thảo luận (Trẻ giơ hình chia sẻ lại đặc điểm trước lớp; cô thao tác trên bộ hình mẫu lớn gắn bảng chuẩn hóa kiến thức; cho trẻ tìm đồ dùng đồ chơi quanh lớp có dạng hình tương ứng).
   - Bước 4: 4. Vận dụng – Mở rộng (Tổ chức 2 trò chơi hình học sôi nổi: Trò chơi chọn hình theo hiệu lệnh + Trò chơi Về đúng nhà hình hoặc Bé khéo tay chắp ghép hình học).
   - Bước 5: 5. Đánh giá – Điều chỉnh (Nhận xét tuyên dương tinh thần học tập, giáo dục ý thức giữ gìn đồ dùng học tập, cùng cô thu dọn các hình học vào rổ ngăn nắp).`;
      } else if (mathBranch === 'spatial') {
        domainInstructions = `
LĨNH VỰC MÔN HỌC: LÀM QUEN VỚI TOÁN - PHÂN MÔN: ĐỊNH HƯỚNG TRONG KHÔNG GIAN (SPATIAL ORIENTATION)
ĐỀ TÀI: "${lessonName}"
CẢNH BÁO QUAN TRỌNG:
1. BÀI HỌC DẠY VỀ ĐỊNH HƯỚNG KHÔNG GIAN (PHÍA TRÊN - DƯỚI, TRƯỚC - SAU, PHẢI - TRÁI).
2. TUYỆT ĐỐI KHÔNG DẠY ĐẾM SỐ LƯỢNG HAY CHỮ SỐ.
3. TIẾN TRÌNH 5 BƯỚC:
   - Bước 1: 1. Khởi động và gây hứng thú (Trò chơi vận động định hướng cơ thể: "Trời nắng trời mưa", "Gió thổi", bài hát về tay phải tay trái).
   - Bước 2: 2. Khám phá – Trải nghiệm (Xác định vị trí các phía so với bản thân trẻ / so với bạn khác / so với đồ vật; đặt đồ chơi ở các phía theo hiệu lệnh).
   - Bước 3: 3. Chia sẻ – Thảo luận (Trẻ nói rõ vị trí đồ vật ở phía nào; cô chuẩn hóa kiến thức; tìm các đồ vật xung quanh lớp ở phía trên/dưới/trước/sau/phải/trái).
   - Bước 4: 4. Vận dụng – Mở rộng (Trò chơi phản xạ nhanh: "Ai thông minh hơn", "Bé đi theo hiệu lệnh định hướng", "Bày bàn tiệc đúng vị trí").
   - Bước 5: 5. Đánh giá – Điều chỉnh (Nhận xét tuyên dương, liên hệ định hướng an toàn giao thông và kết thúc).`;
      } else if (mathBranch === 'measurement') {
        domainInstructions = `
LĨNH VỰC MÔN HỌC: LÀM QUEN VỚI TOÁN - PHÂN MÔN: KÍCH THƯỚC VÀ ĐO LƯỜNG (MEASUREMENT)
ĐỀ TÀI: "${lessonName}"
CẢNH BÁO QUAN TRỌNG:
1. BÀI HỌC DẠY VỀ SO SÁNH KÍCH THƯỚC (TO - NHỎ, DÀI - NGẮN, CAO - THẤP, RỘNG - HẸP) HOẶC ĐO ĐỘ DÀI/DUNG TÍCH BẰNG MỘT ĐƠN VỊ ĐO.
2. TIẾN TRÌNH 5 BƯỚC:
   - Bước 1: 1. Khởi động và gây hứng thú (Tình huống thực tế đời sống trong lớp có 2-3 đối tượng kích thước khác nhau cần so sánh, hoặc câu đố gợi mở tự nhiên bám sát "${lessonName}").
   - Bước 2: 2. Khám phá – Trải nghiệm (Thao tác so sánh trực tiếp: đặt cạnh nhau trên mặt phẳng, lồng vào nhau, chồng lên nhau để nhận biết phần thừa ra; hoặc thao tác đo bằng thước đo).
   - Bước 3: 3. Chia sẻ – Thảo luận (Trẻ nêu kết quả so sánh/đo; dùng từ ngữ toán học chuẩn xác: "to hơn - nhỏ hơn", "dài hơn - ngắn hơn", "bằng mấy lần thước đo"; cô chốt kiến thức).
   - Bước 4: 4. Vận dụng – Mở rộng (Trò chơi củng cố: "Chọn đồ vật theo yêu cầu", "Xây cầu/đường đi theo kích thước", "Thi ai nhanh mắt").
   - Bước 5: 5. Đánh giá – Điều chỉnh (Nhận xét tuyên dương, thu dọn đồ dùng học tập).`;
      } else if (mathBranch === 'pattern') {
        domainInstructions = `
LĨNH VỰC MÔN HỌC: LÀM QUEN VỚI TOÁN - PHÂN MÔN: SẮP XẾP THEO QUY TẮC (PATTERNS)
ĐỀ TÀI: "${lessonName}"
CẢNH BÁO QUAN TRỌNG:
1. BÀI HỌC DẠY VỀ SẮP XẾP CÁC ĐỐI TƯỢNG THEO QUY TẮC / QUY LUẬT XEN KẼ (1-1, 1-2, 1-1-1...).
2. TIẾN TRÌNH 5 BƯỚC:
   - Bước 1: 1. Khởi động và gây hứng thú (Quan sát chuỗi vòng hoa, dải hoa văn trang trí có quy tắc).
   - Bước 2: 2. Khám phá – Trải nghiệm (Phát hiện chu kỳ lặp lại; tự tay xếp đối tượng theo mẫu quy tắc từ trái sang phải).
   - Bước 3: 3. Chia sẻ – Thảo luận (Trẻ đọc to quy tắc: "1 hoa đỏ - 1 hoa vàng, lặp lại..."; cô chuẩn hóa khái niệm quy tắc lặp lại).
   - Bước 4: 4. Vận dụng – Mở rộng (Bé sáng tạo quy tắc mới; xâu vòng / trang trí viền khung tranh theo quy luật).
   - Bước 5: 5. Đánh giá – Điều chỉnh (Trưng bày chuỗi sản phẩm, nhận xét tuyên dương).`;
      } else {
        domainInstructions = `
LĨNH VỰC MÔN HỌC: LÀM QUEN VỚI TOÁN - PHÂN MÔN: SỐ LƯỢNG VÀ ĐẾM (COUNTING & NUMBERS)
ĐỀ TÀI: "${lessonName}"
PHƯƠNG PHÁP BẮT BUỘC KHI SOẠN GIÁO ÁN TOÁN SỐ LƯỢNG & ĐẾM:
1. TIẾN TRÌNH HOẠT ĐỘNG PHẢI ĐỦ 5 BƯỚC CHUẨN SƯ PHẠM TOÁN:
   - Bước 1: 1. Khởi động và ôn luyện kiến thức cũ trong phạm vi đã học (trò chơi nhanh, tình huống sinh động).
   - Bước 2: 2. Bài mới - Thao tác với đồ dùng trực quan (xếp hàng ngang từ trái qua phải, đếm tuần tự, xếp tương ứng 1-1, so sánh tạo sự bằng nhau).
   - Bước 3: 3. Đàm thoại và chính xác hóa kiến thức toán học (cô khẳng định bản chất số lượng, cấu tạo chữ số bài học).
   - Bước 4: 4. Luyện tập củng cố và trò chơi toán học (luyện tập với rổ đồ dùng cá nhân, tổ chức trò chơi toán học sôi nổi như Tìm đúng nhà, Ai nhanh nhất...).
   - Bước 5: 5. Nhận xét, liên hệ thực tế đời sống và kết thúc.
2. DÙNG ĐÚNG THUẬT NGỮ TOÁN HỌC MẦM NON.`;
      }
      break;
    }

    case 'letters': {
      const letterType = detectLetterLessonType(lessonName, activityType, activityTypeLabel);
      const lettersStr = extractTargetLetters(lessonName);

      if (letterType === 'tap-to') {
        domainInstructions = `
LĨNH VỰC MÔN HỌC: TẬP TÔ CHỮ CÁI / TẬP ĐỒ NÉT CHỮ (BÀI HỌC: "${lessonName}")
CHỮ CÁI TRỌNG TÂM: ${lettersStr}

========================================================================================================
ĐẶC THÙ SƯ PHẠM CỐT LÕI (BẮT BUỘC TUÂN THỦ 100% THEO MÔ HÌNH ĐỔI MỚI CHUẨN TẬP TÔ):
1. ĐÂY LÀ TIẾT TẬP TÔ CHỮ CÁI / TẬP ĐỒ NÉT CHỮ MẦM NON (Trẻ 5-6 tuổi hoặc 4-5 tuổi chuẩn bị vào lớp 1).
   TRẺ ĐÃ ĐƯỢC HỌC VÀ BIẾT MẶT CHỮ ${lettersStr} Ở CÁC TIẾT LÀM QUEN CHỮ CÁI TRƯỚC ĐÓ.
2. TUYỆT ĐỐI KHÔNG SOẠN NHẦM SANG TIẾT LÀM QUEN CHỮ CÁI MỚI!
   - NGHIÊM CẤM: KHÔNG rút chữ từ từ trọn vẹn.
   - NGHIÊM CẤM: KHÔNG dạy phát âm khẩu hình miệng dông dài như bài mới.
   - NGHIÊM CẤM: KHÔNG giới thiệu các kiểu chữ (in hoa, in thường, viết thường).
   - NGHIÊM CẤM: KHÔNG so sánh 2-3 chữ cái với nhau.
   - NGHIÊM CẤM: KHÔNG tổ chức các trò chơi nhận biết như: "Tìm thẻ chữ trong rổ", "Về đúng nhà chữ cái".
3. TIẾN TRÌNH 5 BƯỚC BẮT BUỘC THEO MÔ HÌNH ĐỔI MỚI (TRẢI NGHIỆM ĐA GIÁC QUAN VỚI CÁT VÀ THẺ RÃNH NỔI TRƯỚC KHI TÔ VỞ):
   - Bước 1: Khởi động (3 – 4 phút): Bật nhạc nhẹ, chơi trò "Ngón tay khiêu vũ" khởi động khớp cổ tay và các ngón tay linh hoạt. Giới thiệu hộp cát mịn, biến ngón tay trỏ thần kỳ thành chiếc bút vẽ.
   - Bước 2: Trải nghiệm (8 – 10 phút): Chia nhóm nhỏ với khay cát mịn và thẻ chữ cái ${lettersStr} có rãnh dập nổi (bìa cứng/mica). Trẻ dùng ngón trỏ lần theo đường rãnh nổi cảm nhận độ trơn mịn, vẽ nét chữ lên cát. Cô hỏi gợi mở biến đổi chữ cái (ví dụ: chữ o thêm mũ thành chữ ô, thêm móc thành chữ ơ...). Cho trẻ giơ ngón trỏ tay phải lên cao tô khan theo đường nét trong không trung.
   - Bước 3: Chia sẻ và giải thích (6 – 8 phút): Tập hợp trẻ trước bảng mẫu khổ lớn có nét chấm mờ. Trẻ chia sẻ đường đi của nét vẽ. Cô tổng hợp quy tắc đặt bút và rê bút chữ ${lettersStr}. CHUẨN HÓA THỊ PHẠM MẪU: Tư thế ngồi chuẩn (lưng thẳng, ngực không tì bàn, mắt cách bàn 25-30cm, hai chân vuông góc sàn, tay trái giữ mép vở), Cách cầm bút chuẩn (cầm bằng tay phải với 3 ngón tay: ngón cái và ngón trỏ giữ 2 bên, ngón giữa đỡ phía dưới, cách ngòi 2,5cm), Quy tắc tô (đặt bút tại điểm chấm mờ xuất phát, rê bút trùng khít nét chấm mờ, liền mạch không đứt đoạn, tô nét chính trước nét phụ sau; tô từ trái sang phải, hết dòng trên xuống dòng dưới). Trẻ ngồi ngay ngắn thị phạm mô phỏng tư thế.
   - Bước 4: Áp dụng – Giải quyết vấn đề (10 – 12 phút): Thử thách nhà thư pháp nhí vào vở tập tô với bút chì 2B và nhạc không lời du dương nhẹ nhàng. Cô đi từng bàn uốn nắn tư thế ngồi thẳng lưng, sửa cách cầm bút 3 ngón tay phải, cầm tay hỗ trợ trẻ còn run tay hoặc lúng túng, khích lệ trẻ kiên trì nắn nót.
   - Bước 5: Mở rộng và kết thúc (2 – 3 phút): Dừng bút, đặt bút chì vào khay, nâng nhẹ trang vở chiêm ngưỡng và chia sẻ cùng bạn bên cạnh. Trẻ chia sẻ cảm nhận, cô nhận xét chung khen ngợi sự tập trung, nỗ lực ngồi thẳng lưng và kỹ năng cầm bút tiến bộ. Dặn dò tìm chữ ${lettersStr} trên bao bì/truyện tranh ở nhà. Thu dọn vở và bút chì gọn gàng ngăn nắp.`;
      } else if (letterType === 'tro-choi') {
        domainInstructions = `
LĨNH VỰC MÔN HỌC: TRÒ CHƠI CHỮ CÁI / ÔN TẬP CHỮ CÁI (BÀI HỌC: "${lessonName}")
CHỮ CÁI TRỌNG TÂM: ${lettersStr}
TIẾN TRÌNH BẮT BUỘC 5 BƯỚC CHO TIẾT TRÒ CHƠI CHỮ CÁI:
- Bước 1: Gây hứng thú (Khởi động sôi nổi gắn với chữ cái ${lettersStr}).
- Bước 2: Khám phá - Trải nghiệm (Ôn luyện nhận diện và phát âm chữ cái ${lettersStr} qua hình ảnh, từ ngữ).
- Bước 3: Chia sẻ - Thảo luận (Tổ chức hệ thống trò chơi củng cố: trò chơi tĩnh "Thi xem ai nhanh tìm thẻ chữ" và trò chơi động "Về đúng nhà chữ cái" / "Bật qua vòng tìm chữ").
- Bước 4: Vận dụng - Mở rộng (Thực hành trải nghiệm nhóm: xếp chữ bằng hột hạt, nặn chữ cái, ghép nét rời tạo chữ ${lettersStr}, gạch chân chữ trong bài thơ).
- Bước 5: Đánh giá - Điều chỉnh (Nhận xét tuyên dương tinh thần tham gia, củng cố dặn dò và kết thúc).`;
      } else {
        domainInstructions = `
LĨNH VỰC MÔN HỌC: LÀM QUEN CHỮ CÁI MỚI (BÀI HỌC: "${lessonName}")
CHỮ CÁI TRỌNG TÂM: ${lettersStr} (BẮT BUỘC CHÍNH XÁC 100% THEO ĐỀ TÀI ĐÃ CHỌN, TUYỆT ĐỐI KHÔNG TỰ Ý ĐỔI SANG CHỮ CÁI KHÁC NHƯ 'c' HAY BẤT KỲ CHỮ NÀO KHÁC).

QUY TẮC SƯ PHẠM BẮT BUỘC CHO TIẾT LÀM QUEN CHỮ CÁI ${lettersStr}:
1. MỤC TIÊU:
   - Kiến thức: Trẻ nhận biết đúng mặt chữ, phát âm chuẩn xác các chữ cái: ${lettersStr}; nắm vững cấu tạo nét đặc trưng của từng chữ trong nhóm; nhận biết các kiểu chữ in hoa, in thường, viết thường; phân biệt được điểm giống và khác nhau giữa các chữ trong nhóm ${lettersStr}.
   - Kỹ năng: Rèn kỹ năng phát âm to, rõ ràng, không nói ngọng; nhận biết nhanh chữ cái ${lettersStr} trong từ trọn vẹn và môi trường chữ xung quanh lớp; kỹ năng so sánh cấu tạo nét và tạo hình chữ cái khéo léo.
2. CHUẨN BỊ:
   - Cô: Tranh ảnh có từ trọn vẹn chứa các chữ cái ${lettersStr}, thẻ chữ cái cỡ lớn ${lettersStr} (in hoa, in thường, viết thường), các nét chữ rời, ngôi nhà chữ cái phục vụ trò chơi.
   - Trẻ: Rổ thẻ chữ ${lettersStr}, bảng con, đất nặn, hột hạt, tranh thơ có chữ cái rỗng.
3. TIẾN TRÌNH 5 BƯỚC BẮT BUỘC:
   - Bước 1: Gây hứng thú (Bài hát/câu đố/tình huống dẫn dắt tự nhiên vào nhóm chữ ${lettersStr}).
   - Bước 2: Khám phá - Trải nghiệm (Làm quen chữ cái mới):
       + Giới thiệu lần lượt từng chữ cái trong nhóm ${lettersStr} qua từ trọn vẹn, rút chữ cái ra khỏi từ.
       + Hướng dẫn phát âm chuẩn từng chữ: cô phát âm mẫu khẩu hình miệng chuẩn -> cả lớp, tổ, nhóm, cá nhân phát âm (sửa ngọng).
       + Quan sát và phân tích cấu tạo nét của từng chữ (nêu rõ các nét cơ bản tạo nên từng chữ trong nhóm ${lettersStr}).
       + Giới thiệu các kiểu chữ (in hoa, in thường, viết thường) của từng chữ cái.
       + So sánh điểm giống nhau và khác nhau giữa các chữ cái trong nhóm ${lettersStr} (về cấu tạo nét và dấu phụ).
   - Bước 3: Chia sẻ - Thảo luận (Trò chơi củng cố: Trò chơi tĩnh "Thi xem ai nhanh tìm đúng thẻ chữ" và Trò chơi động "Về đúng nhà chữ cái" hoặc trò chơi ghép nét xoay quanh đúng nhóm ${lettersStr}).
   - Bước 4: Vận dụng - Mở rộng (Thực hành trải nghiệm theo nhóm: xếp chữ ${lettersStr} bằng hột hạt, nặn chữ ${lettersStr} bằng đất nặn, tô nét chữ rỗng ${lettersStr} hoặc gạch chân trong bài thơ).
   - Bước 5: Đánh giá - Điều chỉnh (Nhận xét tuyên dương trẻ phát âm tốt, tìm chữ nhanh, dặn dò tìm chữ ${lettersStr} ở nhà và kết thúc).
4. HOẠT ĐỘNG CỦA CÔ VÀ TRẺ TƯƠNG ỨNG 1 - 1: Cô hỏi về chữ ${lettersStr} thì trẻ trả lời chính xác về chữ ${lettersStr}.`;
      }
      break;
    }

    case 'literature':
      domainInstructions = `
LĨNH VỰC MÔN HỌC: LÀM QUEN VĂN HỌC (Thơ ca / Truyện kể / Đóng kịch)
PHƯƠNG PHÁP BẮT BUỘC KHI SOẠN GIÁO ÁN VĂN HỌC:
1. TIẾN TRÌNH NẾU LÀ BÀI THƠ:
   - Bước 1: Ổn định, trò chuyện gợi cảm xúc vào bài thơ.
   - Bước 2: Cô đọc thơ diễn cảm (Lần 1 kết hợp cử chỉ điệu bộ; Lần 2 kết hợp tranh/slide minh họa).
   - Bước 3: Trích dẫn, đàm thoại, làm rõ nội dung, giải thích từ khó/từ láy và giáo dục ý nghĩa.
   - Bước 4: Dạy trẻ đọc thơ diễn cảm (Cả lớp đọc -> Tổ -> Nhóm -> Cá nhân đọc; đọc nối tiếp, đối đáp).
   - Bước 5: Ngâm thơ / Vận động minh họa theo nhịp thơ và kết thúc.
2. TIẾN TRÌNH NẾU LÀ TRUYỆN:
   - Bước 1: Tạo tình huống bất ngờ xuất hiện nhân vật truyện.
   - Bước 2: Cô kể chuyện diễn cảm (Lần 1 giọng nói phù hợp tính cách nhân vật; Lần 2 kèm sa bàn/tranh ảnh).
   - Bước 3: Đàm thoại theo diễn biến cốt truyện, giải thích từ ngữ và giáo dục bài học đạo đức.
   - Bước 4: Trẻ kể lại truyện hoặc đội mũ nhân vật đóng kịch theo vai.
   - Bước 5: Nhận xét, củng cố và kết thúc.`;
      break;

    case 'music': {
      const musicBranch = detectMusicBranch(lessonName, data.description);
      const isMovement = musicBranch === 'movement';
      const isListening = musicBranch === 'listening';
      const lower = (lessonName || '').toLowerCase();
      const isDance = /múa|minh\s*họa/i.test(lower);
      const isClappingNhip = /theo\s*nhịp/i.test(lower);
      const isClappingPhach = /theo\s*phách/i.test(lower);
      const isClappingTietTau = /tiết\s*tấu/i.test(lower);

      let movementDetail = '';
      if (isDance) {
        movementDetail = `
CHUYÊN MÔN ĐẶC THÙ: DẠNG TIẾT DẠY MÚA / VẬN ĐỘNG MINH HỌA THEO BÀI HÁT:
- BƯỚC 1: Khởi động - cho trẻ nghe một đoạn giai điệu đoán tên bài hát quen thuộc "${lessonName}", đàm thoại ngắn về cảm xúc và cho cả lớp cùng hát vang bài hát 1 lần vui tươi để ôn bài và tạo tâm thế (trẻ đã thuộc bài hát).
- BƯỚC 2 (TRỌNG TÂM: DẠY MÚA MINH HỌA THEO BÀI HÁT):
  + Giới thiệu bài múa: "${lessonName}".
  + Cô làm mẫu lần 1: Cô múa trọn vẹn toàn bài kết hợp âm nhạc, nét mặt rạng rỡ tươi vui, động tác mềm mại, duyên dáng và chuẩn xác từ đầu đến cuối bài hát.
  + Cô làm mẫu lần 2: Chậm rãi, vừa múa vừa phân tích kỹ thuật từng động tác tay, chân, đầu, thân mình theo từng câu hát (Câu 1: Hai tay cuộn hoa nhẹ nhàng sang hai bên, chân nhún nhịp nhàng; Câu 2: Một tay chống hông, một tay đưa ra phía trước vẫy nhẹ đón chào bạn, nghiêng đầu duyên dáng; Câu 3: Đưa hai tay lên cao uốn lượn mềm mại như cánh hoa đón nắng, chân bước sang ngang nhịp nhàng; Câu 4: Nhẹ nhàng xoay tròn một vòng tại chỗ, kết hợp cúi chào khán giả rạng rỡ...).
  + Dạy trẻ múa: Cả lớp tập múa cùng cô từng động tác nối tiếp theo lời ca 2 - 3 lần (cô chú ý uốn nắn tư thế múa, sửa sai động tác tay chân cho trẻ); Từng tổ thi đua múa; Nhóm bạn trai, nhóm bạn gái luân phiên biểu diễn kết hợp nơ tay xinh xắn và mũ múa hoa; Cá nhân trẻ tự tin lên sân khấu mini biểu diễn cho cả lớp xem.
- BƯỚC 3: Hoạt động kết hợp: Nghe hát (Cô hát tặng trẻ ca khúc êm dịu, trẻ đung đưa múa phụ họa cùng cô).
- BƯỚC 4: Trò chơi âm nhạc sôi nổi (Tai ai tinh, Chiếc ghế âm nhạc, Vũ điệu tượng đá...).
- BƯỚC 5: Đánh giá, tuyên dương các nghệ sĩ múa nhí và kết thúc nhẹ nhàng.`;
      } else if (isClappingNhip || isClappingPhach || isClappingTietTau) {
        let clapRule = 'vỗ vào phách mạnh (tiếng hát nhấn mạnh), mở ra ở phách nhẹ (Vỗ - mở, Vỗ - mở)';
        if (isClappingPhach) clapRule = 'vỗ đều đặn vào từng phách của bài hát (cả phách mạnh và phách nhẹ), tiếng vỗ đều và nhịp nhàng không ngắt quãng';
        if (isClappingTietTau) clapRule = 'vỗ 3 cái mở 1 cái theo tiết tấu chậm (1 - 2 - 3 - mở), tương ứng với từng ca từ';

        movementDetail = `
CHUYÊN MÔN ĐẶC THÙ: DẠNG TIẾT DẠY VẬN ĐỘNG VỖ TAY / GÕ ĐỆM THEO NHẠC:
- BƯỚC 1: Khởi động - nghe giai điệu đoán tên bài hát quen thuộc, cả lớp hát lại bài hát 1 lần vui tươi để ôn bài và tạo tâm thế (trẻ đã thuộc bài hát).
- BƯỚC 2 (TRỌNG TÂM: DẠY VỖ TAY / GÕ ĐỆM THEO NHẠC):
  + Cô làm mẫu lần 1: Vừa hát vừa vỗ tay mẫu trọn vẹn toàn bài thật chuẩn xác, dứt khoát và vui tươi.
  + Cô làm mẫu lần 2: Vừa làm chậm vừa phân tích quy tắc vỗ tay chuẩn xác: ${clapRule}. Chỉ rõ tiếng hát nào vỗ tay, tiếng nào mở tay.
  + Dạy trẻ thực hiện: Cả lớp vỗ tay theo cô 2 - 3 lần không nhạc rồi kết hợp nhạc; Từng tổ dùng nhạc cụ gõ đệm (xắc xô, phách tre, trống lắc) hòa tấu thi đua; Nhóm bạn trai, nhóm bạn gái thể hiện; Cá nhân trẻ tự tin lên sân khấu mini biểu diễn gõ đệm. Cô chú ý sửa sai nhịp cho trẻ.
- BƯỚC 3: Hoạt động kết hợp: Nghe hát (Cô hát tặng trẻ ca khúc êm dịu, trẻ múa phụ họa cùng cô).
- BƯỚC 4: Trò chơi âm nhạc sôi nổi (Tai ai tinh, Chiếc ghế âm nhạc, Vũ điệu tượng đá...).
- BƯỚC 5: Đánh giá, tuyên dương và kết thúc nhẹ nhàng.`;
      } else if (isMovement) {
        movementDetail = `
CHUYÊN MÔN ĐẶC THÙ: DẠNG TIẾT VẬN ĐỘNG THEO NHẠC LÀ TRỌNG TÂM:
- BƯỚC 1: Khởi động - ôn bài hát, tạo tâm thế sẵn sàng vận động.
- BƯỚC 2 (TRỌNG TÂM: DẠY VẬN ĐỘNG THEO NHẠC): Cô làm mẫu 2 lần (lần 1 trọn vẹn, lần 2 phân tích kỹ thuật động tác vận động/múa/vỗ đệm). Dạy trẻ vận động theo cả lớp, từng tổ, nhóm bạn trai/bạn gái, cá nhân. Sửa sai kỹ thuật và nhịp điệu.
- BƯỚC 3: Hoạt động kết hợp: Nghe hát.
- BƯỚC 4: Trò chơi âm nhạc sôi nổi.
- BƯỚC 5: Đánh giá, tuyên dương và kết thúc.`;
      } else if (isListening) {
        movementDetail = `
CHUYÊN MÔN ĐẶC THÙ: DẠNG TIẾT NGHE HÁT LÀ TRỌNG TÂM:
- BƯỚC 1: Khởi động gây hứng thú.
- BƯỚC 2 (TRỌNG TÂM: NGHE HÁT): Cô hát tặng trẻ (Lần 1 giọng hát truyền cảm, giảng nội dung; Lần 2 kết hợp cử chỉ điệu bộ/múa phụ họa, đàm thoại cảm xúc giai điệu; Lần 3 cho trẻ nghe ca sĩ hát, cô và trẻ cùng hưởng ứng đung đưa giao lưu cảm xúc).
- BƯỚC 3: Hoạt động kết hợp: Hát/vận động bài hát quen thuộc.
- BƯỚC 4: Trò chơi âm nhạc sôi nổi.
- BƯỚC 5: Đánh giá và kết thúc.`;
      } else {
        movementDetail = `
CHUYÊN MÔN ĐẶC THÙ: DẠNG TIẾT DẠY HÁT LÀ TRỌNG TÂM:
- BƯỚC 1: Khởi động và gây hứng thú.
- BƯỚC 2 (TRỌNG TÂM: DẠY HÁT): Cô hát mẫu 2 lần (phân tích sắc thái tình cảm, cao độ, trường độ). Dạy trẻ hát: cả lớp, từng tổ, nhóm bạn trai/bạn gái, cá nhân. Kết hợp gõ đệm nhạc cụ dân gian.
- BƯỚC 3: Hoạt động kết hợp: Nghe hát.
- BƯỚC 4: Trò chơi âm nhạc sôi nổi.
- BƯỚC 5: Đánh giá và kết thúc.`;
      }

      domainInstructions = `
LĨNH VỰC MÔN HỌC: HOẠT ĐỘNG ÂM NHẠC (${lessonName})
${movementDetail}

CẢNH BÁO CHUYÊN MÔN BẮT BUỘC TUÂN THỦ 100%:
1. ĐÂY LÀ TIẾT HỌC ÂM NHẠC:
   - TUYỆT ĐỐI KHÔNG SOẠN THÀNH TIẾT THƠ / VĂN HỌC! Cấm tuyệt đối đưa vào giáo án các từ ngữ và hoạt động của môn Văn học (như: bài thơ, đọc thơ, cô đọc thơ diễn cảm, dạy trẻ đọc thơ, đàm thoại trích dẫn bài thơ, giọng đọc thơ hay, khổ thơ, câu thơ...). ĐÂY LÀ TIẾT HỌC ÂM NHẠC, trẻ học ca hát, múa minh họa hoặc vận động vỗ tay theo nhịp bài hát, KHÔNG PHẢI HỌC ĐỌC THƠ!
   - TUYỆT ĐỐI KHÔNG SOẠN THÀNH TIẾT TẠO HÌNH! Cấm đưa vào giáo án các từ ngữ và hoạt động của môn Tạo hình (như: vẽ, nặn, xé dán, cắt dán, tô màu, chấm màu, tác phẩm tạo hình, sản phẩm tạo hình, bố cục tranh, đường nét màu sắc, trưng bày sản phẩm mỹ thuật).
   - TUYỆT ĐỐI KHÔNG DÙNG ĐỀ MỤC THỂ DỤC: Cấm dùng các đề mục môn thể dục ("Bước 1: Khởi động", "Bước 2: Trọng động - BTPTC & VĐCB", "Bước 3: Trẻ thực hiện vận động", "Bước 4: Trò chơi vận động", "Bước 5: Hồi tĩnh & Đánh giá"). BẮT BUỘC dùng đúng 5 bước chuẩn Công văn 388: Bước 1: Gây hứng thú; Bước 2: Khám phá - Trải nghiệm; Bước 3: Chia sẻ - Thảo luận; Bước 4: Vận dụng - Mở rộng; Bước 5: Đánh giá - Điều chỉnh.
   - Đối với độ tuổi Nhà trẻ (24-36 tháng): Vận động âm nhạc (vỗ tay, múa, nhún nhảy) phải được hướng dẫn bằng các cử chỉ trực quan gần gũi, lời nói âu yếm ngắn gọn 2-3 từ, cô làm mẫu chậm rãi, đến từng nhóm nhỏ 2-3 trẻ cầm tay bé vỗ nhịp, động viên bé nhún nhảy theo nhạc vui tươi. Tuyệt đối không chia tổ hay thi đua nam nữ phức tạp!
   - Toàn bộ hoạt động chỉ xoay quanh: giai điệu, lời ca, ca hát, múa minh họa, vận động vỗ tay theo nhịp/phách/tiết tấu, nhạc cụ gõ đệm dân gian (xắc xô, phách tre, trống lắc, chuông reo), nghe hát và trò chơi âm nhạc!`;
      break;
    }

    case 'social-emotional': {
      const emoCategory = detectSocialEmotionalCategory(lessonName, data);
      let emoFocus = '';
      if (emoCategory === 'emotion') {
        emoFocus = `CHỦ ĐỀ ĐẶC THÙ: NHẬN BIẾT VÀ QUẢN LÝ CẢM XÚC (Vui, buồn, tức giận, sợ hãi, bình tĩnh, yêu thương, tự hào)`;
      } else if (emoCategory === 'manners') {
        emoFocus = `CHỦ ĐỀ ĐẶC THÙ: PHÉP LỊCH SỰ & GIAO TIẾP VĂN MINH (Chào hỏi lễ phép, cảm ơn, xin lỗi, nói lời hay ý đẹp, tôn trọng người lớn, lắng nghe)`;
      } else if (emoCategory === 'sharing-empathy') {
        emoFocus = `CHỦ ĐỀ ĐẶC THÙ: CHIA SẺ, HỢP TÁC & THẤU CẢM (Nhường nhịn, chia sẻ đồ chơi, giúp đỡ bạn, an ủi khi bạn buồn, làm việc nhóm hòa thuận)`;
      } else if (emoCategory === 'self-care') {
        emoFocus = `CHỦ ĐỀ ĐẶC THÙ: KỸ NĂNG TỰ PHỤC VỤ & CHĂM SÓC BẢN THÂN (Tự xúc ăn, gấp quần áo, cất đồ chơi, đi giày dép, rửa tay sạch sẽ, tự mặc áo)`;
      } else if (emoCategory === 'safety') {
        emoFocus = `CHỦ ĐỀ ĐẶC THÙ: AN TOÀN BẢN THÂN & PHÒNG TRÁNH NGUY HIỂM (Không đi theo người lạ, phòng tránh bỏng/điện giật, phòng chống xâm hại, đi lạc)`;
      } else {
        emoFocus = `CHỦ ĐỀ ĐẶC THÙ: BẢO VỆ MÔI TRƯỜNG & YÊU THIÊN NHIÊN (Bỏ rác đúng nơi quy định, tiết kiệm nước và điện, chăm sóc cây hoa, yêu quý động vật)`;
      }

      domainInstructions = `
LĨNH VỰC MÔN HỌC: GIÁO DỤC TÌNH CẢM VÀ KỸ NĂNG XÃ HỘI (${lessonName})
${emoFocus}
PHƯƠNG PHÁP BẮT BUỘC KHI SOẠN GIÁO ÁN TÌNH CẢM XÃ HỘI:
1. TIẾN TRÌNH HOẠT ĐỘNG PHẢI ĐỦ 5 BƯỚC CHUẨN SƯ PHẠM:
   - Bước 1: 1. Khởi động và tạo tình huống đời sống có vấn đề bám sát bài học (video ngắn, tiểu phẩm xử lý tình huống).
   - Bước 2: 2. Thảo luận và phân tích hành vi chuẩn mực (hỏi trẻ: Chuyện gì xảy ra? Cách làm đúng là gì? Vì sao?).
   - Bước 3: 3. Cô hướng dẫn thao tác kỹ năng mẫu từng bước rõ ràng, phân tích tư thế, lời nói và hành vi.
   - Bước 4: 4. Trẻ thực hành trải nghiệm và đóng vai xử lý tình huống thực tế theo nhóm đôi hoặc trạm.
   - Bước 5: 5. Tổng kết, khắc sâu thói quen tốt vào sinh hoạt hàng ngày và kết thúc.`;
      break;
    }

    case 'outdoor':
      domainInstructions = `
LĨNH VỰC MÔN HỌC: HOẠT ĐỘNG NGOÀI TRỜI
PHƯƠNG PHÁP BẮT BUỘC (CẤU TRÚC 5 BƯỚC SƯ PHẠM CHUẨN CÔNG VĂN 388):
   - Bước 1: Bước 1: Khởi động (kiểm tra sĩ số, trang phục, dẫn dắt tạo hứng thú, dặn dò quy định an toàn khi ra sân trường).
   - Bước 2: Bước 2: Khám phá - Trải nghiệm (Hoạt động có mục đích: quan sát có chủ đích thiên nhiên, thời tiết, cây cối, đối tượng "${lessonName}" bằng đa giác quan).
   - Bước 3: Bước 3: Chia sẻ - Thảo luận (Cô gợi mở đàm thoại, trẻ chia sẻ điều vừa quan sát, cô chuẩn hóa kiến thức).
   - Bước 4: Bước 4: Vận dụng - Mở rộng (Tổ chức Trò chơi vận động sôi nổi + Chơi tự do có định hướng dưới sự bao quát an toàn của cô).
   - Bước 5: Bước 5: Đánh giá - Điều chỉnh (Hồi tĩnh, nhận xét buổi chơi, tuyên dương, hướng dẫn trẻ thu dọn đồ chơi, rửa tay sạch sẽ).`;
      break;

    case 'corners':
      domainInstructions = `
LĨNH VỰC MÔN HỌC: HOẠT ĐỘNG GÓC (GIỜ CHƠI HOẠT ĐỘNG Ở CÁC GÓC)
PHƯƠNG PHÁP BẮT BUỘC (CẤU TRÚC 5 BƯỚC SƯ PHẠM CHUẨN CÔNG VĂN 388):
   - Bước 1: Bước 1: Khởi động (Tạo tình huống hứng thú, giới thiệu các góc chơi, thỏa thuận chủ đề chơi và bầu nhóm trưởng).
   - Bước 2: Bước 2: Khám phá - Trải nghiệm (Trẻ về các góc nhận vai và thực hiện các thao tác, hành động nhập vai phong phú).
   - Bước 3: Bước 3: Chia sẻ - Thảo luận (Giao lưu liên kết giữa các góc chơi, trẻ giới thiệu công trình/sản phẩm góc mình với bạn).
   - Bước 4: Bước 4: Vận dụng - Mở rộng (Cô tạo tình huống mới kích thích trẻ giải quyết vấn đề và mở rộng nội dung chơi).
   - Bước 5: Bước 5: Đánh giá - Điều chỉnh (Tập trung tại góc chơi tiêu biểu, nhận xét tuyên dương, tự giác thu dọn đồ dùng đồ chơi ngăn nắp).`;
      break;

    case 'afternoon':
      domainInstructions = `
LĨNH VỰC MÔN HỌC: HOẠT ĐỘNG CHIỀU (SINH HOẠT CHIỀU)
PHƯƠNG PHÁP BẮT BUỘC (CẤU TRÚC 5 BƯỚC SƯ PHẠM CHUẨN CÔNG VĂN 388):
   - Bước 1: Bước 1: Khởi động (Vận động nhẹ sau khi ngủ dậy theo nhạc vui tươi, vệ sinh cá nhân và ăn quà chiều).
   - Bước 2: Bước 2: Khám phá - Trải nghiệm (Nội dung trọng tâm buổi chiều: ôn luyện kiến thức, rèn kỹ năng sống hoặc làm quen nội dung mới "${lessonName}").
   - Bước 3: Bước 3: Chia sẻ - Thảo luận (Đàm thoại gợi mở, trẻ chia sẻ kết quả rèn luyện và cảm nhận).
   - Bước 4: Bước 4: Vận dụng - Mở rộng (Chơi tự do theo nhóm ở các góc tĩnh, đọc thơ/kể chuyện/chơi trò chơi nhẹ nhàng).
   - Bước 5: Bước 5: Đánh giá - Điều chỉnh (Nêu gương, bình cờ cuối ngày theo tiêu chuẩn bé ngoan, chỉnh đốn trang phục và trả trẻ).`;
      break;

    case 'language-toddler':
      domainInstructions = `
LĨNH VỰC MÔN HỌC: NHÀ TRẺ (18 - 24 THÁNG & 24 - 36 THÁNG: NHẬN BIẾT TẬP NÓI / THAO TÁC ĐỒ VẬT)
PHƯƠNG PHÁP BẮT BUỘC:
- Dùng câu nói ngắn gọn từ 3 - 5 từ, lời nói mẫu của cô trong sáng, âu yếm.
- Trọng tâm là "Nhận biết tập nói" (trẻ lặp lại từ khóa) và "Nhận biết phân biệt" (màu sắc, to - nhỏ).
- Thao tác trực tiếp với vật thật, vuốt ve, chơi đồ chơi, câu hỏi cực kỳ gần gũi.`;
      break;

    case 'social-discovery': {
      const discoCategory = detectSocialDiscoveryCategory(lessonName, data);
      let subFocus = '';
      if (discoCategory === 'festival') {
        subFocus = `
CHỦ ĐỀ ĐẶC THÙ: NGÀY HỘI / LỄ HỘI TRUYỀN THỐNG (VD: Tết Trung thu, Tết Nguyên đán, 20/11, Ngày hội thiếu nhi...):
- BẮT BUỘC NHẬN DIỆN ĐÚNG BẢN CHẤT: ĐÂY LÀ MỘT NGÀY HỘI / LỄ HỘI VĂN HÓA DÂN GIAN!
- TUYỆT ĐỐI KHÔNG SOẠN NHƯ TÌM HIỂU VỀ MỘT CON NGƯỜI HAY MỘT NGHỀ NGHIỆP (Không bao giờ hỏi: "Trang phục của Tết Trung thu", "Dụng cụ làm việc của Tết Trung thu", "Công việc vất vả của Tết Trung thu", "Nếu không có Tết Trung thu cuộc sống ra sao", hay trò chơi "Hỗ trợ người lao động"!).
- NỘI DUNG CHÍNH CẦN SOẠN:
  + Khám phá ý nghĩa ngày hội/Tết, không khí rộn rã đón Tết, thời điểm rằm tháng Tám, nhân vật cổ tích gắn liền (Chị Hằng Nga, Chú Cuội).
  + Khám phá các biểu tượng, đồ vật và ẩm thực đặc trưng qua đa giác quan (đèn ông sao 5 cánh, đèn lồng, mâm cỗ trông trăng có bưởi tỉa cún bông, hồng đỏ, bánh nướng vàng ươm, bánh dẻo thơm lừng, đầu lân, trống lân...).
  + Trải nghiệm: Trẻ được ngắm nhìn, sờ cánh sao, ngửi mùi bánh nướng bánh dẻo, nếm thử vị ngọt bùi, đội đầu lân, đánh trống tùng dinh dinh.
  + Các phong tục truyền thống: Rước đèn dưới ánh trăng rằm, xem múa lân sư rồng, phá cỗ trông trăng cùng cô và các bạn.
  + Giáo dục tình cảm gia đình ấm áp, lòng biết ơn cha mẹ thầy cô và niềm tự hào về truyền thống văn hóa dân tộc.
  + Trò chơi: Tiếp sức rước đèn / bày mâm cỗ đón trăng, đố vui chọn đúng đồ dùng ngày Tết Trung thu.`;
      } else if (discoCategory === 'homeland') {
        subFocus = `
CHỦ ĐỀ ĐẶC THÙ: QUÊ HƯƠNG - ĐẤT NƯỚC - BÁC HỒ - DANH LAM THẮNG CẢNH:
- TUYỆT ĐỐI KHÔNG SOẠN NHƯ NGHỀ NGHIỆP LAO ĐỘNG.
- NỘI DUNG CHÍNH: Khám phá cảnh sắc quê hương, danh lam thắng cảnh (Hồ Gươm, Lăng Bác, biển đảo), tình cảm bao la của Bác Hồ với thiếu nhi; giáo dục lòng tự hào và tình yêu quê hương đất nước.`;
      } else if (discoCategory === 'school') {
        subFocus = `
CHỦ ĐỀ ĐẶC THÙ: TRƯỜNG MẦM NON & LỚP HỌC CỦA BÉ:
- NỘI DUNG CHÍNH: Tên trường lớp, sân chơi, vườn cổ tích, các góc chơi thân thuộc, cô giáo và bạn bè; giáo dục yêu trường mến lớp, giữ gìn đồ chơi ngăn nắp.`;
      } else if (discoCategory === 'family') {
        subFocus = `
CHỦ ĐỀ ĐẶC THÙ: GIA ĐÌNH & NGÔI NHÀ CỦA BÉ:
- NỘI DUNG CHÍNH: Các thành viên gia đình, ngôi nhà và các phòng sinh hoạt, đồ dùng tiện ích; giáo dục lòng hiếu thảo, yêu thương và giúp đỡ gia đình việc vừa sức.`;
      } else if (discoCategory === 'traffic') {
        subFocus = `
CHỦ ĐỀ ĐẶC THÙ: PHƯƠNG TIỆN GIAO THÔNG & AN TOÀN GIAO THÔNG:
- NỘI DUNG CHÍNH: Tên gọi, cấu tạo (bánh xe, vô lăng, cánh, thân), nơi hoạt động (đường bộ, thủy, không, sắt), tiếng còi xe và luật an toàn giao thông (đội mũ bảo hiểm, chấp hành đèn tín hiệu).`;
      } else {
        subFocus = `
CHỦ ĐỀ ĐẶC THÙ: NGHỀ NGHIỆP & NGƯỜI LAO ĐỘNG (Bác sĩ, Công an, Bộ đội, Giáo viên, Nông dân, Thợ xây...):
- NỘI DUNG CHÍNH: Quan sát trang phục đặc trưng, dụng cụ phương tiện làm việc, các thao tác lao động và sản phẩm tạo ra; giáo dục lòng biết ơn người lao động và trân trọng thành quả lao động.`;
      }

      domainInstructions = `
LĨNH VỰC MÔN HỌC: KHÁM PHÁ XÃ HỘI (${lessonName})
${subFocus}
PHƯƠNG PHÁP BẮT BUỘC:
- Bước 1: Ổn định và gây hứng thú bằng âm thanh, bài hát chủ đề, video clip phóng sự hoặc tình huống gắn chặt với chủ đề bài học.
- Bước 2: Quan sát, đàm thoại và khám phá đối tượng xã hội qua đa giác quan & trải nghiệm thực tế bám sát đúng bản chất đối tượng của bài (nếu là lễ hội thì khám phá mâm cỗ, đèn, bánh, phong tục; nếu là nghề nghiệp thì khám phá dụng cụ, trang phục, công việc; nếu là phương tiện giao thông thì khám phá cấu tạo, tiếng còi, nơi hoạt động).
- Bước 3: Mở rộng kiến thức và giáo dục tình cảm - thái độ văn minh phù hợp với bài học.
- Bước 4: Trò chơi củng cố (1 trò chơi nhận thức phản xạ nhanh + 1 trò chơi vận động tiếp sức đồng đội thiết kế riêng cho bài).
- Bước 5: Đánh giá, tổng kết và kết thúc với bài hát vui tươi phù hợp.`;
      break;
    }

    case 'discovery':
    default:
      domainInstructions = `
LĨNH VỰC MÔN HỌC: KHÁM PHÁ KHOA HỌC (TRẢI NGHIỆM THỰC TẾ, THÍ NGHIỆM ĐA GIÁC QUAN)
PHƯƠNG PHÁP BẮT BUỘC:
- Bước 1: Ổn định và gây hứng thú bằng vật thật, hiện tượng đời sống gần gũi, âm thanh thực tế hoặc câu đố gợi mở kích thích trí tò mò tự nhiên (tuyệt đối không dùng rập khuôn hộp bí mật hay rối tay).
- Bước 2: Trải nghiệm đa giác quan (quan sát, sờ nắn, làm thử nghiệm thực tế).
- Bước 3: Chia sẻ, giải thích và chính xác hóa kiến thức khoa học.
- Bước 4: Vận dụng giải quyết vấn đề và trò chơi tiếp sức khoa học.
- Bước 5: Nhận xét, bảo vệ môi trường và kết thúc.`;
        break;
    }
  }

  return `# CHỈ ÁP DỤNG KHI NGƯỜI DÙNG CHỌN MỘT ĐỘ TUỔI RIÊNG BIỆT.
# (KHÔNG thay đổi, ghi đè hoặc ảnh hưởng bất kỳ cài đặt, cấu trúc, quy tắc nào của chế độ LỚP GHÉP).

Bạn là giáo viên mầm non có chuyên môn vững, có kinh nghiệm tổ chức hoạt động thực tế, dự giờ và hội thi giáo viên giỏi.

Hãy soạn giáo án theo đúng:
ĐỘ TUỔI (${ageGroupLabel || ageGroup || 'Mẫu giáo'}) + LĨNH VỰC/HOẠT ĐỘNG (${activityTypeLabel || activityType || 'Hoạt động'}) + TÊN BÀI ("${lessonName || 'Bài học'}") + KHUNG PHƯƠNG PHÁP do hệ thống cung cấp.

========================================================================================================
YÊU CẦU BẮT BUỘC:
========================================================================================================

1. GIỮ NGUYÊN KHUNG:
Giữ nguyên tên mục, tên bước, thứ tự và phương pháp của khung đã cài đặt.
Không tự thêm, bớt, đổi tên, đảo bước hoặc lấy khung của lĩnh vực khác.

2. BÁM CHÍNH XÁC TÊN BÀI:
Trước khi viết, phân tích ngầm:
- Bài này dạy trẻ biết điều gì?
- Trẻ cần làm được điều gì?
- Trẻ cần quan sát, nghe, thao tác, trải nghiệm hoặc thực hành gì?
- Nội dung trọng tâm cần chốt là gì?
Mọi phần của giáo án phải bám trực tiếp tên bài "${lessonName}", không viết nội dung chung chung có thể dùng cho nhiều bài khác.

3. MỤC TIÊU:
- Kiến thức: cụ thể, sát tên bài "${lessonName}", đúng độ tuổi ${ageGroupLabel || ageGroup || 'Mẫu giáo'}, quan sát được.
- Kỹ năng: là kỹ năng trẻ thực sự thực hiện trong bài.
- Phẩm chất và năng lực: diễn đạt thành biểu hiện cụ thể của trẻ trong chính hoạt động; không liệt kê tên cho đủ số lượng, không gắn nội dung không xuất hiện trong bài.
- Tăng cường tiếng Việt: chọn từ/câu ngắn, trực tiếp liên quan đến tên bài và được sử dụng trong hoạt động.

4. CHUẨN BỊ:
Chỉ liệt kê những đồ dùng THỰC SỰ được dùng trong phần tổ chức hoạt động.
Ưu tiên:
- vật thật;
- đồ chơi trong lớp;
- tranh ảnh;
- thẻ hình/thẻ chữ;
- đồ dùng quen thuộc;
- nguyên vật liệu mở, dễ kiếm, an toàn, chi phí thấp.
Không tạo học liệu cầu kỳ, xa thực tế trường mầm non.
Mọi đồ dùng đã ghi ở phần chuẩn bị phải xuất hiện và được sử dụng trong tiến trình dạy.

5. CÁCH VÀO BÀI:
Phải ngắn, tự nhiên, gần gũi và dẫn trực tiếp đến TÊN BÀI "${lessonName}".
Ưu tiên dùng vật thật, tranh, đồ chơi, tình huống quen thuộc, âm thanh, video ngắn hoặc câu chuyện ngắn.
Không dùng lời dẫn mơ hồ hoặc sáo rỗng như:
“Thử thách siêu nhí”, “Truy tìm mật mã”, “Cánh cửa kỳ diệu”, “Vô vàn điều thú vị”... nếu không có nhiệm vụ cụ thể gắn trực tiếp với bài.

6. TỔ CHỨC HOẠT ĐỘNG:
Viết theo thực tế một tiết dạy. Trong mỗi bước phải thể hiện rõ:
CÔ ĐƯA RA GÌ → CÔ LÀM GÌ → CÔ HỎI GÌ (kèm lời thoại cụ thể + "...") → TRẺ QUAN SÁT/THAO TÁC/TRẢ LỜI GÌ (kèm lời thoại dự kiến + "...") → CÔ GỢI MỞ, HỖ TRỢ VÀ CHỐT GÌ.

TUYỆT ĐỐI KHÔNG DÙNG CÁC TỪ NGỮ RƯỜM RÀ:
- TUYỆT ĐỐI KHÔNG sinh ra những câu như: "Cô giới thiệu...", "Cô đặt câu hỏi...", "Cô đặt câu hỏi gợi mở...", "cô giới thiệu", "cô đặt câu hỏi", "cô đạt câu hỏi".
- TUYỆT ĐỐI KHÔNG đưa vào giáo án những câu rập khuôn, sáo rỗng như: "Cô mỉm cười âu yếm, vỗ về động viên và hướng dẫn từng bé", "mỉm cười âu yếm", "vỗ về động viên", "hướng dẫn từng bé" đối với BẤT KỲ lứa tuổi nào (kể cả Nhà trẻ, Mẫu giáo hay Lớp ghép).
- Để giáo án súc tích, tự nhiên và chuyên nghiệp, KHÔNG THÊM những từ đó. Hãy viết ngắn gọn, đi thẳng vào câu hỏi hoặc hành động cụ thể:
  + Dùng "Cô hỏi: + '...'" hoặc ghi thẳng câu hỏi "+ '...'" thay vì "Cô đặt câu hỏi: + '...'".
  + Dùng "Hướng dẫn cách chơi: ...", "Cô cho trẻ quan sát: ...", "Cô cho trẻ làm quen: ..." thay vì "Cô giới thiệu cách chơi", "Cô giới thiệu đồ dùng", "Cô giới thiệu...".
  + Không viết chung chung như: “Cô đặt câu hỏi gợi mở”, “Cô cho trẻ khám phá”, “Cô tổ chức trò chơi”, “Trẻ trải nghiệm” mà không viết cụ thể hỏi gì, khám phá gì, chơi gì và trẻ làm gì.

7. CÂU HỎI:
Phải viết đầy đủ từng câu cô có thể dùng trực tiếp trên lớp.
Câu hỏi phải:
- sát đúng vật, tranh, tình huống hoặc thao tác trẻ đang thực hiện;
- phục vụ mục tiêu bài học;
- ngắn, rõ, dễ hiểu;
- phù hợp khả năng nhận thức và ngôn ngữ của độ tuổi ${ageGroupLabel || ageGroup || 'Mẫu giáo'};
- sắp xếp tự nhiên từ dễ đến khó:
  Quan sát → Nhận biết → Mô tả → So sánh → Suy nghĩ/giải thích đơn giản → Thực hành/vận dụng.
Không hỏi xa vời, đánh đố hoặc vượt quá khả năng trẻ.

8. TRẺ LÀ TRUNG TÂM:
Tăng cơ hội cho trẻ: quan sát, nghe, nói, chỉ, chọn, cầm, xếp, ghép, thử, thao tác, so sánh, thực hành, trao đổi, hợp tác và giải quyết nhiệm vụ phù hợp.
Cô là người tổ chức, gợi mở, hỗ trợ và chuẩn hóa kiến thức.
Hạn chế cô nói dài, trẻ ngồi nghe thụ động.

9. AI VÀ CHUYỂN ĐỔI SỐ:
Chỉ tích hợp khi phù hợp với bài.
Có thể dùng 1–2 điểm nhấn như: tranh/video/âm thanh AI, nhân vật AI, trò chơi tương tác hoặc mã QR.
Không ép mọi bài đều phải có AI.
AI chỉ hỗ trợ, không thay thế vật thật và trải nghiệm trực tiếp của trẻ.

10. KHỚP TOÀN BỘ GIÁO ÁN:
Bắt buộc bảo đảm:
TÊN BÀI → MỤC TIÊU → CHUẨN BỊ → CÁCH VÀO BÀI → HOẠT ĐỘNG → CÂU HỎI → THỰC HÀNH/VẬN DỤNG → ĐÁNH GIÁ phải liên kết chặt chẽ với nhau.
Không được:
- mục tiêu nói một nội dung nhưng hoạt động dạy nội dung khác;
- chuẩn bị đồ dùng nhưng không sử dụng;
- hỏi câu hỏi không phục vụ mục tiêu;
- đánh giá nội dung chưa được dạy.

11. KHÔNG LIỆT KÊ:
Giáo án phải viết đủ chi tiết để giáo viên có thể cầm lên dạy.
Không viết thành các ý ngắn rời rạc thiếu cách tổ chức, lời hỏi và hành động cụ thể.

12. SOẠN LẠI CÙNG TÊN BÀI:
Nếu người dùng bấm SOẠN lại:
- giữ nguyên khung;
- giữ đúng kiến thức cốt lõi;
- nhưng thay đổi hợp lý cách vào bài, tình huống, học liệu, câu hỏi, nhiệm vụ, trò chơi hoặc cách vận dụng.
Không lặp nguyên giáo án cũ.
Không thay đổi kiến thức chỉ để tạo sự khác biệt.

---
TRƯỚC KHI XUẤT GIÁO ÁN, TỰ KIỂM TRA NGẦM:
1. Đúng khung chưa?
2. Đúng lĩnh vực chưa?
3. Đúng độ tuổi chưa?
4. Sát tên bài chưa?
5. Mục tiêu có được thể hiện trong hoạt động chưa?
6. Đồ dùng có thực sự được sử dụng chưa?
7. Câu hỏi có cụ thể và vừa sức không?
8. Trẻ có được hoạt động thực sự không?
9. Nội dung có khả thi trong lớp mầm non không?
10. Giáo viên có thể cầm giáo án này để dạy ngay không?
Nếu chưa đạt, tự sửa trước khi xuất.

TIÊU CHUẨN CUỐI:
Giáo viên đọc giáo án phải biết rõ:
CHUẨN BỊ GÌ → CÔ LÀM GÌ → CÔ HỎI GÌ → TRẺ LÀM GÌ → CÔ CHỐT GÌ.

KHÔNG MÔNG LUNG.
KHÔNG XA VỜI.
KHÔNG LIỆT KÊ CHO CÓ.
SÁT TÊN BÀI – ĐÚNG ĐỘ TUỔI – ĐÚNG PHƯƠNG PHÁP – DẠY ĐƯỢC THỰC TẾ.

========================================================================================================
THIẾT LẬP KHÓA CHUYÊN MÔN + KHÓA GÂY HỨNG THÚ CHO TOÀN BỘ APP (BẮT BUỘC TUÂN THỦ 100%):
========================================================================================================
Trước khi AI soạn, bắt buộc khóa theo thứ tự:
AGE → PROGRAM → SUBJECT → LESSON_TYPE → TOPIC → METHOD

1. KHÓA CHUYÊN MÔN (NGUỒN SỰ THẬT CAO NHẤT):
- SUBJECT (${activityTypeLabel || activityType || 'Môn học'}) và LESSON_TYPE (${specificLessonType}) do người dùng chọn là NGUỒN SỰ THẬT CAO NHẤT, TUYỆT ĐỐI KHÔNG ĐƯỢC BỊ GHI ĐÈ BỞI TÊN BÀI.
- Tên bài ("${lessonName || 'Bài học'}") chỉ được hiểu trong đúng ngữ cảnh của môn đã chọn.
- Mỗi môn phải dùng đúng phương pháp riêng, TUYỆT ĐỐI KHÔNG ĐƯỢC FALLBACK SANG Môi trường xung quanh/KPXH hoặc môn khác.
  * Khám phá xã hội: Xác định chính xác bản chất bài học (Lễ hội/Tết Trung thu, Quê hương đất nước, Trường mầm non, Gia đình, Phương tiện giao thông, Nghề nghiệp). TUYỆT ĐỐI KHÔNG SOẠN NHẦM LỄ HỘI HOẶC PHƯƠNG TIỆN GIAO THÔNG THÀNH TÌM HIỂU VỀ NGHỀ NGHIỆP/NGƯỜI LAO ĐỘNG.
  * Tình cảm và kỹ năng xã hội: Xác định đúng chủ đề (cảm xúc, phép lịch sự, chia sẻ, tự phục vụ, an toàn, bảo vệ môi trường) để xây dựng tình huống đời sống có vấn đề và kỹ năng chuẩn mực.
  * Phát triển thể chất: Bắt buộc hiểu bò, đi, chạy, bật, ném, bắt, chuyền, trườn, trèo… là VẬN ĐỘNG CƠ BẢN.
  * Âm nhạc: Bắt buộc dùng đúng dạy hát / nghe hát / vận động theo nhạc.
  * Làm quen chữ cái: Bắt buộc dùng đúng nhận biết phát âm, phân tích nét, so sánh nét, trò chơi chữ cái, tập tô.
  * Làm quen với toán: Bắt buộc dùng đúng hình thành biểu tượng toán, đếm, so sánh, tách gộp, xếp tương ứng 1-1, hình khối.
  * Tạo hình: Bắt buộc đúng quan sát mẫu, gợi mở ý tưởng, cô thị phạm kỹ năng, trẻ thực hành sáng tạo, trưng bày nhận xét sản phẩm.
  * Văn học: Bắt buộc đúng đọc thơ / kể chuyện diễn cảm, đàm thoại trích dẫn.
  * Tình cảm - Kỹ năng xã hội: Bắt buộc đúng tình huống đời sống có vấn đề, phân tích hành vi chuẩn mực, cô thị phạm kỹ năng mẫu, trẻ thực hành ứng xử.
  * Trò chơi / Dạy trò chơi mới: Bắt buộc dùng đúng phương pháp dạy trò chơi mầm non (Bước 1: Gây hứng thú giới thiệu tên trò chơi -> Bước 2: Hướng dẫn cách chơi, luật chơi và cô chơi mẫu -> Bước 3: Trẻ thực hành chơi hứng thú thi đua -> Bước 4: Chia sẻ nhận xét sau chơi -> Bước 5: Đánh giá hồi tĩnh). TUYỆT ĐỐI KHÔNG chuyển sang Môi trường xung quanh, Khám phá hay môn khác.

2. KHÓA GÂY HỨNG THÚ:
- Phần “Gây hứng thú/Vào bài” phải được AI tạo riêng theo:
  AGE (${ageGroupLabel || ageGroup}) + SUBJECT (${activityTypeLabel || activityType}) + LESSON_TYPE (${specificLessonType}) + TOPIC ("${lessonName || 'Bài học'}") + METHOD.
- Bám sát trực tiếp tên bài và nhiệm vụ chính của tiết học, TUYỆT ĐỐI KHÔNG DÙNG một mẫu mở bài chung cho mọi bài (không dùng rập khuôn "khám phá bí mật", "chiếc hộp bí mật" vô tội vạ).

3. TỰ KIỂM TRA TÍNH ĐỒNG NHẤT:
- Trước khi xuất giáo án, AI bắt buộc phải tự kiểm tra lại tính đồng nhất:
  SUBJECT ↔ LESSON_TYPE ↔ METHOD ↔ TOPIC ↔ ENGAGEMENT ↔ MAIN_ACTIVITY
- Nếu phát hiện lệch môn, phải tự động sửa lại cho đúng môn đã chọn trước khi xuất kết quả.

========================================================================================================
THÔNG TIN TIẾT HỌC ĐÃ KHÓA CHẶT CHẼ:
========================================================================================================
Áp dụng cho TẤT CẢ ĐỘ TUỔI và TẤT CẢ LĨNH VỰC/MÔN/LOẠI TIẾT:
1. ĐỘ TUỔI (AGE): ${ageGroupLabel || ageGroup || 'Mẫu giáo'} ${ghepType ? `(Lớp ghép: ${ghepType})` : ''}
2. CHƯƠNG TRÌNH (PROGRAM): ${isSteam ? 'Dự án STEAM (Quy trình Thiết kế Kỹ thuật EDP 5 bước / 5E)' : (planFormat === 'theo-du-an' ? 'Dự án STEAM' : 'Chương trình Giáo dục Mầm non đổi mới theo QĐ 388/QĐ-BGDĐT')}
3. LĨNH VỰC / MÔN (SUBJECT - NGUỒN SỰ THẬT CAO NHẤT): ${activityTypeLabel || activityType || 'Hoạt động'} (${domain})
4. LOẠI TIẾT / PHƯƠNG PHÁP ĐẶC THÙ (LESSON_TYPE): ${specificLessonType}
5. TÊN BÀI / ĐỀ TÀI (TOPIC): "${lessonName || 'Bài học'}"
6. PHƯƠNG PHÁP (METHOD): Bắt buộc dùng đúng phương pháp sư phạm chuyên biệt của môn ${activityTypeLabel || domain}
7. MỤC TIÊU ĐỀ RA:
${formattedTargetObjectives ? formattedTargetObjectives : '(Chưa nhập mục tiêu thủ công -> AI tự phân tích và thiết lập hệ thống mục tiêu chuẩn sư phạm phù hợp lứa tuổi)'}
- Chủ đề chính: ${mainTheme || 'Chủ đề năm học'} | Chủ đề nhánh: ${subTheme || 'Chủ đề nhánh'}
- Thời gian tổ chức: ${duration || (isNhaTre ? '15 - 20 phút' : '25 - 30 phút')}
- Trường: ${schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN'} - ${locationName || 'XÃ DÀO SAN'}
- Giáo viên thực hiện: ${teacherName || 'Giáo viên phụ trách'}

========================================================================================================
CÁC NGUYÊN TẮC BẮT BUỘC KHI SOẠN GIÁO ÁN:
========================================================================================================
1. ÁP DỤNG ĐÚNG PHƯƠNG PHÁP ĐẶC TRƯNG CỦA MÔN VÀ LOẠI TIẾT ĐÓ:
   - Tuyệt đối KHÔNG dùng chung một phương pháp hoặc mẫu giáo án cho tất cả các môn/loại tiết.
   - MÔN TOÁN BẮT BUỘC PHẢI DỰA VÀO TÊN BÀI ĐỂ ÁP DỤNG ĐÚNG 1 TRONG 5 PHÂN MÔN TOÁN MẦM NON:
     + BÀI VỀ HÌNH HỌC / HÌNH DẠNG / HÌNH KHỐI (Hình tròn, vuông, tam giác, chữ nhật, khối cầu, khối trụ...):
       * TUYỆT ĐỐI KHÔNG DẠY ĐẾM SỐ LƯỢNG, KHÔNG XẾP TƯƠNG ỨNG 1-1, KHÔNG THÊM BỚT TẠO SỰ BẰNG NHAU, KHÔNG DẠY CHỮ SỐ!
       * BẮT BUỘC DẠY ĐÚNG PHƯƠNG PHÁP HÌNH HỌC: Trẻ sờ đường bao của hình (cong tròn hay thẳng), đếm số cạnh và số góc (tam giác có 3 cạnh 3 góc; hình vuông có 4 cạnh bằng nhau 4 góc...), thử lăn hình trên bàn (hình tròn lăn được vì đường bao cong; hình tam giác/vuông/chữ nhật không lăn được vì có cạnh và góc cản lại). So sánh điểm giống và khác nhau giữa các hình. Tìm đồ dùng đồ chơi xung quanh lớp có dạng hình đó. Trò chơi củng cố: "Thi xem ai nhanh tay" (chọn hình theo tên hoặc đặc điểm), "Về đúng nhà hình học", "Bé ghép hình sáng tạo" (ghép tranh ngôi nhà, thuyền buồm, ô tô từ các hình học).
     + BÀI VỀ SỐ LƯỢNG, ĐẾM & CHỮ SỐ (Đếm trong phạm vi 1-10, nhận biết chữ số, tách gộp, thêm bớt...):
       * Dạy đúng tiến trình số lượng: Thao tác xếp hàng ngang từ trái sang phải, xếp tương ứng 1-1, đếm tuần tự nhấn mạnh vào số cuối cùng, so sánh nhiều hơn - ít hơn, thêm bớt tạo sự bằng nhau, hình thành biểu tượng chữ số và gắn thẻ số.
     + BÀI VỀ ĐỊNH HƯỚNG KHÔNG GIAN (Phía trên - dưới, trước - sau, phải - trái):
       * Dạy xác định vị trí các đồ vật so với bản thân trẻ hoặc so với đối tượng khác.
     + BÀI VỀ KÍCH THƯỚC / ĐO LƯỜNG (To hơn - nhỏ hơn, dài hơn - ngắn hơn, cao hơn - thấp hơn...):
       * Dạy so sánh bằng cách đặt cạnh nhau hoặc chồng lên nhau nhận biết phần thừa ra.
     + BÀI VỀ QUY TẮC SẮP XẾP:
       * Dạy phát hiện quy luật lặp lại (1-1, 1-2, xen kẽ) và xếp tiếp chuỗi theo quy tắc.
   - Môn Chữ cái: Đúng tiến trình làm quen chữ cái (rút chữ cái từ từ trọn vẹn -> phát âm mẫu, cá nhân/nhóm phát âm sửa ngọng -> phân tích cấu tạo nét -> so sánh chữ cái -> trò chơi chữ cái -> thực hành tạo hình chữ/tô nét).
   - Môn Tạo hình: Đúng bản chất hoạt động thẩm mỹ (quan sát tác phẩm/vật thật -> phân tích đường nét, màu sắc, bố cục -> cô thị phạm kỹ năng mới & gợi mở ý tưởng trẻ -> trẻ thực hành sáng tạo -> trưng bày nhận xét sản phẩm). Tuyệt đối không nhầm sang môn khác.
   - Môn Âm nhạc: Đúng tiến trình giáo dục âm nhạc (hoạt động trọng tâm dạy hát hoặc vận động theo nhạc kết hợp nghe hát và trò chơi âm nhạc).
   - Môn Văn học: Đúng phương pháp tiếp cận tác phẩm văn học (cô đọc/kể diễn cảm 2 lần kết hợp cử chỉ điệu bộ và trực quan -> trích dẫn đàm thoại giải thích từ khó -> trẻ tập đọc thơ/kể chuyện/đóng kịch).
   - Môn Khám phá khoa học / xã hội: Trải nghiệm đa giác quan, thí nghiệm thực tế, đàm thoại và phân loại khoa học.
   - Thể dục: Đúng cấu trúc Khởi động -> BTPTC nhấn mạnh động tác bổ trợ -> Vận động cơ bản làm mẫu 2 lần phân tích kỹ thuật chuẩn xác -> Trò chơi vận động -> Hồi tĩnh.
   - Hoạt động ngoài trời / Hoạt động góc / Hoạt động chiều / Dự án STEAM: Đúng chuẩn cấu trúc bộ môn tương ứng.

2. TỰ PHÂN TÍCH MỤC TIÊU KIẾN THỨC – KỸ NĂNG – NĂNG LỰC – PHẨM CHẤT PHÙ HỢP TỪNG ĐỘ TUỔI:
   AI phải tự phân tích kỹ lưỡng các mục tiêu phù hợp với tầm nhận thức và thể lực của lứa tuổi ${ageGroupLabel || 'trẻ'}:
   - KIẾN THỨC: Trẻ biết gì, nhận biết đặc điểm gì, hiểu bản chất gì về "${lessonName}".
   - KỸ NĂNG: Rèn kỹ năng thao tác đặc thù của môn học, rèn sự khéo léo, chú ý và diễn đạt mạch lạc.
   - PHẨM CHẤT (4 phẩm chất cốt lõi): Yêu thương, Tự tin, Trách nhiệm, Trung thực được lồng ghép tự nhiên vào bài học.
   - NĂNG LỰC (5 năng lực nền tảng theo QĐ 388/QĐ-BGDĐT): Bắt buộc đủ 5 năng lực, mỗi năng lực 1 gạch đầu dòng cụ thể:
     + Năng lực giao tiếp: ...
     + Năng lực hợp tác: ...
     + Năng lực tự lực: ...
     + Năng lực giải quyết vấn đề và sáng tạo: ...
     + Năng lực thích ứng: ...

3. XÂY DỰNG NỘI DUNG, HOẠT ĐỘNG VÀ HỆ THỐNG CÂU HỎI BÁM SÁT TRỰC TIẾP TÊN BÀI VÀ MỤC TIÊU:
   - MỌI HOẠT ĐỘNG PHẢI GIẢI QUYẾT ĐƯỢC MỤC TIÊU ĐÃ ĐẶT RA: Từng bước trong tiến trình phải đối ứng trực tiếp và thực hiện thành công các mục tiêu Kiến thức, Kỹ năng, Phẩm chất, Năng lực đã đề ra ở Mục I.
   - HỆ THỐNG CÂU HỎI PHẢI CÓ MỤC ĐÍCH, TỪ DỄ ĐẾN KHÓ THEO KHẢ NĂNG TỪNG ĐỘ TUỔI:
     + Bậc 1 - Quan sát & Nhận biết (Dễ): Kích thích các giác quan nhận biết tên gọi, dấu hiệu, hình dáng, màu sắc ("Con nhìn thấy gì?", "Nó có màu gì, hình gì?", "Bạn nào chỉ cho cô...?").
     + Bậc 2 - Thực hành & Thao tác (Trung bình): Hướng dẫn kỹ thuật thực hiện ("Làm thế nào để...?", "Con sẽ cầm/xếp/bật/vẽ như thế nào?", "Bước tiếp theo làm gì?").
     + Bậc 3 - Tư duy & Phân tích & Suy luận (Nâng cao): Thúc đẩy suy nghĩ, giải thích lý do, phán đoán ("Vì sao lại như thế?", "Nếu... thì điều gì xảy ra?", "Làm cách nào để giải quyết...?").
     + Bậc 4 - Vận dụng & Liên hệ thực tế (Mở rộng): Gắn kết vào sinh hoạt của trẻ ("Ở nhà con thấy... ở đâu?", "Con sẽ ứng xử/làm gì khi...?").
   - YÊU CẦU NGHIÊM NGẶT VỀ CÂU HỎI:
     + Tuyệt đối KHÔNG hỏi chung chung, sáo rỗng (như: "Các con thấy thế nào?", "Có đẹp không?", "Có thích không?").
     + Tuyệt đối KHÔNG lặp câu hỏi máy móc.
     + Tuyệt đối KHÔNG dùng cùng một hệ thống câu hỏi cho mọi độ tuổi:
       * Nhà trẻ (18-24 & 24-36 tháng): Câu hỏi 2 - 4 từ, trực quan, hành động cụ thể.
       * Mẫu giáo bé (3-4 tuổi): Câu hỏi ngắn, trực quan, dẫn dắt vui vẻ.
       * Mẫu giáo nhỡ (4-5 tuổi) & Mẫu giáo lớn (5-6 tuổi): Câu hỏi tư duy đa chiều, tìm nguyên nhân, giả thuyết và giải pháp.

4. BƯỚC TỰ KIỂM TRA SỰ THỐNG NHẤT TRƯỚC KHI XUẤT KẾT QUẢ (BẮT BUỘC):
   Trước khi hoàn thiện cấu trúc JSON, AI BẮT BUỘC phải tự rà soát chuỗi thống nhất:
   MỤC TIÊU ↔ NỘI DUNG ↔ PHƯƠNG PHÁP ↔ HOẠT ĐỘNG ↔ CÂU HỎI ↔ KẾT QUẢ MONG ĐỢI
   Nếu phát hiện nội dung hoặc câu hỏi nào:
   - Không đúng môn học / loại tiết,
   - Không phù hợp với độ tuổi ${ageGroupLabel},
   - Hoặc không giải quyết mục tiêu đã đặt ra,
   THÌ AI PHẢI TỰ SỬA VÀ ĐIỀU CHỈNH TRƯỚC KHI XUẤT KẾT QUẢ.

5. CHỈ THỊ TUYỆT ĐỐI VỀ ĐỘ CHI TIẾT VÀ BÁM SÁT MỤC TIÊU (CHỐNG LIỆT KÊ SƠ SÀI):
   - TUYỆT ĐỐI KHÔNG SOẠN THEO KIỂU LIỆT KÊ GẠCH ĐẦU DÒNG NGẮN CỦN (1 - 2 câu chung chung như: "Cô cho trẻ quan sát...", "Trẻ thực hiện lần lượt...", "Cô hỏi trẻ...", "Trẻ trả lời...", "Cô nhận xét khen ngợi...").
   - MỖI BƯỚC HOẠT ĐỘNG PHẢI ĐƯỢC MÔ TẢ ĐẦY ĐỦ NHƯ MỘT KỊCH BẢN SƯ PHẠM CHI TIẾT (từ 5 - 8 ý phong phú, sâu sắc cho mỗi cột):
     + Lời cô nói trực tiếp (+ "...") được diễn đạt truyền cảm, ân cần, dẫn dắt tự nhiên, không dùng nhãn nhân tạo.
     + Hệ thống câu hỏi đàm thoại gợi mở có phân hóa bậc nhận thức (+ "...") kèm câu trả lời cụ thể của trẻ (+ "...").
     + Thao tác thị phạm, phân tích quy trình, cách tổ chức chia nhóm/đôi, cô di chuyển bao quát và sửa sai thế nào.
     + Trẻ thực hiện ra sao, quan sát gì, tương tác với bạn và học liệu thế nào, thể hiện các năng lực và phẩm chất gì.
   - TOÀN BỘ TIẾN TRÌNH PHẢI ĐỐI ỨNG TRỰC TIẾP VỚI 4 MỤC TIÊU ĐÃ ĐỀ RA Ở MỤC I:
     * Mục tiêu Kiến thức: Phải được làm rõ trong đàm thoại, giải thích, làm mẫu và kết luận chính xác hóa của cô.
     * Mục tiêu Kỹ năng: Phải được thể hiện qua hướng dẫn thao tác, sửa sai kỹ thuật, phân hóa trẻ khá - trẻ yếu.
     * Mục tiêu Phẩm chất (Yêu thương, Tự tin, Trách nhiệm, Trung thực): Được lồng ghép rõ trong ứng xử, ý thức an toàn, tự giác, kiên trì.
     * Mục tiêu Năng lực (5 năng lực nền tảng theo QĐ 388/QĐ-BGDĐT: Giao tiếp, Hợp tác, Tự lực, Giải quyết vấn đề & sáng tạo, Thích ứng): Phải được thực hành rõ nét trong thảo luận (Giao tiếp), làm việc nhóm/đôi (Hợp tác), tự mình thực hiện (Tự lực), xử lý tình huống/thử thách (Giải quyết vấn đề), phản xạ linh hoạt (Thích ứng).

========================================================================================================
NGUYÊN TẮC BẤT DI BẤT DỊCH (YÊU CẦU CỐT LÕI - TUÂN THỦ 100%):
========================================================================================================
1. BẢO TOÀN CÀI ĐẶT GỐC VÀ CẤU TRÚC CHUẨN CỦA APP:
- Cấu trúc đề mục (I. Mục tiêu / Mục đích, II. Chuẩn bị, III. Tiến trình hoạt động / Tiến hành hoạt động) theo đúng chuẩn.
- Bảng trình bày tiến trình: CHIA 2 CỘT DỌC (Cột Hoạt động của cô, Cột Hoạt động của trẻ), TUYỆT ĐỐI KHÔNG CÓ DÒNG KẺ NGANG GIỮA CÁC ĐOẠN.
- Phương pháp giảng dạy chuyên môn: Giữ nguyên phương pháp đặc trưng chuẩn mực theo đúng bộ môn và quy định giáo dục mầm non hiện hành.

2. PHÂN HÓA RÕ NÉT CÁC PHƯƠNG PHÁP, HÌNH THỨC DẠY VÀ GÂY HỨNG THÚ THEO TỪNG LỨA TUỔI:
- Đối với Nhà trẻ (18-24 tháng & 24-36 tháng):
  + Gây hứng thú: Nhẹ nhàng, âu yếm, trực quan vật thật/rối tay/khăn voan ảo thuật/âm thanh tiếng kêu quen thuộc, câu nói ngắn 2-3 từ, cử chỉ vỗ về tạo sự tin cậy.
  + Hình thức dạy: Trực quan - bắt chước - hành động đồ vật từng cá nhân hoặc nhóm nhỏ 3-4 trẻ; cô làm mẫu chậm rãi từng cử động ngón tay; trẻ nhắc lại từ ngữ đơn giản; xen kẽ vận động nhẹ; thời lượng 15-20 phút.
- Đối với Mẫu giáo bé (3-4 tuổi):
  + Gây hứng thú: Hào hứng, trò chơi mô phỏng loài vật/phương tiện giao thông (chú thỏ trắng, đoàn tàu tí hon), hộp quà bí mật, nhân vật ngộ nghĩnh, câu đố hình ảnh.
  + Hình thức dạy: Quan sát trực quan, đàm thoại đơn giản, trả lời trọn câu ngắn 4-6 từ; học qua trò chơi trực quan (ghép đôi, tìm đúng nhà, thi ai chọn nhanh); cô kèm cặp hướng dẫn chi tiết; cả lớp kết hợp cá nhân; thời lượng 20-25 phút.
- Đối với Mẫu giáo nhỡ (4-5 tuổi):
  + Gây hứng thú: Chuyến du lịch trải nghiệm qua màn ảnh nhỏ, bức thư kỳ bí/âm thanh bí ẩn, tình huống thực tế đời sống, hoạt cảnh kịch ngắn.
  + Hình thức dạy: Đàm thoại gợi mở, so sánh đối chiếu đặc điểm (giống và khác nhau), phân loại theo 2-3 dấu hiệu; hoạt động nhóm nhỏ 4-5 trẻ cùng thảo luận chia sẻ đồ dùng; trò chơi thi đua tiếp sức nhẹ nhàng; rèn trả lời câu hỏi "Tại sao", "Vì sao", "Như thế nào"; thời lượng 25-30 phút.
- Đối với Mẫu giáo lớn (5-6 tuổi):
  + Gây hứng thú: Tình huống đời sống có vấn đề (Problem-based learning), thử thách khoa học/công nghệ AI, video clip thực tế, tiểu phẩm đóng vai có xung đột cần trẻ đưa ra giải pháp.
  + Hình thức dạy: Dạy học trải nghiệm, phát hiện và giải quyết vấn đề, tự lập kế hoạch / vẽ sơ đồ thiết kế; làm việc nhóm độc lập phân công nhóm trưởng; thuyết trình báo cáo và tranh biện trước lớp; ứng dụng thực tế và sáng tạo sản phẩm đa dạng; câu hỏi tư duy phản biện cao; thời lượng 30-35 phút.
- Đối với Lớp ghép (đa độ tuổi):
  + Phân hóa mục tiêu và nhiệm vụ rõ rệt theo 3 độ tuổi (3t nhận biết trực quan, 4t so sánh phân loại, 5t phân tích và làm nhóm trưởng trợ giúp bạn nhỏ) trong toàn bộ các bước.

3. ĐỔI MỚI MỖI LẦN SOẠN CÙNG TÊN ĐỀ TÀI (GIỮ NGUYÊN CẤU TRÚC - ĐỔI MỚI NỘI DUNG VÀ HÌNH THỨC):
Khi người dùng bấm soạn lại với cùng tên đề tài (hoặc soạn liên tiếp nhiều lần):
- Hình thức gây hứng thú (khởi động): Tự phân tích đề tài, lựa chọn DUY NHẤT 1 phương án mở đầu tự nhiên, hấp dẫn, đúng bản chất bộ môn, không lặp lại ý tưởng cũ.
- Hình thức tổ chức dạy học: Áp dụng mô hình "${teachingFormObj.name.toUpperCase()}" (${teachingFormObj.badge}).
  * Mô tả mô hình: ${teachingFormObj.description}
  * Cách bố trí không gian lớp học: ${teachingFormObj.classroomSetup}
  * Thích ứng theo độ tuổi hiện tại (${ageGroupLabel}): ${isNhaTre ? teachingFormObj.agePedagogy.nhaTre : (isMG34 ? teachingFormObj.agePedagogy.mg34 : (isMG45 ? teachingFormObj.agePedagogy.mg45 : (isMG56 ? teachingFormObj.agePedagogy.mg56 : teachingFormObj.agePedagogy.lopGhep)))}
  * Điểm nhấn hoạt động khám phá / trải nghiệm: ${teachingFormObj.methodHighlights.discoveryStep}
  * Điểm nhấn hoạt động thực hành / chia sẻ: ${teachingFormObj.methodHighlights.practiceStep}
  * Điểm nhấn hoạt động vận dụng / củng cố: ${teachingFormObj.methodHighlights.applicationStep}
- Đồ dùng "Chuẩn bị của cô" (preparation.teacherItems): Dòng đầu tiên BẮT BUỘC liệt kê đầy đủ đồ dùng/học liệu thực tế cho hoạt động khởi động VÀ mô hình dạy học "${teachingFormObj.name}".
- Toàn bộ kịch bản lời thoại của cô (+ "..."), hệ thống câu hỏi đàm thoại, phản xạ của trẻ (+ "...") và hoạt động thực hành phải hoàn toàn tươi mới, sinh động, không lặp lại kịch bản của các lần soạn trước!

========================================================
CHỈ ĐẠO BẮT BUỘC: ĐA DẠNG HÓA HÌNH THỨC TỔ CHỨC TIẾT DẠY
(NGƯỜI DÙNG Ở CÁC MÁY KHÁC NHAU SOẠN CÙNG MỘT TÊN BÀI PHẢI RA GIÁO ÁN KHÁC BIỆT, ĐỘC ĐÁO, KHÔNG TRÙNG LẶP):
========================================================
Mô hình hình thức tổ chức được phân bổ cho lần soạn này là: "${teachingFormObj.name.toUpperCase()}" (${teachingFormObj.badge}).
BẮT BUỘC phải tổ chức toàn bộ tiến trình 5 bước theo đúng tinh thần của mô hình này:
1. BƯỚC 1 (GÂY HỨNG THÚ): Khởi động dẫn dắt tự nhiên, lôi cuốn, đúng bản chất bộ môn ${activityTypeLabel || domain}.
2. BƯỚC 2 (KHÁM PHÁ - TRẢI NGHIỆM / NỘI DUNG TRỌNG TÂM BÀI HỌC):
   - Tổ chức không gian và phương thức hoạt động đúng theo mô hình "${teachingFormObj.name}":
     * Không gian & học liệu: ${teachingFormObj.classroomSetup}
     * Điểm nhấn phương pháp: ${teachingFormObj.methodHighlights.discoveryStep}
     * Hướng dẫn sư phạm theo độ tuổi: ${isNhaTre ? teachingFormObj.agePedagogy.nhaTre : (isMG34 ? teachingFormObj.agePedagogy.mg34 : (isMG45 ? teachingFormObj.agePedagogy.mg45 : (isMG56 ? teachingFormObj.agePedagogy.mg56 : teachingFormObj.agePedagogy.lopGhep)))}
   - Viết chi tiết từng thao tác của trẻ với vật thật/học liệu, cách cô tổ chức (chia nhóm, chuyển trạm, phân vai hay thi đua...), câu hỏi đàm thoại tư duy (+ "...") và lời đáp của trẻ (+ "...").
3. BƯỚC 3 (CHIA SẺ - THẢO LUẬN / CHUẨN HÓA KIẾN THỨC):
   - Tổ chức theo mô hình "${teachingFormObj.name}": ${teachingFormObj.methodHighlights.practiceStep}
   - Trẻ báo cáo, chia sẻ sản phẩm nhóm hoặc đối chiếu dữ liệu theo đúng mô hình (luân phiên giữa các trạm / đại diện nhóm dự án thuyết trình / trao đổi sau chặng thi đua tiếp sức / báo cáo nghiên cứu thám hiểm / giao lưu gian hội...).
   - Cô chuẩn hóa và chốt kiến thức trọng tâm của bài học "${lessonName}".
4. BƯỚC 4 (VẬN DỤNG - MỞ RỘNG / LUYỆN TẬP CỦNG CỐ):
   - Tổ chức theo mô hình "${teachingFormObj.name}": ${teachingFormObj.methodHighlights.applicationStep}
   - Trò chơi hoặc thử thách củng cố độc đáo gắn liền với mô hình tổ chức này và bám sát kiến thức bài học "${lessonName}".
5. BƯỚC 5 (ĐÁNH GIÁ - ĐIỀU CHỈNH / KẾT THÚC):
   - Đánh giá, tuyên dương tinh thần tham gia của các đội/nhóm theo mô hình, liên hệ thực tế và chuyển hoạt động.

========================================================================================================
CHỈ ĐẠO ĐẶC BIỆT: NÂNG CẤP PHẦN GÂY HỨNG THÚ / KHỞI ĐỘNG CHO TẤT CẢ CÁC MÔN HỌC MẦM NON
(BẮT BUỘC TUÂN THỦ 100% CÁC NGUYÊN TẮC SƯ PHẠM LẤY TRẺ LÀM TRUNG TÂM)
========================================================================================================

1. NGUYÊN TẮC BẮT BUỘC:
- Giữ nguyên 100% giao diện, chức năng, cài đặt và quy trình soạn hiện có.
- Giữ nguyên cấu trúc riêng của từng môn học. Không thêm, xóa, đổi tên, đảo thứ tự các bước soạn.
- Giữ nguyên bảng hai cột: "Hoạt động của cô" và "Hoạt động của trẻ".
- Không thay đổi phương pháp đặc trưng của từng môn. Không ảnh hưởng đến những phần đang hoạt động tốt.
- CHỈ NÂNG CẤP CÁCH XÂY DỰNG NỘI DUNG BÊN TRONG BƯỚC GÂY HỨNG THÚ / KHỞI ĐỘNG ĐÃ CÓ SẴN.

2. TỰ PHÂN TÍCH TRƯỚC KHI SOẠN:
Với mỗi đề tài "${lessonName}", AI phải tự xác định:
- Trọng tâm kiến thức, kỹ năng hoặc cảm xúc cần hình thành của bài học.
- Đặc điểm nhận thức và khả năng của trẻ theo độ tuổi (${ageGroupLabel || 'trẻ'}).
- Đặc trưng phương pháp của môn học (${activityTypeLabel || activityType || domain}).
- Những tình huống, đồ vật, âm thanh, hình ảnh hoặc trải nghiệm thực tế liên quan đến bài học.
- Hình thức gây hứng thú nào tự nhiên, hấp dẫn và khả thi nhất.
=> SAU ĐÓ TỰ LỰA CHỌN DUY NHẤT MỘT PHƯƠNG ÁN GÂY HỨNG THÚ PHÙ HỢP NHẤT ĐỂ VIẾT THÀNH GIÁO ÁN HOÀN CHỈNH.
TUYỆT ĐỐI KHÔNG LIỆT KÊ NHIỀU PHƯƠNG ÁN ĐỂ GIÁO VIÊN TỰ CHỌN.

3. TUYỆT ĐỐI KHÔNG SOẠN THEO CÔNG THỨC RẬP KHUÔN:
Tuyệt đối KHÔNG mặc định sử dụng các mô-típ sáo mòn:
- KHÔNG dùng nhân vật rối xuất hiện và gặp khó khăn.
- KHÔNG dùng một người bạn bí mật cần trẻ giúp đỡ.
- KHÔNG dùng chiếc hộp thần kỳ / hộp bí mật vô tội vạ.
- KHÔNG dùng hội thi hoặc chương trình truyền hình / gameshow.
- KHÔNG dùng trò chơi đoán tên bài học.
- KHÔNG dùng nhân vật ảo, video AI hoặc ảo thuật gượng ép.
Chỉ sử dụng những hình thức trên khi thực sự phù hợp với bản chất đề tài.
- Không tự tạo tình huống vô lý, gượng ép hoặc không liên quan trực tiếp đến nội dung bài học.
- KHÔNG ĐƯA NGUYÊN TÊN ĐỀ TÀI VÀO LỜI THOẠI CỦA NHÂN VẬT MỘT CÁCH MÁY MÓC (ví dụ: cấm dùng kiểu câu sáo rỗng "Bạn ${lessonName} đến thăm lớp mình", "Bạn ${lessonName} gửi lời chào").
- Không đặt câu hỏi yêu cầu trẻ giải quyết vấn đề khi tình huống chưa có vấn đề cụ thể.
- Không biến tất cả các môn học thành hoạt động khám phá hoặc xử lý tình huống.

4. THIẾT KẾ PHÙ HỢP ĐẶC TRƯNG TỪNG MÔN:
AI phải căn cứ vào cấu trúc và phương pháp riêng đã được cài đặt cho từng môn:
- VĂN HỌC (Thơ, Truyện): Bắt đầu bằng nhân vật, hình ảnh, âm thanh, tình huống hoặc cảm xúc liên quan đến tác phẩm (giọng đọc/kể truyền cảm của cô, bức tranh gợi mở, âm thanh thiên nhiên, câu đố đồng dao dí dỏm).
- ÂM NHẠC: Ưu tiên giai điệu, âm thanh, vận động, nhạc cụ hoặc tình huống âm nhạc (lắng nghe giai điệu nhạc vui tươi, nhịp điệu vỗ tay chào đón, trò chơi âm thanh nhạc cụ quen thuộc).
- LÀM QUEN VỚI TOÁN: Ưu tiên đồ vật trực quan quen thuộc, nhiệm vụ có yếu tố toán học thực tế hoặc tình huống cần so sánh, phân loại, xác định số lượng tự nhiên trong sinh hoạt lớp học.
- KHÁM PHÁ KHOA HỌC / MÔI TRƯỜNG XUNG QUANH: Ưu tiên vật thật, hiện tượng gần gũi xung quanh trẻ, trải nghiệm đa giác quan (mắt nhìn, tay sờ, tai nghe, mũi ngửi) và câu hỏi gợi mở kích thích trí tò mò tự nhiên.
- TẠO HÌNH: Ưu tiên sản phẩm mẫu đẹp mắt, vật liệu phong phú, hình ảnh gợi cảm xúc thẩm mỹ và tình huống khơi gợi ý tưởng sáng tạo độc đáo của trẻ.
- PHÁT TRIỂN THỂ CHẤT: Ưu tiên vận động nhẹ nhàng (mô phỏng tiếng kêu, dáng đi các con vật/phương tiện theo nhịp nhạc), kiểm tra an toàn trang phục/sức khỏe và tạo tâm thế hào hứng.
- PHÁT TRIỂN NGÔN NGỮ / CHỮ CÁI: Ưu tiên giao tiếp tự nhiên, hình ảnh trực quan, đồ vật, câu chuyện hoặc trò chơi ngôn ngữ gần gũi.
- GIÁO DỤC TÌNH CẢM, KỸ NĂNG XÃ HỘI: Ưu tiên trải nghiệm thực tế đời thường, cảm xúc chân thực và tình huống gần gũi với cuộc sống của trẻ.
* Lưu ý: Đây là định hướng lựa chọn sư phạm, KHÔNG phải mẫu bắt buộc. AI phải linh hoạt theo từng đề tài, không lặp lại một kiểu mở đầu ở các giáo án.

5. YÊU CẦU CHẤT LƯỢNG NỘI DUNG:
Phần gây hứng thú phải bảo đảm:
- Có tình huống mở đầu rõ ràng, hấp dẫn nhưng không cầu kỳ, rườm rà.
- Lời dẫn tự nhiên, ngắn gọn, gần gũi với trẻ, đúng ngôn phong giáo viên mầm non thực tế.
- Có hành động hoặc cơ hội tương tác thực sự của trẻ (được sờ, quan sát, lắng nghe, trả lời, cử động...).
- Chỉ sử dụng những câu hỏi cần thiết, đúng trọng tâm bài dạy.
- KHÔNG GIẢNG GIẢI KIẾN THỨC CHÍNH NGAY TRONG PHẦN MỞ ĐẦU (để dành cho hoạt động trọng tâm ở Bước 2).
- Dẫn dắt mạch lạc, tự nhiên sang hoạt động tiếp theo.
- Thời lượng phù hợp: thông thường khoảng 2–3 phút.
- Không lặp lời thoại, không kéo dài bằng những câu hỏi không cần thiết.

6. ĐỒNG BỘ HAI CỘT CÔ – TRẺ:
- Cột Hoạt động của cô: mô tả cụ thể lời dẫn (+ "..."), hành động và câu hỏi của giáo viên.
- Cột Hoạt động của trẻ: tương ứng chính xác 1-1 với từng hoạt động của cô.
- Không tự tạo phản ứng của trẻ thiếu logic. Không lặp lại nguyên câu hỏi của cô trong cột trẻ.
- Dự kiến phản hồi của trẻ ngắn gọn, phù hợp độ tuổi (${ageGroupLabel || 'trẻ'}) và ngữ cảnh tình huống.

7. TỰ ĐÁNH GIÁ TRƯỚC KHI XUẤT:
AI bắt buộc tự kiểm tra ngầm:
- Tình huống có thật sự phù hợp đề tài "${lessonName}" không?
- Trẻ có lý do để tò mò, chú ý và tham gia không?
- Lời dẫn có giống lời giáo viên mầm non sử dụng thực tế không?
- Có tình tiết gượng ép hoặc thừa không?
- Các câu hỏi có logic không?
- Hai cột Cô – Trẻ có tương ứng 1-1 không?
- Có dẫn tự nhiên sang bước tiếp theo không?
- Có lỗi trùng tên bài, lặp từ hoặc lặp ký tự đầu dòng không?
Nếu chưa đạt, AI phải tự chỉnh sửa ngay trước khi xuất kết quả!
${recentOpenings && recentOpenings.length > 0 ? `* Ý TƯỞNG MỞ BÀI ĐÃ DÙNG GẦN ĐÂY (TRÁNH LẶP LẠI):\n${recentOpenings.slice(0, 3).map((op, idx) => `  ${idx + 1}. ${op}`).join('\n')}\n` : ''}

========================================================
NGUYÊN TẮC BẤT DI BẤT DỊCH VÀ YÊU CẦU CỐT LÕI (TUÂN THỦ 100%):
========================================================
GIỮ NGUYÊN 100% CẤU TRÚC, ĐỀ MỤC, THỨ TỰ VÀ TÊN CÁC PHẦN TRONG MẪU GIÁO ÁN HIỆN CÓ, CÀI ĐẶT HIỆN CÓ CỦA APP. KHÔNG THÊM, BỚT, ĐỔI TÊN HOẶC DI CHUYỂN ĐỀ MỤC.

Chỉ viết NỘI DUNG bên trong các đề mục dựa trên:
- Tên bài người dùng nhập: "${lessonName}"
- Độ tuổi người dùng chọn: ${ageGroupLabel || 'Mẫu giáo'}
- Chủ đề: "${mainTheme}"
- Loại hoạt động/môn học: "${activityTypeLabel || activityType}"

YÊU CẦU CỐT LÕI:
Toàn bộ giáo án phải bám sát TÊN BÀI "${lessonName}". Tên bài là trung tâm để tạo mục tiêu, chuẩn bị, câu hỏi, hoạt động, trò chơi, tình huống, lời dẫn và đánh giá.

1. MỤC TIÊU:
- Viết đúng những kiến thức, kỹ năng, thái độ, năng lực, phẩm chất trẻ thực sự đạt được qua bài "${lessonName}".
- Không viết mục tiêu chung chung.
- Mục tiêu nào đã nêu thì trong phần tổ chức hoạt động phải có nội dung giúp trẻ đạt mục tiêu đó.

2. CHUẨN BỊ:
- Chỉ đưa đồ dùng thực sự sử dụng trong bài.
- Đồ dùng phải phù hợp đúng tên bài "${lessonName}", độ tuổi ${ageGroupLabel || 'Mẫu giáo'} và chủ đề "${mainTheme}".
- Không đưa đồ dùng thừa, không liên quan.

3. TỔ CHỨC HOẠT ĐỘNG:
- Các bước phải liên kết chặt chẽ, bước sau kế thừa bước trước.
- Không viết rời rạc, không chuyển nội dung đột ngột.
- Câu hỏi phải ngắn, dễ hiểu, đúng độ tuổi.
- Hoạt động phải cho trẻ được quan sát, trải nghiệm, thao tác, trả lời và thực hành.

4. HOẠT ĐỘNG CỦA CÔ VÀ TRẺ PHẢI TƯƠNG ỨNG 1 - 1:
- Cô hỏi → trẻ trả lời.
- Cô cho quan sát → trẻ quan sát.
- Cô hướng dẫn → trẻ thực hiện.
- Cô tổ chức trò chơi → trẻ tham gia.
- Không để cột hoạt động của trẻ có nội dung không liên quan đến hoạt động của cô.

5. BÁM ĐÚNG PHƯƠNG PHÁP TỪNG LOẠI BÀI:
${domainInstructions}

6. PHÙ HỢP ĐỘ TUỔI:
- Tự điều chỉnh mức độ khó theo đúng độ tuổi ${ageGroupLabel || 'Mẫu giáo'}.
- Trẻ 3 tuổi (Mẫu giáo bé): câu ngắn, dễ hiểu, trực quan, thao tác đơn giản, thời lượng vừa sức.
- Không dùng yêu cầu vượt quá khả năng của trẻ.

7. TỰ KIỂM TRA TRƯỚC KHI XUẤT:
Trước khi trả kết quả, BẮT BUỘC tự kiểm tra ngầm:
- Nội dung đã bám đúng tên bài "${lessonName}" chưa?
- Mục tiêu có xuất hiện trong hoạt động chưa?
- Chuẩn bị có được sử dụng không?
- Câu hỏi có phù hợp độ tuổi không?
- Trò chơi có phục vụ tên bài không?
- Hoạt động cô và trẻ có tương ứng không?
- Có lỗi số lượng, tên đồ vật, thuật ngữ hoặc nội dung mâu thuẫn không?
Nếu có lỗi thì tự sửa trước khi xuất.

QUY TẮC CUỐI:
KHÔNG thay đổi khung giáo án.
KHÔNG đổi tên đề mục.
KHÔNG thêm đề mục mới.
CHỈ nâng chất lượng NỘI DUNG bên trong khung.
Ưu tiên theo thứ tự:
1. Đúng tên bài.
2. Đúng độ tuổi.
3. Đúng phương pháp.
4. Các phần liên kết logic.
5. Nội dung cô – trẻ tương ứng.
6. Không lan man, không lặp ý.

${isGhep ? `
* QUY TẮC RIÊNG CHO LỚP GHÉP (${ghepType || 'Lớp ghép đa độ tuổi'}):
Trong Mục tiêu và trong TẤT CẢ CÁC BƯỚC của Tiến trình hoạt động, BẮT BUỘC phải phân hóa rõ ràng mức độ nhiệm vụ và yêu cầu cần đạt theo từng lứa tuổi (Trẻ 3 tuổi, Trẻ 4 tuổi, Trẻ 5 tuổi).
` : `
* CẤU TRÚC BẮT BUỘC KHI SOẠN CHO MỘT ĐỘ TUỔI RIÊNG BIỆT (CHẾ ĐỘ LỚP ĐƠN):
Khi người dùng chọn MỘT ĐỘ TUỔI RIÊNG, BẮT BUỘC XUẤT ĐÚNG CẤU TRÚC:

I. MỤC TIÊU
1. Kiến thức
2. Kỹ năng
3. Phẩm chất (4 phẩm chất)
4. Năng lực (5 năng lực)
- Tăng cường tiếng Việt

II. CHUẨN BỊ
1. Chuẩn bị của cô
2. Chuẩn bị của trẻ
3. Chuẩn bị của phụ huynh (chỉ ghi nội dung thực sự cần; nếu không cần ghi “Không yêu cầu”)

III. TỔ CHỨC HOẠT ĐỘNG
1. Bước 1: Gây hứng thú
- Trò chơi / Nhân vật AI / Hộp quà / Hát / Tình huống... bám sát tên bài "${lessonName}"
2. Bước 2: Khám phá - Trải nghiệm (hoặc nội dung trọng tâm bài học)
3. Bước 3: Chia sẻ - Thảo luận
4. Bước 4: Vận dụng - Mở rộng
5. Bước 5: Đánh giá - Điều chỉnh
`}
${domain === 'music' ? `
========================================================================================================
KHÓA BẢO VỆ CHUYÊN MÔN ÂM NHẠC TUYỆT ĐỐI (100% HOẠT ĐỘNG ÂM NHẠC - ZERO NỘI DUNG TẠO HÌNH):
1. ĐÂY LÀ TIẾT HỌC HOẠT ĐỘNG ÂM NHẠC (DẠNG TIẾT: ${specificLessonType.toUpperCase()}).
2. NGHIÊM CẤM 100%: TUYỆT ĐỐI KHÔNG SOẠN SANG TIẾT TẠO HÌNH!
   - CẤM đưa vào giáo án bất kỳ hoạt động nào của môn Tạo hình: KHÔNG vẽ tranh, KHÔNG tô màu, KHÔNG nặn, KHÔNG xé dán, KHÔNG cắt dán, KHÔNG tạo sản phẩm thủ công, KHÔNG trưng bày sản phẩm mỹ thuật!
   - CẤM đưa vào bài tập thể chất (BTPTC, bò, trườn, chạy, ném...).
3. TOÀN BỘ TIẾN TRÌNH 5 BƯỚC BẮT BUỘC ĐÚNG 100% PHƯƠNG PHÁP ÂM NHẠC:
   - Bài dạy trọng tâm: "${lessonName}".
   - Bước 1: Khởi động nghe giai điệu đoán bài hát, cả lớp hát vang bài hát vui tươi ôn bài tạo tâm thế.
   - Bước 2 (Trọng tâm):
     * Nếu là Dạy múa: Cô múa mẫu 2 lần (lần 1 trọn vẹn, lần 2 phân tích kỹ thuật từng động tác cuộn tay hoa, nhún chân, nghiêng đầu, xoay tròn theo từng câu hát). Dạy trẻ múa cả lớp 2-3 lần, từng tổ thi đua, nhóm bạn trai/bạn gái đeo nơ hoa biểu diễn, cá nhân trẻ tự tin lên sân khấu. Cô chú ý sửa sai động tác múa.
     * Nếu là Dạy vỗ tay / gõ đệm: Cô làm mẫu 2 lần, phân tích rõ quy tắc vỗ vào phách mạnh, mở ra ở phách nhẹ (hoặc vỗ theo nhịp/tiết tấu). Dạy trẻ vỗ tay kết hợp nhạc cụ dân gian (phách tre, xắc xô, trống lắc, mõ tre), tổ, nhóm, cá nhân thi đua hòa tấu.
     * Nếu là Dạy hát: Cô hát mẫu 2 lần (phân tích sắc thái, lời ca), dạy trẻ hát cả lớp, tổ, nhóm, cá nhân, kết hợp gõ đệm nhạc cụ.
   - Bước 3: Hoạt động kết hợp: Nghe hát (cô hát truyền cảm ca khúc êm dịu theo chủ đề, trẻ múa phụ họa đung đưa).
   - Bước 4: Trò chơi âm nhạc sôi nổi (Tai ai tinh, Chiếc ghế âm nhạc, Vũ điệu tượng đá, Vòng tròn tiết tấu).
   - Bước 5: Đánh giá tuyên dương các nghệ sĩ nhí, giáo dục nhẹ nhàng và kết thúc.
========================================================================================================
` : ''}
========================================================================================================
QUY TẮC VĂN BẢN VÀ ĐỊNH DẠNG:
========================================================
1. KHÔNG sử dụng ký tự Markdown như dấu sao '**' để bôi đậm trong nội dung các dòng.
2. Mỗi ý, mỗi hành động hoặc lời thoại của cô và trẻ phải xuống dòng riêng biệt, bắt đầu bằng dấu gạch đầu dòng '-' hoặc dấu cộng '+'.
3. Lời thoại trực tiếp của giáo viên đặt trong dấu cộng và ngoặc kép: + "..." (TUYỆT ĐỐI KHÔNG thêm các từ nhãn như "Lời cô:", "- Lời cô:", "+ Lời cô:").
4. Lời đáp của trẻ đặt trong dấu cộng và ngoặc kép: + "..." (TUYỆT ĐỐI KHÔNG thêm từ nhãn như "Lời trẻ:", "- Lời trẻ:").
5. TUYỆT ĐỐI KHÔNG chèn thêm những từ nhãn nhân tạo như "Lời cô:", "Lời cô giáo:", "Lời dẫn vào bài của cô:".
6. MỤC 3. PHẨM CHẤT (4 PHẨM CHẤT CỐT LÕI): Yêu thương, Tự tin, Trách nhiệm, Trung thực.
7. MỤC 4. NĂNG LỰC (5 NĂNG LỰC NỀN TẢNG theo QĐ 388/QĐ-BGDĐT): BẮT BUỘC PHẢI CÓ ĐỦ 5 NĂNG LỰC NỀN TẢNG, MỖI NĂNG LỰC LÀ 1 GẠCH ĐẦU DÒNG RIÊNG BIỆT:
   - Năng lực giao tiếp: ...
   - Năng lực hợp tác: ...
   - Năng lực tự lực: ...
   - Năng lực giải quyết vấn đề và sáng tạo: ...
   - Năng lực thích ứng: ...
8. MỤC - TĂNG CƯỜNG TIẾNG VIỆT (CHO LỚP ĐƠN): Rèn phát âm rõ ràng, đúng ngữ điệu các từ ngữ, câu ngắn liên quan trực tiếp đến tên bài học "${lessonName}".

========================================================
CẤU TRÚC JSON ĐẦU RA BẮT BUỘC (TRẢ VỀ JSON THUẦN TÚY, KHÔNG BỌC TRONG MARKDOWN):
========================================================
{
  "integration": "Âm nhạc (...); Phát triển ngôn ngữ (...); Giáo dục kỹ năng sống (...)",
  "objectives": {
    "title": "${isGhep ? 'I. Mục tiêu' : 'I. MỤC TIÊU'}",
    "knowledge": [
      "- Trẻ biết tên bài học: ${lessonName}...",
      "- Trẻ hiểu kiến thức cốt lõi..."
    ],
    "skills": [
      "- Rèn kỹ năng đặc thù của môn học...",
      "- Rèn sự tự tin, khéo léo..."
    ],
    "qualities": [
      "- Yêu thương: ...",
      "- Tự tin: ...",
      "- Trách nhiệm: ...",
      "- Trung thực: ..."
    ],
    "competencies": [
      "- Năng lực giao tiếp: ...",
      "- Năng lực hợp tác: ...",
      "- Năng lực tự lực: ...",
      "- Năng lực giải quyết vấn đề và sáng tạo: ...",
      "- Năng lực thích ứng: ..."
    ]${!isGhep ? `,
    "vietnameseEnhancement": [
      "- Tăng cường tiếng Việt: Hướng dẫn trẻ phát âm chuẩn xác, rõ ràng các từ ngữ liên quan đến bài học ${lessonName}, diễn đạt tự tin, nói đủ câu..."
    ]` : ''},
    "yccdCodes": ["TC1.1", "NN2.2"]
  },
  "preparation": {
    "teacherItems": [
      "- Đồ dùng trực quan của cô...",
      "- Học liệu, tranh ảnh, nhạc bài hát..."
    ],
    "childrenItems": [
      "- Đồ dùng thực hành của trẻ..."
    ],
    "parentCoordination": [
      "- Chuẩn bị của phụ huynh: Phối hợp chuẩn bị học liệu mở hoặc ghi \\\"Không yêu cầu\\\" nếu không cần..."
    ]
  },
  "procedure": {
    "title": "${isGhep ? 'III. TIẾN HÀNH' : 'III. TỔ CHỨC HOẠT ĐỘNG'}",
    "steps": [
      {
        "stepNumber": 1,
        "stepTitle": "${isGhep ? '1. Khởi động và gây hứng thú' : 'Bước 1: Gây hứng thú'}",
        "teacherActivity": [
          "- Lời dẫn dắt / trò chuyện cùng trẻ: + \\\"...\\\"",
          "- ..."
        ],
        "childrenActivity": [
          "- Trẻ lắng nghe và hưởng ứng: + \\\"...\\\"",
          "- ..."
        ]
      },
      {
        "stepNumber": 2,
        "stepTitle": "${isGhep ? '2. Khám phá - Trải nghiệm' : 'Bước 2: Khám phá - Trải nghiệm'}",
        "teacherActivity": [
          "- ..."
        ],
        "childrenActivity": [
          "- ..."
        ]
      },
      {
        "stepNumber": 3,
        "stepTitle": "${isGhep ? '3. Chia sẻ - Thảo luận' : 'Bước 3: Chia sẻ - Thảo luận'}",
        "teacherActivity": [
          "- ..."
        ],
        "childrenActivity": [
          "- ..."
        ]
      },
      {
        "stepNumber": 4,
        "stepTitle": "${isGhep ? '4. Vận dụng - Mở rộng' : 'Bước 4: Vận dụng - Mở rộng'}",
        "teacherActivity": [
          "- ..."
        ],
        "childrenActivity": [
          "- ..."
        ]
      },
      {
        "stepNumber": 5,
        "stepTitle": "${isGhep ? '5. Đánh giá - Điều chỉnh' : 'Bước 5: Đánh giá - Điều chỉnh'}",
        "teacherActivity": [
          "- ..."
        ],
        "childrenActivity": [
          "- ..."
        ]
      }
    ]
  },
  "evaluationNotes": [
    "- Trẻ đạt tốt: ...",
    "- Trẻ cần hỗ trợ: ...",
    "- Điều chỉnh: ..."
  ]
}`;
}
