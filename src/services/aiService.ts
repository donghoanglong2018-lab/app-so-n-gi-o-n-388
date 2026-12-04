import { LessonPlan, EducationGoal5Domains, YearlyPlan, MonthlyPlan, WeeklyPlan, DailyPlan, AgeGroup, ActivityType } from '../types';
import { getFullYearlyGoals5Domains, filterGoalsForMonthOrWeek } from './officialGoalsData';
import { getOfficialYearlyPlanForAge, convertOfficialDataToYearlyPlan } from './yearlyPlanData';
import { deriveIntegratedContent, sanitizeLessonPlanProcedure, isNhaTreAgeGroup } from './integrationHelper';
import { detectActivityDomain, synthesizeUniversalLessonPlan, getPEMovementConfig, synthesizeTheChatLessonPlan } from './subjectPedagogy';
import { filterLopGhepPlanByAges } from './lopGhepPedagogy';
import { synthesize388FromTraditional } from './traditionalConverter';
import { isPilot2026Eligible, synthesizePilot2026LessonPlan, sanitizePilot2026LessonPlan } from './pilot2026Prompt';

export const USER_API_KEY_STORAGE = 'app_388_user_gemini_api_key';

export const getUserApiKey = (): string => {
  if (typeof window === 'undefined') return '';
  try {
    return localStorage.getItem(USER_API_KEY_STORAGE)?.trim() || '';
  } catch (e) {
    return '';
  }
};

export const setUserApiKey = (key: string): void => {
  if (typeof window === 'undefined') return;
  try {
    if (key && key.trim()) {
      localStorage.setItem(USER_API_KEY_STORAGE, key.trim());
    } else {
      localStorage.removeItem(USER_API_KEY_STORAGE);
    }
    window.dispatchEvent(new Event('app_api_key_changed'));
  } catch (e) {
    console.error('Error saving API key to localStorage', e);
  }
};

export const hasUserApiKey = (): boolean => {
  return getUserApiKey().length > 5;
};

export const getApiHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const key = getUserApiKey();
  if (key) {
    headers['x-gemini-api-key'] = key;
  }
  return headers;
};

export const testUserApiKey = async (customKey?: string): Promise<{ success: boolean; message: string; reply?: string; error?: string }> => {
  try {
    const key = customKey !== undefined ? customKey.trim() : getUserApiKey();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (key) {
      headers['x-gemini-api-key'] = key;
    }
    const response = await fetch('/api/test-api-key', {
      method: 'POST',
      headers,
      body: JSON.stringify({ userApiKey: key }),
    });
    return await response.json();
  } catch (e: any) {
    return {
      success: false,
      message: 'Không thể kết nối tới máy chủ.',
      error: e.message || 'Lỗi mạng'
    };
  }
};

