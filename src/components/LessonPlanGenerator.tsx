import React, { useState, useMemo, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  Sparkles, 
  Download, 
  FileEdit, 
  Save, 
  Printer, 
  RefreshCw, 
  ArrowRight, 
  ArrowLeft, 
  Layers, 
  Clock, 
  Calendar, 
  User, 
  Check, 
  ChevronDown,
  Send,
  HelpCircle,
  FileDown,
  BookOpen,
  Copy,
  Gamepad2,
  CheckCircle2,
  SlidersHorizontal,
  Wand2,
  ShieldCheck,
  HeartHandshake,
  Eye,
  X
} from 'lucide-react';
import { 
  AgeGroup, 
  ActivityType, 
  PlanFormat, 
  PEActivityForm,
  LessonPlan, 
  AppSettings, 
  UserProfile 
} from '../types';
import { 
  AGE_GROUPS_CONFIG, 
  GHEP_SUB_TYPES, 
  ACTIVITIES_BY_AGE,
  GAME_PROGRAMS,
  GameProgramOption
} from '../services/curriculumData';
import { generateLessonPlanAI, editLessonPlanAI } from '../services/aiService';
import { exportLessonPlanToDocx } from '../services/docxExport';
import { copyLessonPlanForWord } from '../services/clipboardExport';
import { deriveIntegratedContent, cleanProcedureQuotes, sanitizeLessonPlanProcedure, splitMergedItems, normalizeVietnameseText, isNhaTreAgeGroup, isPhysicalEducationLesson, isFineMotorPhysicalEducationLesson, isFineMotorTopicName, formatFineMotorSubtitle, FINE_MOTOR_PE_STANDARD_STEPS, isGrossMotorMovementPELesson, isGrossMotorMovementTopicName, parseGrossMotorLessonTitle, GROSS_MOTOR_PE_STANDARD_STEPS, mapPhysicalEducationStepTitle, STANDARD_5_STEPS } from '../services/integrationHelper';
import { isPilot2026Lesson, isPilot2026Eligible, resolvePilot2026ActivitySpec } from '../services/pilot2026Prompt';
import { getLopGhepDomainTitle, filterLopGhepPlanByAges, filterKnowledgeByGhepType } from '../services/lopGhepPedagogy';
import { TEACHING_FORMS } from '../services/teachingPedagogy';
import { OPENING_STYLES } from '../services/openingPedagogy';
import {
  OFFICIAL_PE_DOCUMENTS,
  PE_ACTIVITY_FORMS,
  PE_METHODS_BY_STAGE,
  PE_SAFETY_STANDARDS,
  PE_INCLUSIVE_UDL_ADJUSTMENTS,
  PE_ASSESSMENT_BY_STAGE,
  detectPEAgeProfile,
  selectVerifiedPEYccd,
  getPEProcedureSteps
} from '../services/peKnowledgeBase';

const getClientMachineId = (): string => {
  if (typeof window === 'undefined') return 'client';
  try {
    let mid = localStorage.getItem('app_388_machine_salt');
    if (!mid) {
      mid = 'mach_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now().toString(36);
      localStorage.setItem('app_388_machine_salt', mid);
    }
    return mid;
  } catch (e) {
    return 'mach_' + Date.now();
  }
};


interface LessonPlanGeneratorProps {
  user: UserProfile;
  settings: AppSettings;
  onSaveToRepository: (lesson: LessonPlan) => void;
  initialLesson?: LessonPlan | null;
}

