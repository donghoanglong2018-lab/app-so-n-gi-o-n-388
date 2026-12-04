import { LessonPlan, AppSettings } from '../types';
import { deriveIntegratedContent, cleanProcedureQuotes, splitMergedItems, normalizeVietnameseText, isNhaTreAgeGroup, isPhysicalEducationLesson, isFineMotorPhysicalEducationLesson, formatFineMotorSubtitle, isGrossMotorMovementPELesson, parseGrossMotorLessonTitle, mapPhysicalEducationStepTitle, STANDARD_5_STEPS, sanitizeLessonPlanProcedure, validateLessonPlanProcedure } from './integrationHelper';
import { isPilot2026Lesson, resolvePilot2026ActivitySpec } from './pilot2026Prompt';
import { getLopGhepDomainTitle, filterLopGhepPlanByAges } from './lopGhepPedagogy';

/**
 * Tạo mã HTML chuẩn tương thích 100% với Microsoft Word.
 * Khi dán (Ctrl+V) vào Word:
 * - Giữ nguyên bảng 2 cột với đường viền đen rõ nét (border 1px).
 * - Sử dụng font Times New Roman chuẩn hành chính giáo dục Việt Nam (14pt/13.5pt).
 * - Giữ nguyên các định dạng đậm, nghiêng, canh lề đều 2 bên (justify).
 * - Chuẩn UTF-8 không bao giờ bị lỗi dấu tiếng Việt.
 */
