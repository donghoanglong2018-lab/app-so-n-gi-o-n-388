export type AgeGroup =
  | '3-12-thang'
  | '12-18-thang'
  | '18-24-thang'
  | '24-36-thang'
  | '3-4-tuoi'
  | '4-5-tuoi'
  | '5-6-tuoi'
  | 'lop-ghep';

export type PEActivityForm =
  | 'hoat-dong-hoc'
  | 'hoat-dong-choi'
  | 'sinh-hoat-hang-ngay';

export type LabeledAge = {
  id: AgeGroup;
  label: string;
  subType?: string;
  recommendedDuration: string;
};

export type ActivityType = 
  // Nhà trẻ (18-24m, 24-36m)
  | 'hoat-dong-voi-do-vat'
  | 'the-chat'
  | 'tinh-cam-xa-hoi'
  | 'ngon-ngu'
  | 'nhan-thuc'
  | 'nghe-thuat'
  | 'hd-goc'
  | 'hd-ngoai-troi'
  | 'hd-chieu'
  // Mẫu giáo (3-4, 4-5, 5-6, lớp ghép) & Chung
  | 'kham-pha-xa-hoi'
  | 'tao-hinh'
  | 'lam-quen-toan'
  | 'lam-quen-van-hoc'
  | 'lq-chu-cai'
  | 'pt-the-chat'
  | 'am-nhac'
  | 'tro-choi-moi';

export type ActivityDomain =
  | 'pe'
  | 'math'
  | 'art'
  | 'letters'
  | 'literature'
  | 'music'
  | 'social-emotional'
  | 'discovery'
  | 'social-discovery'
  | 'outdoor'
  | 'corners'
  | 'afternoon'
  | 'language-toddler'
  | 'object-activity'
  | 'physical-edu'
  | 'new-game';

export type PlanFormat = 'khong-du-an' | 'theo-du-an';

export interface StepInteractionRow {
  teacher: string;
  children: string;
}

export interface LessonActivityStep {
  stepNumber: number;
  stepTitle: string; // e.g. "Bước 1. Khởi động – kết nối trải nghiệm"
  teacherActivity: string[];
  childrenActivity: string[];
  interactions?: StepInteractionRow[]; // Bảng 2 cột từng lượt tương tác 1-1 (Chương trình thí điểm 2026–2027)
}

export interface LessonPlan {
  id: string;
  createdAt: string;
  updatedAt: string;
  schoolName: string;
  locationName: string;
  ageGroup: AgeGroup;
  ageGroupLabel: string;
  ghepType?: string; // e.g. "Ghép 3-4 tuổi", "Ghép 3-4-5 tuổi"
  activityType: ActivityType;
  activityTypeLabel: string;
  planFormat: PlanFormat;
  mainTheme: string;
  subTheme: string;
  lessonName: string;
  duration: string;
  teacherName: string;
  teachingDate: string;
  isNewGame?: boolean;
  gameProgram?: string;
  integration?: string;
  integratedFields?: string[];
  steamModel?: '5E' | 'EDP';
  domain?: string;
  peActivityForm?: PEActivityForm;
  peSubType?: 'van-dong-tho' | 'van-dong-tinh';
  vdcbTitle?: string;
  tcTitle?: string;
  pilot2026Standard?: boolean;
  pilotFieldLabel?: string;
  pilotHeaderLines?: string[];
  workContent?: string;
  targetYccd?: string;
  schoolSamplePlan?: string;
  organizationForm?: string;
  safetyConditions?: string[];
  inclusiveAdjustments?: string[];
  observationCriteria?: string[];
  
