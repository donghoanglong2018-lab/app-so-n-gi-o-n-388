import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownLessonPreviewProps {
  markdown: string;
}

/**
 * Tách an toàn các thẻ <br> / <br/> trong ô bảng Markdown thành dòng mới mà không cần raw HTML injection.
 */
function renderChildrenWithLineBreaks(children: React.ReactNode): React.ReactNode {
  return React.Children.map(children, (child) => {
    if (typeof child === 'string') {
      const parts = child.split(/<br\s*\/?>/gi);
      if (parts.length === 1) return child;
      return parts.map((part, idx) => (
        <React.Fragment key={idx}>
          {idx > 0 && <br />}
          {part}
        </React.Fragment>
      ));
    }
    if (React.isValidElement<{ children?: React.ReactNode }>(child) && child.props?.children) {
      return React.cloneElement(child, {
        ...child.props,
        children: renderChildrenWithLineBreaks(child.props.children),
      });
    }
    return child;
  });
}

/**
 * Tiền xử lý nhẹ để phần tiêu đề đầu trang và các dòng mục lớn hiển thị rõ ràng dưới dạng Markdown chuẩn.
 */
function normalizeMarkdownForDisplay(raw: string): string {
  const lines = (raw || '').replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [];
  let beforeSectionI = true;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    const plain = trimmed.replace(/^#+\s*/, '').replace(/\*\*/g, '').trim();

    if (beforeSectionI) {
      if (/^I\.\s*MỤC TIÊU/i.test(plain)) {
        beforeSectionI = false;
        out.push('', `## ${plain}`, '');
        continue;
      }
      if (trimmed) {
        if (/^LĨNH VỰC\s*:/i.test(plain)) {
          out.push(`# ${plain}`);
        } else {
          out.push(`**${plain}**  `);
        }
      } else {
        out.push('');
      }
      continue;
    }

    if (/^(?:II|III|IV)\.\s+/i.test(plain) && !trimmed.startsWith('|')) {
      out.push('', `## ${plain}`, '');
      continue;
    }

    if (
      /^(?:Bước\s*\d+\s*[.:–-]|[1-4]\.\s*(?:Kiến thức|Kỹ năng|Phẩm chất|Năng lực|Của cô|Của trẻ|Môi trường))/i.test(
        plain
      ) &&
      !trimmed.startsWith('|')
    ) {
      out.push('', `### ${plain}`, '');
      continue;
    }

    if (
      /^\|\s*(?:\*\*)?Hoạt động của cô(?:\*\*)?\s*\|\s*(?:\*\*)?Hoạt động của trẻ(?:\*\*)?\s*\|$/i.test(
        trimmed
      )
    ) {
      out.push(line);
      const nextTrimmed = (lines[i + 1] || '').trim();
      if (!/^\|\s*:?-{2,}:?\s*\|\s*:?-{2,}:?\s*\|$/.test(nextTrimmed)) {
        out.push('|---|---|');
      }
      continue;
    }

    out.push(line);
  }

  return out.join('\n');
}

export const MarkdownLessonPreview: React.FC<MarkdownLessonPreviewProps> = ({ markdown }) => {
  const normalized = normalizeMarkdownForDisplay(markdown);

  return (
    <article className="print-sheet font-lesson-serif bg-white text-slate-950 border border-slate-200 rounded-xl shadow-sm px-7 py-8 sm:px-11 sm:py-10 max-w-4xl mx-auto leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-center text-[19px] sm:text-[21px] font-bold uppercase tracking-wide text-slate-950 mb-1.5">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-[17px] font-bold uppercase text-slate-950 mt-6 mb-2.5 tracking-tight">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-[16px] font-bold text-slate-950 mt-4 mb-2">
              {children}
            </h3>
          ),
          p: ({ children }) => {
            const textContent = React.Children.toArray(children)
              .map((c) => (typeof c === 'string' ? c : ''))
              .join('')
              .trim();
            const isTopMeta =
              /^(?:VĐCB:|TC:|DH:|NH:|Thơ:|Truyện:|Đọc thơ:|Kể lại truyện:|Kể tiếp truyện:|Làm quen chữ cái:|Ký hiệu|Đọc sách:|Khám phá:|Toán:|Trải nghiệm:|Tạo hình|Tình cảm|Nhận biết|Hoạt động với đồ vật|Vận động tinh:|Độ tuổi:)/i.test(
                textContent
              );

            if (isTopMeta) {
              return (
                <p className="text-center text-[16px] font-bold text-slate-950 mb-1">
                  {renderChildrenWithLineBreaks(children)}
                </p>
              );
            }

            return (
              <p className="text-[15.5px] text-justify text-slate-900 mb-2 leading-[1.55]">
                {renderChildrenWithLineBreaks(children)}
              </p>
            );
          },
          ul: ({ children }) => (
            <ul className="list-disc pl-5 space-y-1.5 mb-3 text-[15.5px] text-slate-900">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 space-y-1.5 mb-3 text-[15.5px] text-slate-900">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="text-justify leading-[1.55]">
              {renderChildrenWithLineBreaks(children)}
            </li>
          ),
          table: ({ children }) => (
            <div className="my-3 overflow-x-auto">
              <table className="w-full border-collapse border border-slate-800 text-[15px] table-fixed">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-slate-100">{children}</thead>
          ),
          tr: ({ children }) => (
            <tr className="border-b border-slate-800 align-top">{children}</tr>
          ),
          th: ({ children }) => (
            <th className="w-1/2 border border-slate-800 px-3.5 py-2.5 text-center font-bold text-slate-950">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="w-1/2 border border-slate-800 px-3.5 py-2.5 align-top text-justify text-slate-900 leading-[1.5]">
              {renderChildrenWithLineBreaks(children)}
            </td>
          ),
          strong: ({ children }) => (
            <strong className="font-bold text-slate-950">{children}</strong>
          ),
          hr: () => <hr className="my-5 border-slate-200" />,
        }}
      >
        {normalized}
      </ReactMarkdown>
    </article>
  );
};