export const generateLessonPlanWordHtml = (lessonInput: LessonPlan, settings?: AppSettings): string => {
  const lesson = sanitizeLessonPlanProcedure(
    lessonInput.ageGroup === 'lop-ghep'
      ? filterLopGhepPlanByAges(lessonInput, lessonInput.ghepType)
      : lessonInput
  );
  const validation = validateLessonPlanProcedure(lesson);
  if (!validation.valid) {
    const errorDetails = validation.errors.map(err => `- ${err}`).join('\n');
    throw new Error(`Không thể sao chép giáo án lỗi sang Word vì chưa đạt chuẩn 5 bước:\n${errorDetails}`);
  }
  const schoolName = settings?.schoolName || lesson.schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN';
  const locationName = settings?.locationName || lesson.locationName || 'XÃ DÀO SAN';
  const teacherName = lesson.teacherName || 'Giáo viên mầm non';

  if (isPilot2026Lesson(lesson)) {
    const spec = resolvePilot2026ActivitySpec(lesson);
    const fieldLabel = lesson.pilotFieldLabel || spec.fieldLabel;
    const headerLines =
      lesson.pilotHeaderLines && lesson.pilotHeaderLines.length > 0
        ? lesson.pilotHeaderLines
        : spec.headerLines;

    const formatPilotLine = (text: string): string => {
      const cleaned = normalizeVietnameseText(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      if (!cleaned) return '';
      return cleaned.startsWith('-') || cleaned.startsWith('+') ? cleaned : `- ${cleaned}`;
    };

    const renderCellLines = (text: string): string => {
      const rawLines = (text || '')
        .split('\n')
        .map((l) => normalizeVietnameseText(l).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').trim())
        .filter(Boolean);
      return rawLines
        .map(
          (line) =>
            `<p style="margin: 0 0 4pt 0; text-align: justify; font-family: 'Times New Roman', Times, serif; font-size: 13pt; line-height: 1.3;">${line}</p>`
        )
        .join('');
    };

    const stepsHtml = lesson.procedure.steps
      .map((step) => {
        const rows =
          step.interactions && step.interactions.length > 0
            ? step.interactions
            : Array.from({
                length: Math.max(step.teacherActivity.length, step.childrenActivity.length),
              }).map((_, rIdx) => ({
                teacher: step.teacherActivity[rIdx] || '',
                children: step.childrenActivity[rIdx] || '',
              }));

        const rowsHtml = rows
          .map(
            (row) => `
          <tr>
            <td style="border: 1px solid #000000; padding: 6pt; vertical-align: top; width: 50%; font-family: 'Times New Roman', Times, serif; font-size: 13pt; line-height: 1.3;">
              ${renderCellLines(row.teacher)}
            </td>
            <td style="border: 1px solid #000000; padding: 6pt; vertical-align: top; width: 50%; font-family: 'Times New Roman', Times, serif; font-size: 13pt; line-height: 1.3;">
              ${renderCellLines(row.children)}
            </td>
          </tr>`
          )
          .join('');

        return `
        <p style="font-weight: bold; font-size: 13.5pt; margin: 10pt 0 5pt 0; font-family: 'Times New Roman', Times, serif;">
          ${normalizeVietnameseText(cleanProcedureQuotes(step.stepTitle))}
        </p>
        <table border="1" cellpadding="6" cellspacing="0" style="border-collapse: collapse; width: 100%; border: 1px solid #000000; margin-bottom: 10pt; font-family: 'Times New Roman', Times, serif;">
          <thead>
            <tr style="background-color: #f1f5f9;">
              <th style="border: 1px solid #000000; padding: 6pt; width: 50%; text-align: center; font-weight: bold; font-family: 'Times New Roman', Times, serif; font-size: 13pt;">
                Hoạt động của cô
              </th>
              <th style="border: 1px solid #000000; padding: 6pt; width: 50%; text-align: center; font-weight: bold; font-family: 'Times New Roman', Times, serif; font-size: 13pt;">
                Hoạt động của trẻ
              </th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>`;
      })
      .join('');

    return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<title>${lesson.lessonName}</title>
</head>
<body style="font-family: 'Times New Roman', Times, serif; font-size: 14pt; line-height: 1.3; color: #000000;">
  <div style="text-align: center; margin-bottom: 14pt;">
    <p style="text-align: center; font-weight: bold; font-size: 15pt; text-transform: uppercase; margin: 0 0 4pt 0;">
      LĨNH VỰC: ${fieldLabel.toUpperCase()}
    </p>
    ${headerLines
      .map(
        (hLine) =>
          `<p style="text-align: center; font-weight: bold; font-size: 14pt; margin: 0 0 4pt 0;">${normalizeVietnameseText(hLine)}</p>`
      )
      .join('')}
    <p style="text-align: center; font-weight: bold; font-size: 13.5pt; margin: 4pt 0 0 0;">
      Độ tuổi: ${lesson.ageGroupLabel} | Thời gian: ${lesson.duration}
    </p>
  </div>

  <div style="margin-bottom: 12pt;">
    <p style="font-weight: bold; font-size: 14pt; text-transform: uppercase; margin: 0 0 6pt 0;">I. MỤC TIÊU</p>
    <div style="margin-left: 10pt; margin-bottom: 5pt;">
      <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">1. Kiến thức</p>
      ${(lesson.objectives.knowledge || []).map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatPilotLine(item)}</p>`).join('')}
    </div>
    <div style="margin-left: 10pt; margin-bottom: 5pt;">
      <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">2. Kỹ năng</p>
      ${(lesson.objectives.skills || []).map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatPilotLine(item)}</p>`).join('')}
    </div>
    <div style="margin-left: 10pt; margin-bottom: 5pt;">
      <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">3. Phẩm chất</p>
      ${(lesson.objectives.qualities || []).map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatPilotLine(item)}</p>`).join('')}
    </div>
    <div style="margin-left: 10pt; margin-bottom: 5pt;">
      <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">4. Năng lực</p>
      ${(lesson.objectives.competencies || []).map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatPilotLine(item)}</p>`).join('')}
    </div>
    ${
      lesson.objectives.yccdCodes && lesson.objectives.yccdCodes.length > 0
        ? `<p style="margin: 4pt 0 0 10pt; font-size: 12.5pt; font-style: italic;">Yêu cầu cần đạt: ${lesson.objectives.yccdCodes.join(', ')}</p>`
        : ''
    }
  </div>

  <div style="margin-bottom: 12pt;">
    <p style="font-weight: bold; font-size: 14pt; text-transform: uppercase; margin: 0 0 6pt 0;">II. CHUẨN BỊ</p>
    <div style="margin-left: 10pt; margin-bottom: 5pt;">
      <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">1. Của cô:</p>
      ${(lesson.preparation.teacherItems || []).map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatPilotLine(item)}</p>`).join('')}
    </div>
    <div style="margin-left: 10pt; margin-bottom: 5pt;">
      <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">2. Của trẻ:</p>
      ${(lesson.preparation.childrenItems || []).map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatPilotLine(item)}</p>`).join('')}
    </div>
    ${
      lesson.preparation.environment && lesson.preparation.environment.length > 0
        ? `<div style="margin-left: 10pt; margin-bottom: 5pt;">
            <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">3. Môi trường/không gian:</p>
            ${lesson.preparation.environment.map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatPilotLine(item)}</p>`).join('')}
          </div>`
        : ''
    }
  </div>

  <div style="margin-bottom: 12pt;">
    <p style="font-weight: bold; font-size: 14pt; text-transform: uppercase; margin: 0 0 6pt 0;">III. TIẾN HÀNH HOẠT ĐỘNG</p>
    ${stepsHtml}
  </div>
</body>
</html>`;
  }

  const formatItem = (text: string): string => {
    const cleaned = normalizeVietnameseText(text);
    if (!cleaned) return '';
    const isNumbered = /^(?:\d+\.|\d+\)|\b[a-d]\.|\b[a-d]\))\s+/.test(cleaned);
    return cleaned.startsWith('-') || cleaned.startsWith('+') || isNumbered ? cleaned : `- ${cleaned}`;
  };

  const expandToHtmlParagraphs = (items: string[], indentNumbered = true): string => {
    const lines: string[] = [];
    items.forEach((it) => {
      lines.push(...splitMergedItems(it));
    });
    return lines
      .map((line) => {
        const trimmed = line.trim();
        const boldHeadingMatch = trimmed.match(/^\*\*(.+?)\*\*$/);
        if (boldHeadingMatch) {
          return `<p style="margin: 4pt 0 3pt 0; text-align: justify; font-weight: bold; font-family: 'Times New Roman', Times, serif; font-size: 13pt; line-height: 1.3;">${boldHeadingMatch[1]}</p>`;
        }
        const cleanedLine = line.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
        const isNumbered = /^(?:\d+\.|\d+\)|\b[a-d]\.|\b[a-d]\))\s+/.test(cleanedLine);
        const hasBullet = cleanedLine.startsWith('-') || cleanedLine.startsWith('+') || cleanedLine.startsWith('•');
        const formatted = hasBullet || isNumbered ? cleanedLine : `- ${cleanedLine}`;
        const indentStyle = isNumbered && indentNumbered ? 'padding-left: 14pt;' : '';
        return `<p style="margin: 0 0 4pt 0; text-align: justify; font-family: 'Times New Roman', Times, serif; font-size: 13pt; line-height: 1.3; ${indentStyle}">${formatted}</p>`;
      })
      .join('');
  };

  // Mục tiêu kiến thức
  let knowledgeItems: string[] = [];
  if (lesson.objectives.knowledge && lesson.objectives.knowledge.length > 0) {
    knowledgeItems = lesson.objectives.knowledge;
  } else if (lesson.objectives.items && lesson.objectives.items.length > 0) {
    knowledgeItems = lesson.objectives.items.filter(
      (it) => it.toLowerCase().includes('kiến thức') || it.startsWith('- 1.')
    );
  }
  if (knowledgeItems.length === 0) {
    knowledgeItems = [
      `- Trẻ nhận biết, gọi tên và mô tả được ${lesson.lessonName}.`,
      `- Trẻ hiểu được bản chất vấn đề, quy trình và nguyên lý đơn giản thông qua các thao tác thực nghiệm trực quan.`
    ];
  }

  // Mục tiêu kỹ năng
  let skillItems: string[] = [];
  if (lesson.objectives.skills && lesson.objectives.skills.length > 0) {
    skillItems = lesson.objectives.skills;
  } else if (lesson.objectives.items && lesson.objectives.items.length > 1) {
    skillItems = lesson.objectives.items.filter(
      (it) => it.toLowerCase().includes('kỹ năng') || it.startsWith('- 2.')
    );
  }
  if (skillItems.length === 0) {
    skillItems = [
      `- Kỹ năng chuyên môn: Rèn luyện kỹ năng quan sát, so sánh, phân loại, đếm, phát âm, ca hát, tạo hình... theo bài học.`,
      `- Kỹ năng vận động: Thao tác vận động tinh (cầm, nắm, xếp, bóc, dán, sử dụng dụng cụ...) và vận động thô phù hợp lứa tuổi.`,
      `- Kỹ năng ngôn ngữ: Diễn đạt rõ ràng, nói đủ câu, biết đặt câu hỏi và tự tin trả lời câu hỏi gợi mở.`
    ];
  }

  // Phẩm chất (4 phẩm chất cốt lõi)
  const qualityItems =
    lesson.objectives.qualities && lesson.objectives.qualities.length > 0
      ? lesson.objectives.qualities
      : [
          'Yêu thương: Thể hiện sự quan tâm, sẻ chia, yêu thương bạn bè và cô giáo.',
          'Tự tin: Mạnh dạn tham gia vào các hoạt động, hứng thú trao đổi và bộc lộ suy nghĩ.',
          'Trách nhiệm: Giữ gìn đồ dùng, học liệu, có ý thức hoàn thành nhiệm vụ được giao.',
          'Trung thực: Thật thà trong lời nói, tôn trọng luật chơi và biết nhận lỗi khi chưa đúng.',
        ];

  // Năng lực (5 năng lực nền tảng)
  const competencyItems =
    lesson.objectives.competencies && lesson.objectives.competencies.length > 0
      ? lesson.objectives.competencies
      : [
          'Năng lực giao tiếp: Sử dụng ngôn ngữ mạch lạc, tự tin đối thoại, lắng nghe và chia sẻ cùng cô và bạn.',
          'Năng lực hợp tác: Biết làm việc nhóm, chia sẻ đồ dùng, phối hợp ăn ý và giúp đỡ lẫn nhau.',
          'Năng lực tự lực: Tự giác thực hiện nhiệm vụ, kiên trì hoàn thành hoạt động mà không ỷ lại.',
          'Năng lực giải quyết vấn đề và sáng tạo: Linh hoạt xử lý các tình huống và thể hiện ý tưởng sáng tạo mới mẻ.',
          'Năng lực thích ứng: Điều chỉnh cảm xúc, hòa nhập nhanh với môi trường và tuân thủ quy tắc chung.'
        ];

  const isNhaTre = isNhaTreAgeGroup(lesson.ageGroup);
  const isPE = isPhysicalEducationLesson(lesson);
  const isFineMotorPE = isFineMotorPhysicalEducationLesson(lesson);
  const isGrossMotorPE = isGrossMotorMovementPELesson(lesson);
  const gmParsedTitles = isGrossMotorPE
    ? parseGrossMotorLessonTitle(
        lesson.vdcbTitle
          ? `${lesson.vdcbTitle}${lesson.tcTitle ? `. TC: ${lesson.tcTitle}` : ''}`
          : lesson.lessonName,
        lesson.tcTitle
      )
    : null;
  const gmObjectiveItems = isGrossMotorPE
    ? (lesson.objectives.items && lesson.objectives.items.length > 0
        ? lesson.objectives.items
        : [
            ...(knowledgeItems.slice(0, 1)),
            ...(skillItems.slice(0, 1)),
            ...(qualityItems.slice(0, 1)),
          ]).map((it) => (it.trim().startsWith('+') ? it.trim() : `+ ${it.replace(/^[-+•]\s*/, '').trim()}`))
    : [];
  const isGhep = lesson.ageGroup === 'lop-ghep';
  const isSteam = lesson.planFormat === 'theo-du-an';
  const steamModel = lesson.steamModel || (lesson.procedure.steps.some(s => s.stepTitle.startsWith('*E')) ? '5E' : 'EDP');
  const fineMotorSkills =
    lesson.objectives.skills && lesson.objectives.skills.length > 0
      ? lesson.objectives.skills
      : (lesson.objectives.domainCompetencies && lesson.objectives.domainCompetencies.length > 0
          ? lesson.objectives.domainCompetencies
          : skillItems);
  const fineMotorEnvItems =
    lesson.preparation.environment && lesson.preparation.environment.length > 0
      ? lesson.preparation.environment
      : (lesson.preparation.parentCoordination && lesson.preparation.parentCoordination.length > 0
          ? lesson.preparation.parentCoordination
          : ['- Không gian lớp học sạch sẽ, thoáng mát, đủ ánh sáng; bố trí thảm/bàn phẳng phù hợp độ tuổi.']);

  // Chuẩn bị phụ huynh
  const parentItems =
    lesson.preparation.parentCoordination && lesson.preparation.parentCoordination.length > 0
      ? lesson.preparation.parentCoordination
      : (isGhep
          ? [
              '- Tuyên truyền, trao đổi với phụ huynh về nội dung và mục tiêu bài dạy.',
              '- Phối hợp cùng phụ huynh chuẩn bị học liệu mở, đồ dùng trực quan an toàn.',
              '- Khuyến khích phụ huynh cùng trẻ trò chuyện, ôn luyện và trải nghiệm thêm tại gia đình.',
            ]
          : ['- Không yêu cầu']);

  // Tiến trình hoạt động (Bảng 2 cột không có dòng kẻ ngang giữa các đoạn)
  const procedureRows = lesson.procedure.steps
    .map((step, idx) => {
      const isLast = idx === lesson.procedure.steps.length - 1;
      const stepNumber = step.stepNumber || idx + 1;
      const rawTitle = isPE
        ? mapPhysicalEducationStepTitle(stepNumber, step.stepTitle, lesson)
        : (isGhep
          ? (step.stepTitle || `Bước ${stepNumber}`)
          : (isSteam
            ? (step.stepTitle || `Bước ${stepNumber}`)
            : (STANDARD_5_STEPS[idx] || step.stepTitle || `Bước ${stepNumber}`)));
      const stepTitle = normalizeVietnameseText(rawTitle || STANDARD_5_STEPS[idx] || `Bước ${stepNumber}`);
      const teacherActivityHtml = expandToHtmlParagraphs(step.teacherActivity);
      const childrenActivityHtml = expandToHtmlParagraphs(step.childrenActivity);

      return `
        <tr>
          <td style="border-left: 1px solid #000000; border-right: 1px solid #000000; border-top: none; border-bottom: ${isLast ? '1px solid #000000' : 'none'}; padding: 6pt; vertical-align: top; width: 50%; font-family: 'Times New Roman', Times, serif; font-size: 13pt; line-height: 1.3;">
            <p style="margin: 0 0 4pt 0; font-weight: bold; font-family: 'Times New Roman', Times, serif; font-size: 13.5pt; line-height: 1.3;">${stepTitle}</p>
            ${teacherActivityHtml}
          </td>
          <td style="border-left: 1px solid #000000; border-right: 1px solid #000000; border-top: none; border-bottom: ${isLast ? '1px solid #000000' : 'none'}; padding: 6pt; vertical-align: top; width: 50%; font-family: 'Times New Roman', Times, serif; font-size: 13pt; line-height: 1.3;">
            ${childrenActivityHtml}
          </td>
        </tr>
      `;
    })
    .join('');

  // Đánh giá / nhận xét
  const defaultEvaluation = [
    '- Trẻ đạt tốt: ..........................................................................................................................................................................................',
    '- Trẻ cần hỗ trợ thêm: ..............................................................................................................................................................................',
    '- Nội dung cần điều chỉnh: ........................................................................................................................................................................',
    '- Tình huống phát sinh: ............................................................................................................................................................................',
  ];
  const evalList =
    lesson.evaluationNotes && lesson.evaluationNotes.length > 0
      ? lesson.evaluationNotes.map((item) => {
          if (item.includes('Trẻ đạt tốt:') && !item.includes('....')) {
            return '- Trẻ đạt tốt: ..........................................................................................................................................................................................';
          }
          if (item.includes('Trẻ cần hỗ trợ thêm:') && !item.includes('....')) {
            return '- Trẻ cần hỗ trợ thêm: ..............................................................................................................................................................................';
          }
          if (item.includes('Nội dung cần điều chỉnh:') && !item.includes('....')) {
            return '- Nội dung cần điều chỉnh: ........................................................................................................................................................................';
          }
          if (item.includes('Tình huống phát sinh:') && !item.includes('....')) {
            return '- Tình huống phát sinh: ............................................................................................................................................................................';
          }
          return formatItem(item);
        })
      : defaultEvaluation;

  const evalHtml = evalList
    .map((note) => `<p style="margin: 0 0 5pt 0; text-align: justify; font-style: italic; font-family: 'Times New Roman', Times, serif; font-size: 13.5pt; line-height: 1.4;">${note}</p>`)
    .join('');

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<title>${lesson.lessonName}</title>
<style>
  body {
    font-family: 'Times New Roman', Times, serif;
    font-size: 14pt;
    line-height: 1.3;
    color: #000000;
  }
  table {
    border-collapse: collapse;
    width: 100%;
    border: 1px solid #000000;
    margin-top: 8pt;
    margin-bottom: 8pt;
  }
  th {
    border: 1px solid #000000;
    padding: 6pt;
    text-align: center;
    font-weight: bold;
    background-color: #f1f5f9;
    font-family: 'Times New Roman', Times, serif;
    font-size: 13.5pt;
  }
  td {
    border-left: 1px solid #000000;
    border-right: 1px solid #000000;
    border-top: none;
    border-bottom: none;
    padding: 6pt;
    vertical-align: top;
    font-family: 'Times New Roman', Times, serif;
    font-size: 13pt;
    line-height: 1.3;
  }
  p {
    margin: 0 0 4pt 0;
    text-align: justify;
    line-height: 1.3;
  }
