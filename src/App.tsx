import React, { useState, useMemo, useEffect } from 'react';
import {
  Copy,
  Check,
  FileDown,
  Printer,
  RefreshCw,
  AlertTriangle,
  BookOpen,
  Trash2,
  Clock,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import {
  AGE_OPTIONS,
  FIELD_OPTIONS,
  getActivitiesForFieldAndAge,
  getAgeOption,
  getFieldOption,
  type AgeOptionId,
  type FieldOptionId,
} from './services/lessonPlanCatalog';
import { MarkdownLessonPreview } from './components/MarkdownLessonPreview';
import {
  exportMarkdownLessonToDocx,
  copyMarkdownLessonToClipboard,
} from './services/markdownDocxExport';

interface GeneratedLessonRecord {
  id: string;
  markdown: string;
  retried: boolean;
  validation: {
    valid: boolean;
    errors: string[];
  };
  meta: {
    ageId: AgeOptionId;
    ageLabel: string;
    fieldId: FieldOptionId;
    fieldLabel: string;
    activityId: string;
    activityLabel: string;
    lessonName: string;
    theme: string;
    duration: string;
    expectedSteps: number;
    createdAt: string;
  };
}

const STORAGE_KEY = 'mamnon_pilot2026_lesson_history_v1';

export default function App() {
  const [activeView, setActiveView] = useState<'editor' | 'history'>('editor');

  // Form state (bắt buộc đúng bộ dropdown & ô nhập theo yêu cầu)
  const [ageId, setAgeId] = useState<AgeOptionId>('4-5-tuoi');
  const [fieldId, setFieldId] = useState<FieldOptionId>('ngon-ngu');

  const availableActivities = useMemo(
    () => getActivitiesForFieldAndAge(fieldId, ageId),
    [fieldId, ageId]
  );

  const [activityId, setActivityId] = useState<string>(() => {
    const initial = getActivitiesForFieldAndAge('ngon-ngu', '4-5-tuoi');
    return initial[0]?.id || 'mg-tho';
  });

  const selectedActivity = useMemo(
    () =>
      availableActivities.find((a) => a.id === activityId) ||
      availableActivities[0],
    [availableActivities, activityId]
  );

  const selectedAge = useMemo(() => getAgeOption(ageId), [ageId]);
  const selectedField = useMemo(() => getFieldOption(fieldId), [fieldId]);

  const [lessonName, setLessonName] = useState<string>('');
  const [theme, setTheme] = useState<string>('');
  const [duration, setDuration] = useState<string>(selectedAge.defaultDuration);
  const [workContent, setWorkContent] = useState<string>('');
  const [targetYccd, setTargetYccd] = useState<string>('');

  // Result & UI feedback state
  const [currentLesson, setCurrentLesson] = useState<GeneratedLessonRecord | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [copyFeedback, setCopyFeedback] = useState<string>('');
  const [isExportingDocx, setIsExportingDocx] = useState<boolean>(false);

  // Saved history of learning-activity lesson plans only
  const [history, setHistory] = useState<GeneratedLessonRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore corrupted storage
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 30)));
    } catch {
      // ignore storage quota errors
    }
  }, [history]);

  // Đồng bộ Loại hoạt động hợp lệ khi đổi Lĩnh vực hoặc Độ tuổi
  useEffect(() => {
    if (
      availableActivities.length > 0 &&
      !availableActivities.some((a) => a.id === activityId)
    ) {
      setActivityId(availableActivities[0].id);
    }
  }, [availableActivities, activityId]);

  const handleAgeChange = (nextAgeId: AgeOptionId) => {
    setAgeId(nextAgeId);
    const nextAge = getAgeOption(nextAgeId);
    setDuration(nextAge.defaultDuration);
  };

  const handleResetForm = () => {
    setLessonName('');
    setTheme('');
    setWorkContent('');
    setTargetYccd('');
    setDuration(selectedAge.defaultDuration);
    setCurrentLesson(null);
    setErrorMessage('');
    setActiveView('editor');
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!lessonName.trim()) {
      setErrorMessage('Vui lòng nhập Tên bài trước khi soạn giáo án.');
      return;
    }

    setErrorMessage('');
    setIsGenerating(true);
    setCopyFeedback('');

    try {
      const response = await fetch('/api/generate-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ageId,
          fieldId,
          activityId: selectedActivity?.id || activityId,
          lessonName: lessonName.trim(),
          theme: theme.trim(),
          duration: duration.trim() || selectedAge.defaultDuration,
          workContent: workContent.trim(),
          targetYccd: targetYccd.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(
          data?.error || 'Không thể soạn giáo án lúc này. Vui lòng thử lại.'
        );
        return;
      }

      const record: GeneratedLessonRecord = {
        id: 'ga-' + Date.now(),
        markdown: data.markdown,
        retried: Boolean(data.retried),
        validation: data.validation || { valid: true, errors: [] },
        meta: data.meta,
      };

      setCurrentLesson(record);
      setHistory((prev) => [record, ...prev.filter((item) => item.id !== record.id)].slice(0, 30));
    } catch {
      setErrorMessage(
        'Không thể kết nối tới máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!currentLesson) return;
    const res = await copyMarkdownLessonToClipboard(
      currentLesson.markdown,
      currentLesson.meta.lessonName
    );
    setCopyFeedback(res.message);
    setTimeout(() => setCopyFeedback(''), 3500);
  };

  const handleDownloadWord = async () => {
    if (!currentLesson || isExportingDocx) return;
    setIsExportingDocx(true);
    try {
      await exportMarkdownLessonToDocx(
        currentLesson.markdown,
        currentLesson.meta.lessonName,
        currentLesson.meta.ageLabel
      );
    } catch (err) {
      console.error(err);
      setErrorMessage('Không thể xuất file Word (.docx). Vui lòng thử lại.');
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleOpenFromHistory = (item: GeneratedLessonRecord) => {
    setAgeId(item.meta.ageId);
    setFieldId(item.meta.fieldId);
    setActivityId(item.meta.activityId);
    setLessonName(item.meta.lessonName);
    setTheme(item.meta.theme);
    setDuration(item.meta.duration);
    setCurrentLesson(item);
    setErrorMessage('');
    setActiveView('editor');
  };

  const handleDeleteFromHistory = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (currentLesson?.id === id) {
      setCurrentLesson(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar — 3-zone contract: Brand | Nav Links | 1 Primary CTA */}
      <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveView('editor')}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Giáo Án Mầm Non
          </button>

          <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setActiveView('editor')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'editor'
                  ? 'text-teal-700 font-semibold border-b-2 border-teal-700'
                  : 'hover:text-slate-900'
              }`}
            >
              Soạn giáo án
            </button>
            <button
              type="button"
              onClick={() => setActiveView('history')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'history'
                  ? 'text-teal-700 font-semibold border-b-2 border-teal-700'
                  : 'hover:text-slate-900'
              }`}
            >
              Đã soạn ({history.length})
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleResetForm}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tạo bài mới
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {activeView === 'history' ? (
          <section className="max-w-4xl mx-auto space-y-5">
            <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Giáo án hoạt động học đã soạn</h1>
                <p className="text-sm text-slate-500 mt-1">
                  Lưu tạm trên trình duyệt để cô mở xem lại, sao chép hoặc tải file Word (.docx).
                </p>
              </div>
              <span className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
                {history.length} giáo án
              </span>
            </div>

            {history.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
                <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-sm font-medium text-slate-700">Chưa có giáo án nào được lưu.</p>
                <p className="text-xs text-slate-500">
                  Mỗi giáo án hoạt động học cô vừa soạn xong sẽ tự động xuất hiện tại đây.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenFromHistory(item)}
                      className="flex-1 text-left min-w-0 cursor-pointer"
                    >
                      <h2 className="text-base font-semibold text-slate-900 truncate">
                        {item.meta.lessonName}
                      </h2>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-1">
                        <span>{item.meta.ageLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.meta.fieldLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.meta.activityLabel}</span>
                        {item.meta.theme && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Chủ đề: {item.meta.theme}</span>
                          </>
                        )}
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenFromHistory(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <span>Mở xem</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFromHistory(item.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                        title="Xóa giáo án này"
                        aria-label="Xóa giáo án"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* LEFT PANEL: Input Form */}
            <aside className="no-print lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <h1 className="text-lg font-bold text-slate-900">
                  Thông tin giáo án hoạt động học
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Chương trình GDMN thí điểm 2026–2027 · Chỉ soạn giáo án hoạt động học
                </p>
              </div>

              <form onSubmit={handleGenerate} className="space-y-4">
                {/* 1. Độ tuổi */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="select-age"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Độ tuổi
                  </label>
                  <select
                    id="select-age"
                    value={ageId}
                    onChange={(e) => handleAgeChange(e.target.value as AgeOptionId)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-700"
                  >
                    {AGE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Lĩnh vực */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="select-field"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Lĩnh vực
                  </label>
                  <select
                    id="select-field"
                    value={fieldId}
                    onChange={(e) => setFieldId(e.target.value as FieldOptionId)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-700"
                  >
                    {FIELD_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 3. Loại hoạt động (tự lọc theo Lĩnh vực và Độ tuổi) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="select-activity"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Loại hoạt động
                    </label>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {selectedActivity?.steps.length || 5} bước Bảng B
                    </span>
                  </div>
                  <select
                    id="select-activity"
                    value={selectedActivity?.id || ''}
                    onChange={(e) => setActivityId(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-700"
                  >
                    {availableActivities.map((act) => (
                      <option key={act.id} value={act.id}>
                        {act.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 4. Tên bài */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="input-lesson-name"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Tên bài <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="input-lesson-name"
                    type="text"
                    required
                    value={lessonName}
                    onChange={(e) => setLessonName(e.target.value)}
                    placeholder={`Ví dụ: ${selectedActivity?.lessonNamePlaceholder || 'Nhập tên bài học'}`}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-700"
                  />
                </div>

                {/* 5. Chủ đề & 6. Thời lượng */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="input-theme"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Chủ đề
                    </label>
                    <input
                      id="input-theme"
                      type="text"
                      value={theme}
                      onChange={(e) => setTheme(e.target.value)}
                      placeholder={selectedActivity?.themePlaceholder || 'Ví dụ: Gia đình'}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-700"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="input-duration"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Thời lượng
                    </label>
                    <input
                      id="input-duration"
                      type="text"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder={selectedAge.defaultDuration}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-700"
                    />
                  </div>
                </div>

                {/* 7. Văn bản tác phẩm (tùy chọn) */}
                <div className="space-y-1.5 pt-1 border-t border-slate-100">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="input-work-content"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Văn bản tác phẩm
                    </label>
                    <span className="text-xs text-slate-500">Tùy chọn</span>
                  </div>
                  <textarea
                    id="input-work-content"
                    rows={3}
                    value={workContent}
                    onChange={(e) => setWorkContent(e.target.value)}
                    placeholder={
                      selectedActivity?.needsWorkText
                        ? 'Dán nguyên văn bài thơ, truyện, đồng dao hoặc lời bài hát (để trống nếu muốn chừa chỗ tự bổ sung).'
                        : 'Dán văn bản thơ, truyện hoặc lời bài hát nếu hoạt động có sử dụng...'
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-700 resize-y"
                  />
                </div>

                {/* 8. Yêu cầu cần đạt (tùy chọn) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="input-target-yccd"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Yêu cầu cần đạt
                    </label>
                    <span className="text-xs text-slate-500">Tùy chọn</span>
                  </div>
                  <textarea
                    id="input-target-yccd"
                    rows={2}
                    value={targetYccd}
                    onChange={(e) => setTargetYccd(e.target.value)}
                    placeholder="Dán mã hoặc nội dung Yêu cầu cần đạt của trường nếu muốn đưa vào mục tiêu..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-700 resize-y"
                  />
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-start gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isGenerating || !lessonName.trim()}
                  className="w-full h-11 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang soạn và kiểm tra giáo án...</span>
                    </>
                  ) : (
                    <span>Soạn giáo án</span>
                  )}
                </button>
              </form>
            </aside>

            {/* RIGHT PANEL: Markdown Output + Toolbar */}
            <section className="lg:col-span-8 space-y-4">
              {/* Action Toolbar when lesson exists */}
              {currentLesson && !isGenerating && (
                <div className="no-print bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 min-w-0">
                    <span className="font-semibold text-slate-900 truncate max-w-[260px]">
                      {currentLesson.meta.lessonName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{currentLesson.meta.ageLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{currentLesson.meta.activityLabel}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleGenerate()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Soạn lại</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {copyFeedback ? (
                        <Check className="w-3.5 h-3.5 text-teal-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copyFeedback ? 'Đã sao chép' : 'Sao chép'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadWord}
                      disabled={isExportingDocx}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-xs font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      <span>{isExportingDocx ? 'Đang xuất...' : 'Tải về Word (.docx)'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap cursor-pointer"
                      title="In hoặc lưu PDF"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>In</span>
                    </button>
                  </div>
                </div>
              )}

              {copyFeedback && (
                <div className="no-print px-4 py-2.5 rounded-lg border border-teal-200 bg-teal-50 text-teal-900 text-xs font-medium">
                  {copyFeedback}
                </div>
              )}

              {/* Post-generation Validation Warning (khi đã tự gọi lại 1 lần mà vẫn còn lỗi) */}
              {currentLesson && !isGenerating && !currentLesson.validation.valid && (
                <div
                  role="alert"
                  className="no-print bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-amber-950">
                          Hệ thống đã tự động kiểm tra và gọi sửa 1 lần nhưng giáo án vẫn còn điểm cần lưu ý:
                        </p>
                        <ul className="list-disc pl-5 mt-1.5 space-y-1 text-xs text-amber-900">
                          {currentLesson.validation.errors.map((err, idx) => (
                            <li key={idx}>{err}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleGenerate()}
                      className="px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Thử soạn lại
                    </button>
                  </div>
                </div>
              )}

              {/* Loading State */}
              {isGenerating && (
                <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
                  <Loader2 className="w-7 h-7 text-teal-700 animate-spin mx-auto" />
                  <h2 className="text-base font-semibold text-slate-900">
                    Đang soạn giáo án "{lessonName}"
                  </h2>
                  <p className="text-sm text-slate-500 max-w-md mx-auto">
                    Hệ thống đang áp dụng đúng bộ {selectedActivity?.steps.length || 5} bước của{' '}
                    {selectedActivity?.label} ({selectedAge.label}) và tự động rà soát đề mục, từ ngữ sau khi sinh.
                  </p>
                </div>
              )}

              {/* Rendered Markdown Lesson Plan */}
              {currentLesson && !isGenerating && (
                <MarkdownLessonPreview markdown={currentLesson.markdown} />
              )}

              {/* Empty / Ready State */}
              {!currentLesson && !isGenerating && (
                <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 space-y-6">
                  <div className="space-y-2 max-w-2xl">
                    <h2 className="text-xl font-bold text-slate-900">
                      Sẵn sàng soạn giáo án hoạt động học
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Chọn Độ tuổi, Lĩnh vực, Loại hoạt động và nhập Tên bài ở bảng bên trái. Giáo án sẽ được trình bày theo đúng khung chuẩn Chương trình GDMN thí điểm 2026–2027 với bảng 2 cột tương tác trực tiếp giữa cô và trẻ.
                    </p>
                  </div>

                  {/* Preview of exact Bảng B steps for currently selected activity */}
                  {selectedActivity && (
                    <div className="border-t border-slate-100 pt-5 space-y-3">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span className="font-semibold text-slate-800">
                          Cấu trúc bước sẽ áp dụng
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{selectedField.label}</span>
                        <span aria-hidden="true">·</span>
                        <span>{selectedActivity.label}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {duration || selectedAge.defaultDuration}
                        </span>
                      </div>
                      <ol className="space-y-1.5 text-sm text-slate-700">
                        {selectedActivity.steps.map((stepTitle, idx) => (
                          <li key={idx} className="leading-snug">
                            {stepTitle}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
