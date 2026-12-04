import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  Header,
  Footer,
  PageNumber,
} from 'docx';
import { LessonPlan, EducationGoal5Domains, YearlyPlan, MonthlyPlan, WeeklyPlan, DailyPlan, AppSettings } from '../types';
import { deriveIntegratedContent, cleanProcedureQuotes, splitMergedItems, normalizeVietnameseText, isNhaTreAgeGroup, isPhysicalEducationLesson, isFineMotorPhysicalEducationLesson, formatFineMotorSubtitle, isGrossMotorMovementPELesson, parseGrossMotorLessonTitle, mapPhysicalEducationStepTitle, STANDARD_5_STEPS, validateLessonPlanProcedure, sanitizeLessonPlanProcedure } from './integrationHelper';
import { isPilot2026Lesson, resolvePilot2026ActivitySpec } from './pilot2026Prompt';
import { getLopGhepDomainTitle, filterLopGhepPlanByAges } from './lopGhepPedagogy';

export const exportLessonPlanToDocx = async (lessonInput: LessonPlan, settings?: AppSettings) => {
  // Chuẩn hóa và làm sạch toàn bộ giáo án bảo đảm 100% đúng chuẩn 5 bước
  const lesson = sanitizeLessonPlanProcedure(
    lessonInput.ageGroup === 'lop-ghep'
      ? filterLopGhepPlanByAges(lessonInput, lessonInput.ghepType)
      : lessonInput
  );

  // Tự động kiểm tra đủ 5 bước, đúng thứ tự, không trùng hoặc mất tên trước khi xuất Word
  const validation = validateLessonPlanProcedure(lesson);
  if (!validation.valid) {
    const errorDetails = validation.errors.map(err => `- ${err}`).join('\n');
    throw new Error(`Không thể xuất giáo án lỗi sang Word vì chưa đạt chuẩn 5 bước quy định:\n${errorDetails}\nVui lòng kiểm tra và hoàn thiện đủ 5 bước trước khi xuất.`);
  }
  const schoolName = settings?.schoolName || lesson.schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN';
  const locationName = settings?.locationName || lesson.locationName || 'XÃ DÀO SAN';
  const fontFamily = 'Times New Roman';
  const fontSizeHalfPt = 28; // 14pt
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
  const isGhep = lesson.ageGroup === 'lop-ghep';
  const isPilot2026 = isPilot2026Lesson(lesson);
  const isSteam = lesson.planFormat === 'theo-du-an';
  const steamModel = lesson.steamModel || (lesson.procedure.steps.some(s => s.stepTitle.startsWith('*E')) ? '5E' : 'EDP');

  // Helper paragraph creator
  const createP = (text: string, options: { bold?: boolean; italic?: boolean; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; size?: number; spaceAfter?: number; spaceBefore?: number; indent?: number } = {}) => {
    return new Paragraph({
      alignment: options.align || AlignmentType.LEFT,
      indent: options.indent ? { left: options.indent } : undefined,
      spacing: { line: 312, after: options.spaceAfter ?? 100, before: options.spaceBefore ?? 0 }, // line spacing 1.3
      children: [
        new TextRun({
          text: normalizeVietnameseText(text),
          font: fontFamily,
          bold: options.bold ?? false,
          italics: options.italic ?? false,
          size: options.size ?? fontSizeHalfPt,
        }),
      ],
    });
  };

  // Helper to expand an array of strings into multiple paragraphs
  const createExpandedParagraphs = (items: string[], defaultSize = 26) => {
    const paragraphs: Paragraph[] = [];
    items.forEach((raw) => {
      const splitLines = splitMergedItems(raw);
      splitLines.forEach((line) => {
        const trimmed = line.trim();
        const boldHeadingMatch = trimmed.match(/^\*\*(.+?)\*\*$/);
        if (boldHeadingMatch) {
          paragraphs.push(
            new Paragraph({
              spacing: { line: 312, before: 80, after: 50 },
              children: [
                new TextRun({
                  text: normalizeVietnameseText(boldHeadingMatch[1]),
                  font: fontFamily,
                  bold: true,
                  size: defaultSize,
                }),
              ],
            })
          );
          return;
        }
        const cleanedLine = line.replace(/\*\*(.+?)\*\*/g, '$1');
        const isNumbered = /^(?:\d+\.|\d+\)|\b[a-d]\.|\b[a-d]\))\s+/.test(cleanedLine);
        const hasBullet = cleanedLine.startsWith('-') || cleanedLine.startsWith('+') || cleanedLine.startsWith('•');
        const formatted = hasBullet || isNumbered ? cleanedLine : `- ${cleanedLine}`;
        paragraphs.push(
          new Paragraph({
            spacing: { line: 312, after: 70 },
            indent: isNumbered ? { left: 280 } : undefined,
            children: [
              new TextRun({
                text: formatted,
                font: fontFamily,
                size: defaultSize,
              }),
            ],
          })
        );
      });
    });
    return paragraphs;
  };

  // Create Table Rows for the 2-column procedure table
  const tableRows: TableRow[] = [];

  const borderDefinition = {
    style: BorderStyle.SINGLE,
    size: 6,
    color: '000000',
  };

  const noBorder = {
    style: BorderStyle.NONE,
    size: 0,
    color: 'auto',
  };

  // Table Header Row
  tableRows.push(
    new TableRow({
      tableHeader: true,
      children: [
        new TableCell({
          width: { size: 50, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 140, bottom: 140, left: 180, right: 180 },
          borders: {
            top: borderDefinition,
            bottom: borderDefinition,
            left: borderDefinition,
            right: borderDefinition,
          },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { line: 312, after: 60 },
              children: [
                new TextRun({
                  text: 'Hoạt động của cô',
                  font: fontFamily,
                  bold: true,
                  size: 26,
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          width: { size: 50, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 140, bottom: 140, left: 180, right: 180 },
          borders: {
            top: borderDefinition,
            bottom: borderDefinition,
            left: borderDefinition,
            right: borderDefinition,
          },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { line: 312, after: 60 },
              children: [
                new TextRun({
                  text: 'Hoạt động của trẻ',
                  font: fontFamily,
                  bold: true,
                  size: 26,
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );

  // Table step rows: 2 cột dọc không có dòng kẻ ngang giữa các đoạn
  lesson.procedure.steps.forEach((step, idx) => {
    const isLast = idx === lesson.procedure.steps.length - 1;
    const stepNumber = step.stepNumber || idx + 1;
    const stepTitle = isPE
      ? mapPhysicalEducationStepTitle(stepNumber, step.stepTitle, lesson)
      : (isGhep
        ? (step.stepTitle || `Bước ${stepNumber}`)
        : (isSteam
          ? (step.stepTitle || `Bước ${stepNumber}`)
          : (STANDARD_5_STEPS[idx] || step.stepTitle || `Bước ${stepNumber}`)));

    // Step title and teacher activity inside teacher column
    const teacherColParagraphs = [
      new Paragraph({
        spacing: { line: 312, before: idx > 0 ? 140 : 0, after: 100 },
        children: [
          new TextRun({
            text: normalizeVietnameseText(stepTitle),
            font: fontFamily,
            bold: true,
            size: 26,
          }),
        ],
      }),
      ...createExpandedParagraphs(step.teacherActivity, 26),
    ];

    const childrenColParagraphs = [
      ...createExpandedParagraphs(step.childrenActivity, 26),
    ];

    tableRows.push(
      new TableRow({
        children: [
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            margins: { top: 140, bottom: 140, left: 180, right: 180 },
            borders: {
              top: noBorder,
              bottom: isLast ? borderDefinition : noBorder,
              left: borderDefinition,
              right: borderDefinition,
            },
            children: teacherColParagraphs,
          }),
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            margins: { top: 140, bottom: 140, left: 180, right: 180 },
            borders: {
              top: noBorder,
              bottom: isLast ? borderDefinition : noBorder,
              left: borderDefinition,
              right: borderDefinition,
            },
            children: childrenColParagraphs,
          }),
        ],
      })
    );
  });

  const procedureTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: borderDefinition,
      bottom: borderDefinition,
      left: borderDefinition,
      right: borderDefinition,
      insideHorizontal: noBorder,
      insideVertical: borderDefinition,
    },
    rows: tableRows,
  });

  // Section 1: Objectives paragraphs
  let objectivesParagraphs: Paragraph[] = [];

  if (isSteam && steamModel === '5E') {
    objectivesParagraphs = [
      createP('I. MỤC ĐÍCH - YÊU CẦU', { bold: true, size: 28, spaceAfter: 60 }),
      createP('S- Khoa học:', { bold: true, size: 26, spaceAfter: 30 }),
      ...createExpandedParagraphs(
        lesson.objectives.steam5E?.science || lesson.objectives.knowledge || [
          `- Trẻ biết tên bài thơ/hoạt động "${lesson.lessonName}".`,
          `- Trẻ nắm được nội dung bài thơ/hoạt động, biết trả lời các câu hỏi đàm thoại.`
        ],
        26
      ),
      createP('T- Công nghệ:', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(
        lesson.objectives.steam5E?.technology || [
          `- Máy tính, ti vi, slide trình chiếu.`,
          `- Trẻ biết sử dụng những bức tranh nhỏ để ghép lại thành bức tranh cụ thể.`
        ],
        26
      ),
      createP('E- Kỹ thuật:', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(
        lesson.objectives.steam5E?.engineering || lesson.objectives.skills || [
          `- Trẻ có kỹ năng trả lời câu hỏi rõ ràng, mạch lạc, nói đủ câu, đúng nội dung bài học "${lesson.lessonName}".`,
          `- Trẻ có kỹ năng thể hiện diễn cảm nội dung bài học.`,
          `- Rèn kỹ năng chú ý, ghi nhớ, phát triển vốn từ và cách phát âm cho trẻ. Phát triển khả năng chú ý, tưởng tượng của trẻ.`
        ],
        26
      ),
      createP('A- Nghệ thuật:', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(
        lesson.objectives.steam5E?.art || lesson.objectives.qualities || [
          `- Trẻ hứng thú tham gia vào giờ học, vâng lời cô giáo.`,
          `- Trẻ yêu thương trường lớp, biết mời ông bà cha mẹ, biết nhường nhịn em bé và biết giữ gìn vệ sinh.`
        ],
        26
      ),
    ];
    if (lesson.objectives.steam5E?.math && lesson.objectives.steam5E.math.length > 0) {
      objectivesParagraphs.push(
        createP('M- Toán học:', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
        ...createExpandedParagraphs(lesson.objectives.steam5E.math, 26)
      );
    }
  } else if (isSteam && steamModel === 'EDP') {
    objectivesParagraphs = [
      createP('1. Kiến thức', { bold: true, size: 26, spaceAfter: 30 }),
      ...createExpandedParagraphs(
        lesson.objectives.steamEDP?.knowledge ? [
          ...(lesson.objectives.steamEDP.knowledge.science || []),
          ...(lesson.objectives.steamEDP.knowledge.technology || []),
          ...(lesson.objectives.steamEDP.knowledge.engineering || []),
          ...(lesson.objectives.steamEDP.knowledge.art || []),
          ...(lesson.objectives.steamEDP.knowledge.math || [])
        ] : (lesson.objectives.knowledge || []),
        26
      ),
      createP('2. Kỹ năng:', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(lesson.objectives.steamEDP?.skills || lesson.objectives.skills || [], 26),
      createP('3. Thái độ:', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(lesson.objectives.steamEDP?.attitudes || lesson.objectives.qualities || [], 26),
    ];
  } else if (isFineMotorPE) {
    const fmKnowledge =
      lesson.objectives.knowledge && lesson.objectives.knowledge.length > 0
        ? lesson.objectives.knowledge
        : [`- Trẻ biết tên hoạt động "${lesson.lessonName}", nhận biết đồ dùng và hiểu cách thực hiện an toàn.`];
    const fmSkills =
      lesson.objectives.skills && lesson.objectives.skills.length > 0
        ? lesson.objectives.skills
        : (lesson.objectives.domainCompetencies || []);
    objectivesParagraphs = [
      createP('I. MỤC TIÊU', { bold: true, size: 28, spaceAfter: 60 }),
      createP('1. Kiến thức', { bold: true, size: 26, spaceAfter: 30 }),
      ...createExpandedParagraphs(fmKnowledge, 26),
      createP('2. Kỹ năng', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(fmSkills, 26),
      createP('3. Năng lực', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(lesson.objectives.competencies || [], 26),
      createP('4. Phẩm chất', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(lesson.objectives.qualities || [], 26),
    ];
  } else if (isGrossMotorPE) {
    const gmItems =
      lesson.objectives.items && lesson.objectives.items.length > 0
        ? lesson.objectives.items
        : [
            ...(lesson.objectives.knowledge?.slice(0, 1) || []),
            ...(lesson.objectives.skills?.slice(0, 1) || []),
            ...(lesson.objectives.qualities?.slice(0, 1) || []),
          ];
    objectivesParagraphs = [
      createP('I. Mục tiêu', { bold: true, size: 28, spaceAfter: 60 }),
      ...createExpandedParagraphs(
        gmItems.map((it) => (it.trim().startsWith('+') ? it.trim() : `+ ${it.replace(/^[-+•]\s*/, '').trim()}`)),
        26
      ),
    ];
  } else {
    objectivesParagraphs = [
      createP(isGhep ? 'I. MỤC TIÊU' : 'I. MỤC TIÊU', { bold: true, size: 28, spaceAfter: 60 }),
      createP('1. Kiến thức', { bold: true, size: 26, spaceAfter: 30 }),
      ...createExpandedParagraphs(
        (() => {
          if (lesson.objectives.knowledge && lesson.objectives.knowledge.length > 0) {
            return lesson.objectives.knowledge;
          }
          return [
            `- Trẻ nhận biết, hiểu và gọi tên chính xác nội dung bài học "${lesson.lessonName}".`,
            `- Trẻ nắm được đặc điểm, bản chất và quy trình cơ bản của bài học thông qua trải nghiệm thực tế.`
          ];
        })(),
        26
      ),
      createP('2. Kỹ năng', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(
        (() => {
          if (lesson.objectives.skills && lesson.objectives.skills.length > 0) {
            return lesson.objectives.skills;
          }
          return [
            `- Rèn luyện kỹ năng quan sát, lắng nghe, thao tác và thực hành thuần thục bài học "${lesson.lessonName}".`,
            `- Phát triển vận động tinh, khả năng phối hợp các giác quan và kỹ năng diễn đạt ngôn ngữ rõ ràng.`
          ];
        })(),
        26
      ),
      createP('3. Phẩm chất (4 phẩm chất)', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(
        (lesson.objectives.qualities && lesson.objectives.qualities.length > 0)
          ? lesson.objectives.qualities
          : [
              `- Yêu thương: Trẻ biết yêu quý, trân trọng đối tượng trong bài học "${lesson.lessonName}", biết chia sẻ và giúp đỡ bạn bè.`,
              `- Tự tin: Mạnh dạn tham gia hoạt động, hào hứng phát biểu và bộc lộ suy nghĩ về bài học "${lesson.lessonName}".`,
              `- Trách nhiệm: Có ý thức giữ gìn đồ dùng, học liệu, kiên trì hoàn thành nhiệm vụ trong giờ học "${lesson.lessonName}".`,
              `- Trung thực: Thật thà trong vui chơi và học tập bài học "${lesson.lessonName}", tôn trọng quy định chung của lớp.`
            ],
        26
      ),
      createP('4. Năng lực (5 năng lực)', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(
        (lesson.objectives.competencies && lesson.objectives.competencies.length > 0)
          ? lesson.objectives.competencies
          : [
              `- Năng lực tự chủ và tự học: Tự giác chuẩn bị đồ dùng, chủ động tham gia và hoàn thành hoạt động "${lesson.lessonName}".`,
              `- Năng lực giao tiếp: Sử dụng ngôn ngữ mạch lạc, rõ ràng để chia sẻ, đối thoại và trả lời câu hỏi về "${lesson.lessonName}".`,
              `- Năng lực hợp tác: Biết làm việc theo nhóm, phối hợp cùng bạn và anh chị lớn giúp đỡ em nhỏ trong bài học "${lesson.lessonName}".`,
              `- Năng lực giải quyết vấn đề và sáng tạo: Linh hoạt xử lý các tình huống và thể hiện ý tưởng sáng tạo độc đáo khi thực hành "${lesson.lessonName}".`,
              `- Năng lực thích ứng: Hòa nhập nhanh với nề nếp lớp học và linh hoạt thích ứng với các hoạt động.`
            ],
        26
      ),
    ];

    if (!isGhep) {
      objectivesParagraphs.push(
        createP('- Tăng cường tiếng Việt', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
        ...createExpandedParagraphs(
          (lesson.objectives.vietnameseEnhancement && lesson.objectives.vietnameseEnhancement.length > 0)
            ? lesson.objectives.vietnameseEnhancement
            : [
                `- Hướng dẫn trẻ phát âm chuẩn xác, rõ ràng các từ ngữ, câu ngắn liên quan đến bài học "${lesson.lessonName}".`,
                `- Rèn cho trẻ thói quen nói đủ câu, diễn đạt tự tin, mạch lạc khi trả lời cô và giao tiếp với bạn.`
              ],
          26
        )
      );
    }
  }

  if (lesson.objectives.yccdCodes && lesson.objectives.yccdCodes.length > 0) {
    objectivesParagraphs.push(
      createP(`(Mã YCCĐ tham chiếu: ${lesson.objectives.yccdCodes.join(', ')})`, { italic: true, size: 22, spaceBefore: 40 })
    );
  }

  // Section 2: Preparation paragraphs
  let preparationParagraphs: Paragraph[] = [];

  if (isSteam && steamModel === 'EDP') {
    preparationParagraphs = [
      createP('II. Chuẩn bị:', { bold: true, size: 28, spaceAfter: 60, spaceBefore: 100 }),
      createP(`- Không gian tổ chức: ${lesson.preparation?.location ? lesson.preparation.location.replace(/^-\s*(không gian tổ chức:\s*)?/i, '') : 'Ngoài lớp học sạch sẽ, thoáng mát.'}`, { size: 26 }),
      createP('- Đồ dùng phương tiện:', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 30 }),
      createP('* Đồ dùng của cô.', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 30 }),
      ...createExpandedParagraphs(lesson.preparation.teacherItems, 26),
      createP('* Đồ dùng của trẻ', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 30 }),
      ...createExpandedParagraphs(lesson.preparation.childrenItems, 26),
    ];
  } else if (isSteam) {
    preparationParagraphs = [
      createP('II. CHUẨN BỊ', { bold: true, size: 28, spaceAfter: 60, spaceBefore: 100 }),
      createP('1. Địa điểm', { bold: true, size: 26, spaceAfter: 30 }),
      createP(`- ${lesson.preparation?.location || (steamModel === '5E' ? `Lớp ${lesson.ageGroupLabel} trường Mầm non ${schoolName || 'Yên Lư'}.` : `Lớp học ${lesson.ageGroupLabel} rộng rãi, an toàn, đủ ánh sáng và bàn ghế làm việc nhóm.`)}`, { size: 26 }),
      createP(steamModel === '5E' ? '2. Đồ dùng của cô.' : '2. Đồ dùng của cô', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(lesson.preparation.teacherItems, 26),
      createP(steamModel === '5E' ? '3. Đồ dùng của trẻ.' : '3. Đồ dùng của trẻ', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(lesson.preparation.childrenItems, 26),
    ];
  } else if (isFineMotorPE) {
    const envItems =
      lesson.preparation.environment && lesson.preparation.environment.length > 0
        ? lesson.preparation.environment
        : (lesson.preparation.parentCoordination && lesson.preparation.parentCoordination.length > 0
            ? lesson.preparation.parentCoordination
            : ['- Không gian lớp học sạch sẽ, thoáng mát, đủ ánh sáng; bố trí thảm/bàn phẳng phù hợp độ tuổi.']);
    preparationParagraphs = [
      createP('II. CHUẨN BỊ', { bold: true, size: 28, spaceAfter: 60, spaceBefore: 100 }),
      createP('1. Đồ dùng của cô', { bold: true, size: 26, spaceAfter: 30 }),
      ...createExpandedParagraphs(lesson.preparation.teacherItems, 26),
      createP('2. Đồ dùng của trẻ', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(lesson.preparation.childrenItems, 26),
      createP('3. Môi trường tổ chức', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(envItems, 26),
    ];
  } else if (isGrossMotorPE) {
    preparationParagraphs = [
      createP('II. Chuẩn bị', { bold: true, size: 28, spaceAfter: 60, spaceBefore: 100 }),
      createP('1. Đồ dùng của cô:', { bold: true, size: 26, spaceAfter: 30 }),
      ...createExpandedParagraphs(lesson.preparation.teacherItems, 26),
      createP('2. Đồ dùng của trẻ:', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(lesson.preparation.childrenItems, 26),
    ];
  } else {
    preparationParagraphs = [
      createP('II. CHUẨN BỊ', { bold: true, size: 28, spaceAfter: 60, spaceBefore: 100 }),
      createP('1. Chuẩn bị của cô', { bold: true, size: 26, spaceAfter: 30 }),
      ...createExpandedParagraphs(lesson.preparation.teacherItems, 26),
      createP('2. Chuẩn bị của trẻ', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(lesson.preparation.childrenItems, 26),
      createP(
        isGhep || isPE
          ? '3. Chuẩn bị của phụ huynh'
          : '3. Chuẩn bị của phụ huynh (chỉ ghi nội dung thực sự cần; nếu không cần ghi “Không yêu cầu”)',
        { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }
      ),
      ...createExpandedParagraphs(
        (lesson.preparation.parentCoordination && lesson.preparation.parentCoordination.length > 0)
          ? lesson.preparation.parentCoordination
          : ['- Không yêu cầu'],
        26
      )
    ];
  }

  // Section 4: Evaluation Notes (IV. ĐÁNH GIÁ / NHẬN XÉT SAU HOẠT ĐỘNG)
  const defaultDottedEvaluation = [
    '- Trẻ đạt tốt: ......................................................................................................................................................',
    '- Trẻ cần hỗ trợ thêm: ..........................................................................................................................................',
    '- Nội dung cần điều chỉnh: ....................................................................................................................................',
    '- Tình huống phát sinh: ........................................................................................................................................'
  ];

  const filteredNotes = (lesson.evaluationNotes || []).filter(
    (n) => !n.toLowerCase().includes('iv. đánh giá') && !n.toLowerCase().includes('iv. nhận xét')
  );

  const finalEvaluationNotes = filteredNotes.length > 0
    ? filteredNotes.map((note) => {
        if (note.includes('Trẻ đạt tốt:') && !note.includes('....')) {
          return '- Trẻ đạt tốt: ......................................................................................................................................................';
        }
        if (note.includes('Trẻ cần hỗ trợ thêm:') && !note.includes('....')) {
          return '- Trẻ cần hỗ trợ thêm: ..........................................................................................................................................';
        }
        if (note.includes('Nội dung cần điều chỉnh:') && !note.includes('....')) {
          return '- Nội dung cần điều chỉnh: ....................................................................................................................................';
        }
        if (note.includes('Tình huống phát sinh:') && !note.includes('....')) {
          return '- Tình huống phát sinh: ........................................................................................................................................';
        }
        return note.startsWith('-') ? note : `- ${note}`;
      })
    : defaultDottedEvaluation;

  const evaluationParagraphs = [
    createP('IV. ĐÁNH GIÁ / NHẬN XÉT SAU HOẠT ĐỘNG', { bold: true, size: 28, spaceAfter: 60, spaceBefore: 120 }),
    ...finalEvaluationNotes.map((it) => createP(it, { size: 26, italic: true })),
  ];

  const pilot2026Children: (Paragraph | Table)[] = [];
  if (isPilot2026) {
    const spec = resolvePilot2026ActivitySpec(lesson);
    const fieldLabel = lesson.pilotFieldLabel || spec.fieldLabel;
    const headerLines =
      lesson.pilotHeaderLines && lesson.pilotHeaderLines.length > 0
        ? lesson.pilotHeaderLines
        : spec.headerLines;

    pilot2026Children.push(
      createP(`LĨNH VỰC: ${fieldLabel.toUpperCase()}`, {
        bold: true,
        align: AlignmentType.CENTER,
        size: 30,
        spaceAfter: 60,
      }),
      ...headerLines.map((hLine) =>
        createP(hLine, {
          bold: true,
          align: AlignmentType.CENTER,
          size: 28,
          spaceAfter: 60,
        })
      ),
      createP(`Độ tuổi: ${lesson.ageGroupLabel} | Thời gian: ${lesson.duration}`, {
        bold: true,
        align: AlignmentType.CENTER,
        size: 26,
        spaceAfter: 160,
      }),
      createP('I. MỤC TIÊU', { bold: true, size: 28, spaceAfter: 60 }),
      createP('1. Kiến thức', { bold: true, size: 26, spaceAfter: 30 }),
      ...createExpandedParagraphs(lesson.objectives.knowledge || [], 26),
      createP('2. Kỹ năng', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(lesson.objectives.skills || [], 26),
      createP('3. Phẩm chất', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(lesson.objectives.qualities || [], 26),
      createP('4. Năng lực', { bold: true, size: 26, spaceAfter: 30, spaceBefore: 60 }),
      ...createExpandedParagraphs(lesson.objectives.competencies || [], 26)
    );

    if (lesson.objectives.yccdCodes && lesson.objectives.yccdCodes.length > 0) {
      pilot2026Children.push(
        createP(`Yêu cầu cần đạt: ${lesson.objectives.yccdCodes.join(', ')}`, {
          italic: true,
          size: 24,
          spaceBefore: 40,
          spaceAfter: 60,
        })
      );
    }

    pilot2026Children.push(
      createP('II. CHUẨN BỊ', { bold: true, size: 28, spaceBefore: 120, spaceAfter: 60 }),
      createP('1. Của cô:', { bold: true, size: 26, spaceAfter: 30 }),
      ...createExpandedParagraphs(lesson.preparation.teacherItems || [], 26),
      createP('2. Của trẻ:', { bold: true, size: 26, spaceBefore: 60, spaceAfter: 30 }),
      ...createExpandedParagraphs(lesson.preparation.childrenItems || [], 26)
    );

    if (lesson.preparation.environment && lesson.preparation.environment.length > 0) {
      pilot2026Children.push(
        createP('3. Môi trường/không gian:', { bold: true, size: 26, spaceBefore: 60, spaceAfter: 30 }),
        ...createExpandedParagraphs(lesson.preparation.environment, 26)
      );
    }

    pilot2026Children.push(
      createP('III. TIẾN HÀNH HOẠT ĐỘNG', { bold: true, size: 28, spaceBefore: 140, spaceAfter: 80 })
    );

    const makeCellParagraphs = (text: string): Paragraph[] => {
      const rawLines = (text || '')
        .split('\n')
        .map((l) => l.replace(/\*\*(.+?)\*\*/g, '$1').trim())
        .filter(Boolean);
      if (rawLines.length === 0) {
        return [createP('', { size: 26, spaceAfter: 40 })];
      }
      return rawLines.map(
        (line) =>
          new Paragraph({
            spacing: { line: 312, after: 60 },
            children: [
              new TextRun({
                text: normalizeVietnameseText(line),
                font: fontFamily,
                size: 26,
              }),
            ],
          })
      );
    };

    lesson.procedure.steps.forEach((step) => {
      pilot2026Children.push(
        createP(cleanProcedureQuotes(step.stepTitle), {
          bold: true,
          size: 26,
          spaceBefore: 140,
          spaceAfter: 80,
        })
      );

      const rows =
        step.interactions && step.interactions.length > 0
          ? step.interactions
          : Array.from({
              length: Math.max(step.teacherActivity.length, step.childrenActivity.length),
            }).map((_, rIdx) => ({
              teacher: step.teacherActivity[rIdx] || '',
              children: step.childrenActivity[rIdx] || '',
            }));

      const stepTableRows: TableRow[] = [
        new TableRow({
          tableHeader: true,
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              shading: { fill: 'F1F5F9' },
              margins: { top: 120, bottom: 120, left: 160, right: 160 },
              borders: {
                top: borderDefinition,
                bottom: borderDefinition,
                left: borderDefinition,
                right: borderDefinition,
              },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 40 },
                  children: [
                    new TextRun({
                      text: 'Hoạt động của cô',
                      font: fontFamily,
                      bold: true,
                      size: 26,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              shading: { fill: 'F1F5F9' },
              margins: { top: 120, bottom: 120, left: 160, right: 160 },
              borders: {
                top: borderDefinition,
                bottom: borderDefinition,
                left: borderDefinition,
                right: borderDefinition,
              },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 40 },
                  children: [
                    new TextRun({
                      text: 'Hoạt động của trẻ',
                      font: fontFamily,
                      bold: true,
                      size: 26,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        ...rows.map(
          (row) =>
            new TableRow({
              children: [
                new TableCell({
                  width: { size: 50, type: WidthType.PERCENTAGE },
                  margins: { top: 110, bottom: 110, left: 160, right: 160 },
                  borders: {
                    top: borderDefinition,
                    bottom: borderDefinition,
                    left: borderDefinition,
                    right: borderDefinition,
                  },
                  children: makeCellParagraphs(row.teacher),
                }),
                new TableCell({
                  width: { size: 50, type: WidthType.PERCENTAGE },
                  margins: { top: 110, bottom: 110, left: 160, right: 160 },
                  borders: {
                    top: borderDefinition,
                    bottom: borderDefinition,
                    left: borderDefinition,
                    right: borderDefinition,
                  },
                  children: makeCellParagraphs(row.children),
                }),
              ],
            })
        ),
      ];

      pilot2026Children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: {
            top: borderDefinition,
            bottom: borderDefinition,
            left: borderDefinition,
            right: borderDefinition,
            insideHorizontal: borderDefinition,
            insideVertical: borderDefinition,
          },
          rows: stepTableRows,
        })
      );
    });
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1134, // 20mm
              bottom: 1134, // 20mm
              left: 1701, // 30mm
              right: 1134, // 20mm
            },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: fontFamily,
                    size: 24,
                  }),
                ],
              }),
            ],
          }),
        },
        children: isPilot2026
          ? pilot2026Children
          : [
          // Header info
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 280, after: 40 },
            children: [
              new TextRun({
                text: `${schoolName.toUpperCase()} - ${locationName.toUpperCase()}`,
                font: fontFamily,
                bold: true,
                size: 24,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 280, after: 180 },
            children: [
              new TextRun({
                text: '---------------------------------',
                font: fontFamily,
                size: 20,
              }),
            ],
          }),
          ...(isGhep
            ? [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 60 },
                  children: [
                    new TextRun({
                      text: 'HOẠT ĐỘNG CHUNG',
                      font: fontFamily,
                      bold: true,
                      size: 30,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 60 },
                  children: [
                    new TextRun({
                      text: getLopGhepDomainTitle(lesson),
                      font: fontFamily,
                      bold: true,
                      size: 28,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 160 },
                  children: [
                    new TextRun({
                      text: lesson.lessonName.toUpperCase(),
                      font: fontFamily,
                      bold: true,
                      size: 28,
                    }),
                  ],
                }),
              ]
            : isSteam && steamModel === '5E'
            ? [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 80 },
                  children: [
                    new TextRun({
                      text: 'GIÁO ÁN',
                      font: fontFamily,
                      bold: true,
                      size: 32,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 60 },
                  children: [
                    new TextRun({
                      text: `Lĩnh vực: ${lesson.activityTypeLabel}`,
                      font: fontFamily,
                      bold: true,
                      size: 28,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 160 },
                  children: [
                    new TextRun({
                      text: `- ${lesson.lessonName.includes(':') ? lesson.lessonName : (lesson.activityType === 'lam-quen-van-hoc' ? `Thơ: ${lesson.lessonName}` : lesson.lessonName)}`,
                      font: fontFamily,
                      bold: true,
                      size: 28,
                    }),
                  ],
                }),
              ]
            : isSteam && steamModel === 'EDP'
            ? [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 80 },
                  children: [
                    new TextRun({
                      text: 'Hoạt động giáo dục STEAM thiết kế quy trình EDP',
                      font: fontFamily,
                      bold: true,
                      size: 30,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 160 },
                  children: [
                    new TextRun({
                      text: `Tên hoạt động: ${lesson.lessonName.startsWith('Thiết kế') || lesson.lessonName.startsWith('Chế tạo') ? lesson.lessonName : `Thiết kế ${lesson.lessonName}`}`,
                      font: fontFamily,
                      bold: true,
                      size: 28,
                    }),
                  ],
                }),
              ]
            : isFineMotorPE
            ? [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 80 },
                  children: [
                    new TextRun({
                      text: 'GIÁO ÁN PHÁT TRIỂN THỂ CHẤT',
                      font: fontFamily,
                      bold: true,
                      size: 32,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 160 },
                  children: [
                    new TextRun({
                      text: formatFineMotorSubtitle(lesson.lessonName),
                      font: fontFamily,
                      bold: true,
                      size: 28,
                    }),
                  ],
                }),
              ]
            : isGrossMotorPE && gmParsedTitles
            ? [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 60 },
                  children: [
                    new TextRun({
                      text: 'LĨNH VỰC: PHÁT TRIỂN THỂ CHẤT',
                      font: fontFamily,
                      bold: true,
                      size: 30,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: gmParsedTitles.tc ? 60 : 160 },
                  children: [
                    new TextRun({
                      text: `VĐCB: ${gmParsedTitles.vdcb.toUpperCase()}`,
                      font: fontFamily,
                      bold: true,
                      size: 28,
                    }),
                  ],
                }),
                ...(gmParsedTitles.tc
                  ? [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { line: 312, after: 160 },
                        children: [
                          new TextRun({
                            text: `TC: ${gmParsedTitles.tc.toUpperCase()}`,
                            font: fontFamily,
                            bold: true,
                            size: 28,
                          }),
                        ],
                      }),
                    ]
                  : []),
              ]
            : [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 80 },
                  children: [
                    new TextRun({
                      text: 'GIÁO ÁN',
                      font: fontFamily,
                      bold: true,
                      size: 32,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 60 },
                  children: [
                    new TextRun({
                      text: `LĨNH VỰC: ${lesson.activityTypeLabel.toUpperCase()}`,
                      font: fontFamily,
                      bold: true,
                      size: 28,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { line: 312, after: 160 },
                  children: [
                    new TextRun({
                      text: `Đề tài: ${lesson.lessonName}`,
                      font: fontFamily,
                      bold: true,
                      size: 28,
                    }),
                  ],
                }),
              ]),
          // Metadata lines
          createP(`- Độ tuổi: ${lesson.ageGroupLabel}${lesson.ghepType ? ` (${lesson.ghepType})` : ''}`),
          createP(`- Chủ đề lớn: ${lesson.mainTheme || 'Chủ đề năm học'}`),
          createP(`- Chủ đề nhánh: ${lesson.subTheme || 'Chủ đề nhánh'}`),
          createP(`- Thời gian: ${lesson.duration}`),
          ...(isFineMotorPE
            ? [createP(`- Hình thức tổ chức: ${lesson.organizationForm || (isNhaTre ? 'Cá nhân, nhóm nhỏ.' : 'Cả lớp, cá nhân, nhóm nhỏ.')}`)]
            : []),
          createP(`- Giáo viên thực hiện: ${lesson.teacherName}`),
          createP(`- Ngày dạy: ${lesson.teachingDate}`),
          createP(`- Tích hợp: ${deriveIntegratedContent(lesson)}`, { spaceAfter: 160 }),

          // Objectives
          ...objectivesParagraphs,

          // Preparation
          ...preparationParagraphs,

          // Procedure header
          createP(
            isFineMotorPE
              ? 'III. TIẾN TRÌNH THỰC HIỆN'
              : isGrossMotorPE
              ? 'III. Tiến hành hoạt động'
              : (isSteam && steamModel === 'EDP'
                  ? 'III. Tổ chức hoạt động:'
                  : (isSteam ? 'III. CÁCH TIẾN HÀNH' : (isGhep || isPE ? 'III. TIẾN HÀNH' : 'III. TỔ CHỨC HOẠT ĐỘNG'))),
            { bold: true, size: 28, spaceAfter: 100 }
          ),

          // 2-Column Table
          procedureTable,

          new Paragraph({ spacing: { after: 160 }, children: [] }),

          // Evaluation notes (Ẩn mục IV trống cho Thể chất lớp đơn, thay bằng lưu ý An toàn - Hòa nhập UDL - Quan sát quá trình nếu có)
          ...(isPE && !isGhep
            ? [
                ...(lesson.safetyConditions && lesson.safetyConditions.length > 0
                  ? [
                      createP('LƯU Ý BẢO ĐẢM AN TOÀN (Chuyên đề 5 & TT 45/2021):', { bold: true, size: 26, spaceBefore: 80, spaceAfter: 40 }),
                      ...createExpandedParagraphs(lesson.safetyConditions, 24),
                    ]
                  : []),
                ...(lesson.inclusiveAdjustments && lesson.inclusiveAdjustments.length > 0
                  ? [
                      createP('ĐIỀU CHỈNH HÒA NHẬP THEO UDL (Chuyên đề 6):', { bold: true, size: 26, spaceBefore: 80, spaceAfter: 40 }),
                      ...createExpandedParagraphs(lesson.inclusiveAdjustments, 24),
                    ]
                  : []),
                ...(lesson.observationCriteria && lesson.observationCriteria.length > 0
                  ? [
                      createP('TIÊU CHÍ QUAN SÁT – ĐÁNH GIÁ QUÁ TRÌNH:', { bold: true, size: 26, spaceBefore: 80, spaceAfter: 40 }),
                      ...createExpandedParagraphs(lesson.observationCriteria, 24),
                    ]
                  : []),
              ]
            : evaluationParagraphs),

          // Signature Block
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { line: 312, before: 300, after: 60 },
            children: [
              new TextRun({
                text: `${locationName}, ngày ...... tháng ...... năm 20......`,
                font: fontFamily,
                italics: true,
                size: 26,
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: { style: BorderStyle.NONE },
              bottom: { style: BorderStyle.NONE },
              left: { style: BorderStyle.NONE },
              right: { style: BorderStyle.NONE },
              insideHorizontal: { style: BorderStyle.NONE },
              insideVertical: { style: BorderStyle.NONE },
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: 'BAN GIÁM HIỆU DUYỆT', font: fontFamily, bold: true, size: 26 }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: 'GIÁO VIÊN SOẠN BÀI', font: fontFamily, bold: true, size: 26 }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 800 },
                        children: [
                          new TextRun({ text: lesson.teacherName, font: fontFamily, bold: true, size: 26 }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const fileName = `Giao_An_${lesson.lessonName.replace(/[^a-zA-Z0-9_\u00C0-\u1EF9]/g, '_')}_${lesson.ageGroup}.docx`;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  return blob;
};

// Export 5 Domains Education Goals to DOCX
export const exportGoalsToDocx = async (goals: EducationGoal5Domains, settings?: AppSettings) => {
  const fontFamily = 'Times New Roman';
  const borderDefinition = { style: BorderStyle.SINGLE, size: 6, color: '475569' };

  const tableRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        new TableCell({
          width: { size: 30, type: WidthType.PERCENTAGE },
          shading: { fill: 'E2E8F0' },
          margins: { top: 120, bottom: 120, left: 150, right: 150 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: 'LĨNH VỰC PHÁT TRIỂN', font: fontFamily, bold: true, size: 26 })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 70, type: WidthType.PERCENTAGE },
          shading: { fill: 'E2E8F0' },
          margins: { top: 120, bottom: 120, left: 150, right: 150 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: 'MỤC TIÊU GIÁO DỤC', font: fontFamily, bold: true, size: 26 })],
            }),
          ],
        }),
      ],
    }),
  ];

  const domains = [
    { title: 'THỂ CHẤT', items: goals.physicalHealthGoals },
    { title: 'TÌNH CẢM – XÃ HỘI', items: goals.socialEmotionalGoals },
    { title: 'NGÔN NGỮ', items: goals.languageGoals },
    { title: 'NHẬN THỨC', items: goals.cognitiveGoals },
    { title: 'NGHỆ THUẬT', items: goals.artisticGoals },
  ];

  domains.forEach((d) => {
    tableRows.push(
      new TableRow({
        children: [
          new TableCell({
            width: { size: 30, type: WidthType.PERCENTAGE },
            margins: { top: 120, bottom: 120, left: 150, right: 150 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: d.title, font: fontFamily, bold: true, size: 26 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 70, type: WidthType.PERCENTAGE },
            margins: { top: 120, bottom: 120, left: 150, right: 150 },
            children: d.items.map(
              (it) =>
                new Paragraph({
                  spacing: { line: 312, after: 80 },
                  children: [new TextRun({ text: it.startsWith('-') ? it : `- ${it}`, font: fontFamily, size: 26 })],
                })
            ),
          }),
        ],
      })
    );
  });

  const table = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: borderDefinition,
      bottom: borderDefinition,
      left: borderDefinition,
      right: borderDefinition,
      insideHorizontal: borderDefinition,
      insideVertical: borderDefinition,
    },
    rows: tableRows,
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1134, bottom: 1134, left: 1701, right: 1134 },
          },
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 312, after: 80 },
            children: [
              new TextRun({
                text: `BẢNG MỤC TIÊU GIÁO DỤC 5 LĨNH VỰC - ${goals.ageGroupLabel.toUpperCase()}`,
                font: fontFamily,
                bold: true,
                size: 30,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 312, after: 150 },
            children: [
              new TextRun({
                text: goals.themeName ? `Chủ đề: ${goals.themeName}` : 'Khung mục tiêu chuẩn QĐ 388/QĐ-BGDĐT',
                font: fontFamily,
                italics: true,
                size: 26,
              }),
            ],
          }),
          table,
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Muc_Tieu_5_Linh_Vuc_${goals.ageGroup}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const exportWeeklyPlanToDocx = async (plan: WeeklyPlan, settings?: AppSettings) => {
  const fontFamily = 'Times New Roman';
  const schoolName = settings?.schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN';
  const locationName = settings?.locationName || 'XÃ DÀO SAN';
  const borderDef = { style: BorderStyle.SINGLE, size: 6, color: '334155' };

  // Timetable rows
  const tableRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        new TableCell({
          width: { size: 16, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 100, bottom: 100, left: 120, right: 120 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'GIỜ SINH HOẠT', font: fontFamily, bold: true, size: 24 })] })],
        }),
        new TableCell({
          width: { size: 17, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 100, bottom: 100, left: 120, right: 120 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'THỨ 2', font: fontFamily, bold: true, size: 24 })] })],
        }),
        new TableCell({
          width: { size: 17, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 100, bottom: 100, left: 120, right: 120 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'THỨ 3', font: fontFamily, bold: true, size: 24 })] })],
        }),
        new TableCell({
          width: { size: 17, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 100, bottom: 100, left: 120, right: 120 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'THỨ 4', font: fontFamily, bold: true, size: 24 })] })],
        }),
        new TableCell({
          width: { size: 17, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 100, bottom: 100, left: 120, right: 120 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'THỨ 5', font: fontFamily, bold: true, size: 24 })] })],
        }),
        new TableCell({
          width: { size: 16, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 100, bottom: 100, left: 120, right: 120 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'THỨ 6', font: fontFamily, bold: true, size: 24 })] })],
        }),
      ],
    }),
  ];

  // Helper row builder
  const addRow = (slotName: string, mon: string, tue: string, wed: string, thu: string, fri: string) => {
    tableRows.push(
      new TableRow({
        children: [
          new TableCell({
            width: { size: 16, type: WidthType.PERCENTAGE },
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text: slotName, font: fontFamily, bold: true, size: 24 })] })],
          }),
          new TableCell({
            width: { size: 17, type: WidthType.PERCENTAGE },
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [new Paragraph({ spacing: { line: 280, after: 40 }, children: [new TextRun({ text: mon, font: fontFamily, size: 24 })] })],
          }),
          new TableCell({
            width: { size: 17, type: WidthType.PERCENTAGE },
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [new Paragraph({ spacing: { line: 280, after: 40 }, children: [new TextRun({ text: tue, font: fontFamily, size: 24 })] })],
          }),
          new TableCell({
            width: { size: 17, type: WidthType.PERCENTAGE },
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [new Paragraph({ spacing: { line: 280, after: 40 }, children: [new TextRun({ text: wed, font: fontFamily, size: 24 })] })],
          }),
          new TableCell({
            width: { size: 17, type: WidthType.PERCENTAGE },
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [new Paragraph({ spacing: { line: 280, after: 40 }, children: [new TextRun({ text: thu, font: fontFamily, size: 24 })] })],
          }),
          new TableCell({
            width: { size: 16, type: WidthType.PERCENTAGE },
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [new Paragraph({ spacing: { line: 280, after: 40 }, children: [new TextRun({ text: fri, font: fontFamily, size: 24 })] })],
          }),
        ],
      })
    );
  };

  const addSpannedRow = (slotName: string, content: string) => {
    tableRows.push(
      new TableRow({
        children: [
          new TableCell({
            width: { size: 16, type: WidthType.PERCENTAGE },
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text: slotName, font: fontFamily, bold: true, size: 24 })] })],
          }),
          new TableCell({
            columnSpan: 5,
            width: { size: 84, type: WidthType.PERCENTAGE },
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [new Paragraph({ spacing: { line: 280, after: 40 }, children: [new TextRun({ text: content, font: fontFamily, size: 24 })] })],
          }),
        ],
      })
    );
  };

  // Morning greeting
  if (plan.morningGreeting) {
    addRow(
      'Đón trẻ & Trò chuyện',
      plan.morningGreeting.mon,
      plan.morningGreeting.tue,
      plan.morningGreeting.wed,
      plan.morningGreeting.thu,
      plan.morningGreeting.fri
    );
  }

  // Morning exercise
  if (plan.morningExercise) {
    addSpannedRow('Thể dục sáng', plan.morningExercise);
  }

  // Academic activities
  if (plan.academicActivities) {
    addRow(
      'Hoạt động học',
      plan.academicActivities.mon,
      plan.academicActivities.tue,
      plan.academicActivities.wed,
      plan.academicActivities.thu,
      plan.academicActivities.fri
    );
  }

  // Outdoor activities
  if (plan.outdoorActivities) {
    addRow(
      'Hoạt động ngoài trời',
      plan.outdoorActivities.mon,
      plan.outdoorActivities.tue,
      plan.outdoorActivities.wed,
      plan.outdoorActivities.thu,
      plan.outdoorActivities.fri
    );
  }

  // Corner activities
  if (plan.cornerActivities) {
    const cornerText = [
      plan.cornerActivities.rolePlay,
      plan.cornerActivities.construction,
      plan.cornerActivities.art,
      plan.cornerActivities.booksAndScience,
    ].join('\n');
    addSpannedRow('Hoạt động góc', cornerText);
  }

  // Eating, sleeping, hygiene
  if (plan.eatingSleepingHygiene) {
    addSpannedRow('Ăn - Ngủ - Vệ sinh', plan.eatingSleepingHygiene);
  }

  // Afternoon activities
  if (plan.afternoonActivities) {
    addRow(
      'Sinh hoạt chiều',
      plan.afternoonActivities.mon,
      plan.afternoonActivities.tue,
      plan.afternoonActivities.wed,
      plan.afternoonActivities.thu,
      plan.afternoonActivities.fri
    );
  }

  // Departure activities
  if (plan.departureActivities) {
    addRow(
      'Trả trẻ',
      plan.departureActivities.mon,
      plan.departureActivities.tue,
      plan.departureActivities.wed,
      plan.departureActivities.thu,
      plan.departureActivities.fri
    );
  }

  // Daily observations / Notes
  if (plan.dailyObservations) {
    const obsText = [
      `• Sức khỏe: ${plan.dailyObservations.health}`,
      `• Cảm xúc, thái độ, hành vi: ${plan.dailyObservations.emotionsAndBehaviors}`,
      `• Kiến thức, kỹ năng / Năng lực: ${plan.dailyObservations.skillsAndKnowledge}`,
      plan.dailyObservations.teacherNotesPlaceholder ? `• Ghi chú giáo viên: ${plan.dailyObservations.teacherNotesPlaceholder}` : ''
    ].filter(Boolean).join('\n');
    addSpannedRow('Nhận xét cuối ngày', obsText);
  }

  const table = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: borderDef,
      bottom: borderDef,
      left: borderDef,
      right: borderDef,
      insideHorizontal: borderDef,
      insideVertical: borderDef,
    },
    rows: tableRows,
  });

  const allGoals: Paragraph[] = [];
  if (plan.goals) {
    const pushDomain = (title: string, list: string[]) => {
      allGoals.push(
        new Paragraph({
          spacing: { line: 280, after: 60 },
          children: [new TextRun({ text: `• ${title}:`, font: fontFamily, bold: true, size: 24 })],
        })
      );
      list.forEach((g) => {
        allGoals.push(
          new Paragraph({
            spacing: { line: 280, after: 40 },
            children: [new TextRun({ text: `  ${g.startsWith('-') ? g : `- ${g}`}`, font: fontFamily, size: 24 })],
          })
        );
      });
    };

    pushDomain('1. Thể chất', plan.goals.physical || []);
    pushDomain('2. Tình cảm – Xã hội', plan.goals.socialEmotional || []);
    pushDomain('3. Ngôn ngữ', plan.goals.language || []);
    pushDomain('4. Nhận thức', plan.goals.cognitive || []);
    pushDomain('5. Nghệ thuật', plan.goals.artistic || []);
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1134, bottom: 1134, left: 1417, right: 1134 },
          },
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 280, after: 60 },
            children: [new TextRun({ text: `${schoolName.toUpperCase()} - ${locationName.toUpperCase()}`, font: fontFamily, bold: true, size: 24 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 312, after: 80 },
            children: [new TextRun({ text: `KẾ HOẠCH GIÁO DỤC ${plan.weekName.toUpperCase()}`, font: fontFamily, bold: true, size: 28 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 280, after: 140 },
            children: [new TextRun({ text: `Chủ đề nhánh: ${plan.subTheme} | Thời gian: ${plan.dateRange}`, font: fontFamily, italics: true, size: 24 })],
          }),
          new Paragraph({
            spacing: { line: 280, after: 80 },
            children: [new TextRun({ text: 'I. MỤC TIÊU GIÁO DỤC TRONG TUẦN (CHỌN TỪ MỤC TIÊU THÁNG)', font: fontFamily, bold: true, size: 26 })],
          }),
          ...allGoals,
          new Paragraph({
            spacing: { line: 280, before: 140, after: 80 },
            children: [new TextRun({ text: 'II. THỜI GIAN BIỂU VÀ NỘI DUNG HOẠT ĐỘNG (THỨ 2 - THỨ 6)', font: fontFamily, bold: true, size: 26 })],
          }),
          table,
          ...(plan.evaluationAndAdjustments ? [
            new Paragraph({
              spacing: { line: 280, before: 140, after: 80 },
              children: [new TextRun({ text: 'III. ĐÁNH GIÁ VÀ ĐIỀU CHỈNH KẾ HOẠCH', font: fontFamily, bold: true, size: 26 })],
            }),
            new Paragraph({
              spacing: { line: 280, after: 80 },
              children: [new TextRun({ text: plan.evaluationAndAdjustments, font: fontFamily, size: 24 })],
            }),
          ] : []),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Ke_Hoach_${plan.weekName.replace(/\s+/g, '_')}_${plan.subTheme.replace(/\s+/g, '_')}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const exportYearlyPlanToDocx = async (plan: YearlyPlan, settings?: AppSettings) => {
  const schoolName = settings?.schoolName || plan.schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN';
  const locationName = settings?.locationName || plan.locationName || 'XÃ DÀO SAN';
  const fontFamily = 'Times New Roman';

  // 1. Table for 5 domains goals
  const goalRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        new TableCell({
          width: { size: 25, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: 'LĨNH VỰC', font: fontFamily, bold: true, size: 24 })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 75, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: 'MỤC TIÊU CỤ THỂ THEO YCCĐ & MỨC ĐỘ YÊU CẦU', font: fontFamily, bold: true, size: 24 })],
            }),
          ],
        }),
      ],
    }),
  ];

  plan.domainGoals.forEach((dg) => {
    goalRows.push(
      new TableRow({
        children: [
          new TableCell({
            width: { size: 25, type: WidthType.PERCENTAGE },
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: dg.domainLabel, font: fontFamily, bold: true, size: 24 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 75, type: WidthType.PERCENTAGE },
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: dg.goals.map(
              (g) =>
                new Paragraph({
                  spacing: { line: 280, after: 60 },
                  children: [
                    new TextRun({ text: `[${g.code}] `, font: fontFamily, bold: true, color: '1E3A8A', size: 24 }),
                    new TextRun({ text: g.targetStatement, font: fontFamily, size: 24 }),
                    ...(g.levelExpectation
                      ? [
                          new TextRun({
                            text: ` (Mức độ: ${g.levelExpectation})`,
                            font: fontFamily,
                            italics: true,
                            color: '475569',
                            size: 22,
                          }),
                        ]
                      : []),
                  ],
                })
            ),
          }),
        ],
      })
    );
  });

  const goalsTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
      left: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
      right: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: 'CCCCCC' },
      insideVertical: { style: BorderStyle.SINGLE, size: 2, color: 'CCCCCC' },
    },
    rows: goalRows,
  });

  // 2. Table for 9-month distribution
  const monthRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        new TableCell({
          width: { size: 12, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 100, bottom: 100, left: 100, right: 100 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: 'Tháng', font: fontFamily, bold: true, size: 22 })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 22, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 100, bottom: 100, left: 100, right: 100 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: 'Chủ đề / Dự án', font: fontFamily, bold: true, size: 22 })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 22, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 100, bottom: 100, left: 100, right: 100 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: 'Mục tiêu trọng tâm', font: fontFamily, bold: true, size: 22 })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 24, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 100, bottom: 100, left: 100, right: 100 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: 'Nội dung cốt lõi', font: fontFamily, bold: true, size: 22 })],
            }),
          ],
        }),
        new TableCell({
          width: { size: 20, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 100, bottom: 100, left: 100, right: 100 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: 'Phương pháp & Môi trường', font: fontFamily, bold: true, size: 22 })],
            }),
          ],
        }),
      ],
    }),
  ];

  plan.monthlyDistribution.forEach((m) => {
    monthRows.push(
      new TableRow({
        children: [
          new TableCell({
            width: { size: 12, type: WidthType.PERCENTAGE },
            margins: { top: 80, bottom: 80, left: 80, right: 80 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: m.month, font: fontFamily, bold: true, size: 22 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 22, type: WidthType.PERCENTAGE },
            margins: { top: 80, bottom: 80, left: 80, right: 80 },
            children: [
              new Paragraph({
                children: [new TextRun({ text: m.mainTheme, font: fontFamily, bold: true, size: 22 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 22, type: WidthType.PERCENTAGE },
            margins: { top: 80, bottom: 80, left: 80, right: 80 },
            children: [
              new Paragraph({
                children: [new TextRun({ text: m.allocatedGoals.join(', '), font: fontFamily, size: 21, color: '1E3A8A' })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 24, type: WidthType.PERCENTAGE },
            margins: { top: 80, bottom: 80, left: 80, right: 80 },
            children: [
              new Paragraph({
                children: [new TextRun({ text: m.coreContent, font: fontFamily, size: 21 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 20, type: WidthType.PERCENTAGE },
            margins: { top: 80, bottom: 80, left: 80, right: 80 },
            children: [
              new Paragraph({
                children: [new TextRun({ text: m.methodAndEnvironment, font: fontFamily, size: 21 })],
              }),
            ],
          }),
        ],
      })
    );
  });

  const monthTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
      left: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
      right: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: 'CCCCCC' },
      insideVertical: { style: BorderStyle.SINGLE, size: 2, color: 'CCCCCC' },
    },
    rows: monthRows,
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1134, bottom: 1134, left: 1417, right: 1134 },
          },
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 280, after: 60 },
            children: [new TextRun({ text: `${schoolName.toUpperCase()} - ${locationName.toUpperCase()}`, font: fontFamily, bold: true, size: 24 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 312, after: 60 },
            children: [new TextRun({ text: `KẾ HOẠCH GIÁO DỤC NĂM HỌC ${plan.schoolYear}`, font: fontFamily, bold: true, size: 30 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 280, after: 140 },
            children: [new TextRun({ text: `Độ tuổi: ${plan.ageGroupLabel}`, font: fontFamily, bold: true, italics: true, size: 24 })],
          }),

          // I. Căn cứ
          new Paragraph({
            spacing: { line: 280, after: 80 },
            children: [new TextRun({ text: 'I. CĂN CỨ XÂY DỰNG KẾ HOẠCH', font: fontFamily, bold: true, size: 26 })],
          }),
          ...plan.legalBases.map(
            (b) =>
              new Paragraph({
                spacing: { line: 280, after: 60 },
                children: [new TextRun({ text: b, font: fontFamily, size: 24 })],
              })
          ),

          // II. Tình hình
          new Paragraph({
            spacing: { line: 280, before: 120, after: 80 },
            children: [new TextRun({ text: 'II. ĐẶC ĐIỂM TÌNH HÌNH', font: fontFamily, bold: true, size: 26 })],
          }),
          new Paragraph({
            spacing: { line: 280, after: 60 },
            children: [
              new TextRun({ text: '1. Đặc điểm trẻ: ', font: fontFamily, bold: true, size: 24 }),
              new TextRun({ text: plan.currentSituation.childCharacteristics.join(' '), font: fontFamily, size: 24 }),
            ],
          }),
          new Paragraph({
            spacing: { line: 280, after: 60 },
            children: [
              new TextRun({ text: '2. Đội ngũ giáo viên: ', font: fontFamily, bold: true, size: 24 }),
              new TextRun({ text: plan.currentSituation.teachingStaff.join(' '), font: fontFamily, size: 24 }),
            ],
          }),
          new Paragraph({
            spacing: { line: 280, after: 60 },
            children: [
              new TextRun({ text: '3. Cơ sở vật chất: ', font: fontFamily, bold: true, size: 24 }),
              new TextRun({ text: plan.currentSituation.facilities.join(' '), font: fontFamily, size: 24 }),
            ],
          }),
          new Paragraph({
            spacing: { line: 280, after: 60 },
            children: [
              new TextRun({ text: '4. Thuận lợi: ', font: fontFamily, bold: true, size: 24 }),
              new TextRun({ text: plan.currentSituation.advantages.join(' '), font: fontFamily, size: 24 }),
            ],
          }),
          new Paragraph({
            spacing: { line: 280, after: 60 },
            children: [
              new TextRun({ text: '5. Khó khăn: ', font: fontFamily, bold: true, size: 24 }),
              new TextRun({ text: plan.currentSituation.difficulties.join(' '), font: fontFamily, size: 24 }),
            ],
          }),

          // III. Mục tiêu 5 lĩnh vực
          new Paragraph({
            spacing: { line: 280, before: 140, after: 80 },
            children: [new TextRun({ text: 'III. MỤC TIÊU GIÁO DỤC NĂM HỌC (5 LĨNH VỰC THEO YCCĐ)', font: fontFamily, bold: true, size: 26 })],
          }),
          goalsTable,

          // IV. Phân bổ 9 tháng
          new Paragraph({
            spacing: { line: 280, before: 160, after: 80 },
            children: [new TextRun({ text: 'IV. DỰ KIẾN PHÂN BỔ NỘI DUNG VÀO 9 THÁNG TRONG NĂM HỌC', font: fontFamily, bold: true, size: 26 })],
          }),
          monthTable,

          // V. Tổ chức thực hiện (nếu có)
          ...(plan.implementation
            ? [
                new Paragraph({
                  spacing: { line: 280, before: 160, after: 80 },
                  children: [new TextRun({ text: 'V. TỔ CHỨC THỰC HIỆN', font: fontFamily, bold: true, size: 26 })],
                }),
                new Paragraph({
                  spacing: { line: 280, after: 60 },
                  children: [
                    new TextRun({ text: '1. Ban Giám hiệu (Hiệu trưởng / Phó Hiệu trưởng): ', font: fontFamily, bold: true, size: 24 }),
                    new TextRun({ text: [...(plan.implementation.principal || []), ...(plan.implementation.vicePrincipal || [])].join(' '), font: fontFamily, size: 24 }),
                  ],
                }),
                new Paragraph({
                  spacing: { line: 280, after: 60 },
                  children: [
                    new TextRun({ text: '2. Tổ chuyên môn: ', font: fontFamily, bold: true, size: 24 }),
                    new TextRun({ text: (plan.implementation.subjectGroup || []).join(' '), font: fontFamily, size: 24 }),
                  ],
                }),
                new Paragraph({
                  spacing: { line: 280, after: 60 },
                  children: [
                    new TextRun({ text: '3. Giáo viên phụ trách lớp: ', font: fontFamily, bold: true, size: 24 }),
                    new TextRun({ text: (plan.implementation.teacher || []).join(' '), font: fontFamily, size: 24 }),
                  ],
                }),
                new Paragraph({
                  spacing: { line: 280, after: 60 },
                  children: [
                    new TextRun({ text: '4. Phối hợp với cha mẹ và cộng đồng: ', font: fontFamily, bold: true, size: 24 }),
                    new TextRun({ text: (plan.implementation.parentsAndCommunity || []).join(' '), font: fontFamily, size: 24 }),
                  ],
                }),
              ]
            : []),

          // VI. Đánh giá kế hoạch (nếu có)
          ...(plan.evaluation && plan.evaluation.length > 0
            ? [
                new Paragraph({
                  spacing: { line: 280, before: 160, after: 80 },
                  children: [new TextRun({ text: 'VI. ĐÁNH GIÁ THỰC HIỆN KẾ HOẠCH', font: fontFamily, bold: true, size: 26 })],
                }),
                ...plan.evaluation.map(
                  (ev) =>
                    new Paragraph({
                      spacing: { line: 280, after: 60 },
                      children: [new TextRun({ text: `- ${ev}`, font: fontFamily, size: 24 })],
                    })
                ),
              ]
            : []),

          // Chữ ký
          new Paragraph({
            spacing: { line: 280, before: 200, after: 60 },
            alignment: AlignmentType.RIGHT,
            children: [new TextRun({ text: `${locationName}, ngày ...... tháng ...... năm 20......`, font: fontFamily, italics: true, size: 24 })],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: { style: BorderStyle.NONE },
              bottom: { style: BorderStyle.NONE },
              left: { style: BorderStyle.NONE },
              right: { style: BorderStyle.NONE },
              insideHorizontal: { style: BorderStyle.NONE },
              insideVertical: { style: BorderStyle.NONE },
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: 'HIỆU TRƯỞNG DUYỆT', font: fontFamily, bold: true, size: 24 })],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: 'NGƯỜI LẬP KẾ HOẠCH', font: fontFamily, bold: true, size: 24 })],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Ke_Hoach_Nam_${plan.schoolYear.replace(/\s+/g, '_')}_${plan.ageGroupLabel.replace(/\s+/g, '_')}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const exportMonthlyPlanToDocx = async (plan: MonthlyPlan, settings?: AppSettings) => {
  const fontFamily = 'Times New Roman';
  const schoolName = settings?.schoolName || plan.schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN';
  const locationName = settings?.locationName || plan.locationName || 'XÃ DÀO SAN';
  const teacherName = settings?.principalName ? `GV: ${plan.teacherName || 'Cô giáo'}` : (plan.teacherName || 'Cô giáo');
  const borderDef = { style: BorderStyle.SINGLE, size: 6, color: '334155' };

  // Educational content table rows
  const eduContentRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        new TableCell({
          width: { size: 30, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'LĨNH VỰC GIÁO DỤC', font: fontFamily, bold: true, size: 24 })] })],
        }),
        new TableCell({
          width: { size: 70, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'NỘI DUNG GIÁO DỤC CỤ THỂ THEO CHỦ ĐỀ', font: fontFamily, bold: true, size: 24 })] })],
        }),
      ],
    }),
  ];

  if (plan.educationalContents && plan.educationalContents.length > 0) {
    plan.educationalContents.forEach((item) => {
      eduContentRows.push(
        new TableRow({
          children: [
            new TableCell({
              width: { size: 30, type: WidthType.PERCENTAGE },
              margins: { top: 100, bottom: 100, left: 140, right: 140 },
              children: [new Paragraph({ children: [new TextRun({ text: item.domainLabel, font: fontFamily, bold: true, size: 24 })] })],
            }),
            new TableCell({
              width: { size: 70, type: WidthType.PERCENTAGE },
              margins: { top: 100, bottom: 100, left: 140, right: 140 },
              children: item.items.map(
                (it) =>
                  new Paragraph({
                    spacing: { line: 280, after: 40 },
                    children: [new TextRun({ text: it.startsWith('-') ? it : `- ${it}`, font: fontFamily, size: 24 })],
                  })
              ),
            }),
          ],
        })
      );
    });
  }

  // Weekly Subthemes Table Rows
  const weeklyThemeRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        new TableCell({
          width: { size: 15, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'TUẦN', font: fontFamily, bold: true, size: 24 })] })],
        }),
        new TableCell({
          width: { size: 30, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'TÊN CHỦ ĐỀ NHÁNH', font: fontFamily, bold: true, size: 24 })] })],
        }),
        new TableCell({
          width: { size: 18, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'THỜI GIAN', font: fontFamily, bold: true, size: 24 })] })],
        }),
        new TableCell({
          width: { size: 37, type: WidthType.PERCENTAGE },
          shading: { fill: 'F1F5F9' },
          margins: { top: 120, bottom: 120, left: 140, right: 140 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'NỘI DUNG TRỌNG TÂM & HOẠT ĐỘNG', font: fontFamily, bold: true, size: 24 })] })],
        }),
      ],
    }),
  ];

  if (plan.weeklyThemes && plan.weeklyThemes.length > 0) {
    plan.weeklyThemes.forEach((wt) => {
      weeklyThemeRows.push(
        new TableRow({
          children: [
            new TableCell({
              width: { size: 15, type: WidthType.PERCENTAGE },
              margins: { top: 100, bottom: 100, left: 140, right: 140 },
              children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: wt.week, font: fontFamily, bold: true, size: 24 })] })],
            }),
            new TableCell({
              width: { size: 30, type: WidthType.PERCENTAGE },
              margins: { top: 100, bottom: 100, left: 140, right: 140 },
              children: [new Paragraph({ children: [new TextRun({ text: wt.subTheme, font: fontFamily, bold: true, size: 24 })] })],
            }),
            new TableCell({
              width: { size: 18, type: WidthType.PERCENTAGE },
              margins: { top: 100, bottom: 100, left: 140, right: 140 },
              children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: wt.timeframe, font: fontFamily, size: 24 })] })],
            }),
            new TableCell({
              width: { size: 37, type: WidthType.PERCENTAGE },
              margins: { top: 100, bottom: 100, left: 140, right: 140 },
              children: [
                new Paragraph({ spacing: { line: 280, after: 40 }, children: [new TextRun({ text: wt.focusContent || '', font: fontFamily, size: 24 })] }),
                ...(wt.keyActivities ? [new Paragraph({ spacing: { line: 280, after: 40 }, children: [new TextRun({ text: `* Hoạt động nổi bật: ${wt.keyActivities}`, font: fontFamily, italics: true, size: 24 })] })] : [])
              ],
            }),
          ],
        })
      );
    });
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: (settings?.marginTop ?? 20) * 56.7,
              bottom: (settings?.marginBottom ?? 20) * 56.7,
              left: (settings?.marginLeft ?? 30) * 56.7,
              right: (settings?.marginRight ?? 20) * 56.7,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: `Kế hoạch tháng: ${plan.month} - ${plan.theme} | ${plan.ageGroupLabel || ''}`,
                    font: fontFamily,
                    italics: true,
                    size: 18,
                    color: '64748B',
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'Trang ',
                    font: fontFamily,
                    size: 18,
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: fontFamily,
                    size: 18,
                  }),
                  new TextRun({
                    text: ' / ',
                    font: fontFamily,
                    size: 18,
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    font: fontFamily,
                    size: 18,
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // Header quốc hiệu và trường
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: { style: BorderStyle.NONE },
              bottom: { style: BorderStyle.NONE },
              left: { style: BorderStyle.NONE },
              right: { style: BorderStyle.NONE },
              insideHorizontal: { style: BorderStyle.NONE },
              insideVertical: { style: BorderStyle.NONE },
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 45, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: schoolName.toUpperCase(), font: fontFamily, bold: true, size: 24 })] }),
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: locationName.toUpperCase(), font: fontFamily, size: 24 })] }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 55, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', font: fontFamily, bold: true, size: 24 })] }),
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Độc lập - Tự do - Hạnh phúc', font: fontFamily, bold: true, size: 24 })] }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { after: 150 }, children: [] }),

          // Tiêu đề chính
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 312, after: 60 },
            children: [
              new TextRun({
                text: `KẾ HOẠCH GIÁO DỤC ${plan.month.toUpperCase()}`,
                font: fontFamily,
                bold: true,
                size: 32,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 312, after: 80 },
            children: [
              new TextRun({
                text: `CHỦ ĐỀ: ${plan.theme.toUpperCase()}`,
                font: fontFamily,
                bold: true,
                size: 28,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 312, after: 180 },
            children: [
              new TextRun({
                text: `Độ tuổi: ${plan.ageGroupLabel || plan.ageGroup} | Thời gian: ${plan.duration} | Giáo viên: ${teacherName}`,
                font: fontFamily,
                italics: true,
                size: 26,
              }),
            ],
          }),

          // PHẦN I: MỤC TIÊU GIÁO DỤC THÁNG
          new Paragraph({
            spacing: { line: 312, before: 100, after: 80 },
            children: [new TextRun({ text: 'I. MỤC TIÊU GIÁO DỤC CỦA THÁNG / CHỦ ĐỀ (BÁM SÁT QĐ 388/QĐ-BGDĐT)', font: fontFamily, bold: true, size: 26 })],
          }),

          // 1. Thể chất
          new Paragraph({ spacing: { line: 280, after: 40 }, children: [new TextRun({ text: '1. Phát triển Thể chất:', font: fontFamily, bold: true, size: 24 })] }),
          ...plan.goals.physical.map(g => new Paragraph({ spacing: { line: 280, after: 40 }, children: [new TextRun({ text: g.startsWith('-') ? g : `- ${g}`, font: fontFamily, size: 24 })] })),

          // 2. Tình cảm xã hội
          new Paragraph({ spacing: { line: 280, before: 60, after: 40 }, children: [new TextRun({ text: '2. Phát triển Tình cảm – Xã hội:', font: fontFamily, bold: true, size: 24 })] }),
          ...plan.goals.socialEmotional.map(g => new Paragraph({ spacing: { line: 280, after: 40 }, children: [new TextRun({ text: g.startsWith('-') ? g : `- ${g}`, font: fontFamily, size: 24 })] })),

          // 3. Ngôn ngữ
          new Paragraph({ spacing: { line: 280, before: 60, after: 40 }, children: [new TextRun({ text: '3. Phát triển Ngôn ngữ:', font: fontFamily, bold: true, size: 24 })] }),
          ...plan.goals.language.map(g => new Paragraph({ spacing: { line: 280, after: 40 }, children: [new TextRun({ text: g.startsWith('-') ? g : `- ${g}`, font: fontFamily, size: 24 })] })),

          // 4. Nhận thức
          new Paragraph({ spacing: { line: 280, before: 60, after: 40 }, children: [new TextRun({ text: '4. Phát triển Nhận thức:', font: fontFamily, bold: true, size: 24 })] }),
          ...plan.goals.cognitive.map(g => new Paragraph({ spacing: { line: 280, after: 40 }, children: [new TextRun({ text: g.startsWith('-') ? g : `- ${g}`, font: fontFamily, size: 24 })] })),

          // 5. Nghệ thuật
          new Paragraph({ spacing: { line: 280, before: 60, after: 40 }, children: [new TextRun({ text: '5. Phát triển Nghệ thuật:', font: fontFamily, bold: true, size: 24 })] }),
          ...plan.goals.artistic.map(g => new Paragraph({ spacing: { line: 280, after: 40 }, children: [new TextRun({ text: g.startsWith('-') ? g : `- ${g}`, font: fontFamily, size: 24 })] })),

          // PHẦN II: NỘI DUNG GIÁO DỤC TRỌNG TÂM
          new Paragraph({
            spacing: { line: 312, before: 180, after: 80 },
            children: [new TextRun({ text: 'II. NỘI DUNG GIÁO DỤC TRỌNG TÂM CỦA THÁNG', font: fontFamily, bold: true, size: 26 })],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: borderDef,
              bottom: borderDef,
              left: borderDef,
              right: borderDef,
              insideHorizontal: borderDef,
              insideVertical: borderDef,
            },
            rows: eduContentRows,
          }),

          // PHẦN III: PHÂN BỔ CHỦ ĐỀ NHÁNH VÀ HOẠT ĐỘNG CÁC TUẦN
          new Paragraph({
            spacing: { line: 312, before: 200, after: 80 },
            children: [new TextRun({ text: 'III. PHÂN BỔ CHỦ ĐỀ NHÁNH VÀ NỘI DUNG GIÁO DỤC CÁC TUẦN', font: fontFamily, bold: true, size: 26 })],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: borderDef,
              bottom: borderDef,
              left: borderDef,
              right: borderDef,
              insideHorizontal: borderDef,
              insideVertical: borderDef,
            },
            rows: weeklyThemeRows,
          }),

          // PHẦN IV: HÌNH THỨC TỔ CHỨC
          new Paragraph({
            spacing: { line: 312, before: 200, after: 80 },
            children: [new TextRun({ text: 'IV. HÌNH THỨC TỔ CHỨC CÁC HOẠT ĐỘNG TRONG NGÀY', font: fontFamily, bold: true, size: 26 })],
          }),
          ...(plan.organizationForms && plan.organizationForms.length > 0
            ? plan.organizationForms.map(
                (form) =>
                  new Paragraph({
                    spacing: { line: 280, after: 60 },
                    children: [
                      new TextRun({ text: `${form.formTitle}: `, font: fontFamily, bold: true, size: 24 }),
                      new TextRun({ text: form.content, font: fontFamily, size: 24 }),
                    ],
                  })
              )
            : []),

          // PHẦN V: GHI CHÚ VÀ HƯỚNG DẪN THỰC HIỆN
          new Paragraph({
            spacing: { line: 312, before: 180, after: 60 },
            children: [new TextRun({ text: 'V. ĐIỀU KIỆN THỰC HIỆN & PHỐI HỢP VỚI PHỤ HUYNH', font: fontFamily, bold: true, size: 26 })],
          }),
          new Paragraph({
            spacing: { line: 280, after: 100 },
            children: [new TextRun({ text: plan.implementationNotes || 'Kế hoạch được thực hiện linh hoạt, điều chỉnh phù hợp với thực tế và sự tiến bộ của trẻ.', font: fontFamily, italics: true, size: 24 })],
          }),

          // Chữ ký
          new Paragraph({
            spacing: { line: 280, before: 200, after: 60 },
            alignment: AlignmentType.RIGHT,
            children: [new TextRun({ text: `${locationName}, ngày ...... tháng ...... năm 20......`, font: fontFamily, italics: true, size: 24 })],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: { style: BorderStyle.NONE },
              bottom: { style: BorderStyle.NONE },
              left: { style: BorderStyle.NONE },
              right: { style: BorderStyle.NONE },
              insideHorizontal: { style: BorderStyle.NONE },
              insideVertical: { style: BorderStyle.NONE },
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: 'HIỆU TRƯỞNG DUYỆT', font: fontFamily, bold: true, size: 24 })],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: '(Ký, ghi rõ họ tên)', font: fontFamily, italics: true, size: 20 })],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: 'GIÁO VIÊN CHỦ NHIỆM', font: fontFamily, bold: true, size: 24 })],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: '(Ký, ghi rõ họ tên)', font: fontFamily, italics: true, size: 20 })],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Ke_Hoach_Thang_${plan.month.replace(/\s+/g, '_')}_${plan.theme.replace(/[\s/]+/g, '_')}_${(plan.ageGroupLabel || plan.ageGroup).replace(/\s+/g, '_')}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
