import React, { useState } from 'react';
import { 
  Calendar, 
  Layers, 
  Sparkles, 
  Printer, 
  FileDown, 
  Save, 
  Check, 
  Plus, 
  BookOpen, 
  Clock, 
  CalendarDays, 
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  CheckCircle,
  RefreshCw,
  AlertCircle,
  FileText,
  Edit3,
  X
} from 'lucide-react';
import { 
  AgeGroup, 
  EducationGoal5Domains, 
  AppSettings, 
  UserProfile,
  WeeklyPlan,
  YearlyPlan,
  MonthlyPlan
} from '../types';
import { AGE_GROUPS_CONFIG, getMainThemesForAge, getSubThemesForAgeAndMonth } from '../services/curriculumData';
import { generate5DomainGoalsAI, generateWeeklyPlanAI, generateYearlyPlanAI, generateMonthlyPlanAI } from '../services/aiService';
import { exportGoalsToDocx, exportWeeklyPlanToDocx, exportYearlyPlanToDocx, exportMonthlyPlanToDocx } from '../services/docxExport';
import confetti from 'canvas-confetti';

interface PlanGeneratorViewProps {
  user: UserProfile;
  settings: AppSettings;
}

export const PlanGeneratorView: React.FC<PlanGeneratorViewProps> = ({
  user,
  settings,
}) => {
  const [activePlanTab, setActivePlanTab] = useState<'goals-5' | 'year' | 'month' | 'week' | 'day'>('goals-5');

  // Goals Form State
  const [selectedAge, setSelectedAge] = useState<AgeGroup>('4-5-tuoi');
  const [goalLevel, setGoalLevel] = useState<'nam-hoc' | 'thang' | 'tuan'>('thang');
  const [themeName, setThemeName] = useState<string>('Bé và các bạn trong trường mầm non');
  const [isGeneratingGoals, setIsGeneratingGoals] = useState<boolean>(false);
  const [generatedGoals, setGeneratedGoals] = useState<EducationGoal5Domains | null>(null);

  // Yearly Plan State
  const [selectedYearAge, setSelectedYearAge] = useState<AgeGroup>('5-6-tuoi');
  const [schoolYear, setSchoolYear] = useState<string>('2026 – 2027');
  const [yearlyTeacherNotes, setYearlyTeacherNotes] = useState<string>('Bám sát chuẩn YCCĐ QĐ 388/QĐ-BGDĐT, phân hóa độ khó theo độ tuổi và phân bổ 9 tháng toàn diện 5 lĩnh vực.');
  const [isGeneratingYearlyPlan, setIsGeneratingYearlyPlan] = useState<boolean>(false);
  const [generatedYearlyPlan, setGeneratedYearlyPlan] = useState<YearlyPlan | null>(null);
  const [showYearlyPedagogyRules, setShowYearlyPedagogyRules] = useState<boolean>(false);

  // Monthly Plan State
  const [selectedMonthAge, setSelectedMonthAge] = useState<AgeGroup>('5-6-tuoi');
  const [monthName, setMonthName] = useState<string>('Tháng 9');
  const [monthlyTheme, setMonthlyTheme] = useState<string>('Trường Mầm Non Của Bé');
  const [monthlyDuration, setMonthlyDuration] = useState<string>('4 tuần (Từ 01/09 đến 30/09)');
  const [isGeneratingMonthlyPlan, setIsGeneratingMonthlyPlan] = useState<boolean>(false);
  const [generatedMonthlyPlan, setGeneratedMonthlyPlan] = useState<MonthlyPlan | null>(null);
  const [lastGeneratedMonthlyKey, setLastGeneratedMonthlyKey] = useState<string>('');
  const [isEditingMonthlyPlan, setIsEditingMonthlyPlan] = useState<boolean>(false);
  const [editingMonthlyData, setEditingMonthlyData] = useState<MonthlyPlan | null>(null);
  const [showMonthlyPedagogyRules, setShowMonthlyPedagogyRules] = useState<boolean>(false);

  // Weekly Plan State
  const [selectedWeekAge, setSelectedWeekAge] = useState<AgeGroup>('5-6-tuoi');
  const [weekName, setWeekName] = useState<string>('Tuần 1 - Tháng 9');
  const [weekDateRange, setWeekDateRange] = useState<string>('Từ 08/09 đến 12/09/2026');
  const [weekMainTheme, setWeekMainTheme] = useState<string>('Trường Mầm Non Của Bé');
  const [weekSubTheme, setWeekSubTheme] = useState<string>('Lớp học thân yêu của bé');
  const [weekTeacherNotes, setWeekTeacherNotes] = useState<string>('Tăng cường cho trẻ trải nghiệm đồ dùng thật, tổ chức trò chơi giao lưu gắn kết các bạn.');
  const [weekMonthlyGoalsRef, setWeekMonthlyGoalsRef] = useState<string>('Mục tiêu tháng 9: Nhận biết lớp học, đồ chơi; rèn kỹ năng tự phục vụ; chào hỏi lễ phép.');
  const [isGeneratingWeekPlan, setIsGeneratingWeekPlan] = useState<boolean>(false);
  const [generatedWeeklyPlan, setGeneratedWeeklyPlan] = useState<WeeklyPlan | null>(null);
  const [lastGeneratedSubTheme, setLastGeneratedSubTheme] = useState<string>('');
  const [showWeeklyPedagogyRules, setShowWeeklyPedagogyRules] = useState<boolean>(false);

  // Daily Plan State
  const [dailyDate, setDailyDate] = useState<string>(new Date().toLocaleDateString('vi-VN'));
  const [dailyTheme, setDailyTheme] = useState<string>('Đồ chơi yêu thích của bé');

  const handleGenerate5DomainGoals = async () => {
    setIsGeneratingGoals(true);
    const ageConfig = AGE_GROUPS_CONFIG.find(a => a.id === selectedAge);
    try {
      const res = await generate5DomainGoalsAI(selectedAge, ageConfig?.label || selectedAge, goalLevel, themeName);
      setGeneratedGoals(res);
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingGoals(false);
    }
  };

  const handleExportGoalsDocx = () => {
    if (!generatedGoals) return;
    exportGoalsToDocx(generatedGoals, settings);
  };

  const handleGenerateYearlyPlan = async () => {
    setIsGeneratingYearlyPlan(true);
    const ageConfig = AGE_GROUPS_CONFIG.find(a => a.id === selectedYearAge);
    try {
      const res = await generateYearlyPlanAI({
        ageGroup: selectedYearAge,
        ageGroupLabel: ageConfig?.label || selectedYearAge,
        schoolYear: schoolYear,
        schoolName: settings.schoolName,
        locationName: settings.locationName,
        teacherNotes: yearlyTeacherNotes
      });
      setGeneratedYearlyPlan(res);
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
    } catch (e) {
      console.error('Error generating yearly plan:', e);
    } finally {
      setIsGeneratingYearlyPlan(false);
    }
  };

  const handleExportYearlyDocx = () => {
    if (!generatedYearlyPlan) return;
    exportYearlyPlanToDocx(generatedYearlyPlan, settings);
  };

  const handleGenerateMonthlyPlan = async () => {
    setIsGeneratingMonthlyPlan(true);
    const ageConfig = AGE_GROUPS_CONFIG.find(a => a.id === selectedMonthAge);
    try {
      const res = await generateMonthlyPlanAI({
        ageGroup: selectedMonthAge,
        ageGroupLabel: ageConfig?.label || selectedMonthAge,
        month: monthName,
        mainTheme: monthlyTheme,
        duration: monthlyDuration,
        schoolName: settings.schoolName,
        locationName: settings.locationName,
        teacherName: user.fullName
      });
      setGeneratedMonthlyPlan(res);
      setLastGeneratedMonthlyKey(`${selectedMonthAge}___${monthName}___${monthlyTheme}`);
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
    } catch (e) {
      console.error('Error generating monthly plan:', e);
    } finally {
      setIsGeneratingMonthlyPlan(false);
    }
  };

  const handleExportMonthlyDocx = () => {
    if (!generatedMonthlyPlan) return;
    exportMonthlyPlanToDocx(generatedMonthlyPlan, settings);
  };

  const handlePrintMonthly = () => {
    window.print();
  };

  const handleStartEditMonthly = () => {
    if (!generatedMonthlyPlan) return;
    setEditingMonthlyData(JSON.parse(JSON.stringify(generatedMonthlyPlan)));
    setIsEditingMonthlyPlan(true);
  };

  const handleSaveEditedMonthly = () => {
    if (editingMonthlyData) {
      setGeneratedMonthlyPlan({
        ...editingMonthlyData,
        updatedAt: new Date().toISOString()
      });
    }
    setIsEditingMonthlyPlan(false);
  };

  const handleGenerateWeeklyPlan = async () => {
    setIsGeneratingWeekPlan(true);
    const ageConfig = AGE_GROUPS_CONFIG.find(a => a.id === selectedWeekAge);
    try {
      const res = await generateWeeklyPlanAI({
        ageGroup: selectedWeekAge,
        ageGroupLabel: ageConfig?.label || selectedWeekAge,
        ghepType: selectedWeekAge === 'lop-ghep' ? '3-4-5-tuoi' : undefined,
        mainTheme: weekMainTheme,
        subTheme: weekSubTheme,
        weekName: weekName,
        dateRange: weekDateRange,
        monthlyGoals: weekMonthlyGoalsRef,
        teacherNotes: weekTeacherNotes,
        schoolName: settings.schoolName,
        locationName: settings.locationName,
      });
      setGeneratedWeeklyPlan(res);
      setLastGeneratedSubTheme(weekSubTheme);
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
    } catch (e) {
      console.error('Error generating weekly plan:', e);
    } finally {
      setIsGeneratingWeekPlan(false);
    }
  };

  const handleExportWeeklyDocx = () => {
    if (!generatedWeeklyPlan) return;
    exportWeeklyPlanToDocx(generatedWeeklyPlan, settings);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Tab bar for planning modules */}
      <div className="no-print rounded-2xl bg-slate-900/90 p-2.5 border border-slate-800 shadow-xl flex items-center gap-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'goals-5', label: 'Xây dựng Mục tiêu 5 Lĩnh vực', icon: Layers, color: 'text-cyan-400' },
          { id: 'year', label: 'Kế hoạch Năm học', icon: Calendar, color: 'text-amber-400' },
          { id: 'month', label: 'Kế hoạch Tháng / Chủ đề', icon: CalendarDays, color: 'text-emerald-400' },
          { id: 'week', label: 'Kế hoạch Tuần', icon: Clock, color: 'text-purple-400' },
          { id: 'day', label: 'Kế hoạch Ngày', icon: BookOpen, color: 'text-rose-400' },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activePlanTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`plan-tab-${tab.id}`}
              onClick={() => setActivePlanTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/30 text-cyan-200 border border-cyan-400/60 shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Icon className={`w-4 h-4 ${tab.color}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: XÂY DỰNG MỤC TIÊU 5 LĨNH VỰC (BẢNG 1 KHUNG CHUẨN) */}
      {activePlanTab === 'goals-5' && (
        <div className="space-y-6">
          <div className="no-print rounded-3xl bg-slate-900/90 border-2 border-cyan-500/40 p-6 sm:p-8 space-y-6 glow-border-cyan">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  Chuẩn hóa chuyên môn QĐ 388
                </span>
                <h2 className="text-2xl font-black text-white">XÂY DỰNG MỤC TIÊU GIÁO DỤC 5 LĨNH VỰC</h2>
                <p className="text-xs sm:text-sm text-slate-300">
                  Tự động phân giải mục tiêu đồng thời cả 5 lĩnh vực (Thể chất, TC-XH, Ngôn ngữ, Nhận thức, Nghệ thuật) xuất thành MỘT BẢNG DUY NHẤT.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Chọn độ tuổi */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  1. Chọn Độ tuổi:
                </label>
                <select
                  id="select-goals-age"
                  value={selectedAge}
                  onChange={(e) => setSelectedAge(e.target.value as AgeGroup)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
                >
                  {AGE_GROUPS_CONFIG.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label} ({a.subTitle})
                    </option>
                  ))}
                </select>
              </div>

              {/* Cấp mục tiêu */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  2. Cấp mục tiêu:
                </label>
                <select
                  id="select-goals-level"
                  value={goalLevel}
                  onChange={(e) => setGoalLevel(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
                >
                  <option value="nam-hoc">Mục tiêu Năm học</option>
                  <option value="thang">Mục tiêu Tháng / Chủ đề / Dự án</option>
                  <option value="tuan">Mục tiêu Tuần</option>
                </select>
              </div>

              {/* Tên chủ đề */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  3. Tên Chủ đề / Dự án:
                </label>
                <input
                  id="input-goals-theme"
                  type="text"
                  value={themeName}
                  onChange={(e) => setThemeName(e.target.value)}
                  placeholder="Ví dụ: Bé và các bạn / Hoa quả mùa hè..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>

            </div>

            {/* LƯU Ý BẮT BUỘC VỀ MỤC TIÊU */}
            <div className="rounded-2xl bg-gradient-to-br from-cyan-950/70 via-slate-900 to-slate-900 border-2 border-cyan-500/50 p-5 sm:p-6 space-y-5 shadow-2xl">
              <div className="flex items-center gap-2.5 text-cyan-300 font-bold text-sm sm:text-base border-b border-cyan-500/30 pb-3">
                <ShieldCheck className="w-6 h-6 text-cyan-400 shrink-0" />
                <span className="uppercase tracking-wide font-black text-amber-300">LƯU Ý BẮT BUỘC VỀ MỤC TIÊU GIÁO DỤC</span>
              </div>

              <div className="space-y-3.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-500/30 space-y-2">
                  <div className="font-black text-cyan-300 uppercase tracking-wide flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>1. Riêng phần MỤC TIÊU NĂM:</span>
                  </div>
                  <ul className="list-disc list-inside pl-2 space-y-1.5 text-slate-200 text-xs sm:text-sm">
                    <li>Phải sử dụng <strong className="text-amber-300">NGUYÊN VĂN</strong> toàn bộ mục tiêu/YCCĐ trong 2 tệp đính kèm <em>“MT Nhà trẻ”</em> và <em>“MT Mẫu giáo”</em>.</li>
                    <li><strong className="text-rose-300">Không tự ý thêm, bớt, rút gọn, đổi nội dung hoặc thay mã mục tiêu.</strong></li>
                    <li><strong>Nhà trẻ:</strong> sử dụng đúng bộ mục tiêu cuối tuổi nhà trẻ trong tệp đính kèm (TC1.1 - TC7.2, TX1.1 - TX8.2, NN1.1 - NN7.1, NT1.1 - NT6.2, NgT1.1 - NgT4.2).</li>
                    <li><strong>Mẫu giáo:</strong> sử dụng đúng bộ mục tiêu cuối tuổi mẫu giáo trong tệp đính kèm (TC1.1 - TC7.4, TX1.1 - TX8.3, NN1.1 - NN7.3, NT1.1 - NT6.2, NgT1.1 - NgT7.3).</li>
                    <li>Phải giữ đúng <strong className="text-cyan-300">5 lĩnh vực:</strong> Thể chất; Tình cảm – xã hội; Ngôn ngữ; Nhận thức; Nghệ thuật.</li>
                  </ul>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div className="p-3.5 rounded-xl bg-slate-950/70 border border-blue-500/30 space-y-1.5">
                    <div className="font-bold text-blue-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                      <span>Khi tạo MỤC TIÊU THÁNG:</span>
                    </div>
                    <ul className="list-disc list-inside pl-1 space-y-1 text-slate-300 text-xs">
                      <li><strong className="text-rose-300">Không sinh mục tiêu mới.</strong></li>
                      <li>Chỉ lựa chọn các mục tiêu phù hợp từ <strong className="text-white">MỤC TIÊU NĂM</strong>.</li>
                      <li>Xếp đúng mục tiêu vào đúng lĩnh vực.</li>
                      <li>Lựa chọn phù hợp với tháng, chủ đề lớn, thời điểm và độ tuổi.</li>
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950/70 border border-purple-500/30 space-y-1.5">
                    <div className="font-bold text-purple-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
                      <span>Khi tạo MỤC TIÊU TUẦN:</span>
                    </div>
                    <ul className="list-disc list-inside pl-1 space-y-1 text-slate-300 text-xs">
                      <li>Chỉ lựa chọn từ <strong className="text-white">MỤC TIÊU THÁNG</strong>.</li>
                      <li>Phù hợp với chủ đề nhánh và nội dung trọng tâm của tuần.</li>
                      <li><strong className="text-rose-300">Không tự ý thêm mục tiêu</strong> ngoài kế hoạch tháng.</li>
                    </ul>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-emerald-500/30 space-y-2">
                  <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Khi tạo MỤC TIÊU NGÀY & SINH TÊN BÀI / HOẠT ĐỘNG:</span>
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-300">
                    <p>• <strong>Mục tiêu ngày:</strong> Chỉ lựa chọn từ <strong className="text-white">MỤC TIÊU TUẦN</strong>, chọn đúng mục tiêu thực sự được tổ chức trong ngày.</p>
                    <p>• <strong>Từ mục tiêu ngày, AI mới sinh tên bài/hoạt động cụ thể:</strong></p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-3 text-slate-200">
                      <div>✓ Đúng lĩnh vực</div>
                      <div>✓ Đúng độ tuổi</div>
                      <div>✓ Đúng chủ đề nhánh</div>
                      <div>✓ Phù hợp nội dung cần đạt của mục tiêu</div>
                      <div>✓ Không đặt tên chung chung</div>
                      <div>✓ Không lặp lại máy móc giữa các tuần</div>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-r from-rose-950/40 via-amber-950/40 to-slate-950 border border-amber-500/40 text-center space-y-1.5">
                  <div className="text-xs sm:text-sm font-black text-rose-300 uppercase tracking-wide">
                    ⛔ TUYỆT ĐỐI KHÔNG tự tạo thêm mục tiêu ngoài 2 tệp đính kèm
                  </div>
                  <div className="text-xs font-semibold text-amber-200">
                    Mục tiêu là GỐC – Kế hoạch và Hoạt động là CỤ THỂ HÓA.
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                id="btn-generate-goals-5"
                disabled={isGeneratingGoals}
                onClick={handleGenerate5DomainGoals}
                className="flex items-center gap-2.5 px-6 py-3 rounded-xl font-black text-sm bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/30 hover:scale-105 transition-all cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-5 h-5 text-amber-300" />
                <span>{isGeneratingGoals ? 'Đang tổng hợp mục tiêu...' : 'TẠO MỤC TIÊU 5 LĨNH VỰC'}</span>
              </button>
            </div>
          </div>

          {/* Goals Output Preview */}
          {generatedGoals && (
            <div className="space-y-4">
              <div className="no-print flex items-center justify-between bg-slate-900/90 p-4 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm font-bold text-white">Đã tạo hoàn tất bảng mục tiêu 5 lĩnh vực!</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExportGoalsDocx}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>📄 Tải Word (.docx)</span>
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow"
                  >
                    <Printer className="w-4 h-4" />
                    <span>📕 In / PDF</span>
                  </button>
                </div>
              </div>

              {/* Formatted A4 Standard Goals Table */}
              <div className="print-page bg-white text-black p-8 sm:p-12 rounded-2xl shadow-2xl font-times text-[13.5pt] leading-[1.3] select-text max-w-5xl mx-auto border border-slate-300">
                <div className="text-center space-y-1 mb-6">
                  <div className="font-bold text-[13pt] uppercase">
                    {settings.schoolName} - {settings.locationName}
                  </div>
                  <div className="text-xs">-----------------------------</div>
                  <div className="pt-2 text-[16pt] font-bold uppercase">
                    BẢNG MỤC TIÊU GIÁO DỤC 5 LĨNH VỰC PHÁT TRIỂN
                  </div>
                  <div className="text-[13pt] italic">
                    Độ tuổi: {generatedGoals.ageGroupLabel} • Chủ đề: {generatedGoals.themeName}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-black text-[13pt]">
                    <thead>
                      <tr className="bg-slate-100 font-bold text-center border-b border-black">
                        <th className="border border-black p-3 w-1/3 uppercase">
                          LĨNH VỰC PHÁT TRIỂN
                        </th>
                        <th className="border border-black p-3 w-2/3 uppercase">
                          MỤC TIÊU GIÁO DỤC (BÁM SÁT YCCĐ QĐ 388)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {/* Domain 1: Thể chất */}
                      <tr className="border-b border-black align-top">
                        <td className="border border-black p-3.5 font-bold text-center bg-slate-50/50">
                          THỂ CHẤT
                        </td>
                        <td className="border border-black p-3.5 space-y-1 text-justify">
                          {generatedGoals.physicalHealthGoals.map((g, i) => (
                            <p key={i}>{g}</p>
                          ))}
                        </td>
                      </tr>

                      {/* Domain 2: Tình cảm - Xã hội */}
                      <tr className="border-b border-black align-top">
                        <td className="border border-black p-3.5 font-bold text-center bg-slate-50/50">
                          TÌNH CẢM – XÃ HỘI
                        </td>
                        <td className="border border-black p-3.5 space-y-1 text-justify">
                          {generatedGoals.socialEmotionalGoals.map((g, i) => (
                            <p key={i}>{g}</p>
                          ))}
                        </td>
                      </tr>

                      {/* Domain 3: Ngôn ngữ */}
                      <tr className="border-b border-black align-top">
                        <td className="border border-black p-3.5 font-bold text-center bg-slate-50/50">
                          NGÔN NGỮ
                        </td>
                        <td className="border border-black p-3.5 space-y-1 text-justify">
                          {generatedGoals.languageGoals.map((g, i) => (
                            <p key={i}>{g}</p>
                          ))}
                        </td>
                      </tr>

                      {/* Domain 4: Nhận thức */}
                      <tr className="border-b border-black align-top">
                        <td className="border border-black p-3.5 font-bold text-center bg-slate-50/50">
                          NHẬN THỨC
                        </td>
                        <td className="border border-black p-3.5 space-y-1 text-justify">
                          {generatedGoals.cognitiveGoals.map((g, i) => (
                            <p key={i}>{g}</p>
                          ))}
                        </td>
                      </tr>

                      {/* Domain 5: Nghệ thuật */}
                      <tr className="border-b border-black align-top">
                        <td className="border border-black p-3.5 font-bold text-center bg-slate-50/50">
                          NGHỆ THUẬT
                        </td>
                        <td className="border border-black p-3.5 space-y-1 text-justify">
                          {generatedGoals.artisticGoals.map((g, i) => (
                            <p key={i}>{g}</p>
                          ))}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="mt-6 text-right text-[13pt] italic">
                  <p>{settings.locationName}, ngày ...... tháng ...... năm 20......</p>
                  <p className="font-bold not-italic uppercase mt-1">NGƯỜI LẬP KẾ HOẠCH</p>
                  <div className="h-14"></div>
                  <p className="font-bold not-italic">{user.fullName}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: KẾ HOẠCH NĂM HỌC */}
      {activePlanTab === 'year' && (
        <div className="space-y-6">
          <div className="no-print rounded-3xl bg-slate-900/95 border-2 border-amber-500/40 p-6 sm:p-8 space-y-6 glow-border-amber shadow-2xl">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Kế hoạch giáo dục năm học tổng thể (Phụ lục 2 - QĐ 388/QĐ-BGDĐT)
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white">XÂY DỰNG KẾ HOẠCH NĂM HỌC</h2>
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1">
                  AI tạo lại toàn bộ kế hoạch năm theo đúng độ tuổi đã chọn: Căn cứ pháp lý, Đặc điểm tình hình, Mục tiêu 5 lĩnh vực YCCĐ chuẩn và Bảng phân bổ 9 tháng (Tháng 9 → Tháng 5).
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  id="toggle-yearly-rules-btn"
                  onClick={() => setShowYearlyPedagogyRules(!showYearlyPedagogyRules)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-amber-800/60 hover:bg-amber-700/80 text-amber-200 border border-amber-500/40 shadow cursor-pointer transition-all"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>{showYearlyPedagogyRules ? 'Ẩn 13 Nguyên tắc sư phạm' : '13 Nguyên tắc sư phạm bắt buộc'}</span>
                </button>
                {generatedYearlyPlan && (
                  <button
                    id="export-yearly-docx-btn"
                    onClick={handleExportYearlyDocx}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white shadow cursor-pointer transition-all"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>Xuất Word (.docx)</span>
                  </button>
                )}
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-rose-600 hover:bg-rose-500 text-white shadow cursor-pointer transition-all"
                >
                  <Printer className="w-4 h-4" />
                  <span>In / PDF</span>
                </button>
              </div>
            </div>

            {/* 13 Pedagogy rules box */}
            {showYearlyPedagogyRules && (
              <div className="rounded-2xl bg-amber-950/40 border border-amber-500/40 p-5 space-y-3 text-xs sm:text-sm text-amber-100">
                <div className="flex items-center gap-2 font-bold text-amber-300 text-sm sm:text-base">
                  <ShieldCheck className="w-5 h-5 text-amber-400" />
                  YÊU CẦU BẮT BUỘC KHI TẠO KẾ HOẠCH GIÁO DỤC NĂM HỌC (QĐ 388/QĐ-BGDĐT)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1.5 bg-slate-900/60 p-3 rounded-xl border border-amber-500/20">
                    <p className="font-bold text-amber-300">1. Xác định Mục tiêu năm học theo độ tuổi:</p>
                    <p>• <span className="text-amber-200">Nhà trẻ (24-36 tháng):</span> Dùng đích YCCĐ cuối nhà trẻ, không lấy mục tiêu mẫu giáo.</p>
                    <p>• <span className="text-amber-200">Mẫu giáo 3-4 tuổi:</span> Nhận biết, mô tả đơn giản, thao tác cụ thể theo cô.</p>
                    <p>• <span className="text-amber-200">Mẫu giáo 4-5 tuổi:</span> So sánh, phân loại, phối hợp nhóm nhỏ, giải thích đơn giản.</p>
                    <p>• <span className="text-amber-200">Mẫu giáo 5-6 tuổi:</span> Vận dụng, suy luận, thử nghiệm khoa học, chuẩn bị vào Lớp 1.</p>
                    <p>• <span className="text-amber-200">Đủ 5 lĩnh vực:</span> Thể chất, Tình cảm – Xã hội, Ngôn ngữ, Nhận thức, Nghệ thuật.</p>
                  </div>
                  <div className="space-y-1.5 bg-slate-900/60 p-3 rounded-xl border border-amber-500/20">
                    <p className="font-bold text-amber-300">2. Nội dung & Phân bổ 9 tháng (Tháng 9 → 5):</p>
                    <p>• <span className="text-amber-200">Mục tiêu là GỐC:</span> Nội dung bắt nguồn từ mục tiêu và phục vụ mục tiêu rõ ràng.</p>
                    <p>• <span className="text-amber-200">Tính đồng tâm & kế thừa:</span> Kiến thức, kỹ năng phát triển nâng cao dần qua từng tháng.</p>
                    <p>• <span className="text-amber-200">Cấu trúc 9 tháng:</span> Mỗi tháng có Chủ đề, Mục tiêu trọng tâm (mã [TC...], [NN...]), Nội dung cốt lõi, Phương pháp & Môi trường.</p>
                    <p>• <span className="text-amber-200">Phân hóa theo độ tuổi:</span> Đổi độ tuổi sẽ sinh lại toàn bộ mục tiêu và nội dung tương ứng.</p>
                  </div>
                </div>
              </div>
            )}

            {/* Input form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Năm học áp dụng:</label>
                <input
                  type="text"
                  value={schoolYear}
                  onChange={(e) => setSchoolYear(e.target.value)}
                  placeholder="Ví dụ: 2026 – 2027"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:border-amber-400 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Độ tuổi giáo dục:</label>
                <select
                  value={selectedYearAge}
                  onChange={(e) => setSelectedYearAge(e.target.value as AgeGroup)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:border-amber-400 outline-none"
                >
                  {AGE_GROUPS_CONFIG.map((a) => (
                    <option key={a.id} value={a.id}>{a.label}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  Ghi chú & Định hướng trọng tâm của lớp / trường:
                </label>
                <input
                  type="text"
                  value={yearlyTeacherNotes}
                  onChange={(e) => setYearlyTeacherNotes(e.target.value)}
                  placeholder="Ví dụ: Tập trung giáo dục 4 phẩm chất cốt lõi, tăng cường Tiếng Việt, trải nghiệm thực tế..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:border-amber-400 outline-none"
                />
              </div>
            </div>

            {/* Prominent Action Button */}
            <div className="flex justify-center pt-2">
              <button
                id="generate-yearly-plan-btn"
                onClick={handleGenerateYearlyPlan}
                disabled={isGeneratingYearlyPlan}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl text-sm sm:text-base font-black uppercase tracking-wider text-slate-950 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:from-amber-300 hover:to-yellow-400 shadow-xl shadow-amber-500/25 hover:shadow-amber-500/40 flex items-center justify-center gap-3 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isGeneratingYearlyPlan ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin text-slate-950" />
                    <span>AI ĐANG TỔNG HỢP KẾ HOẠCH NĂM HỌC...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-slate-950" />
                    <span>TẠO KẾ HOẠCH NĂM</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Formatted Yearly Plan Document */}
          <div className="print-page bg-white text-black p-8 sm:p-12 rounded-2xl shadow-2xl font-times text-[13.5pt] leading-[1.3] select-text max-w-5xl mx-auto border border-slate-300 space-y-6">
            <div className="text-center space-y-1">
              <div className="font-bold text-[13pt] uppercase">{settings.schoolName} - {settings.locationName}</div>
              <div className="text-xs">-----------------------------</div>
              <div className="pt-2 text-[17pt] font-bold uppercase">
                KẾ HOẠCH GIÁO DỤC NĂM HỌC {generatedYearlyPlan ? generatedYearlyPlan.schoolYear : schoolYear}
              </div>
              <div className="text-[13.5pt] font-bold italic">
                Lớp: {generatedYearlyPlan ? generatedYearlyPlan.ageGroupLabel : AGE_GROUPS_CONFIG.find(a => a.id === selectedYearAge)?.label}
              </div>
            </div>

            {/* I. Căn cứ */}
            <div className="space-y-1">
              <h3 className="font-bold text-[14pt]">I. CĂN CỨ XÂY DỰNG KẾ HOẠCH</h3>
              {generatedYearlyPlan && generatedYearlyPlan.legalBases.length > 0 ? (
                generatedYearlyPlan.legalBases.map((b, idx) => (
                  <p key={idx} className="text-justify">{b.startsWith('-') ? b : `- ${b}`}</p>
                ))
              ) : (
                <>
                  <p className="text-justify">- Căn cứ Quyết định số 388/QĐ-BGDĐT ngày 12/02/2026 của Bộ Giáo dục và Đào tạo ban hành Chương trình Giáo dục mầm non thí điểm.</p>
                  <p className="text-justify">- Căn cứ Hướng dẫn thực hiện nhiệm vụ năm học {schoolYear} của Sở GD&ĐT và Phòng GD&ĐT.</p>
                  <p className="text-justify">- Căn cứ Kế hoạch phát triển chương trình giáo dục nhà trường của {settings.schoolName}.</p>
                  <p className="text-justify">- Căn cứ Bộ tài liệu tập huấn hướng dẫn thực hiện CT GDMN thí điểm của Bộ GD&ĐT.</p>
                  <p className="text-justify">- Căn cứ đặc điểm tâm sinh lý, khả năng và nhu cầu thực tế của trẻ em tại địa phương {settings.locationName}.</p>
                </>
              )}
            </div>

            {/* II. Đặc điểm tình hình */}
            <div className="space-y-1">
              <h3 className="font-bold text-[14pt]">II. ĐẶC ĐIỂM TÌNH HÌNH</h3>
              {generatedYearlyPlan ? (
                <>
                  <p>- <span className="font-bold">1. Đặc điểm trẻ:</span> {generatedYearlyPlan.currentSituation.childCharacteristics.join(' ')}</p>
                  <p>- <span className="font-bold">2. Đội ngũ giáo viên:</span> {generatedYearlyPlan.currentSituation.teachingStaff.join(' ')}</p>
                  <p>- <span className="font-bold">3. Cơ sở vật chất:</span> {generatedYearlyPlan.currentSituation.facilities.join(' ')}</p>
                  <p>- <span className="font-bold">4. Thuận lợi:</span> {generatedYearlyPlan.currentSituation.advantages.join(' ')}</p>
                  <p>- <span className="font-bold">5. Khó khăn:</span> {generatedYearlyPlan.currentSituation.difficulties.join(' ')}</p>
                </>
              ) : (
                <>
                  <p>- <span className="font-bold">1. Đặc điểm trẻ:</span> Trẻ khỏe mạnh, nhanh nhẹn, thích khám phá, tích cực tham gia các hoạt động chơi và trải nghiệm theo độ tuổi {AGE_GROUPS_CONFIG.find(a => a.id === selectedYearAge)?.label}.</p>
                  <p>- <span className="font-bold">2. Đội ngũ giáo viên:</span> 100% giáo viên đạt chuẩn trình độ đào tạo, tâm huyết, yêu nghề mến trẻ, chủ động tiếp cận phương pháp dạy học phát triển năng lực và thiết kế học tập phổ quát (UDL).</p>
                  <p>- <span className="font-bold">3. Cơ sở vật chất:</span> Phòng học thoáng mát, trang bị đầy đủ góc hoạt động mở, đồ dùng đồ chơi phong phú, an toàn tuyệt đối.</p>
                  <p>- <span className="font-bold">4. Thuận lợi:</span> Nhận được sự chỉ đạo sát sao của Ban giám hiệu và sự phối hợp đồng hành nhiệt tình của Hội cha mẹ học sinh.</p>
                  <p>- <span className="font-bold">5. Khó khăn:</span> Một số trẻ mới ra lớp còn bỡ ngỡ; vốn từ tiếng Việt của một số cháu cần được tăng cường thường xuyên trong sinh hoạt.</p>
                </>
              )}
            </div>

            {/* III. Mục tiêu 5 lĩnh vực */}
            <div className="space-y-2">
              <h3 className="font-bold text-[14pt]">III. MỤC TIÊU GIÁO DỤC THEO ĐỘ TUỔI (5 LĨNH VỰC THEO YCCĐ)</h3>
              <table className="w-full border-collapse border border-black text-[13pt]">
                <thead>
                  <tr className="bg-slate-100 text-center font-bold">
                    <th className="border border-black p-2 w-1/4">LĨNH VỰC</th>
                    <th className="border border-black p-2 w-3/4">MỤC TIÊU CỤ THỂ THEO YCCĐ & MỨC ĐỘ YÊU CẦU</th>
                  </tr>
                </thead>
                <tbody>
                  {generatedYearlyPlan && generatedYearlyPlan.domainGoals.length > 0 ? (
                    generatedYearlyPlan.domainGoals.map((dg, idx) => (
                      <tr key={idx}>
                        <td className="border border-black p-2 font-bold text-center align-top">{dg.domainLabel}</td>
                        <td className="border border-black p-2 space-y-1.5">
                          {dg.goals.map((g, gIdx) => (
                            <div key={gIdx} className="text-justify">
                              <span className="font-bold text-blue-900">[{g.code}] </span>
                              <span>{g.targetStatement}</span>
                              {g.levelExpectation && (
                                <span className="text-slate-600 italic"> (Mức độ: {g.levelExpectation})</span>
                              )}
                            </div>
                          ))}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <>
                      <tr>
                        <td className="border border-black p-2 font-bold text-center">Thể chất</td>
                        <td className="border border-black p-2">Trẻ có sức khỏe tốt, hào hứng tham gia hoạt động thể chất, thực hiện thuần thục các vận động cơ bản (đi, chạy, nhảy, tung bắt bóng), phối hợp khéo léo vận động tinh và có thói quen tự phục vụ tốt.</td>
                      </tr>
                      <tr>
                        <td className="border border-black p-2 font-bold text-center">Tình cảm – XH</td>
                        <td className="border border-black p-2">Hình thành 4 phẩm chất cốt lõi (Yêu thương, Tôn trọng, Trung thực, Trách nhiệm). Trẻ biết chia sẻ, hợp tác, tự tin giao tiếp và thích ứng tốt với môi trường lớp học.</td>
                      </tr>
                      <tr>
                        <td className="border border-black p-2 font-bold text-center">Ngôn ngữ</td>
                        <td className="border border-black p-2">Trẻ nghe hiểu lời nói, diễn đạt câu trọn vẹn, đọc thơ kể chuyện mạch lạc, làm quen với sách tranh và nhận biết chữ cái tiếng Việt.</td>
                      </tr>
                      <tr>
                        <td className="border border-black p-2 font-bold text-center">Nhận thức</td>
                        <td className="border border-black p-2">Khơi dậy tính tò mò, ham khám phá khoa học; nắm vững các khái niệm toán học sơ đẳng (đếm, so sánh, hình khối, không gian); biết suy luận và giải quyết vấn đề đơn giản.</td>
                      </tr>
                      <tr>
                        <td className="border border-black p-2 font-bold text-center">Nghệ thuật</td>
                        <td className="border border-black p-2">Cảm nhận vẻ đẹp thiên nhiên và cuộc sống; tự tin hát múa, vận động theo nhạc; sáng tạo sản phẩm tạo hình từ nguyên vật liệu tự nhiên mang nét độc đáo riêng.</td>
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
            </div>

            {/* IV. Nội dung giáo dục năm học */}
            {generatedYearlyPlan && generatedYearlyPlan.educationalContents && generatedYearlyPlan.educationalContents.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-bold text-[14pt]">IV. NỘI DUNG GIÁO DỤC NĂM HỌC (CĂN CỨ MỤC TIÊU)</h3>
                <div className="space-y-3">
                  {generatedYearlyPlan.educationalContents.map((ec, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <p className="font-bold text-blue-900">• Lĩnh vực: {ec.domainLabel}</p>
                      <ul className="list-disc pl-5 space-y-1 mt-1 text-[12.5pt]">
                        {ec.items.map((item, iIdx) => (
                          <li key={iIdx}>
                            <span className="font-bold text-slate-800">{item.contentTitle}</span>
                            {item.servesGoalCode && (
                              <span className="text-blue-800 text-xs italic block mt-0.5">({item.servesGoalCode})</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* V. Dự kiến phân bổ nội dung 9 tháng */}
            <div className="space-y-2">
              <h3 className="font-bold text-[14pt]">
                {generatedYearlyPlan?.educationalContents?.length ? 'V' : 'IV'}. DỰ KIẾN PHÂN BỔ NỘI DUNG VÀO 9 THÁNG TRONG NĂM HỌC (THÁNG 9 → THÁNG 5)
              </h3>
              <table className="w-full border-collapse border border-black text-[12pt]">
                <thead>
                  <tr className="bg-slate-100 text-center font-bold">
                    <th className="border border-black p-2 w-16">Tháng</th>
                    <th className="border border-black p-2 w-48">Chủ đề / Dự án</th>
                    <th className="border border-black p-2 w-44">Mục tiêu trọng tâm</th>
                    <th className="border border-black p-2">Nội dung cốt lõi</th>
                    <th className="border border-black p-2 w-48">Phương pháp & Môi trường</th>
                  </tr>
                </thead>
                <tbody>
                  {generatedYearlyPlan && generatedYearlyPlan.monthlyDistribution.length > 0 ? (
                    generatedYearlyPlan.monthlyDistribution.map((m, idx) => (
                      <tr key={idx}>
                        <td className="border border-black p-2 font-bold text-center align-top">{m.month}</td>
                        <td className="border border-black p-2 font-semibold align-top">{m.mainTheme}</td>
                        <td className="border border-black p-2 align-top text-blue-900 font-medium">
                          {m.allocatedGoals.join(', ')}
                        </td>
                        <td className="border border-black p-2 align-top text-justify">{m.coreContent}</td>
                        <td className="border border-black p-2 align-top text-slate-700">{m.methodAndEnvironment}</td>
                      </tr>
                    ))
                  ) : (
                    [
                      { m: 'Tháng 9', t: 'Trường Mầm Non của bé', g: '[TC 1.1], [TX 1.2], [TX 6.4]', c: 'Làm quen bạn bè, nề nếp lớp học, tự phục vụ', p: 'Trò chơi đóng vai, góc trải nghiệm lớp học' },
                      { m: 'Tháng 10', t: 'Bản thân và gia đình ấm áp', g: '[TC 6.1], [TX 1.2], [NN 2.1]', c: 'Nhận biết bản thân, yêu thương người thân, chia sẻ', p: 'Album ảnh gia đình, trò chuyện trải nghiệm' },
                      { m: 'Tháng 11', t: 'Nghề nghiệp quanh em - Tri ân cô giáo', g: '[TX 4.1], [NN 3.2], [NT 3.1]', c: 'Kính trọng người lao động, tìm hiểu dụng cụ nghề', p: 'Góc phân vai bác sĩ, thợ xây, làm thiệp tặng cô' },
                      { m: 'Tháng 12', t: 'Thế giới Thực vật & Ngày hội mùa đông', g: '[TC 3.1], [NT 1.1], [NgT 3.1]', c: 'Khám phá hoa quả, rau củ, giữ ấm cơ thể', p: 'Vườn cây của bé, thí nghiệm nảy mầm' },
                      { m: 'Tháng 1', t: 'Thế giới Động vật đáng yêu', g: '[TC 3.1], [NN 3.2], [NgT 2.1]', c: 'Yêu quý và bảo vệ vật nuôi, con vật trong rừng', p: 'Sa bàn con vật, trò chơi vận động mô phỏng' },
                      { m: 'Tháng 2', t: 'Tết Nguyên Đán và Mùa Xuân', g: '[TX 4.1], [NN 2.1], [NT 4.1]', c: 'Hiểu phong tục đón Tết, văn hóa truyền thống', p: 'Gói bánh chưng mô hình, trang trí cành đào' },
                      { m: 'Tháng 3', t: 'Giao thông an toàn', g: '[TC 3.1], [NN 1.2], [NT 3.1]', c: 'Nhận biết biển báo giao thông, quy tắc qua đường', p: 'Mô hình sa bàn ngã tư đường phố' },
                      { m: 'Tháng 4', t: 'Nước và các hiện tượng tự nhiên', g: '[NT 1.1], [NT 4.1], [NgT 3.1]', c: 'Thí nghiệm chất tan, bảo vệ nguồn nước sạch', p: 'Góc nước cát, thí nghiệm khoa học nước' },
                      { m: 'Tháng 5', t: 'Bác Hồ kính yêu - Bé sẵn sàng lên lớp', g: '[TX 4.1], [NN 3.2], [TC 1.1]', c: 'Lòng biết ơn Bác Hồ, tâm thế tự tin chuyển cấp', p: 'Tham quan trường tiểu học, triển lãm sản phẩm' },
                    ].map((row, idx) => (
                      <tr key={idx}>
                        <td className="border border-black p-2 font-bold text-center align-top">{row.m}</td>
                        <td className="border border-black p-2 font-semibold align-top">{row.t}</td>
                        <td className="border border-black p-2 align-top text-blue-900 font-medium">{row.g}</td>
                        <td className="border border-black p-2 align-top">{row.c}</td>
                        <td className="border border-black p-2 align-top">{row.p}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* VI. Tổ chức thực hiện (nếu có) */}
            {generatedYearlyPlan?.implementation && (
              <div className="space-y-2">
                <h3 className="font-bold text-[14pt]">VI. TỔ CHỨC THỰC HIỆN</h3>
                <div className="space-y-1.5 text-justify text-[13pt]">
                  <p>
                    <span className="font-bold">1. Ban Giám hiệu (Hiệu trưởng / Phó Hiệu trưởng): </span>
                    {[...(generatedYearlyPlan.implementation.principal || []), ...(generatedYearlyPlan.implementation.vicePrincipal || [])].join(' ')}
                  </p>
                  <p>
                    <span className="font-bold">2. Tổ chuyên môn: </span>
                    {(generatedYearlyPlan.implementation.subjectGroup || []).join(' ')}
                  </p>
                  <p>
                    <span className="font-bold">3. Giáo viên phụ trách lớp: </span>
                    {(generatedYearlyPlan.implementation.teacher || []).join(' ')}
                  </p>
                  <p>
                    <span className="font-bold">4. Phối hợp cha mẹ học sinh và cộng đồng: </span>
                    {(generatedYearlyPlan.implementation.parentsAndCommunity || []).join(' ')}
                  </p>
                </div>
              </div>
            )}

            {/* VII. Đánh giá kế hoạch (nếu có) */}
            {generatedYearlyPlan?.evaluation && generatedYearlyPlan.evaluation.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-bold text-[14pt]">VII. ĐÁNH GIÁ THỰC HIỆN KẾ HOẠCH</h3>
                <ul className="list-disc pl-5 space-y-1 text-justify text-[13pt]">
                  {generatedYearlyPlan.evaluation.map((ev, idx) => (
                    <li key={idx}>{ev}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-4 grid grid-cols-2 text-center text-[13pt]">
              <div>
                <p className="font-bold uppercase">HIỆU TRƯỞNG DUYỆT</p>
                <div className="h-14"></div>
                <p className="font-bold">{settings.principalName}</p>
              </div>
              <div>
                <p className="italic">{settings.locationName}, ngày ...... tháng ...... năm 20......</p>
                <p className="font-bold uppercase mt-1">NGƯỜI LẬP KẾ HOẠCH</p>
                <div className="h-14"></div>
                <p className="font-bold">{user.fullName}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: KẾ HOẠCH THÁNG */}
      {activePlanTab === 'month' && (
        <div className="space-y-6">
          {/* Controls & Generator Form */}
          <div className="no-print rounded-3xl bg-slate-900/95 border-2 border-emerald-500/40 p-6 sm:p-8 space-y-6 glow-border-emerald shadow-2xl">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Chuẩn QĐ 388/QĐ-BGDĐT – 5 Lĩnh vực phát triển</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">KẾ HOẠCH THÁNG / CHỦ ĐỀ</h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
                  Thiết lập mục tiêu 5 lĩnh vực, cụ thể hóa nội dung giáo dục, phân bổ 4 tuần chủ đề nhánh và hình thức tổ chức sinh hoạt hằng ngày.
                </p>
              </div>
              <button
                onClick={() => setShowMonthlyPedagogyRules(!showMonthlyPedagogyRules)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 transition-all"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>{showMonthlyPedagogyRules ? 'Ẩn quy chuẩn sư phạm' : 'Quy chuẩn QĐ 388'}</span>
              </button>
            </div>

            {/* Pedagogy rules callout */}
            {showMonthlyPedagogyRules && (
              <div className="rounded-2xl bg-emerald-950/40 border border-emerald-500/30 p-4 text-xs space-y-2 text-emerald-200">
                <p className="font-bold flex items-center gap-1.5 text-emerald-300">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  Chuỗi liên kết kế hoạch tháng bắt buộc:
                </p>
                <p className="text-slate-300 pl-5">
                  ĐỘ TUỔI → MỤC TIÊU NĂM CỦA ĐỘ TUỔI → THÁNG THỰC HIỆN → TÊN CHỦ ĐỀ LỚN → CÁC CHỦ ĐỀ NHÁNH/TUẦN → LỰA CHỌN MỤC TIÊU PHÙ HỢP → CỤ THỂ HÓA THÀNH MỤC TIÊU THÁNG → NỘI DUNG GIÁO DỤC → PHÂN BỔ CÁC TUẦN & HÌNH THỨC TỔ CHỨC.
                </p>
                <p className="text-slate-300 pl-5 italic">
                  * Mỗi chủ đề tháng sinh nội dung riêng biệt phù hợp với chủ đề; không tái sử dụng nội dung cũ.
                </p>
              </div>
            )}

            {/* Age Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                1. Chọn độ tuổi áp dụng:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {AGE_GROUPS_CONFIG.map((age) => (
                  <button
                    key={age.id}
                    onClick={() => {
                      setSelectedMonthAge(age.id);
                      const themes = getMainThemesForAge(age.id);
                      if (themes && themes.length > 0) {
                        setMonthlyTheme(themes[0].mainTheme);
                      }
                    }}
                    className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-center border ${
                      selectedMonthAge === age.id
                        ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg shadow-emerald-600/30 ring-2 ring-emerald-400/40'
                        : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {age.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Month input */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  2. Tháng thực hiện:
                </label>
                <input
                  type="text"
                  value={monthName}
                  onChange={(e) => setMonthName(e.target.value)}
                  placeholder="VD: Tháng 9, Tháng 10..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
                <div className="flex flex-wrap gap-1 pt-1">
                  {['Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12', 'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5'].map((m) => (
                    <button
                      key={m}
                      onClick={() => setMonthName(m)}
                      className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                        monthName === m ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/50' : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Theme Name input */}
              <div className="space-y-2 md:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                    3. Tên chủ đề tháng:
                  </label>
                  <span className="text-[11px] text-emerald-400">Gợi ý theo độ tuổi & tháng</span>
                </div>
                <input
                  type="text"
                  value={monthlyTheme}
                  onChange={(e) => setMonthlyTheme(e.target.value)}
                  placeholder="VD: Trường Mầm Non Của Bé, Bản Thân, Gia Đình..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-semibold"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {getMainThemesForAge(selectedMonthAge).slice(0, 4).map((t, idx) => (
                    <button
                      key={t.monthOrder || idx}
                      onClick={() => setMonthlyTheme(t.mainTheme)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all text-left truncate max-w-[200px] ${
                        monthlyTheme === t.mainTheme
                          ? 'bg-emerald-600/40 text-emerald-200 border border-emerald-400'
                          : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border border-slate-700/60'
                      }`}
                      title={t.mainTheme}
                    >
                      {t.mainTheme}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Duration Input */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                4. Thời gian thực hiện:
              </label>
              <input
                type="text"
                value={monthlyDuration}
                onChange={(e) => setMonthlyDuration(e.target.value)}
                placeholder="VD: 4 tuần (Từ 01/09 đến 30/09)"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* 1. Large Button: [ ✨ TẠO KẾ HOẠCH THÁNG / CHỦ ĐỀ ] */}
            <div className="pt-2">
              <button
                onClick={handleGenerateMonthlyPlan}
                disabled={isGeneratingMonthlyPlan}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-400 text-white font-black text-base sm:text-lg flex items-center justify-center gap-3 shadow-xl hover:shadow-emerald-500/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {isGeneratingMonthlyPlan ? (
                  <>
                    <RefreshCw className="w-6 h-6 animate-spin text-white" />
                    <span>[ ⏳ ĐANG TẠO KẾ HOẠCH... ]</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-6 h-6 text-amber-300 animate-pulse" />
                    <span>[ ✨ TẠO KẾ HOẠCH THÁNG / CHỦ ĐỀ ]</span>
                  </>
                )}
              </button>
            </div>

            {/* 9. Notice if input modified after generation */}
            {generatedMonthlyPlan && lastGeneratedMonthlyKey !== `${selectedMonthAge}___${monthName}___${monthlyTheme}` && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs animate-pulse">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-400" />
                <span>
                  Bạn vừa thay đổi thông tin (Độ tuổi/Tháng/Chủ đề). Bấm nút <strong>[ ✨ TẠO KẾ HOẠCH THÁNG / CHỦ ĐỀ ]</strong> để AI sinh lại kế hoạch mới tương ứng!
                </span>
              </div>
            )}
          </div>

          {/* 5. Action Buttons Toolbar when generated */}
          {generatedMonthlyPlan && (
            <div className="no-print flex items-center justify-between flex-wrap gap-3 p-4 rounded-2xl bg-slate-900 border border-emerald-500/30 shadow-lg">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></div>
                <span className="text-xs font-bold text-emerald-300 uppercase">
                  Đã tạo xong kế hoạch: {generatedMonthlyPlan.month} – {generatedMonthlyPlan.theme}
                </span>
              </div>
              <div className="flex items-center flex-wrap gap-2">
                <button
                  onClick={handleStartEditMonthly}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 shadow transition-all hover:scale-105"
                >
                  <Edit3 className="w-4 h-4 text-amber-400" />
                  <span>[ ✏️ CHỈNH SỬA ]</span>
                </button>
                <button
                  onClick={handleExportMonthlyDocx}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow transition-all hover:scale-105"
                >
                  <FileText className="w-4 h-4" />
                  <span>[ 📄 TẢI WORD ]</span>
                </button>
                <button
                  onClick={handlePrintMonthly}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow transition-all hover:scale-105"
                >
                  <FileDown className="w-4 h-4" />
                  <span>[ 📥 TẢI PDF ]</span>
                </button>
                <button
                  onClick={handlePrintMonthly}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow transition-all hover:scale-105"
                >
                  <Printer className="w-4 h-4" />
                  <span>[ 🖨️ IN ]</span>
                </button>
              </div>
            </div>
          )}

          {/* Formatted Monthly Document Display */}
          {generatedMonthlyPlan ? (
            <div className="print-page bg-white text-black p-8 sm:p-12 rounded-2xl shadow-2xl font-times text-[13pt] leading-[1.3] select-text max-w-5xl mx-auto border border-slate-300 space-y-6">
              {/* National Header */}
              <div className="grid grid-cols-2 text-center text-[12.5pt]">
                <div>
                  <div className="font-bold uppercase">{settings.schoolName || generatedMonthlyPlan.schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN'}</div>
                  <div className="text-[12pt] uppercase">{settings.locationName || generatedMonthlyPlan.locationName || 'XÃ DÀO SAN'}</div>
                </div>
                <div>
                  <div className="font-bold uppercase">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
                  <div className="font-bold">Độc lập - Tự do - Hạnh phúc</div>
                </div>
              </div>

              {/* Title */}
              <div className="text-center space-y-1 pt-2">
                <div className="text-[16pt] font-bold uppercase tracking-tight">
                  KẾ HOẠCH GIÁO DỤC {generatedMonthlyPlan.month.toUpperCase()}
                </div>
                <div className="text-[14pt] font-bold uppercase text-slate-800">
                  CHỦ ĐỀ: {generatedMonthlyPlan.theme.toUpperCase()}
                </div>
                <div className="text-[12.5pt] italic text-slate-700">
                  Độ tuổi: {generatedMonthlyPlan.ageGroupLabel || generatedMonthlyPlan.ageGroup} | Thời gian: {generatedMonthlyPlan.duration} | Giáo viên: {generatedMonthlyPlan.teacherName || user.fullName}
                </div>
              </div>

              {/* PHẦN I: MỤC TIÊU GIÁO DỤC */}
              <div className="space-y-3">
                <h3 className="font-bold text-[13.5pt] uppercase border-b border-black pb-1">
                  I. MỤC TIÊU GIÁO DỤC CỦA THÁNG / CHỦ ĐỀ (BÁM SÁT QĐ 388/QĐ-BGDĐT)
                </h3>
                
                {/* 1. Thể chất */}
                <div>
                  <p className="font-bold">1. Phát triển Thể chất:</p>
                  <ul className="list-none space-y-1 pl-3">
                    {generatedMonthlyPlan.goals.physical.map((g, idx) => (
                      <li key={idx} className="text-[12.5pt]">{g.startsWith('-') ? g : `- ${g}`}</li>
                    ))}
                  </ul>
                </div>

                {/* 2. Tình cảm xã hội */}
                <div>
                  <p className="font-bold">2. Phát triển Tình cảm – Xã hội:</p>
                  <ul className="list-none space-y-1 pl-3">
                    {generatedMonthlyPlan.goals.socialEmotional.map((g, idx) => (
                      <li key={idx} className="text-[12.5pt]">{g.startsWith('-') ? g : `- ${g}`}</li>
                    ))}
                  </ul>
                </div>

                {/* 3. Ngôn ngữ */}
                <div>
                  <p className="font-bold">3. Phát triển Ngôn ngữ:</p>
                  <ul className="list-none space-y-1 pl-3">
                    {generatedMonthlyPlan.goals.language.map((g, idx) => (
                      <li key={idx} className="text-[12.5pt]">{g.startsWith('-') ? g : `- ${g}`}</li>
                    ))}
                  </ul>
                </div>

                {/* 4. Nhận thức */}
                <div>
                  <p className="font-bold">4. Phát triển Nhận thức:</p>
                  <ul className="list-none space-y-1 pl-3">
                    {generatedMonthlyPlan.goals.cognitive.map((g, idx) => (
                      <li key={idx} className="text-[12.5pt]">{g.startsWith('-') ? g : `- ${g}`}</li>
                    ))}
                  </ul>
                </div>

                {/* 5. Nghệ thuật */}
                <div>
                  <p className="font-bold">5. Phát triển Nghệ thuật:</p>
                  <ul className="list-none space-y-1 pl-3">
                    {generatedMonthlyPlan.goals.artistic.map((g, idx) => (
                      <li key={idx} className="text-[12.5pt]">{g.startsWith('-') ? g : `- ${g}`}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* PHẦN II: NỘI DUNG GIÁO DỤC TRỌNG TÂM */}
              {generatedMonthlyPlan.educationalContents && generatedMonthlyPlan.educationalContents.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-bold text-[13.5pt] uppercase border-b border-black pb-1">
                    II. NỘI DUNG GIÁO DỤC TRỌNG TÂM CỦA THÁNG
                  </h3>
                  <table className="w-full border-collapse border border-black text-[12.5pt]">
                    <thead>
                      <tr className="bg-slate-100 text-center font-bold">
                        <th className="border border-black p-2 w-[30%]">LĨNH VỰC GIÁO DỤC</th>
                        <th className="border border-black p-2 w-[70%]">NỘI DUNG GIÁO DỤC CỤ THỂ THEO CHỦ ĐỀ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {generatedMonthlyPlan.educationalContents.map((item, idx) => (
                        <tr key={idx}>
                          <td className="border border-black p-2.5 font-bold align-top bg-slate-50/50">
                            {item.domainLabel}
                          </td>
                          <td className="border border-black p-2.5 align-top">
                            <ul className="space-y-1">
                              {item.items.map((it, iIdx) => (
                                <li key={iIdx}>{it.startsWith('-') ? it : `- ${it}`}</li>
                              ))}
                            </ul>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* PHẦN III: PHÂN BỔ CHỦ ĐỀ NHÁNH VÀ HOẠT ĐỘNG CÁC TUẦN */}
              {generatedMonthlyPlan.weeklyThemes && generatedMonthlyPlan.weeklyThemes.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-bold text-[13.5pt] uppercase border-b border-black pb-1">
                    III. PHÂN BỔ CHỦ ĐỀ NHÁNH VÀ NỘI DUNG GIÁO DỤC CÁC TUẦN
                  </h3>
                  <table className="w-full border-collapse border border-black text-[12.5pt]">
                    <thead>
                      <tr className="bg-slate-100 text-center font-bold">
                        <th className="border border-black p-2 w-20">TUẦN</th>
                        <th className="border border-black p-2 w-[28%]">TÊN CHỦ ĐỀ NHÁNH</th>
                        <th className="border border-black p-2 w-[20%]">THỜI GIAN</th>
                        <th className="border border-black p-2">NỘI DUNG TRỌNG TÂM & HOẠT ĐỘNG</th>
                      </tr>
                    </thead>
                    <tbody>
                      {generatedMonthlyPlan.weeklyThemes.map((wt, idx) => (
                        <tr key={idx}>
                          <td className="border border-black p-2.5 font-bold text-center align-top bg-slate-50/50">
                            {wt.week}
                          </td>
                          <td className="border border-black p-2.5 font-bold align-top">
                            {wt.subTheme}
                          </td>
                          <td className="border border-black p-2.5 text-center align-top">
                            {wt.timeframe}
                          </td>
                          <td className="border border-black p-2.5 align-top">
                            <p className="mb-1">{wt.focusContent}</p>
                            {wt.keyActivities && (
                              <p className="text-[12pt] italic text-slate-700">
                                * Hoạt động nổi bật: {wt.keyActivities}
                              </p>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* PHẦN IV: HÌNH THỨC TỔ CHỨC CÁC HOẠT ĐỘNG TRONG NGÀY */}
              {generatedMonthlyPlan.organizationForms && generatedMonthlyPlan.organizationForms.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-bold text-[13.5pt] uppercase border-b border-black pb-1">
                    IV. HÌNH THỨC TỔ CHỨC CÁC HOẠT ĐỘNG TRONG NGÀY
                  </h3>
                  <div className="space-y-2 pl-2">
                    {generatedMonthlyPlan.organizationForms.map((form, idx) => (
                      <p key={idx} className="text-[12.5pt]">
                        <span className="font-bold">{form.formTitle}: </span>
                        <span>{form.content}</span>
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* PHẦN V: ĐIỀU KIỆN THỰC HIỆN & PHỐI HỢP PHỤ HUYNH */}
              <div className="space-y-1">
                <h3 className="font-bold text-[13.5pt] uppercase border-b border-black pb-1">
                  V. ĐIỀU KIỆN THỰC HIỆN & PHỐI HỢP VỚI PHỤ HUYNH
                </h3>
                <p className="text-[12.5pt] italic pl-2">
                  {generatedMonthlyPlan.implementationNotes || 'Kế hoạch được thực hiện linh hoạt, điều chỉnh phù hợp với thực tế nhóm/lớp và sự phát triển của trẻ.'}
                </p>
              </div>

              {/* Signatures */}
              <div className="pt-6 grid grid-cols-2 text-center text-[13pt]">
                <div>
                  <p className="font-bold uppercase">HIỆU TRƯỞNG DUYỆT</p>
                  <p className="text-[11.5pt] italic">(Ký, ghi rõ họ tên)</p>
                  <div className="h-16"></div>
                  <p className="font-bold">{settings.principalName || 'Hiệu trưởng'}</p>
                </div>
                <div>
                  <p className="italic">{settings.locationName || 'Xã Dào San'}, ngày ...... tháng ...... năm 20......</p>
                  <p className="font-bold uppercase mt-1">GIÁO VIÊN CHỦ NHIỆM</p>
                  <p className="text-[11.5pt] italic">(Ký, ghi rõ họ tên)</p>
                  <div className="h-16"></div>
                  <p className="font-bold">{generatedMonthlyPlan.teacherName || user.fullName}</p>
                </div>
              </div>
            </div>
          ) : (
            /* Initial State Prompt before generation */
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-10 text-center space-y-4 max-w-2xl mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
                <BookOpen className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-white">Chưa có Kế hoạch Tháng được tạo</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Vui lòng kiểm tra <strong>Độ tuổi</strong>, <strong>Tháng thực hiện</strong>, <strong>Tên chủ đề tháng</strong> ở khung trên và bấm nút <strong>[ ✨ TẠO KẾ HOẠCH THÁNG / CHỦ ĐỀ ]</strong> để AI sinh kế hoạch hoàn chỉnh theo chuẩn QĐ 388/QĐ-BGDĐT.
              </p>
              <button
                onClick={handleGenerateMonthlyPlan}
                disabled={isGeneratingMonthlyPlan}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Tạo kế hoạch ngay</span>
              </button>
            </div>
          )}

          {/* 10. EDIT MODAL FOR MONTHLY PLAN */}
          {isEditingMonthlyPlan && editingMonthlyData && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg">
                    <Edit3 className="w-5 h-5" />
                    <span>CHỈNH SỬA KẾ HOẠCH THÁNG / CHỦ ĐỀ</span>
                  </div>
                  <button
                    onClick={() => setIsEditingMonthlyPlan(false)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Tháng thực hiện:</label>
                    <input
                      type="text"
                      value={editingMonthlyData.month}
                      onChange={(e) => setEditingMonthlyData({ ...editingMonthlyData, month: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Tên chủ đề tháng:</label>
                    <input
                      type="text"
                      value={editingMonthlyData.theme}
                      onChange={(e) => setEditingMonthlyData({ ...editingMonthlyData, theme: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                    />
                  </div>
                </div>

                {/* Goals per domain editing */}
                <div className="space-y-4">
                  <h4 className="font-bold text-sm text-emerald-300 uppercase">Mục tiêu 5 lĩnh vực (mỗi dòng 1 mục tiêu):</h4>
                  
                  {/* Physical */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">1. Phát triển Thể chất:</label>
                    <textarea
                      rows={3}
                      value={editingMonthlyData.goals.physical.join('\n')}
                      onChange={(e) => setEditingMonthlyData({
                        ...editingMonthlyData,
                        goals: { ...editingMonthlyData.goals, physical: e.target.value.split('\n').filter(Boolean) }
                      })}
                      className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                    />
                  </div>

                  {/* Social Emotional */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">2. Phát triển Tình cảm – Xã hội:</label>
                    <textarea
                      rows={3}
                      value={editingMonthlyData.goals.socialEmotional.join('\n')}
                      onChange={(e) => setEditingMonthlyData({
                        ...editingMonthlyData,
                        goals: { ...editingMonthlyData.goals, socialEmotional: e.target.value.split('\n').filter(Boolean) }
                      })}
                      className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                    />
                  </div>

                  {/* Language */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">3. Phát triển Ngôn ngữ:</label>
                    <textarea
                      rows={3}
                      value={editingMonthlyData.goals.language.join('\n')}
                      onChange={(e) => setEditingMonthlyData({
                        ...editingMonthlyData,
                        goals: { ...editingMonthlyData.goals, language: e.target.value.split('\n').filter(Boolean) }
                      })}
                      className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                    />
                  </div>

                  {/* Cognitive */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">4. Phát triển Nhận thức:</label>
                    <textarea
                      rows={3}
                      value={editingMonthlyData.goals.cognitive.join('\n')}
                      onChange={(e) => setEditingMonthlyData({
                        ...editingMonthlyData,
                        goals: { ...editingMonthlyData.goals, cognitive: e.target.value.split('\n').filter(Boolean) }
                      })}
                      className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                    />
                  </div>

                  {/* Artistic */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">5. Phát triển Nghệ thuật:</label>
                    <textarea
                      rows={3}
                      value={editingMonthlyData.goals.artistic.join('\n')}
                      onChange={(e) => setEditingMonthlyData({
                        ...editingMonthlyData,
                        goals: { ...editingMonthlyData.goals, artistic: e.target.value.split('\n').filter(Boolean) }
                      })}
                      className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                    />
                  </div>
                </div>

                {/* Weekly Subthemes */}
                {editingMonthlyData.weeklyThemes && editingMonthlyData.weeklyThemes.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-bold text-sm text-emerald-300 uppercase">Chủ đề nhánh 4 tuần:</h4>
                    {editingMonthlyData.weeklyThemes.map((wt, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={wt.week}
                            onChange={(e) => {
                              const updated = [...editingMonthlyData.weeklyThemes!];
                              updated[idx].week = e.target.value;
                              setEditingMonthlyData({ ...editingMonthlyData, weeklyThemes: updated });
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-bold"
                          />
                          <input
                            type="text"
                            value={wt.subTheme}
                            onChange={(e) => {
                              const updated = [...editingMonthlyData.weeklyThemes!];
                              updated[idx].subTheme = e.target.value;
                              setEditingMonthlyData({ ...editingMonthlyData, weeklyThemes: updated });
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs sm:col-span-2 font-semibold"
                            placeholder="Tên chủ đề nhánh"
                          />
                        </div>
                        <input
                          type="text"
                          value={wt.focusContent}
                          onChange={(e) => {
                            const updated = [...editingMonthlyData.weeklyThemes!];
                            updated[idx].focusContent = e.target.value;
                            setEditingMonthlyData({ ...editingMonthlyData, weeklyThemes: updated });
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs"
                          placeholder="Nội dung trọng tâm tuần"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Implementation Notes */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Điều kiện thực hiện & Phối hợp phụ huynh:</label>
                  <textarea
                    rows={2}
                    value={editingMonthlyData.implementationNotes || ''}
                    onChange={(e) => setEditingMonthlyData({ ...editingMonthlyData, implementationNotes: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                  <button
                    onClick={() => setIsEditingMonthlyPlan(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                  >
                    Hủy
                  </button>
                  <button
                    onClick={handleSaveEditedMonthly}
                    className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg"
                  >
                    <Save className="w-4 h-4" />
                    <span>Lưu thay đổi</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: KẾ HOẠCH TUẦN */}
      {activePlanTab === 'week' && (
        <div className="space-y-6">
          {/* Controls & Generator Form */}
          <div className="no-print rounded-3xl bg-slate-900/95 border-2 border-purple-500/40 p-6 sm:p-8 space-y-6 glow-border-purple shadow-2xl">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  Kế hoạch giáo dục tuần chuyên sâu (QĐ 388/QĐ-BGDĐT)
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white">XÂY DỰNG KẾ HOẠCH TUẦN</h2>
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1">
                  Đồng bộ từ Mục tiêu tháng sang Mục tiêu tuần và cấu trúc toàn diện 5 ngày học (Thứ 2 - Thứ 6) bám sát đúng chủ đề nhánh.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  id="toggle-weekly-rules-btn"
                  onClick={() => setShowWeeklyPedagogyRules(!showWeeklyPedagogyRules)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-purple-800/60 hover:bg-purple-700/80 text-purple-200 border border-purple-500/40 shadow cursor-pointer transition-all"
                >
                  <BookOpen className="w-4 h-4 text-purple-300" />
                  <span>{showWeeklyPedagogyRules ? 'Đóng Quy tắc sư phạm' : 'Ngân hàng HĐ & Quy tắc (13 điều)'}</span>
                </button>
                {generatedWeeklyPlan && (
                  <>
                    <button
                      id="export-weekly-docx-btn"
                      onClick={handleExportWeeklyDocx}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg cursor-pointer transition-all hover:scale-105 active:scale-95"
                    >
                      <FileDown className="w-4 h-4" />
                      <span>Tải Word (.docx)</span>
                    </button>
                    <button
                      id="print-weekly-btn"
                      onClick={() => window.print()}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg cursor-pointer transition-all hover:scale-105 active:scale-95"
                    >
                      <Printer className="w-4 h-4" />
                      <span>In / PDF</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* EXPANDABLE 13 PEDAGOGICAL RULES & ACTIVITY BANK */}
            {showWeeklyPedagogyRules && (
              <div className="p-5 rounded-2xl bg-slate-950/90 border border-purple-500/40 text-slate-200 text-xs sm:text-sm space-y-4 animate-in fade-in duration-300">
                <div className="flex items-center justify-between border-b border-purple-800/60 pb-2">
                  <h3 className="font-bold text-purple-300 uppercase flex items-center gap-2 text-sm sm:text-base">
                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                    NGÂN HÀNG HOẠT ĐỘNG & 13 QUY TẮC SINH KẾ HOẠCH GIÁO DỤC TUẦN
                  </h3>
                  <span className="text-xs text-amber-300 font-semibold">Theo QĐ 388/QĐ-BGDĐT & Chuyên đề 1 - 6</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
                  <div className="p-3 bg-purple-950/40 rounded-xl border border-purple-800/40 space-y-1.5">
                    <p className="font-bold text-amber-300">📌 CĂN CỨ TỔNG HỢP & CHỐNG LẶP:</p>
                    <p>• Căn cứ đồng thời: <em>Độ tuổi → Mục tiêu năm → Mục tiêu tháng → Chủ đề lớn → Chủ đề nhánh tuần → Mục tiêu tuần → Nội dung đã học → Điều kiện thực tế</em>.</p>
                    <p>• <strong>Tuyệt đối không</strong> dùng mẫu cố định chỉ thay tên chủ đề. Các tuần trong tháng phải kế thừa, liên kết, có nội dung mới và độ khó tăng dần.</p>
                  </div>

                  <div className="p-3 bg-blue-950/40 rounded-xl border border-blue-800/40 space-y-1.5">
                    <p className="font-bold text-sky-300">I. TRÒ CHUYỆN SÁNG / ĐÓN TRẺ:</p>
                    <p>• Mỗi ngày 1 nội dung cụ thể (trải nghiệm cuối tuần, bản thân, gia đình, bạn bè, trường lớp, con vật, hoa quả, nghề nghiệp, giao thông, cảm xúc, an toàn, kỹ năng tự phục vụ...).</p>
                    <p>• <strong>Không ghi chung</strong> "Trò chuyện về chủ đề...", phải ghi rõ: <em>"Trò chuyện về những đồ chơi bé thích trong lớp", "Cách chăm sóc cây", "Trang phục khi trời lạnh"...</em></p>
                  </div>

                  <div className="p-3 bg-emerald-950/40 rounded-xl border border-emerald-800/40 space-y-1.5">
                    <p className="font-bold text-emerald-300">II. THỂ DỤC SÁNG & III. HOẠT ĐỘNG HỌC (TÊN BÀI CỤ THỂ):</p>
                    <p>• <strong>Thể dục sáng:</strong> 1 bài phát triển chung (Hô hấp, Tay/vai, Lưng/bụng, Chân, Bật) rèn luyện ổn định trong tuần.</p>
                    <p>• <strong>Thể chất:</strong> Đi, chạy, bật/nhảy, bò, trườn, trèo, tung, bắt, ném, chuyền, thăng bằng (VD: <em>"Bò dích dắc qua chướng ngại vật", "Ném trúng đích"</em>).</p>
                    <p>• <strong>Toán:</strong> Đúng mạch toán chuẩn (Tập hợp, đếm, so sánh, tách gộp, kích thước, hình phẳng/khối, định hướng không gian, thời gian).</p>
                    <p>• <strong>Khám phá:</strong> Nêu rõ đối tượng/vấn đề (<em>"Tìm hiểu hoa sen", "Cây cần gì để sống?", "Chất tan và không tan", "Vật chìm - nổi"</em>).</p>
                  </div>

                  <div className="p-3 bg-pink-950/40 rounded-xl border border-pink-800/40 space-y-1.5">
                    <p className="font-bold text-pink-300">III. TIẾP THEO (NGÔN NGỮ, ÂM NHẠC, TẠO HÌNH, KỸ NĂNG):</p>
                    <p>• <strong>Ngôn ngữ:</strong> Tác phẩm thật (Thơ: "...", Truyện: "...", Kể chuyện theo tranh, Chữ cái phù hợp lứa tuổi).</p>
                    <p>• <strong>Âm nhạc:</strong> Tác phẩm thật (Dạy hát, Nghe hát, Vận động theo nhạc, Gõ đệm bài hát...).</p>
                    <p>• <strong>Tạo hình:</strong> Tên bài = Kỹ năng + Sản phẩm (<em>"Vẽ cái bình", "Nặn quả cam", "Xé dán cây xanh", "In màu từ lá cây"</em>).</p>
                    <p>• <strong>TC-XH / Kỹ năng:</strong> Cụ thể: <em>"Bé biết chờ đến lượt", "Cùng bạn chia sẻ đồ chơi", "Bé biết nói lời cảm ơn"</em>.</p>
                  </div>

                  <div className="p-3 bg-amber-950/40 rounded-xl border border-amber-800/40 space-y-1.5">
                    <p className="font-bold text-amber-300">IV. NGOÀI TRỜI & V. HOẠT ĐỘNG GÓC:</p>
                    <p>• <strong>Ngoài trời:</strong> Mỗi ngày gồm 1 HĐ có mục đích/quan sát cụ thể + 1 TCVN/TCDG + Chơi tự do.</p>
                    <p>• <strong>Góc chơi:</strong> Lựa chọn góc phù hợp chủ đề nhánh (Phân vai, Xây dựng, Học tập-Toán, Khám phá KH, Sách, Nghệ thuật, Thiên nhiên...).</p>
                  </div>

                  <div className="p-3 bg-indigo-950/40 rounded-xl border border-indigo-800/40 space-y-1.5">
                    <p className="font-bold text-indigo-300">VI. ĂN NGỦ - VII. CHIỀU - VIII. TRẢ TRẺ - IX. NHẬN XÉT:</p>
                    <p>• <strong>Ăn - ngủ - vệ sinh:</strong> Rèn tự lập, quy trình 6 bước, dinh dưỡng, thời tiết.</p>
                    <p>• <strong>Sinh hoạt chiều:</strong> Luân phiên đa dạng (kỹ năng, sản phẩm, đọc sách, thí nghiệm, trò chơi học tập, văn nghệ bé ngoan).</p>
                    <p>• <strong>Trả trẻ & Nhận xét cuối ngày:</strong> 3 nhóm (Sức khỏe - Cảm xúc hành vi - Năng lực kiến thức kỹ năng).</p>
                  </div>
                </div>
              </div>
            )}

            {/* Input Form */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Độ tuổi áp dụng:</label>
                <select
                  id="week-age-select"
                  value={selectedWeekAge}
                  onChange={(e) => setSelectedWeekAge(e.target.value as AgeGroup)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm font-medium focus:ring-2 focus:ring-purple-500 focus:outline-none"
                >
                  {AGE_GROUPS_CONFIG.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.label} ({group.description})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Tên tuần thực hiện:</label>
                <input
                  id="week-name-input"
                  type="text"
                  value={weekName}
                  onChange={(e) => setWeekName(e.target.value)}
                  placeholder="VD: Tuần 1 - Tháng 9"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Thời gian thực hiện:</label>
                <input
                  id="week-daterange-input"
                  type="text"
                  value={weekDateRange}
                  onChange={(e) => setWeekDateRange(e.target.value)}
                  placeholder="VD: Từ 08/09 đến 12/09/2026"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Chủ đề lớn (Tháng):</label>
                <input
                  id="week-maintheme-input"
                  type="text"
                  value={weekMainTheme}
                  onChange={(e) => setWeekMainTheme(e.target.value)}
                  placeholder="VD: Trường Mầm Non Của Bé"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-purple-300 uppercase mb-1 flex items-center justify-between">
                  <span>Chủ đề nhánh của tuần (Trọng tâm):</span>
                  {lastGeneratedSubTheme && lastGeneratedSubTheme !== weekSubTheme && (
                    <span className="text-[11px] text-amber-400 font-semibold flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Chủ đề nhánh đã đổi
                    </span>
                  )}
                </label>
                <input
                  id="week-subtheme-input"
                  type="text"
                  value={weekSubTheme}
                  onChange={(e) => setWeekSubTheme(e.target.value)}
                  placeholder="VD: Lớp học thân yêu của bé / Đồ chơi của bé"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-purple-500/60 text-white text-sm font-semibold focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  Căn cứ Mục tiêu tháng đang sử dụng:
                </label>
                <input
                  id="week-monthly-goals-input"
                  type="text"
                  value={weekMonthlyGoalsRef}
                  onChange={(e) => setWeekMonthlyGoalsRef(e.target.value)}
                  placeholder="Mục tiêu tháng để AI chọn lọc cho tuần này..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  Yêu cầu / Ghi chú riêng của giáo viên (Tùy chọn):
                </label>
                <input
                  id="week-teacher-notes-input"
                  type="text"
                  value={weekTeacherNotes}
                  onChange={(e) => setWeekTeacherNotes(e.target.value)}
                  placeholder="VD: Tăng cường hoạt động trải nghiệm vật thật, rèn kỹ năng tự phục vụ..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Notification Banner when user changed subTheme without generating yet */}
            {lastGeneratedSubTheme && lastGeneratedSubTheme !== weekSubTheme && (
              <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs sm:text-sm flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold">Lưu ý sư phạm:</span> Bạn vừa thay đổi tên chủ đề nhánh thành <strong>"{weekSubTheme}"</strong>. Kế hoạch hiện tại bên dưới vẫn giữ nguyên dữ liệu của phiên bản trước. Vui lòng bấm nút <strong>"TẠO KẾ HOẠCH TUẦN"</strong> bên dưới để AI sinh lại toàn bộ mục tiêu, bài học T2-T6, hoạt động ngoài trời, góc chơi và sinh hoạt phù hợp với chủ đề mới!
                </div>
              </div>
            )}

            {/* Main Action Trigger Button */}
            <div className="pt-2 flex items-center justify-between flex-wrap gap-3 border-t border-slate-800">
              <div className="text-xs text-slate-400">
                AI sẽ đọc lại Độ tuổi, Mục tiêu tháng, Chủ đề lớn, Chủ đề nhánh và Ghi chú để sinh lại toàn bộ phiên bản mới.
              </div>

              <button
                id="generate-weekly-plan-btn"
                onClick={handleGenerateWeeklyPlan}
                disabled={isGeneratingWeekPlan}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 shadow-xl shadow-purple-900/40 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              >
                {isGeneratingWeekPlan ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Đang phân tích & sinh kế hoạch tuần mới...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-amber-300" />
                    <span>TẠO KẾ HOẠCH TUẦN</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Formatted Weekly Document Preview */}
          {generatedWeeklyPlan ? (
            <div className="print-page bg-white text-black p-6 sm:p-10 rounded-2xl shadow-2xl font-times text-[12.5pt] leading-[1.3] select-text max-w-5xl mx-auto border border-slate-300 space-y-6">
              {/* Official Header */}
              <div className="flex justify-between items-start text-[11.5pt] border-b pb-3 border-slate-200">
                <div className="text-center font-semibold">
                  <p className="uppercase text-[11pt] font-bold">{settings.schoolName}</p>
                  <p className="text-[10pt] uppercase text-slate-700">TỔ CHUYÊN MÔN</p>
                </div>
                <div className="text-center">
                  <p className="font-bold uppercase text-[11pt]">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                  <p className="text-[10pt] font-semibold">Độc lập - Tự do - Hạnh phúc</p>
                </div>
              </div>

              {/* Title Section */}
              <div className="text-center space-y-1.5 pt-1">
                <h1 className="text-[16pt] font-bold uppercase tracking-tight">
                  KẾ HOẠCH GIÁO DỤC {generatedWeeklyPlan.weekName.toUpperCase()}
                </h1>
                <div className="text-[13pt] font-bold text-purple-900 italic">
                  Chủ đề nhánh: {generatedWeeklyPlan.subTheme}
                </div>
                <div className="text-[11.5pt] text-slate-700 italic">
                  Chủ đề lớn: {generatedWeeklyPlan.mainTheme || weekMainTheme} | Độ tuổi: {AGE_GROUPS_CONFIG.find(a => a.id === generatedWeeklyPlan.ageGroup)?.label || generatedWeeklyPlan.ageGroup} | Thời gian: {generatedWeeklyPlan.dateRange}
                </div>
                {generatedWeeklyPlan.focusContent && (
                  <p className="text-[11.5pt] text-slate-800 bg-purple-50 p-2.5 rounded-lg border border-purple-200 mt-2 text-justify">
                    <strong>Nội dung trọng tâm:</strong> {generatedWeeklyPlan.focusContent}
                  </p>
                )}
              </div>

              {/* SECTION I: MỤC TIÊU GIÁO DỤC TRONG TUẦN */}
              <div className="space-y-3">
                <h2 className="text-[13.5pt] font-bold uppercase text-slate-900 border-b-2 border-purple-800 pb-1">
                  I. MỤC TIÊU GIÁO DỤC TRONG TUẦN (CHỌN TỪ MỤC TIÊU THÁNG)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11.5pt]">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <h3 className="font-bold text-red-900 mb-1 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-600"></span> 1. Phát triển Thể chất
                    </h3>
                    <ul className="list-none space-y-1 pl-1">
                      {generatedWeeklyPlan.goals.physical.map((g, i) => (
                        <li key={i} className="text-slate-800">{g}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <h3 className="font-bold text-pink-900 mb-1 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-pink-600"></span> 2. Tình cảm – Kỹ năng xã hội
                    </h3>
                    <ul className="list-none space-y-1 pl-1">
                      {generatedWeeklyPlan.goals.socialEmotional.map((g, i) => (
                        <li key={i} className="text-slate-800">{g}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <h3 className="font-bold text-blue-900 mb-1 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-600"></span> 3. Phát triển Ngôn ngữ
                    </h3>
                    <ul className="list-none space-y-1 pl-1">
                      {generatedWeeklyPlan.goals.language.map((g, i) => (
                        <li key={i} className="text-slate-800">{g}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <h3 className="font-bold text-amber-900 mb-1 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-600"></span> 4. Phát triển Nhận thức
                    </h3>
                    <ul className="list-none space-y-1 pl-1">
                      {generatedWeeklyPlan.goals.cognitive.map((g, i) => (
                        <li key={i} className="text-slate-800">{g}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 md:col-span-2">
                    <h3 className="font-bold text-purple-900 mb-1 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-purple-600"></span> 5. Phát triển Thẩm mỹ (Nghệ thuật)
                    </h3>
                    <ul className="list-none space-y-1 pl-1">
                      {generatedWeeklyPlan.goals.artistic.map((g, i) => (
                        <li key={i} className="text-slate-800">{g}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* SECTION II: THỜI GIAN BIỂU & NỘI DUNG HOẠT ĐỘNG */}
              <div className="space-y-3">
                <h2 className="text-[13.5pt] font-bold uppercase text-slate-900 border-b-2 border-purple-800 pb-1">
                  II. THỜI GIAN BIỂU VÀ NỘI DUNG HOẠT ĐỘNG (THỨ 2 - THỨ 6)
                </h2>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-black text-[11pt]">
                    <thead>
                      <tr className="bg-purple-100 text-center font-bold text-purple-950">
                        <th className="border border-black p-2.5 w-28">GIỜ SINH HOẠT</th>
                        <th className="border border-black p-2.5">THỨ 2</th>
                        <th className="border border-black p-2.5">THỨ 3</th>
                        <th className="border border-black p-2.5">THỨ 4</th>
                        <th className="border border-black p-2.5">THỨ 5</th>
                        <th className="border border-black p-2.5">THỨ 6</th>
                      </tr>
                    </thead>
                    <tbody>
                      {/* Đón trẻ, trò chuyện */}
                      {generatedWeeklyPlan.morningGreeting && (
                        <tr>
                          <td className="border border-black p-2 font-bold bg-slate-50 text-center">
                            Đón trẻ & Trò chuyện sáng
                          </td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.morningGreeting.mon}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.morningGreeting.tue}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.morningGreeting.wed}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.morningGreeting.thu}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.morningGreeting.fri}</td>
                        </tr>
                      )}

                      {/* Thể dục sáng */}
                      {generatedWeeklyPlan.morningExercise && (
                        <tr>
                          <td className="border border-black p-2 font-bold bg-slate-50 text-center">
                            Thể dục sáng
                          </td>
                          <td colSpan={5} className="border border-black p-2.5 italic text-justify bg-amber-50/40">
                            {generatedWeeklyPlan.morningExercise}
                          </td>
                        </tr>
                      )}

                      {/* Hoạt động học */}
                      {generatedWeeklyPlan.academicActivities && (
                        <tr className="bg-indigo-50/40">
                          <td className="border border-black p-2 font-bold text-center text-indigo-950 bg-indigo-100/70">
                            Hoạt động học (Có chủ đích)
                          </td>
                          <td className="border border-black p-2 font-semibold text-justify text-indigo-950">{generatedWeeklyPlan.academicActivities.mon}</td>
                          <td className="border border-black p-2 font-semibold text-justify text-indigo-950">{generatedWeeklyPlan.academicActivities.tue}</td>
                          <td className="border border-black p-2 font-semibold text-justify text-indigo-950">{generatedWeeklyPlan.academicActivities.wed}</td>
                          <td className="border border-black p-2 font-semibold text-justify text-indigo-950">{generatedWeeklyPlan.academicActivities.thu}</td>
                          <td className="border border-black p-2 font-semibold text-justify text-indigo-950">{generatedWeeklyPlan.academicActivities.fri}</td>
                        </tr>
                      )}

                      {/* Hoạt động ngoài trời */}
                      {generatedWeeklyPlan.outdoorActivities && (
                        <tr>
                          <td className="border border-black p-2 font-bold bg-slate-50 text-center">
                            Hoạt động ngoài trời
                          </td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.outdoorActivities.mon}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.outdoorActivities.tue}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.outdoorActivities.wed}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.outdoorActivities.thu}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.outdoorActivities.fri}</td>
                        </tr>
                      )}

                      {/* Hoạt động góc */}
                      {generatedWeeklyPlan.cornerActivities && (
                        <tr>
                          <td className="border border-black p-2 font-bold bg-slate-50 text-center">
                            Hoạt động góc (Chơi trong lớp)
                          </td>
                          <td colSpan={5} className="border border-black p-2.5 space-y-1">
                            <p><strong>• {generatedWeeklyPlan.cornerActivities.rolePlay}</strong></p>
                            <p><strong>• {generatedWeeklyPlan.cornerActivities.construction}</strong></p>
                            <p><strong>• {generatedWeeklyPlan.cornerActivities.art}</strong></p>
                            <p><strong>• {generatedWeeklyPlan.cornerActivities.booksAndScience}</strong></p>
                          </td>
                        </tr>
                      )}

                      {/* Ăn - Ngủ - Vệ sinh */}
                      {generatedWeeklyPlan.eatingSleepingHygiene && (
                        <tr>
                          <td className="border border-black p-2 font-bold bg-slate-50 text-center">
                            Ăn - Ngủ - Vệ sinh
                          </td>
                          <td colSpan={5} className="border border-black p-2 text-justify italic">
                            {generatedWeeklyPlan.eatingSleepingHygiene}
                          </td>
                        </tr>
                      )}

                      {/* Sinh hoạt chiều */}
                      {generatedWeeklyPlan.afternoonActivities && (
                        <tr>
                          <td className="border border-black p-2 font-bold bg-slate-50 text-center">
                            Sinh hoạt chiều & Nêu gương
                          </td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.afternoonActivities.mon}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.afternoonActivities.tue}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.afternoonActivities.wed}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.afternoonActivities.thu}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.afternoonActivities.fri}</td>
                        </tr>
                      )}

                      {/* Trả trẻ */}
                      {generatedWeeklyPlan.departureActivities && (
                        <tr>
                          <td className="border border-black p-2 font-bold bg-slate-50 text-center">
                            Trả trẻ
                          </td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.departureActivities.mon}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.departureActivities.tue}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.departureActivities.wed}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.departureActivities.thu}</td>
                          <td className="border border-black p-2 text-justify">{generatedWeeklyPlan.departureActivities.fri}</td>
                        </tr>
                      )}

                      {/* Nhận xét cuối ngày */}
                      {generatedWeeklyPlan.dailyObservations && (
                        <tr>
                          <td className="border border-black p-2 font-bold bg-slate-50 text-center">
                            Nhận xét cuối ngày
                          </td>
                          <td colSpan={5} className="border border-black p-2.5 space-y-1.5 bg-slate-50/50">
                            <p><strong>• Sức khỏe:</strong> {generatedWeeklyPlan.dailyObservations.health}</p>
                            <p><strong>• Cảm xúc, thái độ, hành vi:</strong> {generatedWeeklyPlan.dailyObservations.emotionsAndBehaviors}</p>
                            <p><strong>• Kiến thức, kỹ năng / Năng lực:</strong> {generatedWeeklyPlan.dailyObservations.skillsAndKnowledge}</p>
                            {generatedWeeklyPlan.dailyObservations.teacherNotesPlaceholder && (
                              <p className="text-slate-600 italic"><strong>• Ghi chú giáo viên:</strong> {generatedWeeklyPlan.dailyObservations.teacherNotesPlaceholder}</p>
                            )}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* SECTION III: ĐÁNH GIÁ VÀ ĐIỀU CHỈNH KẾ HOẠCH */}
              {generatedWeeklyPlan.evaluationAndAdjustments && (
                <div className="space-y-2">
                  <h2 className="text-[13.5pt] font-bold uppercase text-slate-900 border-b-2 border-purple-800 pb-1">
                    III. ĐÁNH GIÁ VÀ ĐIỀU CHỈNH KẾ HOẠCH
                  </h2>
                  <p className="text-[11.5pt] text-slate-800 text-justify bg-slate-50 p-3 rounded-xl border border-slate-200">
                    {generatedWeeklyPlan.evaluationAndAdjustments}
                  </p>
                </div>
              )}

              {/* SECTION IV: CHUẨN BỊ ĐỒ DÙNG & HỌC LIỆU */}
              {generatedWeeklyPlan.materialsNeeded && generatedWeeklyPlan.materialsNeeded.length > 0 && (
                <div className="space-y-2">
                  <h2 className="text-[13.5pt] font-bold uppercase text-slate-900 border-b-2 border-purple-800 pb-1">
                    IV. CHUẨN BỊ ĐỒ DÙNG & HỌC LIỆU MỞ TRONG TUẦN
                  </h2>
                  <ul className="list-disc pl-5 space-y-1 text-[11.5pt] text-slate-800">
                    {generatedWeeklyPlan.materialsNeeded.map((m, idx) => (
                      <li key={idx}>{m.startsWith('-') ? m.substring(1).trim() : m}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Signatures */}
              <div className="pt-6 grid grid-cols-2 gap-8 text-center text-[12pt]">
                <div>
                  <p className="font-bold uppercase">BAN GIÁM HIỆU / TỔ TRƯỞNG DUYỆT</p>
                  <p className="italic text-[10.5pt]">(Ký và ghi rõ họ tên)</p>
                  <div className="h-20"></div>
                  <p className="font-bold text-slate-400">....................................................</p>
                </div>
                <div>
                  <p className="italic">{settings.locationName}, ngày ...... tháng ...... năm 20......</p>
                  <p className="font-bold uppercase mt-0.5">GIÁO VIÊN LẬP KẾ HOẠCH</p>
                  <p className="italic text-[10.5pt]">(Ký và ghi rõ họ tên)</p>
                  <div className="h-16"></div>
                  <p className="font-bold not-italic">{user.fullName}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-purple-500/40 p-12 text-center bg-slate-900/60 space-y-4">
              <div className="w-16 h-16 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center mx-auto">
                <Clock className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-2">
                <h3 className="text-lg font-bold text-white">Chưa tạo Kế hoạch tuần</h3>
                <p className="text-xs sm:text-sm text-slate-400">
                  Nhập thông tin tuần, chủ đề nhánh ở trên và bấm <strong>"TẠO KẾ HOẠCH TUẦN"</strong> để AI tạo phiên bản kế hoạch tuần hoàn chỉnh gồm mục tiêu 5 lĩnh vực và thời gian biểu Thứ 2 - Thứ 6.
                </p>
              </div>
              <button
                onClick={handleGenerateWeeklyPlan}
                disabled={isGeneratingWeekPlan}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-purple-600 hover:bg-purple-500 text-white shadow-lg cursor-pointer transition-all hover:scale-105"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>TẠO KẾ HOẠCH TUẦN NGAY</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: KẾ HOẠCH NGÀY */}
      {activePlanTab === 'day' && (
        <div className="space-y-6">
          <div className="no-print rounded-3xl bg-slate-900/90 border-2 border-rose-500/40 p-6 sm:p-8 space-y-4 glow-border-rose">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-rose-400">Kế hoạch giáo dục ngày</span>
                <h2 className="text-2xl font-black text-white">KẾ HOẠCH NGÀY</h2>
                <p className="text-xs sm:text-sm text-slate-300">
                  Kế hoạch hoạt động trong ngày: cân đối động - tĩnh, học - chơi, cá nhân - nhóm và nhận xét cuối ngày.
                </p>
              </div>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow"
              >
                <Printer className="w-4 h-4" />
                <span>In / PDF</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Ngày thực hiện:</label>
                <input
                  type="text"
                  value={dailyDate}
                  onChange={(e) => setDailyDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Đề tài ngày:</label>
                <input
                  type="text"
                  value={dailyTheme}
                  onChange={(e) => setDailyTheme(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>
            </div>
          </div>

          {/* Formatted Daily Document */}
          <div className="print-page bg-white text-black p-8 sm:p-12 rounded-2xl shadow-2xl font-times text-[13.5pt] leading-[1.3] select-text max-w-5xl mx-auto border border-slate-300 space-y-6">
            <div className="text-center space-y-1">
              <div className="font-bold text-[13pt] uppercase">{settings.schoolName}</div>
              <div className="pt-2 text-[16pt] font-bold uppercase">
                KẾ HOẠCH GIÁO DỤC NGÀY ({dailyDate})
              </div>
              <div className="text-[13pt] font-bold italic">
                Chủ đề nhánh: {dailyTheme}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-[14pt]">1. MỤC TIÊU TRONG NGÀY</h3>
              <p>- Trẻ vui vẻ đến lớp, chào hỏi cô và bố mẹ, tự cất đồ dùng vào ngăn tủ cá nhân.</p>
              <p>- Trẻ tích cực tham gia hoạt động học và trò chơi vận động cùng nhóm bạn.</p>
              <p>- Rèn thói quen tự phục vụ xúc ăn, rửa tay bằng xà phòng trước và sau bữa ăn.</p>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-[14pt]">2. CÁC HOẠT ĐỘNG TRONG NGÀY</h3>
              <table className="w-full border-collapse border border-black text-[13pt]">
                <thead>
                  <tr className="bg-slate-100 text-center font-bold">
                    <th className="border border-black p-2.5 w-1/3">THỜI ĐIỂM / HOẠT ĐỘNG</th>
                    <th className="border border-black p-2.5 w-2/3">NỘI DUNG THỰC HIỆN</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-black p-2.5 font-bold">Đón trẻ, trò chuyện sáng</td>
                    <td className="border border-black p-2.5">Đón trẻ vào lớp niềm nở, nhắc trẻ cất ba lô, trò chuyện về sở thích của bé.</td>
                  </tr>
                  <tr>
                    <td className="border border-black p-2.5 font-bold">Thể dục sáng</td>
                    <td className="border border-black p-2.5">Tập các động tác phát triển thể lực theo nhạc vui tươi.</td>
                  </tr>
                  <tr>
                    <td className="border border-black p-2.5 font-bold">Hoạt động học có chủ đích</td>
                    <td className="border border-black p-2.5">Tổ chức hoạt động: "{dailyTheme}" (Tiến trình 5 bước theo tiếp cận năng lực).</td>
                  </tr>
                  <tr>
                    <td className="border border-black p-2.5 font-bold">Hoạt động ngoài trời</td>
                    <td className="border border-black p-2.5">Quan sát thời tiết, chơi trò chơi vận động "Bóng tròn to", chơi tự do.</td>
                  </tr>
                  <tr>
                    <td className="border border-black p-2.5 font-bold">Hoạt động góc</td>
                    <td className="border border-black p-2.5">Góc gia đình, góc xây dựng, góc tạo hình, góc thư viện sách truyện.</td>
                  </tr>
                  <tr>
                    <td className="border border-black p-2.5 font-bold">Ăn – Ngủ – Vệ sinh</td>
                    <td className="border border-black p-2.5">Rửa tay, ăn cơm đủ chất, ngủ trưa đủ giấc, giữ nề nếp văn minh.</td>
                  </tr>
                  <tr>
                    <td className="border border-black p-2.5 font-bold">Sinh hoạt chiều & Trả trẻ</td>
                    <td className="border border-black p-2.5">Ôn luyện nhẹ nhàng, nêu gương bé ngoan, trao đổi với phụ huynh lúc trả trẻ.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-[14pt]">3. NHẬN XÉT – ĐIỀU CHỈNH CUỐI NGÀY</h3>
              <p className="italic">- Tình trạng sức khỏe trẻ: 100% trẻ khỏe mạnh, vui vẻ tham gia trọn vẹn các hoạt động.</p>
              <p className="italic">- Hoạt động học: Trẻ hào hứng, đạt được các mục tiêu trọng tâm đã đề ra.</p>
              <p className="italic">- Biện pháp điều chỉnh: Tiếp tục khích lệ một số cháu còn nhút nhát trong hoạt động nhóm.</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
