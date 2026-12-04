import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';

type ParsedBlock =
  | { type: 'header-center'; text: string; size?: number }
  | { type: 'heading-major'; text: string }
  | { type: 'heading-sub'; text: string }
  | { type: 'bullet'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'table'; headers: string[]; rows: string[][] };

function stripMdHeading(line: string): string {
  return line.replace(/^#{1,6}\s+/, '').trim();
}

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|') || !trimmed.includes('-')) return false;
  const cleaned = trimmed.replace(/^\|/, '').replace(/\|$/, '');
  const cells = cleaned.split('|').map((c) => c.trim());
  return cells.length >= 2 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

function splitMarkdownTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

/**
 * Phân tích giáo án Markdown chuẩn KHUNG XUẤT thành danh sách khối cấu trúc (tiêu đề, mục, gạch đầu dòng, bảng 2 cột).
 */
export function parseLessonMarkdownBlocks(markdown: string): ParsedBlock[] {
  const lines = (markdown || '').replace(/\r\n/g, '\n').split('\n');
  const blocks: ParsedBlock[] = [];
  let inTopHeader = true;
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed || /^---+$/.test(trimmed)) {
      i++;
      continue;
    }

    // Kiểm tra bảng Markdown: có dòng separator |---|---| hoặc dòng tiêu đề chuẩn "Hoạt động của cô | Hoạt động của trẻ"
    const isStandardLessonTableHeader =
      /^\|\s*(?:\*\*)?Hoạt động của cô(?:\*\*)?\s*\|\s*(?:\*\*)?Hoạt động của trẻ(?:\*\*)?\s*\|$/i.test(
        trimmed
      );
    const hasSeparatorNext = i + 1 < lines.length && isTableSeparatorLine(lines[i + 1]);

    if (trimmed.includes('|') && (hasSeparatorNext || isStandardLessonTableHeader)) {
      inTopHeader = false;
      const headers = splitMarkdownTableRow(trimmed).map((h) =>
        h.replace(/\*\*(.+?)\*\*/g, '$1')
      );
      i += hasSeparatorNext ? 2 : 1; // bỏ qua header và separator (nếu có)
      const rows: string[][] = [];
      while (i < lines.length) {
        const rowLine = lines[i].trim();
        if (!rowLine || !rowLine.includes('|') || isTableSeparatorLine(rowLine)) {
          break;
        }
        const cells = splitMarkdownTableRow(rowLine);
        while (cells.length < headers.length) cells.push('');
        rows.push(cells.slice(0, headers.length));
        i++;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    const cleanLine = stripMdHeading(trimmed);
    const plainCheck = cleanLine.replace(/\*\*(.+?)\*\*/g, '$1').trim();

    // Nhận diện phần đầu trang (LĨNH VỰC, Tiêu đề bài, Độ tuổi | Thời gian) trước mục I. MỤC TIÊU
    if (inTopHeader) {
      if (/^I\.\s*MỤC TIÊU/i.test(plainCheck)) {
        inTopHeader = false;
      } else {
        const isField = /^LĨNH VỰC\s*:/i.test(plainCheck);
        blocks.push({
          type: 'header-center',
          text: plainCheck,
          size: isField ? 30 : 28,
        });
        i++;
        continue;
      }
    }

    // Mục lớn I., II., III.
    if (/^(?:I|II|III|IV)\.\s+/i.test(plainCheck)) {
      blocks.push({ type: 'heading-major', text: plainCheck });
      i++;
      continue;
    }

    // Tiểu mục 1., 2., 3., 4. hoặc Bước 1., Bước 2., ...
    if (
      /^(?:[1-4]\.\s*(?:Kiến thức|Kỹ năng|Phẩm chất|Năng lực|Của cô|Của trẻ|Đồ dùng|Môi trường)|Bước\s*\d+\s*[.:–-])/i.test(
        plainCheck
      )
    ) {
      blocks.push({ type: 'heading-sub', text: plainCheck });
      i++;
      continue;
    }

    // Gạch đầu dòng
    if (/^[-+*•]\s+/.test(cleanLine)) {
      blocks.push({ type: 'bullet', text: cleanLine.replace(/^[-+*•]\s+/, '- ') });
      i++;
      continue;
    }

    blocks.push({ type: 'paragraph', text: cleanLine });
    i++;
  }

  return blocks;
}

function buildTextRuns(text: string, fontFamily: string, size: number, forceBold = false): TextRun[] {
  const runs: TextRun[] = [];
  const regex = /\*\*(.+?)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      runs.push(
        new TextRun({
          text: text.slice(lastIndex, match.index),
          font: fontFamily,
          size,
          bold: forceBold,
        })
      );
    }
    runs.push(
      new TextRun({
        text: match[1],
        font: fontFamily,
        size,
        bold: true,
      })
    );
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    runs.push(
      new TextRun({
        text: text.slice(lastIndex),
        font: fontFamily,
        size,
        bold: forceBold,
      })
    );
  }

  if (runs.length === 0) {
    runs.push(new TextRun({ text: '', font: fontFamily, size, bold: forceBold }));
  }

  return runs;
}

