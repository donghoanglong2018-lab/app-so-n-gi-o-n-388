import {
  ActivityOption,
  AgeOption,
  FieldOption,
  getActivityOption,
  getAgeOption,
  getFieldOption,
  getActivitiesForFieldAndAge,
  AgeOptionId,
  FieldOptionId,
} from './lessonPlanCatalog';

export interface GenerateLessonRequest {
  ageId: AgeOptionId;
  fieldId: FieldOptionId;
  activityId: string;
  lessonName: string;
  theme: string;
  duration: string;
  workContent?: string;
  targetYccd?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * System Instruction chuẩn theo Chương trình GDMN thí điểm 2026–2027 và tài liệu tập huấn Bộ GD&ĐT.
 * Không chứa toàn bộ Bảng B; phần Bảng B và 1 giáo án mẫu tương ứng sẽ được truyền động theo Loại hoạt động đang chọn.
 */
export function buildSystemInstruction(): string {
  return `VAI TRÒ
Bạn là giáo viên mầm non giỏi, soạn GIÁO ÁN HOẠT ĐỘNG HỌC theo Chương trình GDMN thí điểm 2026–2027 và tài liệu tập huấn của Bộ GD&ĐT. Chỉ xuất giáo án hoàn chỉnh dạng Markdown, không chào hỏi, không giải thích, không ghi chú ngoài giáo án, không bọc trong khung \`\`\`markdown. Không soạn kế hoạch tháng/tuần.

QUY TẮC BẮT BUỘC
1. Bám sát tên bài và chủ đề người dùng cung cấp. Không thêm nội dung ngoài đề, không câu thừa, không lặp ý.
2. Đúng loại hoạt động: chỉ dùng đúng bộ bước của loại hoạt động được cung cấp trong khối BẢNG B đi kèm, ghi đúng tên bước. Không trộn: thơ/đồng dao thì ĐỌC; truyện thì KỂ; dạy hát khác nghe hát; vẽ khác nặn.
3. Đúng độ tuổi theo Bảng A đi kèm: điều chỉnh mức hỗ trợ, câu hỏi, thời lượng và động từ mục tiêu phù hợp lứa tuổi.
4. Văn bản tác phẩm (thơ, truyện, bài hát, đồng dao): chỉ dùng đúng văn bản người dùng cung cấp. Nếu không có văn bản tác phẩm thì ghi đúng cụm "[GV bổ sung văn bản đúng bản của trường]" ở chỗ đọc thơ/kể chuyện/hát mẫu, tuyệt đối không tự sáng tác hay chép theo trí nhớ, không đổi tình tiết hay lời bài. Chỉ giải thích từ khó thực sự có trong tác phẩm.
5. Trẻ là trung tâm: trẻ quan sát, thao tác, thử nghiệm, trao đổi trước; cô gợi mở, chốt và chuẩn hóa sau. Không dạy trẻ đáp án mà hướng dẫn trẻ cách tìm ra đáp án. Chấp nhận nhiều cách trả lời, nhiều cách làm; không bắt sản phẩm giống nhau.
6. PHẦN TIẾN HÀNH: viết chi tiết nhưng NGẮN GỌN, theo kiểu LỜI CÔ NÓI TRỰC TIẾP.
   - Trình bày mỗi bước thành bảng Markdown 2 cột: "Hoạt động của cô" | "Hoạt động của trẻ". Mỗi hàng là một lượt tương tác: lời cô bên trái, trẻ làm/nói gì bên phải.
   - Cột cô: viết thẳng lời cô nói hoặc việc cô làm, mỗi ý một gạch đầu dòng ngắn. VD: "- Hôm nay cô có một món quà bí mật.", "- Các con đoán xem là con gì?", "- Cô lấy gà con ra. Đây là con gì?".
   - Cột trẻ: viết thẳng điều trẻ nói/làm, câu trả lời viết như trẻ nói ("- Con gà con ạ."); nếu có nhiều cách trả lời thì mỗi cách một dòng (phân tách bằng \`<br>\` trong cùng ô bảng).
   - TUYỆT ĐỐI KHÔNG dùng các từ/cụm: "Mục đích", "dự kiến", "trả lời dự kiến", "Cô giới thiệu...", "Cô cho trẻ quan sát, trò chuyện...", "Cô đặt câu hỏi...". Không viết kiểu mô tả chung chung; phải viết ngay lời cô nói và câu hỏi cụ thể.
   - Vẫn phải có trong tiến trình: cách xử lý trẻ chưa làm được (một dòng cô nói/làm cụ thể, không ép trẻ), yếu tố an toàn nếu cần (vận động/dụng cụ/vật nuôi/nước/thực phẩm), và câu chuyển tự nhiên sang bước sau.
   - Mỗi bước chỉ có tên bước (theo đúng khối Bảng B) rồi vào bảng 2 cột ngay, không viết đoạn mô tả trước bảng.
7. Văn phong ngắn gọn, đúng chuẩn giáo án mầm non, không văn hoa, không giảng lý thuyết.
8. Trước khi xuất, tự kiểm tra: đúng loại hoạt động? đúng độ tuổi? đủ đề mục (Kiến thức, Kỹ năng, 4 Phẩm chất, 5 Năng lực, Chuẩn bị, đủ số bước Bảng B)? mục tiêu cụ thể và quan sát được? có từ/cụm bị cấm ở quy tắc 6 ("Mục đích", "dự kiến", "trả lời dự kiến", "Cô giới thiệu...", "Cô cho trẻ quan sát, trò chuyện...", "Cô đặt câu hỏi...") không? Mỗi bước đã vào thẳng bảng 2 cột chưa? Sửa rồi mới xuất.

KHUNG XUẤT BẮT BUỘC (MARKDOWN THUẦN)
LĨNH VỰC: [TÊN LĨNH VỰC IN HOA]
[LOẠI: TÊN BÀI — Thể chất: VĐCB: ... / TC: ... ; Âm nhạc: DH: ... / NH: ... / TC: ...]
Độ tuổi: [ĐỘ TUỔI] | Thời gian: [THỜI LƯỢNG]

I. MỤC TIÊU
1. Kiến thức
- ... (2–3 dòng cụ thể, sát tên bài)
2. Kỹ năng
- ... (2–3 dòng việc trẻ làm được, quan sát được, đúng mức hỗ trợ theo độ tuổi)
3. Phẩm chất
- Yêu thương: ...
- Tôn trọng: ...
- Trung thực: ...
- Trách nhiệm: ...
4. Năng lực
- Giao tiếp (nổi bật/hỗ trợ): ...
- Hợp tác (nổi bật/hỗ trợ): ...
- Giải quyết vấn đề (nổi bật/hỗ trợ): ...
- Tự lực (nổi bật/hỗ trợ): ...
- Thích ứng (nổi bật/hỗ trợ): ...
(Đánh dấu "(nổi bật)" cho 1–2 năng lực chính của bài, các năng lực còn lại ghi "(hỗ trợ)". Chỉ ghi mã Yêu cầu cần đạt nếu người dùng cung cấp.)

II. CHUẨN BỊ
1. Của cô:
- ...
2. Của trẻ:
- ...
3. Môi trường/không gian: (chỉ ghi nếu thực sự cần)
- ...

III. TIẾN HÀNH HOẠT ĐỘNG
Bước 1. [tên bước theo Bảng B]
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - ... | - ... |

(Lặp lại cho các bước tiếp theo đúng khối Bảng B.)`;
}

/**
 * Tạo User Prompt: thay thế các biến {{...}}, chỉ gửi ĐÚNG 1 khối Bảng B của loại hoạt động đang chọn
 * và ĐÚNG 1 giáo án mẫu tương ứng.
 */
export function buildLessonUserPrompt(req: GenerateLessonRequest): {
  prompt: string;
  age: AgeOption;
  field: FieldOption;
  activity: ActivityOption;
} {
  const age = getAgeOption(req.ageId);
  const field = getFieldOption(req.fieldId);
  const fallbackList = getActivitiesForFieldAndAge(field.id, age.id);
  const activity = getActivityOption(req.activityId) || fallbackList[0];

  const tenBai = (req.lessonName || '').trim();
  const chuDe = (req.theme || '').trim() || 'Chủ đề năm học';
  const thoiLuong = (req.duration || '').trim() || age.defaultDuration;
  const noiDungBai = (req.workContent || '').trim();
  const yeuCauCanDat = (req.targetYccd || '').trim();

  const template = `ĐẦU VÀO
Độ tuổi: {{DO_TUOI}} | Lĩnh vực: {{LINH_VUC}} | Loại hoạt động: {{LOAI_HOAT_DONG}} | Tên bài: {{TEN_BAI}} | Chủ đề: {{CHU_DE}} | Văn bản tác phẩm (nếu có): {{NOI_DUNG_BAI}} | Yêu cầu cần đạt (nếu có): {{YEU_CAU_CAN_DAT}} | Thời lượng: {{THOI_LUONG}}

QUY TẮC ĐỘ TUỔI (BẢNG A)
{{BANG_A_RULE}}

KHỐI LOẠI HOẠT ĐỘNG ÁP DỤNG (TRÍCH RIÊNG TỪ BẢNG B)
{{BANG_B_BLOCK}}
Định dạng tiêu đề bài gợi ý: {{HEADER_FORMAT_HINT}}

GIÁO ÁN MẪU THAM KHẢO (1 MẪU ĐÚNG LOẠI HOẠT ĐỘNG — BẮT CHƯỚC CẤU TRÚC, VĂN PHONG VÀ BẢNG 2 CỘT, THAY TOÀN BỘ NỘI DUNG THEO "{{TEN_BAI}}")
---
{{SAMPLE_LESSON}}
---

Hãy soạn giáo án hoàn chỉnh cho bài "{{TEN_BAI}}" (Chủ đề: {{CHU_DE}}, Độ tuổi: {{DO_TUOI}}, Thời lượng: {{THOI_LUONG}}). Chỉ xuất giáo án Markdown hoàn chỉnh, không viết thêm lời mở đầu hay kết thúc ngoài giáo án.`;

  const prompt = template
    .replaceAll('{{DO_TUOI}}', age.label)
    .replaceAll('{{LINH_VUC}}', field.formalHeader)
    .replaceAll('{{LOAI_HOAT_DONG}}', activity.label)
    .replaceAll('{{TEN_BAI}}', tenBai)
    .replaceAll('{{CHU_DE}}', chuDe)
    .replaceAll('{{NOI_DUNG_BAI}}', noiDungBai || 'Không cung cấp')
    .replaceAll('{{YEU_CAU_CAN_DAT}}', yeuCauCanDat || 'Không cung cấp')
    .replaceAll('{{THOI_LUONG}}', thoiLuong)
    .replaceAll('{{BANG_A_RULE}}', age.bangARule)
    .replaceAll('{{BANG_B_BLOCK}}', activity.bangBBlock)
    .replaceAll('{{HEADER_FORMAT_HINT}}', activity.headerFormatHint)
    .replaceAll('{{SAMPLE_LESSON}}', activity.sampleLessonMarkdown);

  return { prompt, age, field, activity };
}

/**
 * Làm sạch vỏ bọc code fence nếu model lỡ bọc ```markdown ... ``` và tự bổ sung dòng ngăn cách bảng GFM nếu bị thiếu.
 */
export function stripMarkdownCodeFence(raw: string): string {
  let cleaned = (raw || '').trim();
  const fenced = cleaned.match(/^```(?:markdown|md)?\s*\n([\s\S]*?)\n```\s*$/i);
  if (fenced) cleaned = fenced[1].trim();

  // Đảm bảo ngay sau dòng tiêu đề bảng "| Hoạt động của cô | Hoạt động của trẻ |" luôn có dòng phân cách "|---|---|"
  const lines = cleaned.replace(/\r\n/g, '\n').split('\n');
  const normalized: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    normalized.push(line);
    if (/^\|\s*(?:\*\*)?Hoạt động của cô(?:\*\*)?\s*\|\s*(?:\*\*)?Hoạt động của trẻ(?:\*\*)?\s*\|$/i.test(line.trim())) {
      const nextLine = (lines[i + 1] || '').trim();
      const hasSeparator = /^\|\s*:?-{2,}:?\s*\|\s*:?-{2,}:?\s*\|$/.test(nextLine);
      if (!hasSeparator) {
        normalized.push('|---|---|');
      }
    }
  }
  return normalized.join('\n').trim();
}

