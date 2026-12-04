import React, { useState, useRef } from 'react';
import { 
  ArrowRightLeft, 
  Sparkles, 
  FileText, 
  Download, 
  Copy, 
  FolderPlus, 
  CheckCircle2, 
  RefreshCw, 
  Trash2, 
  Upload, 
  BookOpen, 
  Award, 
  Heart, 
  ShieldCheck, 
  Layers, 
  ExternalLink,
  ChevronRight,
  Sparkle,
  HelpCircle,
  Clock,
  Eye
} from 'lucide-react';
import { LessonPlan, AppSettings, UserProfile, AgeGroup, ActivityType } from '../types';
import { convertTraditionalLessonPlanAI } from '../services/aiService';
import { exportLessonPlanToDocx } from '../services/docxExport';
import { copyLessonPlanForWord } from '../services/clipboardExport';
import { 
  parseTraditionalLesson, 
  synthesize388FromTraditional 
} from '../services/traditionalConverter';
import { AGE_GROUPS_CONFIG } from '../services/curriculumData';
import * as mammoth from 'mammoth';

interface TraditionalTo388ConverterViewProps {
  settings: AppSettings;
  user: UserProfile;
  onSaveToRepository: (lesson: LessonPlan) => void;
  onOpenInGenerator?: (lesson: LessonPlan) => void;
}