/**
 * Xuất giáo án Markdown sang file Word (.docx) chuẩn A4, Times New Roman, bảng 2 cột có đường kẻ rõ nét.
 */
export async function exportMarkdownLessonToDocx(
  markdown: string,
  lessonName: string,
  ageLabel?: string
): Promise<Blob> {
  const fontFamily = 'Times New Roman';
  const blocks = parseLessonMarkdownBlocks(markdown);
  const children: Array<Paragraph | Table> = [];

  const cellBorder = {
    style: BorderStyle.SINGLE,
    size: 6,
    color: '000000',
  };

  for (const block of blocks) {
    if (block.type === 'header-center') {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { line: 312, after: 70 },
          children: [
            new TextRun({
              text: block.text,
              font: fontFamily,
              bold: true,
              size: block.size || 28,
            }),
          ],
        })
      );
    } else if (block.type === 'heading-major') {
      children.push(
        new Paragraph({
          spacing: { line: 312, before: 180, after: 80 },
          children: [
            new TextRun({
              text: block.text,
              font: fontFamily,
              bold: true,
              size: 28,
            }),
          ],
        })
      );
    } else if (block.type === 'heading-sub') {
      children.push(
        new Paragraph({
          spacing: { line: 312, before: 120, after: 60 },
          children: [
            new TextRun({
              text: block.text,
              font: fontFamily,
              bold: true,
              size: 26,
            }),
          ],
        })
      );
    } else if (block.type === 'bullet') {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          indent: { left: 220 },
          spacing: { line: 312, after: 60 },
          children: buildTextRuns(block.text, fontFamily, 26),
        })
      );
    } else if (block.type === 'paragraph') {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { line: 312, after: 80 },
          children: buildTextRuns(block.text, fontFamily, 26),
        })
      );
    } else if (block.type === 'table') {
      const colWidth = Math.floor(100 / Math.max(1, block.headers.length));
      const tableRows: TableRow[] = [
        new TableRow({
          tableHeader: true,
          children: block.headers.map(
            (header) =>
              new TableCell({
                width: { size: colWidth, type: WidthType.PERCENTAGE },
                shading: { fill: 'F1F5F9' },
                margins: { top: 110, bottom: 110, left: 150, right: 150 },
                borders: {
                  top: cellBorder,
                  bottom: cellBorder,
                  left: cellBorder,
                  right: cellBorder,
                },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { line: 300, after: 20 },
                    children: [
                      new TextRun({
                        text: header,
                        font: fontFamily,
                        bold: true,
                        size: 26,
                      }),
                    ],
                  }),
                ],
              })
          ),
        }),
        ...block.rows.map(
          (row) =>
            new TableRow({
              children: row.map((cell) => {
                const subLines = cell
                  .replace(/<br\s*\/?>/gi, '\n')
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean);

                const cellParagraphs =
                  subLines.length > 0
                    ? subLines.map(
                        (s) =>
                          new Paragraph({
                            alignment: AlignmentType.JUSTIFIED,
                            spacing: { line: 300, after: 50 },
                            children: buildTextRuns(s, fontFamily, 26),
                          })
                      )
                    : [new Paragraph({ children: [] })];

                return new TableCell({
                  width: { size: colWidth, type: WidthType.PERCENTAGE },
                  margins: { top: 100, bottom: 100, left: 150, right: 150 },
                  borders: {
                    top: cellBorder,
                    bottom: cellBorder,
                    left: cellBorder,
                    right: cellBorder,
                  },
                  children: cellParagraphs,
                });
              }),
            })
        ),
      ];

      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: {
            top: cellBorder,
            bottom: cellBorder,
            left: cellBorder,
            right: cellBorder,
            insideHorizontal: cellBorder,
            insideVertical: cellBorder,
          },
          rows: tableRows,
        })
      );
      children.push(new Paragraph({ spacing: { after: 80 }, children: [] }));
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1134, // 2cm
              bottom: 1134, // 2cm
              left: 1701, // 3cm
              right: 1134, // 2cm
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
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const safeName = (lessonName || 'Giao_An')
      .replace(/[^a-zA-Z0-9_\u00C0-\u1EF9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60);
    const safeAge = (ageLabel || '')
      .replace(/[^a-zA-Z0-9_\u00C0-\u1EF9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    const fileName = `Giao_An_${safeName}${safeAge ? `_${safeAge}` : ''}.docx`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  return blob;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function inlineMdToHtml(text: string): string {
  return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
}

/**
 * Tạo HTML tương thích Microsoft Word từ Markdown giáo án (giữ bảng 2 cột có viền và Times New Roman).
 */
export function generateWordHtmlFromMarkdown(markdown: string, title = 'Giáo án mầm non'): string {
  const blocks = parseLessonMarkdownBlocks(markdown);

  const bodyHtml = blocks
    .map((block) => {
      if (block.type === 'header-center') {
        return `<p style="text-align:center;font-weight:bold;font-size:14pt;margin:0 0 4pt 0;font-family:'Times New Roman',Times,serif;">${inlineMdToHtml(block.text)}</p>`;
      }
      if (block.type === 'heading-major') {
        return `<p style="font-weight:bold;font-size:14pt;margin:12pt 0 5pt 0;font-family:'Times New Roman',Times,serif;">${inlineMdToHtml(block.text)}</p>`;
      }
      if (block.type === 'heading-sub') {
        return `<p style="font-weight:bold;font-size:13pt;margin:8pt 0 4pt 0;font-family:'Times New Roman',Times,serif;">${inlineMdToHtml(block.text)}</p>`;
      }
      if (block.type === 'bullet') {
        return `<p style="margin:0 0 4pt 14pt;text-align:justify;font-size:13pt;line-height:1.3;font-family:'Times New Roman',Times,serif;">${inlineMdToHtml(block.text)}</p>`;
      }
      if (block.type === 'paragraph') {
        return `<p style="margin:0 0 5pt 0;text-align:justify;font-size:13pt;line-height:1.3;font-family:'Times New Roman',Times,serif;">${inlineMdToHtml(block.text)}</p>`;
      }
      // table
      const headerCells = block.headers
        .map(
          (h) =>
            `<th style="border:1px solid #000000;padding:6pt;width:50%;text-align:center;font-weight:bold;background-color:#f1f5f9;font-size:13pt;font-family:'Times New Roman',Times,serif;">${inlineMdToHtml(h)}</th>`
        )
        .join('');
      const rowsHtml = block.rows
        .map((row) => {
          const cells = row
            .map((cell) => {
              const cellPs = cell
                .replace(/<br\s*\/?>/gi, '\n')
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean)
                .map(
                  (s) =>
                    `<p style="margin:0 0 4pt 0;text-align:justify;font-size:13pt;line-height:1.3;font-family:'Times New Roman',Times,serif;">${inlineMdToHtml(s)}</p>`
                )
                .join('');
              return `<td style="border:1px solid #000000;padding:6pt;vertical-align:top;width:50%;font-size:13pt;font-family:'Times New Roman',Times,serif;">${cellPs}</td>`;
            })
            .join('');
          return `<tr>${cells}</tr>`;
        })
        .join('');

      return `<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;border:1px solid #000000;margin:6pt 0 10pt 0;font-family:'Times New Roman',Times,serif;"><thead><tr>${headerCells}</tr></thead><tbody>${rowsHtml}</tbody></table>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${escapeHtml(title)}</title></head>
<body style="font-family:'Times New Roman',Times,serif;font-size:13.5pt;line-height:1.3;color:#000000;">
${bodyHtml}
</body>
</html>`;
}

/**
 * Sao chép giáo án vào Clipboard dưới cả hai định dạng HTML (dán nguyên bảng sang Word) và Markdown thuần.
 */
export async function copyMarkdownLessonToClipboard(
  markdown: string,
  title = 'Giáo án mầm non'
): Promise<{ success: boolean; message: string }> {
  const html = generateWordHtmlFromMarkdown(markdown, title);

  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof ClipboardItem !== 'undefined') {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([markdown], { type: 'text/plain' }),
        }),
      ]);
      return {
        success: true,
        message: 'Đã sao chép giáo án (giữ nguyên bảng 2 cột khi dán vào Word).',
      };
    } catch {
      // Fall through to plain text clipboard
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(markdown);
      return {
        success: true,
        message: 'Đã sao chép nội dung Markdown giáo án.',
      };
    } catch {
      // Fall through
    }
  }

  return {
    success: false,
    message: 'Trình duyệt chặn truy cập clipboard. Cô hãy bấm Tải về Word (.docx).',
  };
}
