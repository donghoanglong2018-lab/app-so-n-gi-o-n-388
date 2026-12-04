import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  FileText, 
  FolderArchive, 
  UserCheck, 
  Settings as SettingsIcon, 
  Home,
  GraduationCap,
  ShieldCheck,
  Key,
  ArrowRightLeft
} from 'lucide-react';
import { UserProfile, AppSettings } from '../types';
import { hasUserApiKey } from '../services/aiService';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: UserProfile;
  settings: AppSettings;
  onOpenApiKeyModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  user,
  settings,
  onOpenApiKeyModal
}) => {
  const [isKeyActive, setIsKeyActive] = useState<boolean>(() => hasUserApiKey());

  useEffect(() => {
    const checkKey = () => setIsKeyActive(hasUserApiKey());
    window.addEventListener('storage', checkKey);
    window.addEventListener('app_api_key_changed', checkKey);
    return () => {
      window.removeEventListener('storage', checkKey);
      window.removeEventListener('app_api_key_changed', checkKey);
    };
  }, []);
  const navItems = [
    { id: 'home', label: 'Trang chủ', icon: Home, color: 'text-cyan-400' },
    { id: 'lesson-generator', label: 'Soạn giáo án', icon: Sparkles, color: 'text-amber-400', badge: 'AI 388' },
    { id: 'traditional-to-388', label: 'Chuyển sang 388', icon: ArrowRightLeft, color: 'text-rose-400', badge: 'Mới' },
    { id: 'repository', label: 'Kho giáo án', icon: FolderArchive, color: 'text-purple-400' },
    { id: 'account', label: 'Tài khoản', icon: UserCheck, color: 'text-pink-400' },
    { id: 'settings', label: 'Cài đặt', icon: SettingsIcon, color: 'text-blue-400' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-cyan-500/30 shadow-lg shadow-cyan-950/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo and Brand Title */}
          <div 
            id="brand-header-logo"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3.5 cursor-pointer group select-none"
          >
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-cyan-400 p-0.5 shadow-lg shadow-rose-500/20 group-hover:scale-105 transition-transform duration-300">
                <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
                  <GraduationCap className="w-7 h-7 text-amber-400 group-hover:rotate-6 transition-transform" />
                </div>
              </div>
              <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-cyan-500 text-[9px] font-bold text-white items-center justify-center">★</span>
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-amber-300 via-rose-400 to-cyan-300 bg-clip-text text-transparent">
                  APP SOẠN GIÁO ÁN 388
                </h1>
                <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-cyan-900/60 text-cyan-300 border border-cyan-500/40">
                  QĐ 388/QĐ-BGDĐT
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                {settings.schoolName} • {settings.locationName}
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1.5 bg-slate-950/60 p-1.5 rounded-2xl border border-slate-800 shadow-inner">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-btn-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/30 text-cyan-200 border border-cyan-400/60 shadow-md shadow-cyan-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-300' : item.color}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="px-1.5 py-0.2 rounded-md text-[10px] font-bold bg-amber-500 text-slate-950">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Header Actions */}
          <div className="flex items-center gap-3">
            {/* Chìa khóa API Button - Ẩn đi sau khi người dùng đã lấy và kích hoạt API thành công */}
            {onOpenApiKeyModal && !isKeyActive && (
              <button
                type="button"
                id="btn-header-api-key"
                onClick={onOpenApiKeyModal}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer shadow-sm bg-gradient-to-r from-rose-950/90 via-pink-950/90 to-amber-950/90 border-rose-500/80 text-rose-200 hover:border-rose-400"
                title="Chìa khóa mở app - Quản lý Gemini API cá nhân độc lập"
              >
                <Key className="w-4 h-4 text-amber-400 animate-bounce" />
                <span className="hidden sm:inline">
                  Lấy API mở app
                </span>
                <span className="sm:hidden">
                  Mở app
                </span>
              </button>
            )}

            {/* User Profile Mini badge */}
            <div 
              id="user-badge-header"
              onClick={() => setActiveTab('account')}
              className="flex items-center gap-3 p-1.5 pr-3 rounded-full bg-slate-800/80 border border-slate-700/60 hover:border-cyan-500/60 transition-all cursor-pointer group"
            >
              <img 
                src={user.avatarUrl} 
                alt={user.fullName}
                className="w-9 h-9 rounded-full object-cover border-2 border-amber-400 group-hover:scale-105 transition-transform"
              />
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-200 leading-tight group-hover:text-cyan-300 transition-colors">
                  {user.fullName}
                </p>
                <div className="flex items-center gap-1 text-[10px] text-amber-400">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{user.roleTitle}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="lg:hidden flex items-center justify-between py-2 border-t border-slate-800 overflow-x-auto gap-2 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`mobile-nav-btn-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-400/60'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-800/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
};