  // Section I: Objectives (I. MỤC ĐÍCH YÊU CẦU / I. MỤC TIÊU)
  objectives: {
    title: string; // "I. MỤC ĐÍCH - YÊU CẦU" hoặc "I. MỤC TIÊU"
    domainCompetencies?: string[]; // 1. Năng lực theo lĩnh vực (dùng cho mẫu Vận động tinh Thể chất)
    knowledge?: string[]; // 1. Kiến thức
    skills?: string[]; // 2. Kỹ năng
    education?: string[]; // 3. Giáo dục (cho lớp ghép & chuẩn GDMN)
    vietnameseEnhancement?: string[]; // 4. Tăng cường tiếng Việt (cho lớp ghép)
    items?: string[]; // Fallback / legacy items
    qualities: string[]; // 3. Phẩm chất (gồm 4 phẩm chất cốt lõi)
    competencies: string[]; // 4. Năng lực (5 năng lực nền tảng)
    yccdCodes?: string[]; // Mã YCCĐ như TC1.1, NN2.3...
    // STEAM 5E specific objectives
    steam5E?: {
      science: string[];    // S- Khoa học
      technology: string[]; // T- Công nghệ
      engineering: string[];// E- Kỹ thuật
      art: string[];        // A- Nghệ thuật
      math?: string[];      // M- Toán học (nếu có)
    };
    // STEAM EDP specific objectives
    steamEDP?: {
      knowledge: {
        science: string[];    // S - Khoa học
        technology: string[]; // T - Công nghệ
        engineering: string[];// E - Kĩ thuật
        art: string[];        // A - Nghệ thuật
        math: string[];       // M - Toán
      };
      skills: string[]; // 2. Kỹ năng
      attitudes: string[]; // 3. Thái độ
    };
  };
  
  // Section II: Preparation (II. CHUẨN BỊ)
  preparation: {
    location?: string; // 1. Địa điểm
    teacherItems: string[]; // 1 hoặc 2. Chuẩn bị của cô / Đồ dùng của cô
    childrenItems: string[]; // 2 hoặc 3. Chuẩn bị của trẻ / Đồ dùng của trẻ
    environment?: string[]; // 3. Môi trường tổ chức (dùng cho mẫu Vận động tinh Thể chất)
    parentCoordination?: string[]; // 3. Chuẩn bị của phụ huynh
  };
  
  // Section III: Procedure (III. TIẾN TRÌNH HOẠT ĐỘNG)
  procedure: {
    title: string; // "III. TIẾN TRÌNH HOẠT ĐỘNG"
    steps: LessonActivityStep[];
  };
  
  // Section IV: Evaluation / Adjustments (if any)
  evaluationNotes?: string[];
}

export interface EducationGoal5Domains {
  ageGroup: AgeGroup;
  ageGroupLabel: string;
  level: 'nam-hoc' | 'thang' | 'tuan';
  themeName?: string;
  duration?: string;
  specialNotes?: string;
  physicalHealthGoals: string[]; // THỂ CHẤT
  socialEmotionalGoals: string[]; // TÌNH CẢM - XÃ HỘI
  languageGoals: string[]; // NGÔN NGỮ
  cognitiveGoals: string[]; // NHẬN THỨC
  artisticGoals: string[]; // NGHỆ THUẬT
}

export interface YearlyPlanDomainGoal {
  domain: string;
  domainLabel: string;
  goals: {
    code: string;
    targetStatement: string;
    levelExpectation: string;
  }[];
}

export interface YearlyPlanEduContent {
  domainLabel: string;
  items: {
    servesGoalCode: string;
    contentTitle: string;
    developmentalProgression: string;
  }[];
}

export interface YearlyPlanMonthlyDist {
  month: string;
  mainTheme: string;
  allocatedGoals: string[];
  coreContent: string;
  methodAndEnvironment: string;
  projectOrNotes?: string;
}

export interface YearlyPlanTableTopic {
  tt: number;
  topicName: string;
  duration: string;
  coreGoals: string[];
  content: {
    domain: string;
    items: string[];
  }[];
  method: string;
  form: string;
  environment: string;
  adjustments?: string;
}

export interface YearlyPlan {
  id: string;
  schoolYear: string;
  schoolName: string;
  locationName?: string;
  ageGroup: AgeGroup;
  ageGroupLabel: string;
  className?: string;
  classSize?: string;
  legalBases: string[];
  currentSituation: {
    className?: string;
    ageGroup?: string;
    classSize?: string;
    childCharacteristics: string[];
    teachingStaff: string[];
    facilities: string[];
    advantages: string[];
    difficulties: string[];
  };
  domainGoals: YearlyPlanDomainGoal[];
  educationalContents: YearlyPlanEduContent[];
  monthlyDistribution: YearlyPlanMonthlyDist[];
  yearlyTopics?: YearlyPlanTableTopic[];
  implementation?: {
    principal: string[];
    vicePrincipal: string[];
    subjectGroup: string[];
    teacher: string[];
    parentsAndCommunity: string[];
  };
  evaluation?: string[];
  pedagogyNotes?: string[];
  teacherName?: string;
  principalName?: string;
}