</style>
</head>
<body style="font-family: 'Times New Roman', Times, serif; font-size: 14pt; line-height: 1.3; color: #000000;">

  <!-- Tiêu đề trường & tên giáo án -->
  <div style="text-align: center; margin-bottom: 16pt;">
    <p style="text-align: center; font-weight: bold; font-size: 13pt; text-transform: uppercase; margin: 0 0 2pt 0; font-family: 'Times New Roman', Times, serif;">
      ${schoolName} - ${locationName}
    </p>
    <p style="text-align: center; margin: 0 0 6pt 0; font-family: 'Times New Roman', Times, serif;">-----------------------------</p>
    ${
      isGhep
        ? `<p style="text-align: center; font-weight: bold; font-size: 16pt; text-transform: uppercase; margin: 6pt 0 4pt 0; font-family: 'Times New Roman', Times, serif;">
            HOẠT ĐỘNG CHUNG
          </p>
          <p style="text-align: center; font-weight: bold; font-size: 14pt; text-transform: uppercase; margin: 0 0 4pt 0; font-family: 'Times New Roman', Times, serif; color: #78350f;">
            ${getLopGhepDomainTitle(lesson)}
          </p>
          <p style="text-align: center; font-weight: bold; font-size: 15pt; text-transform: uppercase; margin: 0 0 12pt 0; font-family: 'Times New Roman', Times, serif;">
            ${lesson.lessonName}
          </p>`
        : isSteam && steamModel === '5E'
        ? `<p style="text-align: center; font-weight: bold; font-size: 18pt; text-transform: uppercase; margin: 6pt 0 4pt 0; font-family: 'Times New Roman', Times, serif;">
            GIÁO ÁN
          </p>
          <p style="text-align: center; font-weight: bold; font-size: 14pt; margin: 0 0 4pt 0; font-family: 'Times New Roman', Times, serif;">
            Lĩnh vực: ${lesson.activityTypeLabel}
          </p>
          <p style="text-align: center; font-weight: bold; font-size: 14pt; margin: 0 0 12pt 0; font-family: 'Times New Roman', Times, serif;">
            - ${lesson.lessonName.includes(':') ? lesson.lessonName : (lesson.activityType === 'lam-quen-van-hoc' ? `Thơ: ${lesson.lessonName}` : lesson.lessonName)}
          </p>`
        : isSteam && steamModel === 'EDP'
        ? `<p style="text-align: center; font-weight: bold; font-size: 16pt; margin: 6pt 0 4pt 0; font-family: 'Times New Roman', Times, serif;">
            Hoạt động giáo dục STEAM thiết kế quy trình EDP
          </p>
          <p style="text-align: center; font-weight: bold; font-size: 14pt; margin: 0 0 12pt 0; font-family: 'Times New Roman', Times, serif;">
            Tên hoạt động: ${lesson.lessonName.startsWith('Thiết kế') || lesson.lessonName.startsWith('Chế tạo') ? lesson.lessonName : `Thiết kế ${lesson.lessonName}`}
          </p>`
        : isFineMotorPE
        ? `<p style="text-align: center; font-weight: bold; font-size: 17pt; text-transform: uppercase; margin: 6pt 0 4pt 0; font-family: 'Times New Roman', Times, serif;">
            GIÁO ÁN PHÁT TRIỂN THỂ CHẤT
          </p>
          <p style="text-align: center; font-weight: bold; font-size: 14pt; margin: 0 0 12pt 0; font-family: 'Times New Roman', Times, serif;">
            ${formatFineMotorSubtitle(lesson.lessonName)}
          </p>`
        : isGrossMotorPE && gmParsedTitles
        ? `<p style="text-align: center; font-weight: bold; font-size: 15pt; text-transform: uppercase; margin: 6pt 0 4pt 0; font-family: 'Times New Roman', Times, serif;">
            LĨNH VỰC: PHÁT TRIỂN THỂ CHẤT
          </p>
          <p style="text-align: center; font-weight: bold; font-size: 14pt; text-transform: uppercase; margin: 0 0 ${gmParsedTitles.tc ? '4pt' : '12pt'} 0; font-family: 'Times New Roman', Times, serif;">
            VĐCB: ${gmParsedTitles.vdcb.toUpperCase()}
          </p>
          ${gmParsedTitles.tc ? `<p style="text-align: center; font-weight: bold; font-size: 14pt; text-transform: uppercase; margin: 0 0 12pt 0; font-family: 'Times New Roman', Times, serif;">
            TC: ${gmParsedTitles.tc.toUpperCase()}
          </p>` : ''}`
        : `<p style="text-align: center; font-weight: bold; font-size: 18pt; text-transform: uppercase; margin: 6pt 0 4pt 0; font-family: 'Times New Roman', Times, serif;">
            GIÁO ÁN
          </p>
          <p style="text-align: center; font-weight: bold; font-size: 14pt; text-transform: uppercase; margin: 0 0 4pt 0; font-family: 'Times New Roman', Times, serif;">
            LĨNH VỰC: ${lesson.activityTypeLabel.toUpperCase()}
          </p>
          <p style="text-align: center; font-weight: bold; font-size: 14pt; margin: 0 0 12pt 0; font-family: 'Times New Roman', Times, serif;">
            Đề tài: ${lesson.lessonName}
          </p>`
    }
  </div>

  <!-- Thông tin bài học -->
  <div style="margin-bottom: 14pt; font-size: 13.5pt; font-family: 'Times New Roman', Times, serif;">
    <p style="margin: 0 0 3pt 0;">- <b>Độ tuổi:</b> ${lesson.ageGroupLabel} ${lesson.ghepType ? `(${lesson.ghepType})` : ''}</p>
    <p style="margin: 0 0 3pt 0;">- <b>Chủ đề lớn:</b> ${lesson.mainTheme}</p>
    <p style="margin: 0 0 3pt 0;">- <b>Chủ đề nhánh:</b> ${lesson.subTheme}</p>
    <p style="margin: 0 0 3pt 0;">- <b>Thời gian:</b> ${lesson.duration}</p>
    ${isFineMotorPE ? `<p style="margin: 0 0 3pt 0;">- <b>Hình thức tổ chức:</b> ${lesson.organizationForm || (isNhaTre ? 'Cá nhân, nhóm nhỏ.' : 'Cả lớp, cá nhân, nhóm nhỏ.')}</p>` : ''}
    <p style="margin: 0 0 3pt 0;">- <b>Giáo viên thực hiện:</b> ${lesson.teacherName || teacherName}</p>
    <p style="margin: 0 0 3pt 0;">- <b>Ngày dạy:</b> ${lesson.teachingDate}</p>
    <p style="margin: 0 0 3pt 0;">- <b>Tích hợp:</b> ${deriveIntegratedContent(lesson)}</p>
  </div>

  <!-- PHẦN I: MỤC ĐÍCH / MỤC TIÊU -->
  <div style="margin-bottom: 14pt; font-family: 'Times New Roman', Times, serif;">
    ${isSteam && steamModel === 'EDP' ? '' : `<p style="font-weight: bold; font-size: 14pt; ${isGrossMotorPE ? '' : 'text-transform: uppercase;'} margin: 0 0 6pt 0;">
      ${isSteam ? 'I. MỤC ĐÍCH - YÊU CẦU' : isGrossMotorPE ? 'I. Mục tiêu' : 'I. MỤC TIÊU'}
    </p>`}
    
    ${isSteam && steamModel === '5E' ? `
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">S- Khoa học:</p>
        ${(lesson.objectives.steam5E?.science || lesson.objectives.knowledge || []).map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">T- Công nghệ:</p>
        ${(lesson.objectives.steam5E?.technology || ['- Máy tính, ti vi, slide trình chiếu, video AI.', '- Trẻ biết sử dụng những bức tranh nhỏ để ghép lại thành bức tranh cụ thể.']).map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">E- Kỹ thuật:</p>
        ${(lesson.objectives.steam5E?.engineering || lesson.objectives.skills || []).map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">A- Nghệ thuật:</p>
        ${(lesson.objectives.steam5E?.art || lesson.objectives.qualities || []).map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      ${lesson.objectives.steam5E?.math && lesson.objectives.steam5E.math.length > 0 ? `
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">M- Toán học:</p>
        ${lesson.objectives.steam5E.math.map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>` : ''}
    ` : isSteam && steamModel === 'EDP' ? `
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">1. Kiến thức</p>
        ${(lesson.objectives.steamEDP?.knowledge ? [
          ...(lesson.objectives.steamEDP.knowledge.science || []),
          ...(lesson.objectives.steamEDP.knowledge.technology || []),
          ...(lesson.objectives.steamEDP.knowledge.engineering || []),
          ...(lesson.objectives.steamEDP.knowledge.art || []),
          ...(lesson.objectives.steamEDP.knowledge.math || [])
        ] : (lesson.objectives.knowledge || [])).map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">2. Kỹ năng:</p>
        ${(lesson.objectives.steamEDP?.skills || lesson.objectives.skills || []).map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">3. Thái độ:</p>
        ${(lesson.objectives.steamEDP?.attitudes || lesson.objectives.qualities || []).map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
    ` : isFineMotorPE ? `
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">1. Kiến thức</p>
        ${knowledgeItems.map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">2. Kỹ năng</p>
        ${fineMotorSkills.map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">3. Năng lực</p>
        ${competencyItems.map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">4. Phẩm chất</p>
        ${qualityItems.map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
    ` : isGrossMotorPE ? `
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        ${gmObjectiveItems.map((item) => `<p style="margin: 0 0 3pt 0; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
    ` : `
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">1. Kiến thức</p>
        ${knowledgeItems.map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">2. Kỹ năng</p>
        ${skillItems.map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">3. Phẩm chất (4 phẩm chất)</p>
        ${qualityItems.map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">4. Năng lực (5 năng lực)</p>
        ${competencyItems.map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      ${!isGhep ? `
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">- Tăng cường tiếng Việt</p>
        ${((lesson.objectives.vietnameseEnhancement && lesson.objectives.vietnameseEnhancement.length > 0)
          ? lesson.objectives.vietnameseEnhancement
          : [
              `- Hướng dẫn trẻ phát âm chuẩn xác, rõ ràng các từ ngữ, câu ngắn liên quan đến bài học "${lesson.lessonName}".`,
              `- Rèn cho trẻ thói quen nói đủ câu, diễn đạt tự tin, mạch lạc khi trả lời cô và giao tiếp với bạn.`
            ]).map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>` : ''}
    `}

    ${
      lesson.objectives.yccdCodes && lesson.objectives.yccdCodes.length > 0
        ? `<p style="margin: 3pt 0 0 12pt; font-size: 12pt; font-style: italic; color: #475569;">(Mã YCCĐ tham chiếu: ${lesson.objectives.yccdCodes.join(', ')})</p>`
        : ''
    }
  </div>

  <!-- PHẦN II: CHUẨN BỊ -->
  <div style="margin-bottom: 14pt; font-family: 'Times New Roman', Times, serif;">
    <p style="font-weight: bold; font-size: 14pt; ${isGrossMotorPE ? '' : 'text-transform: uppercase;'} margin: 0 0 6pt 0;">${isSteam && steamModel === 'EDP' ? 'II. Chuẩn bị:' : isGrossMotorPE ? 'II. Chuẩn bị' : 'II. CHUẨN BỊ'}</p>
    
    ${isSteam && steamModel === 'EDP' ? `
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="margin: 0 0 3pt 0; font-size: 13.5pt;">- <b>Không gian tổ chức:</b> ${lesson.preparation.location ? lesson.preparation.location.replace(/^-\s*(không gian tổ chức:\s*)?/i, '') : 'Ngoài lớp học sạch sẽ, thoáng mát.'}</p>
        <p style="margin: 0 0 3pt 0; font-size: 13.5pt;">- <b>Đồ dùng phương tiện:</b></p>
        <div style="margin-left: 12pt; margin-bottom: 4pt;">
          <p style="font-weight: bold; font-size: 13.5pt; margin: 3pt 0 3pt 0;">* Đồ dùng của cô.</p>
          ${(lesson.preparation.teacherItems || []).map((item) => `<p style="margin: 0 0 3pt 12pt; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
          <p style="font-weight: bold; font-size: 13.5pt; margin: 3pt 0 3pt 0;">* Đồ dùng của trẻ</p>
          ${(lesson.preparation.childrenItems || []).map((item) => `<p style="margin: 0 0 3pt 12pt; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
        </div>
      </div>
    ` : isSteam ? `
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">1. Địa điểm</p>
        <p style="margin: 0 0 3pt 12pt; font-size: 13.5pt;">- ${lesson.preparation.location || (steamModel === '5E' ? `Lớp ${lesson.ageGroupLabel} trường Mầm non ${lesson.schoolName || 'Yên Lư'}.` : `Lớp học ${lesson.ageGroupLabel} rộng rãi, an toàn, đủ ánh sáng và bàn ghế làm việc nhóm.`)}</p>
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">${steamModel === '5E' ? '2. Đồ dùng của cô.' : '2. Đồ dùng của cô'}</p>
        ${(lesson.preparation.teacherItems || []).map((item) => `<p style="margin: 0 0 3pt 12pt; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">${steamModel === '5E' ? '3. Đồ dùng của trẻ.' : '3. Đồ dùng của trẻ'}</p>
        ${(lesson.preparation.childrenItems || []).map((item) => `<p style="margin: 0 0 3pt 12pt; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
    ` : isFineMotorPE ? `
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">1. Đồ dùng của cô</p>
        ${(lesson.preparation.teacherItems || []).map((item) => `<p style="margin: 0 0 3pt 12pt; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">2. Đồ dùng của trẻ</p>
        ${(lesson.preparation.childrenItems || []).map((item) => `<p style="margin: 0 0 3pt 12pt; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">3. Môi trường tổ chức</p>
        ${fineMotorEnvItems.map((item) => `<p style="margin: 0 0 3pt 12pt; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
    ` : isGrossMotorPE ? `
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">1. Đồ dùng của cô:</p>
        ${(lesson.preparation.teacherItems || []).map((item) => `<p style="margin: 0 0 3pt 12pt; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">2. Đồ dùng của trẻ:</p>
        ${(lesson.preparation.childrenItems || []).map((item) => `<p style="margin: 0 0 3pt 12pt; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
    ` : `
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">1. Chuẩn bị của cô</p>
        ${(lesson.preparation.teacherItems || []).map((item) => `<p style="margin: 0 0 3pt 12pt; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">2. Chuẩn bị của trẻ</p>
        ${(lesson.preparation.childrenItems || []).map((item) => `<p style="margin: 0 0 3pt 12pt; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
      <div style="margin-left: 12pt; margin-bottom: 6pt;">
        <p style="font-weight: bold; font-size: 13.5pt; margin: 0 0 3pt 0;">
          ${isGhep || isPE ? '3. Chuẩn bị của phụ huynh' : '3. Chuẩn bị của phụ huynh (chỉ ghi nội dung thực sự cần; nếu không cần ghi “Không yêu cầu”)'}
        </p>
        ${parentItems.map((item) => `<p style="margin: 0 0 3pt 12pt; font-size: 13.5pt;">${formatItem(item)}</p>`).join('')}
      </div>
    `}
  </div>

  <!-- PHẦN II/III: TIẾN HÀNH / TIẾN TRÌNH HOẠT ĐỘNG (BẢNG 2 CỘT) -->
  <div style="margin-bottom: 14pt; font-family: 'Times New Roman', Times, serif;">
    <p style="font-weight: bold; font-size: 14pt; ${isGrossMotorPE ? '' : 'text-transform: uppercase;'} margin: 0 0 6pt 0;">
      ${isFineMotorPE ? 'III. TIẾN TRÌNH THỰC HIỆN' : isGrossMotorPE ? 'III. Tiến hành hoạt động' : (isSteam && steamModel === 'EDP' ? 'III. Tổ chức hoạt động:' : (isSteam ? 'III. CÁCH TIẾN HÀNH' : (isGhep || isPE ? 'III. TIẾN HÀNH' : 'III. TỔ CHỨC HOẠT ĐỘNG')))}
    </p>
    
    <table border="0" cellpadding="6" cellspacing="0" style="border-collapse: collapse; width: 100%; border: 1px solid #000000; font-family: 'Times New Roman', Times, serif;">
      <thead>
        <tr style="background-color: #f1f5f9;">
          <th style="border: 1px solid #000000; padding: 6pt; width: 50%; text-align: center; font-weight: bold; font-family: 'Times New Roman', Times, serif; font-size: 13.5pt;">
            HOẠT ĐỘNG CỦA CÔ
          </th>
          <th style="border: 1px solid #000000; padding: 6pt; width: 50%; text-align: center; font-weight: bold; font-family: 'Times New Roman', Times, serif; font-size: 13.5pt;">
            HOẠT ĐỘNG CỦA TRẺ
          </th>
        </tr>
      </thead>
      <tbody>
        ${procedureRows}
      </tbody>
    </table>
  </div>

  ${
    !isPE || isGhep
      ? `<!-- PHẦN IV: ĐÁNH GIÁ / NHẬN XÉT -->
  <div style="margin-bottom: 18pt; font-family: 'Times New Roman', Times, serif;">
    <p style="font-weight: bold; font-size: 14pt; text-transform: uppercase; margin: 0 0 6pt 0;">
      IV. ĐÁNH GIÁ / NHẬN XÉT SAU HOẠT ĐỘNG
    </p>
    <div style="margin-left: 12pt;">
      ${evalHtml}
    </div>
  </div>`
      : `
  ${
    (lesson.safetyConditions && lesson.safetyConditions.length > 0) ||
    (lesson.inclusiveAdjustments && lesson.inclusiveAdjustments.length > 0) ||
    (lesson.observationCriteria && lesson.observationCriteria.length > 0)
      ? `<div style="margin-bottom: 14pt; font-family: 'Times New Roman', Times, serif;">
          ${
            lesson.safetyConditions && lesson.safetyConditions.length > 0
              ? `<p style="font-weight: bold; font-size: 13pt; margin: 6pt 0 3pt 0;">LƯU Ý BẢO ĐẢM AN TOÀN (Chuyên đề 5 & TT 45/2021):</p>
                 ${lesson.safetyConditions.map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 12.5pt;">${formatItem(item)}</p>`).join('')}`
              : ''
          }
          ${
            lesson.inclusiveAdjustments && lesson.inclusiveAdjustments.length > 0
              ? `<p style="font-weight: bold; font-size: 13pt; margin: 6pt 0 3pt 0;">ĐIỀU CHỈNH HÒA NHẬP THEO UDL (Chuyên đề 6):</p>
                 ${lesson.inclusiveAdjustments.map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 12.5pt;">${formatItem(item)}</p>`).join('')}`
              : ''
          }
          ${
            lesson.observationCriteria && lesson.observationCriteria.length > 0
              ? `<p style="font-weight: bold; font-size: 13pt; margin: 6pt 0 3pt 0;">TIÊU CHÍ QUAN SÁT – ĐÁNH GIÁ QUÁ TRÌNH:</p>
                 ${lesson.observationCriteria.map((item) => `<p style="margin: 0 0 3pt 12pt; text-align: justify; font-size: 12.5pt;">${formatItem(item)}</p>`).join('')}`
              : ''
          }
        </div>`
      : ''
  }`
  }

  <!-- CHỮ KÝ -->
  <table style="width: 100%; border: none; margin-top: 18pt; font-family: 'Times New Roman', Times, serif;" border="0">
    <tr>
      <td style="width: 50%; border: none; vertical-align: top;"></td>
      <td style="width: 50%; border: none; text-align: center; vertical-align: top;">
        <p style="margin: 0 0 3pt 0; font-style: italic; text-align: center; font-size: 13pt;">
          ${locationName}, ngày ...... tháng ...... năm 20......
        </p>
        <p style="margin: 0 0 45pt 0; font-weight: bold; text-transform: uppercase; text-align: center; font-size: 13pt;">
          GIÁO VIÊN SOẠN BÀI
        </p>
        <p style="margin: 0; font-weight: bold; text-align: center; font-size: 13.5pt;">
          ${lesson.teacherName || teacherName}
        </p>
      </td>
    </tr>
  </table>

</body>
</html>`;
};

/**
 * Tạo văn bản thuần (plain text) tương thích với mọi bộ soạn thảo văn bản
 */
export const generateLessonPlanPlainText = (lessonInput: LessonPlan, settings?: AppSettings): string => {
  const lesson = lessonInput.ageGroup === 'lop-ghep' ? filterLopGhepPlanByAges(lessonInput, lessonInput.ghepType) : lessonInput;
  const schoolName = settings?.schoolName || lesson.schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN';
  const locationName = settings?.locationName || lesson.locationName || 'XÃ DÀO SAN';
  const teacherName = lesson.teacherName || 'Giáo viên mầm non';

  const formatItem = (text: string): string => {
    const cleaned = cleanProcedureQuotes(text).replace(/\*\*(.+?)\*\*/g, '$1');
    if (!cleaned) return '';
    return cleaned.startsWith('-') || cleaned.startsWith('+') ? cleaned : `- ${cleaned}`;
  };

  const isPE = isPhysicalEducationLesson(lesson);
  const isFineMotorPE = isFineMotorPhysicalEducationLesson(lesson);
  const isGhep = lesson.ageGroup === 'lop-ghep';
  const isNhaTre = isNhaTreAgeGroup(lesson.ageGroup);
  const isSteam = lesson.planFormat === 'theo-du-an';
  const steamModel = lesson.steamModel || (lesson.procedure.steps.some(s => s.stepTitle.startsWith('*E')) ? '5E' : 'EDP');

  if (isPilot2026Lesson(lesson)) {
    const spec = resolvePilot2026ActivitySpec(lesson);
    const fieldLabel = lesson.pilotFieldLabel || spec.fieldLabel;
    const headerLines =
      lesson.pilotHeaderLines && lesson.pilotHeaderLines.length > 0
        ? lesson.pilotHeaderLines
        : spec.headerLines;
    const pLines: string[] = [];
    pLines.push(`LĨNH VỰC: ${fieldLabel.toUpperCase()}`);
    headerLines.forEach((h) => pLines.push(h));
    pLines.push(`Độ tuổi: ${lesson.ageGroupLabel} | Thời gian: ${lesson.duration}`);
    pLines.push('');
    pLines.push('I. MỤC TIÊU');
    pLines.push('1. Kiến thức');
    (lesson.objectives.knowledge || []).forEach((k) => pLines.push(formatItem(k)));
    pLines.push('2. Kỹ năng');
    (lesson.objectives.skills || []).forEach((s) => pLines.push(formatItem(s)));
    pLines.push('3. Phẩm chất');
    (lesson.objectives.qualities || []).forEach((q) => pLines.push(formatItem(q)));
    pLines.push('4. Năng lực');
    (lesson.objectives.competencies || []).forEach((c) => pLines.push(formatItem(c)));
    if (lesson.objectives.yccdCodes && lesson.objectives.yccdCodes.length > 0) {
      pLines.push(`Yêu cầu cần đạt: ${lesson.objectives.yccdCodes.join(', ')}`);
    }
    pLines.push('');
    pLines.push('II. CHUẨN BỊ');
    pLines.push('1. Của cô:');
    (lesson.preparation.teacherItems || []).forEach((it) => pLines.push(formatItem(it)));
    pLines.push('2. Của trẻ:');
    (lesson.preparation.childrenItems || []).forEach((it) => pLines.push(formatItem(it)));
    if (lesson.preparation.environment && lesson.preparation.environment.length > 0) {
      pLines.push('3. Môi trường/không gian:');
      lesson.preparation.environment.forEach((it) => pLines.push(formatItem(it)));
    }
    pLines.push('');
    pLines.push('III. TIẾN HÀNH HOẠT ĐỘNG');
    lesson.procedure.steps.forEach((step) => {
      pLines.push('');
      pLines.push(cleanProcedureQuotes(step.stepTitle));
      pLines.push('| Hoạt động của cô | Hoạt động của trẻ |');
      pLines.push('|---|---|');
      const rows =
        step.interactions && step.interactions.length > 0
          ? step.interactions
          : Array.from({
              length: Math.max(step.teacherActivity.length, step.childrenActivity.length),
            }).map((_, rIdx) => ({
              teacher: step.teacherActivity[rIdx] || '',
              children: step.childrenActivity[rIdx] || '',
            }));
      rows.forEach((row) => {
        const t = (row.teacher || '').replace(/\n+/g, ' / ').replace(/\|/g, '\\|');
        const c = (row.children || '').replace(/\n+/g, ' / ').replace(/\|/g, '\\|');
        pLines.push(`| ${t} | ${c} |`);
      });
    });
    return pLines.join('\n');
  }
  const lines: string[] = [];
  lines.push(`${schoolName.toUpperCase()} - ${locationName.toUpperCase()}`);
  lines.push('-----------------------------');
  
  if (isGhep) {
    lines.push('HOẠT ĐỘNG CHUNG');
    lines.push(getLopGhepDomainTitle(lesson));
    lines.push(lesson.lessonName.toUpperCase());
  } else if (isSteam && steamModel === '5E') {
    lines.push('GIÁO ÁN');
    lines.push(`Lĩnh vực: ${lesson.activityTypeLabel}`);
    lines.push(`- ${lesson.lessonName.includes(':') ? lesson.lessonName : (lesson.activityType === 'lam-quen-van-hoc' ? `Thơ: ${lesson.lessonName}` : lesson.lessonName)}`);
  } else if (isSteam && steamModel === 'EDP') {
    lines.push('GIÁO ÁN THEO DỰ ÁN (STEAM)');
    lines.push(`LĨNH VỰC: ${lesson.activityTypeLabel.toUpperCase()}`);
    lines.push(`Tên hoạt động: ${lesson.lessonName.startsWith('Thiết kế') || lesson.lessonName.startsWith('Chế tạo') ? lesson.lessonName : `Thiết kế ${lesson.lessonName}`}`);
  } else if (isFineMotorPE) {
    lines.push('GIÁO ÁN PHÁT TRIỂN THỂ CHẤT');
    lines.push(formatFineMotorSubtitle(lesson.lessonName));
  } else {
    lines.push(lesson.planFormat === 'theo-du-an' ? 'GIÁO ÁN THEO DỰ ÁN (STEAM)' : 'GIÁO ÁN');
    lines.push(`LĨNH VỰC: ${lesson.activityTypeLabel.toUpperCase()}`);
    lines.push(`Đề tài: ${lesson.lessonName}`);
  }
  lines.push('');
  lines.push(`- Độ tuổi: ${lesson.ageGroupLabel} ${lesson.ghepType ? `(${lesson.ghepType})` : ''}`);
  lines.push(`- Chủ đề lớn: ${lesson.mainTheme}`);
  lines.push(`- Chủ đề nhánh: ${lesson.subTheme}`);
  lines.push(`- Thời gian: ${lesson.duration}`);
  if (isFineMotorPE) {
    lines.push(`- Hình thức tổ chức: ${lesson.organizationForm || (isNhaTre ? 'Cá nhân, nhóm nhỏ.' : 'Cả lớp, cá nhân, nhóm nhỏ.')}`);
  }
  lines.push(`- Giáo viên thực hiện: ${lesson.teacherName || teacherName}`);
  lines.push(`- Ngày dạy: ${lesson.teachingDate}`);
  lines.push(`- Tích hợp: ${deriveIntegratedContent(lesson)}`);
  lines.push('');
  
  if (isSteam && steamModel === '5E') {
    lines.push('I. MỤC ĐÍCH - YÊU CẦU');
    lines.push('S- Khoa học:');
    (lesson.objectives.steam5E?.science || lesson.objectives.knowledge || []).forEach((k) => lines.push(`   ${formatItem(k)}`));
    lines.push('T- Công nghệ:');
    (lesson.objectives.steam5E?.technology || ['- Máy tính, ti vi, slide trình chiếu.']).forEach((t) => lines.push(`   ${formatItem(t)}`));
    lines.push('E- Kỹ thuật:');
    (lesson.objectives.steam5E?.engineering || lesson.objectives.skills || []).forEach((e) => lines.push(`   ${formatItem(e)}`));
    lines.push('A- Nghệ thuật:');
    (lesson.objectives.steam5E?.art || lesson.objectives.qualities || []).forEach((a) => lines.push(`   ${formatItem(a)}`));
    if (lesson.objectives.steam5E?.math && lesson.objectives.steam5E.math.length > 0) {
      lines.push('M- Toán học:');
      lesson.objectives.steam5E.math.forEach((m) => lines.push(`   ${formatItem(m)}`));
    }
  } else if (isSteam && steamModel === 'EDP') {
    lines.push('I. MỤC ĐÍCH - YÊU CẦU');
    lines.push('1. Kiến thức');
    const edpKnowledge = lesson.objectives.steamEDP?.knowledge ? [
      ...(lesson.objectives.steamEDP.knowledge.science || []),
      ...(lesson.objectives.steamEDP.knowledge.technology || []),
      ...(lesson.objectives.steamEDP.knowledge.engineering || []),
      ...(lesson.objectives.steamEDP.knowledge.art || []),
      ...(lesson.objectives.steamEDP.knowledge.math || [])
    ] : (lesson.objectives.knowledge || []);
    edpKnowledge.forEach((k) => lines.push(`   ${formatItem(k)}`));
    lines.push('2. Kỹ năng:');
    (lesson.objectives.steamEDP?.skills || lesson.objectives.skills || []).forEach((s) => lines.push(`   ${formatItem(s)}`));
    lines.push('3. Thái độ:');
    (lesson.objectives.steamEDP?.attitudes || lesson.objectives.qualities || []).forEach((a) => lines.push(`   ${formatItem(a)}`));
  } else if (isFineMotorPE) {
    lines.push('I. MỤC TIÊU');
    lines.push('1. Kiến thức');
    (lesson.objectives.knowledge || [`- Trẻ biết tên hoạt động "${lesson.lessonName}" và hiểu cách thực hiện an toàn.`]).forEach((k) => lines.push(`   ${formatItem(k)}`));
    lines.push('2. Kỹ năng');
    const fmSkills =
      lesson.objectives.skills && lesson.objectives.skills.length > 0
        ? lesson.objectives.skills
        : (lesson.objectives.domainCompetencies || []);
    fmSkills.forEach((s) => lines.push(`   ${formatItem(s)}`));
    lines.push('3. Năng lực');
    (lesson.objectives.competencies || []).forEach((c) => lines.push(`   ${formatItem(c)}`));
    lines.push('4. Phẩm chất');
    (lesson.objectives.qualities || []).forEach((q) => lines.push(`   ${formatItem(q)}`));
  } else {
    lines.push(isPE && !isGhep ? 'I. MỤC TIÊU' : (isGhep ? 'I. MỤC TIÊU' : (lesson.objectives.title || 'I. MỤC TIÊU')));
    lines.push('1. Kiến thức:');
    (lesson.objectives.knowledge || ['Trẻ nắm được nội dung trọng tâm bài học.']).forEach((k) => lines.push(`   ${formatItem(k)}`));
    lines.push('2. Kỹ năng:');
    (lesson.objectives.skills || ['Rèn luyện khả năng quan sát và diễn đạt mạch lạc.']).forEach((s) => lines.push(`   ${formatItem(s)}`));
    
    lines.push(isGhep || isPE ? '3. Phẩm chất (4 phẩm chất):' : '3. Phẩm chất (4 phẩm chất cốt lõi):');
    (lesson.objectives.qualities || [
      'Yêu thương: Thể hiện sự sẻ chia, quan tâm.',
      'Tự tin: Mạnh dạn tham gia hoạt động.',
      'Trách nhiệm: Giữ gìn đồ dùng học liệu.',
      'Trung thực: Thật thà, biết nhận lỗi.'
    ]).forEach((q) => lines.push(`   ${formatItem(q)}`));
    lines.push(isGhep || isPE ? '4. Năng lực (5 năng lực):' : '4. Năng lực (5 năng lực nền tảng):');
    (lesson.objectives.competencies || [
      'Năng lực giao tiếp: Sử dụng ngôn ngữ mạch lạc, đối thoại tự tin.',
      'Năng lực hợp tác: Phối hợp làm việc nhóm và chia sẻ cùng bạn.',
      'Năng lực tự lực: Tự giác hoàn thành nhiệm vụ, kiên trì không ỷ lại.',
      'Năng lực giải quyết vấn đề và sáng tạo: Linh hoạt xử lý tình huống và sáng tạo mới mẻ.',
      'Năng lực thích ứng: Hòa nhập nhanh với môi trường và tuân thủ quy tắc chung.'
    ]).forEach((c) => lines.push(`   ${formatItem(c)}`));
  }

  if (lesson.preparation) {
    lines.push('');
    lines.push('II. CHUẨN BỊ');
    if (isSteam) {
      lines.push('1. Địa điểm:');
      lines.push(`   - ${lesson.preparation.location || (steamModel === '5E' ? `Lớp ${lesson.ageGroupLabel} trường Mầm non ${schoolName || 'Yên Lư'}.` : `Lớp học ${lesson.ageGroupLabel} rộng rãi, an toàn, đủ ánh sáng.`)}`);
      lines.push(steamModel === '5E' ? '2. Đồ dùng của cô:' : '2. Đồ dùng của cô:');
      (lesson.preparation.teacherItems || []).forEach((it) => lines.push(`   ${formatItem(it)}`));
      lines.push(steamModel === '5E' ? '3. Đồ dùng của trẻ:' : '3. Đồ dùng của trẻ:');
      (lesson.preparation.childrenItems || []).forEach((it) => lines.push(`   ${formatItem(it)}`));
    } else if (isFineMotorPE) {
      lines.push('1. Đồ dùng của cô');
      (lesson.preparation.teacherItems || []).forEach((it) => lines.push(`   ${formatItem(it)}`));
      lines.push('2. Đồ dùng của trẻ');
      (lesson.preparation.childrenItems || []).forEach((it) => lines.push(`   ${formatItem(it)}`));
      lines.push('3. Môi trường tổ chức');
      const fmEnv =
        lesson.preparation.environment && lesson.preparation.environment.length > 0
          ? lesson.preparation.environment
          : (lesson.preparation.parentCoordination || ['- Không gian lớp học sạch sẽ, thoáng mát, đủ ánh sáng.']);
      fmEnv.forEach((e) => lines.push(`   ${formatItem(e)}`));
    } else {
      lines.push(isGhep || isNhaTre || isPE ? '1. Chuẩn bị của cô:' : '1. Chuẩn bị của giáo viên:');
      (lesson.preparation.teacherItems || []).forEach((it) => lines.push(`   ${formatItem(it)}`));
      lines.push('2. Chuẩn bị của trẻ:');
      (lesson.preparation.childrenItems || []).forEach((it) => lines.push(`   ${formatItem(it)}`));
      lines.push(isGhep || isPE ? '3. Chuẩn bị của phụ huynh:' : '3. Chuẩn bị của phụ huynh (chỉ ghi nội dung thực sự cần; nếu không cần ghi “Không yêu cầu”):');
      (lesson.preparation.parentCoordination || [
        '- Không yêu cầu'
      ]).forEach((p) => lines.push(`   ${formatItem(p)}`));
    }
  }

  lines.push('');
  lines.push(isFineMotorPE ? 'III. TIẾN TRÌNH THỰC HIỆN' : (isSteam ? 'III. CÁCH TIẾN HÀNH' : (isGhep || isPE ? 'III. TIẾN HÀNH' : (lesson.procedure.title || 'III. TIẾN TRÌNH HOẠT ĐỘNG'))));
  lines.push('========================================================================');
  lines.push('HOẠT ĐỘNG CỦA CÔ\t\t|\tHOẠT ĐỘNG CỦA TRẺ');
  lines.push('========================================================================');
  lesson.procedure.steps.forEach((step, idx) => {
    const stepNumber = step.stepNumber || idx + 1;
    const rawTitle = isPE
      ? mapPhysicalEducationStepTitle(stepNumber, step.stepTitle, lesson)
      : (isSteam
        ? step.stepTitle
        : STANDARD_5_STEPS[idx]);
    const title = cleanProcedureQuotes(rawTitle || STANDARD_5_STEPS[idx] || `Bước ${stepNumber}`);
    lines.push(`[${title}]`);
    lines.push('--- Hoạt động của cô:');
    step.teacherActivity.forEach((t) => lines.push(`   ${formatItem(t)}`));
    lines.push('--- Hoạt động của trẻ:');
    step.childrenActivity.forEach((c) => lines.push(`   ${formatItem(c)}`));
    lines.push('------------------------------------------------------------------------');
  });

  if (!isPE) {
    lines.push('');
    lines.push('IV. ĐÁNH GIÁ / NHẬN XÉT SAU HOẠT ĐỘNG');
    lines.push('- Trẻ đạt tốt: ..........................................................................................................................................................................................');
    lines.push('- Trẻ cần hỗ trợ thêm: ..............................................................................................................................................................................');
    lines.push('- Nội dung cần điều chỉnh: ........................................................................................................................................................................');
    lines.push('- Tình huống phát sinh: ............................................................................................................................................................................');
  } else if (!isGhep) {
    if (lesson.safetyConditions && lesson.safetyConditions.length > 0) {
      lines.push('');
      lines.push('LƯU Ý BẢO ĐẢM AN TOÀN (Chuyên đề 5 & TT 45/2021):');
      lesson.safetyConditions.forEach((item) => lines.push(`   ${formatItem(item)}`));
    }
    if (lesson.inclusiveAdjustments && lesson.inclusiveAdjustments.length > 0) {
      lines.push('');
      lines.push('ĐIỀU CHỈNH HÒA NHẬP THEO UDL (Chuyên đề 6):');
      lesson.inclusiveAdjustments.forEach((item) => lines.push(`   ${formatItem(item)}`));
    }
    if (lesson.observationCriteria && lesson.observationCriteria.length > 0) {
      lines.push('');
      lines.push('TIÊU CHÍ QUAN SÁT – ĐÁNH GIÁ QUÁ TRÌNH:');
      lesson.observationCriteria.forEach((item) => lines.push(`   ${formatItem(item)}`));
    }
  }
  lines.push('');
  lines.push(`\t\t\t\t\t${locationName}, ngày ...... tháng ...... năm 20......`);
  lines.push(`\t\t\t\t\tGIÁO VIÊN SOẠN BÀI`);
  lines.push('\n\n');
  lines.push(`\t\t\t\t\t${lesson.teacherName || teacherName}`);

  return lines.join('\n');
};

/**
 * Thực hiện sao chép giáo án vào Clipboard hỗ trợ trực tiếp Microsoft Word.
 * Tự động chọn phương thức phù hợp với trình duyệt để dán vào Word không bị vỡ bảng, không bị lỗi font chữ.
 */
export const copyLessonPlanForWord = async (
  lesson: LessonPlan,
  settings?: AppSettings
): Promise<{ success: boolean; message: string }> => {
  const htmlContent = generateLessonPlanWordHtml(lesson, settings);
  const plainTextContent = generateLessonPlanPlainText(lesson, settings);

  // Phương thức 1: Sử dụng ClipboardItem với MIME text/html + text/plain
  if (navigator.clipboard && window.ClipboardItem) {
    try {
      const htmlBlob = new Blob([htmlContent], { type: 'text/html' });
      const textBlob = new Blob([plainTextContent], { type: 'text/plain' });
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': htmlBlob,
          'text/plain': textBlob,
        }),
      ]);
      return {
        success: true,
        message: 'Đã sao chép giáo án cho Word thành công! Bạn chỉ cần mở Word và ấn phím Ctrl + V để dán (Bảng biểu và phông chữ được giữ nguyên vẹn).',
      };
    } catch (clipErr) {
      console.warn('Clipboard API write failed, trying fallback DOM method:', clipErr);
    }
  }

  // Phương thức 2: Fallback bằng vùng chọn DOM (ExecCommand copy)
  try {
    const hiddenContainer = document.createElement('div');
    hiddenContainer.setAttribute('contenteditable', 'true');
    hiddenContainer.setAttribute('style', 'position: fixed; left: -9999px; top: 0; opacity: 0; pointer-events: none;');
    hiddenContainer.innerHTML = htmlContent;
    document.body.appendChild(hiddenContainer);

    const range = document.createRange();
    range.selectNodeContents(hiddenContainer);
    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
      selection.addRange(range);
      const successful = document.execCommand('copy');
      selection.removeAllRanges();
      document.body.removeChild(hiddenContainer);

      if (successful) {
        return {
          success: true,
          message: 'Đã sao chép giáo án cho Word thành công! Hãy mở Word và nhấn Ctrl + V để dán.',
        };
      }
    }
    if (document.body.contains(hiddenContainer)) {
      document.body.removeChild(hiddenContainer);
    }
  } catch (domErr) {
    console.warn('DOM copy fallback failed:', domErr);
  }

  // Phương thức 3: Fallback văn bản thuần
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(plainTextContent);
      return {
        success: true,
        message: 'Đã sao chép văn bản giáo án! Bạn hãy mở Word và nhấn Ctrl + V để dán.',
      };
    }
  } catch (textErr) {
    console.error('All clipboard operations failed:', textErr);
  }

  return {
    success: false,
    message: 'Không thể truy cập khay nhớ tạm. Vui lòng bấm nút TẢI WORD (.docx) để lấy file trực tiếp.',
  };
};