export const generateLessonPlanAI = async (formData: any): Promise<LessonPlan> => {
  try {
    const url = typeof window !== 'undefined' ? '/api/generate-lesson' : 'http://localhost:3000/api/generate-lesson';
    const userApiKey = getUserApiKey();
    const response = await fetch(url, {
      method: 'POST',
      headers: getApiHeaders(),
      body: JSON.stringify({ ...formData, userApiKey }),
    });
    if (response.ok) {
      const resData = await response.json();
      if (resData.success && resData.data) {
        const plan = sanitizeLessonPlanProcedure({
          id: 'lesson-' + Date.now(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          schoolName: formData.schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN',
          locationName: formData.locationName || 'XÃ DÀO SAN',
          ageGroup: formData.ageGroup,
          ageGroupLabel: formData.ageGroupLabel,
          ghepType: formData.ghepType,
          activityType: formData.activityType,
          activityTypeLabel: formData.activityTypeLabel,
          domain: resData.data.domain || formData.domain,
          peActivityForm: resData.data.peActivityForm || formData.peActivityForm,
          peSubType: resData.data.peSubType || formData.peSubType,
          vdcbTitle: resData.data.vdcbTitle || formData.vdcbTitle,
          tcTitle: resData.data.tcTitle || formData.tcTitle,
          pilot2026Standard: resData.data.pilot2026Standard,
          pilotFieldLabel: resData.data.pilotFieldLabel,
          pilotHeaderLines: resData.data.pilotHeaderLines,
          workContent: resData.data.workContent || formData.workContent,
          targetYccd: resData.data.targetYccd || formData.targetYccd,
          schoolSamplePlan: resData.data.schoolSamplePlan || formData.schoolSamplePlan,
          organizationForm: resData.data.organizationForm || formData.organizationForm,
          planFormat: formData.planFormat,
          steamModel: resData.data.steamModel || formData.steamModel,
          mainTheme: formData.mainTheme,
          subTheme: formData.subTheme,
          lessonName: formData.lessonName,
          duration: formData.duration || resData.data.duration,
          teacherName: formData.teacherName,
          teachingDate: formData.teachingDate,
          integration: resData.data.integration || deriveIntegratedContent({ ...formData, procedure: resData.data.procedure, objectives: resData.data.objectives }),
          integratedFields: ['Ngôn ngữ', 'Nhận thức', 'Nghệ thuật', 'Phát triển thể chất'],
          objectives: resData.data.objectives,
          preparation: resData.data.preparation,
          procedure: resData.data.procedure,
          safetyConditions: resData.data.safetyConditions,
          inclusiveAdjustments: resData.data.inclusiveAdjustments,
          observationCriteria: resData.data.observationCriteria,
          evaluationNotes: resData.data.evaluationNotes || [
            'IV. ĐÁNH GIÁ SAU HOẠT ĐỘNG',
            '- Trẻ đạt tốt: ................................................',
            '- Trẻ cần hỗ trợ thêm: .....................................',
            '- Nội dung cần điều chỉnh: ................................',
            '- Tình huống phát sinh: ....................................'
          ]
        });
        if (plan.pilot2026Standard) {
          return sanitizePilot2026LessonPlan(plan, formData);
        }
        if (formData.ageGroup === 'lop-ghep') {
          return filterLopGhepPlanByAges(plan, formData.ghepType);
        }
        return plan;
      }
    }
  } catch (e) {
    console.warn('Backend API not reachable, using built-in pedagocical engine', e);
  }

  // Built-in expert fallback synthesizer
  return createExpertLessonPlan(formData);
};

export const editLessonPlanAI = async (currentLesson: LessonPlan, instruction: string): Promise<LessonPlan> => {
  try {
    const url = typeof window !== 'undefined' ? '/api/edit-lesson' : 'http://localhost:3000/api/edit-lesson';
    const userApiKey = getUserApiKey();
    const response = await fetch(url, {
      method: 'POST',
      headers: getApiHeaders(),
      body: JSON.stringify({ currentLesson, instruction, userApiKey }),
    });
    if (response.ok) {
      const resData = await response.json();
      if (resData.success && resData.data) {
        const merged: any = {
          ...currentLesson,
          ...resData.data,
          updatedAt: new Date().toISOString(),
          integration: resData.data.integration || currentLesson.integration || deriveIntegratedContent(currentLesson),
          objectives: resData.data.objectives || currentLesson.objectives,
          preparation: resData.data.preparation || currentLesson.preparation,
          evaluationNotes: resData.data.evaluationNotes || currentLesson.evaluationNotes,
        };

        if (merged.pilot2026Standard) {
          return sanitizePilot2026LessonPlan(merged, currentLesson);
        }

        if (resData.data.procedure && Array.isArray(resData.data.procedure.steps) && resData.data.procedure.steps.length < 5 && currentLesson.procedure && Array.isArray(currentLesson.procedure.steps)) {
          const baseSteps = JSON.parse(JSON.stringify(currentLesson.procedure.steps));
          resData.data.procedure.steps.forEach((st: any) => {
            const sNum = st.stepNumber || 1;
            if (sNum >= 1 && sNum <= 5) {
              baseSteps[sNum - 1] = {
                ...baseSteps[sNum - 1],
                ...st,
                stepNumber: sNum
              };
            }
          });
          merged.procedure = {
            title: resData.data.procedure.title || currentLesson.procedure?.title || 'III. TỔ CHỨC HOẠT ĐỘNG',
            steps: baseSteps
          };
        } else {
          merged.procedure = resData.data.procedure || currentLesson.procedure;
        }

        return sanitizeLessonPlanProcedure(merged);
      }
    }
  } catch (e) {
    console.warn('Backend API not reachable for edit, using local edit handler', e);
  }

  // Local surgical update
  const cloned = sanitizeLessonPlanProcedure(JSON.parse(JSON.stringify(currentLesson)));
  const lower = instruction.toLowerCase();

  // 1. Soạn đơn giản / ngắn gọn
  if (lower.includes('đơn giản') || lower.includes('ngắn gọn') || lower.includes('tinh gọn')) {
    if (cloned.procedure && cloned.procedure.steps) {
      cloned.procedure.steps = cloned.procedure.steps.map((step) => ({
        ...step,
        teacherActivity: (step.teacherActivity || []).slice(0, 3).map((line) => line.replace(/\s+/g, ' ').trim()),
        childrenActivity: (step.childrenActivity || []).slice(0, 3).map((line) => line.replace(/\s+/g, ' ').trim())
      }));
    }
  }

  // 2. Soạn chi tiết / tỉ mỉ
  if (lower.includes('chi tiết') || lower.includes('tỉ mỉ') || lower.includes('cụ thể')) {
    if (cloned.procedure && cloned.procedure.steps) {
      cloned.procedure.steps.forEach((step, idx) => {
        if (idx === 0) {
          step.teacherActivity.push(`- Cô dẫn dắt đàm thoại chi tiết, đặt câu hỏi gợi mở cho từng nhóm trẻ bám sát bài "${cloned.lessonName}".`);
          step.childrenActivity.push(`- Trẻ hào hứng giơ tay, tự tin trả lời từng câu hỏi rõ ràng, mạch lạc.`);
        } else if (idx === 1) {
          step.teacherActivity.push(`- Cô hướng dẫn quan sát chi tiết: "Các con thấy [đối tượng học] có đặc điểm gì nổi bật? Hãy sờ và cảm nhận xem thế nào?".`);
          step.childrenActivity.push(`- Trẻ quan sát chăm chú, dùng các giác quan khám phá và thảo luận sôi nổi cùng bạn.`);
        } else if (idx === 2) {
          step.teacherActivity.push(`- Cô bao quát, đến từng nhóm động viên, sửa sai thao tác kỹ thuật và gợi mở cho trẻ sáng tạo.`);
          step.childrenActivity.push(`- Trẻ tích cực thực hành, phối hợp nhịp nhàng, kiên trì hoàn thành sản phẩm/nhiệm vụ.`);
        }
      });
    }
  }

  // 3. Đổi cách vào bài / gây hứng thú
  if (lower.includes('vào bài') || lower.includes('hứng thú') || lower.includes('khởi động') || lower.includes('bước 1')) {
    if (cloned.procedure && cloned.procedure.steps && cloned.procedure.steps[0]) {
      cloned.procedure.steps[0].teacherActivity = [
        `- Cô tạo tình huống bất ngờ với "Hộp quà bí mật" kết hợp âm thanh vui nhộn bám sát chủ đề "${cloned.lessonName}".`,
        `- Cô đọc câu đố vui / bật đoạn nhạc khởi động kích thích trí tò mò của trẻ: "Bạn nào đoán được bên trong hộp quà có điều kỳ diệu gì?".`,
        `- Cô mở quà cùng trẻ và khéo léo dẫn dắt vào bài học "${cloned.lessonName}".`
      ];
      cloned.procedure.steps[0].childrenActivity = [
        `- Trẻ tập trung chú ý, ánh mắt hào hứng đón xem hộp quà bất ngờ của cô.`,
        `- Trẻ sôi nổi phán đoán, hào hứng trả lời câu đố và nhún nhảy theo giai điệu bài học.`,
        `- Trẻ vui vẻ, sẵn sàng bước vào hoạt động khám phá cùng cô và các bạn.`
      ];
    }
  }

  // 4. Thay đổi hình thức dạy (nhóm / trải nghiệm / học qua chơi)
  if (lower.includes('hình thức') || lower.includes('nhóm') || lower.includes('trải nghiệm') || lower.includes('trạm')) {
    if (cloned.procedure && cloned.procedure.steps && cloned.procedure.steps[1]) {
      cloned.procedure.steps[1].teacherActivity.push(`- Cô chia lớp thành các nhóm nhỏ (3-4 trẻ/nhóm), giao đồ dùng trực quan để trẻ cùng thảo luận, chia sẻ và trải nghiệm.`);
      cloned.procedure.steps[1].childrenActivity.push(`- Trẻ về nhóm, phân công nhiệm vụ, hợp tác thao tác và cùng nhau trao đổi ý kiến.`);
    }
    if (cloned.procedure && cloned.procedure.steps && cloned.procedure.steps[2]) {
      cloned.procedure.steps[2].teacherActivity.push(`- Cô tổ chức theo hình thức trạm hoạt động trải nghiệm thực hành luân phiên giữa các nhóm.`);
      cloned.procedure.steps[2].childrenActivity.push(`- Trẻ hào hứng luân chuyển giữa các góc trải nghiệm, chủ động thử nghiệm và tương tác.`);
    }
  }

  if (lower.includes('mục tiêu') || lower.includes('mục đích') || lower.includes('kiến thức') || lower.includes('kỹ năng')) {
    if (!cloned.objectives.knowledge) cloned.objectives.knowledge = [];
    if (!cloned.objectives.skills) cloned.objectives.skills = [];
    if (lower.includes('kiến thức')) {
      cloned.objectives.knowledge.push(`- (Đã cập nhật kiến thức: ${instruction})`);
    } else if (lower.includes('kỹ năng')) {
      cloned.objectives.skills.push(`- (Đã cập nhật kỹ năng: ${instruction})`);
    } else {
      cloned.objectives.knowledge.push(`- (Đã cập nhật mục tiêu: ${instruction})`);
    }
  } else if (lower.includes('chuẩn bị') || lower.includes('học liệu')) {
    cloned.preparation.teacherItems.push(`- Bổ sung theo yêu cầu: ${instruction}`);
  } else if (lower.includes('bước 1') || lower.includes('khởi động')) {
    cloned.procedure.steps[0].teacherActivity.push(`- Điều chỉnh khởi động: ${instruction}`);
  } else if (lower.includes('bước 2') || lower.includes('khám phá')) {
    cloned.procedure.steps[1].teacherActivity.push(`- Đổi mới khám phá: ${instruction}`);
  } else if (lower.includes('bước 3') || lower.includes('thực hành') || lower.includes('trò chơi')) {
    cloned.procedure.steps[2].teacherActivity.push(`- Cải tiến thực hành/trò chơi: ${instruction}`);
  } else if (lower.includes('bước 4') || lower.includes('vận dụng')) {
    cloned.procedure.steps[3].teacherActivity.push(`- Mở rộng vận dụng thực tế: ${instruction}`);
  } else if (lower.includes('bước 5') || lower.includes('đánh giá')) {
    cloned.procedure.steps[4].teacherActivity.push(`- Điều chỉnh chia sẻ đánh giá: ${instruction}`);
  } else if (!lower.includes('đơn giản') && !lower.includes('chi tiết') && !lower.includes('vào bài') && !lower.includes('hình thức')) {
    cloned.procedure.steps[2].teacherActivity.push(`- Cập nhật theo yêu cầu cô giáo: ${instruction}`);
    cloned.procedure.steps[2].childrenActivity.push(`- Trẻ tích cực phản hồi và thực hiện theo nội dung mới của cô.`);
  }

  cloned.updatedAt = new Date().toISOString();
  return sanitizeLessonPlanProcedure(cloned);
};

export const convertTraditionalLessonPlanAI = async (params: {
  rawContent: string;
  ageGroup?: AgeGroup;
  ageGroupLabel?: string;
  activityType?: ActivityType;
  activityTypeLabel?: string;
  lessonName?: string;
  mainTheme?: string;
  subTheme?: string;
  teacherName?: string;
  schoolName?: string;
  locationName?: string;
  teachingDate?: string;
  openingStyle?: string;
}): Promise<LessonPlan> => {
  try {
    const url = typeof window !== 'undefined' ? '/api/convert-traditional-lesson' : 'http://localhost:3000/api/convert-traditional-lesson';
    const userApiKey = getUserApiKey();
    const response = await fetch(url, {
      method: 'POST',
      headers: getApiHeaders(),
      body: JSON.stringify({ ...params, userApiKey }),
    });
    if (response.ok) {
      const resData = await response.json();
      if (resData.success && resData.data) {
        return sanitizeLessonPlanProcedure({
          ...resData.data,
          schoolName: params.schoolName || resData.data.schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN',
          locationName: params.locationName || resData.data.locationName || 'XÃ DÀO SAN',
          teacherName: params.teacherName || resData.data.teacherName || 'Giáo viên mầm non',
          teachingDate: params.teachingDate || resData.data.teachingDate || 'Tháng 10/2026',
        });
      }
    }
  } catch (e) {
    console.warn('Backend API not reachable for traditional conversion, using expert offline synthesizer', e);
  }

  // Fallback: Comprehensive offline converter
  return synthesize388FromTraditional(params.rawContent, params);
};

export const generate5DomainGoalsAI = async (ageGroup: AgeGroup, ageGroupLabel: string, level: string, themeName: string): Promise<EducationGoal5Domains> => {
  try {
    const userApiKey = getUserApiKey();
    const response = await fetch('/api/generate-goals', {
      method: 'POST',
      headers: getApiHeaders(),
      body: JSON.stringify({ ageGroup, ageGroupLabel, level, themeName, userApiKey }),
    });
    if (response.ok) {
      const resData = await response.json();
      if (resData.success && resData.data) {
        return {
          ageGroup,
          ageGroupLabel,
          level: level as any,
          themeName,
          physicalHealthGoals: resData.data.physicalHealthGoals,
          socialEmotionalGoals: resData.data.socialEmotionalGoals,
          languageGoals: resData.data.languageGoals,
          cognitiveGoals: resData.data.cognitiveGoals,
          artisticGoals: resData.data.artisticGoals,
        };
      }
    }
  } catch (e) {
    console.warn('API error, falling back to official goals synthesizer', e);
  }

  // Fallback: Sử dụng 100% dữ liệu gốc từ 2 tệp đính kèm theo đúng quy tắc
  const goals = filterGoalsForMonthOrWeek(ageGroup, level as any, themeName);

  return {
    ageGroup,
    ageGroupLabel,
    level: level as any,
    themeName,
    physicalHealthGoals: goals.physicalHealthGoals,
    socialEmotionalGoals: goals.socialEmotionalGoals,
    languageGoals: goals.languageGoals,
    cognitiveGoals: goals.cognitiveGoals,
    artisticGoals: goals.artisticGoals,
  };
};

function createPhysicalEducationLessonPlan(formData: any): LessonPlan {
  return sanitizeLessonPlanProcedure(synthesizeTheChatLessonPlan(formData));
}

function createExpertLessonPlan(formData: any): LessonPlan {
  if (formData.ageGroup === 'lop-ghep') {
    return filterLopGhepPlanByAges(sanitizeLessonPlanProcedure(synthesizeUniversalLessonPlan(formData)), formData.ghepType);
  }
  if (isPilot2026Eligible(formData)) {
    return synthesizePilot2026LessonPlan(formData);
  }
  const domain = detectActivityDomain(formData);
  if (domain === "physical-edu") {
    return createPhysicalEducationLessonPlan(formData);
  }
  return sanitizeLessonPlanProcedure(synthesizeUniversalLessonPlan(formData, createPhysicalEducationLessonPlan));
}

export const generateYearlyPlanAI = async (params: {
  ageGroup: AgeGroup;
  ageGroupLabel: string;
  schoolYear: string;
  schoolName?: string;
  locationName?: string;
  teacherNotes?: string;
}): Promise<YearlyPlan> => {
  try {
    const userApiKey = getUserApiKey();
    const response = await fetch('/api/generate-yearly-plan', {
      method: 'POST',
      headers: getApiHeaders(),
      body: JSON.stringify({ ...params, userApiKey }),
    });
    if (response.ok) {
      const resData = await response.json();
      if (resData.success && resData.data) {
        return {
          id: resData.data.id || 'yearly-' + Date.now(),
          schoolYear: params.schoolYear || resData.data.schoolYear || '2026 – 2027',
          schoolName: params.schoolName || resData.data.schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN',
          locationName: params.locationName || resData.data.locationName || 'XÃ DÀO SAN',
          ageGroup: params.ageGroup,
          ageGroupLabel: params.ageGroupLabel,
          className: resData.data.className,
          classSize: resData.data.classSize,
          legalBases: resData.data.legalBases || [],
          currentSituation: resData.data.currentSituation || {
            childCharacteristics: [],
            teachingStaff: [],
            facilities: [],
            advantages: [],
            difficulties: []
          },
          domainGoals: resData.data.domainGoals || [],
          educationalContents: resData.data.educationalContents || [],
          monthlyDistribution: resData.data.monthlyDistribution || [],
          yearlyTopics: resData.data.yearlyTopics || [],
          implementation: resData.data.implementation,
          evaluation: resData.data.evaluation,
          pedagogyNotes: resData.data.pedagogyNotes || [],
          teacherName: resData.data.teacherName || 'Giáo viên phụ trách lớp',
          principalName: resData.data.principalName || 'Ban Giám Hiệu'
        };
      }
    }
  } catch (e) {
    console.warn('Backend API /api/generate-yearly-plan failed, using official synthesizer', e);
  }

  return createFallbackYearlyPlan(params);
};

export const createFallbackYearlyPlan = (params: {
  ageGroup: AgeGroup;
  ageGroupLabel: string;
  schoolYear: string;
  schoolName?: string;
  locationName?: string;
  teacherNotes?: string;
}): YearlyPlan => {
  const official = getOfficialYearlyPlanForAge(params.ageGroup);
  return convertOfficialDataToYearlyPlan(official, params);
};

export const generateWeeklyPlanAI = async (params: {
  ageGroup: AgeGroup;
  ageGroupLabel: string;
  ghepType?: string;
  mainTheme: string;
  subTheme: string;
  weekName: string;
  dateRange: string;
  monthlyGoals?: string;
  teacherNotes?: string;
  schoolName?: string;
  locationName?: string;
}): Promise<WeeklyPlan> => {
  try {
    const userApiKey = getUserApiKey();
    const response = await fetch('/api/generate-weekly-plan', {
      method: 'POST',
      headers: getApiHeaders(),
      body: JSON.stringify({ ...params, userApiKey }),
    });

    if (response.ok) {
      const resData = await response.json();
      if (resData.success && resData.data) {
        const d = resData.data;
        return {
          id: 'week-' + Date.now(),
          weekName: d.weekName || params.weekName,
          subTheme: d.subTheme || params.subTheme,
          mainTheme: d.mainTheme || params.mainTheme,
          ageGroup: params.ageGroup,
          ageGroupLabel: params.ageGroupLabel,
          dateRange: d.dateRange || params.dateRange,
          focusContent: d.focusContent,
          goals: d.goals,
          morningGreeting: d.morningGreeting,
          morningExercise: d.morningExercise,
          academicActivities: d.academicActivities,
          outdoorActivities: d.outdoorActivities,
          cornerActivities: d.cornerActivities,
          eatingSleepingHygiene: d.eatingSleepingHygiene,
          afternoonActivities: d.afternoonActivities,
          departureActivities: d.departureActivities,
          dailyObservations: d.dailyObservations,
          evaluationAndAdjustments: d.evaluationAndAdjustments,
          materialsNeeded: d.materialsNeeded,
        };
      }
    }
  } catch (e) {
    console.warn('API error in generateWeeklyPlanAI, using built-in synthesizer', e);
  }

  // Fallback dynamic generator grounded strictly in subTheme
  const isNhaTre = isNhaTreAgeGroup(params.ageGroup);
  const isMG56 = params.ageGroup === '5-6-tuoi';
  const isMG45 = params.ageGroup === '4-5-tuoi';
  const isMG34 = params.ageGroup === '3-4-tuoi';
  const theme = (params.subTheme || 'Chủ đề tuần').trim();

  const customLessons = parseTeacherNotesForLessons(params.teacherNotes || '', theme);
  let monLesson = customLessons?.mon || '';
  let tueLesson = customLessons?.tue || '';
  let wedLesson = customLessons?.wed || '';
  let thuLesson = customLessons?.thu || '';
  let friLesson = customLessons?.fri || '';

  let morningEx = '';
  let rolePlayCorner = '';
  let constructCorner = '';
  let artCorner = '';
  let booksScienceCorner = '';

  let hash = 0;
  for (let i = 0; i < theme.length; i++) {
    hash = (hash + theme.charCodeAt(i) * (i + 1)) % 1000;
  }

  if (!customLessons) {
    if (isNhaTre) {
    const mathBank = [
      `Nhận biết tập nói: Nhận biết và gọi tên các đồ dùng, đồ chơi quen thuộc`,
      `Nhận biết tập nói: Phân biệt to - nhỏ qua các đối tượng trực quan`,
      `Nhận biết tập nói: Nhận biết màu sắc cơ bản (đỏ, vàng, xanh)`,
      `Nhận biết tập nói: Gọi tên các bộ phận cơ thể bé`
    ];
    const physicalBank = [
      `Vận động: Đi theo đường thẳng giữ thăng bằng (cự ly 2.5m)`,
      `Vận động: Bò chui qua cổng thể dục an toàn`,
      `Vận động: Lăn bóng và bắt bóng cùng cô (cự ly 1.5m)`,
      `Vận động: Nhảy nhún hai chân tại chỗ theo nhịp phách`
    ];
    const litBank = [
      `Thơ: "Bắp cải xanh" (Làm điệu bộ ngắt lá bắp cải)`,
      `Truyện ngắn: "Đôi bạn nhỏ" (Xem rối ngón tay minh họa)`,
      `Thơ: "Đàn gà con" (Bắt chước tiếng kêu và dáng đi)`,
      `Truyện ngắn: "Thỏ con ngoan" (Đàm thoại và trả lời câu hỏi ngắn)`
    ];
    const artBank = [
      `Tạo hình: Chấm màu nước ngón tay in tranh chùm quả`,
      `Tạo hình: Vò giấy màu làm viên kẹo ngọt dán vào giỏ`,
      `Tạo hình: Tô màu sáp tự do bức tranh sinh hoạt`,
      `Tạo hình: Dán các hình học cơ bản trang trí góc lớp`
    ];
    const musicBank = [
      `Âm nhạc: Dạy hát "Rửa mặt như mèo" - Nghe hát "Búp bê bằng bông"`,
      `Âm nhạc: Dạy hát "Đàn gà trong sân" - VĐTN: Vỗ tay theo nhịp`,
      `Âm nhạc: Dạy hát "Trường mẫu giáo" - Nghe hát "Cả nhà thương nhau"`,
      `Âm nhạc: Dạy hát "Màu hoa" - Trò chơi âm nhạc: Ai đoán đúng tên bài hát`
    ];
    monLesson = mathBank[hash % mathBank.length];
    tueLesson = physicalBank[(hash + 1) % physicalBank.length];
    wedLesson = litBank[(hash + 2) % litBank.length];
    thuLesson = artBank[(hash + 3) % artBank.length];
    friLesson = musicBank[(hash + 4) % musicBank.length];

    morningEx = `Tập bài phát triển chung (BTPTC): Hô hấp (Hít thở sâu, thổi nơ); Tay/vai (Đưa tay lên cao, hạ xuống); Lưng/bụng (Cúi người, đứng thẳng); Chân/bật (Nhún nhảy tại chỗ).`;
    rolePlayCorner = `Góc thao tác vai: Chăm sóc búp bê và thực hành các kỹ năng sinh hoạt gắn liền với chủ đề.`;
    constructCorner = `Góc xếp hình: Xếp chồng khối gỗ nhựa xây dựng mô hình các công trình quen thuộc.`;
    artCorner = `Góc nghệ thuật: Tô màu, chấm màu nước trang trí tranh chủ đề sinh động.`;
    booksScienceCorner = `Góc sách & giác quan: Xem sách tranh khổ lớn, sờ nắn các đồ vật thực tế.`;
  } else if (isMG34) {
    const mathBank = [
      `Toán: Nhận biết 1 và nhiều, so sánh số lượng giữa 2 nhóm đối tượng`,
      `Toán: Phân biệt to hơn - nhỏ hơn, dài hơn - ngắn hơn`,
      `Toán: Nhận biết và gọi tên hình tròn, hình vuông`,
      `Toán: Phân loại các đối tượng theo 1-2 dấu hiệu kích thước hoặc màu sắc`
    ];
    const discBank = [
      `Khám phá: Quan sát thực tế đặc điểm và ích lợi của các đồ vật xung quanh`,
      `Khám phá: Tìm hiểu rau củ quả quen thuộc qua trải nghiệm sờ, ngửi, nếm`,
      `Khám phá: Trò chuyện về các góc chơi và quy tắc giữ gìn lớp học sạch đẹp`,
      `Khám phá: Tìm hiểu thời tiết trong ngày và trang phục phù hợp của bé`
    ];
    const litBank = [
      `Văn học: Thơ "Cô giáo của con" - Rèn phát âm diễn cảm`,
      `Văn học: Kể chuyện theo tranh minh họa "Củ cải trắng"`,
      `Văn học: Thơ "Đèn tín hiệu giao thông" - Đàm thoại nội dung`,
      `Văn học: Truyện "Chú vịt xám" - Dạy trẻ nhớ các tình tiết chính`
    ];
    const artBank = [
      `Tạo hình: Tô màu bức tranh phong cảnh thiên nhiên rực rỡ`,
      `Tạo hình: Nặn củ cà rốt và quả cam tròn nhiều màu sắc`,
      `Tạo hình: Xé dán dải hoa trang trí đường viền bức tranh`,
      `Tạo hình: Cắt dán các hình học tạo thành ngôi nhà của bé`
    ];
    const musicPhysicalBank = [
      `Âm nhạc & Thể chất: Dạy hát "Màu hoa" - VĐCB: Bật qua vạch kẻ 20-25cm`,
      `Âm nhạc & Thể chất: Dạy hát "Trường chúng cháu là trường mầm non" - VĐCB: Đi trong đường hẹp`,
      `Âm nhạc & Thể chất: Dạy hát "Em tập lái ô tô" - VĐCB: Ném xa bằng 1 tay`,
      `Âm nhạc & Thể chất: Dạy hát "Cả nhà thương nhau" - VĐCB: Bò chui qua cổng`
    ];
    monLesson = mathBank[hash % mathBank.length];
    tueLesson = discBank[(hash + 1) % discBank.length];
    wedLesson = litBank[(hash + 2) % litBank.length];
    thuLesson = artBank[(hash + 3) % artBank.length];
    friLesson = musicPhysicalBank[(hash + 4) % musicPhysicalBank.length];

    morningEx = `BTPTC: Hô hấp (Thổi nơ bay); Tay/vai (Đưa sang ngang, gập trước ngực); Lưng/bụng (Nghiêng người sang 2 bên); Chân (Ngồi xổm, đứng lên); Bật (Bật tách khép chân tại chỗ).`;
    rolePlayCorner = `Góc phân vai: Cửa hàng mua sắm, Bác sĩ, Gia đình thực hành.`;
    constructCorner = `Góc xây dựng: Lắp ghép, xây dựng mô hình không gian.`;
    artCorner = `Góc nghệ thuật: Vẽ nét, nặn viên tròn, hát múa các bài ca thiếu nhi.`;
    booksScienceCorner = `Góc sách & khám phá: Xem tranh truyện, phân loại hột hạt.`;
  } else if (isMG45) {
    const mathBank = [
      `Toán: Đếm đến 5, nhận biết số lượng và chữ số trong phạm vi 5`,
      `Toán: So sánh chiều cao giữa 3 đối tượng (thấp nhất - cao hơn - cao nhất)`,
      `Toán: Nhận biết phân biệt hình tam giác và hình chữ nhật`,
      `Toán: Xác định vị trí không gian phía trên - phía dưới, phía trước - phía sau so với bản thân`
    ];
    const discBank = [
      `Khám phá: Thí nghiệm khoa học "Vật chìm - vật nổi" trong nước`,
      `Khám phá: Tìm hiểu quá trình nảy mầm và phát triển của hạt cây xanh`,
      `Khám phá: Khám phá các bộ phận cơ thể và cách giữ gìn vệ sinh cá nhân`,
      `Khám phá: Tìm hiểu công cụ, dụng cụ làm việc của các cô chú công nhân`
    ];
    const litBank = [
      `Văn học: Thơ "Bàn tay cô giáo" - Đọc diễn cảm và trích dẫn nội dung`,
      `Văn học: Truyện "Món quà của cô giáo" - Đàm thoại và đóng vai nhân vật`,
      `Văn học: Thơ "Gió" - Cảm nhận nhịp điệu và luyện phát âm`,
      `Văn học: Truyện "Cáo, Thỏ và Gà trống" - Kể chuyện sáng tạo theo tranh`
    ];
    const artBank = [
      `Tạo hình: Vẽ chân dung cô giáo và những người bạn thân yêu`,
      `Tạo hình: Nặn các con vật nuôi trong gia đình bé yêu thích`,
      `Tạo hình: Xé dán bức tranh cảnh đẹp thiên nhiên bốn mùa`,
      `Tạo hình: In tranh hoa lá tự nhiên bằng màu nước sáng tạo`
    ];
    const musicPhysicalBank = [
      `Âm nhạc & Thể chất: Dạy hát "Chú voi con ở Bản Đôn" - VĐCB: Đi thăng bằng trên ghế thể dục`,
      `Âm nhạc & Thể chất: Dạy hát "Em đi qua ngã tư đường phố" - VĐCB: Bật xa 35cm`,
      `Âm nhạc & Thể chất: Dạy hát "Cho tôi đi làm mưa với" - VĐCB: Ném trúng đích ngang`,
      `Âm nhạc & Thể chất: Dạy hát "Lý cây xanh" - VĐCB: Bò dích dắc qua 5 điểm chuẩn`
    ];
    monLesson = mathBank[hash % mathBank.length];
    tueLesson = discBank[(hash + 1) % discBank.length];
    wedLesson = litBank[(hash + 2) % litBank.length];
    thuLesson = artBank[(hash + 3) % artBank.length];
    friLesson = musicPhysicalBank[(hash + 4) % musicPhysicalBank.length];

    morningEx = `BTPTC kết hợp dụng cụ: Hô hấp (Vươn vai); Tay/vai (Đưa lên cao, dang ngang); Lưng/bụng (Cúi gập người); Chân (Bước khuỵu gối); Bật (Bật tiến về phía trước).`;
    rolePlayCorner = `Góc phân vai: Siêu thị mini, Bác sĩ đa khoa, Đầu bếp nhí.`;
    constructCorner = `Góc xây dựng: Xây dựng khu vườn, công trình mô hình liên hoàn.`;
    artCorner = `Góc nghệ thuật: In tranh, cắt dán trang phục, gõ đệm phách tre.`;
    booksScienceCorner = `Góc khám phá & sách: Kể chuyện theo tranh liên hoàn, thí nghiệm khoa học đơn giản.`;
  } else if (isMG56) {
    const mathBank = [
      `Toán: Tách gộp 7-8 đối tượng thành 2 phần bằng các cách khác nhau và so sánh kết quả`,
      `Toán: Đo dung tích / chiều dài các vật bằng một đơn vị đo xác định`,
      `Toán: Xác định phía phải, phía trái của bản thân và định hướng trong không gian`,
      `Toán: Sắp xếp các đối tượng theo quy luật chu kỳ 3 bước (1-2-3)`
    ];
    const discBank = [
      `Khám phá (STEAM): Dự án thí nghiệm lọc nước sạch tự chế từ vật liệu mở`,
      `Khám phá (STEAM): Tìm hiểu chu kỳ tuần hoàn của nước trong tự nhiên`,
      `Khám phá: Khám phá hệ sinh thái và môi trường sống của các loài động vật hoang dã`,
      `Khám phá: Tìm hiểu về các danh lam thắng cảnh và bản làng quê hương Việt Nam`
    ];
    const litBank = [
      `Làm quen chữ cái: Làm quen, phát âm chuẩn và tập tô nhóm chữ cái o, ô, ơ`,
      `Làm quen chữ cái: Phân biệt và tô luyện nhóm chữ cái a, ă, â qua các từ trọn vẹn`,
      `Làm quen chữ cái: Nhận biết, tìm kiếm và tập tô nhóm chữ cái b, d, đ`,
      `Làm quen chữ cái: Phát âm và luyện nét tô nhóm chữ cái i, t, c trong từ ghép`
    ];
    const artBank = [
      `Tạo hình: Thiết kế trang phục thời trang từ nguyên vật liệu tái chế và lá cây`,
      `Tạo hình: Làm mô hình 3D bản làng / trường học từ hộp giấy và que tính`,
      `Tạo hình: Nặn tạo hình các nhân vật cổ tích yêu thích có chi tiết tỉ mỉ`,
      `Tạo hình: Vẽ tranh đề tài bảo vệ môi trường và hành tinh xanh của bé`
    ];
    const musicPhysicalBank = [
      `Âm nhạc & Thể chất: Dạy hát "Hà Nội - Điện Biên" - VĐCB: Ném trúng đích thẳng đứng xa 2m`,
      `Âm nhạc & Thể chất: Dạy hát "Quê hương tươi đẹp" - VĐCB: Bật chụm tách chân qua 6 ô vòng`,
      `Âm nhạc & Thể chất: Dạy hát "Nhớ ơn Bác" - VĐCB: Chạy nhanh 18m trong 5-6 giây`,
      `Âm nhạc & Thể chất: Dạy hát "Tôm cá cua thi tài" - VĐCB: Trèo lên xuống thang thể dục an toàn`
    ];
    monLesson = mathBank[hash % mathBank.length];
    tueLesson = discBank[(hash + 1) % discBank.length];
    wedLesson = litBank[(hash + 2) % litBank.length];
    thuLesson = artBank[(hash + 3) % artBank.length];
    friLesson = musicPhysicalBank[(hash + 4) % musicPhysicalBank.length];

    morningEx = `BTPTC nhịp điệu sôi động: Hô hấp (Hít thở sâu); Tay/vai (Đưa ra trước, lên cao, xoay khớp vai); Lưng/bụng (Quay người sang trái/phải); Chân (Giữ thăng bằng 5 giây); Bật (Bật đổi hướng theo hiệu lệnh).`;
    rolePlayCorner = `Góc phân vai: Phòng khám dinh dưỡng, Công ty dịch vụ, Nhà hàng ẩm thực.`;
    constructCorner = `Góc xây dựng: Quy hoạch mô hình kiến trúc thông minh, lắp ráp công trình phức hợp.`;
    artCorner = `Góc nghệ thuật: Thiết kế sản phẩm sáng tạo từ nguyên vật liệu mở.`;
    booksScienceCorner = `Góc sách & khoa học: Đọc sách tranh, tập chép chữ cái và thí nghiệm khoa học.`;
  } else {
    // Lớp ghép
    const mathBank = [
      `Toán (Phân hóa 3-4-5T): Đếm số lượng, so sánh kích thước và nhận biết chữ số`,
      `Toán (Phân hóa 3-4-5T): Tách gộp nhóm đối tượng và phân loại theo tiêu chí`,
      `Toán (Phân hóa 3-4-5T): Nhận biết hình phẳng, khối không gian và định hướng`,
      `Toán (Phân hóa 3-4-5T): So sánh chiều dài, dung tích và sắp xếp theo quy luật`
    ];
    const discBank = [
      `Khám phá: Khám phá vật thật, trải nghiệm đa giác quan về các sự vật quen thuộc`,
      `Khám phá: Tìm hiểu thiên nhiên bản làng, cây cối và thời tiết vùng cao`,
      `Khám phá: Thí nghiệm khoa học vui: Vật chìm nổi, tan và không tan trong nước`,
      `Khám phá: Tìm hiểu văn hóa truyền thống và trang phục các dân tộc địa phương`
    ];
    const litBank = [
      `Văn học / Chữ cái: Đọc thơ diễn cảm và làm quen chữ cái theo chương trình`,
      `Văn học / Chữ cái: Kể chuyện sáng tạo theo tranh và luyện phát âm chuẩn tiếng Việt`,
      `Văn học / Chữ cái: Đọc ca dao, đồng dao và trò chơi ngôn ngữ tăng cường tiếng Việt`,
      `Văn học / Chữ cái: Đàm thoại nội dung truyện cổ tích và nhận biết chữ cái`
    ];
    const artBank = [
      `Tạo hình: Vẽ tranh phong cảnh bản làng và thiên nhiên núi rừng`,
      `Tạo hình: Nặn các con vật nuôi, củ quả và hoa văn thổ cẩm truyền thống`,
      `Tạo hình: Xé dán cờ Tổ quốc, nhà sàn và cảnh đẹp quê hương`,
      `Tạo hình: Làm đồ chơi thủ công từ nguyên vật liệu tự nhiên (lá cây, que tre)`
    ];
    const musicPhysicalBank = [
      `Âm nhạc & Thể chất: Hát múa dân vũ - VĐCB: Bật xa 30cm / Bò chui qua cổng`,
      `Âm nhạc & Thể chất: Hát dân ca vùng cao - VĐCB: Đi thăng bằng trên ghế thể dục`,
      `Âm nhạc & Thể chất: Biểu diễn văn nghệ - VĐCB: Ném trúng đích ngang`,
      `Âm nhạc & Thể chất: Trò chơi âm nhạc - VĐCB: Chạy đổi hướng theo vật chuẩn`
    ];
    monLesson = mathBank[hash % mathBank.length];
    tueLesson = discBank[(hash + 1) % discBank.length];
    wedLesson = litBank[(hash + 2) % litBank.length];
    thuLesson = artBank[(hash + 3) % artBank.length];
    friLesson = musicPhysicalBank[(hash + 4) % musicPhysicalBank.length];

    morningEx = `BTPTC phân tầng nhịp điệu: Hô hấp (Thổi nơ); Tay vai (Đưa tay lên cao); Lưng bụng (Nghiêng lườn); Chân (Nhún bật nhẹ nhàng).`;
    rolePlayCorner = `Góc phân vai: Gia đình nhiều thế hệ, Cửa hàng bách hóa tổng hợp.`;
    constructCorner = `Góc xây dựng: Lắp ghép mô hình không gian, bản làng.`;
    artCorner = `Góc nghệ thuật: Nặn tượng, vẽ hoa văn trang trí sản phẩm thủ công.`;
    booksScienceCorner = `Góc sách & thiên nhiên: Xem tranh truyện và khám phá vật mẫu thiên nhiên.`;
  }
  }

  return {
    id: 'week-' + Date.now(),
    weekName: params.weekName || 'Tuần 1',
    subTheme: theme,
    mainTheme: params.mainTheme || 'Trường Mầm Non của bé',
    ageGroup: params.ageGroup,
    ageGroupLabel: params.ageGroupLabel,
    dateRange: params.dateRange || 'Từ Thứ 2 đến Thứ 6',
    focusContent: `Trẻ được trải nghiệm, tìm hiểu các kiến thức và kỹ năng thực tế gắn liền với chủ đề nhánh "${theme}", bồi dưỡng phẩm chất yêu thương, trách nhiệm, hình thành 5 năng lực nền tảng theo đúng định hướng QĐ 388/QĐ-BGDĐT.`,
    goals: {
      physical: [
        `- [TC1.1] Trẻ duy trì thói quen rửa tay bằng xà phòng theo quy trình 6 bước, tự giác xúc cơm ăn gọn gàng và giữ ấm cơ thể.`,
        `- [TC3.1] Trẻ thực hiện tự tin, đúng kỹ thuật vận động cơ bản trong giờ học thể chất và vận động ngoài trời.`
      ],
      socialEmotional: [
        `- [TX1.2] Trẻ biết bày tỏ cảm xúc vui vẻ, tự tin khi trò chuyện cùng cô và các bạn về chủ đề "${theme}".`,
        `- [TX4.2] Trẻ biết nhường nhịn, chờ đến lượt, chia sẻ đồ dùng đồ chơi và phối hợp hoàn thành nhiệm vụ nhóm.`
      ],
      language: [
        `- [NN1.2] Trẻ lắng nghe, hiểu và thực hiện nhanh nhẹn chuỗi chỉ dẫn của cô trong các hoạt động học và sinh hoạt.`,
        `- [NN2.2] Trẻ phát âm rõ ràng, nói đủ câu trọn vẹn, tự tin sử dụng vốn từ ngữ diễn đạt hiểu biết về "${theme}".`
      ],
      cognitive: [
        `- [NT1.1] Trẻ tò mò, hào hứng quan sát, đặt câu hỏi khám phá và phát hiện những điều mới mẻ về "${theme}".`,
        `- [NT4.1] Trẻ vận dụng kỹ năng đếm, so sánh, phân loại và nhận biết quy tắc qua các hoạt động trải nghiệm thực tế.`
      ],
      artistic: [
        `- [NgT2.1] Trẻ hát thuộc lời, đúng giai điệu và tự tin thể hiện cảm xúc nhịp nhàng theo bài hát trong chủ đề.`,
        `- [NgT3.2] Trẻ phối hợp sáng tạo các nguyên vật liệu mở để tạo ra sản phẩm tạo hình mang dấu ấn riêng về "${theme}".`
      ]
    },
    morningGreeting: {
      mon: `Đón trẻ niềm nở, nhắc trẻ khoanh tay chào cô, chào bố mẹ; trò chuyện về những trải nghiệm vui vẻ của bé trong 2 ngày nghỉ cuối tuần.`,
      tue: `Trò chuyện cụ thể về những đồ dùng, đồ chơi và sự vật thân thuộc bé quan sát được gắn với chủ đề nhánh "${theme}".`,
      wed: `Trò chuyện về nếp giữ gìn vệ sinh cá nhân, trang phục gọn gàng phù hợp với sự thay đổi của thời tiết trong ngày.`,
      thu: `Trò chuyện gợi mở về các bạn thân trong lớp, cách giúp đỡ và chia sẻ đồ chơi khi cùng tham gia hoạt động góc.`,
      fri: `Trò chuyện tổng kết tuần, khuyến khích trẻ chia sẻ về hoạt động bé yêu thích nhất và những việc tốt đã làm được.`
    },
    morningExercise: morningEx,
    academicActivities: {
      mon: monLesson,
      tue: tueLesson,
      wed: wedLesson,
      thu: thuLesson,
      fri: friLesson
    },
    outdoorActivities: {
      mon: `HĐCCĐ: Quan sát thực tế cây xanh / đồ dùng trực quan về "${theme}". TCVN: Mèo đuổi chuột. Chơi tự do với đồ chơi sân trường.`,
      tue: `HĐCCĐ: Khám phá cảnh quan thiên nhiên sân trường và thời tiết. TCVN: Cáo và thỏ. Chơi tự do với bóng và vòng thể dục.`,
      wed: `HĐCCĐ: Trải nghiệm nhặt lá cây, sỏi cuội xếp hình sáng tạo về "${theme}". TCDG: Rồng rắn lên mây. Chơi tự do.`,
      thu: `HĐCCĐ: Dạo chơi quanh sân, thử nghiệm tính chất vật liệu tự nhiên. TCVN: Trời nắng trời mưa. Chơi tự do khu vận động.`,
      fri: `HĐCCĐ: Chăm sóc bồn hoa cây cảnh, dọn dẹp vệ sinh sân chơi. TCDG: Kéo co / Chi chi chành chành. Chơi tự do theo ý thích.`
    },
    cornerActivities: {
      rolePlay: rolePlayCorner,
      construction: constructCorner,
      art: artCorner,
      booksAndScience: booksScienceCorner
    },
    eatingSleepingHygiene: `Tổ chức trẻ rửa tay bằng xà phòng theo quy trình 6 bước trước khi ăn; tự xúc cơm gọn gàng, không làm rơi vãi; giáo dục ăn đa dạng các nhóm chất dinh dưỡng; ngủ đúng giờ, ngủ sâu giấc và giữ yên lặng trong phòng ngủ.`,
    afternoonActivities: {
      mon: `Vận động nhẹ sau ngủ dậy; Ôn luyện củng cố bài thơ / bài hát buổi sáng; Chơi trò chơi dân gian rèn luyện phản xạ.`,
      tue: `Chơi trò chơi học tập trên bảng từ về "${theme}"; Hướng dẫn trẻ thực hành kỹ năng tự phục vụ (gấp áo, cài cúc, cất dép).`,
      wed: `Làm quen kiến thức / tác phẩm truyện mới; Hướng dẫn quy tắc an toàn trong lớp học và phòng tránh tai nạn thương tích.`,
      thu: `Hoạt động lao động tự phục vụ: Trẻ cùng cô lau chùi, sắp xếp đồ dùng đồ chơi tại các góc ngăn nắp, sạch sẽ.`,
      fri: `Biểu diễn văn nghệ cuối tuần chào mừng chủ đề "${theme}"; Nhận xét nêu gương, phát phiếu bé ngoan tuần.`
    },
    departureActivities: {
      mon: `Nhắc trẻ tự lấy ba lô, giày dép cá nhân; Chào cô và chào bố mẹ; Trao đổi nhanh với phụ huynh về tình hình thích nghi đầu tuần.`,
      tue: `Trẻ tự kiểm tra đồ dùng cá nhân trước khi ra về; Gợi ý trẻ kể cho bố mẹ nghe về 1 điều thú vị bé khám phá được hôm nay.`,
      wed: `Nhắc nhở trẻ kỹ năng an toàn khi đi trên đường và khi ở nhà; Trao đổi với phụ huynh về nếp ăn ngủ của trẻ.`,
      thu: `Khuyến khích trẻ chia sẻ cảm xúc với bạn trước khi về; Dặn dò trẻ trang phục phù hợp với thời tiết ngày mai.`,
      fri: `Trẻ tự hào mang phiếu bé ngoan và sản phẩm tạo hình về khoe bố mẹ; Chúc trẻ và gia đình có kỳ nghỉ cuối tuần vui vẻ, an toàn.`
    },
    dailyObservations: {
      health: `Theo dõi thân nhiệt đầu giờ, trạng thái thể lực, mức độ ăn hết suất của trẻ trong bữa chính/phụ và chất lượng giấc ngủ trưa.`,
      emotionsAndBehaviors: `Theo dõi tâm trạng của trẻ khi đến lớp, sự vui vẻ, tính tích cực hợp tác, tinh thần chia sẻ đồ chơi và giải quyết mâu thuẫn cùng bạn.`,
      skillsAndKnowledge: `Theo dõi mức độ hoàn thành nhiệm vụ hoạt động học có chủ đích, kỹ năng vận động, phát âm tiếng Việt và khả năng tự phục vụ.`,
      teacherNotesPlaceholder: `Ghi nhận những biểu hiện tiến bộ nổi bật hoặc các trường hợp trẻ cần tăng cường hỗ trợ riêng trong ngày...`
    },
    evaluationAndAdjustments: `Kế hoạch được thực hiện đầy đủ, phù hợp với năng lực thực tế của trẻ. Trẻ hứng thú tham gia các hoạt động trải nghiệm về chủ đề "${theme}". Tiếp tục tăng cường củng cố kỹ năng tự phục vụ và phát âm tiếng Việt đối với các trẻ còn nhút nhát vào các buổi sinh hoạt chiều tuần tiếp theo.`,
    materialsNeeded: [
      `- Tranh ảnh, video clip, đồ dùng trực quan và vật thật sinh động bám sát chủ đề "${theme}".`,
      `- Đầy đủ nguyên vật liệu mở cho trẻ thao tác: giấy màu, sáp màu, đất nặn, que tính, khối gỗ xây dựng, hạt nút, vỏ hộp tái chế an toàn.`,
      `- Đồ chơi phong phú được sắp xếp khoa học, an toàn, vừa tầm với tại các góc hoạt động trong lớp.`
    ]
  };
};

export const generateMonthlyPlanAI = async (formData: {
  ageGroup: AgeGroup;
  ageGroupLabel?: string;
  month: string;
  mainTheme: string;
  duration?: string;
  schoolName?: string;
  locationName?: string;
  teacherName?: string;
}): Promise<MonthlyPlan> => {
  try {
    const userApiKey = getUserApiKey();
    const response = await fetch('/api/generate-monthly-plan', {
      method: 'POST',
      headers: getApiHeaders(),
      body: JSON.stringify({ ...formData, userApiKey }),
    });
    if (response.ok) {
      const resData = await response.json();
      if (resData.success && resData.data) {
        return {
          id: resData.data.id || 'month-' + Date.now(),
          month: resData.data.month || formData.month,
          theme: resData.data.theme || formData.mainTheme,
          ageGroup: resData.data.ageGroup || formData.ageGroup,
          ageGroupLabel: resData.data.ageGroupLabel || formData.ageGroupLabel,
          duration: resData.data.duration || formData.duration || '4 tuần',
          schoolName: resData.data.schoolName || formData.schoolName,
          locationName: resData.data.locationName || formData.locationName,
          teacherName: resData.data.teacherName || formData.teacherName,
          goals: resData.data.goals,
          educationalContents: resData.data.educationalContents,
          weeklyThemes: resData.data.weeklyThemes,
          organizationForms: resData.data.organizationForms,
          implementationNotes: resData.data.implementationNotes,
          updatedAt: new Date().toISOString(),
        };
      }
    }
  } catch (e) {
    console.warn('Backend API /api/generate-monthly-plan not reachable, using local synthesizer', e);
  }

  // Local expert fallback
  const isNhaTre = isNhaTreAgeGroup(formData.ageGroup);
  return {
    id: 'month-' + Date.now(),
    month: formData.month || 'Tháng 9',
    theme: formData.mainTheme || 'Trường Mầm Non Của Bé',
    ageGroup: formData.ageGroup,
    ageGroupLabel: formData.ageGroupLabel || 'Mẫu giáo Lớn (5 - 6 tuổi)',
    duration: formData.duration || '4 tuần (Từ đầu tháng đến cuối tháng)',
    schoolName: formData.schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN',
    locationName: formData.locationName || 'XÃ DÀO SAN',
    teacherName: formData.teacherName || 'Cô giáo',
    goals: isNhaTre ? {
      physical: [
        `- [TC 1.1] Trẻ thích nghi với chế độ sinh hoạt ở nhóm/lớp, ăn hết suất và ngủ đủ giấc.`,
        `- [TC 3.1] Trẻ thực hiện được các vận động cơ bản: đi, chạy, bò, tung bóng theo hướng dẫn của cô.`
      ],
      socialEmotional: [
        `- [TX 1.1] Trẻ thể hiện cảm xúc vui vẻ, thoải mái khi đến lớp và khi tham gia hoạt động gắn với "${formData.mainTheme}".`,
        `- [TX 4.1] Trẻ chơi thân thiện bên bạn bè, biết gọi tên cô giáo và một số bạn quen trong lớp.`
      ],
      language: [
        `- [NN 1.1] Trẻ lắng nghe và hiểu các câu chỉ dẫn đơn giản của cô giáo trong sinh hoạt hằng ngày.`,
        `- [NN 2.1] Trẻ phát âm rõ ràng các từ chỉ tên gọi đồ vật, hành động, đặc điểm liên quan đến "${formData.mainTheme}".`
      ],
      cognitive: [
        `- [NT 1.1] Trẻ tò mò sờ nắm, quan sát, khám phá các đồ vật, sự vật trực quan xung quanh về "${formData.mainTheme}".`,
        `- [NT 3.1] Trẻ nhận biết và phân biệt được 1 - 2 đặc điểm nổi bật (màu sắc cơ bản đỏ - vàng - xanh, to - nhỏ).`
      ],
      artistic: [
        `- [NgT 1.1] Trẻ hào hứng nghe hát, nhún nhảy, vỗ tay theo nhịp điệu các bài hát vui nhộn về "${formData.mainTheme}".`,
        `- [NgT 3.1] Trẻ thích thú di màu sáp tự do, vò xé giấy và xếp các khối gỗ thành công trình đơn giản.`
      ]
    } : {
      physical: [
        `- [TC 1.1] Trẻ chủ động, hào hứng tham gia các hoạt động vận động và rèn luyện thể chất hằng ngày.`,
        `- [TC 3.1] Trẻ thực hiện đúng kỹ thuật các vận động cơ bản (bật nhảy, ném xa, bò chui qua cổng) phối hợp nhịp nhàng.`,
        `- [TC 6.1] Trẻ tự giác rửa tay 6 bước bằng xà phòng, xúc ăn gọn gàng và giữ vệ sinh lớp học sạch sẽ.`
      ],
      socialEmotional: [
        `- [TX 1.2] Trẻ nhận biết và biểu đạt cảm xúc tích cực, tự tin bày tỏ suy nghĩ về chủ đề "${formData.mainTheme}".`,
        `- [TX 4.2] Trẻ biết hợp tác, chia sẻ đồ chơi, tôn trọng bạn bè và cùng hoàn thành nhiệm vụ chung của nhóm.`
      ],
      language: [
        `- [NN 1.2] Trẻ lắng nghe, hiểu và thực hiện nhanh nhẹn chuỗi chỉ dẫn nhiều bước của cô.`,
        `- [NN 2.2] Trẻ nói đủ câu, phát âm chuẩn, sử dụng từ ngữ phong phú để mô tả, kể chuyện về "${formData.mainTheme}".`,
        `- [NN 5.1] Trẻ thích đọc sách tranh, nhận diện chữ cái/ký hiệu quen thuộc và biết giữ gìn sách truyện.`
      ],
      cognitive: [
        `- [NT 1.1] Trẻ say mê quan sát, khám phá trải nghiệm thực tế, đặt câu hỏi tìm hiểu về "${formData.mainTheme}".`,
        `- [NT 4.1] Trẻ đếm, so sánh, phân loại, tách gộp và nhận biết mối quan hệ số lượng - hình khối trong cuộc sống.`
      ],
      artistic: [
        `- [NgT 2.1] Trẻ hát đúng giai điệu, thể hiện sắc thái tình cảm bài hát và gõ đệm phách tre nhịp nhàng.`,
        `- [NgT 3.2] Trẻ phối hợp sáng tạo các nguyên vật liệu mở/tái chế để tạo ra sản phẩm tạo hình mang dấu ấn riêng.`
      ]
    },
    educationalContents: [
      {
        domain: 'the-chat',
        domainLabel: '1. Giáo dục Phát triển Thể chất',
        items: [
          `- Thực hiện bài tập phát triển chung theo nhạc chủ đề "${formData.mainTheme}".`,
          `- Rèn luyện các vận động cơ bản và trò chơi vận động phối hợp nhiều kỹ năng.`,
          `- Giáo dục dinh dưỡng hợp lý, ăn đủ chất và rèn kỹ năng tự phục vụ bản thân.`
        ]
      },
      {
        domain: 'tinh-cam-xa-hoi',
        domainLabel: '2. Giáo dục Tình cảm – Xã hội',
        items: [
          `- Bồi dưỡng 4 phẩm chất: Yêu thương, Tôn trọng, Trung thực và Trách nhiệm.`,
          `- Thực hành văn hóa chào hỏi, cảm ơn, xin lỗi và chia sẻ cùng bạn bè trong lớp.`,
          `- Tham gia các hoạt động tập thể bồi đắp tình cảm gắn bó với cô giáo và bạn học.`
        ]
      },
      {
        domain: 'ngon-ngu',
        domainLabel: '3. Giáo dục Phát triển Ngôn ngữ',
        items: [
          `- Mở rộng vốn từ vựng phong phú gắn với chủ đề "${formData.mainTheme}".`,
          `- Làm quen với tác phẩm văn học: đọc thơ diễn cảm, kể lại chuyện theo tranh.`,
          `- Nhận biết chữ cái, ký hiệu và rèn luyện thói quen đọc sách mỗi ngày.`
        ]
      },
      {
        domain: 'nhan-thuc',
        domainLabel: '4. Giáo dục Phát triển Nhận thức',
        items: [
          `- Khám phá khoa học và xã hội qua vật thật, tranh ảnh và thí nghiệm trực quan.`,
          `- Làm quen với toán: đếm số lượng, so sánh kích thước, nhận biết hình khối và định hướng không gian.`,
          `- Kích thích tư duy sáng tạo và khả năng giải quyết vấn đề đơn giản.`
        ]
      },
      {
        domain: 'nghe-thuat',
        domainLabel: '5. Giáo dục Phát triển Nghệ thuật',
        items: [
          `- Cảm thụ âm nhạc, hát múa các làn điệu thiếu nhi theo chủ đề "${formData.mainTheme}".`,
          `- Sáng tạo nghệ thuật tạo hình: vẽ, nặn, xé dán, in ấn tranh từ nguyên liệu thiên nhiên.`,
          `- Trưng bày và giới thiệu sản phẩm nghệ thuật của bé tại góc triển lãm.`
        ]
      }
    ],
    weeklyThemes: [
      {
        week: 'Tuần 1',
        subTheme: `${formData.mainTheme} – Khám phá khởi đầu (Tuần 1)`,
        timeframe: 'Từ 01 đến 05',
        focusContent: `Tìm hiểu các khái niệm cơ bản, đặc điểm nổi bật và trải nghiệm trực quan về "${formData.mainTheme}".`,
        keyActivities: 'Giờ học khám phá trọng tâm, trò chuyện đầu giờ, góc phân vai mở rộng.'
      },
      {
        week: 'Tuần 2',
        subTheme: `${formData.mainTheme} – Kỹ năng & Thao tác trải nghiệm (Tuần 2)`,
        timeframe: 'Từ 08 đến 12',
        focusContent: `Thực hành các kỹ năng thực tế, làm quen toán học và chữ cái theo chủ đề.`,
        keyActivities: 'Học toán/văn học, góc xây dựng sa bàn, trò chơi vận động ngoài trời.'
      },
      {
        week: 'Tuần 3',
        subTheme: `${formData.mainTheme} – Mở rộng & Ứng dụng thực tế (Tuần 3)`,
        timeframe: 'Từ 15 đến 19',
        focusContent: `Ứng dụng kiến thức vào bảo vệ môi trường, văn hóa giao tiếp và sinh hoạt nhóm.`,
        keyActivities: 'Tạo hình sản phẩm sáng tạo, thí nghiệm khoa học góc thiên nhiên.'
      },
      {
        week: 'Tuần 4',
        subTheme: `${formData.mainTheme} – Tổng kết & Biểu diễn sáng tạo (Tuần 4)`,
        timeframe: 'Từ 22 đến 26',
        focusContent: `Củng cố toàn bộ kiến thức, đánh giá sự tiến bộ của trẻ và triển lãm sản phẩm tháng.`,
        keyActivities: 'Văn nghệ tổng kết, trưng bày sản phẩm tạo hình, nhận xét đánh giá tháng.'
      }
    ],
    organizationForms: [
      {
        formTitle: '1. Hoạt động học có chủ đích',
        content: `Tổ chức các tiết học tích hợp đa lĩnh vực theo hướng lấy trẻ làm trung tâm, học qua chơi và trải nghiệm thực hành.`
      },
      {
        formTitle: '2. Hoạt động vui chơi ở các góc',
        content: `Bố trí học liệu mở, an toàn tại các góc chơi; đổi mới đồ dùng theo từng chủ đề nhánh.`
      },
      {
        formTitle: '3. Hoạt động ngoài trời & Trải nghiệm',
        content: `Khám phá thiên nhiên, chăm sóc cây xanh, chơi trò chơi vận động - dân gian và chơi tự do an toàn.`
      },
      {
        formTitle: '4. Ăn, ngủ, vệ sinh & Lao động tự phục vụ',
        content: `Rèn nề nếp rửa tay bằng xà phòng 6 bước, tự xúc cơm gọn gàng, tự cất gối chiếu sau giờ ngủ trưa.`
      },
      {
        formTitle: '5. Sinh hoạt chiều & Phối hợp cha mẹ',
        content: `Ôn luyện kiến thức, rèn kỹ năng sống, biểu diễn văn nghệ cuối tuần, trao đổi thường xuyên với phụ huynh.`
      }
    ],
    implementationNotes: `Kế hoạch giáo dục tháng "${formData.month}" chủ đề "${formData.mainTheme}" được xây dựng bám sát chuẩn YCCĐ QĐ 388/QĐ-BGDĐT, bảo đảm tính liên thông và phân hóa theo năng lực trẻ.`,
    updatedAt: new Date().toISOString(),
  };
};

function parseTeacherNotesForLessons(teacherNotes: string, theme: string) {
  if (!teacherNotes || !teacherNotes.trim()) return null;
  const notesLower = teacherNotes.toLowerCase();
  const days = ['mon', 'tue', 'wed', 'thu', 'fri'] as const;
  const dayKeywords = {
    mon: ['thứ 2', 'thứ hai', 't2'],
    tue: ['thứ 3', 'thứ ba', 't3'],
    wed: ['thứ 4', 'thứ tư', 't4'],
    thu: ['thứ 5', 'thứ năm', 't5'],
    fri: ['thứ 6', 'thứ sáu', 't6']
  };
  const result: Record<string, string> = {};
  const clauses = notesLower.split(/[,;\n\.]+/);
  let assignedDays = 0;
  for (const clause of clauses) {
    const trimmed = clause.trim();
    if (!trimmed) continue;
    let targetDay: 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | null = null;
    for (const d of days) {
      if (dayKeywords[d].some(kw => trimmed.includes(kw))) {
        targetDay = d;
        break;
      }
    }
    if (targetDay && !result[targetDay]) {
      let subjectText = '';
      if (trimmed.includes('thể dục') || trimmed.includes('vận động') || trimmed.includes('bật') || trimmed.includes('chạy') || trimmed.includes('đi') || trimmed.includes('bò') || trimmed.includes('ném')) {
        if (trimmed.includes('bật')) subjectText = `Vận động cơ bản: Bật xa 40-50cm / Bật qua vật cản kết hợp chủ đề ${theme}`;
        else if (trimmed.includes('chạy')) subjectText = `Vận động cơ bản: Chạy nhanh 15m hướng thẳng / Chạy đổi hướng theo ${theme}`;
        else if (trimmed.includes('đi')) subjectText = `Vận động cơ bản: Đi trên ghế thể dục đầu đội túi cát bám sát ${theme}`;
        else if (trimmed.includes('bò')) subjectText = `Vận động cơ bản: Bò chui qua cổng / Bò dích dắc qua 5 điểm chuẩn theo ${theme}`;
        else if (trimmed.includes('ném')) subjectText = `Vận động cơ bản: Ném trúng đích đứng / Ném xa bằng 1 tay chủ đề ${theme}`;
        else subjectText = `Vận động cơ bản: Phát triển tố chất thể lực và vận động theo ${theme}`;
      } else if (trimmed.includes('môi trường') || trimmed.includes('khám phá') || trimmed.includes('mtxq') || trimmed.includes('cây xanh') || trimmed.includes('con vật') || trimmed.includes('đồ vật')) {
        if (trimmed.includes('cây xanh')) subjectText = `Khám phá môi trường xung quanh: Tìm hiểu đặc điểm, cấu tạo và quá trình phát triển của cây xanh trong ${theme}`;
        else if (trimmed.includes('con vật')) subjectText = `Khám phá: Tìm hiểu thế giới động vật và môi trường sống đặc trưng của ${theme}`;
        else subjectText = `Khám phá môi trường xung quanh: Quan sát, trải nghiệm thực tế về ${theme}`;
      } else if (trimmed.includes('âm nhạc') || trimmed.includes('hát') || trimmed.includes('nghe hát') || trimmed.includes('vận động múa') || trimmed.includes('tc an')) {
        if (trimmed.includes('dạy hát') || trimmed.includes('hát')) subjectText = `Âm nhạc: Dạy hát "Em yêu cây xanh" / Bài hát thiếu nhi vui tươi về ${theme} - VĐTN: Múa minh họa`;
        else subjectText = `Âm nhạc: Nghe hát bài hát dân ca/thiếu nhi và trò chơi âm nhạc về ${theme}`;
      } else if (trimmed.includes('thơ') || trimmed.includes('truyện') || trimmed.includes('văn học') || trimmed.includes('chữ cái') || trimmed.includes('lqcc')) {
        if (trimmed.includes('thơ')) subjectText = `Văn học: Đọc thơ diễn cảm "Bàn tay cô giáo" / Thơ chủ đề ${theme} và đàm thoại`;
        else if (trimmed.includes('truyện')) subjectText = `Văn học: Kể chuyện theo tranh minh họa "Cây táo" / Truyện chủ đề ${theme}`;
        else if (trimmed.includes('chữ cái') || trimmed.includes('lqcc')) subjectText = `Làm quen chữ cái: Làm quen, phát âm và tập tô nhóm chữ cái qua từ trọn vẹn chủ đề ${theme}`;
        else subjectText = `Văn học: Đọc thơ và kể chuyện sáng tạo về ${theme}`;
      } else if (trimmed.includes('tạo hình') || trimmed.includes('vẽ') || trimmed.includes('nặn') || trimmed.includes('xé dán') || trimmed.includes('cắt dán')) {
        if (trimmed.includes('nặn')) subjectText = `Tạo hình (Nặn): Nặn các đối tượng, củ quả hoặc con vật sinh động theo ${theme}`;
        else if (trimmed.includes('vẽ')) subjectText = `Tạo hình (Vẽ): Vẽ tranh màu nước / sáp màu đề tài ${theme}`;
        else if (trimmed.includes('xé dán')) subjectText = `Tạo hình (Xé dán): Xé dán giấy màu thủ công trang trí sản phẩm ${theme}`;
        else subjectText = `Tạo hình: Sáng tạo sản phẩm thủ công đa chất liệu về ${theme}`;
      } else if (trimmed.includes('toán')) {
        subjectText = `Toán: Đếm số lượng, so sánh kích thước và nhận biết chữ số/hình khối gắn với ${theme}`;
      } else {
        subjectText = `Hoạt động học: ${trimmed} (Chủ đề: ${theme})`;
      }
      result[targetDay] = subjectText;
      assignedDays++;
    }
  }
  if (assignedDays > 0) {
    return result;
  }
  return null;
}


