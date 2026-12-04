import React, { useState, useEffect } from 'react';
import { 
  Key, 
  ExternalLink, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  Sparkles, 
  Trash2, 
  HelpCircle, 
  ArrowRight,
  AlertCircle,
  Copy,
  RefreshCw,
  X
} from 'lucide-react';
import { getUserApiKey, setUserApiKey, testUserApiKey } from '../services/aiService';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onKeyUpdated?: (key: string) => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, onKeyUpdated }) => {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success?: boolean; message?: string } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const current = getUserApiKey();
      setApiKey(current);
      setTestResult(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    const trimmed = apiKey.trim();
    setUserApiKey(trimmed);
    if (onKeyUpdated) {
      onKeyUpdated(trimmed);
    }
    setTestResult({
      success: true,
      message: trimmed 
        ? 'Đã lưu và kích hoạt chìa khóa API cá nhân thành công! Bạn có thể sử dụng app độc lập.' 
        : 'Đã xóa chìa khóa cá nhân, chuyển về chế độ mặc định.'
    });
  };

  const handleTest = async () => {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      setTestResult({
        success: false,
        message: 'Vui lòng dán mã API Key trước khi kiểm tra kết nối.'
      });
      return;
    }
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await testUserApiKey(trimmed);
      if (res.success) {
        // Auto save on successful test
        setUserApiKey(trimmed);
        if (onKeyUpdated) onKeyUpdated(trimmed);
        setTestResult({
          success: true,
          message: res.reply || 'Kết nối thành công! Chìa khóa API cá nhân hoạt động rất tốt.'
        });
      } else {
        setTestResult({
          success: false,
          message: res.error || res.message || 'API Key không hợp lệ hoặc không có quyền truy cập.'
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || 'Lỗi khi kiểm tra kết nối.'
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleClear = () => {
    setApiKey('');
    setUserApiKey('');
    if (onKeyUpdated) onKeyUpdated('');
    setTestResult({
      success: true,
      message: 'Đã gỡ bỏ chìa khóa API cá nhân.'
    });
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText('https://aistudio.google.com/app/apikey');
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const isCurrentKeyActive = getUserApiKey().length > 5;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-rose-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-600 via-pink-600 to-amber-600 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-inner text-amber-200">
              <Key className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                Chìa Khóa Mở App – API Cá Nhân
              </h2>
              <p className="text-rose-100 text-xs mt-0.5">
                Sử dụng API của tài khoản cá nhân bạn để sử dụng app độc lập, bảo mật & không giới hạn
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {/* Status Badge */}
          <div className={`p-4 rounded-xl border flex items-start gap-3.5 ${
            isCurrentKeyActive 
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900' 
              : 'bg-amber-50/80 border-amber-200 text-amber-900'
          }`}>
            {isCurrentKeyActive ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
            )}
            <div className="text-sm">
              <p className="font-semibold">
                {isCurrentKeyActive 
                  ? 'Chìa khóa API cá nhân: Đang hoạt động' 
                  : 'Chưa cài đặt chìa khóa API cá nhân'}
              </p>
              <p className="text-xs mt-1 text-slate-600 leading-relaxed">
                {isCurrentKeyActive
                  ? 'Mọi yêu cầu tạo giáo án, kế hoạch năm, tháng, tuần sẽ dùng tài khoản Google AI Studio riêng của bạn. Độc lập 100%, không bị ảnh hưởng bởi người khác.'
                  : 'Bạn nên lấy mã API miễn phí từ Google của riêng bạn để sử dụng app với tốc độ cao nhất, không lo bị nghẽn hay hết lượt.'}
              </p>
            </div>
          </div>

          {/* Action: Lấy API để sử dụng app */}
          <div className="bg-gradient-to-br from-amber-50 via-rose-50 to-orange-50 border-2 border-amber-200/80 rounded-2xl p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-200/80 text-amber-900 mb-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-700" /> Miễn phí 100% từ Google
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  Bước 1: Lấy API để sử dụng app
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Nhấn nút bên dưới để mở trang cấp mã miễn phí của Google AI Studio (Dùng tài khoản Gmail của bạn)
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white text-sm font-semibold rounded-xl shadow-md hover:shadow-lg transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                  Lấy API để sử dụng app
                </a>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium rounded-xl border border-slate-200 transition-colors"
                  title="Sao chép liên kết"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedLink ? 'Đã chép link!' : 'Chép link'}
                </button>
              </div>
            </div>
          </div>

          {/* Input Box: Nhập Chìa khóa */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Key className="w-4 h-4 text-rose-600" />
                Bước 2: Dán mã Chìa khóa API vào ô bên dưới
              </label>
              <button
                type="button"
                onClick={() => setShowGuide(!showGuide)}
                className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {showGuide ? 'Ẩn hướng dẫn' : 'Xem hướng dẫn 3 bước'}
              </button>
            </div>

            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  setTestResult(null);
                }}
                placeholder="Dán mã API Key của bạn vào đây (dạng: AIzaSy...)"
                className="w-full pl-4 pr-24 py-3 bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 focus:border-rose-500 rounded-xl text-sm font-mono tracking-wide text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-200 transition-all"
              />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors"
                  title={showKey ? 'Ẩn mã' : 'Hiện mã'}
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                {apiKey && (
                  <button
                    type="button"
                    onClick={() => {
                      setApiKey('');
                      setTestResult(null);
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-200/60 transition-colors"
                    title="Xóa trắng ô nhập"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            <p className="text-xs text-slate-500 italic">
              * Mã khóa được lưu hoàn toàn trên trình duyệt cá nhân của bạn (Local Storage), tuyệt đối bảo mật.
            </p>
          </div>

          {/* Test feedback */}
          {testResult && (
            <div className={`p-3.5 rounded-xl text-sm flex items-start gap-2.5 animate-in fade-in duration-150 ${
              testResult.success 
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' 
                : 'bg-rose-50 border border-rose-200 text-rose-800'
            }`}>
              {testResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
              )}
              <div className="flex-1">
                <p className="font-semibold text-xs uppercase tracking-wider">
                  {testResult.success ? 'Thành công' : 'Chưa hợp lệ'}
                </p>
                <p className="text-xs mt-0.5">{testResult.message}</p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTest}
                disabled={isTesting || !apiKey.trim()}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                <RefreshCw className={`w-4 h-4 text-slate-600 ${isTesting ? 'animate-spin' : ''}`} />
                {isTesting ? 'Đang kiểm tra...' : 'Kiểm tra kết nối'}
              </button>
              {isCurrentKeyActive && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-3 py-2.5 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 font-medium rounded-xl transition-colors"
                  title="Xóa chìa khóa cá nhân"
                >
                  Gỡ bỏ khóa
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-800 hover:bg-slate-100 text-sm font-medium transition-colors"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={() => {
                  handleSave();
                  setTimeout(() => onClose(), 800);
                }}
                disabled={!apiKey.trim()}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-4 h-4" />
                Lưu & Kích hoạt chìa khóa
              </button>
            </div>
          </div>

          {/* Guide Dropdown */}
          {showGuide && (
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3 animate-in fade-in duration-200 text-slate-700">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-rose-600" />
                Hướng dẫn chi tiết 3 bước lấy API miễn phí (Chỉ mất 1 phút):
              </h4>
              <ol className="text-xs space-y-2.5 list-decimal list-inside leading-relaxed text-slate-700">
                <li className="font-medium">
                  <span className="font-semibold text-slate-900">Bước 1:</span> Bấm vào nút màu đỏ <strong className="text-rose-600">"Lấy API để sử dụng app"</strong> ở phía trên (hoặc vào link <code>aistudio.google.com/app/apikey</code>).
                </li>
                <li className="font-medium">
                  <span className="font-semibold text-slate-900">Bước 2:</span> Đăng nhập bằng tài khoản Gmail của bạn. Sau đó bấm nút màu xanh <strong className="text-emerald-700">"Create API key"</strong> (Tạo khóa API mới) hoặc <strong className="text-emerald-700">"Get API key"</strong>. Chọn một dự án bất kỳ (hoặc tạo mới tự động).
                </li>
                <li className="font-medium">
                  <span className="font-semibold text-slate-900">Bước 3:</span> Một chuỗi ký tự dài bắt đầu bằng <code>AIzaSy...</code> sẽ hiện ra. Bạn bấm nút <strong>Copy</strong> (Sao chép), quay lại đây dán vào ô trên rồi bấm <strong className="text-rose-600">"Lưu & Kích hoạt chìa khóa"</strong>.
                </li>
              </ol>
            </div>
          )}

          {/* Privacy note */}
          <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>Bảo mật tuyệt đối:</strong> Mã API của bạn được mã hóa lưu trữ nội bộ trên trình duyệt của máy bạn, máy chủ không lưu lại và người khác không thể xem.
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};