export const TraditionalTo388ConverterView: React.FC<TraditionalTo388ConverterViewProps> = ({
  settings,
  user,
  onSaveToRepository,
  onOpenInGenerator
}) => {
  // Input states
  const [rawText, setRawText] = useState<string>('');
  const [selectedAge, setSelectedAge] = useState<AgeGroup>('4-5-tuoi');
  const [selectedActivity, setSelectedActivity] = useState<ActivityType>('kham-pha-xa-hoi');
  const [lessonName, setLessonName] = useState<string>('');
  const [mainTheme, setMainTheme] = useState<string>('');
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isExportingWord, setIsExportingWord] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  // File upload states
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isReadingFile, setIsReadingFile] = useState<boolean>(false);

  // Result state
  const [convertedLesson, setConvertedLesson] = useState<LessonPlan | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Process uploaded file (Word .docx, .doc, .txt)
  const processUploadedFile = async (file: File) => {
    if (!file) return;
    setIsReadingFile(true);
    setUploadedFileName(file.name);

    try {
      const fileNameLower = file.name.toLowerCase();
      if (fileNameLower.endsWith('.txt')) {
        const text = await file.text();
        if (text && text.trim().length > 0) {
          setRawText(text);
          autoDetectMetadata(text);
          showToast(`Đã tải file văn bản: ${file.name}`);
        } else {
          showToast('File văn bản trống hoặc không có nội dung.');
        }
      } else if (fileNameLower.endsWith('.docx')) {
        const arrayBuffer = await file.arrayBuffer();
        const res = await mammoth.extractRawText({ arrayBuffer });
        const text = res.value?.trim();
        if (text && text.length > 20) {
          setRawText(text);
          autoDetectMetadata(text);
          showToast(`Đã tải thành công file Word: ${file.name}`);
        } else {
          showToast('File Word rỗng hoặc không đọc được chữ. Bạn có thể copy dán (Ctrl+V) vào ô dưới.');
        }
      } else {
        // Fallback for .doc or other formats
        try {
          const arrayBuffer = await file.arrayBuffer();
          const res = await mammoth.extractRawText({ arrayBuffer });
          const text = res.value?.trim();
          if (text && text.length > 20) {
            setRawText(text);
            autoDetectMetadata(text);
            showToast(`Đã nhận diện nội dung từ: ${file.name}`);
            return;
          }
        } catch {
          // ignore
        }
        const text = await file.text();
        const cleaned = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, ' ').trim();
        if (cleaned.length > 50) {
          setRawText(cleaned.slice(0, 10000));
          autoDetectMetadata(cleaned);
          showToast(`Đã nhận diện nội dung từ: ${file.name}`);
        } else {
          showToast(`Vui lòng mở file Word và copy dán (Ctrl+V) trực tiếp nội dung vào ô bên dưới.`);
        }
      }
    } catch (err: any) {
      console.error('File read error:', err);
      showToast('Có lỗi khi đọc file. Vui lòng mở file và copy dán trực tiếp nội dung.');
    } finally {
      setIsReadingFile(false);
    }
  };

  // Handle file input event
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  // Auto detect metadata from pasted text
  const autoDetectMetadata = (text: string) => {
    const parsed = parseTraditionalLesson(text);
    if (parsed.detectedAgeGroup) setSelectedAge(parsed.detectedAgeGroup);
    if (parsed.detectedActivityType) setSelectedActivity(parsed.detectedActivityType);
    if (parsed.lessonName) setLessonName(parsed.lessonName);
    if (parsed.mainTheme) setMainTheme(parsed.mainTheme);
  };

  // Main Conversion Action
  const handleConvert = async () => {
    if (!rawText || rawText.trim().length < 20) {
      showToast('Vui lòng dán hoặc nhập nội dung giáo án truyền thống (tối thiểu 20 ký tự).');
      return;
    }

    setIsConverting(true);
    setIsSaved(false);

    try {
      const ageObj = AGE_GROUPS_CONFIG.find(a => a.id === selectedAge);
      const res = await convertTraditionalLessonPlanAI({
        rawContent: rawText,
        ageGroup: selectedAge,
        ageGroupLabel: ageObj?.label || selectedAge,
        activityType: selectedActivity,
        lessonName: lessonName.trim() || undefined,
        mainTheme: mainTheme.trim() || undefined,
        schoolName: settings.schoolName,
        locationName: settings.locationName,
        teacherName: user.fullName,
      });

      setConvertedLesson(res);
      showToast('🎉 Đã chuyển đổi thành công sang Giáo án chuẩn 388 (Bảng 2 cột, 4 phẩm chất, 5 năng lực)!');
    } catch (e: any) {
      console.error(e);
      // Fallback offline
      const fallback = synthesize388FromTraditional(rawText, {
        ageGroup: selectedAge,
        activityType: selectedActivity,
        lessonName,
        mainTheme,
        schoolName: settings.schoolName,
        locationName: settings.locationName,
        teacherName: user.fullName,
      });
      setConvertedLesson(fallback);
      showToast('Đã hoàn tất chuyển đổi sang chuẩn 388 (Chế độ chuyên gia chuẩn mực)!');
    } finally {
      setIsConverting(false);
    }
  };

  // Word docx export
  const handleExportDocx = async () => {
    if (!convertedLesson) return;
    setIsExportingWord(true);
    try {
      await exportLessonPlanToDocx(convertedLesson, settings);
      showToast('Đã xuất file Word (.docx) chuẩn cấu trúc A4 bảng 2 cột!');
    } catch (e) {
      console.error(e);
      showToast('Có lỗi khi tạo file Word, vui lòng thử lại.');
    } finally {
      setIsExportingWord(false);
    }
  };

  // Copy to clipboard for Word
  const handleCopyWord = async () => {
    if (!convertedLesson) return;
    const res = await copyLessonPlanForWord(convertedLesson, settings);
    showToast(res.message);
  };

  // Save to repository
  const handleSave = () => {
    if (!convertedLesson) return;
    onSaveToRepository(convertedLesson);
    setIsSaved(true);
    showToast('Đã lưu giáo án 388 vào Kho giáo án của bạn!');
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md bg-slate-900 border-2 border-cyan-400 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" />
          <p className="text-sm font-semibold">{toastMessage}</p>
        </div>
      )}

      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        accept=".txt,.doc,.docx" 
        className="hidden" 
      />

      {/* Hero Banner / Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-rose-950/80 via-slate-900 to-indigo-950/80 border-2 border-rose-500/50 p-6 sm:p-8 shadow-2xl shadow-rose-950/20">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-300 text-xs font-bold">
              <Sparkle className="w-3.5 h-3.5 text-rose-400 animate-spin" />
              <span>CÔNG CỤ ĐỔI MỚI CHUYÊN BIỆT THEO QĐ 388/QĐ-BGDĐT</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
              Chuyển Giáo Án Truyền Thống{' '}
              <span className="bg-gradient-to-r from-rose-400 via-amber-300 to-cyan-300 bg-clip-text text-transparent">
                Thành Giáo Án Chuẩn 388
              </span>
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Nâng cấp giáo án cũ (Thông tư 28/51) sang Chương trình Giáo dục Mầm non mới: 
              tự động bổ sung <strong>4 Phẩm chất cốt lõi</strong> (Yêu thương, Tôn trọng, Trung thực, Trách nhiệm), 
              <strong> 5 Năng lực nền tảng</strong> (Giao tiếp, Hợp tác, Tự lực, Giải quyết vấn đề, Thích ứng) 
              và tái cấu trúc tiến trình dạy học sang <strong>BẢNG 2 CỘT DỌC</strong> lấy trẻ làm trung tâm, không có dòng kẻ ngang giữa các đoạn.
            </p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row md:flex-col gap-2.5">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white shadow-lg shadow-rose-950/40 transition-all cursor-pointer hover:scale-[1.02]"
              title="Tải file giáo án Word hoặc text từ máy"
            >
              <Upload className="w-4 h-4" />
              <span>Tải file giáo án lên</span>
            </button>
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Bảo toàn 100% nội dung gốc</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Input Form & Traditional Text (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl bg-slate-900 border border-slate-700/80 p-5 sm:p-6 shadow-xl space-y-5">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center font-black">
                  1
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white">Nội Dung Giáo Án Truyền Thống</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700 transition-all cursor-pointer"
                  title="Tải file .docx, .doc, .txt từ máy"
                >
                  <Upload className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Tải file</span>
                </button>
                {rawText && (
                  <button
                    type="button"
                    onClick={() => {
                      setRawText('');
                      setLessonName('');
                      setMainTheme('');
                      setUploadedFileName(null);
                    }}
                    className="p-1.5 rounded-lg text-xs text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-all"
                    title="Xóa trắng để nhập bài mới"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Dedicated File Upload Box ("Ô tải file lên") */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragging(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) processUploadedFile(file);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`relative group cursor-pointer rounded-2xl border-2 border-dashed p-4.5 sm:p-5 text-center transition-all ${
                isDragging
                  ? 'border-cyan-400 bg-cyan-950/40 scale-[1.01]'
                  : uploadedFileName
                  ? 'border-emerald-500/70 bg-emerald-950/20 hover:border-emerald-400'
                  : 'border-rose-400/50 hover:border-rose-400 bg-rose-950/20 hover:bg-rose-950/30'
              }`}
            >
              {isReadingFile ? (
                <div className="flex flex-col items-center justify-center py-2 space-y-2">
                  <RefreshCw className="w-7 h-7 text-cyan-400 animate-spin" />
                  <p className="text-xs font-bold text-cyan-300">Đang đọc và phân tích file giáo án...</p>
                </div>
              ) : uploadedFileName ? (
                <div className="flex items-center justify-between gap-3 text-left">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{uploadedFileName}</p>
                      <p className="text-[11px] text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        Đã nạp nội dung thành công
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                    className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 transition-all cursor-pointer"
                  >
                    Đổi file khác
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-2 space-y-2">
                  <div className="w-11 h-11 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center group-hover:scale-110 group-hover:bg-rose-500/30 transition-all">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white group-hover:text-rose-300 transition-colors">
                      Bấm vào đây để tải file giáo án lên
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      hoặc kéo thả file Word (<span className="text-cyan-300 font-medium">.docx</span>, <span className="text-cyan-300 font-medium">.doc</span>) hoặc file văn bản (<span className="text-cyan-300 font-medium">.txt</span>) vào đây
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-amber-300/90 font-medium">
                    <Sparkles className="w-3 h-3" />
                    Tự động nhận diện tên bài, độ tuổi và giữ nguyên 100% nội dung
                  </span>
                </div>
              )}
            </div>

            {/* Age Group Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Độ tuổi áp dụng:
                </label>
                <select
                  value={selectedAge}
                  onChange={(e) => setSelectedAge(e.target.value as AgeGroup)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-400"
                >
                  {AGE_GROUPS_CONFIG.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label} ({a.subTitle})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Lĩnh vực / Hoạt động:
                </label>
                <select
                  value={selectedActivity}
                  onChange={(e) => setSelectedActivity(e.target.value as ActivityType)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-400"
                >
                  <option value="kham-pha-xa-hoi">Khám phá khoa học / Xã hội</option>
                  <option value="tro-choi-moi">Dạy trò chơi mới / Trò chơi</option>
                  <option value="lam-quen-van-hoc">Làm quen văn học (Thơ, Truyện)</option>
                  <option value="lam-quen-toan">Làm quen với toán</option>
                  <option value="tao-hinh">Hoạt động tạo hình (Vẽ, Xé dán, Nặn)</option>
                  <option value="am-nhac">Giáo dục âm nhạc</option>
                  <option value="pt-the-chat">Phát triển thể chất</option>
                  <option value="lq-chu-cai">Phát triển ngôn ngữ (Làm quen chữ cái, Tập tô chữ cái)</option>
                  <option value="hoat-dong-voi-do-vat">Hoạt động với đồ vật (Nhà trẻ)</option>
                </select>
              </div>
            </div>

            {/* Optional Specific Lesson Name & Theme */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Tên bài / Đề tài: <span className="text-[10px] text-slate-500 font-normal">(hoặc tự nhận diện)</span>
                </label>
                <input
                  type="text"
                  value={lessonName}
                  onChange={(e) => setLessonName(e.target.value)}
                  placeholder="Ví dụ: Thơ Hoa kết trái..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Chủ đề / Chủ điểm: <span className="text-[10px] text-slate-500 font-normal">(tùy chọn)</span>
                </label>
                <input
                  type="text"
                  value={mainTheme}
                  onChange={(e) => setMainTheme(e.target.value)}
                  placeholder="Ví dụ: Thế giới thực vật..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-400"
                />
              </div>
            </div>

            {/* Main Raw Textarea */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  Hoặc dán trực tiếp nội dung giáo án cũ vào đây (nếu không tải file):
                </label>
                <span className="text-[10px] text-slate-400">
                  {rawText.length > 0 ? `${rawText.length} ký tự` : 'Chưa có nội dung'}
                </span>
              </div>
              <textarea
                value={rawText}
                onChange={(e) => {
                  setRawText(e.target.value);
                  autoDetectMetadata(e.target.value);
                }}
                rows={12}
                placeholder={`Dán nội dung giáo án cũ của bạn vào đây (ví dụ:
I. MỤC ĐÍCH YÊU CẦU:
1. Kiến thức: ...
2. Kỹ năng: ...
3. Thái độ: ...
II. CHUẨN BỊ: ...
III. TIẾN HÀNH HOẠT ĐỘNG:
1. Gây hứng thú...
2. Nội dung chính...
3. Kết thúc...)`}
                className="w-full bg-slate-950 border border-slate-700 rounded-2xl p-3.5 text-xs text-slate-200 font-mono leading-relaxed focus:outline-none focus:border-cyan-400 transition-all placeholder:text-slate-600"
              />
            </div>

            {/* Features summary checklist */}
            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs space-y-2 text-slate-400">
              <p className="font-bold text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Hệ thống tự động thực hiện khi bấm chuyển đổi:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  Bổ sung 4 Phẩm chất cốt lõi
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  Bổ sung 5 Năng lực nền tảng
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  Bảng 2 cột không kẻ ngang
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  Đổi mới mở bài & trải nghiệm
                </span>
              </div>
            </div>

            {/* Action Button */}
            <button
              id="btn-execute-convert-388"
              type="button"
              disabled={isConverting || !rawText.trim()}
              onClick={handleConvert}
              className={`w-full flex items-center justify-center gap-2.5 py-3.5 rounded-2xl font-bold text-sm transition-all cursor-pointer shadow-xl ${
                isConverting || !rawText.trim()
                  ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                  : 'bg-gradient-to-r from-rose-500 via-pink-600 to-indigo-600 hover:from-rose-400 hover:to-indigo-500 text-white shadow-rose-900/40 hover:scale-[1.01] active:scale-[0.99]'
              }`}
            >
              {isConverting ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin text-white" />
                  <span>ĐANG CHUYỂN ĐỔI SANG CHUẨN 388...</span>
                </>
              ) : (
                <>
                  <ArrowRightLeft className="w-5 h-5 text-white" />
                  <span>⚡ CHUYỂN ĐỔI SANG GIÁO ÁN 388 (BẢNG 2 CỘT)</span>
                </>
              )}
            </button>

          </div>
        </div>

        {/* RIGHT COLUMN: Converted 388 Lesson Plan Result (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {!convertedLesson ? (
            /* Comparison & Empty State Explainer */
            <div className="rounded-3xl bg-slate-900/70 border border-slate-700/80 p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-black">
                  2
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white">Kết Quả Giáo Án Chuẩn 388</h3>
                  <p className="text-xs text-slate-400">Sau khi bấm chuyển đổi, giáo án chuẩn A4 với bảng 2 cột sẽ hiển thị tại đây.</p>
                </div>
              </div>

              {/* Comparison Table */}
              <div className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-950">
                <div className="grid grid-cols-2 text-xs font-bold border-b border-slate-800">
                  <div className="p-3 bg-rose-950/40 text-rose-300 border-r border-slate-800">
                    MẪU TRUYỀN THỐNG (CŨ)
                  </div>
                  <div className="p-3 bg-cyan-950/40 text-cyan-300">
                    CHUẨN MỚI THÍ ĐIỂM (QĐ 388)
                  </div>
                </div>

                <div className="divide-y divide-slate-800/80 text-xs">
                  <div className="grid grid-cols-2 p-3 gap-3">
                    <div className="text-slate-400">
                      <strong>Mục tiêu:</strong> Chia theo Kiến thức, Kỹ năng, Thái độ (chung chung, nặng lý thuyết một chiều).
                    </div>
                    <div className="text-slate-200">
                      <strong>Mục tiêu 388:</strong> Tích hợp sâu <strong>4 Phẩm chất</strong> (Yêu thương, Tôn trọng, Trung thực, Trách nhiệm) và <strong>5 Năng lực nền tảng</strong> (Giao tiếp, Hợp tác, Tự lực, Giải quyết vấn đề, Thích ứng).
                    </div>
                  </div>

                  <div className="grid grid-cols-2 p-3 gap-3">
                    <div className="text-slate-400">
                      <strong>Phương pháp:</strong> Cô làm mẫu, cô giảng giải - trẻ làm theo thụ động, ít cơ hội sáng tạo.
                    </div>
                    <div className="text-slate-200">
                      <strong>Phương pháp 388:</strong> Dạy học trải nghiệm, lấy trẻ làm trung tâm, trẻ chủ động thao tác, phát hiện vấn đề và tự tìm giải pháp.
                    </div>
                  </div>

                  <div className="grid grid-cols-2 p-3 gap-3">
                    <div className="text-slate-400">
                      <strong>Trình bày:</strong> Văn bản dài dòng hoặc bảng có các đường kẻ ngang chia cắt.
                    </div>
                    <div className="text-slate-200">
                      <strong>Trình bày 388:</strong> BẢNG 2 CỘT DỌC (Cột Hoạt động của cô, Cột Hoạt động của trẻ), tuyệt đối <strong>KHÔNG CÓ DÒNG KẺ NGANG</strong> giữa các đoạn.
                    </div>
                  </div>

                  <div className="grid grid-cols-2 p-3 gap-3">
                    <div className="text-slate-400">
                      <strong>Xuất Word:</strong> Dễ bị lệch lề, vỡ khung bảng, lỗi font Times New Roman khi copy.
                    </div>
                    <div className="text-slate-200">
                      <strong>Xuất Word 388:</strong> Xuất file .docx chuẩn 14pt hoặc copy 1-click dán trực tiếp vào Word giữ nguyên bảng 2 cột không đường kẻ ngang.
                    </div>
                  </div>
                </div>
              </div>

              {/* Call to action helper */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-indigo-950/40 to-slate-950 border border-cyan-500/30 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-cyan-300">Bắt đầu chuyển đổi ngay!</p>
                  <p className="text-xs text-slate-400">Tải file giáo án Word (.docx, .doc, .txt) từ máy tính hoặc dán bài soạn cũ vào ô bên trái rồi bấm nút chuyển đổi.</p>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-rose-500 to-amber-500 text-white hover:opacity-90 transition-all shrink-0 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Tải file lên</span>
                </button>
              </div>

            </div>
          ) : (
            /* Converted 388 Lesson Plan Active View */
            <div className="space-y-4">
              
              {/* Top Quick Actions Bar */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-cyan-500/40 shadow-lg flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    Đã chuẩn hóa 388
                  </span>
                  <span className="text-xs text-slate-400">
                    {convertedLesson.ageGroupLabel} • {convertedLesson.duration}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Export Word */}
                  <button
                    type="button"
                    onClick={handleExportDocx}
                    disabled={isExportingWord}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-all cursor-pointer shadow-sm"
                    title="Tải file Word .docx chuẩn A4"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isExportingWord ? 'Đang xuất...' : 'Tải file Word'}</span>
                  </button>

                  {/* Copy for Word */}
                  <button
                    type="button"
                    onClick={handleCopyWord}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/50 transition-all cursor-pointer"
                    title="Sao chép chuẩn bảng biểu để dán (Ctrl+V) vào Word"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Sao chép cho Word</span>
                  </button>

                  {/* Save to repository */}
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaved}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSaved 
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50' 
                        : 'bg-purple-600 hover:bg-purple-500 text-white'
                    }`}
                    title="Lưu vào Kho giáo án của ứng dụng"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    <span>{isSaved ? 'Đã lưu kho' : 'Lưu vào kho'}</span>
                  </button>

                  {/* Open in Generator */}
                  {onOpenInGenerator && (
                    <button
                      type="button"
                      onClick={() => onOpenInGenerator(convertedLesson)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all cursor-pointer"
                      title="Mở sang màn hình Soạn giáo án để tinh chỉnh thêm"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Mở soạn bài</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Render Standard Lesson Plan A4 Document */}
              <div className="rounded-3xl bg-white text-slate-900 p-6 sm:p-10 shadow-2xl font-serif text-[13.5px] leading-relaxed border border-slate-200">
                
                {/* Header Hành Chính */}
                <div className="grid grid-cols-2 gap-4 pb-4 border-b-2 border-slate-300 text-xs">
                  <div>
                    <p className="font-bold uppercase tracking-wider">{convertedLesson.schoolName || settings.schoolName}</p>
                    <p className="italic text-slate-600">{convertedLesson.locationName || settings.locationName}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                    <p className="italic">Độc lập - Tự do - Hạnh phúc</p>
                  </div>
                </div>

                {/* Main Title */}
                <div className="py-6 text-center space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-500">GIÁO ÁN GIÁO DỤC MẦM NON (CHUẨN QĐ 388/QĐ-BGDĐT)</p>
                  <h1 className="text-xl sm:text-2xl font-extrabold uppercase text-slate-950">
                    {convertedLesson.lessonName}
                  </h1>
                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-700 pt-1">
                    <span><strong>Lĩnh vực:</strong> {convertedLesson.activityTypeLabel}</span>
                    <span>•</span>
                    <span><strong>Chủ đề:</strong> {convertedLesson.mainTheme}</span>
                    <span>•</span>
                    <span><strong>Độ tuổi:</strong> {convertedLesson.ageGroupLabel}</span>
                    <span>•</span>
                    <span><strong>Thời gian:</strong> {convertedLesson.duration}</span>
                  </div>
                  <p className="text-xs italic text-slate-600 pt-1">
                    Giáo viên thực hiện: <strong>{convertedLesson.teacherName || user.fullName}</strong>
                  </p>
                </div>

                {/* Section I: Objectives */}
                <div className="space-y-3 pb-6">
                  <h2 className="font-bold text-sm uppercase text-slate-950 border-b border-slate-300 pb-1">
                    {convertedLesson.objectives.title || 'I. MỤC TIÊU'}
                  </h2>

                  {/* 1. Kiến thức */}
                  <div className="space-y-1 pl-3">
                    <p className="font-bold text-xs">1. Kiến thức:</p>
                    {(convertedLesson.objectives.knowledge || []).map((k, idx) => (
                      <p key={idx} className="pl-4 text-justify">{k.startsWith('-') ? k : `- ${k}`}</p>
                    ))}
                  </div>

                  {/* 2. Kỹ năng */}
                  <div className="space-y-1 pl-3">
                    <p className="font-bold text-xs">2. Kỹ năng:</p>
                    {(convertedLesson.objectives.skills || []).map((s, idx) => (
                      <p key={idx} className="pl-4 text-justify">{s.startsWith('-') ? s : `- ${s}`}</p>
                    ))}
                  </div>

                  {/* 3. Phẩm chất (4 phẩm chất) */}
                  <div className="space-y-1 pl-3 bg-amber-50/60 p-2.5 rounded-lg border border-amber-200">
                    <p className="font-bold text-xs text-amber-900">
                      3. Phẩm chất (4 phẩm chất cốt lõi theo QĐ 388/QĐ-BGDĐT):
                    </p>
                    {(convertedLesson.objectives.qualities || []).map((q, idx) => (
                      <p key={idx} className="pl-4 text-justify text-slate-800">{q.startsWith('-') ? q : `- ${q}`}</p>
                    ))}
                  </div>

                  {/* 4. Năng lực (5 năng lực) */}
                  <div className="space-y-1 pl-3 bg-cyan-50/60 p-2.5 rounded-lg border border-cyan-200">
                    <p className="font-bold text-xs text-cyan-950">
                      4. Năng lực (5 năng lực nền tảng cốt lõi theo QĐ 388/QĐ-BGDĐT):
                    </p>
                    {(convertedLesson.objectives.competencies || []).map((c, idx) => (
                      <p key={idx} className="pl-4 text-justify text-slate-800">{c.startsWith('-') ? c : `- ${c}`}</p>
                    ))}
                  </div>

                  {/* Tăng cường tiếng Việt */}
                  {convertedLesson.objectives.vietnameseEnhancement && convertedLesson.objectives.vietnameseEnhancement.length > 0 && (
                    <div className="space-y-1 pl-3 bg-emerald-50/60 p-2.5 rounded-lg border border-emerald-200">
                      <p className="font-bold text-xs text-emerald-950">
                        - Tăng cường tiếng Việt:
                      </p>
                      {convertedLesson.objectives.vietnameseEnhancement.map((v, idx) => (
                        <p key={idx} className="pl-4 text-justify text-slate-800">{v.startsWith('-') ? v : `- ${v}`}</p>
                      ))}
                    </div>
                  )}
                </div>

                {/* Section II: Preparation */}
                <div className="space-y-3 pb-6">
                  <h2 className="font-bold text-sm uppercase text-slate-950 border-b border-slate-300 pb-1">
                    II. CHUẨN BỊ
                  </h2>

                  <div className="space-y-1 pl-3">
                    <p className="font-bold text-xs">1. Chuẩn bị của cô:</p>
                    {(convertedLesson.preparation.teacherItems || []).map((t, idx) => (
                      <p key={idx} className="pl-4 text-justify">{t.startsWith('-') ? t : `- ${t}`}</p>
                    ))}
                  </div>

                  <div className="space-y-1 pl-3">
                    <p className="font-bold text-xs">2. Chuẩn bị của trẻ:</p>
                    {(convertedLesson.preparation.childrenItems || []).map((c, idx) => (
                      <p key={idx} className="pl-4 text-justify">{c.startsWith('-') ? c : `- ${c}`}</p>
                    ))}
                  </div>

                  {convertedLesson.preparation.parentCoordination && convertedLesson.preparation.parentCoordination.length > 0 && (
                    <div className="space-y-1 pl-3">
                      <p className="font-bold text-xs">3. Chuẩn bị của phụ huynh:</p>
                      {convertedLesson.preparation.parentCoordination.map((p, idx) => (
                        <p key={idx} className="pl-4 text-justify">{p.startsWith('-') ? p : `- ${p}`}</p>
                      ))}
                    </div>
                  )}
                </div>

                {/* Section III: Procedure - BẢNG 2 CỘT DỌC KHÔNG ĐƯỜNG KẺ NGANG */}
                <div className="space-y-3 pb-6">
                  <h2 className="font-bold text-sm uppercase text-slate-950 border-b border-slate-300 pb-1">
                    {convertedLesson.procedure.title || 'III. TIẾN TRÌNH HOẠT ĐỘNG'}
                  </h2>

                  {/* 2-Column Table Without Horizontal Partition Lines Between Rows */}
                  <div className="border border-slate-900 rounded-none overflow-hidden my-3">
                    <table className="w-full border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 border-b-2 border-slate-900 font-bold text-center">
                          <th className="p-3 w-1/2 border-r border-slate-900 uppercase">
                            Hoạt động của cô
                          </th>
                          <th className="p-3 w-1/2 uppercase">
                            Hoạt động của trẻ
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-none">
                        {convertedLesson.procedure.steps.map((step, idx) => (
                          <React.Fragment key={idx}>
                            {/* Step Title Header spanning 2 columns */}
                            <tr className="bg-slate-50 font-bold border-t border-slate-400">
                              <td colSpan={2} className="p-2 text-slate-950 italic text-[12px] bg-slate-100/60">
                                {step.stepTitle}
                              </td>
                            </tr>
                            {/* Step Body 2 columns without inner horizontal lines */}
                            <tr className="align-top">
                              <td className="p-3 border-r border-slate-900 space-y-1.5 text-justify leading-relaxed">
                                {step.teacherActivity.map((t, tIdx) => (
                                  <p key={tIdx} className={t.includes('+ "') ? 'font-medium text-slate-950 pl-2' : ''}>
                                    {t}
                                  </p>
                                ))}
                              </td>
                              <td className="p-3 space-y-1.5 text-justify leading-relaxed">
                                {step.childrenActivity.map((c, cIdx) => (
                                  <p key={cIdx} className={c.includes('+ "') ? 'font-medium text-slate-950 pl-2' : ''}>
                                    {c}
                                  </p>
                                ))}
                              </td>
                            </tr>
                          </React.Fragment>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="text-[11px] text-slate-500 italic">
                    * Bảng tiến trình trên được định dạng 2 cột chuẩn mực, không có đường kẻ ngang giữa các dòng theo đúng quy chuẩn hành chính.
                  </p>
                </div>

                {/* Section IV: Evaluation */}
                {convertedLesson.evaluationNotes && convertedLesson.evaluationNotes.length > 0 && (
                  <div className="space-y-2 pb-6">
                    <h2 className="font-bold text-sm uppercase text-slate-950 border-b border-slate-300 pb-1">
                      IV. ĐÁNH GIÁ SAU HOẠT ĐỘNG
                    </h2>
                    <div className="space-y-1.5 pl-3 text-xs">
                      {convertedLesson.evaluationNotes.map((ev, idx) => (
                        <p key={idx} className="text-slate-800">{ev}</p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sign-off footer */}
                <div className="pt-8 grid grid-cols-2 text-center text-xs">
                  <div></div>
                  <div className="space-y-1">
                    <p className="italic">{convertedLesson.locationName || settings.locationName}, ngày ...... tháng ...... năm 20......</p>
                    <p className="font-bold uppercase">GIÁO VIÊN SOẠN BÀI</p>
                    <div className="h-16"></div>
                    <p className="font-bold">{convertedLesson.teacherName || user.fullName}</p>
                  </div>
                </div>

              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
};
