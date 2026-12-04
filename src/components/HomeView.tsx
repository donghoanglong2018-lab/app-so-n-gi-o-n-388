import React, { useRef, useState, useEffect } from 'react';
import { 
  Sparkles, 
  BookOpen, 
  Calendar, 
  FolderArchive, 
  CheckCircle2, 
  Heart, 
  Shield, 
  Compass, 
  Smile, 
  Award, 
  Upload, 
  Camera, 
  ArrowRight,
  Layers,
  Sparkle,
  Key,
  ExternalLink,
  Eye,
  EyeOff,
  RefreshCw,
  XCircle,
  AlertCircle,
  Copy,
  ShieldCheck,
  Trash2,
  HelpCircle,
  ArrowRightLeft
} from 'lucide-react';
import { UserProfile, AppSettings, LessonPlan } from '../types';
import { getUserApiKey, setUserApiKey, testUserApiKey } from '../services/aiService';

interface HomeViewProps {
  onNavigate: (tab: string) => void;
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  settings: AppSettings;
  lessonCount: number;
  onOpenSampleLesson?: (sample: LessonPlan) => void;
  onOpenApiKeyModal?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  user,
  setUser,
  settings,
  lessonCount,
  onOpenApiKeyModal
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [apiKeyInput, setApiKeyInput] = useState<string>('');
  const [showKey, setShowKey] = useState<boolean>(false);
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{ success?: boolean; message?: string } | null>(null);
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isApiKeySaved, setIsApiKeySaved] = useState<boolean>(() => {
    const k = getUserApiKey();
    return Boolean(k && k.trim().length > 5);
  });
  const [showApiKeyBox, setShowApiKeyBox] = useState<boolean>(() => {
    const k = getUserApiKey();
    return !(k && k.trim().length > 5);
  });

  useEffect(() => {
    const k = getUserApiKey();
    setApiKeyInput(k);
    if (k && k.trim().length > 5) {
      setIsApiKeySaved(true);
    }
  }, []);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
          setUser(prev => ({ ...prev, avatarUrl: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const qualities = [
    { name: 'Yêu thương', desc: 'Yêu thương bản thân, gia đình, cô giáo, bạn bè, vật nuôi, cây cối.', color: 'from-pink-500/20 to-rose-500/20', border: 'border-pink-500/50', text: 'text-pink-400', icon: Heart },
    { name: 'Tôn trọng', desc: 'Lắng nghe, chấp nhận sự khác biệt giới, văn hóa, không tranh giành.', color: 'from-purple-500/20 to-indigo-500/20', border: 'border-purple-500/50', text: 'text-purple-400', icon: Shield },
    { name: 'Trung thực', desc: 'Nói đúng sự thật, dũng cảm nhận lỗi, bảo vệ cái đúng, không gian dối.', color: 'from-amber-500/20 to-yellow-500/20', border: 'border-amber-500/50', text: 'text-amber-400', icon: CheckCircle2 },
    { name: 'Trách nhiệm', desc: 'Hoàn thành nhiệm vụ được giao, giữ gìn vệ sinh, đồ chơi, môi trường sống.', color: 'from-emerald-500/20 to-teal-500/20', border: 'border-emerald-500/50', text: 'text-emerald-400', icon: Award },
  ];

  const competencies = [
    { name: 'Giao tiếp', desc: 'Diễn đạt nhu cầu, lắng nghe, dùng ngôn ngữ cơ thể, kể chuyện theo cách của trẻ.', color: 'text-cyan-300', bg: 'bg-cyan-500/10', border: 'border-cyan-500/40' },
    { name: 'Hợp tác', desc: 'Chơi cùng nhóm, chia sẻ, phân công nhiệm vụ, thỏa thuận và nhường nhịn.', color: 'text-emerald-300', bg: 'bg-emerald-500/10', border: 'border-emerald-500/40' },
    { name: 'Tự lực', desc: 'Tự làm công việc cá nhân, ăn uống, rửa tay, tự đưa ra quyết định và kiên trì.', color: 'text-amber-300', bg: 'bg-amber-500/10', border: 'border-amber-500/40' },
    { name: 'Giải quyết vấn đề', desc: 'Nhận diện tình huống có vấn đề, thử nhiều cách, nỗ lực xoay xở tìm giải pháp.', color: 'text-indigo-300', bg: 'bg-indigo-500/10', border: 'border-indigo-500/40' },
    { name: 'Thích ứng', desc: 'Điều chỉnh cảm xúc, hành vi theo quy tắc mới, hòa nhập môi trường tự nhiên & xã hội.', color: 'text-rose-300', bg: 'bg-rose-500/10', border: 'border-rose-500/40' },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Hidden file input for Avatar */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleAvatarUpload} 
        accept="image/*" 
        className="hidden" 
      />

      {/* Hero Welcome Section with Large Avatar on the Right */}
      <div 
        className="relative overflow-hidden rounded-3xl bg-slate-900 border-2 border-cyan-500/50 p-6 sm:p-8 lg:p-10 shadow-2xl shadow-cyan-900/30"
        style={{
          backgroundColor: '#0f172a',
          backgroundImage: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #0f172a 100%)',
          borderColor: 'rgba(6, 182, 212, 0.5)'
        }}
      >
        
        {/* Glow decorative orbs with soft radial gradients that never render as solid sharp circles on any device */}
        <div 
          className="absolute top-0 right-1/4 w-96 h-96 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(6, 182, 212, 0.18) 0%, rgba(6, 182, 212, 0) 70%)'
          }}
        />
        <div 
          className="absolute bottom-0 left-1/4 w-96 h-96 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(244, 63, 94, 0.16) 0%, rgba(244, 63, 94, 0) 70%)'
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Content info */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 to-rose-500/20 border border-amber-400/40 text-amber-300 text-xs sm:text-sm font-bold shadow-sm">
              <Sparkle className="w-4 h-4 text-amber-400 animate-spin" />
              <span>Chương trình Giáo Dục Mầm Non Mới Thí Điểm (QĐ 388/QĐ-BGDĐT)</span>
            </div>

            <div className="space-y-2">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
                Hệ Thống Soạn Giáo Án{' '}
                <span 
                  className="bg-gradient-to-r from-cyan-400 via-amber-300 to-rose-400 bg-clip-text text-transparent"
                  style={{
                    color: '#22d3ee',
                    backgroundImage: 'linear-gradient(90deg, #22d3ee, #fcd34d, #fb7185)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    display: 'inline-block'
                  }}
                >
                  Chuyên Nghiệp 388
                </span>
              </h2>
              <div 
                className="p-3.5 rounded-xl border max-w-xl shadow-inner"
                style={{
                  backgroundColor: '#1e293b',
                  borderColor: '#334155'
                }}
              >
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#fbbf24' }}>
                  Đơn vị công tác:
                </p>
                <p className="text-base sm:text-lg font-bold" style={{ color: '#f8fafc' }}>
                  {settings.schoolName}
                </p>
                <p className="text-xs font-medium" style={{ color: '#94a3b8' }}>
                  {settings.locationName} • {settings.district} • {settings.province}
                </p>
              </div>
            </div>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed" style={{ color: '#cbd5e1' }}>
              Giải pháp số hóa toàn diện giúp giáo viên mầm non Việt Nam thiết kế giáo án chuẩn cấu trúc A4, bảng 2 cột, phân hóa đa độ tuổi, tích hợp 4 phẩm chất và 5 năng lực cốt lõi. Sẵn sàng sử dụng trong thực tế và dự thi giáo viên giỏi cấp tỉnh.
            </p>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                id="btn-hero-create-lesson"
                onClick={() => onNavigate('lesson-generator')}
                className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-slate-950 hover:from-amber-300 hover:to-rose-400 shadow-lg shadow-orange-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
              >
                <Sparkles className="w-5 h-5 text-slate-950" />
                <span>BẮT ĐẦU SOẠN GIÁO ÁN</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                id="btn-hero-convert-388"
                onClick={() => onNavigate('traditional-to-388')}
                className="flex items-center gap-2.5 px-5 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-rose-600 via-pink-600 to-indigo-600 text-white hover:from-rose-500 hover:to-indigo-500 shadow-lg shadow-rose-900/30 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer border border-rose-400/40"
              >
                <ArrowRightLeft className="w-5 h-5 text-rose-200" />
                <span>CHUYỂN GIÁO ÁN TRUYỀN THỐNG THÀNH 388</span>
              </button>

              <button
                id="btn-hero-repo"
                onClick={() => onNavigate('repository')}
                className="flex items-center gap-2 px-4 py-3.5 rounded-xl font-semibold text-sm bg-slate-800/60 text-slate-300 hover:text-white border border-slate-700 hover:border-purple-400 transition-all cursor-pointer"
              >
                <FolderArchive className="w-4 h-4 text-purple-400" />
                <span>Kho giáo án ({lessonCount})</span>
              </button>
            </div>
          </div>

          {/* Right Content: Large Interactive Avatar Box */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative group w-full max-w-sm">
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-cyan-500 via-rose-500 to-amber-500 opacity-75 blur-lg group-hover:opacity-100 transition duration-500 group-hover:duration-200"></div>
              
              <div className="relative rounded-2xl bg-slate-900 p-6 border border-slate-700/80 shadow-2xl flex flex-col items-center text-center space-y-4">
                
                {/* Clickable Avatar Photo Container */}
                <div 
                  id="avatar-hero-container"
                  onClick={() => fileInputRef.current?.click()}
                  className="relative cursor-pointer group/avatar"
                  title="Nhấn để đổi ảnh đại diện (Tải lên từ máy tính)"
                >
                  <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-2xl overflow-hidden border-4 border-amber-400 shadow-xl shadow-amber-500/20 transition-transform duration-300 group-hover/avatar:scale-105">
                    <img 
                      src={user.avatarUrl} 
                      alt={user.fullName}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Hover overlay icon */}
                  <div className="absolute inset-0 bg-slate-950/60 rounded-2xl flex flex-col items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity duration-200 text-white gap-1.5">
                    <Camera className="w-8 h-8 text-amber-400 animate-bounce" />
                    <span className="text-xs font-bold bg-amber-500 text-slate-950 px-2 py-0.5 rounded-full">
                      Tải ảnh mới
                    </span>
                  </div>

                  <span className="absolute bottom-2 right-2 p-2 rounded-xl bg-slate-900/90 text-amber-400 border border-amber-400/50 shadow-md">
                    <Upload className="w-4 h-4" />
                  </span>
                </div>

                {/* Profile Details */}
                <div className="space-y-1 w-full">
                  <div className="flex items-center justify-center gap-1.5">
                    <h3 className="text-lg sm:text-xl font-extrabold text-white">{user.fullName}</h3>
                    <Award className="w-5 h-5 text-amber-400" />
                  </div>
                  <p className="text-xs font-semibold text-cyan-400">{user.roleTitle}</p>
                  <p className="text-xs text-slate-400">{user.assignedClass}</p>
                </div>

                <div className="w-full pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span>Trạng thái hoạt động</span>
                  <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    Sẵn sàng soạn bài
                  </span>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>

      {/* CHÌA KHÓA MỞ APP - CẤU HÌNH API CÁ NHÂN ĐỘC LẬP */}
      {isApiKeySaved && !showApiKeyBox ? (
        <div 
          id="home-personal-api-key-active-bar"
          className="rounded-2xl p-4 px-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md transition-all"
          style={{
            backgroundColor: '#0f291e',
            borderColor: '#059669',
            color: '#d1fae5'
          }}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                <span>Chìa khóa Gemini API cá nhân: Đã kích hoạt và sẵn sàng</span>
                <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-700">
                  Độc Lập 100%
                </span>
              </p>
              <p className="text-[11px] text-emerald-300">
                Bạn đang sử dụng app độc lập với tài khoản cá nhân, tốc độ cao nhất và bảo mật 100%.
              </p>
            </div>
          </div>
          <button
            type="button"
            id="btn-toggle-show-api-box"
            onClick={() => setShowApiKeyBox(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200 border border-emerald-500/50 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Key className="w-3.5 h-3.5 text-amber-400" />
            <span>Xem / Đổi mã API</span>
          </button>
        </div>
      ) : (
        <div 
          id="home-personal-api-key-box"
          className="relative overflow-hidden rounded-3xl border-2 p-6 sm:p-8 shadow-2xl space-y-6"
          style={{
            backgroundColor: '#0f172a',
            backgroundImage: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #0f172a 100%)',
            borderColor: 'rgba(244, 63, 94, 0.5)',
            boxShadow: '0 25px 50px -12px rgba(76, 5, 25, 0.3)'
          }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-500 p-0.5 shadow-lg shadow-rose-500/30 flex items-center justify-center text-white shrink-0">
                <Key className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                    Chìa Khóa Mở App – Gemini API Cá Nhân
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                    Độc Lập 100%
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  Dùng API của tài khoản cá nhân bạn để sử dụng app độc lập, không liên quan hay phụ thuộc vào app gốc tôi tạo ra hoặc người khác.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border ${
                apiKeyInput.trim().length > 5
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-600'
                  : 'bg-amber-950/80 text-amber-300 border-amber-600'
              }`}>
                {apiKeyInput.trim().length > 5 ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Đã kích hoạt chìa khóa riêng</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                    <span>Chưa cài đặt chìa khóa riêng</span>
                  </>
                )}
              </span>
              {isApiKeySaved && (
                <button
                  type="button"
                  onClick={() => setShowApiKeyBox(false)}
                  className="text-xs text-slate-300 hover:text-white px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700 cursor-pointer transition-colors"
                >
                  Thu gọn (Ẩn đi)
                </button>
              )}
            </div>
          </div>

          {/* Action Row: Lấy API để sử dụng app */}
          <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 uppercase tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Bước 1: Lấy API để sử dụng app (Google cấp miễn phí)
              </span>
              <p className="text-sm font-semibold text-slate-100">
                Nhấn nút bên cạnh để mở Google AI Studio và nhận mã API miễn phí cho tài khoản Gmail của bạn:
              </p>
              <p className="text-xs text-slate-400">
                Hạn mức miễn phí rất dồi dào, giúp bạn tạo hàng trăm giáo án mỗi ngày với tốc độ cao nhất.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                id="btn-get-api-key-home"
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-extrabold text-xs sm:text-sm bg-gradient-to-r from-rose-600 via-pink-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white shadow-lg shadow-rose-900/40 hover:scale-105 transition-all cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>LẤY API ĐỂ SỬ DỤNG APP</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText('https://aistudio.google.com/app/apikey');
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 2000);
                }}
                className="px-3.5 py-3 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                title="Sao chép liên kết lấy API"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(!showGuide)}
                className="px-3.5 py-3 rounded-xl text-xs font-semibold text-cyan-300 hover:text-cyan-200 bg-cyan-950/40 hover:bg-cyan-900/40 border border-cyan-800/60 transition-colors flex items-center gap-1.5"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showGuide ? 'Ẩn hướng dẫn' : 'Xem hướng dẫn'}</span>
              </button>
            </div>
          </div>

          {/* Input Row: Dán Chìa khóa */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wide flex items-center gap-2">
                <Key className="w-4 h-4 text-rose-400" />
                <span>Bước 2: Ô dán mã Chìa khóa API cá nhân của bạn</span>
              </label>
              {copiedLink && (
                <span className="text-xs text-emerald-400 font-semibold animate-pulse">
                  ✓ Đã sao chép liên kết trang Google AI Studio!
                </span>
              )}
            </div>

            <div className="relative">
              <input
                id="input-personal-api-key-home"
                type={showKey ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => {
                  setApiKeyInput(e.target.value);
                  setTestResult(null);
                }}
                placeholder="Dán mã API Key của bạn vào đây (chuỗi ký tự bắt đầu bằng AIzaSy...)"
                className="w-full pl-4 pr-24 py-3.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-rose-400 focus:ring-2 focus:ring-rose-500/20 text-white text-sm font-mono tracking-wider transition-all placeholder:text-slate-600 shadow-inner"
              />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                  title={showKey ? 'Ẩn mã' : 'Hiện mã'}
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                {apiKeyInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setApiKeyInput('');
                      setUserApiKey('');
                      setIsApiKeySaved(false);
                      setTestResult({ success: true, message: 'Đã xóa mã API Key cá nhân.' });
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
                    title="Xóa trắng ô"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  <strong>Bảo mật 100%:</strong> Mã chìa khóa lưu an toàn trong trình duyệt của bạn (Local Storage), máy chủ không lưu trữ.
                </span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="btn-test-api-key-home"
                  onClick={async () => {
                    const trimmed = apiKeyInput.trim();
                    if (!trimmed) {
                      setTestResult({ success: false, message: 'Vui lòng dán mã API Key trước khi kiểm tra.' });
                      return;
                    }
                    setIsTesting(true);
                    setTestResult(null);
                    try {
                      const res = await testUserApiKey(trimmed);
                      if (res.success) {
                        setUserApiKey(trimmed);
                        setIsApiKeySaved(true);
                        setShowApiKeyBox(false);
                        setTestResult({ success: true, message: res.reply || 'API Key hoạt động rất tốt!' });
                      } else {
                        setTestResult({ success: false, message: res.error || res.message || 'Mã API Key không hợp lệ.' });
                      }
                    } catch (err: any) {
                      setTestResult({ success: false, message: err.message || 'Lỗi khi kiểm tra kết nối.' });
                    } finally {
                      setIsTesting(false);
                    }
                  }}
                  disabled={isTesting || !apiKeyInput.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all disabled:opacity-40 cursor-pointer shadow-sm"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin text-rose-400' : ''}`} />
                  <span>{isTesting ? 'Đang kiểm tra...' : 'Kiểm tra kết nối'}</span>
                </button>

                <button
                  type="button"
                  id="btn-save-api-key-home"
                  onClick={() => {
                    const trimmed = apiKeyInput.trim();
                    setUserApiKey(trimmed);
                    if (trimmed.length > 5) {
                      setIsApiKeySaved(true);
                      setShowApiKeyBox(false);
                    } else {
                      setIsApiKeySaved(false);
                    }
                    setTestResult({
                      success: true,
                      message: trimmed 
                        ? 'Đã lưu và kích hoạt Chìa khóa API cá nhân thành công! Bạn đang sử dụng app độc lập.' 
                        : 'Đã xóa chìa khóa cá nhân.'
                    });
                  }}
                  disabled={!apiKeyInput.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white shadow-lg shadow-rose-900/40 hover:scale-105 transition-all disabled:opacity-40 disabled:hover:scale-100 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>LƯU & KÍCH HOẠT CHÌA KHÓA</span>
                </button>
              </div>
            </div>

            {/* Test feedback */}
            {testResult && (
              <div className={`p-4 rounded-xl text-xs sm:text-sm flex items-start gap-2.5 animate-in fade-in duration-200 ${
                testResult.success 
                  ? 'bg-emerald-950/70 border border-emerald-700 text-emerald-200' 
                  : 'bg-rose-950/70 border border-rose-700 text-rose-200'
              }`}>
                {testResult.success ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold uppercase tracking-wider text-xs">
                    {testResult.success ? 'Kích hoạt thành công' : 'Chưa hợp lệ'}
                  </p>
                  <p className="mt-0.5">{testResult.message}</p>
                </div>
              </div>
            )}

            {/* Guide Dropdown */}
            {showGuide && (
              <div className="border border-slate-700/80 rounded-2xl p-5 bg-slate-950/80 space-y-3 animate-in fade-in duration-200 text-slate-300">
                <h4 className="text-sm font-bold text-amber-400 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-amber-400" />
                  Hướng dẫn 3 bước cực kỳ đơn giản để lấy API miễn phí (Chỉ mất 1 phút):
                </h4>
                <ol className="text-xs space-y-2.5 list-decimal list-inside leading-relaxed text-slate-300">
                  <li className="font-medium">
                    <span className="font-bold text-white">Bước 1:</span> Bấm vào nút màu đỏ{' '}
                    <strong className="text-rose-400">"LẤY API ĐỂ SỬ DỤNG APP"</strong> ở phía trên (hoặc truy cập{' '}
                    <code>aistudio.google.com/app/apikey</code>).
                  </li>
                  <li className="font-medium">
                    <span className="font-bold text-white">Bước 2:</span> Đăng nhập tài khoản Google (Gmail) của bạn. Bấm vào nút màu xanh{' '}
                    <strong className="text-emerald-400">"Create API key"</strong> (hoặc "Get API key"). Chọn tạo khóa mới.
                  </li>
                  <li className="font-medium">
                    <span className="font-bold text-white">Bước 3:</span> Một chuỗi ký tự dài bắt đầu bằng <code>AIzaSy...</code> sẽ hiện ra. Bạn bấm{' '}
                    <strong>Copy</strong> (Sao chép), quay lại đây dán vào ô bên trên và bấm{' '}
                    <strong className="text-rose-400">"LƯU & KÍCH HOẠT CHÌA KHÓA"</strong>.
                  </li>
                </ol>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Feature Navigation Cards (Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Card 1: Soạn giáo án AI */}
        <div 
          id="card-feat-lesson-gen"
          onClick={() => onNavigate('lesson-generator')}
          className="group relative overflow-hidden rounded-2xl bg-slate-900/80 p-6 border-2 border-amber-500/40 hover:border-amber-400 glow-border-amber transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-amber-300 transition-colors">
              Soạn Giáo Án Chuẩn 388
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Trình hướng dẫn 5 bước: chọn độ tuổi, môn học, lớp ghép, tự động thiết lập mục tiêu 4 phẩm chất & 5 năng lực, 5 bước tổ chức và xuất bản Word chuẩn.
            </p>
          </div>
          <div className="pt-4 flex items-center gap-1 text-xs font-bold text-amber-400 group-hover:translate-x-1 transition-transform">
            <span>Soạn ngay</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        {/* Card 2: Chuyển giáo án truyền thống sang 388 */}
        <div 
          id="card-feat-convert-388"
          onClick={() => onNavigate('traditional-to-388')}
          className="group relative overflow-hidden rounded-2xl bg-slate-900/80 p-6 border-2 border-rose-500/40 hover:border-rose-400 glow-border-rose transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 group-hover:scale-110 transition-transform">
              <ArrowRightLeft className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-rose-300 transition-colors">
              Chuyển Giáo Án Sang 388
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dán giáo án cũ (chương trình cũ), AI tự động chuyển hóa thành cấu trúc chuẩn 388 đầy đủ mục tiêu, chuẩn bị và 5 bước tiến trình.
            </p>
          </div>
          <div className="pt-4 flex items-center gap-1 text-xs font-bold text-rose-400 group-hover:translate-x-1 transition-transform">
            <span>Chuyển đổi ngay</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        {/* Card 3: Kho giáo án */}
        <div 
          id="card-feat-repo"
          onClick={() => onNavigate('repository')}
          className="group relative overflow-hidden rounded-2xl bg-slate-900/80 p-6 border-2 border-purple-500/40 hover:border-purple-400 glow-border-purple transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
              <FolderArchive className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-purple-300 transition-colors">
              Kho Giáo Án Số Hóa
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Lưu trữ, tra cứu, chỉnh sửa và tải lại giáo án theo độ tuổi, tháng, năm học. Xuất bản Word (.docx) và in ấn chuẩn thể thức.
            </p>
          </div>
          <div className="pt-4 flex items-center gap-1 text-xs font-bold text-purple-400 group-hover:translate-x-1 transition-transform">
            <span>Quản lý kho ({lessonCount})</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

      </div>

      {/* Educational Foundation Framework (QĐ 388) */}
      <div className="space-y-6">
        
        {/* 4 Core Qualities */}
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4 shadow-lg">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
                <Heart className="w-6 h-6 text-rose-400" />
                <span>4 Phẩm Chất Cốt Lõi (Chương trình GDMN Thí điểm)</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                Nền tảng nhân cách ban đầu của con người Việt Nam, liên thông với CT GDPT 2018
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-950 text-rose-300 border border-rose-800">
              Quyết định 388/QĐ-BGDĐT
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {qualities.map((q, idx) => {
              const Icon = q.icon;
              return (
                <div 
                  key={idx}
                  className={`p-4 rounded-2xl bg-gradient-to-br ${q.color} border ${q.border} space-y-2`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={`w-5 h-5 ${q.text}`} />
                    <h4 className={`font-black text-base ${q.text}`}>{q.name}</h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {q.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 5 Core Competencies */}
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4 shadow-lg">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
                <Compass className="w-6 h-6 text-cyan-400" />
                <span>5 Năng Lực Nền Tảng Hình Thành Qua Chơi & Trải Nghiệm</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                Hình thành qua mọi hoạt động hằng ngày, phát triển từ nhà trẻ lên mẫu giáo
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
              Tiếp cận Năng lực
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 pt-2">
            {competencies.map((c, idx) => (
              <div 
                key={idx}
                className={`p-4 rounded-2xl ${c.bg} border ${c.border} space-y-2 flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                    <h4 className={`font-bold text-sm ${c.color}`}>{c.name}</h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {c.desc}
                  </p>
                </div>
                <div className="pt-2 text-[10px] text-slate-400 font-medium">
                  {idx + 1}/5 Năng lực nền tảng
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
