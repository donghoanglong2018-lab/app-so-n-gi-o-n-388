import React, { useState, useRef, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Building, 
  Upload, 
  FileText, 
  Save, 
  Check, 
  RotateCcw, 
  Image as ImageIcon,
  Palette,
  Eye,
  EyeOff,
  Key,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Copy,
  Trash2,
  Sparkles
} from 'lucide-react';
import { AppSettings, UserProfile } from '../types';
import { DEFAULT_APP_SETTINGS } from '../services/curriculumData';
import { getUserApiKey, setUserApiKey, testUserApiKey } from '../services/aiService';

interface SettingsViewProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  setSettings,
  user,
  setUser,
}) => {
  const [formData, setFormData] = useState<AppSettings>(settings);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [userApiKeyInput, setUserApiKeyInput] = useState<string>('');
  const [showApiKey, setShowApiKey] = useState<boolean>(false);
  const [isTestingKey, setIsTestingKey] = useState<boolean>(false);
  const [keyTestResult, setKeyTestResult] = useState<{ success?: boolean; message?: string } | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  useEffect(() => {
    setUserApiKeyInput(getUserApiKey());
  }, []);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
          setFormData(prev => ({ ...prev, logoUrl: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
          setFormData(prev => ({ ...prev, backgroundUrl: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSettings(formData);
    localStorage.setItem('app_388_settings', JSON.stringify(formData));
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  const handleResetDefaults = () => {
    if (window.confirm('Khôi phục lại thông tin đơn vị mặc định ban đầu?')) {
      setFormData(DEFAULT_APP_SETTINGS);
      setSettings(DEFAULT_APP_SETTINGS);
      localStorage.setItem('app_388_settings', JSON.stringify(DEFAULT_APP_SETTINGS));
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Hidden file inputs */}
      <input type="file" ref={logoInputRef} onChange={handleLogoUpload} accept="image/*" className="hidden" />
      <input type="file" ref={bgInputRef} onChange={handleBgUpload} accept="image/*" className="hidden" />

      {/* Header bar */}
      <div className="rounded-3xl bg-slate-900/90 border-2 border-blue-500/40 p-6 sm:p-8 space-y-4 glow-border-blue">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Cấu hình nhà trường</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-950 text-blue-300 border border-blue-800">
                Chuẩn Thể thức
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">CÀI ĐẶT THÔNG TIN ĐƠN VỊ & QUY CHUẨN</h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Tùy chỉnh thông tin trường học, logo, hình nền và thông số định dạng xuất bản văn bản Word/PDF.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Mặc định đơn vị</span>
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Unit Info Section */}
        <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
            <Building className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-bold text-white uppercase">1. Thông tin Đơn vị Mầm non</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                Tên trường mầm non:
              </label>
              <input
                type="text"
                value={formData.schoolName}
                onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-400 font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                Xã / Phường:
              </label>
              <input
                type="text"
                value={formData.locationName}
                onChange={(e) => setFormData({ ...formData, locationName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-400 font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Quận / Huyện:
              </label>
              <input
                type="text"
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Tỉnh / Thành phố:
              </label>
              <input
                type="text"
                value={formData.province}
                onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Họ tên Hiệu trưởng (Ký duyệt văn bản):
              </label>
              <input
                type="text"
                value={formData.principalName}
                onChange={(e) => setFormData({ ...formData, principalName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>
        </div>

        {/* Media & Logo Upload Section */}
        <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
            <ImageIcon className="w-5 h-5 text-cyan-400" />
            <h3 className="text-lg font-bold text-white uppercase">2. Hình ảnh Logo & Hình nền Ứng dụng</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Logo */}
            <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700 space-y-3 flex flex-col items-center text-center">
              <span className="text-xs font-bold text-slate-300 uppercase">Logo Trường Mầm Non</span>
              <div className="w-24 h-24 rounded-2xl bg-slate-900 border-2 border-dashed border-cyan-400/50 overflow-hidden flex items-center justify-center p-2">
                {formData.logoUrl ? (
                  <img src={formData.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                ) : (
                  <Building className="w-8 h-8 text-slate-500" />
                )}
              </div>
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Tải lên Logo</span>
              </button>
            </div>

            {/* Background Image */}
            <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700 space-y-3 flex flex-col items-center text-center">
              <span className="text-xs font-bold text-slate-300 uppercase">Hình nền Banner / Khung</span>
              <div className="w-36 h-24 rounded-2xl bg-slate-900 border-2 border-dashed border-purple-400/50 overflow-hidden flex items-center justify-center p-1">
                {formData.backgroundUrl ? (
                  <img src={formData.backgroundUrl} alt="Background" className="w-full h-full object-cover rounded-xl" />
                ) : (
                  <span className="text-[11px] text-slate-500">Mặc định Gradient</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => bgInputRef.current?.click()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Tải lên hình nền</span>
              </button>
            </div>

          </div>
        </div>

        {/* Document Formatting Rules (Khổ A4, Times New Roman, Lề chuẩn) */}
        <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-bold text-white uppercase">3. Quy chuẩn Thể thức Soạn thảo & Xuất bản (A4)</h3>
            </div>
            <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800">
              Quy chuẩn bắt buộc
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/60 text-center">
              <span className="text-[11px] text-slate-400">Phông chữ</span>
              <p className="font-bold text-white text-sm mt-0.5">Times New Roman</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/60 text-center">
              <span className="text-[11px] text-slate-400">Cỡ chữ tiêu chuẩn</span>
              <p className="font-bold text-white text-sm mt-0.5">14 pt</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/60 text-center">
              <span className="text-[11px] text-slate-400">Giãn dòng</span>
              <p className="font-bold text-white text-sm mt-0.5">1.3 line</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/60 text-center">
              <span className="text-[11px] text-slate-400">Căn lề chuẩn A4</span>
              <p className="font-bold text-amber-300 text-xs mt-0.5">Trái 3cm • Khác 2cm</p>
            </div>
          </div>
        </div>

        {/* 4. Personal API Key Management (Chìa khóa mở app độc lập) */}
        <div className="rounded-3xl bg-slate-900/80 border-2 border-rose-500/40 p-6 sm:p-8 space-y-6 shadow-xl shadow-rose-950/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-2">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white uppercase">4. Chìa Khóa Mở App – Gemini API Cá Nhân</h3>
                <p className="text-xs text-slate-400">
                  Dùng API tài khoản cá nhân của bạn để sử dụng app độc lập, không liên quan hay phụ thuộc vào app gốc
                </p>
              </div>
            </div>
            <span className={`self-start sm:self-auto px-3 py-1 rounded-full text-xs font-bold border ${
              userApiKeyInput.trim().length > 5 
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-600' 
                : 'bg-amber-950/80 text-amber-300 border-amber-600'
            }`}>
              {userApiKeyInput.trim().length > 5 ? '🔑 Đã kích hoạt API riêng' : '⚠️ Chưa nhập mã API riêng'}
            </span>
          </div>

          {/* Banner hướng dẫn và nút Lấy API */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-rose-950/40 via-amber-950/30 to-purple-950/30 border border-rose-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400">
                <Sparkles className="w-3.5 h-3.5" /> Miễn phí hoàn toàn từ Google
              </span>
              <p className="text-sm font-semibold text-slate-100">
                Chưa có mã API? Bấm nút bên cạnh để lấy mã nhanh trong 1 phút
              </p>
              <p className="text-xs text-slate-400">
                Chỉ cần có tài khoản Gmail, Google cấp miễn phí hạn mức rất cao để bạn sử dụng thoải mái.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white shadow-lg shadow-rose-900/40 transition-all cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Lấy API để sử dụng app</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText('https://aistudio.google.com/app/apikey');
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 2000);
                }}
                className="px-3 py-2.5 rounded-xl text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                title="Sao chép liên kết"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Ô nhập API Key */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
              <span>Ô NHẬP MÃ API KEY CÁ NHÂN (CHÌA KHÓA MỞ APP):</span>
              {copiedLink && <span className="text-emerald-400 font-normal">Đã sao chép liên kết lấy API!</span>}
            </label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={userApiKeyInput}
                onChange={(e) => {
                  setUserApiKeyInput(e.target.value);
                  setKeyTestResult(null);
                }}
                placeholder="Dán mã API Key của bạn vào đây (bắt đầu bằng AIzaSy...)"
                className="w-full pl-4 pr-24 py-3.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-rose-400 focus:ring-2 focus:ring-rose-500/20 text-white text-sm font-mono tracking-wider transition-all placeholder:text-slate-600"
              />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                  title={showApiKey ? 'Ẩn mã' : 'Hiện mã'}
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                {userApiKeyInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setUserApiKeyInput('');
                      setUserApiKey('');
                      setKeyTestResult({ success: true, message: 'Đã xóa mã API Key cá nhân.' });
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
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Mã API được lưu trên trình duyệt của riêng bạn (Local Storage), hoàn toàn bảo mật.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const trimmed = userApiKeyInput.trim();
                    if (!trimmed) {
                      setKeyTestResult({ success: false, message: 'Vui lòng dán mã API Key trước khi kiểm tra.' });
                      return;
                    }
                    setIsTestingKey(true);
                    setKeyTestResult(null);
                    try {
                      const res = await testUserApiKey(trimmed);
                      if (res.success) {
                        setUserApiKey(trimmed);
                        setKeyTestResult({ success: true, message: res.reply || 'API Key hoạt động rất tốt!' });
                      } else {
                        setKeyTestResult({ success: false, message: res.error || res.message || 'Mã API Key không hợp lệ.' });
                      }
                    } catch (err: any) {
                      setKeyTestResult({ success: false, message: err.message || 'Lỗi khi kiểm tra kết nối.' });
                    } finally {
                      setIsTestingKey(false);
                    }
                  }}
                  disabled={isTestingKey || !userApiKeyInput.trim()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all disabled:opacity-40 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTestingKey ? 'animate-spin text-rose-400' : ''}`} />
                  <span>{isTestingKey ? 'Đang kiểm tra...' : 'Kiểm tra kết nối'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const trimmed = userApiKeyInput.trim();
                    setUserApiKey(trimmed);
                    setKeyTestResult({
                      success: true,
                      message: trimmed ? 'Đã lưu chìa khóa API cá nhân thành công!' : 'Đã xóa chìa khóa cá nhân.'
                    });
                  }}
                  disabled={!userApiKeyInput.trim()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-md transition-all disabled:opacity-40 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Lưu chìa khóa</span>
                </button>
              </div>
            </div>

            {/* Test result message */}
            {keyTestResult && (
              <div className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                keyTestResult.success 
                  ? 'bg-emerald-950/60 border border-emerald-800/80 text-emerald-300' 
                  : 'bg-rose-950/60 border border-rose-800/80 text-rose-300'
              }`}>
                {keyTestResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <span>{keyTestResult.message}</span>
              </div>
            )}
          </div>
        </div>

        {/* Submit Save Button */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="submit"
            id="btn-save-settings"
            onClick={() => {
              setUserApiKey(userApiKeyInput.trim());
            }}
            className="flex items-center gap-2 px-8 py-3.5 rounded-2xl font-black text-sm bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 text-white shadow-xl shadow-cyan-500/25 hover:scale-105 transition-all cursor-pointer"
          >
            {isSaved ? <Check className="w-5 h-5 text-emerald-300" /> : <Save className="w-5 h-5" />}
            <span>{isSaved ? 'Đã lưu thành công!' : 'LƯU THIẾT LẬP CÀI ĐẶT'}</span>
          </button>
        </div>

      </form>
    </div>
  );
};