export const LessonPlanGenerator: React.FC<LessonPlanGeneratorProps> = ({
  user,
  settings,
  onSaveToRepository,
  initialLesson,
}) => {
  // Active view: 4 = Nhập thông tin (mặc định, chọn Tuổi/Hoạt động/Hình thức bằng menu sổ xuống), 5 = Xem & Xuất bản
  const [currentStep, setCurrentStep] = useState<number>(initialLesson ? 5 : 4);
  const [openDropdown, setOpenDropdown] = useState<'age' | 'activity' | 'format' | null>(null);
  const dropdownBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownBarRef.current && !dropdownBarRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Form State
  const [selectedAge, setSelectedAge] = useState<AgeGroup>(initialLesson?.ageGroup || '4-5-tuoi');
  const [ghepType, setGhepType] = useState<string>(initialLesson?.ghepType || GHEP_SUB_TYPES[0]);
  const [selectedActivity, setSelectedActivity] = useState<ActivityType>(initialLesson?.activityType || 'tinh-cam-xa-hoi');
  const [isNewGameMode, setIsNewGameMode] = useState<boolean>(initialLesson?.isNewGame || false);
  const [selectedGameProgram, setSelectedGameProgram] = useState<string>(initialLesson?.gameProgram || 'the-chat');
  const [planFormat, setPlanFormat] = useState<PlanFormat>(initialLesson?.planFormat || 'khong-du-an');
  const [selectedSteamModel, setSelectedSteamModel] = useState<'5E' | 'EDP'>(initialLesson?.steamModel || '5E');
  const [selectedTeachingForm, setSelectedTeachingForm] = useState<string>('auto');
  const [selectedOpeningStyle, setSelectedOpeningStyle] = useState<string>('auto');
  const [peActivityForm, setPeActivityForm] = useState<PEActivityForm>(initialLesson?.peActivityForm || 'hoat-dong-hoc');
  const [showPEKnowledgeModal, setShowPEKnowledgeModal] = useState<boolean>(false);
  
  const [mainTheme, setMainTheme] = useState<string>(initialLesson?.mainTheme || 'Trường mầm non thân yêu');
  const [subTheme, setSubTheme] = useState<string>(initialLesson?.subTheme || 'Lớp học vui vẻ của bé');
  const [lessonName, setLessonName] = useState<string>(initialLesson?.lessonName || 'Bé biết nhường nhịn và chơi hòa thuận cùng bạn');
  const [duration, setDuration] = useState<string>(initialLesson?.duration || '25 – 30 phút');
  const [teacherName, setTeacherName] = useState<string>(initialLesson?.teacherName || user.fullName);
  const [teachingDate, setTeachingDate] = useState<string>(
    initialLesson?.teachingDate || new Date().toLocaleDateString('vi-VN')
  );
  const [workContent, setWorkContent] = useState<string>(initialLesson?.workContent || '');
  const [targetYccd, setTargetYccd] = useState<string>(initialLesson?.targetYccd || '');
  const [schoolSamplePlan, setSchoolSamplePlan] = useState<string>(initialLesson?.schoolSamplePlan || '');
  const [showOptionalPilotInputs, setShowOptionalPilotInputs] = useState<boolean>(
    Boolean(initialLesson?.workContent || initialLesson?.targetYccd || initialLesson?.schoolSamplePlan)
  );

  // Result state
  const [activeLesson, setActiveLesson] = useState<LessonPlan | null>(
    initialLesson
      ? (initialLesson.ageGroup === 'lop-ghep'
          ? filterLopGhepPlanByAges(sanitizeLessonPlanProcedure(initialLesson), initialLesson.ghepType)
          : sanitizeLessonPlanProcedure(initialLesson))
      : null
  );
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [editInstruction, setEditInstruction] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editSuccessMessage, setEditSuccessMessage] = useState<string>('');
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [generationCount, setGenerationCount] = useState<number>(0);

  // Bảo đảm luôn chuẩn hóa ĐỦ 5 BƯỚC HOẠT ĐỘNG hiển thị trên giao diện
  const displayLesson = useMemo(() => {
    if (!activeLesson) return null;
    return sanitizeLessonPlanProcedure(
      activeLesson.ageGroup === 'lop-ghep'
        ? filterLopGhepPlanByAges(activeLesson, activeLesson.ghepType)
        : activeLesson
    );
  }, [activeLesson]);

  // Trigger celebration fireworks
  const triggerFireworks = () => {
    const count = 200;
    const defaults = {
      origin: { y: 0.7 },
      zIndex: 9999,
    };

    function fire(particleRatio: number, opts: confetti.Options) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
      });
    }

    fire(0.25, {
      spread: 26,
      startVelocity: 55,
      colors: ['#38bdf8', '#fbbf24', '#f43f5e'],
    });
    fire(0.2, {
      spread: 60,
      colors: ['#a855f7', '#34d399', '#f97316'],
    });
    fire(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8,
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      colors: ['#ec4899', '#06b6d4', '#eab308'],
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 45,
    });
  };

  // Recommended duration based on age
  const getSuggestedDurations = (age: AgeGroup) => {
    switch (age) {
      case '3-12-thang':
        return ['5 – 8 phút', '5 phút', '8 phút'];
      case '12-18-thang':
        return ['8 – 12 phút', '10 phút', '12 phút'];
      case '18-24-thang':
      case '24-36-thang':
        return ['10 – 15 phút', '12 – 15 phút', '15 phút'];
      case '3-4-tuoi':
        return ['20 – 25 phút', '20 phút', '25 phút'];
      case '4-5-tuoi':
        return ['25 – 30 phút', '25 phút', '30 phút'];
      case '5-6-tuoi':
      case 'lop-ghep':
        return ['30 – 35 phút', '30 phút', '35 phút'];
      default:
        return ['25 – 30 phút'];
    }
  };

  // Helper to safely format and render lines with no merged items and clean formatting
  const renderCleanActivityLines = (items: string[], keyPrefix: string) => {
    const flatLines: string[] = [];
    (items || []).forEach((it) => {
      flatLines.push(...splitMergedItems(it));
    });
    return flatLines.map((line, idx) => {
      const trimmed = line.trim();
      const boldHeadingMatch = trimmed.match(/^\*\*(.+?)\*\*$/);
      if (boldHeadingMatch) {
        return (
          <p key={`${keyPrefix}-${idx}`} className="text-justify leading-snug font-bold pt-1 text-black">
            {boldHeadingMatch[1]}
          </p>
        );
      }
      const cleanedLine = line.replace(/\*\*(.+?)\*\*/g, '$1');
      const isNumbered = /^(?:\d+\.|\d+\)|\b[a-d]\.|\b[a-d]\))\s+/.test(cleanedLine);
      const isSteamPrefix = /^[STEAM]\s*-\s*/i.test(cleanedLine);
      const isSpecialTitle = cleanedLine.startsWith('*') || /^(Đồ dùng|Các thiết bị|Nguyên vật liệu|Cô|Trẻ)/i.test(cleanedLine) || cleanedLine.startsWith(' ');
      const hasBullet = cleanedLine.startsWith('-') || cleanedLine.startsWith('+') || cleanedLine.startsWith('•');
      const formatted = hasBullet || isNumbered || isSteamPrefix || isSpecialTitle ? cleanedLine : `- ${cleanedLine}`;
      return (
        <p
          key={`${keyPrefix}-${idx}`}
          className={`text-justify leading-snug ${isNumbered ? 'pl-4 font-semibold text-slate-800' : ''}`}
        >
          {formatted}
        </p>
      );
    });
  };

  const handleAgeSelect = (age: AgeGroup) => {
    setSelectedAge(age);
    // Reset activity if not in available list
    const available = ACTIVITIES_BY_AGE[age] || [];
    const nextActivity = available.some(a => a.id === selectedActivity)
      ? selectedActivity
      : (available[0]?.id || 'the-chat');
    if (nextActivity !== selectedActivity) {
      setSelectedActivity(nextActivity);
    }
    // Update default PE topic if currently on PE
    if (nextActivity === 'pt-the-chat' || nextActivity === 'the-chat') {
      const profile = detectPEAgeProfile(age);
      if (profile.suggestedTopics.length > 0) {
        setLessonName(profile.suggestedTopics[0]);
      }
    }
    // Update default duration
    const suggestions = getSuggestedDurations(age);
    setDuration(suggestions[0]);
  };

  const handleActivitySelect = (actId: ActivityType) => {
    setSelectedActivity(actId);
    if (actId === 'tro-choi-moi') {
      setIsNewGameMode(true);
      const prog = GAME_PROGRAMS.find(p => p.id === selectedGameProgram) || GAME_PROGRAMS[0];
      if (!lessonName || !lessonName.toLowerCase().includes('trò chơi')) {
        setLessonName(prog.suggestedGames[0] || 'Mèo đuổi chuột');
      }
    } else {
      setIsNewGameMode(false);
    }
    if (actId === 'pt-the-chat' || actId === 'the-chat') {
      const peProfile = detectPEAgeProfile(selectedAge);
      if (!lessonName || lessonName === 'Bé biết nhường nhịn và chơi hòa thuận cùng bạn' || lessonName === 'Bật tại chỗ') {
        setLessonName(peProfile.suggestedTopics[0] || 'Bật tại chỗ');
      }
    } else if (actId === 'hoat-dong-voi-do-vat') {
      if (!lessonName || lessonName === 'Bé biết nhường nhịn và chơi hòa thuận cùng bạn' || lessonName === 'Bật tại chỗ') {
        setLessonName(selectedAge === '18-24-thang' || selectedAge === '12-18-thang' || selectedAge === '3-12-thang' ? 'Xếp chồng các khối gỗ' : 'Lồng các hộp to - nhỏ vào nhau');
      }
    } else if (actId === 'kham-pha-xa-hoi') {
      if (!lessonName || lessonName === 'Bé biết nhường nhịn và chơi hòa thuận cùng bạn' || lessonName === 'Bật tại chỗ' || lessonName === 'Xếp chồng các khối gỗ' || lessonName === 'Lồng các hộp to - nhỏ vào nhau') {
        setLessonName(isNhaTreAgeGroup(selectedAge) ? 'Tìm hiểu về cô giáo và các bạn của bé' : 'Tìm hiểu về công việc của chú cảnh sát giao thông');
      }
    } else if (actId === 'lq-chu-cai') {
      if (!lessonName || lessonName === 'Bé biết nhường nhịn và chơi hòa thuận cùng bạn' || lessonName === 'Bật tại chỗ' || lessonName === 'Xếp chồng các khối gỗ' || lessonName === 'Lồng các hộp to - nhỏ vào nhau') {
        setLessonName('Làm quen chữ cái o, ô, ơ');
      }
    }
  };

  const handleStartGenerate = async () => {
    setIsGenerating(true);
    setCurrentStep(5);

    const ageConfig = AGE_GROUPS_CONFIG.find(a => a.id === selectedAge);
    const availableActivities = ACTIVITIES_BY_AGE[selectedAge] || [];
    const actConfig = availableActivities.find(a => a.id === selectedActivity);

    const nextCount = generationCount + 1;
    setGenerationCount(nextCount);

    const machineId = getClientMachineId();
    const variationSeed = `${machineId}_${nextCount}_${Date.now()}_${Math.floor(Math.random() * 1000000)}`;

    const isGame = isNewGameMode || selectedActivity === 'tro-choi-moi';
    const selectedProgObj = GAME_PROGRAMS.find(p => p.id === selectedGameProgram) || GAME_PROGRAMS[0];
    let finalLessonName = lessonName.trim();
    if (isGame && !/^(dạy\s+)?trò\s+chơi/i.test(finalLessonName)) {
      finalLessonName = `Dạy trò chơi mới: ${finalLessonName}`;
    }

    const formData = {
      ageGroup: selectedAge,
      ageGroupLabel: ageConfig?.label || selectedAge,
      ghepType: selectedAge === 'lop-ghep' ? ghepType : undefined,
      activityType: isGame ? ('tro-choi-moi' as ActivityType) : selectedActivity,
      activityTypeLabel: isGame ? `Dạy trò chơi mới (${selectedProgObj.name})` : (actConfig?.label || selectedActivity),
      planFormat,
      steamModel: planFormat === 'theo-du-an' ? selectedSteamModel : undefined,
      teachingForm: selectedTeachingForm,
      openingStyle: selectedOpeningStyle,
      mainTheme,
      subTheme,
      lessonName: finalLessonName,
      duration,
      teacherName,
      teachingDate,
      schoolName: settings.schoolName,
      locationName: settings.locationName,
      generationCount: nextCount,
      generationTimestamp: Date.now(),
      variationSeed,
      clientMachineId: machineId,
      isNewGame: isGame,
      gameProgram: selectedGameProgram,
      peActivityForm: !isGame && (selectedActivity === 'pt-the-chat' || selectedActivity === 'the-chat') ? peActivityForm : undefined,
      workContent: workContent.trim() || undefined,
      targetYccd: targetYccd.trim() || undefined,
      schoolSamplePlan: schoolSamplePlan.trim() || undefined,
    };

    try {
      const generated = await generateLessonPlanAI(formData);
      setActiveLesson(generated);
      triggerFireworks();
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApplyEdit = async (e?: React.FormEvent, customInstruction?: string) => {
    if (e) e.preventDefault();
    const instructionToUse = (customInstruction !== undefined ? customInstruction : editInstruction).trim();
    if (!activeLesson || !instructionToUse || isEditing) return;

    setIsEditing(true);
    setEditSuccessMessage('');
    try {
      const updated = await editLessonPlanAI(activeLesson, instructionToUse);
      setActiveLesson(updated);
      setEditInstruction('');
      setEditSuccessMessage('Đã điều chỉnh và soạn lại giáo án thành công theo đúng yêu cầu của cô!');
      triggerFireworks();
      setTimeout(() => setEditSuccessMessage(''), 6000);
    } catch (err) {
      console.error('Error modifying lesson:', err);
    } finally {
      setIsEditing(false);
    }
  };

  const [copiedWordSuccess, setCopiedWordSuccess] = useState(false);
  const [copyNotification, setCopyNotification] = useState<string>('');

  const handleSaveToRepo = () => {
    if (!displayLesson) return;
    onSaveToRepository(displayLesson);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleDownloadDocx = async () => {
    if (!displayLesson) return;
    try {
      await exportLessonPlanToDocx(displayLesson, settings);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Có lỗi xảy ra khi xuất file Word.');
    }
  };

  const handleCopyForWord = async () => {
    if (!displayLesson) return;
    const res = await copyLessonPlanForWord(displayLesson, settings);
    if (res.success) {
      setCopiedWordSuccess(true);
      setCopyNotification(res.message);
      setTimeout(() => setCopiedWordSuccess(false), 4000);
    } else {
      setCopyNotification(res.message);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Top Selection Bar with Dropdown Menus (1. Chọn Độ Tuổi, 2. Chọn Hoạt Động, 3. Chọn Hình Thức, 4. Nhập Thông Tin, 5. Xem & Xuất Bản) */}
      <div ref={dropdownBarRef} className="no-print relative z-30 bg-slate-900/90 rounded-2xl p-4 border border-slate-800 shadow-xl">
        {(() => {
          const currentAgeObj = AGE_GROUPS_CONFIG.find(a => a.id === selectedAge);
          const currentActivities = ACTIVITIES_BY_AGE[selectedAge] || [];
          const currentActivityObj = currentActivities.find(a => a.id === selectedActivity);
          const currentFormatLabel = planFormat === 'theo-du-an'
            ? `Dự án STEAM (${selectedSteamModel})`
            : 'Không theo dự án';

          return (
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center flex-wrap gap-2">

                {/* 1. CHỌN ĐỘ TUỔI (DROPDOWN) */}
                <div className="relative">
                  <button
                    type="button"
                    id="wizard-step-btn-1"
                    onClick={() => setOpenDropdown(openDropdown === 'age' ? null : 'age')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
                      openDropdown === 'age'
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 border-amber-300 shadow-md shadow-amber-500/20'
                        : 'bg-slate-800/80 hover:bg-slate-800 text-slate-100 border-cyan-500/40 hover:border-cyan-400'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0 ${
                      openDropdown === 'age' ? 'bg-slate-950 text-amber-400 font-black' : 'bg-cyan-500/25 text-cyan-300 font-bold'
                    }`}>
                      1
                    </span>
                    <span className="whitespace-nowrap">1. Chọn Độ Tuổi</span>
                    <span className={`hidden md:inline-block max-w-[140px] truncate px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                      openDropdown === 'age' ? 'bg-slate-950/20 text-slate-950' : 'bg-cyan-950/80 text-cyan-300 border border-cyan-500/30'
                    }`}>
                      {currentAgeObj?.label || selectedAge}
                    </span>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openDropdown === 'age' ? 'rotate-180' : ''}`} />
                  </button>

                  {openDropdown === 'age' && (
                    <div className="absolute left-0 top-full mt-2 w-[310px] sm:w-[400px] max-h-[70vh] overflow-y-auto rounded-2xl bg-slate-900 border-2 border-cyan-500/50 shadow-2xl shadow-black/70 p-3 space-y-2 z-50">
                      <div className="px-2 py-1 border-b border-slate-800 flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-wider text-cyan-400">
                          Chọn độ tuổi giảng dạy
                        </span>
                        <span className="text-[10px] text-slate-400">Chuẩn QĐ 388</span>
                      </div>

                      <div className="space-y-1.5">
                        {AGE_GROUPS_CONFIG.map((age) => {
                          const isSelected = selectedAge === age.id;
                          return (
                            <div key={age.id} className="space-y-1.5">
                              <button
                                type="button"
                                id={`age-select-${age.id}`}
                                onClick={() => {
                                  handleAgeSelect(age.id);
                                  setCurrentStep(4);
                                  if (age.id !== 'lop-ghep') {
                                    setOpenDropdown(null);
                                  }
                                }}
                                className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2 ${
                                  isSelected
                                    ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-md shadow-cyan-500/15'
                                    : 'bg-slate-800/60 border-slate-700/80 text-slate-200 hover:bg-slate-800 hover:border-cyan-500/50'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-bold text-sm text-white">{age.label}</span>
                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-950/70 text-cyan-300 border border-slate-700">
                                      {age.subTitle}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{age.description}</p>
                                  <div className="flex items-center gap-1 text-[10px] text-amber-400 font-semibold mt-1">
                                    <Clock className="w-3 h-3" />
                                    <span>Thời lượng chuẩn: {age.durationHint}</span>
                                  </div>
                                </div>
                                <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center mt-0.5 ${
                                  isSelected ? 'border-cyan-400 bg-cyan-400 text-slate-950' : 'border-slate-600'
                                }`}>
                                  {isSelected && <Check className="w-3 h-3" />}
                                </div>
                              </button>

                              {/* Chọn hình thức Lớp Ghép ngay trong menu sổ xuống */}
                              {age.id === 'lop-ghep' && selectedAge === 'lop-ghep' && (
                                <div className="ml-3 p-2.5 rounded-xl bg-slate-950/90 border border-amber-500/50 space-y-1.5">
                                  <div className="text-[11px] font-bold text-amber-300">
                                    Chọn hình thức Lớp Ghép cụ thể:
                                  </div>
                                  <div className="grid grid-cols-1 gap-1.5">
                                    {GHEP_SUB_TYPES.map((sub) => (
                                      <button
                                        key={sub}
                                        type="button"
                                        onClick={() => {
                                          setGhepType(sub);
                                          if (activeLesson && activeLesson.ageGroup === 'lop-ghep') {
                                            setActiveLesson(filterLopGhepPlanByAges({ ...activeLesson, ghepType: sub }, sub));
                                          }
                                          setOpenDropdown(null);
                                        }}
                                        className={`px-3 py-2 rounded-lg text-xs font-bold text-left transition-all border cursor-pointer flex items-center justify-between ${
                                          ghepType === sub
                                            ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
                                            : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-400/60'
                                        }`}
                                      >
                                        <span>{sub}</span>
                                        {ghepType === sub && <Check className="w-3.5 h-3.5" />}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. CHỌN HOẠT ĐỘNG (DROPDOWN) */}
                <div className="relative">
                  <button
                    type="button"
                    id="wizard-step-btn-2"
                    onClick={() => setOpenDropdown(openDropdown === 'activity' ? null : 'activity')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
                      openDropdown === 'activity'
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 border-amber-300 shadow-md shadow-amber-500/20'
                        : 'bg-slate-800/80 hover:bg-slate-800 text-slate-100 border-emerald-500/40 hover:border-emerald-400'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0 ${
                      openDropdown === 'activity' ? 'bg-slate-950 text-amber-400 font-black' : 'bg-emerald-500/25 text-emerald-300 font-bold'
                    }`}>
                      2
                    </span>
                    <span className="whitespace-nowrap">2. Chọn Hoạt Động</span>
                    <span className={`hidden md:inline-block max-w-[155px] truncate px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                      openDropdown === 'activity' ? 'bg-slate-950/20 text-slate-950' : 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {isNewGameMode || selectedActivity === 'tro-choi-moi'
                        ? 'Dạy trò chơi mới'
                        : (currentActivityObj?.label || selectedActivity)}
                    </span>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openDropdown === 'activity' ? 'rotate-180' : ''}`} />
                  </button>

                  {openDropdown === 'activity' && (
                    <div className="absolute left-0 top-full mt-2 w-[310px] sm:w-[420px] max-h-[70vh] overflow-y-auto rounded-2xl bg-slate-900 border-2 border-emerald-500/50 shadow-2xl shadow-black/70 p-3 space-y-2 z-50">
                      <div className="px-2 py-1 border-b border-slate-800 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-black uppercase tracking-wider text-emerald-400">
                          Hoạt động theo độ tuổi
                        </span>
                        <span className="text-[10px] font-bold text-amber-300 truncate">
                          {currentAgeObj?.label}
                        </span>
                      </div>

                      {/* Mục chọn nhanh Soạn Trò chơi mới */}
                      <button
                        type="button"
                        id="btn-quick-new-game-banner"
                        onClick={() => {
                          handleActivitySelect('tro-choi-moi');
                          setCurrentStep(4);
                          setOpenDropdown(null);
                        }}
                        className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          isNewGameMode || selectedActivity === 'tro-choi-moi'
                            ? 'bg-amber-500/20 border-amber-400 text-white shadow'
                            : 'bg-slate-800/80 border-amber-500/40 text-amber-200 hover:bg-slate-800 hover:border-amber-400'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-slate-950 flex-shrink-0">
                            <Gamepad2 className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-black text-white">Soạn tiết: Dạy "Trò chơi mới"</div>
                            <div className="text-[10px] text-amber-300/90 truncate">Chuẩn 5 bước sư phạm Công văn 388</div>
                          </div>
                        </div>
                        {(isNewGameMode || selectedActivity === 'tro-choi-moi') && (
                          <Check className="w-4 h-4 text-amber-400 flex-shrink-0" />
                        )}
                      </button>

                      <div className="space-y-1.5">
                        {currentActivities.map((act) => {
                          const isSelected = selectedActivity === act.id && !(act.id !== 'tro-choi-moi' && isNewGameMode);
                          return (
                            <button
                              key={act.id}
                              type="button"
                              id={`activity-select-${act.id}`}
                              onClick={() => {
                                handleActivitySelect(act.id);
                                setCurrentStep(4);
                                setOpenDropdown(null);
                              }}
                              className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2 ${
                                isSelected
                                  ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-md shadow-emerald-500/15'
                                  : 'bg-slate-800/60 border-slate-700/80 text-slate-200 hover:bg-slate-800 hover:border-emerald-500/50'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="text-xs sm:text-sm font-bold text-white leading-snug">{act.label}</div>
                                {act.note && (
                                  <p className="text-[11px] text-emerald-400/95 font-medium mt-0.5">{act.note}</p>
                                )}
                              </div>
                              <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center mt-0.5 ${
                                isSelected ? 'border-emerald-400 bg-emerald-400 text-slate-950' : 'border-slate-600'
                              }`}>
                                {isSelected && <Check className="w-3 h-3" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. CHỌN HÌNH THỨC (DROPDOWN) */}
                <div className="relative">
                  <button
                    type="button"
                    id="wizard-step-btn-3"
                    onClick={() => setOpenDropdown(openDropdown === 'format' ? null : 'format')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
                      openDropdown === 'format'
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 border-amber-300 shadow-md shadow-amber-500/20'
                        : 'bg-slate-800/80 hover:bg-slate-800 text-slate-100 border-purple-500/40 hover:border-purple-400'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0 ${
                      openDropdown === 'format' ? 'bg-slate-950 text-amber-400 font-black' : 'bg-purple-500/25 text-purple-300 font-bold'
                    }`}>
                      3
                    </span>
                    <span className="whitespace-nowrap">3. Chọn Hình Thức</span>
                    <span className={`hidden md:inline-block max-w-[145px] truncate px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                      openDropdown === 'format' ? 'bg-slate-950/20 text-slate-950' : 'bg-purple-950/80 text-purple-300 border border-purple-500/30'
                    }`}>
                      {currentFormatLabel}
                    </span>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openDropdown === 'format' ? 'rotate-180' : ''}`} />
                  </button>

                  {openDropdown === 'format' && (
                    <div className="absolute left-0 top-full mt-2 w-[320px] sm:w-[460px] max-h-[75vh] overflow-y-auto rounded-2xl bg-slate-900 border-2 border-purple-500/50 shadow-2xl shadow-black/70 p-3.5 space-y-3 z-50">
                      <div className="px-1 pb-1.5 border-b border-slate-800 flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-wider text-purple-300">
                          Chọn hình thức soạn giáo án
                        </span>
                        <button
                          type="button"
                          onClick={() => setOpenDropdown(null)}
                          className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                        >
                          Đóng
                        </button>
                      </div>

                      {/* Hình thức 1: Không theo dự án */}
                      <button
                        type="button"
                        id="format-select-khong-du-an"
                        onClick={() => {
                          setPlanFormat('khong-du-an');
                          setCurrentStep(4);
                        }}
                        className={`w-full p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer flex items-start justify-between gap-2 ${
                          planFormat === 'khong-du-an'
                            ? 'bg-purple-950/60 border-purple-400 text-white shadow-md shadow-purple-500/15'
                            : 'bg-slate-800/50 border-slate-700 text-slate-200 hover:border-purple-500/50'
                        }`}
                      >
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider">Hình thức 1</span>
                          <div className="text-sm font-black text-white">Giáo án không theo dự án</div>
                          <p className="text-[11px] text-slate-300 leading-relaxed">
                            Giáo án chuẩn cải cách, tổ chức hoạt động học có chủ đích theo 5 bước logic chuẩn QĐ 388.
                          </p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center mt-0.5 ${
                          planFormat === 'khong-du-an' ? 'border-purple-400 bg-purple-400 text-slate-950' : 'border-slate-600'
                        }`}>
                          {planFormat === 'khong-du-an' && <Check className="w-3 h-3" />}
                        </div>
                      </button>

                      {/* Hình thức 2: Theo dự án (STEAM) */}
                      <div
                        id="format-select-theo-du-an"
                        onClick={() => {
                          setPlanFormat('theo-du-an');
                          setCurrentStep(4);
                          if (!lessonName || lessonName.trim() === '' || lessonName === 'Quan sát con mèo' || lessonName === 'Bật tại chỗ') {
                            setLessonName('Thiết kế trang phục từ nguyên vật liệu mở');
                          }
                        }}
                        className={`w-full p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                          planFormat === 'theo-du-an'
                            ? 'bg-purple-950/60 border-purple-400 text-white shadow-md shadow-purple-500/15'
                            : 'bg-slate-800/50 border-slate-700 text-slate-200 hover:border-purple-500/50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Hình thức 2</span>
                            <div className="text-sm font-black text-white">Giáo án theo dự án (STEAM)</div>
                            <p className="text-[11px] text-slate-300 leading-relaxed">
                              Tích hợp theo quy trình dự án trải nghiệm / EDP / 5E gắn kết S-T-E-A-M.
                            </p>
                          </div>
                          <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center mt-0.5 ${
                            planFormat === 'theo-du-an' ? 'border-purple-400 bg-purple-400 text-slate-950' : 'border-slate-600'
                          }`}>
                            {planFormat === 'theo-du-an' && <Check className="w-3 h-3" />}
                          </div>
                        </div>

                        {planFormat === 'theo-du-an' && (
                          <div className="mt-3 pt-2.5 border-t border-purple-500/30 space-y-2" onClick={(e) => e.stopPropagation()}>
                            <span className="text-[11px] font-bold text-amber-300 block">Chọn mô hình STEAM:</span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedSteamModel('5E')}
                                className={`px-2.5 py-2 rounded-lg text-xs font-bold text-left transition-all cursor-pointer ${
                                  selectedSteamModel === '5E'
                                    ? 'bg-amber-400 text-slate-950 shadow'
                                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                }`}
                              >
                                Mô hình 5E (Khơi gợi, Khám phá, Giải thích, Củng cố, Đánh giá)
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedSteamModel('EDP');
                                  if (!lessonName || lessonName.trim() === '' || lessonName.includes('Thơ') || lessonName === 'Thơ Con tàu') {
                                    setLessonName('Thiết kế thuyền nổi trên mặt nước');
                                  }
                                }}
                                className={`px-2.5 py-2 rounded-lg text-xs font-bold text-left transition-all cursor-pointer ${
                                  selectedSteamModel === 'EDP'
                                    ? 'bg-amber-400 text-slate-950 shadow'
                                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                }`}
                              >
                                Mô hình EDP (Hỏi, Tưởng tượng, Lập kế hoạch, Chế tạo, Chia sẻ)
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Cài đặt mở rộng: Mô hình tổ chức & Phong cách mở bài (giữ nguyên 100% cài đặt gốc) */}
                      <div className="pt-2 border-t border-slate-800 space-y-2.5">
                        <div className="text-[11px] font-bold text-purple-300 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          <span>Đa dạng hóa hình thức tổ chức & mở bài:</span>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-slate-300 block">
                            Mô hình tổ chức hoạt động (Bước 2, 3, 4):
                          </label>
                          <select
                            value={selectedTeachingForm}
                            onChange={(e) => setSelectedTeachingForm(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-400 cursor-pointer"
                          >
                            <option value="auto">🎲 Tự động luân phiên ngẫu nhiên (Khác biệt theo từng máy)</option>
                            {TEACHING_FORMS.map((tf) => (
                              <option key={tf.id} value={tf.id}>
                                {tf.badge} - {tf.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-slate-300 block">
                            Phong cách mở bài / Gây hứng thú (Bước 1):
                          </label>
                          <select
                            value={selectedOpeningStyle}
                            onChange={(e) => setSelectedOpeningStyle(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-400 cursor-pointer"
                          >
                            <option value="auto">🎲 Tự động luân phiên ngẫu nhiên (Khác biệt theo từng máy)</option>
                            {OPENING_STYLES.filter(os => os.id !== 'auto').map((os) => (
                              <option key={os.id} value={os.id}>
                                {os.badge} - {os.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => setOpenDropdown(null)}
                          className="px-4 py-1.5 rounded-xl text-xs font-bold bg-purple-500 hover:bg-purple-400 text-slate-950 cursor-pointer"
                        >
                          Xác nhận
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 4. NHẬP THÔNG TIN */}
                <button
                  type="button"
                  id="wizard-step-btn-4"
                  onClick={() => {
                    setOpenDropdown(null);
                    setCurrentStep(4);
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    currentStep === 4 && !openDropdown
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20'
                      : 'bg-slate-800/60 hover:bg-slate-800 text-slate-200 border border-slate-700'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                    currentStep === 4 && !openDropdown ? 'bg-slate-950 text-amber-400 font-black' : 'bg-slate-700 text-slate-300'
                  }`}>
                    4
                  </span>
                  <span>4. Nhập Thông Tin</span>
                </button>

                {/* 5. XEM & XUẤT BẢN */}
                <button
                  type="button"
                  id="wizard-step-btn-5"
                  onClick={() => {
                    if (activeLesson) {
                      setOpenDropdown(null);
                      setCurrentStep(5);
                    }
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    currentStep === 5
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20 cursor-pointer'
                      : activeLesson
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-pointer'
                      : 'bg-slate-800/50 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                    currentStep === 5 ? 'bg-slate-950 text-amber-400 font-black' : activeLesson ? 'bg-emerald-400 text-slate-950' : 'bg-slate-700 text-slate-400'
                  }`}>
                    5
                  </span>
                  <span>5. Xem & Xuất Bản</span>
                </button>
              </div>

              {/* Quick Action Button: Soạn Trò Chơi Mới */}
              <button
                type="button"
                id="btn-nav-soan-tro-choi-moi"
                onClick={() => {
                  setOpenDropdown(null);
                  setIsNewGameMode(true);
                  setSelectedActivity('tro-choi-moi');
                  const prog = GAME_PROGRAMS.find(p => p.id === selectedGameProgram) || GAME_PROGRAMS[0];
                  if (!lessonName || !lessonName.toLowerCase().includes('trò chơi')) {
                    setLessonName(prog.suggestedGames[0] || 'Mèo đuổi chuột');
                  }
                  setCurrentStep(4);
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer shadow-md ${
                  isNewGameMode || selectedActivity === 'tro-choi-moi'
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 border-amber-300 shadow-amber-500/30'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/40 hover:bg-amber-500/25 hover:border-amber-400'
                }`}
              >
                <Gamepad2 className="w-4 h-4" />
                <span>Soạn "Trò chơi mới"</span>
              </button>
            </div>
          );
        })()}
      </div>

      {/* STEP 4: NHẬP THÔNG TIN */}
      {currentStep === 4 && (
        <div className="no-print rounded-3xl bg-slate-900/90 border-2 border-amber-500/40 p-6 sm:p-8 space-y-6 glow-border-amber">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Thông tin tiết dạy</span>
              <h2 className="text-2xl font-black text-white">NHẬP THÔNG TIN TIẾT DẠY</h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Chọn nhanh Độ tuổi, Hoạt động, Hình thức ở thanh sổ xuống phía trên, nhập đề tài và bấm Soạn giáo án.
              </p>
            </div>
            <div className="flex items-center flex-wrap gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setOpenDropdown('age')}
                className="px-2.5 py-1 rounded-lg bg-cyan-950/70 text-cyan-300 border border-cyan-500/40 hover:border-cyan-400 font-semibold cursor-pointer"
              >
                {AGE_GROUPS_CONFIG.find(a => a.id === selectedAge)?.label}{selectedAge === 'lop-ghep' ? ` (${ghepType})` : ''}
              </button>
              <button
                type="button"
                onClick={() => setOpenDropdown('activity')}
                className="px-2.5 py-1 rounded-lg bg-emerald-950/70 text-emerald-300 border border-emerald-500/40 hover:border-emerald-400 font-semibold cursor-pointer"
              >
                {isNewGameMode || selectedActivity === 'tro-choi-moi'
                  ? 'Dạy trò chơi mới'
                  : ((ACTIVITIES_BY_AGE[selectedAge] || []).find(a => a.id === selectedActivity)?.label || selectedActivity)}
              </button>
              <button
                type="button"
                onClick={() => setOpenDropdown('format')}
                className="px-2.5 py-1 rounded-lg bg-purple-950/70 text-purple-300 border border-purple-500/40 hover:border-purple-400 font-semibold cursor-pointer"
              >
                {planFormat === 'theo-du-an' ? `STEAM (${selectedSteamModel})` : 'Không theo dự án'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Tên bài dạy & Chế độ Trò chơi mới */}
            <div className="md:col-span-2 space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                  {isNewGameMode || selectedActivity === 'tro-choi-moi'
                    ? 'Tên trò chơi mới (Đề tài) *'
                    : planFormat === 'theo-du-an'
                    ? 'Tên hoạt động / Đề tài dự án (STEAM) *'
                    : 'Tên bài dạy (Đề tài) *'}
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    id="btn-toggle-game-mode"
                    onClick={() => {
                      const nextMode = !(isNewGameMode || selectedActivity === 'tro-choi-moi');
                      setIsNewGameMode(nextMode);
                      if (nextMode) {
                        setSelectedActivity('tro-choi-moi');
                        const prog = GAME_PROGRAMS.find(p => p.id === selectedGameProgram) || GAME_PROGRAMS[0];
                        if (!lessonName || !lessonName.toLowerCase().includes('trò chơi')) {
                          setLessonName(prog.suggestedGames[0] || 'Mèo đuổi chuột');
                        }
                      } else {
                        const avail = ACTIVITIES_BY_AGE[selectedAge] || [];
                        const fallback = avail.find(a => a.id !== 'tro-choi-moi') || avail[0];
                        setSelectedActivity(fallback?.id || 'pt-the-chat');
                      }
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      isNewGameMode || selectedActivity === 'tro-choi-moi'
                        ? 'bg-amber-400 text-slate-950 border-amber-300 shadow'
                        : 'bg-slate-800 text-amber-300 border-amber-500/40 hover:bg-slate-700'
                    }`}
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>{isNewGameMode || selectedActivity === 'tro-choi-moi' ? '✓ Đang ở chế độ: Trò chơi mới' : 'Chuyển sang soạn "Trò chơi mới"'}</span>
                  </button>

                  {planFormat === 'theo-du-an' && !(isNewGameMode || selectedActivity === 'tro-choi-moi') && (
                    <span className="text-[11px] text-purple-300 bg-purple-950/70 border border-purple-500/40 px-2 py-0.5 rounded-full font-medium">
                      Theo quy trình EDP 5 bước
                    </span>
                  )}
                </div>
              </div>

              {/* KHỐI CẤU HÌNH CHƯƠNG TRÌNH CHO "TRÒ CHƠI MỚI" */}
              {(isNewGameMode || selectedActivity === 'tro-choi-moi') && (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/30 via-slate-900 to-slate-950 border border-amber-500/40 space-y-3.5 shadow-inner">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <Gamepad2 className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                        CHỌN CHƯƠNG TRÌNH / LĨNH VỰC CỦA TRÒ CHƠI NÀY:
                      </span>
                    </div>
                    <span className="text-[11px] text-amber-400/90 font-semibold bg-amber-950/60 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                      Soạn chuẩn 5 bước sư phạm Công văn 388
                    </span>
                  </div>

                  {/* Lựa chọn chương trình (Game Programs Grid) */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                    {GAME_PROGRAMS.map((prog) => {
                      const isSel = selectedGameProgram === prog.id;
                      return (
                        <button
                          key={prog.id}
                          type="button"
                          id={`game-prog-btn-${prog.id}`}
                          onClick={() => {
                            setSelectedGameProgram(prog.id);
                            // Set suggested game if current lesson name is empty or default
                            if (!lessonName || prog.suggestedGames.some(g => lessonName.includes(g)) || !lessonName.toLowerCase().includes('trò chơi')) {
                              setLessonName(prog.suggestedGames[0]);
                            }
                          }}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                            isSel
                              ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold shadow-md shadow-amber-500/20 scale-[1.02]'
                              : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-amber-400/50 hover:bg-slate-700'
                          }`}
                        >
                          <div>
                            <div className="text-base mb-1">{prog.icon}</div>
                            <div className="text-xs font-bold leading-tight">{prog.name}</div>
                          </div>
                          <div className={`text-[10px] mt-1 line-clamp-1 ${isSel ? 'text-slate-950/80 font-medium' : 'text-slate-400'}`}>
                            {prog.badge}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Chi tiết sư phạm & Trò chơi gợi ý cho chương trình được chọn */}
                  {(() => {
                    const curProg = GAME_PROGRAMS.find(p => p.id === selectedGameProgram) || GAME_PROGRAMS[0];
                    return (
                      <div className="bg-slate-900/90 rounded-xl p-3 border border-amber-500/30 text-xs space-y-2">
                        <div className="text-[11px] text-amber-300 font-semibold flex items-center gap-1.5">
                          <span>{curProg.icon}</span>
                          <span>Đặc thù sư phạm: {curProg.description}</span>
                        </div>
                        
                        <div className="flex items-center gap-1.5 flex-wrap pt-1">
                          <span className="text-slate-400 font-medium text-[11px]">Trò chơi mẫu phù hợp:</span>
                          {curProg.suggestedGames.map((gName) => (
                            <button
                              key={gName}
                              type="button"
                              onClick={() => setLessonName(gName)}
                              className={`px-2.5 py-1 rounded-lg border text-[11px] transition-all cursor-pointer ${
                                lessonName === gName || lessonName === `Dạy trò chơi mới: ${gName}`
                                  ? 'bg-amber-400 text-slate-950 border-amber-300 font-black shadow'
                                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 hover:border-amber-400/50'
                              }`}
                            >
                              {gName}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              <input
                id="input-lesson-name"
                type="text"
                value={lessonName}
                onChange={(e) => setLessonName(e.target.value)}
                placeholder={
                  isNewGameMode || selectedActivity === 'tro-choi-moi'
                    ? 'Ví dụ: Mèo đuổi chuột / Tìm đúng số nhà / Vòng quay chữ cái / Ai nhanh nhất...'
                    : planFormat === 'theo-du-an'
                    ? 'Ví dụ: Thiết kế trang phục từ nguyên vật liệu mở / Chế tạo bè nổi chở hàng...'
                    : selectedActivity === 'lq-chu-cai'
                    ? 'Ví dụ: Làm quen chữ cái o, ô, ơ hoặc Tập tô chữ cái o, ô, ơ...'
                    : 'Ví dụ: Quan sát con mèo / Thí nghiệm chất tan và không tan / Vẽ ngôi nhà của bé...'
                }
                className="w-full px-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 font-medium"
              />

              {!isNewGameMode && (selectedActivity === 'pt-the-chat' || selectedActivity === 'the-chat') && (() => {
                const peProfile = detectPEAgeProfile(selectedAge, ghepType);
                const isNT = isNhaTreAgeGroup(selectedAge);
                const isFineMotorAgeEligible =
                  selectedAge === '18-24-thang' ||
                  selectedAge === '24-36-thang' ||
                  selectedAge === '3-4-tuoi' ||
                  selectedAge === '4-5-tuoi' ||
                  selectedAge === '5-6-tuoi';
                const isFineMotorSelected = isFineMotorAgeEligible && planFormat !== 'theo-du-an' && isFineMotorTopicName(lessonName);
                const isGrossMotorSelected =
                  isFineMotorAgeEligible &&
                  planFormat !== 'theo-du-an' &&
                  peActivityForm === 'hoat-dong-hoc' &&
                  !isFineMotorSelected &&
                  isGrossMotorMovementTopicName(lessonName);
                const previewSteps = isFineMotorSelected
                  ? [...FINE_MOTOR_PE_STANDARD_STEPS]
                  : isGrossMotorSelected
                  ? [...GROSS_MOTOR_PE_STANDARD_STEPS]
                  : getPEProcedureSteps(selectedAge, peActivityForm);
                const verifiedPreviewYccd = selectVerifiedPEYccd(selectedAge, lessonName, peActivityForm);
                const fineMotorSuggestions = ['Xếp nhà cho thỏ', 'Xếp tháp cao', 'Xâu vòng tặng bạn', 'Gắp hạt chuyển về kho'];
                return (
                  <div className="pt-2 space-y-3">
                    {/* Chọn dạng hoạt động Phát triển Thể chất */}
                    <div className="p-3.5 rounded-2xl bg-slate-800/75 border border-emerald-500/40 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                            {isFineMotorSelected
                              ? `Mẫu chuẩn Vận động tinh (${peProfile.shortLabel}):`
                              : isGrossMotorSelected
                              ? `Mẫu chuẩn VĐCB + TC (${peProfile.shortLabel}):`
                              : `Dạng hoạt động Thể chất (${isNT ? 'Nhà trẻ — CĐ 3' : selectedAge === 'lop-ghep' ? 'Lớp ghép' : 'Mẫu giáo — CĐ 4'}):`}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                            {isFineMotorSelected
                              ? '5 bước chuẩn Vận động tinh'
                              : isGrossMotorSelected
                              ? '5 bước chuẩn VĐCB + TC'
                              : `${previewSteps.length} ${isNT && previewSteps.length === 3 ? 'phần chuẩn CĐ 3' : 'bước chuẩn Bộ GD&ĐT'}`}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowPEKnowledgeModal(true)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/40 transition-all cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Kho kiến thức chuẩn (QĐ 388 & CĐ 1–6)</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {(['hoat-dong-hoc', 'hoat-dong-choi', 'sinh-hoat-hang-ngay'] as PEActivityForm[]).map((formKey) => {
                          const bp = PE_ACTIVITY_FORMS[formKey];
                          const active = peActivityForm === formKey;
                          const stepCnt = isNT ? bp.nhaTreSteps.length : bp.mauGiaoSteps.length;
                          return (
                            <button
                              key={formKey}
                              type="button"
                              onClick={() => setPeActivityForm(formKey)}
                              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                                active
                                  ? 'bg-emerald-500/25 border-emerald-400 text-white shadow-md shadow-emerald-500/15'
                                  : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold">{bp.label}</span>
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-950/60 text-emerald-300">
                                  {stepCnt} {isNT && stepCnt === 3 ? 'phần' : 'bước'}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">
                                {isNT ? bp.nhaTreSource : bp.mauGiaoSource}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      <div className="text-[11px] text-slate-300 bg-slate-900/60 rounded-xl px-3 py-2 border border-slate-700/70 space-y-1">
                        <div className="font-semibold text-amber-300">
                          Cấu trúc áp dụng: {previewSteps.join(' → ')}
                        </div>
                        <div className="text-slate-400">
                          Mã YCCĐ xác thực QĐ 388 dự kiến:{' '}
                          <span className="text-cyan-300 font-semibold">
                            {isFineMotorSelected
                              ? (isNT ? 'TC 4.1, TC 1.1, TC 1.2' : 'TC 4.1, TC 1.1, TC 1.5')
                              : verifiedPreviewYccd.map((y) => y.code).join(', ')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Gợi ý đề tài Thể chất theo đúng độ tuổi */}
                    <div className="flex items-center gap-1.5 flex-wrap text-xs">
                      <span className="text-emerald-400 font-semibold">Gợi ý đề tài {peProfile.shortLabel}:</span>
                      {peProfile.suggestedTopics.map((topic) => (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => setLessonName(topic)}
                          className={`px-2.5 py-1 rounded-lg border transition-all text-left cursor-pointer ${
                            lessonName === topic
                              ? 'bg-emerald-600 text-white border-emerald-400 font-semibold shadow'
                              : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 hover:border-emerald-400/60'
                          }`}
                        >
                          {topic}
                        </button>
                      ))}
                    </div>

                    {isFineMotorAgeEligible && (
                      <div className="flex items-center gap-1.5 flex-wrap text-xs">
                        <span className="text-amber-300 font-semibold">Gợi ý Vận động tinh:</span>
                        {fineMotorSuggestions.map((topic) => (
                          <button
                            key={topic}
                            type="button"
                            onClick={() => setLessonName(topic)}
                            className={`px-2.5 py-1 rounded-lg border transition-all text-left cursor-pointer ${
                              lessonName === topic
                                ? 'bg-amber-600 text-white border-amber-400 font-semibold shadow'
                                : 'bg-slate-800/80 hover:bg-slate-700 text-amber-200 border-amber-500/40 hover:border-amber-400'
                            }`}
                          >
                            {topic}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {selectedActivity === 'lq-chu-cai' && (
                <div className="pt-2 space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      Tiết Làm quen chữ cái:
                    </span>
                    {[
                      'Làm quen chữ cái o, ô, ơ',
                      'Làm quen chữ cái a, ă, â',
                      'Làm quen chữ cái e, ê',
                      'Làm quen chữ cái u, ư',
                      'Làm quen chữ cái b, d, đ',
                      'Làm quen chữ cái i, t, c',
                      'Làm quen chữ cái l, m, n',
                      'Làm quen chữ cái h, k',
                      'Làm quen chữ cái p, q',
                      'Làm quen chữ cái g, y',
                      'Làm quen chữ cái s, x',
                      'Làm quen chữ cái v, r'
                    ].map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setLessonName(topic)}
                        className={`px-2.5 py-1 rounded-lg border transition-all text-left cursor-pointer ${
                          lessonName === topic
                            ? 'bg-emerald-600 text-white border-emerald-400 font-semibold shadow'
                            : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 hover:border-emerald-400/60'
                        }`}
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-cyan-400 font-semibold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                      Tiết Tập tô chữ cái:
                    </span>
                    {[
                      'Tập tô chữ cái o, ô, ơ',
                      'Tập tô chữ cái a, ă, â',
                      'Tập tô chữ cái e, ê',
                      'Tập tô chữ cái u, ư',
                      'Tập tô chữ cái b, d, đ',
                      'Tập tô chữ cái i, t, c',
                      'Tập tô chữ cái l, m, n',
                      'Tập tô chữ cái h, k',
                      'Tập tô chữ cái p, q',
                      'Tập tô chữ cái g, y',
                      'Tập tô chữ cái s, x',
                      'Tập tô chữ cái v, r'
                    ].map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setLessonName(topic)}
                        className={`px-2.5 py-1 rounded-lg border transition-all text-left cursor-pointer ${
                          lessonName === topic
                            ? 'bg-cyan-600 text-white border-cyan-400 font-semibold shadow'
                            : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 hover:border-cyan-400/60'
                        }`}
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {planFormat === 'theo-du-an' && (
                <div className="pt-1.5 flex items-center gap-1.5 flex-wrap text-xs">
                  <span className="text-slate-400 font-medium">Gợi ý dự án chuẩn:</span>
                  {[
                    'Thiết kế trang phục từ nguyên vật liệu mở',
                    'Chế tạo bè nổi chở hàng',
                    'Làm ô tô chạy bằng phản lực khí',
                    'Làm chong chóng quay theo gió',
                    'Thiết kế chiếc cầu chịu tải'
                  ].map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setLessonName(topic)}
                      className={`px-2.5 py-1 rounded-lg border transition-all text-left cursor-pointer ${
                        lessonName === topic
                          ? 'bg-purple-600 text-white border-purple-400 font-semibold shadow'
                          : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 hover:border-purple-400/60'
                      }`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Chủ đề lớn */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Chủ đề lớn:
              </label>
              <input
                id="input-main-theme"
                type="text"
                value={mainTheme}
                onChange={(e) => setMainTheme(e.target.value)}
                placeholder="Ví dụ: Trường mầm non / Thế giới động vật / Gia đình..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800/90 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 text-sm"
              />
            </div>

            {/* Chủ đề nhánh */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Chủ đề nhánh:
              </label>
              <input
                id="input-sub-theme"
                type="text"
                value={subTheme}
                onChange={(e) => setSubTheme(e.target.value)}
                placeholder="Ví dụ: Những con vật nuôi đáng yêu / Bé vui đến trường..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800/90 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 text-sm"
              />
            </div>

            {/* Thời gian */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Thời gian:
                </label>
                <span className="text-[10px] text-amber-400 font-semibold">Click chọn nhanh:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {getSuggestedDurations(selectedAge).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                      duration === d
                        ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-sm'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-4 py-2 rounded-xl bg-slate-800/90 border border-slate-700 text-white text-xs mt-1"
              />
            </div>

            {/* Giáo viên thực hiện */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Giáo viên thực hiện:
              </label>
              <input
                id="input-teacher-name"
                type="text"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800/90 border border-slate-700 text-white text-sm"
              />
            </div>

            {/* Ngày dạy */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Ngày dạy:
              </label>
              <input
                id="input-teaching-date"
                type="text"
                value={teachingDate}
                onChange={(e) => setTeachingDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800/90 border border-slate-700 text-white text-sm"
              />
            </div>

            {/* Tùy chọn bổ sung theo Chương trình GDMN thí điểm 2026–2027 */}
            {isPilot2026Eligible({
              ageGroup: selectedAge,
              activityType: selectedActivity,
              planFormat,
              isNewGame: isNewGameMode,
              peActivityForm,
              lessonName,
            }) && (() => {
              const needsWorkText =
                selectedActivity === 'lam-quen-van-hoc' ||
                selectedActivity === 'am-nhac' ||
                selectedActivity === 'ngon-ngu' ||
                selectedActivity === 'nghe-thuat' ||
                /(?:thơ|truyện|đồng\s*dao|dạy\s*hát|nghe\s*hát|bài\s*hát)/i.test(lessonName);

              return (
                <div className="md:col-span-2 space-y-3 pt-2">
                  {needsWorkText && (
                    <div className="space-y-1.5 p-4 rounded-2xl bg-slate-800/60 border border-amber-500/30">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                          Văn bản tác phẩm (thơ / truyện / bài hát / đồng dao – không bắt buộc):
                        </label>
                        <span className="text-[11px] text-slate-400">
                          Để trống nếu muốn chừa chỗ [GV bổ sung văn bản đúng bản của trường]
                        </span>
                      </div>
                      <textarea
                        id="input-work-content"
                        rows={4}
                        value={workContent}
                        onChange={(e) => setWorkContent(e.target.value)}
                        placeholder="Dán nguyên văn bài thơ, truyện, đồng dao hoặc lời bài hát đúng bản trường đang dạy..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 text-sm"
                      />
                    </div>
                  )}

                  <div className="rounded-2xl bg-slate-800/50 border border-slate-700/80 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowOptionalPilotInputs((v) => !v)}
                      className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-800/80 transition-colors cursor-pointer"
                    >
                      <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                        Tùy chọn nâng cao (Yêu cầu cần đạt / Giáo án mẫu của trường{!needsWorkText ? ' / Văn bản tác phẩm' : ''})
                      </span>
                      <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${showOptionalPilotInputs ? 'rotate-180' : ''}`} />
                    </button>

                    {showOptionalPilotInputs && (
                      <div className="p-4 pt-1 space-y-3 border-t border-slate-700/70">
                        {!needsWorkText && (
                          <div className="space-y-1.5">
                            <label className="block text-xs font-bold text-slate-300">
                              Văn bản tác phẩm (nếu có):
                            </label>
                            <textarea
                              id="input-work-content-opt"
                              rows={3}
                              value={workContent}
                              onChange={(e) => setWorkContent(e.target.value)}
                              placeholder="Dán văn bản thơ, truyện, đồng dao, lời bài hát nếu bài học có sử dụng..."
                              className="w-full px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 text-sm"
                            />
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <label className="block text-xs font-bold text-slate-300">
                            Yêu cầu cần đạt / Mã YCCĐ (nếu có – chỉ hiển thị trong giáo án khi cô nhập):
                          </label>
                          <input
                            id="input-target-yccd"
                            type="text"
                            value={targetYccd}
                            onChange={(e) => setTargetYccd(e.target.value)}
                            placeholder="Ví dụ: TC 1.2; NN 2.1 hoặc mô tả YCCĐ của trường..."
                            className="w-full px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 text-sm"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-bold text-slate-300">
                            Giáo án mẫu của trường (nếu muốn bám cấu trúc riêng của trường):
                          </label>
                          <textarea
                            id="input-school-sample-plan"
                            rows={3}
                            value={schoolSamplePlan}
                            onChange={(e) => setSchoolSamplePlan(e.target.value)}
                            placeholder="Dán khung hoặc giáo án mẫu của trường (không bắt buộc)..."
                            className="w-full px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 text-sm"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

          </div>

          {/* Action Trigger Button */}
          <div className="pt-6 border-t border-slate-800 flex items-center justify-end">
            <button
              id="btn-trigger-ai-generate"
              disabled={isGenerating || !lessonName.trim()}
              onClick={handleStartGenerate}
              className="flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-base bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-slate-950 hover:from-amber-300 hover:to-rose-400 shadow-xl shadow-orange-500/30 hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-6 h-6 text-slate-950 animate-bounce" />
              <span>🚀 BẮT ĐẦU SOẠN GIÁO ÁN</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: VIEW, EDIT & EXPORT LESSON PLAN */}
      {currentStep === 5 && (
        <div className="space-y-6">
          
          {/* Top Control Action Bar */}
          <div className="no-print rounded-2xl bg-slate-900/90 p-4 border border-slate-800 shadow-xl flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentStep(4)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:text-white border border-slate-700"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Chỉnh sửa thông số</span>
              </button>
              <button
                onClick={handleStartGenerate}
                disabled={isGenerating}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-amber-400 hover:bg-slate-700 border border-slate-700"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>Soạn lại với AI</span>
              </button>
              {activeLesson && isPhysicalEducationLesson(activeLesson) && (
                <button
                  type="button"
                  onClick={() => setShowPEKnowledgeModal(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 border border-cyan-500/40 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Kho chuẩn Thể chất</span>
                </button>
              )}
            </div>

            {/* Export & Save Buttons */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                id="btn-save-to-repo"
                onClick={handleSaveToRepo}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-md shadow-purple-600/30 transition-all cursor-pointer"
              >
                {savedSuccess ? <Check className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
                <span>{savedSuccess ? 'Đã lưu kho!' : 'Lưu vào Kho giáo án'}</span>
              </button>

              <button
                id="btn-copy-word-text"
                onClick={handleCopyForWord}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white shadow-lg transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98] ${
                  copiedWordSuccess
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 shadow-emerald-500/30'
                    : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-600/25'
                }`}
                title="Sao chép toàn bộ giáo án chuẩn định dạng Word (bảng 2 cột, phông Times New Roman, không lỗi chữ)"
              >
                {copiedWordSuccess ? <Check className="w-4 h-4 text-emerald-200" /> : <Copy className="w-4 h-4" />}
                <span>{copiedWordSuccess ? 'ĐÃ SAO CHÉP CHO WORD!' : '📋 SAO CHÉP VĂN BẢN'}</span>
              </button>

              <button
                id="btn-download-docx"
                onClick={handleDownloadDocx}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer"
                title="Tải trực tiếp file Word .docx chuẩn A4"
              >
                <FileDown className="w-4 h-4" />
                <span>📄 TẢI WORD (.docx)</span>
              </button>

              <button
                id="btn-print-pdf"
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/25 transition-all cursor-pointer"
                title="In hoặc lưu dạng PDF chuẩn A4"
              >
                <Printer className="w-4 h-4" />
                <span>📕 IN / PDF</span>
              </button>
            </div>
          </div>

          {/* Copy Notification Toast */}
          {copyNotification && (
            <div className="no-print p-3.5 rounded-2xl bg-emerald-950/90 border border-emerald-500/60 text-emerald-100 text-xs sm:text-sm flex items-center justify-between shadow-xl shadow-emerald-950/40 animate-fadeIn">
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{copyNotification}</span>
              </div>
              <button
                onClick={() => setCopyNotification('')}
                className="text-emerald-300 hover:text-white text-xs px-2.5 py-1 rounded-lg bg-emerald-900/80 hover:bg-emerald-800 transition-all font-semibold cursor-pointer ml-3 flex-shrink-0"
              >
                Đóng
              </button>
            </div>
          )}

          {/* Loading Indicator */}
          {isGenerating && (
            <div className="p-12 rounded-3xl bg-slate-900 border-2 border-amber-500/50 text-center space-y-4 glow-border-amber">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/20 border border-amber-400 flex items-center justify-center animate-pulse">
                <Sparkles className="w-8 h-8 text-amber-400 animate-spin" />
              </div>
              <h3 className="text-xl font-bold text-white">Đang tổng hợp và soạn giáo án chuẩn QĐ 388...</h3>
              <p className="text-xs text-slate-300 max-w-md mx-auto">
                Hội đồng chuyên gia đang phân giải mục tiêu, chuẩn bị học liệu mở, tích hợp 4 phẩm chất và thiết kế bảng tiến trình 5 bước.
              </p>
            </div>
          )}

          {/* Formal A4 Document Preview Card */}
          {activeLesson && !isGenerating && (
            <div className="space-y-6">
              
              {/* Document Container with A4 styling */}
              <div 
                id="printable-lesson-plan"
                className="print-page bg-white text-black p-8 sm:p-12 rounded-2xl shadow-2xl font-times text-[14pt] leading-[1.3] select-text max-w-5xl mx-auto border border-slate-300"
                style={{ minHeight: '297mm' }}
              >
                {/* Header block */}
                {isPilot2026Lesson(activeLesson) ? (() => {
                  const spec = resolvePilot2026ActivitySpec(activeLesson);
                  const fieldLabel = activeLesson.pilotFieldLabel || spec.fieldLabel;
                  const headerLines =
                    activeLesson.pilotHeaderLines && activeLesson.pilotHeaderLines.length > 0
                      ? activeLesson.pilotHeaderLines
                      : spec.headerLines;
                  return (
                    <div className="text-center space-y-1 mb-6">
                      <div className="text-[15pt] font-bold text-black uppercase">
                        LĨNH VỰC: {fieldLabel.toUpperCase()}
                      </div>
                      {headerLines.map((hLine, hIdx) => (
                        <div key={`pilot-h-${hIdx}`} className="text-[14pt] font-bold text-black">
                          {hLine}
                        </div>
                      ))}
                      <div className="text-[13.5pt] font-semibold text-black pt-1">
                        Độ tuổi: {activeLesson.ageGroupLabel} | Thời gian: {activeLesson.duration}
                      </div>
                    </div>
                  );
                })() : (
                  <>
                    <div className="text-center space-y-1 mb-6">
                      <div className="font-bold text-[13pt] uppercase tracking-wide">
                        {settings.schoolName} - {settings.locationName}
                      </div>
                      <div className="text-xs tracking-widest">-----------------------------</div>
                      {activeLesson.ageGroup === 'lop-ghep' ? (
                        <>
                          <div className="pt-2 text-[16pt] font-bold text-black uppercase tracking-wide">
                            HOẠT ĐỘNG CHUNG
                          </div>
                          <div className="text-[14pt] font-bold uppercase text-amber-900 tracking-wide">
                            {getLopGhepDomainTitle(activeLesson)}
                          </div>
                          <div className="text-[15pt] font-bold uppercase text-slate-900 mt-1">
                            {activeLesson.lessonName}
                          </div>
                        </>
                      ) : activeLesson.planFormat === 'theo-du-an' && activeLesson.steamModel === '5E' ? (
                        <>
                          <div className="pt-2 text-[18pt] font-bold text-black uppercase">
                            GIÁO ÁN
                          </div>
                          <div className="text-[14pt] font-bold">
                            Lĩnh vực: {activeLesson.activityTypeLabel}
                          </div>
                          <div className="text-[14pt] font-bold">
                            - {activeLesson.lessonName.includes(':') ? activeLesson.lessonName : (activeLesson.activityType === 'lam-quen-van-hoc' ? `Thơ: ${activeLesson.lessonName}` : activeLesson.lessonName)}
                          </div>
                        </>
                      ) : activeLesson.planFormat === 'theo-du-an' && activeLesson.steamModel === 'EDP' ? (
                        <>
                          <div className="pt-2 text-[16pt] font-bold text-black uppercase">
                            Hoạt động giáo dục STEAM thiết kế quy trình EDP
                          </div>
                          <div className="text-[14pt] font-bold">
                            Tên hoạt động: {activeLesson.lessonName.startsWith('Thiết kế') || activeLesson.lessonName.startsWith('Chế tạo') ? activeLesson.lessonName : `Thiết kế ${activeLesson.lessonName}`}
                          </div>
                        </>
                      ) : isFineMotorPhysicalEducationLesson(activeLesson) ? (
                        <>
                          <div className="pt-2 text-[17pt] font-bold text-black uppercase">
                            GIÁO ÁN PHÁT TRIỂN THỂ CHẤT
                          </div>
                          <div className="text-[14pt] font-bold">
                            {formatFineMotorSubtitle(activeLesson.lessonName)}
                          </div>
                        </>
                      ) : isGrossMotorMovementPELesson(activeLesson) ? (() => {
                        const gmParsed = parseGrossMotorLessonTitle(
                          activeLesson.vdcbTitle
                            ? `${activeLesson.vdcbTitle}${activeLesson.tcTitle ? `. TC: ${activeLesson.tcTitle}` : ''}`
                            : activeLesson.lessonName,
                          activeLesson.tcTitle
                        );
                        return (
                          <>
                            <div className="pt-2 text-[16pt] font-bold text-black uppercase">
                              LĨNH VỰC: PHÁT TRIỂN THỂ CHẤT
                            </div>
                            <div className="text-[14pt] font-bold uppercase">
                              VĐCB: {gmParsed.vdcb.toUpperCase()}
                            </div>
                            {gmParsed.tc && (
                              <div className="text-[14pt] font-bold uppercase">
                                TC: {gmParsed.tc.toUpperCase()}
                              </div>
                            )}
                          </>
                        );
                      })() : (
                        <>
                          <div className="pt-2 text-[18pt] font-bold text-black uppercase">
                            {activeLesson.planFormat === 'theo-du-an' ? 'GIÁO ÁN THEO DỰ ÁN (STEAM)' : 'GIÁO ÁN'}
                          </div>
                          <div className="text-[14pt] font-bold uppercase">
                            LĨNH VỰC: {activeLesson.activityTypeLabel.toUpperCase()}
                          </div>
                          <div className="text-[14pt] font-bold">
                            {activeLesson.planFormat === 'theo-du-an' ? 'Tên hoạt động' : 'Đề tài'}: {activeLesson.lessonName}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Metadata details */}
                    <div className="space-y-1 text-[13pt] mb-6 pl-2">
                      <p>- <span className="font-bold">Độ tuổi:</span> {activeLesson.ageGroupLabel} {activeLesson.ghepType ? `(${activeLesson.ghepType})` : ''}</p>
                      <p>- <span className="font-bold">Chủ đề lớn:</span> {activeLesson.mainTheme}</p>
                      <p>- <span className="font-bold">Chủ đề nhánh:</span> {activeLesson.subTheme}</p>
                      <p>- <span className="font-bold">Thời gian:</span> {activeLesson.duration}</p>
                      {isFineMotorPhysicalEducationLesson(activeLesson) && (
                        <p>- <span className="font-bold">Hình thức tổ chức:</span> {activeLesson.organizationForm || (isNhaTreAgeGroup(activeLesson.ageGroup) ? 'Cá nhân, nhóm nhỏ.' : 'Cả lớp, cá nhân, nhóm nhỏ.')}</p>
                      )}
                      <p>- <span className="font-bold">Giáo viên thực hiện:</span> {activeLesson.teacherName}</p>
                      <p>- <span className="font-bold">Ngày dạy:</span> {activeLesson.teachingDate}</p>
                      <p>- <span className="font-bold">Tích hợp:</span> {activeLesson.integration || deriveIntegratedContent(activeLesson)}</p>
                    </div>
                  </>
                )}

                {/* Section I: Objectives */}
                {(() => {
                  const isPilot2026 = isPilot2026Lesson(activeLesson);
                  const isNhaTre = isNhaTreAgeGroup(activeLesson.ageGroup);
                  const isPE = isPhysicalEducationLesson(activeLesson);
                  const isFineMotorPE = isFineMotorPhysicalEducationLesson(activeLesson);
                  const isGrossMotorPE = isGrossMotorMovementPELesson(activeLesson);
                  const isSteam = activeLesson.planFormat === 'theo-du-an';
                  const isGhep = activeLesson.ageGroup === 'lop-ghep';
                  const steamModel = activeLesson.steamModel || (activeLesson.procedure.steps.some(s => s.stepTitle.startsWith('*E')) ? '5E' : 'EDP');

                  if (isPilot2026) {
                    const stepsToRender = displayLesson?.procedure?.steps || activeLesson.procedure.steps;
                    return (
                      <>
                        {/* I. MỤC TIÊU (Chuẩn Chương trình GDMN thí điểm 2026–2027) */}
                        <div className="space-y-3 mb-6">
                          <h3 className="font-bold text-[14pt] uppercase">I. MỤC TIÊU</h3>

                          <div className="pl-2 space-y-1 text-[13.5pt]">
                            <p className="font-bold">1. Kiến thức</p>
                            <div className="pl-3 space-y-1">
                              {renderCleanActivityLines(activeLesson.objectives.knowledge || [], 'p26-know')}
                            </div>
                          </div>

                          <div className="pl-2 space-y-1 text-[13.5pt]">
                            <p className="font-bold">2. Kỹ năng</p>
                            <div className="pl-3 space-y-1">
                              {renderCleanActivityLines(activeLesson.objectives.skills || [], 'p26-skill')}
                            </div>
                          </div>

                          <div className="pl-2 space-y-1 text-[13.5pt]">
                            <p className="font-bold">3. Phẩm chất</p>
                            <div className="pl-3 space-y-1">
                              {renderCleanActivityLines(activeLesson.objectives.qualities || [], 'p26-qual')}
                            </div>
                          </div>

                          <div className="pl-2 space-y-1 text-[13.5pt]">
                            <p className="font-bold">4. Năng lực</p>
                            <div className="pl-3 space-y-1">
                              {renderCleanActivityLines(activeLesson.objectives.competencies || [], 'p26-comp')}
                            </div>
                          </div>

                          {activeLesson.objectives.yccdCodes && activeLesson.objectives.yccdCodes.length > 0 && (
                            <div className="text-[12.5pt] text-slate-800 italic pl-2 pt-1">
                              Yêu cầu cần đạt: {activeLesson.objectives.yccdCodes.join(', ')}
                            </div>
                          )}
                        </div>

                        {/* II. CHUẨN BỊ */}
                        {activeLesson.preparation && (
                          <div className="space-y-3 mb-6">
                            <h3 className="font-bold text-[14pt] uppercase">II. CHUẨN BỊ</h3>
                            <div className="space-y-2 pl-2 text-[13.5pt]">
                              <div>
                                <p className="font-bold">1. Của cô:</p>
                                <div className="pl-3 space-y-1">
                                  {renderCleanActivityLines(activeLesson.preparation.teacherItems || [], 'p26-prep-t')}
                                </div>
                              </div>
                              <div>
                                <p className="font-bold">2. Của trẻ:</p>
                                <div className="pl-3 space-y-1">
                                  {renderCleanActivityLines(activeLesson.preparation.childrenItems || [], 'p26-prep-c')}
                                </div>
                              </div>
                              {activeLesson.preparation.environment && activeLesson.preparation.environment.length > 0 && (
                                <div>
                                  <p className="font-bold">3. Môi trường/không gian:</p>
                                  <div className="pl-3 space-y-1">
                                    {renderCleanActivityLines(activeLesson.preparation.environment, 'p26-prep-env')}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* III. TIẾN HÀNH HOẠT ĐỘNG (Mỗi bước là 1 bảng 2 cột, mỗi hàng là 1 lượt tương tác Cô – Trẻ) */}
                        <div className="space-y-4 mb-6">
                          <h3 className="font-bold text-[14pt] uppercase">III. TIẾN HÀNH HOẠT ĐỘNG</h3>
                          {stepsToRender.map((step, sIdx) => {
                            const rows =
                              step.interactions && step.interactions.length > 0
                                ? step.interactions
                                : Array.from({
                                    length: Math.max(step.teacherActivity.length, step.childrenActivity.length),
                                  }).map((_, rIdx) => ({
                                    teacher: step.teacherActivity[rIdx] || '',
                                    children: step.childrenActivity[rIdx] || '',
                                  }));

                            return (
                              <div key={`p26-step-${step.stepNumber || sIdx + 1}`} className="space-y-2">
                                <p className="font-bold text-[13.5pt] text-black">
                                  {cleanProcedureQuotes(step.stepTitle)}
                                </p>
                                <div className="overflow-x-auto">
                                  <table className="w-full border-collapse border border-black text-[13pt]">
                                    <thead>
                                      <tr className="bg-slate-100 font-bold text-center">
                                        <th className="border border-black p-2 w-1/2 text-center">
                                          Hoạt động của cô
                                        </th>
                                        <th className="border border-black p-2 w-1/2 text-center">
                                          Hoạt động của trẻ
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {rows.map((row, rIdx) => (
                                        <tr key={`p26-row-${sIdx}-${rIdx}`} className="align-top">
                                          <td className="border border-black p-2.5 w-1/2 align-top space-y-1">
                                            {(row.teacher || '').split('\n').filter(Boolean).map((line, lIdx) => (
                                              <p key={`t-${lIdx}`} className="text-justify leading-snug">
                                                {line.replace(/\*\*(.+?)\*\*/g, '$1')}
                                              </p>
                                            ))}
                                          </td>
                                          <td className="border border-black p-2.5 w-1/2 align-top space-y-1">
                                            {(row.children || '').split('\n').filter(Boolean).map((line, lIdx) => (
                                              <p key={`c-${lIdx}`} className="text-justify leading-snug">
                                                {line.replace(/\*\*(.+?)\*\*/g, '$1')}
                                              </p>
                                            ))}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    );
                  }

                  if (isSteam && steamModel === '5E') {
                    return (
                      <>
                        <div className="space-y-3 mb-6">
                          <h3 className="font-bold text-[14pt] uppercase">I. MỤC ĐÍCH - YÊU CẦU</h3>
                          <div className="pl-2 space-y-2 text-[13.5pt]">
                            <div>
                              <p className="font-bold">S- Khoa học:</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(
                                  activeLesson.objectives.steam5E?.science || activeLesson.objectives.knowledge || [
                                    `- Trẻ biết tên bài thơ/hoạt động "${activeLesson.lessonName}".`,
                                    `- Trẻ nắm được nội dung bài học, biết trả lời các câu hỏi đàm thoại.`
                                  ],
                                  'steam-5e-s'
                                )}
                              </div>
                            </div>
                            <div>
                              <p className="font-bold">T- Công nghệ:</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(
                                  activeLesson.objectives.steam5E?.technology || [
                                    `- Máy tính, ti vi, slide tranh ảnh bài học.`,
                                    `- Trẻ biết sử dụng những bức tranh nhỏ để ghép lại thành bức tranh cụ thể.`
                                  ],
                                  'steam-5e-t'
                                )}
                              </div>
                            </div>
                            <div>
                              <p className="font-bold">E- Kỹ thuật:</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(
                                  activeLesson.objectives.steam5E?.engineering || activeLesson.objectives.skills || [
                                    `- Trẻ có kỹ năng trả lời câu hỏi rõ ràng, mạch lạc, nói đủ câu, đúng nội dung bài học "${activeLesson.lessonName}".`,
                                    `- Trẻ có kỹ năng thể hiện diễn cảm nội dung bài học.`,
                                    `- Rèn kỹ năng chú ý, ghi nhớ, phát triển vốn từ và phát triển khả năng tưởng tượng của trẻ.`
                                  ],
                                  'steam-5e-e'
                                )}
                              </div>
                            </div>
                            <div>
                              <p className="font-bold">A- Nghệ thuật:</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(
                                  activeLesson.objectives.steam5E?.art || activeLesson.objectives.qualities || [
                                    `- Trẻ hứng thú tham gia vào giờ học, vâng lời cô giáo.`,
                                    `- Trẻ yêu thương trường lớp, biết mời ông bà cha mẹ, biết nhường nhịn em bé và biết giữ gìn vệ sinh.`
                                  ],
                                  'steam-5e-a'
                                )}
                              </div>
                            </div>
                            {activeLesson.objectives.steam5E?.math && activeLesson.objectives.steam5E.math.length > 0 && (
                              <div>
                                <p className="font-bold">M- Toán học:</p>
                                <div className="pl-3 space-y-1">
                                  {renderCleanActivityLines(activeLesson.objectives.steam5E.math, 'steam-5e-m')}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Section II: Preparation for 5E */}
                        <div className="space-y-3 mb-6">
                          <h3 className="font-bold text-[14pt] uppercase">II. CHUẨN BỊ</h3>
                          <div className="space-y-2 pl-2 text-[13.5pt]">
                            <div>
                              <p className="font-bold">1. Địa điểm</p>
                              <div className="pl-3 space-y-1">
                                <p>- {activeLesson.preparation?.location || `Lớp ${activeLesson.ageGroupLabel} trường Mầm non ${settings.schoolName || 'Yên Lư'}.`}</p>
                              </div>
                            </div>
                            <div>
                              <p className="font-bold">2. Đồ dùng của cô</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(activeLesson.preparation?.teacherItems, 'prep-5e-teacher')}
                              </div>
                            </div>
                            <div>
                              <p className="font-bold">3. Đồ dùng của trẻ</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(activeLesson.preparation?.childrenItems, 'prep-5e-children')}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Section III: Procedure for 5E */}
                        <div className="space-y-2 mb-6">
                          <h3 className="font-bold text-[14pt] uppercase">III. CÁCH TIẾN HÀNH</h3>
                          <div className="overflow-x-auto">
                            <table className="w-full border-collapse border border-black text-[13pt]">
                              <thead>
                                <tr className="bg-slate-100 font-bold text-center border-b border-black">
                                  <th className="border-x border-b border-black p-2.5 w-1/2 uppercase text-center">
                                    Hoạt động của cô
                                  </th>
                                  <th className="border-x border-b border-black p-2.5 w-1/2 uppercase text-center">
                                    Hoạt động của trẻ
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {activeLesson.procedure.steps.map((step, idx) => {
                                  const isLastStep = idx === activeLesson.procedure.steps.length - 1;
                                  return (
                                    <tr key={step.stepNumber} className={`align-top ${isLastStep ? 'border-b border-black' : 'border-b-0'}`}>
                                      <td className="border-x border-black border-t-0 border-b-0 p-3.5 space-y-2 w-1/2 align-top">
                                        <p className="font-bold text-[13.5pt]">
                                          {cleanProcedureQuotes(step.stepTitle)}
                                        </p>
                                        <div className="space-y-1.5">
                                          {renderCleanActivityLines(step.teacherActivity, `step-5e-${step.stepNumber}-teacher`)}
                                        </div>
                                      </td>
                                      <td className="border-x border-black border-t-0 border-b-0 p-3.5 space-y-2 w-1/2 align-top">
                                        <div className="space-y-1.5">
                                          {renderCleanActivityLines(step.childrenActivity, `step-5e-${step.stepNumber}-children`)}
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </>
                    );
                  }

                  if (isSteam && steamModel === 'EDP') {
                    return (
                      <>
                        <div className="space-y-3 mb-6">
                          <div className="pl-2 space-y-2 text-[13.5pt]">
                            <div>
                              <p className="font-bold">1. Kiến thức</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(
                                  activeLesson.objectives.steamEDP?.knowledge ? [
                                    ...(activeLesson.objectives.steamEDP.knowledge.science || []),
                                    ...(activeLesson.objectives.steamEDP.knowledge.technology || []),
                                    ...(activeLesson.objectives.steamEDP.knowledge.engineering || []),
                                    ...(activeLesson.objectives.steamEDP.knowledge.art || []),
                                    ...(activeLesson.objectives.steamEDP.knowledge.math || [])
                                  ] : (activeLesson.objectives.knowledge || []),
                                  'steam-edp-k'
                                )}
                              </div>
                            </div>
                            <div>
                              <p className="font-bold">2. Kỹ năng:</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(
                                  activeLesson.objectives.steamEDP?.skills || activeLesson.objectives.skills || [],
                                  'steam-edp-s'
                                )}
                              </div>
                            </div>
                            <div>
                              <p className="font-bold">3. Thái độ:</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(
                                  activeLesson.objectives.steamEDP?.attitudes || activeLesson.objectives.qualities || [],
                                  'steam-edp-a'
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Section II: Preparation for EDP */}
                        <div className="space-y-3 mb-6">
                          <h3 className="font-bold text-[14pt] uppercase">II. Chuẩn bị:</h3>
                          <div className="space-y-2 pl-2 text-[13.5pt]">
                            <p>- <span className="font-bold">Không gian tổ chức:</span> {activeLesson.preparation?.location ? activeLesson.preparation.location.replace(/^-\s*(không gian tổ chức:\s*)?/i, '') : 'Ngoài lớp học sạch sẽ, thoáng mát.'}</p>
                            <p>- <span className="font-bold">Đồ dùng phương tiện:</span></p>
                            <div className="pl-3 space-y-1">
                              <p className="font-bold">* Đồ dùng của cô.</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(activeLesson.preparation?.teacherItems, 'prep-edp-teacher')}
                              </div>
                              <p className="font-bold pt-1">* Đồ dùng của trẻ</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(activeLesson.preparation?.childrenItems, 'prep-edp-children')}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Section III: Procedure for EDP */}
                        <div className="space-y-2 mb-6">
                          <h3 className="font-bold text-[14pt] uppercase">III. Tổ chức hoạt động:</h3>
                          <div className="overflow-x-auto">
                            <table className="w-full border-collapse border border-black text-[13pt]">
                              <thead>
                                <tr className="bg-slate-100 font-bold text-center border-b border-black">
                                  <th className="border-x border-b border-black p-2.5 w-1/2 uppercase text-center">
                                    Hoạt động của cô
                                  </th>
                                  <th className="border-x border-b border-black p-2.5 w-1/2 uppercase text-center">
                                    Hoạt động của trẻ
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {activeLesson.procedure.steps.map((step, idx) => {
                                  const isLastStep = idx === activeLesson.procedure.steps.length - 1;
                                  return (
                                    <tr key={step.stepNumber} className={`align-top ${isLastStep ? 'border-b border-black' : 'border-b-0'}`}>
                                      <td className="border-x border-black border-t-0 border-b-0 p-3.5 space-y-2 w-1/2 align-top">
                                        <p className="font-bold text-[13.5pt]">
                                          {cleanProcedureQuotes(step.stepTitle)}
                                        </p>
                                        <div className="space-y-1.5">
                                          {renderCleanActivityLines(step.teacherActivity, `step-edp-${step.stepNumber}-teacher`)}
                                        </div>
                                      </td>
                                      <td className="border-x border-black border-t-0 border-b-0 p-3.5 space-y-2 w-1/2 align-top">
                                        <div className="space-y-1.5">
                                          {renderCleanActivityLines(step.childrenActivity, `step-edp-${step.stepNumber}-children`)}
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </>
                    );
                  }
                  if (isFineMotorPE) {
                    const fmKnowledge =
                      activeLesson.objectives.knowledge && activeLesson.objectives.knowledge.length > 0
                        ? activeLesson.objectives.knowledge
                        : [`- Trẻ biết tên hoạt động "${activeLesson.lessonName}", nhận biết đồ dùng và hiểu cách thực hiện an toàn.`];
                    const fmSkills =
                      activeLesson.objectives.skills && activeLesson.objectives.skills.length > 0
                        ? activeLesson.objectives.skills
                        : (activeLesson.objectives.domainCompetencies || []);
                    const envItems =
                      activeLesson.preparation?.environment && activeLesson.preparation.environment.length > 0
                        ? activeLesson.preparation.environment
                        : (activeLesson.preparation?.parentCoordination && activeLesson.preparation.parentCoordination.length > 0
                            ? activeLesson.preparation.parentCoordination
                            : ['- Không gian lớp học sạch sẽ, thoáng mát, đủ ánh sáng; bố trí thảm/bàn phẳng phù hợp độ tuổi.']);
                    return (
                      <>
                        {/* I. MỤC TIÊU (Mẫu chuẩn Vận động tinh) */}
                        <div className="space-y-3 mb-6">
                          <h3 className="font-bold text-[14pt] uppercase">I. MỤC TIÊU</h3>

                          <div className="pl-2 space-y-1 text-[13.5pt]">
                            <p className="font-bold">1. Kiến thức</p>
                            <div className="pl-3 space-y-1">
                              {renderCleanActivityLines(fmKnowledge, 'fm-obj-know')}
                            </div>
                          </div>

                          <div className="pl-2 space-y-1 text-[13.5pt]">
                            <p className="font-bold">2. Kỹ năng</p>
                            <div className="pl-3 space-y-1">
                              {renderCleanActivityLines(fmSkills, 'fm-obj-skill')}
                            </div>
                          </div>

                          <div className="pl-2 space-y-1 text-[13.5pt]">
                            <p className="font-bold">3. Năng lực</p>
                            <div className="pl-3 space-y-1">
                              {renderCleanActivityLines(activeLesson.objectives.competencies || [], 'fm-obj-comp')}
                            </div>
                          </div>

                          <div className="pl-2 space-y-1 text-[13.5pt]">
                            <p className="font-bold">4. Phẩm chất</p>
                            <div className="pl-3 space-y-1">
                              {renderCleanActivityLines(activeLesson.objectives.qualities || [], 'fm-obj-qual')}
                            </div>
                          </div>

                          {activeLesson.objectives.yccdCodes && activeLesson.objectives.yccdCodes.length > 0 && (
                            <div className="text-xs text-slate-700 italic pl-2 pt-1">
                              (Mã YCCĐ tham chiếu QĐ 388: {activeLesson.objectives.yccdCodes.join(', ')})
                            </div>
                          )}
                        </div>

                        {/* II. CHUẨN BỊ (Mẫu chuẩn Vận động tinh) */}
                        {activeLesson.preparation && (
                          <div className="space-y-3 mb-6">
                            <h3 className="font-bold text-[14pt] uppercase">II. CHUẨN BỊ</h3>
                            <div className="space-y-2 pl-2 text-[13.5pt]">
                              <div>
                                <p className="font-bold">1. Đồ dùng của cô</p>
                                <div className="pl-3 space-y-1">
                                  {renderCleanActivityLines(activeLesson.preparation.teacherItems, 'fm-prep-teacher')}
                                </div>
                              </div>
                              <div>
                                <p className="font-bold">2. Đồ dùng của trẻ</p>
                                <div className="pl-3 space-y-1">
                                  {renderCleanActivityLines(activeLesson.preparation.childrenItems, 'fm-prep-children')}
                                </div>
                              </div>
                              <div>
                                <p className="font-bold">3. Môi trường tổ chức</p>
                                <div className="pl-3 space-y-1">
                                  {renderCleanActivityLines(envItems, 'fm-prep-env')}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* III. TIẾN TRÌNH THỰC HIỆN (Bảng 2 cột Cô – Trẻ) */}
                        <div className="space-y-2 mb-6">
                          <h3 className="font-bold text-[14pt] uppercase">III. TIẾN TRÌNH THỰC HIỆN</h3>
                          <div className="overflow-x-auto">
                            <table className="w-full border-collapse border border-black text-[13pt]">
                              <thead>
                                <tr className="bg-slate-100 font-bold text-center border-b border-black">
                                  <th className="border-x border-b border-black p-2.5 w-1/2 uppercase text-center">
                                    Hoạt động của cô
                                  </th>
                                  <th className="border-x border-b border-black p-2.5 w-1/2 uppercase text-center">
                                    Hoạt động của trẻ
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {(displayLesson?.procedure?.steps || activeLesson.procedure.steps).map((step, idx) => {
                                  const isLastStep = idx === (displayLesson?.procedure?.steps || activeLesson.procedure.steps).length - 1;
                                  const stepNumber = step.stepNumber || idx + 1;
                                  const stepTitle = mapPhysicalEducationStepTitle(stepNumber, step.stepTitle, displayLesson || activeLesson);
                                  return (
                                    <tr key={`fm-step-${stepNumber}-${idx}`} className={`align-top ${isLastStep ? 'border-b border-black' : 'border-b-0'}`}>
                                      <td className="border-x border-black border-t-0 border-b-0 p-3.5 space-y-2 w-1/2 align-top">
                                        <p className="font-bold text-[13.5pt]">
                                          {cleanProcedureQuotes(stepTitle)}
                                        </p>
                                        <div className="space-y-1.5">
                                          {renderCleanActivityLines(step.teacherActivity, `fm-step-${stepNumber}-teacher`)}
                                        </div>
                                      </td>
                                      <td className="border-x border-black border-t-0 border-b-0 p-3.5 space-y-2 w-1/2 align-top">
                                        <div className="space-y-1.5">
                                          {renderCleanActivityLines(step.childrenActivity, `fm-step-${stepNumber}-children`)}
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </>
                    );
                  }
                  if (isGrossMotorPE) {
                    const gmObjectiveItems =
                      activeLesson.objectives.items && activeLesson.objectives.items.length > 0
                        ? activeLesson.objectives.items
                        : [
                            ...(activeLesson.objectives.knowledge?.slice(0, 1) || []),
                            ...(activeLesson.objectives.skills?.slice(0, 1) || []),
                            ...(activeLesson.objectives.qualities?.slice(0, 1) || []),
                          ].map((line) => `+ ${line.replace(/^[-+•]\s*/, '')}`);
                    return (
                      <>
                        {/* I. Mục tiêu (Mẫu chuẩn VĐCB + TC) */}
                        <div className="space-y-2 mb-6">
                          <h3 className="font-bold text-[14pt]">I. Mục tiêu</h3>
                          <div className="pl-2 space-y-1 text-[13.5pt]">
                            {renderCleanActivityLines(
                              gmObjectiveItems.map((it) => (it.trim().startsWith('+') ? it.trim() : `+ ${it.replace(/^[-+•]\s*/, '').trim()}`)),
                              'gm-obj-items'
                            )}
                          </div>
                          {activeLesson.objectives.yccdCodes && activeLesson.objectives.yccdCodes.length > 0 && (
                            <div className="text-xs text-slate-700 italic pl-2 pt-1">
                              (Mã YCCĐ tham chiếu QĐ 388: {activeLesson.objectives.yccdCodes.join(', ')})
                            </div>
                          )}
                        </div>

                        {/* II. Chuẩn bị (Mẫu chuẩn VĐCB + TC) */}
                        {activeLesson.preparation && (
                          <div className="space-y-3 mb-6">
                            <h3 className="font-bold text-[14pt]">II. Chuẩn bị</h3>
                            <div className="space-y-2 pl-2 text-[13.5pt]">
                              <div>
                                <p className="font-bold">1. Đồ dùng của cô:</p>
                                <div className="pl-3 space-y-1">
                                  {renderCleanActivityLines(activeLesson.preparation.teacherItems, 'gm-prep-teacher')}
                                </div>
                              </div>
                              <div>
                                <p className="font-bold">2. Đồ dùng của trẻ:</p>
                                <div className="pl-3 space-y-1">
                                  {renderCleanActivityLines(activeLesson.preparation.childrenItems, 'gm-prep-children')}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* III. Tiến hành hoạt động (Bảng 2 cột Cô – Trẻ, 5 bước mẫu VĐCB + TC) */}
                        <div className="space-y-2 mb-6">
                          <h3 className="font-bold text-[14pt]">III. Tiến hành hoạt động</h3>
                          <div className="overflow-x-auto">
                            <table className="w-full border-collapse border border-black text-[13pt]">
                              <thead>
                                <tr className="bg-slate-100 font-bold text-center border-b border-black">
                                  <th className="border-x border-b border-black p-2.5 w-1/2 uppercase text-center">
                                    Hoạt động của cô
                                  </th>
                                  <th className="border-x border-b border-black p-2.5 w-1/2 uppercase text-center">
                                    Hoạt động của trẻ
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {(displayLesson?.procedure?.steps || activeLesson.procedure.steps).map((step, idx) => {
                                  const isLastStep = idx === (displayLesson?.procedure?.steps || activeLesson.procedure.steps).length - 1;
                                  const stepNumber = step.stepNumber || idx + 1;
                                  const stepTitle = mapPhysicalEducationStepTitle(stepNumber, step.stepTitle, displayLesson || activeLesson);
                                  return (
                                    <tr key={`gm-step-${stepNumber}-${idx}`} className={`align-top ${isLastStep ? 'border-b border-black' : 'border-b-0'}`}>
                                      <td className="border-x border-black border-t-0 border-b-0 p-3.5 space-y-2 w-1/2 align-top">
                                        <p className="font-bold text-[13.5pt]">
                                          {cleanProcedureQuotes(stepTitle)}
                                        </p>
                                        <div className="space-y-1.5">
                                          {renderCleanActivityLines(step.teacherActivity, `gm-step-${stepNumber}-teacher`)}
                                        </div>
                                      </td>
                                      <td className="border-x border-black border-t-0 border-b-0 p-3.5 space-y-2 w-1/2 align-top">
                                        <div className="space-y-1.5">
                                          {renderCleanActivityLines(step.childrenActivity, `gm-step-${stepNumber}-children`)}
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </>
                    );
                  }
                  return (
                    <>
                      <div className="space-y-3 mb-6">
                        <h3 className="font-bold text-[14pt] uppercase">
                          {isGhep ? 'I. MỤC TIÊU' : 'I. MỤC TIÊU'}
                        </h3>

                        {/* 1. Kiến thức */}
                        <div className="pl-2 space-y-1 text-[13.5pt]">
                          <p className="font-bold">
                            1. Kiến thức
                          </p>
                          <div className="pl-3 space-y-1">
                            {renderCleanActivityLines(
                              isGhep
                                ? filterKnowledgeByGhepType(activeLesson.objectives.knowledge || [], activeLesson.ghepType, activeLesson.lessonName)
                                : (activeLesson.objectives.knowledge && activeLesson.objectives.knowledge.length > 0
                                  ? activeLesson.objectives.knowledge
                                  : [
                                      `- Trẻ nhận biết, hiểu và gọi tên chính xác nội dung bài học "${activeLesson.lessonName}".`,
                                      `- Trẻ nắm được đặc điểm, bản chất và quy trình cơ bản của bài học thông qua trải nghiệm thực tế.`
                                    ]),
                              'obj-know'
                            )}
                          </div>
                        </div>

                        {/* 2. Kỹ năng */}
                        <div className="pl-2 space-y-1 text-[13.5pt]">
                          <p className="font-bold">
                            2. Kỹ năng
                          </p>
                          <div className="pl-3 space-y-1">
                            {renderCleanActivityLines(
                              activeLesson.objectives.skills && activeLesson.objectives.skills.length > 0
                                ? activeLesson.objectives.skills
                                : [
                                    `- Rèn luyện kỹ năng quan sát, lắng nghe, thao tác và thực hành thuần thục bài học "${activeLesson.lessonName}".`,
                                    `- Phát triển vận động tinh, khả năng phối hợp các giác quan và kỹ năng diễn đạt ngôn ngữ rõ ràng.`
                                  ],
                              'obj-skill'
                            )}
                          </div>
                        </div>

                        {isGhep ? (
                          <>
                            {/* 3. Phẩm chất (4 phẩm chất) bám sát vào tên bài */}
                            <div className="pl-2 space-y-1 text-[13.5pt]">
                              <p className="font-bold">3. Phẩm chất (4 phẩm chất)</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(
                                  activeLesson.objectives.qualities && activeLesson.objectives.qualities.length > 0
                                    ? activeLesson.objectives.qualities
                                    : [
                                        `- Yêu thương: Trẻ biết yêu quý, trân trọng đối tượng trong bài học "${activeLesson.lessonName}", biết chia sẻ và giúp đỡ bạn bè.`,
                                        `- Tự tin: Mạnh dạn tham gia hoạt động, hào hứng phát biểu và bộc lộ suy nghĩ về bài học "${activeLesson.lessonName}".`,
                                        `- Trách nhiệm: Có ý thức giữ gìn đồ dùng, học liệu, kiên trì hoàn thành nhiệm vụ trong giờ học "${activeLesson.lessonName}".`,
                                        `- Trung thực: Thật thà trong vui chơi và học tập bài học "${activeLesson.lessonName}", tôn trọng quy định chung của lớp.`
                                      ],
                                  'obj-qual'
                                )}
                              </div>
                            </div>

                            {/* 4. Năng lực (5 năng lực) bám sát tên bài */}
                            <div className="pl-2 space-y-1 text-[13.5pt]">
                              <p className="font-bold">4. Năng lực (5 năng lực)</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(
                                  activeLesson.objectives.competencies && activeLesson.objectives.competencies.length > 0
                                    ? activeLesson.objectives.competencies
                                    : [
                                        `- Năng lực tự chủ và tự học: Tự giác chuẩn bị đồ dùng, chủ động tham gia và hoàn thành hoạt động "${activeLesson.lessonName}".`,
                                        `- Năng lực giao tiếp: Sử dụng ngôn ngữ mạch lạc, rõ ràng để chia sẻ, đối thoại và trả lời câu hỏi về "${activeLesson.lessonName}".`,
                                        `- Năng lực hợp tác: Biết làm việc theo nhóm, phối hợp cùng bạn và anh chị lớn giúp đỡ em nhỏ trong bài học "${activeLesson.lessonName}".`,
                                        `- Năng lực giải quyết vấn đề và sáng tạo: Linh hoạt xử lý các tình huống và thể hiện ý tưởng sáng tạo độc đáo khi thực hành "${activeLesson.lessonName}".`,
                                        `- Năng lực thích ứng: Hòa nhập nhanh với nề nếp lớp học ghép và linh hoạt thích ứng với các hoạt động phân hóa theo lứa tuổi.`
                                      ],
                                  'obj-comp'
                                )}
                              </div>
                            </div>
                          </>
                        ) : (
                          <>
                            {/* 3. Phẩm chất (4 phẩm chất) */}
                            <div className="pl-2 space-y-1 text-[13.5pt]">
                              <p className="font-bold">3. Phẩm chất (4 phẩm chất)</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(
                                  activeLesson.objectives.qualities && activeLesson.objectives.qualities.length > 0
                                    ? activeLesson.objectives.qualities
                                    : [
                                        `- Yêu thương: Thể hiện sự quan tâm, yêu thương, sẻ chia cùng cô giáo và các bạn thông qua bài học "${activeLesson.lessonName}".`,
                                        `- Tự tin: Mạnh dạn tham gia hoạt động, hào hứng phát biểu và tự tin thể hiện suy nghĩ của mình.`,
                                        `- Trách nhiệm: Giữ gìn đồ dùng, học liệu, có ý thức hoàn thành nhiệm vụ được giao trong giờ học "${activeLesson.lessonName}".`,
                                        `- Trung thực: Thật thà trong lời nói và hành động, tôn trọng nề nếp và quy định chung của lớp.`
                                      ],
                                  'obj-qual'
                                )}
                              </div>
                            </div>

                            {/* 4. Năng lực (5 năng lực) */}
                            <div className="pl-2 space-y-1 text-[13.5pt]">
                              <p className="font-bold">4. Năng lực (5 năng lực)</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(
                                  activeLesson.objectives.competencies && activeLesson.objectives.competencies.length > 0
                                    ? activeLesson.objectives.competencies
                                    : [
                                        `- Năng lực giao tiếp: Tự tin sử dụng ngôn ngữ mạch lạc, rõ ràng để diễn đạt suy nghĩ, trả lời câu hỏi và trò chuyện về "${activeLesson.lessonName}".`,
                                        `- Năng lực hợp tác: Biết làm việc theo nhóm nhỏ, chia sẻ đồ dùng và phối hợp tích cực cùng bạn bè.`,
                                        `- Năng lực tự lực: Tự giác chuẩn bị đồ dùng, chủ động thao tác và kiên trì hoàn thành nhiệm vụ bài học.`,
                                        `- Năng lực giải quyết vấn đề và sáng tạo: Linh hoạt xử lý các tình huống, khám phá và thể hiện ý tưởng sáng tạo độc đáo.`,
                                        `- Năng lực thích ứng: Thích nghi nhanh với nề nếp hoạt động, chủ động điều chỉnh hành vi phù hợp với môi trường lớp học.`
                                      ],
                                  'obj-comp'
                                )}
                              </div>
                            </div>

                            {/* - Tăng cường tiếng Việt */}
                            <div className="pl-2 space-y-1 text-[13.5pt]">
                              <p className="font-bold">- Tăng cường tiếng Việt</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(
                                  activeLesson.objectives.vietnameseEnhancement && activeLesson.objectives.vietnameseEnhancement.length > 0
                                    ? activeLesson.objectives.vietnameseEnhancement
                                    : [
                                        `- Hướng dẫn trẻ phát âm chuẩn xác, rõ ràng các từ ngữ, câu ngắn liên quan đến bài học "${activeLesson.lessonName}".`,
                                        `- Rèn cho trẻ thói quen nói đủ câu, diễn đạt tự tin, mạch lạc khi trả lời cô và giao tiếp với bạn.`
                                      ],
                                  'obj-viet'
                                )}
                              </div>
                            </div>
                          </>
                        )}

                        {activeLesson.objectives.yccdCodes && activeLesson.objectives.yccdCodes.length > 0 && (
                          <div className="text-xs text-slate-700 italic pl-2 pt-1">
                            (Mã YCCĐ tham chiếu: {activeLesson.objectives.yccdCodes.join(', ')})
                          </div>
                        )}
                      </div>

                      {/* Section II: Preparation */}
                      {activeLesson.preparation && (
                        <div className="space-y-3 mb-6">
                          <h3 className="font-bold text-[14pt] uppercase">II. CHUẨN BỊ</h3>
                          <div className="space-y-2 pl-2 text-[13.5pt]">
                            <div>
                              <p className="font-bold">1. Chuẩn bị của cô</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(activeLesson.preparation.teacherItems, 'prep-teacher')}
                              </div>
                            </div>
                            <div>
                              <p className="font-bold">2. Chuẩn bị của trẻ</p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(activeLesson.preparation.childrenItems, 'prep-children')}
                              </div>
                            </div>
                            <div>
                              <p className="font-bold">
                                {isGhep || isPE
                                  ? '3. Chuẩn bị của phụ huynh'
                                  : '3. Chuẩn bị của phụ huynh (chỉ ghi nội dung thực sự cần; nếu không cần ghi “Không yêu cầu”)'}
                              </p>
                              <div className="pl-3 space-y-1">
                                {renderCleanActivityLines(
                                  activeLesson.preparation.parentCoordination && activeLesson.preparation.parentCoordination.length > 0
                                    ? activeLesson.preparation.parentCoordination
                                    : ['- Không yêu cầu'],
                                  'prep-parent'
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Section III: Procedure */}
                      <div className="space-y-2 mb-6">
                        <h3 className="font-bold text-[14pt] uppercase">
                          {displayLesson?.procedure?.title || (isGhep || isPE ? 'III. TIẾN HÀNH' : 'III. TỔ CHỨC HOẠT ĐỘNG')}
                        </h3>
                        
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse border border-black text-[13pt]">
                            <thead>
                              <tr className="bg-slate-100 font-bold text-center border-b border-black">
                                <th className="border-x border-b border-black p-2.5 w-1/2 uppercase text-center">
                                  Hoạt động của cô
                                </th>
                                <th className="border-x border-b border-black p-2.5 w-1/2 uppercase text-center">
                                  Hoạt động của trẻ
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {(displayLesson?.procedure?.steps || activeLesson.procedure.steps).map((step, idx) => {
                                const isLastStep = idx === (displayLesson?.procedure?.steps || activeLesson.procedure.steps).length - 1;
                                const stepNumber = step.stepNumber || idx + 1;
                                const stepTitle = isPE
                                  ? mapPhysicalEducationStepTitle(stepNumber, step.stepTitle, displayLesson || activeLesson)
                                  : (isGhep
                                    ? step.stepTitle
                                    : (isSteam
                                      ? step.stepTitle
                                      : STANDARD_5_STEPS[idx]));

                                return (
                                  <tr key={`proc-step-${stepNumber}-${idx}`} className={`align-top ${isLastStep ? 'border-b border-black' : 'border-b-0'}`}>
                                    {/* Cột bên trái của cô: Không có dòng kẻ ngang giữa các đoạn */}
                                    <td className="border-x border-black border-t-0 border-b-0 p-3.5 space-y-2 w-1/2 align-top">
                                      <p className="font-bold text-[13.5pt]">
                                        {cleanProcedureQuotes(stepTitle || STANDARD_5_STEPS[idx] || `Bước ${stepNumber}`)}
                                      </p>
                                      <div className="space-y-1.5">
                                        {renderCleanActivityLines(step.teacherActivity, `step-${stepNumber}-teacher`)}
                                      </div>
                                    </td>

                                    {/* Cột bên phải của trẻ: Không có dòng kẻ ngang giữa các đoạn */}
                                    <td className="border-x border-black border-t-0 border-b-0 p-3.5 space-y-2 w-1/2 align-top">
                                      <div className="space-y-1.5">
                                        {renderCleanActivityLines(step.childrenActivity, `step-${stepNumber}-children`)}
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Khối bổ trợ chuyên môn Thể chất chuẩn CĐ 3/4/5/6 (An toàn, Hòa nhập UDL, Quan sát quá trình) */}
                      {isPE && !isGhep && (
                        ((displayLesson?.safetyConditions && displayLesson.safetyConditions.length > 0) ||
                          (displayLesson?.inclusiveAdjustments && displayLesson.inclusiveAdjustments.length > 0) ||
                          (displayLesson?.observationCriteria && displayLesson.observationCriteria.length > 0)) && (
                          <div className="space-y-3 mb-6 text-[13pt]">
                            {displayLesson?.safetyConditions && displayLesson.safetyConditions.length > 0 && (
                              <div className="space-y-1">
                                <h4 className="font-bold text-[13.5pt] uppercase">
                                  LƯU Ý BẢO ĐẢM AN TOÀN (Chuyên đề 5 & TT 45/2021)
                                </h4>
                                <div className="pl-3 space-y-1">
                                  {renderCleanActivityLines(displayLesson.safetyConditions, 'pe-safety')}
                                </div>
                              </div>
                            )}
                            {displayLesson?.inclusiveAdjustments && displayLesson.inclusiveAdjustments.length > 0 && (
                              <div className="space-y-1">
                                <h4 className="font-bold text-[13.5pt] uppercase">
                                  ĐIỀU CHỈNH HÒA NHẬP THEO UDL (Chuyên đề 6)
                                </h4>
                                <div className="pl-3 space-y-1">
                                  {renderCleanActivityLines(displayLesson.inclusiveAdjustments, 'pe-udl')}
                                </div>
                              </div>
                            )}
                            {displayLesson?.observationCriteria && displayLesson.observationCriteria.length > 0 && (
                              <div className="space-y-1">
                                <h4 className="font-bold text-[13.5pt] uppercase">
                                  TIÊU CHÍ QUAN SÁT – ĐÁNH GIÁ QUÁ TRÌNH
                                </h4>
                                <div className="pl-3 space-y-1">
                                  {renderCleanActivityLines(displayLesson.observationCriteria, 'pe-obs')}
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      )}
                    </>
                  );
                })()}

                {/* Section IV: Evaluation / Reflection (Ẩn đối với Thể chất và Pilot 2026–2027) */}
                {!isPhysicalEducationLesson(activeLesson) && !isPilot2026Lesson(activeLesson) && (
                  <div className="space-y-2 mb-8">
                    <h3 className="font-bold text-[14pt] uppercase">IV. ĐÁNH GIÁ / NHẬN XÉT SAU HOẠT ĐỘNG</h3>
                    <div className="pl-2 space-y-2 text-[13.5pt] italic text-slate-800">
                      {(() => {
                        const defaultItems = [
                          '- Trẻ đạt tốt: ..........................................................................................................................................................................................',
                          '- Trẻ cần hỗ trợ thêm: ..............................................................................................................................................................................',
                          '- Nội dung cần điều chỉnh: ........................................................................................................................................................................',
                          '- Tình huống phát sinh: ............................................................................................................................................................................'
                        ];

                        const raw = (activeLesson.evaluationNotes || []).filter(
                          (n) => !n.toLowerCase().includes('iv. đánh giá') && !n.toLowerCase().includes('iv. nhận xét')
                        );

                        const displayList = raw.length > 0
                          ? raw.map((item) => {
                              if (item.includes('Trẻ đạt tốt:') && !item.includes('....')) {
                                return '- Trẻ đạt tốt: ..........................................................................................................................................................................................';
                              }
                              if (item.includes('Trẻ cần hỗ trợ thêm:') && !item.includes('....')) {
                                return '- Trẻ cần hỗ trợ thêm: ..............................................................................................................................................................................';
                              }
                              if (item.includes('Nội dung cần điều chỉnh:') && !item.includes('....')) {
                                return '- Nội dung cần điều chỉnh: ........................................................................................................................................................................';
                              }
                              if (item.includes('Tình huống phát sinh:') && !item.includes('....')) {
                                return '- Tình huống phát sinh: ............................................................................................................................................................................';
                              }
                              return item.startsWith('-') ? item : `- ${item}`;
                            })
                          : defaultItems;

                        return displayList.map((note, idx) => (
                          <p key={idx} className="text-justify leading-relaxed">
                            {note}
                          </p>
                        ));
                      })()}
                    </div>
                  </div>
                )}

                {/* Signature Block (Ẩn với Pilot 2026–2027 để giữ đúng KHUNG XUẤT sạch gọn) */}
                {!isPilot2026Lesson(activeLesson) && (
                  <div className="pt-6 grid grid-cols-2 text-center text-[13pt]">
                    <div></div>
                    <div className="space-y-1">
                      <p className="italic">{settings.locationName}, ngày ...... tháng ...... năm 20......</p>
                      <p className="font-bold uppercase">GIÁO VIÊN SOẠN BÀI</p>
                      <div className="h-16"></div>
                      <p className="font-bold">{activeLesson.teacherName}</p>
                    </div>
                  </div>
                )}

              </div>

              {/* Natural Language Edit Box (Ô ĐIỀU CHỈNH & SOẠN LẠI GIÁO ÁN THEO Ý CÔ) */}
              <div id="section-adjust-lesson" className="no-print rounded-3xl bg-slate-900/95 border-2 border-cyan-500/50 p-6 sm:p-8 space-y-5 glow-border-cyan shadow-2xl">
                <div className="flex items-start sm:items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 border border-cyan-400/60 flex items-center justify-center text-cyan-400 shadow-md shadow-cyan-500/10">
                      <SlidersHorizontal className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg sm:text-xl font-black text-white uppercase tracking-wide flex items-center gap-2">
                        ĐIỀU CHỈNH & SOẠN LẠI GIÁO ÁN THEO YÊU CẦU
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                          AI Tùy Biến
                        </span>
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mt-0.5">
                        Cô muốn <span className="text-cyan-300 font-semibold">soạn đơn giản</span>, <span className="text-amber-300 font-semibold">soạn chi tiết</span>, <span className="text-emerald-300 font-semibold">thay đổi hình thức dạy</span> hay <span className="text-pink-300 font-semibold">đổi cách vào bài</span>? Hãy chọn gợi ý nhanh hoặc điền yêu cầu vào ô bên dưới rồi bấm <strong>"Soạn lại giáo án"</strong>, app sẽ tự động cập nhật ngay!
                      </p>
                    </div>
                  </div>
                </div>

                {/* Thông báo cập nhật thành công */}
                {editSuccessMessage && (
                  <div className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/80 text-emerald-200 text-xs sm:text-sm font-semibold animate-fadeIn shadow-lg shadow-emerald-500/10">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    <span>{editSuccessMessage}</span>
                  </div>
                )}

                {/* Các nút gợi ý nhanh một chạm */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-300 font-semibold">
                    <span>💡 Gợi ý điều chỉnh nhanh (bấm chọn để điền tự động):</span>
                    {editInstruction && (
                      <button
                        type="button"
                        onClick={() => setEditInstruction('')}
                        className="text-[11px] text-slate-400 hover:text-slate-200 underline cursor-pointer"
                      >
                        Xóa nội dung ô nhập
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    <button
                      type="button"
                      id="btn-suggest-simple"
                      onClick={() => setEditInstruction('Soạn lại giáo án thật đơn giản, ngắn gọn, dễ thực hiện, tập trung vào trọng tâm cốt lõi, không rườm rà.')}
                      className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-750 border border-cyan-500/30 hover:border-cyan-400 text-left transition-all group cursor-pointer"
                    >
                      <span className="text-base leading-none">⚡</span>
                      <div>
                        <div className="text-xs font-bold text-cyan-300 group-hover:text-cyan-200">Soạn đơn giản, tinh gọn</div>
                        <div className="text-[11px] text-slate-400 line-clamp-1">Ngắn gọn, dễ dạy, tập trung cốt lõi</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      id="btn-suggest-detailed"
                      onClick={() => setEditInstruction('Soạn lại giáo án thật chi tiết, tỉ mỉ từng câu hỏi cô hỏi gì và từng thao tác, câu trả lời của trẻ.')}
                      className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-750 border border-amber-500/30 hover:border-amber-400 text-left transition-all group cursor-pointer"
                    >
                      <span className="text-base leading-none">📝</span>
                      <div>
                        <div className="text-xs font-bold text-amber-300 group-hover:text-amber-200">Soạn chi tiết, tỉ mỉ</div>
                        <div className="text-[11px] text-slate-400 line-clamp-1">Từng câu hỏi của cô và hành động của trẻ</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      id="btn-suggest-teaching-form"
                      onClick={() => setEditInstruction('Thay đổi hình thức dạy học sang tổ chức hoạt động trải nghiệm thực hành và thảo luận theo nhóm nhỏ.')}
                      className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-750 border border-emerald-500/30 hover:border-emerald-400 text-left transition-all group cursor-pointer"
                    >
                      <span className="text-base leading-none">🔄</span>
                      <div>
                        <div className="text-xs font-bold text-emerald-300 group-hover:text-emerald-200">Đổi hình thức dạy</div>
                        <div className="text-[11px] text-slate-400 line-clamp-1">Học qua chơi, theo nhóm, trải nghiệm</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      id="btn-suggest-opening"
                      onClick={() => setEditInstruction('Đổi cách vào bài (Bước 1: Gây hứng thú) mới lạ, hấp dẫn bằng tình huống thực tế hoặc trò chơi bất ngờ bám sát tên bài.')}
                      className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-750 border border-pink-500/30 hover:border-pink-400 text-left transition-all group cursor-pointer"
                    >
                      <span className="text-base leading-none">🎯</span>
                      <div>
                        <div className="text-xs font-bold text-pink-300 group-hover:text-pink-200">Đổi cách vào bài</div>
                        <div className="text-[11px] text-slate-400 line-clamp-1">Hộp quà, câu đố, tình huống bất ngờ</div>
                      </div>
                    </button>
                  </div>
                </div>

                <form onSubmit={handleApplyEdit} className="space-y-3">
                  <div className="relative">
                    <textarea
                      id="textarea-edit-instruction"
                      rows={3}
                      value={editInstruction}
                      onChange={(e) => setEditInstruction(e.target.value)}
                      placeholder="Điền yêu cầu của cô vào đây (ví dụ: Soạn đơn giản hơn; Soạn chi tiết từng câu hỏi cô hỏi và trẻ đáp; Đổi cách vào bài bằng hộp quà bí mật; Thay đổi hình thức dạy theo nhóm nhỏ trải nghiệm...)"
                      className="w-full px-4 py-3 rounded-2xl bg-slate-800/90 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 text-sm resize-none leading-relaxed"
                    />
                  </div>

                  <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
                    <div className="flex items-center gap-2 flex-wrap text-xs text-slate-400">
                      <span className="text-slate-400">Thêm nhanh:</span>
                      <button 
                        type="button" 
                        onClick={() => setEditInstruction((prev) => (prev ? `${prev}. ` : '') + 'Bổ sung thêm trò chơi vận động sôi nổi ở Bước 3.')}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 text-[11px] cursor-pointer"
                      >
                        + Trò chơi B3
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setEditInstruction((prev) => (prev ? `${prev}. ` : '') + 'Thêm học liệu mở, vật thật và nguyên liệu tái chế vào mục Chuẩn bị.')}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-300 text-[11px] cursor-pointer"
                      >
                        + Học liệu mở
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setEditInstruction((prev) => (prev ? `${prev}. ` : '') + 'Thêm câu hỏi gợi mở kích thích tư duy giải quyết vấn đề ở Bước 2.')}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 text-[11px] cursor-pointer"
                      >
                        + Câu hỏi gợi mở B2
                      </button>
                    </div>

                    <button
                      id="btn-submit-edit"
                      type="submit"
                      disabled={isEditing || !editInstruction.trim()}
                      className="flex items-center gap-2.5 px-7 py-3 rounded-2xl font-black text-sm bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 shadow-xl shadow-cyan-500/25 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]"
                    >
                      {isEditing ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Wand2 className="w-4 h-4" />
                      )}
                      <span>{isEditing ? 'Đang soạn lại giáo án...' : 'Soạn lại giáo án theo yêu cầu'}</span>
                    </button>
                  </div>
                </form>
              </div>

            </div>
          )}

        </div>
      )}

      {/* MODAL TRA CỨU KHO KIẾN THỨC CHUYÊN MÔN PHÁT TRIỂN THỂ CHẤT (7 TÀI LIỆU BỘ GD&ĐT) */}
      {showPEKnowledgeModal && (() => {
        const refAge = activeLesson?.ageGroup || selectedAge;
        const refForm = activeLesson?.peActivityForm || peActivityForm;
        const refLessonName = activeLesson?.lessonName || lessonName;
        const refProfile = detectPEAgeProfile(refAge, activeLesson?.ghepType || ghepType);
        const isNT = isNhaTreAgeGroup(refAge);
        const stageKey = isNT ? 'nha-tre' : 'mau-giao';
        const refYccd = selectVerifiedPEYccd(refAge, refLessonName, refForm);
        const refSteps = getPEProcedureSteps(refAge, refForm);
        const refFormBp = PE_ACTIVITY_FORMS[refForm] || PE_ACTIVITY_FORMS['hoat-dong-hoc'];
        const refMethods = PE_METHODS_BY_STAGE[stageKey];
        const refSafety = PE_SAFETY_STANDARDS.checklistByStage[stageKey];
        const refAssessment = PE_ASSESSMENT_BY_STAGE[stageKey];

        return (
          <div
            className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setShowPEKnowledgeModal(false)}
          >
            <div
              className="w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-3xl bg-slate-900 border-2 border-cyan-500/40 shadow-2xl p-6 space-y-5 text-slate-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                    Kho kiến thức chuyên môn chuẩn Bộ GD&ĐT
                  </span>
                  <h3 className="text-xl font-black text-white mt-0.5">
                    LĨNH VỰC PHÁT TRIỂN THỂ CHẤT — {refProfile.label.toUpperCase()}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {isNT
                      ? 'Giai đoạn Nhà trẻ (3–36 tháng) — Áp dụng Chuyên đề 3, không dùng quy trình 5 bước của Mẫu giáo'
                      : refAge === 'lop-ghep'
                      ? 'Lớp ghép đa độ tuổi — Phân hóa mục tiêu và thử thách theo độ tuổi'
                      : 'Giai đoạn Mẫu giáo (3–6 tuổi) — Tiếp cận phát triển phẩm chất & năng lực theo Chuyên đề 4'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPEKnowledgeModal(false)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
                  aria-label="Đóng"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 1. Hồ sơ độ tuổi & Quy trình */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    1. Hồ sơ lứa tuổi & Quy trình ({refFormBp.label})
                  </h4>
                  <p className="text-xs text-slate-300">
                    <strong>Thời lượng chuẩn:</strong> {refProfile.durationRange}
                  </p>
                  <p className="text-xs text-slate-300">
                    <strong>Tổ chức & phân nhóm:</strong> {refProfile.groupingRule}
                  </p>
                  <p className="text-xs text-slate-300">
                    <strong>Tần suất & cường độ:</strong> {refProfile.repetitionAndIntensity}
                  </p>
                  <div className="pt-1 space-y-1">
                    <div className="text-xs font-bold text-amber-300">Đề mục tiến trình bắt buộc:</div>
                    {refSteps.map((st, idx) => (
                      <div key={idx} className="text-xs text-slate-200 pl-2">
                        {idx + 1}. {st}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                    2. Mã YCCĐ đã xác thực từ QĐ 388/QĐ-BGDĐT
                  </h4>
                  <div className="space-y-1.5">
                    {refYccd.map((item) => (
                      <div key={item.code} className="text-xs text-slate-200 bg-slate-900/70 px-2.5 py-1.5 rounded-lg border border-slate-700/80">
                        <span className="font-bold text-cyan-300">[{item.code}]</span> {item.statement}
                      </div>
                    ))}
                  </div>
                  <div className="pt-1 text-[11px] text-slate-400">
                    <strong>Phương pháp đặc trưng:</strong> {refMethods[0]}
                  </div>
                </div>
              </div>

              {/* 2. An toàn (CĐ 5) & Hòa nhập UDL (CĐ 6) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-800/70 border border-amber-500/30 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>3. Bảo đảm an toàn & Quy trình 6 bước xử lý sự cố (CĐ 5)</span>
                  </h4>
                  <div className="space-y-1 text-xs text-slate-200">
                    {refSafety.map((item, idx) => (
                      <p key={idx}>{item}</p>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-slate-700 space-y-0.5 text-[11px] text-amber-200/90">
                    <div className="font-bold">Quy trình 6 bước khi có sự cố:</div>
                    {PE_SAFETY_STANDARDS.emergency6Steps.map((step, idx) => (
                      <p key={idx}>{step}</p>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-800/70 border border-purple-500/30 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                    <HeartHandshake className="w-4 h-4" />
                    <span>4. Điều chỉnh hòa nhập UDL (CĐ 6) & Đánh giá quá trình</span>
                  </h4>
                  <div className="space-y-1 text-xs text-slate-200">
                    {PE_INCLUSIVE_UDL_ADJUSTMENTS.byNeed.map((item, idx) => (
                      <p key={idx}>{item}</p>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-slate-700 space-y-1 text-[11px] text-slate-300">
                    <div className="font-bold text-emerald-300 flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{refAssessment.title}:</span>
                    </div>
                    {refAssessment.criteria.map((c, idx) => (
                      <p key={idx}>{c}</p>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. Nguồn tài liệu chính thức */}
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  5. 7 tài liệu chuyên môn nguồn chính thức (Bộ GD&ĐT)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-400">
                  {OFFICIAL_PE_DOCUMENTS.map((doc) => (
                    <div key={doc.id} className="bg-slate-900/70 px-2.5 py-1.5 rounded-lg border border-slate-800">
                      <span className="font-bold text-cyan-300">{doc.code}:</span> {doc.title}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
};