export interface MonthlyPlanWeekTopic {
  week: string;
  subTheme: string;
  timeframe: string;
  focusContent?: string;
  keyActivities?: string;
}

export interface MonthlyPlanOrgForm {
  formTitle: string;
  content: string;
}

export interface MonthlyPlanEduContent {
  domain: string;
  domainLabel: string;
  items: string[];
}

export interface MonthlyPlan {
  id: string;
  month: string;
  theme: string;
  ageGroup: AgeGroup;
  ageGroupLabel?: string;
  duration: string;
  schoolName?: string;
  locationName?: string;
  teacherName?: string;
  goals: {
    physical: string[];
    socialEmotional: string[];
    language: string[];
    cognitive: string[];
    artistic: string[];
  };
  educationalContents?: MonthlyPlanEduContent[];
  weeklyThemes: MonthlyPlanWeekTopic[];
  organizationForms?: MonthlyPlanOrgForm[];
  dailyRoutineSummary?: string[];
  implementationNotes?: string;
  updatedAt?: string;
}

export interface WeeklyPlan {
  id: string;
  weekName: string;
  subTheme: string;
  mainTheme?: string;
  ageGroup: AgeGroup;
  ageGroupLabel?: string;
  dateRange: string;
  focusContent?: string;
  goals: {
    physical: string[];
    socialEmotional: string[];
    language: string[];
    cognitive: string[];
    artistic: string[];
  };
  morningGreeting?: {
    mon: string;
    tue: string;
    wed: string;
    thu: string;
    fri: string;
  };
  morningExercise?: string;
  academicActivities?: {
    mon: string;
    tue: string;
    wed: string;
    thu: string;
    fri: string;
  };
  outdoorActivities?: {
    mon: string;
    tue: string;
    wed: string;
    thu: string;
    fri: string;
  };
  cornerActivities?: {
    rolePlay: string;
    construction: string;
    art: string;
    booksAndScience: string;
  };
  eatingSleepingHygiene?: string;
  afternoonActivities?: {
    mon: string;
    tue: string;
    wed: string;
    thu: string;
    fri: string;
  };
  departureActivities?: {
    mon: string;
    tue: string;
    wed: string;
    thu: string;
    fri: string;
  };
  dailyObservations?: {
    health: string;
    emotionsAndBehaviors: string;
    skillsAndKnowledge: string;
    teacherNotesPlaceholder?: string;
  };
  evaluationAndAdjustments?: string;
  materialsNeeded?: string[];
  timetable?: {
    timeSlot: string; // "Đón trẻ, trò chuyện sáng", "Thể dục sáng", "Hoạt động học", "Hoạt động ngoài trời", "Hoạt động vui chơi trong lớp", "Ăn - Ngủ - Vệ sinh", "Sinh hoạt chiều", "Nhận xét cuối ngày"
    mon: string;
    tue: string;
    wed: string;
    thu: string;
    fri: string;
  }[];
}

export interface DailyPlan {
  id: string;
  date: string;
  subTheme: string;
  ageGroup: AgeGroup;
  dailyGoals: string[];
  activities: {
    timeSlot: string;
    content: string;
  }[];
  evaluation: string;
}

export type UserRole = 'ADMIN' | 'PRINCIPAL' | 'HEAD_OF_DEPARTMENT' | 'TEACHER';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  roleTitle: string;
  avatarUrl: string;
  phone: string;
  assignedClass: string;
}

export interface AppSettings {
  schoolName: string;
  locationName: string;
  district: string;
  province: string;
  logoUrl: string;
  backgroundUrl: string;
  principalName: string;
  fontFamily: string;
  fontSize: number;
  lineSpacing: number;
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
  geminiApiKey?: string;
}