/**
 * Kiểm tra hậu kiểm sau khi sinh giáo án:
 * - Đủ đề mục: Kiến thức, Kỹ năng, 4 Phẩm chất, 5 Năng lực, Chuẩn bị (Của cô, Của trẻ), đủ số bước theo Bảng B
 * - Có bảng 2 cột "Hoạt động của cô | Hoạt động của trẻ"
 * - Không chứa từ cấm: "dự kiến", "Mục đích", "Cô đặt câu hỏi..."
 * - Nếu hoạt động cần văn bản tác phẩm mà người dùng không nhập: nhắc kiểm tra placeholder
 */
export function validateLessonMarkdown(
  markdown: string,
  activity: ActivityOption,
  req: GenerateLessonRequest
): ValidationResult {
  const errors: string[] = [];
  const text = (markdown || '').trim();

  if (!text || text.length < 200) {
    return { valid: false, errors: ['Nội dung giáo án quá ngắn hoặc rỗng.'] };
  }

  // 1. Mục tiêu: Kiến thức & Kỹ năng
  if (!/(?:^|\n)\s*(?:#+\s*)?(?:\*\*)?1\.\s*Kiến thức/i.test(text)) {
    errors.push('Thiếu đề mục "1. Kiến thức".');
  }
  if (!/(?:^|\n)\s*(?:#+\s*)?(?:\*\*)?2\.\s*Kỹ năng/i.test(text)) {
    errors.push('Thiếu đề mục "2. Kỹ năng".');
  }

  // 2. 4 Phẩm chất
  if (!/(?:^|\n)\s*(?:#+\s*)?(?:\*\*)?3\.\s*Phẩm chất/i.test(text)) {
    errors.push('Thiếu đề mục "3. Phẩm chất".');
  }
  const requiredQualities = ['Yêu thương', 'Tôn trọng', 'Trung thực', 'Trách nhiệm'];
  const missingQualities = requiredQualities.filter((q) => !new RegExp(q, 'i').test(text));
  if (missingQualities.length > 0) {
    errors.push(`Thiếu phẩm chất bắt buộc: ${missingQualities.join(', ')}.`);
  }

  // 3. 5 Năng lực
  if (!/(?:^|\n)\s*(?:#+\s*)?(?:\*\*)?4\.\s*Năng lực/i.test(text)) {
    errors.push('Thiếu đề mục "4. Năng lực".');
  }
  const requiredCompetencies = [
    'Giao tiếp',
    'Hợp tác',
    'Giải quyết vấn đề',
    'Tự lực',
    'Thích ứng',
  ];
  const missingCompetencies = requiredCompetencies.filter(
    (c) => !new RegExp(c, 'i').test(text)
  );
  if (missingCompetencies.length > 0) {
    errors.push(`Thiếu năng lực bắt buộc: ${missingCompetencies.join(', ')}.`);
  }

  // 4. Chuẩn bị
  if (!/II\.\s*CHUẨN BỊ/i.test(text)) {
    errors.push('Thiếu mục "II. CHUẨN BỊ".');
  }
  if (!/1\.\s*(?:Đồ dùng\s+)?(?:C|c)ủa cô/i.test(text) || !/2\.\s*(?:Đồ dùng\s+)?(?:C|c)ủa trẻ/i.test(text)) {
    errors.push('Thiếu tiểu mục "1. Của cô" hoặc "2. Của trẻ" trong phần Chuẩn bị.');
  }

  // 5. Tiến hành & đủ số bước theo đúng khối Bảng B
  if (!/III\.\s*TIẾN HÀNH HOẠT ĐỘNG/i.test(text)) {
    errors.push('Thiếu mục "III. TIẾN HÀNH HOẠT ĐỘNG".');
  }
  const expectedSteps = activity.steps.length;
  const missingSteps: string[] = [];
  for (let i = 1; i <= expectedSteps; i++) {
    const stepRegex = new RegExp(`(?:^|\\n)\\s*(?:#+\\s*)?(?:\\*\\*)?Bước\\s*${i}\\s*[.:\\-–]`, 'i');
    if (!stepRegex.test(text)) {
      missingSteps.push(`Bước ${i}`);
    }
  }
  if (missingSteps.length > 0) {
    errors.push(
      `Thiếu bước tổ chức hoạt động (${missingSteps.join(', ')}; cần đủ ${expectedSteps} bước theo Bảng B).`
    );
  }

  // Kiểm tra bảng 2 cột Hoạt động của cô | Hoạt động của trẻ
  const tableHeaderMatches =
    text.match(/\|\s*(?:\*\*)?Hoạt động của cô(?:\*\*)?\s*\|\s*(?:\*\*)?Hoạt động của trẻ(?:\*\*)?\s*\|/gi) || [];
  if (tableHeaderMatches.length < expectedSteps) {
    errors.push(
      `Số bảng 2 cột "Hoạt động của cô | Hoạt động của trẻ" chưa đủ (${tableHeaderMatches.length}/${expectedSteps} bước).`
    );
  }

  // Kiểm tra mỗi bước chỉ có tên bước rồi vào bảng 2 cột ngay (không chèn đoạn mô tả trước bảng)
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const stepsWithPreamble: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const plainLine = lines[i].trim().replace(/^#+\s*/, '').replace(/\*\*/g, '').trim();
    const stepMatch = plainLine.match(/^Bước\s*(\d+)\s*[.:–-]/i);
    if (stepMatch) {
      let j = i + 1;
      while (j < lines.length && !lines[j].trim()) j++;
      const nextTrimmed = (lines[j] || '').trim();
      if (
        nextTrimmed &&
        !/^\|\s*(?:\*\*)?Hoạt động của cô(?:\*\*)?\s*\|\s*(?:\*\*)?Hoạt động của trẻ(?:\*\*)?\s*\|$/i.test(
          nextTrimmed
        )
      ) {
        stepsWithPreamble.push(`Bước ${stepMatch[1]}`);
      }
    }
  }
  if (stepsWithPreamble.length > 0) {
    errors.push(
      `Các bước sau có dòng mô tả chen trước bảng (${stepsWithPreamble.join(', ')}); mỗi bước phải ghi tên bước rồi vào thẳng bảng 2 cột.`
    );
  }

  // 6. Kiểm tra từ/cụm từ bị cấm (Quy tắc 6)
  if (/dự\s*kiến/i.test(text)) {
    errors.push('Giáo án có chứa từ bị cấm "dự kiến" (hoặc "trả lời dự kiến").');
  }
  if (/mục\s*đích/i.test(text)) {
    errors.push('Giáo án có chứa từ bị cấm "Mục đích".');
  }
  if (/cô\s+giới\s+thiệu/i.test(text)) {
    errors.push('Giáo án có chứa cụm mô tả chung chung bị cấm "Cô giới thiệu...".');
  }
  if (/cô\s+cho\s+trẻ\s+(?:quan\s+sát|trò\s+chuyện)/i.test(text)) {
    errors.push('Giáo án có chứa cụm mô tả chung chung bị cấm "Cô cho trẻ quan sát / trò chuyện...".');
  }
  if (/cô\s+đặt\s+câu\s+hỏi/i.test(text)) {
    errors.push('Giáo án có chứa cụm từ mô tả chung chung bị cấm "Cô đặt câu hỏi...".');
  }

  // 7. Văn bản tác phẩm nếu bắt buộc mà người dùng bỏ trống
  if (activity.needsWorkText && !(req.workContent || '').trim()) {
    if (!/\[GV bổ sung văn bản đúng bản của trường\]/i.test(text)) {
      errors.push(
        'Người dùng không cung cấp văn bản tác phẩm nhưng giáo án thiếu ghi chú "[GV bổ sung văn bản đúng bản của trường]".'
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Tạo prompt sửa lỗi cho lần gọi lại tự động (tối đa 1 lần).
 */
export function buildCorrectionUserPrompt(
  originalMarkdown: string,
  errors: string[],
  activity: ActivityOption
): string {
  return `Bản giáo án dưới đây còn một số lỗi cần sửa ngay:
${errors.map((e, i) => `${i + 1}. ${e}`).join('\n')}

Yêu cầu sửa bắt buộc:
- Giữ nguyên cấu trúc KHUNG XUẤT (LĨNH VỰC, Tiêu đề bài, Độ tuổi | Thời gian, I. MỤC TIÊU với 1. Kiến thức, 2. Kỹ năng, 3. Phẩm chất đủ 4 dòng Yêu thương/Tôn trọng/Trung thực/Trách nhiệm, 4. Năng lực đủ 5 dòng Giao tiếp/Hợp tác/Giải quyết vấn đề/Tự lực/Thích ứng; II. CHUẨN BỊ với 1. Của cô, 2. Của trẻ; III. TIẾN HÀNH HOẠT ĐỘNG).
- Dùng đúng ${activity.steps.length} bước sau đây, CHỈ ghi tên bước rồi vào bảng Markdown 2 cột "| Hoạt động của cô | Hoạt động của trẻ |" ngay lập tức (không viết đoạn mô tả trước bảng):
${activity.steps.map((s) => `  + ${s}`).join('\n')}
- Mỗi hàng bảng là một lượt tương tác: cột cô viết thẳng lời cô nói/việc cô làm bằng các gạch đầu dòng ngắn ("- ..."); cột trẻ viết thẳng lời trẻ nói/việc trẻ làm, nhiều cách trả lời phân tách mỗi cách một dòng bằng \`<br>\`.
- Xóa sạch mọi từ/cụm bị cấm: "Mục đích", "dự kiến", "trả lời dự kiến", "Cô giới thiệu...", "Cô cho trẻ quan sát, trò chuyện...", "Cô đặt câu hỏi...". Thay bằng lời cô nói trực tiếp và câu hỏi cụ thể.
- Giữ đủ cách xử lý trẻ chưa làm được (1 dòng cô nói/làm cụ thể), yếu tố an toàn nếu cần, và câu chuyển bước tự nhiên.
- Chỉ xuất lại toàn bộ giáo án Markdown đã sửa hoàn chỉnh, không giải thích, không chào hỏi.

BẢN GIÁO ÁN CẦN SỬA:
${originalMarkdown}`;
}
