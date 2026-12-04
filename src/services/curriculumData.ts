import { AgeGroup, ActivityType, LessonPlan, AppSettings, UserProfile } from '../types';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  schoolName: 'TRƯỜNG MẦM NON TUNG QUA LÌN',
  locationName: 'XÃ DÀO SAN',
  district: 'Huyện Phong Thổ',
  province: 'Tỉnh Lai Châu',
  logoUrl: 'https://images.unsplash.com/photo-1588072432836-e10032774350?w=200&auto=format&fit=crop&q=80',
  backgroundUrl: '',
  principalName: 'Nguyễn Thị Phương',
  fontFamily: 'Times New Roman',
  fontSize: 14,
  lineSpacing: 1.3,
  marginTop: 20,
  marginBottom: 20,
  marginLeft: 30,
  marginRight: 20,
};

export const DEFAULT_USER: UserProfile = {
  id: 'user-001',
  fullName: 'Cô giáo Nguyễn Phương',
  email: 'phuong.mn388@tungqualin.edu.vn',
  role: 'TEACHER',
  roleTitle: 'Giáo viên dạy giỏi cấp Tỉnh',
  avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
  phone: '0988 388 388',
  assignedClass: 'Lớp Mẫu giáo Lớn (5 - 6 tuổi)',
};

export const AGE_GROUPS_CONFIG = [
  {
    id: '3-12-thang' as AgeGroup,
    label: '3 – 12 tháng',
    subTitle: 'Nhà trẻ (3–12 tháng)',
    durationHint: '5 – 8 phút',
    description: 'Chơi để tập kết hợp chăm sóc đáp ứng (lẫy, bò, trườn, cầm nắm, lăn bóng mềm, tương tác 1-1 ấm áp).',
  },
  {
    id: '12-18-thang' as AgeGroup,
    label: '12 – 18 tháng',
    subTitle: 'Nhà trẻ (12–18 tháng)',
    durationHint: '8 – 12 phút',
    description: 'Tập đi, di chuyển mang vật nhẹ, bắt chước trực quan, câu ngắn 2–4 từ, tương tác cá nhân và nhóm nhỏ.',
  },
  {
    id: '18-24-thang' as AgeGroup,
    label: '18 - 24 tháng',
    subTitle: 'Nhà trẻ nhỏ',
    durationHint: '10 - 15 phút',
    description: 'Trực quan, vật thật, giác quan, nhiều trò chơi, lặp lại ngắn, tương tác ấm áp.',
  },
  {
    id: '24-36-thang' as AgeGroup,
    label: '24 – 36 tháng',
    subTitle: 'Nhà trẻ',
    durationHint: '12 - 15 phút',
    description: 'Thao tác với đồ vật, nhận biết tập nói, nhận biết phân biệt, trải nghiệm đa giác quan.',
  },
  {
    id: '3-4-tuoi' as AgeGroup,
    label: '3 – 4 tuổi',
    subTitle: 'Mẫu giáo bé',
    durationHint: '20 - 25 phút',
    description: 'Nhân vật dẫn chuyện, nhiệm vụ khám phá, làm thử, bắt chước với sự hỗ trợ của cô.',
  },
  {
    id: '4-5-tuoi' as AgeGroup,
    label: '4 – 5 tuổi',
    subTitle: 'Mẫu giáo nhỡ',
    durationHint: '25 - 30 phút',
    description: 'Tăng khám phá, so sánh, phân loại, thử nghiệm nhóm nhỏ, tự chọn học liệu và hợp tác.',
  },
  {
    id: '5-6-tuoi' as AgeGroup,
    label: '5 – 6 tuổi',
    subTitle: 'Mẫu giáo lớn',
    durationHint: '30 - 35 phút',
    description: 'Tư duy logic, giải quyết vấn đề, nhân vật AI dẫn dắt, tự nhận xét và kết nối lớp 1.',
  },
  {
    id: 'lop-ghep' as AgeGroup,
    label: 'Lớp ghép',
    subTitle: 'Đa độ tuổi',
    durationHint: '20 - 35 phút',
    description: 'Mạch hoạt động chung, phân hóa mục tiêu, nhiệm vụ và mức độ hỗ trợ theo từng lứa tuổi.',
  },
];

export const GHEP_SUB_TYPES = [
  'Lớp ghép 2 - 3 tuổi',
  'Lớp ghép 3 - 4 tuổi',
  'Lớp ghép 4 - 5 tuổi',
  'Lớp ghép 3 - 4 - 5 tuổi',
  'Lớp ghép 2 - 3 - 4 - 5 tuổi',
];

export const ACTIVITIES_BY_AGE: Record<AgeGroup, { id: ActivityType; label: string; note?: string }[]> = {
  '3-12-thang': [
    { id: 'the-chat', label: 'Thể chất', note: 'Lẫy, bò, trườn, cầm nắm, chơi để tập (CĐ 3)' },
    { id: 'hoat-dong-voi-do-vat', label: 'Hoạt động với đồ vật' },
    { id: 'tinh-cam-xa-hoi', label: 'Tình cảm xã hội' },
    { id: 'ngon-ngu', label: 'Ngôn ngữ' },
    { id: 'nhan-thuc', label: 'Nhận thức' },
    { id: 'nghe-thuat', label: 'Nghệ thuật' },
    { id: 'hd-ngoai-troi', label: 'HĐ Ngoài trời' },
    { id: 'hd-chieu', label: 'HĐ Chiều' },
  ],
  '12-18-thang': [
    { id: 'the-chat', label: 'Thể chất', note: 'Tập đi, bò chui, lăn/ném bóng nhẹ (CĐ 3)' },
    { id: 'hoat-dong-voi-do-vat', label: 'Hoạt động với đồ vật' },
    { id: 'tinh-cam-xa-hoi', label: 'Tình cảm xã hội' },
    { id: 'ngon-ngu', label: 'Ngôn ngữ' },
    { id: 'nhan-thuc', label: 'Nhận thức' },
    { id: 'kham-pha-xa-hoi', label: 'Khám phá xã hội' },
    { id: 'nghe-thuat', label: 'Nghệ thuật' },
    { id: 'hd-goc', label: 'HĐ Góc' },
    { id: 'hd-ngoai-troi', label: 'HĐ Ngoài trời' },
    { id: 'hd-chieu', label: 'HĐ Chiều' },
    { id: 'tro-choi-moi', label: 'Dạy trò chơi mới', note: 'Soạn tiết trò chơi theo mọi môn học' },
  ],
  '18-24-thang': [
    { id: 'hoat-dong-voi-do-vat', label: 'Hoạt động với đồ vật' },
    { id: 'the-chat', label: 'Thể chất' },
    { id: 'tinh-cam-xa-hoi', label: 'Tình cảm xã hội' },
    { id: 'ngon-ngu', label: 'Ngôn ngữ' },
    { id: 'nhan-thuc', label: 'Nhận thức' },
    { id: 'kham-pha-xa-hoi', label: 'Khám phá xã hội' },
    { id: 'nghe-thuat', label: 'Nghệ thuật' },
    { id: 'hd-goc', label: 'HĐ Góc' },
    { id: 'hd-ngoai-troi', label: 'HĐ Ngoài trời' },
    { id: 'hd-chieu', label: 'HĐ Chiều' },
    { id: 'tro-choi-moi', label: 'Dạy trò chơi mới', note: 'Soạn tiết trò chơi theo mọi môn học' },
  ],
  '24-36-thang': [
    { id: 'hoat-dong-voi-do-vat', label: 'Hoạt động với đồ vật' },
    { id: 'the-chat', label: 'Thể chất' },
    { id: 'tinh-cam-xa-hoi', label: 'Tình cảm xã hội' },
    { id: 'ngon-ngu', label: 'Ngôn ngữ' },
    { id: 'nhan-thuc', label: 'Nhận thức' },
    { id: 'kham-pha-xa-hoi', label: 'Khám phá xã hội' },
    { id: 'am-nhac', label: 'HĐ Âm nhạc' },
    { id: 'nghe-thuat', label: 'Nghệ thuật' },
    { id: 'hd-goc', label: 'HĐ Góc' },
    { id: 'hd-ngoai-troi', label: 'HĐ Ngoài trời' },
    { id: 'hd-chieu', label: 'HĐ Chiều' },
    { id: 'tro-choi-moi', label: 'Dạy trò chơi mới', note: 'Soạn tiết trò chơi theo mọi môn học' },
  ],
  '3-4-tuoi': [
    { id: 'kham-pha-xa-hoi', label: 'Khám phá xã hội' },
    { id: 'tao-hinh', label: 'Tạo hình' },
    { id: 'lam-quen-toan', label: 'Làm quen với Toán' },
    { id: 'lam-quen-van-hoc', label: 'HĐ Làm quen Văn học' },
    { id: 'pt-the-chat', label: 'HĐ PT Thể chất' },
    { id: 'am-nhac', label: 'HĐ Âm nhạc' },
    { id: 'tinh-cam-xa-hoi', label: 'Tình cảm xã hội' },
    { id: 'hd-goc', label: 'HĐ Góc' },
    { id: 'hd-ngoai-troi', label: 'HĐ Ngoài trời' },
    { id: 'hd-chieu', label: 'HĐ Chiều' },
    { id: 'tro-choi-moi', label: 'Dạy trò chơi mới', note: 'Soạn tiết trò chơi theo mọi môn học' },
  ],
  '4-5-tuoi': [
    { id: 'kham-pha-xa-hoi', label: 'Khám phá xã hội' },
    { id: 'tao-hinh', label: 'Tạo hình' },
    { id: 'lam-quen-toan', label: 'Làm quen với Toán' },
    { id: 'lam-quen-van-hoc', label: 'HĐ Làm quen Văn học' },
    { id: 'lq-chu-cai', label: 'Phát triển ngôn ngữ', note: 'Làm quen chữ cái, Tập tô chữ cái' },
    { id: 'pt-the-chat', label: 'HĐ PT Thể chất' },
    { id: 'am-nhac', label: 'HĐ Âm nhạc' },
    { id: 'tinh-cam-xa-hoi', label: 'Tình cảm xã hội' },
    { id: 'hd-goc', label: 'HĐ Góc' },
    { id: 'hd-ngoai-troi', label: 'HĐ Ngoài trời' },
    { id: 'hd-chieu', label: 'HĐ Chiều' },
    { id: 'tro-choi-moi', label: 'Dạy trò chơi mới', note: 'Soạn tiết trò chơi theo mọi môn học' },
  ],
  '5-6-tuoi': [
    { id: 'kham-pha-xa-hoi', label: 'Khám phá xã hội' },
    { id: 'tao-hinh', label: 'Tạo hình' },
    { id: 'lam-quen-toan', label: 'Làm quen với Toán' },
    { id: 'lam-quen-van-hoc', label: 'HĐ Làm quen Văn học' },
    { id: 'lq-chu-cai', label: 'Phát triển ngôn ngữ', note: 'Làm quen chữ cái, Tập tô chữ cái' },
    { id: 'pt-the-chat', label: 'HĐ PT Thể chất' },
    { id: 'am-nhac', label: 'HĐ Âm nhạc' },
    { id: 'tinh-cam-xa-hoi', label: 'Tình cảm xã hội' },
    { id: 'hd-goc', label: 'HĐ Góc' },
    { id: 'hd-ngoai-troi', label: 'HĐ Ngoài trời' },
    { id: 'hd-chieu', label: 'HĐ Chiều' },
    { id: 'tro-choi-moi', label: 'Dạy trò chơi mới', note: 'Soạn tiết trò chơi theo mọi môn học' },
  ],
  'lop-ghep': [
    { id: 'kham-pha-xa-hoi', label: 'Khám phá xã hội' },
    { id: 'hoat-dong-voi-do-vat', label: 'Hoạt động với đồ vật' },
    { id: 'tao-hinh', label: 'Tạo hình' },
    { id: 'lam-quen-toan', label: 'Làm quen với Toán' },
    { id: 'lam-quen-van-hoc', label: 'HĐ Làm quen Văn học' },
    { id: 'lq-chu-cai', label: 'Phát triển ngôn ngữ', note: 'Làm quen chữ cái, Tập tô chữ cái' },
    { id: 'pt-the-chat', label: 'HĐ PT Thể chất' },
    { id: 'am-nhac', label: 'HĐ Âm nhạc' },
    { id: 'tinh-cam-xa-hoi', label: 'Tình cảm xã hội' },
    { id: 'hd-goc', label: 'HĐ Góc' },
    { id: 'hd-ngoai-troi', label: 'HĐ Ngoài trời' },
    { id: 'hd-chieu', label: 'HĐ Chiều' },
    { id: 'tro-choi-moi', label: 'Dạy trò chơi mới', note: 'Soạn tiết trò chơi theo mọi môn học' },
  ],
};

// Seed exemplary lesson plans for immediate usage
export const SEED_LESSON_PLANS: LessonPlan[] = [
  {
    id: 'lesson-001',
    createdAt: '2026-09-01T08:00:00Z',
    updatedAt: '2026-09-01T08:00:00Z',
    schoolName: 'TRƯỜNG MẦM NON TUNG QUA LÌN',
    locationName: 'XÃ DÀO SAN',
    ageGroup: '24-36-thang',
    ageGroupLabel: 'Nhà trẻ 24 – 36 tháng',
    activityType: 'nhan-thuc',
    activityTypeLabel: 'Nhận thức',
    planFormat: 'khong-du-an',
    mainTheme: 'Thế giới động vật quanh bé',
    subTheme: 'Những con vật nuôi đáng yêu',
    lessonName: 'Quan sát con mèo',
    duration: '10 - 15 phút',
    teacherName: 'Cô giáo Nguyễn Phương',
    teachingDate: '05/09/2026',
    integration: 'Ngôn ngữ (nghe, nói, bắt chước tiếng mèo kêu); Nghệ thuật (âm nhạc: hát vận động bài "Thương con mèo"); Giáo dục thể chất (vận động tinh, mô phỏng dáng đi của mèo)',
    integratedFields: ['Giáo dục âm nhạc', 'Phát triển thể chất', 'Ngôn ngữ'],
    objectives: {
      title: 'I. MỤC ĐÍCH',
      items: [
        '- Thông qua hoạt động quan sát con mèo, trẻ được tạo cơ hội quan sát, trải nghiệm bằng nhiều giác quan, trò chuyện và khám phá để hình thành những hiểu biết ban đầu về con mèo; Trẻ gọi đúng tên con mèo; nhận biết được một số đặc điểm nổi bật như: có đầu, mình, bốn chân, đuôi dài, hai tai nhọn, ria mép, bộ lông mềm; biết mèo kêu "meo meo", thích ăn cá, bắt chuột và là con vật nuôi trong gia đình.',
        '- Trẻ phát triển khả năng quan sát, chú ý, ghi nhớ có chủ định; biết trả lời các câu hỏi đơn giản, sử dụng từ ngữ để gọi tên và mô tả đặc điểm của con mèo; mạnh dạn bắt chước tiếng kêu, dáng đi của mèo và thực hiện các yêu cầu đơn giản trong quá trình tham gia hoạt động.',
        '- Trẻ hứng thú tham gia các hoạt động cùng cô và bạn; biết yêu quý, chăm sóc vật nuôi, không trêu chọc hoặc làm đau con mèo; góp phần hình thành năng lực giao tiếp, hợp tác và ý thức bảo vệ động vật.'
      ],
      qualities: ['Yêu thương vật nuôi', 'Tôn trọng và thân thiện với môi trường sống'],
      competencies: [
        '- Năng lực giao tiếp: Bập bẹ nói, biết dùng từ ngắn gọi tên con mèo và tương tác cùng cô, bạn.',
        '- Năng lực hợp tác: Biết chơi cạnh bạn, cùng bạn cho mèo ăn và chia sẻ mũ múa dưới sự hướng dẫn của cô.',
        '- Năng lực tự lực: Tự đội mũ mèo con, tự cầm rổ cá và cất đồ chơi gọn gàng sau khi chơi.',
        '- Năng lực giải quyết vấn đề và sáng tạo: Tò mò quan sát, hào hứng bắt chước tiếng kêu và dáng đi của con mèo.',
        '- Năng lực thích ứng: Thích nghi vui vẻ với môi trường quan sát vật thật, tuân thủ quy tắc an toàn khi tiếp xúc với con mèo.'
      ],
      yccdCodes: ['NT3.1', 'NN2.1', 'TX5.2', 'TC4.1']
    },
    preparation: {
      teacherItems: [
        '- Địa điểm tổ chức sạch sẽ, an toàn; một chú mèo con thật hiền lành, khỏe mạnh đã được tiêm phòng và vệ sinh sạch sẽ (đặt trong lồng bảo vệ an toàn).',
        '- Một ít thức ăn cho mèo (cá nhỏ hoặc thức ăn hạt).',
        '- Khăn lau tay ẩm tiệt trùng, nước sát khuẩn cho trẻ.',
        '- Nhạc bài hát "Rửa mặt như mèo", video ngắn tiếng mèo kêu.',
        '- Tranh ảnh trực quan phóng to về con mèo.'
      ],
      childrenItems: [
        '- Mỗi trẻ một mũ mèo con xinh xắn.',
        '- Rổ đựng cá giấy và đĩa thức ăn cho trò chơi vận động.',
        '- Tâm thế vui vẻ, thoải mái sẵn sàng tham gia.'
      ]
    },
    procedure: {
      title: 'III. TIẾN HÀNH HOẠT ĐỘNG',
      steps: [
        {
          stepNumber: 1,
          stepTitle: 'Bước 1. Tạo hứng thú và định hướng khám phá',
          teacherActivity: [
            '- Cô cùng trẻ hát và vận động nhịp nhàng theo bài hát "Rửa mặt như mèo".',
            '- Cô trò chuyện nhẹ nhàng: "Các con vừa hát bài hát về bạn nào?", "Bạn mèo kêu thế nào nhỉ?".',
            '- Cô tạo yếu tố bất ngờ: "Hôm nay có một vị khách rất đặc biệt đến thăm lớp chúng mình đấy, các con cùng lắng nghe xem tiếng ai đang kêu nhé!".',
            '- Cô mở âm thanh "Meo... meo..." và nhẹ nhàng dẫn trẻ đến góc khám phá có chú mèo thật.'
          ],
          childrenActivity: [
            '- Trẻ hát và làm động tác rửa mặt, vuốt râu mèo theo cô.',
            '- Trẻ hào hứng trả lời: "Bạn mèo ạ!", bắt chước tiếng kêu: "Meo meo!".',
            '- Trẻ chú ý lắng nghe, mắt hướng về phía cô và háo hức đi cùng cô đến bên chú mèo.'
          ]
        },
        {
          stepNumber: 2,
          stepTitle: 'Bước 2. Quan sát, trải nghiệm và khám phá đặc điểm',
          teacherActivity: [
            '- Cô cho trẻ ngồi quây quần xung quanh, hướng dẫn trẻ quan sát nhẹ nhàng, không làm bạn mèo sợ.',
            '- Cô chỉ vào từng bộ phận và hỏi: "Đây là gì của bạn mèo?", "Đôi tai mèo đâu?", "Cái đuôi mèo thế nào?".',
            '- Cô cho trẻ lần lượt được sờ nhẹ vào lưng mèo: "Bộ lông của bạn mèo thế nào? Mềm hay cứng?".',
            '- Cô cho mèo ăn cá và hỏi: "Bạn mèo thích ăn gì?", "Mèo bắt con gì giúp nhà mình nhỉ?".',
            '- Cô khái quát ngắn gọn, giọng ấm áp: Bạn mèo có đầu, mình, 4 chân, đuôi dài, tai nhọn, ria mép, lông rất mềm mại. Mèo kêu meo meo và thích bắt chuột.'
          ],
          childrenActivity: [
            '- Trẻ chăm chú nhìn, chỉ tay và nói to: "Đầu mèo", "Tai mèo nhọn", "Đuôi dài".',
            '- Trẻ đưa tay vuốt nhẹ lông mèo và reo lên: "Lông mềm quá cô ơi!".',
            '- Trẻ quan sát mèo ăn và trả lời: "Mèo ăn cá", "Mèo bắt chuột ạ!".',
            '- Trẻ nhắc lại các từ theo cô một cách tự nhiên.'
          ]
        },
        {
          stepNumber: 3,
          stepTitle: 'Bước 3. Thực hành, củng cố kiến thức',
          teacherActivity: [
            '- Cô tổ chức trò chơi "Mèo con đi kiếm ăn": Cô phát cho mỗi trẻ một chiếc mũ mèo.',
            '- Cô hướng dẫn luật chơi đơn giản: Khi có nhạc, các chú mèo con sẽ bò/đi nhẹ nhàng và kêu "meo meo" đi tìm cá nhặt bỏ vào rổ của mình.',
            '- Cô cùng tham gia chơi với trẻ, khích lệ những trẻ còn nhút nhát.',
            '- Cô khen ngợi trẻ kịp thời khi trẻ nhặt đúng cá và kêu đúng tiếng.'
          ],
          childrenActivity: [
            '- Trẻ vui vẻ đội mũ mèo, bò và bước đi khéo léo theo nhịp nhạc.',
            '- Trẻ vừa đi vừa bắt chước tiếng kêu "meo meo", cúi nhặt cá giấy bỏ vào rổ.',
            '- Trẻ cười đùa sảng khoái và khoe số cá mình vừa tìm được.'
          ]
        },
        {
          stepNumber: 4,
          stepTitle: 'Bước 4. Vận dụng trong tình huống mới',
          teacherActivity: [
            '- Cô trò chuyện: "Ở nhà nhà bạn nào có nuôi mèo?", "Con chăm sóc bạn mèo thế nào?".',
            '- Cô giáo dục trẻ: Mèo là con vật nuôi hiền lành, các con phải yêu thương, không được kéo đuôi hay chọc phá làm đau mèo nhé.',
            '- Cô hướng dẫn trẻ sau khi tiếp xúc với vật nuôi phải rửa tay bằng xà phòng sạch sẽ.'
          ],
          childrenActivity: [
            '- Trẻ giơ tay kể: "Nhà con có nuôi con mèo màu vàng", "Con cho mèo ăn cơm".',
            '- Trẻ lắng nghe và gật đầu: "Không kéo đuôi mèo ạ".',
            '- Trẻ cùng cô làm động tác xoa tay rửa tay sạch sẽ.'
          ]
        },
        {
          stepNumber: 5,
          stepTitle: 'Bước 5. Củng cố, đánh giá và kết thúc hoạt động',
          teacherActivity: [
            '- Cô cùng trẻ đứng lên làm động tác chú mèo đáng yêu, vuốt râu, rung rinh tai.',
            '- Cô nhận xét, khen ngợi sự tích cực của cả lớp và từng cá nhân.',
            '- Cô bật nhạc "Rửa mặt như mèo" cho trẻ vận động nhẹ nhàng chuyển sang hoạt động tiếp theo.'
          ],
          childrenActivity: [
            '- Trẻ tươi cười, vui vẻ làm động tác mèo con.',
            '- Trẻ lắng nghe cô khen và hào hứng vỗ tay.',
            '- Trẻ nối đuôi nhau ra khu vực rửa tay chuyển hoạt động.'
          ]
        }
      ]
    },
    evaluationNotes: [
      '- 100% trẻ vui vẻ, hào hứng tham gia quan sát và trải nghiệm vuốt ve vật thật.',
      '- 90% trẻ gọi đúng tên con mèo và các bộ phận nổi bật (tai, đuôi, lông mềm).',
      '- Trẻ biết thể hiện tình cảm yêu quý vật nuôi, thực hiện tốt quy trình rửa tay sát khuẩn.'
    ]
  },
  {
    id: 'lesson-002',
    createdAt: '2026-09-01T08:30:00Z',
    updatedAt: '2026-09-01T08:30:00Z',
    schoolName: 'TRƯỜNG MẦM NON TUNG QUA LÌN',
    locationName: 'XÃ DÀO SAN',
    ageGroup: '4-5-tuoi',
    ageGroupLabel: 'Mẫu giáo 4 – 5 tuổi',
    activityType: 'tinh-cam-xa-hoi',
    activityTypeLabel: 'Giáo dục tình cảm – xã hội',
    planFormat: 'khong-du-an',
    mainTheme: 'Bé và các bạn',
    subTheme: 'Giao tiếp văn minh và tình bạn',
    lessonName: 'Bé biết chia sẻ đồ dùng, đồ chơi với bạn',
    duration: '25 – 30 phút',
    teacherName: 'Cô giáo Nguyễn Phương',
    teachingDate: '08/09/2026',
    integration: 'Ngôn ngữ (nghe, nói, đàm thoại tình huống); Nghệ thuật (âm nhạc, thơ về tình bạn); Kỹ năng xã hội (hợp tác nhóm, chia sẻ đồ chơi)',
    integratedFields: ['Ngôn ngữ', 'Nhận thức', 'Nghệ thuật'],
    objectives: {
      title: 'I. MỤC TIÊU',
      items: [
        '- Sau hoạt động, trẻ có khả năng nhận biết ý nghĩa của việc chia sẻ; hiểu rằng chia sẻ là cùng sử dụng đồ dùng, đồ chơi, biết nhường bạn và cho bạn mượn khi cần.',
        '- Nhận biết và phân biệt được một số hành vi phù hợp, chưa phù hợp trong khi chơi với bạn (chia sẻ, nhường nhịn, tranh giành đồ chơi).',
        '- Thực hiện được các hành vi chia sẻ đồ dùng, đồ chơi, biết chờ đến lượt, hợp tác và cùng bạn hoàn thành hoạt động nhóm.',
        '- Bày tỏ cảm xúc vui vẻ khi được chia sẻ, biết quan tâm, tôn trọng bạn và xây dựng mối quan hệ thân thiện trong khi chơi.'
      ],
      qualities: ['Yêu thương bạn bè', 'Tôn trọng sự khác biệt', 'Trách nhiệm với tập thể'],
      competencies: [
        '- Năng lực giao tiếp: Diễn đạt rõ ràng, biết dùng lời nói lịch sự để mượn đồ dùng và nói lời cảm ơn khi được bạn chia sẻ.',
        '- Năng lực hợp tác: Biết cùng bạn chia sẻ đồ chơi, phối hợp làm việc nhóm và chờ đến lượt khi tham gia hoạt động.',
        '- Năng lực tự lực: Tự giác nhường nhịn đồ chơi, tự chọn đồ chơi khác và chủ động sắp xếp đồ dùng ngăn nắp.',
        '- Năng lực giải quyết vấn đề và sáng tạo: Biết xử lý tình huống khi có tranh giành đồ chơi và tìm cách giải quyết thỏa đáng, hòa bình.',
        '- Năng lực thích ứng: Điều chỉnh cảm xúc và hành vi phù hợp với quy tắc ứng xử của lớp học, vui vẻ hòa nhập cùng các bạn.'
      ],
      yccdCodes: ['TX4.5', 'TX6.4', 'NN2.1', 'NT5.2']
    },
    preparation: {
      teacherItems: [
        '- Video ngắn tình huống 2 bạn nhỏ tranh giành ô tô đồ chơi và tình huống cùng nhau chia sẻ vui vẻ.',
        '- Bộ tranh đúng / sai về các hành vi ứng xử khi chơi đồ chơi.',
        '- Nhạc bài hát "Ba ngọn nến lung linh" và bài "Tìm bạn thân".',
        '- Bảng quy tắc lớp học có hình ảnh minh họa "Chia sẻ - Chờ đến lượt".'
      ],
      childrenItems: [
        '- Các rổ đồ chơi số lượng ít hơn số trẻ: bộ lắp ghép lego, 2 chiếc ô tô, đất nặn, bút màu.',
        '- Thẻ mặt cười (hành vi đúng) và mặt buồn (hành vi sai) cho mỗi trẻ.'
      ]
    },
    procedure: {
      title: 'III. TIẾN TRÌNH HOẠT ĐỘNG',
      steps: [
        {
          stepNumber: 1,
          stepTitle: 'Bước 1. Khởi động – Kết nối trải nghiệm',
          teacherActivity: [
            '- Cô mở bài hát "Tìm bạn thân", mời trẻ cùng nắm tay nhau thành vòng tròn hát và vận động theo nhạc.',
            '- Cô trò chuyện: "Khi chơi với bạn bè, điều gì làm các con vui nhất?", "Nếu lớp mình chỉ có 1 món đồ chơi mà cả 2 bạn cùng thích thì chúng mình sẽ làm gì?".',
            '- Cô khơi gợi: "Hôm nay cô có một câu chuyện thú vị về góc chơi của lớp chúng mình, các con cùng theo dõi nhé!".'
          ],
          childrenActivity: [
            '- Trẻ hào hứng hát, múa và kết bạn theo lời bài hát.',
            '- Trẻ chia sẻ trải nghiệm: "Con thích chơi xếp hình với bạn An", "Con nhường bạn chơi trước".',
            '- Trẻ chú ý lắng nghe và hướng mắt về màn hình/sân khấu tình huống.'
          ]
        },
        {
          stepNumber: 2,
          stepTitle: 'Bước 2. Khám phá – Trải nghiệm',
          teacherActivity: [
            '- Cô cho trẻ xem video tình huống: Hai bạn cùng kéo mạnh chiếc ô tô màu đỏ và làm xe bị gãy bánh.',
            '- Cô hỏi gợi mở: "Điều gì đã xảy ra với hai bạn nhỏ?", "Vì sao chiếc ô tô lại bị hỏng?", "Nếu là con trong tình huống đó, con sẽ làm như thế nào để cả hai đều được chơi vui?".',
            '- Cô gợi ý cho trẻ thảo luận theo cặp: Lắng nghe ý kiến của bạn bên cạnh và cùng tìm giải pháp.'
          ],
          childrenActivity: [
            '- Trẻ quan sát, bày tỏ cảm xúc tiếc nuối: "Ôi, xe bị hỏng rồi!".',
            '- Trẻ thảo luận sôi nổi theo cặp và giơ tay phát biểu: "Hai bạn tranh giành nhau ạ", "Con sẽ nói: Cậu chơi một lúc rồi cho tớ mượn nhé", "Chúng mình cùng xây đường cho xe chạy chung".'
          ]
        },
        {
          stepNumber: 3,
          stepTitle: 'Bước 3. Chia sẻ – Thảo luận',
          teacherActivity: [
            '- Cô chia trẻ thành các nhóm 4 - 5 trẻ và phát cho mỗi nhóm 1 bức tranh tình huống (tranh chia sẻ đồ chơi và tranh tranh giành xô đẩy).',
            '- Cô giao nhiệm vụ: "Các nhóm thảo luận xem hành vi nào là đúng, hành vi nào chưa đúng và giơ thẻ mặt cười/mặt buồn tương ứng".',
            '- Cô mời đại diện từng nhóm lên chia sẻ và giải thích lý do.',
            '- Cô chuẩn hóa: Chia sẻ là khi chúng mình biết cùng chơi, cho bạn mượn đồ chơi, biết chờ đến lượt và nói lời nhẹ nhàng "Cho tớ chơi cùng với nhé".'
          ],
          childrenActivity: [
            '- Các nhóm quây quần quan sát tranh, trao đổi ý kiến: "Tranh này bạn giật búp bê là sai rồi", "Tranh này hai bạn cùng xếp lâu đài là đúng".',
            '- Đại diện nhóm tự tin giơ thẻ mặt cười và giải thích rõ ràng trước lớp.',
            '- Trẻ lắng nghe cô và ghi nhớ các quy tắc ứng xử văn minh.'
          ]
        },
        {
          stepNumber: 4,
          stepTitle: 'Bước 4. Thực hành – Vận dụng',
          teacherActivity: [
            '- Cô tổ chức hoạt động trải nghiệm nhóm "Xây dựng công viên đồ chơi": Mỗi bàn cô chỉ chuẩn bị 1 bộ khối xây dựng và 2 chiếc xe tải nhỏ.',
            '- Cô giao thử thách: "Các con hãy cùng nhau bàn bạc, phân công ai xây cổng, ai xếp nhà và chia sẻ đồ chơi để hoàn thành công viên nhé!".',
            '- Cô quan sát, hỗ trợ kịp thời khi trẻ gặp khó khăn bằng câu hỏi mở: "Nhóm mình đã phân công thế nào rồi?", "Bạn Minh muốn dùng khối gỗ tròn, con có thể chia sẻ cho bạn không?".'
          ],
          childrenActivity: [
            '- Trẻ cùng nhau thỏa thuận: "Tớ làm đường đi, cậu xếp hàng rào nhé", "Cho tớ mượn khối gỗ màu xanh một lát nhé".',
            '- Trẻ kiên nhẫn chờ đến lượt, phối hợp nhịp nhàng và hoàn thành mô hình công viên đẹp mắt.',
            '- Trẻ vui vẻ bắt tay và khen ngợi sản phẩm của nhóm mình.'
          ]
        },
        {
          stepNumber: 5,
          stepTitle: 'Bước 5. Đánh giá – Kết thúc',
          teacherActivity: [
            '- Cô cùng trẻ đi tham quan sản phẩm công viên của các nhóm.',
            '- Cô hỏi: "Hôm nay con cảm thấy thế nào khi cùng chơi với bạn?", "Nhóm con đã phối hợp chia sẻ ra sao?", "Chiều nay về nhà con sẽ chia sẻ đồ chơi với ai?".',
            '- Cô ghi nhận sự tiến bộ, tinh thần hợp tác và trao tặng huy hiệu "Bé ngoan biết chia sẻ" cho các nhóm.',
            '- Kết thúc: Cả lớp cùng hát bài "Tình bạn thân thiết" trong niềm vui rạng rỡ.'
          ],
          childrenActivity: [
            '- Trẻ tự tin giới thiệu công viên của nhóm mình và khen nhóm bạn.',
            '- Trẻ chia sẻ: "Con thấy rất vui vì cả nhóm cùng làm xong công viên", "Về nhà con sẽ chia sẻ đồ chơi cho em bé".',
            '- Trẻ vui sướng đón nhận huy hiệu và cùng cô hát vang bài hát kết thúc.'
          ]
        }
      ]
    },
    evaluationNotes: [
      '- 100% trẻ hiểu và thực hành được hành vi chia sẻ, nhường nhịn đồ dùng khi làm việc nhóm.',
      '- Trẻ biết dùng lời nói lịch sự để thương lượng và chờ đến lượt.',
      '- Không xảy ra hiện tượng tranh giành, không khí lớp học tích cực và chan hòa tình bạn.'
    ]
  },
  {
    id: 'lesson-003',
    createdAt: '2026-09-01T09:00:00Z',
    updatedAt: '2026-09-01T09:00:00Z',
    schoolName: 'TRƯỜNG MẦM NON TUNG QUA LÌN',
    locationName: 'XÃ DÀO SAN',
    ageGroup: '4-5-tuoi',
    ageGroupLabel: 'Mẫu giáo 4 – 5 tuổi',
    activityType: 'pt-the-chat',
    activityTypeLabel: 'HĐ PT Thể chất',
    planFormat: 'khong-du-an',
    mainTheme: 'Trường mầm non thân yêu',
    subTheme: 'Lớp học vui vẻ của bé',
    lessonName: 'Bật tại chỗ',
    duration: '25 – 30 phút',
    teacherName: 'Cô giáo Nguyễn Phương',
    teachingDate: '10/09/2026',
    integration: 'Âm nhạc (Hát vận động bài "Đoàn tàu nhỏ xíu", "Trường chúng cháu là trường mầm non"); Phát triển ngôn ngữ (Đọc bài đồng dao "Lộn cầu vồng"); Giáo dục kỹ năng sống (Ý thức tập luyện, giữ thăng bằng an toàn)',
    integratedFields: ['Giáo dục âm nhạc', 'Phát triển ngôn ngữ', 'Kỹ năng sống'],
    objectives: {
      title: 'I. Mục tiêu',
      knowledge: [
        '- Trẻ biết bật tại chỗ, chạm đất bằng nửa bàn chân và giữ được thăng bằng. Trẻ biết bật tại chỗ đúng kĩ thuật.'
      ],
      skills: [
        '- Rèn kỹ năng bật nhảy cho trẻ. Phát triển thể lực cho trẻ. Phát triển các nhóm cơ chân, cơ tay, sự khéo léo của cơ thể.'
      ],
      qualities: [
        '- Giáo dục trẻ có ý thức trong giờ học, biết chăm sóc bảo vệ sức khỏe, chịu khó tập thể dục.',
        '- Tự lực: Cố gắng tự thực hiện vận động, biết thử lại khi chưa thực hiện được.',
        '- Tự tin: Mạnh dạn tham gia vận động trước cô và các bạn.',
        '- Trách nhiệm: Có ý thức thực hiện đúng hiệu lệnh và giữ an toàn trong khi tập luyện.'
      ],
      competencies: [
        '- Năng lực giao tiếp: Lắng nghe, hiểu đúng các khẩu lệnh vận động và tự tin trả lời câu hỏi về kỹ thuật bật tại chỗ.',
        '- Năng lực hợp tác: Phối hợp nhịp nhàng cùng bạn trong đội hình hàng dọc, hàng ngang và gắn kết trong trò chơi tập thể.',
        '- Năng lực tự lực: Tự giác thực hiện bài tập, kiên trì tập luyện và nỗ lực giữ thăng bằng an toàn cho cơ thể.',
        '- Năng lực giải quyết vấn đề và sáng tạo: Biết điều chỉnh tư thế, dùng sức nhún chân để bật cao và tiếp đất êm nhẹ, an toàn.',
        '- Năng lực thích ứng: Nhanh nhẹn phản xạ theo nhịp xắc xô và giai điệu âm nhạc, thích ứng tích cực với cường độ vận động.'
      ],
      yccdCodes: ['TC1.1', 'TC2.2', 'TX3.1']
    },
    preparation: {
      teacherItems: [
        '- Đồ dùng của cô: Sân tập rộng rãi, thoáng mát.',
        '- Nhạc bài hát: Trường chúng cháu là trường mầm non, bài Đoàn tàu nhỏ xíu.',
        '- Xắc xô, vạch chuẩn tập luyện sạch sẽ, an toàn.'
      ],
      childrenItems: [
        '- Đồ dùng của trẻ: Trẻ ăn mặc gọn gàng.'
      ],
      parentCoordination: [
        '- Phối hợp cùng phụ huynh chuẩn bị trang phục thể dục thoáng mát, giày mềm vừa chân cho trẻ.',
        '- Khuyến khích phụ huynh cùng trẻ rèn luyện thể dục buổi sáng tại nhà.'
      ]
    },
    procedure: {
      title: 'III. Tiến hành hoạt động',
      steps: [
        {
          stepNumber: 1,
          stepTitle: '1. Khởi động',
          teacherActivity: [
            '- Cô cùng trẻ làm đoàn tàu kết hợp các kiểu đi trên nền nhạc bài : Đoàn tàu nhỏ xíu, cô điều khiển tốc độ đi của trẻ, đi 1 - 2 vòng sau đó đứng thành 2 hàng tập bài tập phát triển chung.'
          ],
          childrenActivity: [
            '- Trẻ làm đoàn tàu và đi kết hợp các kiểu đi',
            '- Trẻ tập theo cô'
          ]
        },
        {
          stepNumber: 2,
          stepTitle: '2. Trải nghiệm',
          teacherActivity: [
            'a. Bài tập phát triển chung',
            'Trẻ tập trên nền nhạc bài: Trường chúng cháu là trường mầm non',
            '- Động tác tay: Hai chân bước rộng bằng vai, tay giơ cao (2 lần x 4 nhịp)',
            '- Động tác chân: Hai tay đưa ra phía trước, đầu gối khuỵu  ( 3 lần x 4 nhịp)',
            '- Động tác bụng: Hai tay lên cao, cúi gập người xuống ( 2 lần x 4 nhịp)',
            '- Động tác bật: Bật tại chỗ ( 3 lần x 4 nhịp)',
            'b. Vận động cơ bản:  Bật tại chỗ',
            '* Sơ đồ tập',
            'Trẻ     *       *         *        *          *          *          *        *',
            '',
            'Trẻ      *        *        *       *        *          *            *         *',
            '- Vận động cơ bản: Bật tại chỗ',
            '- Lần 1: Cô làm mẫu trọn vẹn từ đầu đến cuối',
            '- Lần 2: Cô thực hiện và phân tích động tác cho trẻ'
          ],
          childrenActivity: [
            '- Trẻ tập theo cô',
            '- Trẻ lắng nghe cô hướng dẫn',
            '- Trẻ quan sát cô làm mẫu và lắng nghe cô phân tích động tác'
          ]
        },
        {
          stepNumber: 3,
          stepTitle: '3. Chia sẻ và giải thích',
          teacherActivity: [
            '- Con vừa thực hiện vận động gì? Khi bật con phải làm gì?',
            '- Khi chạm đất con cần làm thế nào để giữ thăng bằng?',
            'Tư thế chuẩn bị: Người đứng thẳng, hai tay chống hông khi có hiệu lệnh bật thì nhún xuống bật thẳng người lên cao, chạm đất bằng nửa bàn chân.',
            '- Cô cho một trẻ lên thực hiện.',
            '- Trẻ lần lượt lên tập.Cho 2 trẻ ở đầu hàng lên tập.',
            '- Cho hai đội thi đua nhau tập ( Trong quá trình trẻ thực hiện cô bao quát sửa sai kịp thời, lưu ý những trẻ chưa thực hiện được. Cô chú ý nhắc trẻ khi trẻ đi phải đứng thẳng người, chạm đất bằng nửa bàn chân )',
            '- Cho 2 trẻ khá lên bật tại chỗ',
            '- Cô vừa cho các con thực hiện vận động gì?'
          ],
          childrenActivity: [
            '- Trẻ trả lời.',
            '- Trẻ lắng nghe',
            '- Trẻ thực hiện.',
            '- Trẻ trả lời.'
          ]
        },
        {
          stepNumber: 4,
          stepTitle: '4. Áp dụng - giải quyết vấn đề',
          teacherActivity: [
            'Trò chơi: Lộn cầu vồng',
            'Hướng dẫn tên trò chơi, cách chơi, luật chơi.',
            '- Cách chơi: Từng cặp trẻ đứng đối mặt nhau, cầm tay nhau rồi vừa đọc bài đồng dao vừa vung tay sang hai bên theo nhịp. Khi đọc đến tiếng cuối cùng, cả hai trẻ cùng chui qua tay nhau về một phía, quay lưng vào nhau, cầm tay hạ xuống dưới tiếp tục đọc, vừa đọc vừa vung tay như lần trước, đến tiếng cuối cùng lại chui qua tay để trỏ về tư thế ban đầu.',
            '- Cho trẻ chơi 3- 4 lần'
          ],
          childrenActivity: [
            '- Trẻ chú ý lắng nghe cô hướng dẫn cách chơi.',
            '- Trẻ chơi 3 - 4 lần.'
          ]
        },
        {
          stepNumber: 5,
          stepTitle: '5. Mở rộng và kết thúc',
          teacherActivity: [
            'Cho trẻ đi lại nhẹ nhàng 1- 2 vòng',
            '- Cô nhận xét, tuyên dương tinh thần cố gắng của trẻ.'
          ],
          childrenActivity: [
            '- Trẻ đi lại nhẹ nhàng 1-2 vòng.'
          ]
        }
      ]
    },
    evaluationNotes: [
      '- 100% trẻ tham gia hào hứng, tự giác tập luyện.',
      '- Đa số trẻ biết nhún gối, bật thẳng người và chạm đất bằng nửa bàn chân, giữ thăng bằng an toàn.',
      '- Trẻ hứng thú chơi trò chơi dân gian Lộn cầu vồng, phối hợp nhịp nhàng cùng bạn.'
    ]
  }
];

// =========================================================================
// HỆ THỐNG DỰ KIẾN CHỦ ĐỀ & CHỦ ĐỀ NHÁNH / TUẦN SỰ KIỆN THEO TỪNG ĐỘ TUỔI
// (Quy tắc bắt buộc: Từng độ tuổi có hệ thống chủ đề độc lập, không dùng chung)
// =========================================================================

export interface SubThemeItem {
  id: string;
  name: string;
  weekName: string;
  duration?: string;
  focusContent: string;
  suggestedActivities?: {
    monMathOrConcept?: string;
    tueDiscovery?: string;
    wedLiteratureOrLang?: string;
    thuArtOrCreation?: string;
    friMusicOrPhysical?: string;
  };
}

export interface MonthThemeItem {
  month: string;
  monthOrder: number; // 9, 10, 11, 12, 1, 2, 3, 4, 5
  mainTheme: string;
  description: string;
  subThemes: SubThemeItem[];
}

export interface AgeThemeFramework {
  ageGroup: AgeGroup;
  ageGroupLabel: string;
  months: MonthThemeItem[];
}

export const THEME_FRAMEWORK_BY_AGE: Record<AgeGroup, AgeThemeFramework> = {
  // -------------------------------------------------------------
  // 0A. NHÀ TRẺ 3 - 12 THÁNG
  // -------------------------------------------------------------
  '3-12-thang': {
    ageGroup: '3-12-thang',
    ageGroupLabel: 'Nhà trẻ 3 – 12 tháng',
    months: [
      {
        month: 'Tháng 9',
        monthOrder: 9,
        mainTheme: 'Bé làm quen cô và góc chơi mềm',
        description: 'Tạo cảm giác an toàn, gắn bó với cô, cảm nhận âm thanh và đồ chơi mềm.',
        subThemes: [
          { id: '3m-t9-w1', name: 'Vòng tay ấm áp của cô giáo', weekName: 'Tuần 1', focusContent: 'Giao tiếp mắt, mỉm cười, nghe giọng hát ru và phản ứng với tên gọi.' },
          { id: '3m-t9-w2', name: 'Đồ chơi phát âm thanh vui tai', weekName: 'Tuần 2', focusContent: 'Nhìn theo xúc xắc, với tay cầm nắm, lẫy và bò tới đồ chơi mềm.' },
        ],
      },
      {
        month: 'Tháng 10',
        monthOrder: 10,
        mainTheme: 'Cơ thể nhỏ xinh của bé',
        description: 'Kích thích đa giác quan và vận động thô – tinh theo mốc tháng tuổi.',
        subThemes: [
          { id: '3m-t10-w1', name: 'Đôi bàn tay, bàn chân xinh', weekName: 'Tuần 1', focusContent: 'Cầm, nắm, thả bóng vải mềm, đạp chân và tập ngồi vững.' },
          { id: '3m-t10-w2', name: 'Bé tập bò, tập đứng vịn an toàn', weekName: 'Tuần 2', focusContent: 'Bò/trườn trên thảm xốp mềm, vịn thanh tập đứng có cô đỡ.' },
        ],
      },
    ],
  },
  // -------------------------------------------------------------
  // 0B. NHÀ TRẺ 12 - 18 THÁNG
  // -------------------------------------------------------------
  '12-18-thang': {
    ageGroup: '12-18-thang',
    ageGroupLabel: 'Nhà trẻ 12 – 18 tháng',
    months: [
      {
        month: 'Tháng 9',
        monthOrder: 9,
        mainTheme: 'Bé và Nhóm lớp thân quen',
        description: 'Làm quen cô giáo, bạn bè, tập đi vững và thao tác với đồ vật quen thuộc.',
        subThemes: [
          { id: '12m-t9-w1', name: 'Bé vui đến lớp cùng cô', weekName: 'Tuần 1', focusContent: 'Vẫy tay chào cô, đi chập chững trên sàn an toàn, nhận biết đồ chơi quen.' },
          { id: '12m-t9-w2', name: 'Quả bóng tròn và khối gỗ xinh', weekName: 'Tuần 2', focusContent: 'Lăn bóng cùng cô, đi mang bóng nhẹ bỏ vào rổ, xếp chồng 2–3 khối.' },
        ],
      },
      {
        month: 'Tháng 10',
        monthOrder: 10,
        mainTheme: 'Bé khỏe mạnh và năng động',
        description: 'Tập đi, bò chui, bước qua vật thấp và giao tiếp bằng từ ngắn 2–4 từ.',
        subThemes: [
          { id: '12m-t10-w1', name: 'Bước chân vui của bé', weekName: 'Tuần 1', focusContent: 'Đi theo đường thẳng, bò qua thảm mềm chui cổng thấp, chơi trò ú òa.' },
          { id: '12m-t10-w2', name: 'Những người thân yêu quanh bé', weekName: 'Tuần 2', focusContent: 'Chỉ ảnh bố mẹ, bắt chước tiếng kêu con vật nuôi, vỗ tay theo nhạc.' },
        ],
      },
    ],
  },
  // -------------------------------------------------------------
  // 1. NHÀ TRẺ 18 - 24 THÁNG
  // -------------------------------------------------------------
  '18-24-thang': {
    ageGroup: '18-24-thang',
    ageGroupLabel: 'Nhà trẻ 18 – 24 tháng',
    months: [
      {
        month: 'Tháng 9',
        monthOrder: 9,
        mainTheme: 'Bé và Nhóm lớp thân yêu',
        description: 'Trẻ làm quen nhóm lớp, cô giáo, bạn bè và đồ chơi gần gũi.',
        subThemes: [
          { id: '18m-t9-w1', name: 'Bé làm quen với cô và nhóm lớp', weekName: 'Tuần 1', focusContent: 'Tập nói tên cô, làm quen đồ chơi góc lớp, chơi cùng cô.' },
          { id: '18m-t9-w2', name: 'Đồ chơi đáng yêu của bé', weekName: 'Tuần 2', focusContent: 'Nhận biết quả bóng tròn, búp bê xinh, xếp khối gỗ màu đỏ.' },
          { id: '18m-t9-w3', name: 'Bạn bè cùng nhóm của bé', weekName: 'Tuần 3', focusContent: 'Nhận biết bạn trai, bạn gái, cùng cô chơi trò chơi quả bóng.' },
          { id: '18m-t9-w4', name: 'Bé vui đón Tết Trung thu', weekName: 'Tuần 4', focusContent: 'Xem đèn ông sao, nghe tiếng trống lân rộn rã, nếm bánh dẻo ngọt.' }
        ]
      },
      {
        month: 'Tháng 10',
        monthOrder: 10,
        mainTheme: 'Bản thân bé xinh',
        description: 'Khám phá cơ thể, các bộ phận, trang phục và đồ dùng của bé.',
        subThemes: [
          { id: '18m-t10-w1', name: 'Khuôn mặt xinh của bé (Mắt, mũi, miệng)', weekName: 'Tuần 1', focusContent: 'Chỉ và gọi tên mắt, mũi, miệng, tai; chơi trò giấu mặt - ú òa.' },
          { id: '18m-t10-w2', name: 'Đôi bàn tay xinh xắn của bé', weekName: 'Tuần 2', focusContent: 'Bàn tay múa hát, vỗ tay hoan hô, tập rửa tay sạch sẽ.' },
          { id: '18m-t10-w3', name: 'Đôi chân nhanh nhẹn của bé', weekName: 'Tuần 3', focusContent: 'Đi theo đường thẳng, bước qua gậy thể dục, xỏ dép xinh.' },
          { id: '18m-t10-w4', name: 'Quần áo và đồ dùng bé thích', weekName: 'Tuần 4', focusContent: 'Nhận biết áo, quần, mũ; tập tự cởi mũ và cất vào ba lô.' }
        ]
      },
      {
        month: 'Tháng 11',
        monthOrder: 11,
        mainTheme: 'Những người thân yêu của bé',
        description: 'Tình cảm với bố mẹ, ông bà, cô giáo và các đồ dùng gia đình.',
        subThemes: [
          { id: '18m-t11-w1', name: 'Bố mẹ yêu quý của bé', weekName: 'Tuần 1', focusContent: 'Nhận biết ảnh bố mẹ, nói lời yêu thương "Con yêu mẹ".' },
          { id: '18m-t11-w2', name: 'Ngôi nhà ấm áp của bé', weekName: 'Tuần 2', focusContent: 'Nhận biết giường ngủ, bàn ghế; xếp chồng khối gỗ làm nhà.' },
          { id: '18m-t11-w3', name: 'Cô giáo như mẹ hiền (Tri ân 20/11)', weekName: 'Tuần 3', focusContent: 'Khoanh tay chào cô, ôm cô, hát tặng cô bài hát ngắn.' },
          { id: '18m-t11-w4', name: 'Đồ dùng ăn uống của bé', weekName: 'Tuần 4', focusContent: 'Nhận biết cái bát, cái thìa, cái cốc; tập tự cầm cốc uống nước.' }
        ]
      },
      {
        month: 'Tháng 12',
        monthOrder: 12,
        mainTheme: 'Những con vật nuôi gần gũi',
        description: 'Khám phá các con vật nuôi trong nhà có 2 chân, 4 chân.',
        subThemes: [
          { id: '18m-t12-w1', name: 'Chú gà con và chú vịt con', weekName: 'Tuần 1', focusContent: 'Bắt chước tiếng kêu "Chiếp chiếp", "Cạp cạp", tập cho gà ăn thóc.' },
          { id: '18m-t12-w2', name: 'Con mèo ngoan và chú chó cún', weekName: 'Tuần 2', focusContent: 'Sờ lông mèo mềm mại, bắt chước "Meo meo", "Gâu gâu".' },
          { id: '18m-t12-w3', name: 'Con cá bơi trong bể nước', weekName: 'Tuần 3', focusContent: 'Quan sát cá vàng bơi lội, vẫy đuôi, làm động tác cá bơi.' },
          { id: '18m-t12-w4', name: 'Bé yêu thương chăm sóc con vật nuôi', weekName: 'Tuần 4', focusContent: 'Vuốt ve thú bông, không trêu chọc con vật, chơi trò bắt chước.' }
        ]
      },
      {
        month: 'Tháng 1',
        monthOrder: 1,
        mainTheme: 'Cây xanh và hoa quả thơm',
        description: 'Trẻ khám phá cây cối, hoa đẹp và các loại quả ngon ngọt.',
        subThemes: [
          { id: '18m-t1-w1', name: 'Cây xanh bóng mát trong sân trường', weekName: 'Tuần 1', focusContent: 'Sờ thân cây, nhặt lá rụng, tưới nước cho chậu cây nhỏ.' },
          { id: '18m-t1-w2', name: 'Bông hoa màu đỏ, bông hoa màu vàng', weekName: 'Tuần 2', focusContent: 'Ngửi mùi thơm của hoa, nhận biết màu đỏ và màu vàng.' },
          { id: '18m-t1-w3', name: 'Quả cam ngọt, quả chuối tiêu thơm', weekName: 'Tuần 3', focusContent: 'Sờ vỏ cam sần, vỏ chuối nhẵn, nếm vị ngọt mát của hoa quả.' },
          { id: '18m-t1-w4', name: 'Bé ăn nhiều rau quả cho cơ thể khỏe mạnh', weekName: 'Tuần 4', focusContent: 'Nhận biết củ cà rốt màu cam, ăn hết suất rau quả ngon miệng.' }
        ]
      },
      {
        month: 'Tháng 2',
        monthOrder: 2,
        mainTheme: 'Ngày Tết và Mùa xuân tươi vui',
        description: 'Không khí đón Tết, hoa đào, bánh chưng và trang phục ngày xuân.',
        subThemes: [
          { id: '18m-t2-w1', name: 'Hoa đào, hoa mai nở rộ đón xuân', weekName: 'Tuần 1', focusContent: 'Chấm màu nước làm cánh hoa đào đỏ thắm mừng xuân.' },
          { id: '18m-t2-w2', name: 'Bánh chưng xanh ngày Tết', weekName: 'Tuần 2', focusContent: 'Xem cô gói bánh chưng, nhận biết màu xanh của lá dong.' },
          { id: '18m-t2-w3', name: 'Bé mặc quần áo mới chúc Tết ông bà', weekName: 'Tuần 3', focusContent: 'Tập khoanh tay nói "Chúc Tết", nhận bao lì xì may mắn.' },
          { id: '18m-t2-w4', name: 'Mùa xuân ấm áp của bé', weekName: 'Tuần 4', focusContent: 'Dạo chơi sân trường ngắm chồi non, hít thở không khí trong lành.' }
        ]
      },
      {
        month: 'Tháng 3',
        monthOrder: 3,
        mainTheme: 'Mẹ, cô giáo và những người yêu thương',
        description: 'Biết ơn tình thương của mẹ và cô giáo nhân ngày 8/3.',
        subThemes: [
          { id: '18m-t3-w1', name: 'Mẹ yêu của bé (Mừng ngày 08/3)', weekName: 'Tuần 1', focusContent: 'Dán hoa tặng mẹ, thơm má mẹ, hát "Mẹ yêu không nào".' },
          { id: '18m-t3-w2', name: 'Cô giáo chăm sóc bé từng ngày', weekName: 'Tuần 2', focusContent: 'Xem cô cho ăn, dỗ bé ngủ, biết ôm cô thể hiện tình cảm.' },
          { id: '18m-t3-w3', name: 'Bà ngoại hiền từ của bé', weekName: 'Tuần 3', focusContent: 'Nghe bà ru ngủ, kể chuyện cổ tích, vuốt tóc bà.' },
          { id: '18m-t3-w4', name: 'Những hành động bé ngoan biết yêu thương', weekName: 'Tuần 4', focusContent: 'Biết chia kẹo cho bạn, vỗ về khi bạn khóc, nhường đồ chơi.' }
        ]
      },
      {
        month: 'Tháng 4',
        monthOrder: 4,
        mainTheme: 'Phương tiện giao thông quen thuộc',
        description: 'Nhận biết các loại xe, âm thanh còi xe và an toàn khi ngồi trên xe.',
        subThemes: [
          { id: '18m-t4-w1', name: 'Xe đạp, xe máy của bố mẹ', weekName: 'Tuần 1', focusContent: 'Nhận biết bánh xe tròn, còi kêu "Kính coong", "Bíp bíp", đội mũ bảo hiểm.' },
          { id: '18m-t4-w2', name: 'Chiếc ô tô chở khách và xe buýt', weekName: 'Tuần 2', focusContent: 'Lái ô tô đồ chơi, ngồi ngay ngắn trên xe không thò tay ra ngoài.' },
          { id: '18m-t4-w3', name: 'Đoàn tàu hỏa xình xịch', weekName: 'Tuần 3', focusContent: 'Chơi xếp hàng làm đoàn tàu nối đuôi nhau đi trong sân lớp.' },
          { id: '18m-t4-w4', name: 'Chiếc máy bay bay trên bầu trời', weekName: 'Tuần 4', focusContent: 'Dang hai tay làm cánh máy bay bay, bắt chước tiếng "Ù ù".' }
        ]
      },
      {
        month: 'Tháng 5',
        monthOrder: 5,
        mainTheme: 'Mùa hè rực rỡ và Bé lớn khôn',
        description: 'Thời tiết mùa hè, nghịch nước mát và chuẩn bị lên lớp 24-36 tháng.',
        subThemes: [
          { id: '18m-t5-w1', name: 'Nắng ấm mùa hè và nước mát', weekName: 'Tuần 1', focusContent: 'Chơi trò chơi với nước, thả bóng nổi, rửa tay mát mẻ.' },
          { id: '18m-t5-w2', name: 'Trang phục mùa hè thoáng mát', weekName: 'Tuần 2', focusContent: 'Mặc áo cộc, đội mũ rộng vành, uống nhiều nước lọc mát.' },
          { id: '18m-t5-w3', name: 'Bé yêu Bác Hồ kính yêu', weekName: 'Tuần 3', focusContent: 'Xem ảnh Bác Hồ bế em bé, ngắm cờ đỏ sao vàng.' },
          { id: '18m-t5-w4', name: 'Bé lớn lên và chuẩn bị lên lớp mới', weekName: 'Tuần 4', focusContent: 'Biểu diễn văn nghệ tổng kết, tự tin tạm biệt nhóm trẻ 18 tháng.' }
        ]
      }
    ]
  },

  // -------------------------------------------------------------
  // 2. NHÀ TRẺ 24 - 36 THÁNG
  // -------------------------------------------------------------
  '24-36-thang': {
    ageGroup: '24-36-thang',
    ageGroupLabel: 'Nhà trẻ 24 – 36 tháng',
    months: [
      {
        month: 'Tháng 9',
        monthOrder: 9,
        mainTheme: 'Trường mầm non và nhóm lớp thân yêu của bé',
        description: 'Làm quen cô giáo, bạn bè, đồ dùng đồ chơi và nền nếp sinh hoạt.',
        subThemes: [
          { id: '24m-t9-w1', name: 'Bé làm quen với trường mầm non và cô giáo', weekName: 'Tuần 1', focusContent: 'Tập nói tên cô, tên lớp, khoanh tay chào cô và bố mẹ.' },
          { id: '24m-t9-w2', name: 'Đồ dùng, đồ chơi và các góc chơi của bé', weekName: 'Tuần 2', focusContent: 'Nhận biết góc búp bê, góc xếp hình, đồ chơi màu đỏ - vàng.' },
          { id: '24m-t9-w3', name: 'Các bạn thân thiện trong nhóm lớp bé', weekName: 'Tuần 3', focusContent: 'Chơi cạnh bạn, cùng chuyền bóng, không tranh giành đồ chơi.' },
          { id: '24m-t9-w4', name: 'Tết Trung thu rộn ràng của bé', weekName: 'Tuần 4', focusContent: 'Rước đèn ông sao, xem múa lân, cùng bạn phá cỗ Trung thu.' }
        ]
      },
      {
        month: 'Tháng 10',
        monthOrder: 10,
        mainTheme: 'Bản thân bé và các giác quan kỳ diệu',
        description: 'Nhận biết cơ thể, các giác quan, đồ dùng vệ sinh và dinh dưỡng.',
        subThemes: [
          { id: '24m-t10-w1', name: 'Tôi là ai? (Bé trai – Bé gái đáng yêu)', weekName: 'Tuần 1', focusContent: 'Nói được tên mình, giới thiệu mình là bé trai hay bé gái.' },
          { id: '24m-t10-w2', name: 'Các bộ phận trên cơ thể bé (Đầu, mình, tay, chân)', weekName: 'Tuần 2', focusContent: 'Chỉ và nói tên các bộ phận cơ thể; tập các động tác phát triển thể lực.' },
          { id: '24m-t10-w3', name: 'Các giác quan kỳ diệu (Mắt nhìn, tai nghe, mũi ngửi, lưỡi nếm)', weekName: 'Tuần 3', focusContent: 'Trải nghiệm nếm vị ngọt, ngửi hương thơm, lắng nghe tiếng chuông reo.' },
          { id: '24m-t10-w4', name: 'Đồ dùng cá nhân và kỹ năng tự phục vụ', weekName: 'Tuần 4', focusContent: 'Tự xúc cơm ăn, tập rửa tay 6 bước, nhận biết khăn mặt và cốc riêng.' }
        ]
      },
      {
        month: 'Tháng 11',
        monthOrder: 11,
        mainTheme: 'Gia đình ấm áp và Ngày hội Tri ân',
        description: 'Tình cảm gia đình, ngôi nhà bé ở, đồ dùng gia đình và tri ân cô giáo 20/11.',
        subThemes: [
          { id: '24m-t11-w1', name: 'Những người thân yêu trong gia đình bé', weekName: 'Tuần 1', focusContent: 'Kể về bố, mẹ, ông, bà; thể hiện cử chỉ yêu thương ôm thơm bố mẹ.' },
          { id: '24m-t11-w2', name: 'Ngôi nhà xinh xắn của gia đình bé', weekName: 'Tuần 2', focusContent: 'Xếp hình ngôi nhà, nhận biết cửa ra vào, mái nhà màu đỏ.' },
          { id: '24m-t11-w3', name: 'Cô giáo mầm non - Người mẹ hiền thứ hai (20/11)', weekName: 'Tuần 3', focusContent: 'Dán hoa tặng cô, hát bài hát "Cô và mẹ", lễ phép chào hỏi cô.' },
          { id: '24m-t11-w4', name: 'Đồ dùng gia đình quen thuộc (Bát, đĩa, thìa, cốc, quạt mát)', weekName: 'Tuần 4', focusContent: 'Phân biệt đồ dùng để ăn và đồ dùng để uống, giữ gìn đồ dùng cẩn thận.' }
        ]
      },
      {
        month: 'Tháng 12',
        monthOrder: 12,
        mainTheme: 'Thế giới Động vật đáng yêu quanh bé',
        description: 'Khám phá các con vật nuôi trong nhà, vật sống dưới nước, tiếng kêu và thức ăn.',
        subThemes: [
          { id: '24m-t12-w1', name: 'Những con vật nuôi có 2 chân trong gia đình (Gà, vịt, ngan)', weekName: 'Tuần 1', focusContent: 'Quan sát con gà trống, gà con, vịt con; tập bắt chước tiếng gáy ò ó o.' },
          { id: '24m-t12-w2', name: 'Những con vật nuôi 4 chân thân thiết (Chó cún, mèo con, lợn con)', weekName: 'Tuần 2', focusContent: 'Nhận biết đặc điểm nổi bật, tập vận động bò như mèo, chạy nhảy như cún.' },
          { id: '24m-t12-w3', name: 'Những chú cá tôm bơi lội dưới nước', weekName: 'Tuần 3', focusContent: 'Xem cá cảnh bơi, bắt chước động tác cá uốn lượn vẫy đuôi.' },
          { id: '24m-t12-w4', name: 'Bé biết yêu quý và bảo vệ các con vật', weekName: 'Tuần 4', focusContent: 'Cho vật nuôi ăn, không trêu chọc chó mèo, hát bài hát về muôn loài.' }
        ]
      },
      {
        month: 'Tháng 1',
        monthOrder: 1,
        mainTheme: 'Cây xanh, rau củ và những quả ngọt',
        description: 'Khám phá thiên nhiên, cây cối sân trường, các loại quả ngọt và rau củ bổ dưỡng.',
        subThemes: [
          { id: '24m-t1-w1', name: 'Cây xanh và bóng mát trong vườn trường', weekName: 'Tuần 1', focusContent: 'Khám phá thân cây to, lá cây xanh, nhặt lá vàng làm đồ chơi.' },
          { id: '24m-t1-w2', name: 'Những bông hoa rực rỡ sắc màu', weekName: 'Tuần 2', focusContent: 'Nhận biết hoa hồng, hoa cúc; phân biệt màu đỏ, vàng, xanh.' },
          { id: '24m-t1-w3', name: 'Các loại quả thơm ngon (Quả cam, quả chuối, quả dưa hấu)', weekName: 'Tuần 3', focusContent: 'Khám phá hình dáng tròn - dài, sờ vỏ, nếm vị quả ngọt thơm.' },
          { id: '24m-t1-w4', name: 'Các loại rau củ bé ăn hằng ngày', weekName: 'Tuần 4', focusContent: 'Nhận biết củ cà rốt, bắp cải xanh; ăn hết suất rau trong bữa cơm.' }
        ]
      },
      {
        month: 'Tháng 2',
        monthOrder: 2,
        mainTheme: 'Tết Nguyên đán và Mùa xuân ấm áp',
        description: 'Phong tục ngày Tết cổ truyền, trang trí hoa đào hoa mai, chúc Tết sum vầy.',
        subThemes: [
          { id: '24m-t2-w1', name: 'Hoa đào, hoa mai khoe sắc đón Tết', weekName: 'Tuần 1', focusContent: 'Tô màu hoa đào, dán hoa mai vàng trang trí lớp học.' },
          { id: '24m-t2-w2', name: 'Bánh chưng xanh và mâm ngũ quả ngày Tết', weekName: 'Tuần 2', focusContent: 'Tập gói bánh chưng bằng lá xanh, bày mâm quả tròn đẹp.' },
          { id: '24m-t2-w3', name: 'Bé vui đón Tết sum vầy cùng gia đình', weekName: 'Tuần 3', focusContent: 'Khoanh tay chúc Tết ông bà, cha mẹ; mặc quần áo mới rực rỡ.' },
          { id: '24m-t2-w4', name: 'Mùa xuân tươi đẹp và lễ hội quê hương', weekName: 'Tuần 4', focusContent: 'Chơi trò chơi dân gian ném bóng vào rổ, đi dạo ngắm cảnh xuân.' }
        ]
      },
      {
        month: 'Tháng 3',
        monthOrder: 3,
        mainTheme: 'Mẹ, bà và cô giáo kính yêu',
        description: 'Tri ân ngày 8/3, lòng hiếu thảo với bà, mẹ và tình cảm gắn bó với cô giáo.',
        subThemes: [
          { id: '24m-t3-w1', name: 'Ngày hội 08/3 - Bé tặng hoa mẹ và bà', weekName: 'Tuần 1', focusContent: 'Dán thiệp trái tim tặng mẹ, nói lời yêu thương "Con yêu mẹ nhiều".' },
          { id: '24m-t3-w2', name: 'Bàn tay mẹ chăm sóc bé yêu', weekName: 'Tuần 2', focusContent: 'Trò chuyện về công việc nấu cơm, giặt áo của mẹ; tập giúp mẹ cất dép.' },
          { id: '24m-t3-w3', name: 'Bà ngoại hiền từ và câu chuyện cổ tích', weekName: 'Tuần 3', focusContent: 'Nghe bà kể chuyện, bóp tay cho bà, hát bài cháu yêu bà.' },
          { id: '24m-t3-w4', name: 'Cô giáo dạy bé điều hay lẽ phải', weekName: 'Tuần 4', focusContent: 'Lắng nghe lời cô dạy, biết nói lời cảm ơn, xin lỗi và nhường nhịn bạn.' }
        ]
      },
      {
        month: 'Tháng 4',
        monthOrder: 4,
        mainTheme: 'Phương tiện giao thông và Luật lệ an toàn',
        description: 'Phương tiện đường bộ, đường sắt, đường thủy, hàng không và an toàn giao thông.',
        subThemes: [
          { id: '24m-t4-w1', name: 'Phương tiện giao thông đường bộ (Xe máy, xe đạp, ô tô)', weekName: 'Tuần 1', focusContent: 'Nhận biết tiếng còi xe, đội mũ bảo hiểm khi ngồi xe máy.' },
          { id: '24m-t4-w2', name: 'Đoàn tàu hỏa dài xình xịch', weekName: 'Tuần 2', focusContent: 'Chơi trò đoàn tàu chuyển bánh, giữ khoảng cách an toàn với đường ray.' },
          { id: '24m-t4-w3', name: 'Tàu thủy, thuyền buồm lướt sóng trên mặt nước', weekName: 'Tuần 3', focusContent: 'Gấp thuyền giấy thả nổi trên nước, mặc áo phao khi đi thuyền.' },
          { id: '24m-t4-w4', name: 'Máy bay bay vút trên bầu trời xanh', weekName: 'Tuần 4', focusContent: 'Dang cánh tay làm phi công bay lượn, quan sát bầu trời.' }
        ]
      },
      {
        month: 'Tháng 5',
        monthOrder: 5,
        mainTheme: 'Bác Hồ kính yêu – Mùa hè tươi vui – Bé lên mẫu giáo',
        description: 'Kính yêu Bác Hồ, vui đón mùa hè và chuẩn bị tâm thế bước vào lớp Mẫu giáo bé 3-4T.',
        subThemes: [
          { id: '24m-t5-w1', name: 'Bác Hồ kính yêu của các cháu thiếu nhi', weekName: 'Tuần 1', focusContent: 'Xem tranh ảnh Bác Hồ với các cháu, hát bài "Nhớ ơn Bác".' },
          { id: '24m-t5-w2', name: 'Mùa hè rực rỡ và các trò chơi với nước, cát', weekName: 'Tuần 2', focusContent: 'Chơi đong nước, xúc cát tạo hình, mặc quần áo mùa hè mát mẻ.' },
          { id: '24m-t5-w3', name: 'Tham quan lớp Mẫu giáo bé 3 – 4 tuổi', weekName: 'Tuần 3', focusContent: 'Sang thăm lớp Mẫu giáo 3-4 tuổi, làm quen các góc đồ chơi mới.' },
          { id: '24m-t5-w4', name: 'Tạm biệt nhóm trẻ - Bé tự tin lên lớp Mẫu giáo', weekName: 'Tuần 4', focusContent: 'Biểu diễn văn nghệ tổng kết năm học, tự hào nhận chứng chỉ bé chăm ngoan.' }
        ]
      }
    ]
  },

  // -------------------------------------------------------------
  // 3. MẪU GIÁO BÉ 3 - 4 TUỔI
  // -------------------------------------------------------------
  '3-4-tuoi': {
    ageGroup: '3-4-tuoi',
    ageGroupLabel: 'Mẫu giáo bé 3 – 4 tuổi',
    months: [
      {
        month: 'Tháng 9',
        monthOrder: 9,
        mainTheme: 'Trường mầm non thân yêu của bé',
        description: 'Trẻ khám phá trường, lớp học, các góc chơi, bạn bè và Tết Trung thu.',
        subThemes: [
          { id: '34y-t9-w1', name: 'Trường mầm non thân yêu của bé', weekName: 'Tuần 1', focusContent: 'Nhận biết tên trường, khuôn viên, sân chơi và các cô bác trong trường.' },
          { id: '34y-t9-w2', name: 'Lớp học của bé và các góc hoạt động', weekName: 'Tuần 2', focusContent: 'Nhận biết các góc chơi (xây dựng, phân vai, tạo hình, sách) và nội quy lớp.' },
          { id: '34y-t9-w3', name: 'Đồ dùng đồ chơi và những người bạn mới', weekName: 'Tuần 3', focusContent: 'Biết chia sẻ đồ chơi, cùng bạn xếp tháp, rèn luyện thói quen chào hỏi.' },
          { id: '34y-t9-w4', name: 'Ngày hội Tết Trung thu rộn rã của bé', weekName: 'Tuần 4', focusContent: 'Làm lồng đèn ngôi sao, rước đèn, phá cỗ Trung thu và xem múa lân.' }
        ]
      },
      {
        month: 'Tháng 10',
        monthOrder: 10,
        mainTheme: 'Bản thân bé và các giác quan kỳ diệu',
        description: 'Tìm hiểu về bản thân, các bộ phận, giác quan, cảm xúc và tự bảo vệ an toàn.',
        subThemes: [
          { id: '34y-t10-w1', name: 'Tôi là ai? (Bé trai kháu khỉnh – Bé gái xinh xắn)', weekName: 'Tuần 1', focusContent: 'Nhận biết giới tính, sở thích cá nhân, tên tuổi và ngày sinh nhật.' },
          { id: '34y-t10-w2', name: 'Cơ thể của tôi và các bộ phận quan trọng', weekName: 'Tuần 2', focusContent: 'Nhận biết chức năng của đầu, mình, tay, chân; tập thể dục phát triển cơ thể.' },
          { id: '34y-t10-w3', name: 'Các giác quan kỳ diệu giúp bé khám phá thế giới', weekName: 'Tuần 3', focusContent: 'Thị giác, thính giác, khứu giác, vị giác, xúc giác; phân biệt to - nhỏ, màu sắc.' },
          { id: '34y-t10-w4', name: 'Đồ dùng cá nhân, vệ sinh và an toàn cho bé', weekName: 'Tuần 4', focusContent: 'Rửa tay 6 bước, đánh răng, tránh xa vật sắc nhọn và ổ điện nguy hiểm.' }
        ]
      },
      {
        month: 'Tháng 11',
        monthOrder: 11,
        mainTheme: 'Gia đình thân yêu và Ngôi nhà của bé',
        description: 'Tình cảm gia đình, các thế hệ, ngôi nhà, đồ dùng và tri ân cô giáo 20/11.',
        subThemes: [
          { id: '34y-t11-w1', name: 'Gia đình thân yêu của bé (Bố, mẹ, anh chị em)', weekName: 'Tuần 1', focusContent: 'Kể về các thành viên, công việc của bố mẹ, tình cảm yêu thương trong nhà.' },
          { id: '34y-t11-w2', name: 'Ngôi nhà ấm áp của gia đình bé', weekName: 'Tuần 2', focusContent: 'Địa chỉ nhà bé, các kiểu nhà (nhà tầng, nhà ngói), giữ gìn nhà cửa sạch đẹp.' },
          { id: '34y-t11-w3', name: 'Ngày hội 20/11 - Tri ân cô giáo như mẹ hiền', weekName: 'Tuần 3', focusContent: 'Làm thiệp chúc mừng 20/11, hát múa tri ân, kính trọng và vâng lời cô giáo.' },
          { id: '34y-t11-w4', name: 'Đồ dùng tiện ích trong gia đình bé', weekName: 'Tuần 4', focusContent: 'Phân loại đồ dùng để ăn, uống, nấu nướng; sử dụng đồ dùng an toàn, cẩn thận.' }
        ]
      },
      {
        month: 'Tháng 12',
        monthOrder: 12,
        mainTheme: 'Thế giới Nghề nghiệp quen thuộc',
        description: 'Tìm hiểu các nghề sản xuất, dịch vụ, y tế, xây dựng và chú bộ đội.',
        subThemes: [
          { id: '34y-t12-w1', name: 'Bác nông dân chăm chỉ cấy lúa trồng trọt', weekName: 'Tuần 1', focusContent: 'Tìm hiểu công việc làm ra hạt gạo, củ khoai; quý trọng thức ăn hằng ngày.' },
          { id: '34y-t12-w2', name: 'Bác sĩ và y tá chăm sóc sức khỏe cho bé', weekName: 'Tuần 2', focusContent: 'Khám phá dụng cụ y tế (ống nghe, nhiệt kế), không sợ khi đi khám bệnh.' },
          { id: '34y-t12-w3', name: 'Chú bộ đội dũng cảm bảo vệ Tổ quốc (22/12)', weekName: 'Tuần 3', focusContent: 'Trang phục chú bộ đội, tập diễu hành, hát vang bài ca người lính.' },
          { id: '34y-t12-w4', name: 'Cô thợ may, chú thợ xây và các nghề quen thuộc', weekName: 'Tuần 4', focusContent: 'Tìm hiểu nghề xây nhà, nghề may áo ấm; quý trọng mọi người lao động.' }
        ]
      },
      {
        month: 'Tháng 1',
        monthOrder: 1,
        mainTheme: 'Thế giới Động vật muôn màu',
        description: 'Khám phá các loài động vật nuôi, động vật hoang dã, động vật sống dưới nước.',
        subThemes: [
          { id: '34y-t1-w1', name: 'Động vật nuôi trong gia đình (Gia súc, gia cầm)', weekName: 'Tuần 1', focusContent: 'Đặc điểm, tiếng kêu, thức ăn và ích lợi của gà, vịt, chó, mèo, lợn, bò.' },
          { id: '34y-t1-w2', name: 'Động vật sống trong rừng (Voi, khỉ, gấu, hươu cao cổ)', weekName: 'Tuần 2', focusContent: 'Khám phá cuộc sống muôn loài trong rừng, vận động mô phỏng dáng đi của thú.' },
          { id: '34y-t1-w3', name: 'Động vật sống dưới nước (Cá, tôm, cua, rùa biển)', weekName: 'Tuần 3', focusContent: 'Quan sát cá bơi, cua bò ngang; giữ gìn nguồn nước sạch cho động vật.' },
          { id: '34y-t1-w4', name: 'Chim và các loài côn trùng có ích', weekName: 'Tuần 4', focusContent: 'Chim hót véo von, chú ong chăm chỉ hút mật, bướm bay lượn trên hoa.' }
        ]
      },
      {
        month: 'Tháng 2',
        monthOrder: 2,
        mainTheme: 'Tết Nguyên đán và Mùa xuân tươi đẹp',
        description: 'Phong tục đón Tết cổ truyền, hoa lá mùa xuân và các món ăn truyền thống.',
        subThemes: [
          { id: '34y-t2-w1', name: 'Cảnh sắc Mùa xuân và hoa đào hoa mai', weekName: 'Tuần 1', focusContent: 'Cây cối đâm chồi nảy lộc, vẽ tranh hoa đào đỏ thắm đón xuân sang.' },
          { id: '34y-t2-w2', name: 'Phong tục ngày Tết cổ truyền (Gói bánh chưng, mâm ngũ quả)', weekName: 'Tuần 2', focusContent: 'Tập gói bánh chưng, xếp mâm ngũ quả ngày Tết, tìm hiểu ý nghĩa ngày Tết.' },
          { id: '34y-t2-w3', name: 'Bé chúc Tết ông bà và sum vầy gia đình', weekName: 'Tuần 3', focusContent: 'Học câu chúc Tết hay, nhận phong bao lì xì đỏ, lễ phép cảm ơn người lớn.' },
          { id: '34y-t2-w4', name: 'Lễ hội mùa xuân và các trò chơi dân gian', weekName: 'Tuần 4', focusContent: 'Chơi kéo co, nhảy bao bố, ném còn, hát các làn điệu dân ca mùa xuân.' }
        ]
      },
      {
        month: 'Tháng 3',
        monthOrder: 3,
        mainTheme: 'Thế giới Thực vật và Ngày hội của Bà, Mẹ, Cô giáo',
        description: 'Tìm hiểu cây xanh, các loài hoa, rau củ quả và tri ân ngày 8/3.',
        subThemes: [
          { id: '34y-t3-w1', name: 'Ngày hội 08/3 - Bé làm quà tặng bà, mẹ và cô', weekName: 'Tuần 1', focusContent: 'Làm bưu thiếp gắn hoa, hát múa chúc mừng bà, mẹ, cô giáo ngày 8/3.' },
          { id: '34y-t3-w2', name: 'Cây xanh và ích lợi của cây đối với đời sống', weekName: 'Tuần 2', focusContent: 'Các bộ phận của cây (rễ, thân, cành, lá), cây cho bóng mát và quả ngọt.' },
          { id: '34y-t3-w3', name: 'Những bông hoa tươi khoe sắc thắm', weekName: 'Tuần 3', focusContent: 'Tìm hiểu hoa hồng, hoa cúc, hoa sen; đếm và phân loại hoa theo màu sắc.' },
          { id: '34y-t3-w4', name: 'Các loại rau, củ, quả bổ dưỡng cho sức khỏe', weekName: 'Tuần 4', focusContent: 'Nhận biết rau ăn lá, củ cà rốt, quả dưa hấu; ăn đầy đủ rau củ để lớn nhanh.' }
        ]
      },
      {
        month: 'Tháng 4',
        monthOrder: 4,
        mainTheme: 'Giao thông và Quy tắc an toàn giao thông',
        description: 'Phương tiện đường bộ, đường thủy, đường sắt, hàng không và luật giao thông.',
        subThemes: [
          { id: '34y-t4-w1', name: 'Phương tiện giao thông đường bộ (Xe máy, xe đạp, ô tô, xe buýt)', weekName: 'Tuần 1', focusContent: 'Đặc điểm, tiếng còi xe, đội mũ bảo hiểm khi đi xe máy, ngồi ngay ngắn.' },
          { id: '34y-t4-w2', name: 'Phương tiện đường sắt và đường thủy (Tàu hỏa, tàu thủy, thuyền)', weekName: 'Tuần 2', focusContent: 'Đoàn tàu hỏa chạy trên đường ray, tàu thủy trên sông biển, mặc áo phao.' },
          { id: '34y-t4-w3', name: 'Phương tiện giao thông hàng không (Máy bay, khinh khí cầu, trực thăng)', weekName: 'Tuần 3', focusContent: 'Máy bay chở khách trên bầu trời, trực thăng cứu hộ, làm máy bay giấy.' },
          { id: '34y-t4-w4', name: 'Bé học luật an toàn giao thông và biển báo cơ bản', weekName: 'Tuần 4', focusContent: 'Tín hiệu đèn giao thông (Đỏ dừng, xanh đi, vàng chậm lại), đi trên vỉa hè.' }
        ]
      },
      {
        month: 'Tháng 5',
        monthOrder: 5,
        mainTheme: 'Bác Hồ kính yêu – Quê hương đất nước – Mùa hè của bé',
        description: 'Tìm hiểu về Bác Hồ, danh lam thắng cảnh quê hương và tạm biệt lớp Mầm.',
        subThemes: [
          { id: '34y-t5-w1', name: 'Bác Hồ kính yêu với các cháu thiếu nhi', weekName: 'Tuần 1', focusContent: 'Xem hình ảnh Lăng Bác Hồ, nhà sàn Bác Hồ, hát múa mừng sinh nhật Bác 19/5.' },
          { id: '34y-t5-w2', name: 'Quê hương đất nước Việt Nam tươi đẹp', weekName: 'Tuần 2', focusContent: 'Khám phá phong cảnh bản làng quê em, ruộng bậc thang, lá cờ Tổ quốc.' },
          { id: '34y-t5-w3', name: 'Mùa hè rực rỡ và những hiện tượng tự nhiên kỳ thú', weekName: 'Tuần 3', focusContent: 'Nắng ấm, mưa rào, cầu vồng 7 sắc; kỹ năng tránh nắng, uống đủ nước.' },
          { id: '34y-t5-w4', name: 'Tạm biệt lớp Mầm – Bé tự tin lên lớp Chồi 4-5 tuổi', weekName: 'Tuần 4', focusContent: 'Liên hoan tổng kết năm học, trưng bày sản phẩm tạo hình, đón hè vui khỏe.' }
        ]
      }
    ]
  },

  // -------------------------------------------------------------
  // 4. MẪU GIÁO NHỠ 4 - 5 TUỔI
  // -------------------------------------------------------------
  '4-5-tuoi': {
    ageGroup: '4-5-tuoi',
    ageGroupLabel: 'Mẫu giáo nhỡ 4 – 5 tuổi',
    months: [
      {
        month: 'Tháng 9',
        monthOrder: 9,
        mainTheme: 'Trường Mầm Non hạnh phúc của bé',
        description: 'Khám phá trường mầm non, các góc STEAM, bạn bè hợp tác và Tết Trung thu.',
        subThemes: [
          { id: '45y-t9-w1', name: 'Trường mầm non thân thiện và xanh - sạch - đẹp', weekName: 'Tuần 1', focusContent: 'Khám phá các khu vực trong trường, vai trò của cán bộ giáo viên nhân viên.' },
          { id: '45y-t9-w2', name: 'Lớp học vui vẻ và các góc hoạt động trải nghiệm', weekName: 'Tuần 2', focusContent: 'Thỏa thuận quy ước góc chơi, tham gia xây dựng góc mở, đếm đồ dùng phạm vi 5.' },
          { id: '45y-t9-w3', name: 'Tình bạn thân thiết và kỹ năng hợp tác chia sẻ', weekName: 'Tuần 3', focusContent: 'Rèn luyện 4 phẩm chất: Yêu thương, Tôn trọng, Trung thực, Trách nhiệm trong vui chơi.' },
          { id: '45y-t9-w4', name: 'Lễ hội Tết Trung thu rực rỡ sắc màu', weekName: 'Tuần 4', focusContent: 'Làm đèn lồng sáng tạo từ vật liệu tái chế, biểu diễn múa lân, bày mâm cỗ.' }
        ]
      },
      {
        month: 'Tháng 10',
        monthOrder: 10,
        mainTheme: 'Bản thân – Cơ thể và Lối sống lành mạnh',
        description: 'Tìm hiểu cơ thể, các giác quan, dinh dưỡng, an toàn và cảm xúc cá nhân.',
        subThemes: [
          { id: '45y-t10-w1', name: 'Tôi lớn lên từng ngày (Đặc điểm cơ thể, sở thích cá nhân)', weekName: 'Tuần 1', focusContent: 'Khám phá sự phát triển cơ thể, so sánh chiều cao cân nặng, nhận biết bản thân.' },
          { id: '45y-t10-w2', name: 'Các giác quan kỳ diệu và cách bảo vệ giác quan', weekName: 'Tuần 2', focusContent: 'Thí nghiệm phân biệt âm thanh, mùi vị, bề mặt; giữ gìn vệ sinh mắt, tai, mũi.' },
          { id: '45y-t10-w3', name: 'Dinh dưỡng 4 nhóm thực phẩm và sức khỏe vàng', weekName: 'Tuần 3', focusContent: 'Chất đạm, béo, bột đường, vitamin; ăn uống cân đối, thói quen rửa tay đúng cách.' },
          { id: '45y-t10-w4', name: 'Kỹ năng tự bảo vệ an toàn và phòng tránh tai nạn thương tích', weekName: 'Tuần 4', focusContent: 'Quy tắc 5 ngón tay phòng chống xâm hại, kỹ năng thoát hiểm cơ bản khi có cháy.' }
        ]
      },
      {
        month: 'Tháng 11',
        monthOrder: 11,
        mainTheme: 'Gia đình hạnh phúc và Nghề giáo cao quý',
        description: 'Gia đình lớn, các thế hệ, ngôi nhà tiện nghi, đồ dùng gia đình và tri ân 20/11.',
        subThemes: [
          { id: '45y-t11-w1', name: 'Tổ ấm gia đình yêu thương và các thế hệ trong nhà', weekName: 'Tuần 1', focusContent: 'Cây gia phả, phân biệt gia đình hạt nhân và gia đình nhiều thế hệ, lòng hiếu thảo.' },
          { id: '45y-t11-w2', name: 'Ngôi nhà xinh và các đồ dùng tiện ích gia đình', weekName: 'Tuần 2', focusContent: 'Thiết kế mô hình ngôi nhà hiện đại, phân loại đồ điện tử gia dụng an toàn.' },
          { id: '45y-t11-w3', name: 'Ngày hội 20/11 - Tri ân và tôn vinh Nhà giáo Việt Nam', weekName: 'Tuần 3', focusContent: 'Tự tay làm bưu thiếp 3D, cắm hoa nghệ thuật tặng cô, biểu diễn văn nghệ tri ân.' },
          { id: '45y-t11-w4', name: 'Nhu cầu của gia đình và quy tắc sinh hoạt văn minh', weekName: 'Tuần 4', focusContent: 'Tiết kiệm điện nước trong gia đình, cùng bố mẹ dọn dẹp nhà cửa gọn gàng.' }
        ]
      },
      {
        month: 'Tháng 12',
        monthOrder: 12,
        mainTheme: 'Thế giới Nghề nghiệp trong xã hội',
        description: 'Khám phá các ngành nghề sản xuất, dịch vụ, y tế, chú bộ đội và công an.',
        subThemes: [
          { id: '45y-t12-w1', name: 'Nghề sản xuất nông - lâm - thủy sản truyền thống', weekName: 'Tuần 1', focusContent: 'Tìm hiểu quy trình trồng lúa nước, đánh bắt cá, làm vườn; quý trọng sức lao động.' },
          { id: '45y-t12-w2', name: 'Nghề dịch vụ, giao thông và thương mại', weekName: 'Tuần 2', focusContent: 'Bác tài xế, cô nhân viên siêu thị, đầu bếp tài hoa; thực hành kỹ năng mua sắm.' },
          { id: '45y-t12-w3', name: 'Chú bộ đội và Công an nhân dân dũng cảm (22/12)', weekName: 'Tuần 3', focusContent: 'Tìm hiểu các quân binh chủng (Hải quân, Lục quân, Không quân), tập điều lệnh nhí.' },
          { id: '45y-t12-w4', name: 'Nghề thủ công mỹ nghệ truyền thống và ước mơ nghề nghiệp', weekName: 'Tuần 4', focusContent: 'Khám phá gốm sứ, dệt thổ cẩm, mộc mỹ nghệ; chia sẻ ước mơ nghề nghiệp tương lai.' }
        ]
      },
      {
        month: 'Tháng 1',
        monthOrder: 1,
        mainTheme: 'Thế giới Động vật phong phú và đa dạng',
        description: 'Động vật nuôi, động vật hoang dã, động vật lưỡng cư, côn trùng và bảo vệ sinh thái.',
        subThemes: [
          { id: '45y-t1-w1', name: 'Thế giới động vật nuôi trong gia đình và trang trại', weekName: 'Tuần 1', focusContent: 'So sánh gia súc và gia cầm, ích lợi từ sữa, trứng, thịt; chăm sóc vật nuôi chu đáo.' },
          { id: '45y-t1-w2', name: 'Động vật hoang dã sống trong rừng nhiệt đới', weekName: 'Tuần 2', focusContent: 'Khám phá sư tử, hổ, voi, khỉ; chuỗi thức ăn đơn giản, bảo vệ động vật quý hiếm.' },
          { id: '45y-t1-w3', name: 'Thế giới kỳ thú dưới lòng đại dương sâu thẳm', weekName: 'Tuần 3', focusContent: 'Cá voi, cá heo thông minh, rạn san hô rực rỡ; giữ gìn biển không rác thải nhựa.' },
          { id: '45y-t1-w4', name: 'Thế giới các loài chim và côn trùng có ích', weekName: 'Tuần 4', focusContent: 'Vòng đời của bướm, tổ ong chăm chỉ, chim bắt sâu bảo vệ mùa màng.' }
        ]
      },
      {
        month: 'Tháng 2',
        monthOrder: 2,
        mainTheme: 'Tết cổ truyền và Bản sắc văn hóa Mùa xuân',
        description: 'Phong tục đón Tết cổ truyền 3 miền, lễ hội dân gian và tinh hoa ẩm thực.',
        subThemes: [
          { id: '45y-t2-w1', name: 'Cảnh sắc Mùa xuân quê hương và muôn hoa đua nở', weekName: 'Tuần 1', focusContent: 'Quan sát sự thay đổi của thời tiết mùa xuân, vẽ tranh phong cảnh mùa xuân.' },
          { id: '45y-t2-w2', name: 'Phong tục, tập quán và lễ hội đón Tết Nguyên đán', weekName: 'Tuần 2', focusContent: 'Ý nghĩa mâm ngũ quả, phong tục gói bánh chưng bánh tét, tục xông đất đầu năm.' },
          { id: '45y-t2-w3', name: 'Ẩm thực truyền thống ngày Tết và văn hóa chúc Tết', weekName: 'Tuần 3', focusContent: 'Kỹ năng ứng xử lịch sự ngày Tết, giữ gìn vệ sinh an toàn thực phẩm.' },
          { id: '45y-t2-w4', name: 'Lễ hội dân gian mùa xuân và các trò chơi truyền thống', weekName: 'Tuần 4', focusContent: 'Hội đánh cờ người, múa sạp, ném còn, hát then, hát quan họ mùa xuân.' }
        ]
      },
      {
        month: 'Tháng 3',
        monthOrder: 3,
        mainTheme: 'Thế giới Thực vật – Dự án Xanh và Tri ân ngày 8/3',
        description: 'Vòng đời của cây, các loài hoa đẹp, rau quả sạch và tôn vinh phụ nữ 8/3.',
        subThemes: [
          { id: '45y-t3-w1', name: 'Ngày Quốc tế Phụ nữ 08/3 - Yêu thương gửi Bà, Mẹ, Cô giáo', weekName: 'Tuần 1', focusContent: 'Thiết kế quà tặng handmade độc đáo, viết lời chúc yêu thương gửi người phụ nữ thân yêu.' },
          { id: '45y-t3-w2', name: 'Dự án: Sự kỳ diệu của hạt mầm và vòng đời của cây xanh', weekName: 'Tuần 2', focusContent: 'Thí nghiệm gieo hạt đỗ, theo dõi sự nảy mầm (nước, ánh sáng, đất), chăm sóc cây.' },
          { id: '45y-t3-w3', name: 'Thế giới muôn hoa khoe sắc và ứng dụng nghệ thuật', weekName: 'Tuần 3', focusContent: 'Cắm hoa nghệ thuật, in tranh từ cánh hoa lá cây, phân loại hoa theo cánh tròn/dài.' },
          { id: '45y-t3-w4', name: 'Vườn rau hữu cơ và chế độ ăn sạch cho cơ thể khỏe mạnh', weekName: 'Tuần 4', focusContent: 'Thu hoạch rau mầm, thực hành làm món salad hoa quả thơm ngon, bảo vệ môi trường.' }
        ]
      },
      {
        month: 'Tháng 4',
        monthOrder: 4,
        mainTheme: 'Giao thông thông minh và Văn hóa giao thông',
        description: 'Hệ thống giao thông các tuyến đường, biển báo giao thông và văn hóa tham gia giao thông.',
        subThemes: [
          { id: '45y-t4-w1', name: 'Hệ thống giao thông đường bộ và đường sắt', weekName: 'Tuần 1', focusContent: 'Quy tắc đi bên phải, nhận biết biển báo cấm, biển chỉ dẫn, ga tàu hỏa liên vận.' },
          { id: '45y-t4-w2', name: 'Hệ thống giao thông đường thủy và cảng biển', weekName: 'Tuần 2', focusContent: 'Khám phá tàu container, tàu ngầm, ngọn hải đăng; quy tắc an toàn khi đi phà.' },
          { id: '45y-t4-w3', name: 'Giao thông đường hàng không và sân bay hiện đại', weekName: 'Tuần 3', focusContent: 'Quy trình đi máy bay, sân bay Nội Bài/Tân Sơn Nhất, làm mô hình máy bay chở khách.' },
          { id: '45y-t4-w4', name: 'Văn hóa tham gia giao thông văn minh – Em là tuyên truyền viên nhí', weekName: 'Tuần 4', focusContent: 'Biểu diễn tiểu phẩm an toàn giao thông, chấp hành đội mũ bảo hiểm chuẩn chất lượng.' }
        ]
      },
      {
        month: 'Tháng 5',
        monthOrder: 5,
        mainTheme: 'Bác Hồ kính yêu – Non sông gấm vóc – Hè sang rực rỡ',
        description: 'Cuộc đời Bác Hồ, di tích lịch sử, địa danh quê hương và sẵn sàng lên lớp Lá 5-6T.',
        subThemes: [
          { id: '45y-t5-w1', name: 'Bác Hồ kính yêu – Vị cha già của dân tộc Việt Nam (19/5)', weekName: 'Tuần 1', focusContent: 'Kể chuyện Bác Hồ thăm lớp mầm non, làm tranh hoa sen dâng Bác Hồ kính yêu.' },
          { id: '45y-t5-w2', name: 'Danh lam thắng cảnh và non sông gấm vóc quê hương', weekName: 'Tuần 2', focusContent: 'Khám phá Thủ đô Hà Nội, Vịnh Hạ Long, Cố đô Huế; tự hào bản sắc dân tộc.' },
          { id: '45y-t5-w3', name: 'Mùa hè kỳ thú – Hiện tượng thời tiết và du lịch trải nghiệm', weekName: 'Tuần 3', focusContent: 'Khám phá biển xanh cát trắng, các hiện tượng sấm chớp, mưa rào, an toàn khi bơi.' },
          { id: '45y-t5-w4', name: 'Tạm biệt lớp Chồi – Tự tin bước vào lớp Lá 5 – 6 tuổi', weekName: 'Tuần 4', focusContent: 'Lễ tổng kết năm học, tuyên dương học sinh xuất sắc, chuẩn bị tâm thế lớp 5-6 tuổi.' }
        ]
      }
    ]
  },

  // -------------------------------------------------------------
  // 5. MẪU GIÁO LỚN 5 - 6 TUỔI
  // -------------------------------------------------------------
  '5-6-tuoi': {
    ageGroup: '5-6-tuoi',
    ageGroupLabel: 'Mẫu giáo lớn 5 – 6 tuổi',
    months: [
      {
        month: 'Tháng 9',
        monthOrder: 9,
        mainTheme: 'Trường Mầm Non hạnh phúc – Bé là học sinh lớp Lá',
        description: 'Khẳng định vai trò anh chị lớn nhất trường, tự quản nhóm, chữ cái o-ô-ơ, toán phạm vi 6.',
        subThemes: [
          { id: '56y-t9-w1', name: 'Tôi là học sinh lớp Mẫu giáo lớn (5-6 tuổi)', weekName: 'Tuần 1', focusContent: 'Bầu ban cán sự lớp, thảo luận quy ước tự quản, nhận diện vai trò anh chị lớn.' },
          { id: '56y-t9-w2', name: 'Trường Mầm Non hiện đại và góc học tập STEAM', weekName: 'Tuần 2', focusContent: 'Làm quen chữ cái o, ô, ơ; đếm và tạo nhóm 6 đối tượng; làm biển tên góc sáng tạo.' },
          { id: '56y-t9-w3', name: 'Bạn bè đoàn kết – Giao tiếp văn minh và hợp tác nhóm', weekName: 'Tuần 3', focusContent: 'Thực hành 4 phẩm chất cốt lõi; giải quyết tình huống mâu thuẫn bằng đàm phán.' },
          { id: '56y-t9-w4', name: 'Đêm hội Trăng Rằm – Trung thu gắn kết yêu thương', weekName: 'Tuần 4', focusContent: 'Dự án STEM làm đèn lồng chuyển động, thi thiết kế mâm ngũ quả truyền thống.' }
        ]
      },
      {
        month: 'Tháng 10',
        monthOrder: 10,
        mainTheme: 'Bản thân – Cơ thể khỏe mạnh, an toàn và cảm xúc tích cực',
        description: 'Cấu tạo cơ thể, tăng trưởng, làm quen chữ cái a-ă-â, tách gộp phạm vi 6, kỹ năng tự vệ.',
        subThemes: [
          { id: '56y-t10-w1', name: 'Khám phá bản thân: Điểm mạnh, điểm yếu và ước mơ của tôi', weekName: 'Tuần 1', focusContent: 'Thuyết trình tự giới thiệu bản thân, làm hồ sơ cá nhân "Tôi là độc nhất".' },
          { id: '56y-t10-w2', name: 'Kỳ quan cơ thể: Hệ cơ xương, tuần hoàn và các giác quan', weekName: 'Tuần 2', focusContent: 'Dự án STEM "Cơ thể kỳ diệu", làm quen chữ cái a, ă, â; tách gộp 6 đối tượng.' },
          { id: '56y-t10-w3', name: 'Kỹ năng bảo vệ thân thể, vùng riêng tư và phòng chống xâm hại', weekName: 'Tuần 3', focusContent: 'Quy tắc đồ bơi, kỹ năng nói KHÔNG - CHẠY - KỂ LẠI khi gặp nguy hiểm.' },
          { id: '56y-t10-w4', name: 'Lối sống xanh, rèn luyện thể thao và dinh dưỡng cân bằng', weekName: 'Tuần 4', focusContent: 'Lập tháp dinh dưỡng hợp lý, rèn thói quen chạy bộ nâng cao sức bền thể lực.' }
        ]
      },
      {
        month: 'Tháng 11',
        monthOrder: 11,
        mainTheme: 'Gia đình lớn – Nghề nghiệp và Ước mơ tương lai',
        description: 'Tình cảm gia đình, nghề công nghệ cao và truyền thống, chữ e-ê, toán phạm vi 7, tri ân 20/11.',
        subThemes: [
          { id: '56y-t11-w1', name: 'Gia đình yêu thương – Cội nguồn văn hóa và các thế hệ', weekName: 'Tuần 1', focusContent: 'Vẽ sơ đồ phả hệ gia đình 3 thế hệ, gìn giữ truyền thống gia phong hiếu thảo.' },
          { id: '56y-t11-w2', name: 'Ngày hội Nhà giáo Việt Nam 20/11 – Tri ân thầy cô giáo', weekName: 'Tuần 2', focusContent: 'Sáng tác thơ/lời bài hát tặng thầy cô, làm tập san hoa điểm mười kính dâng.' },
          { id: '56y-t11-w3', name: 'Thế giới nghề nghiệp hiện đại trong thời đại công nghệ số', weekName: 'Tuần 3', focusContent: 'Khám phá nghề kỹ sư AI, lập trình viên, phi hành gia, bác sĩ vi phẫu; chữ e, ê; đếm đến 7.' },
          { id: '56y-t11-w4', name: 'Nghề truyền thống Việt Nam và dự án "Ước mơ của bé"', weekName: 'Tuần 4', focusContent: 'Nghề dệt lụa Vạn Phúc, gốm Bát Tràng; đóng vai triển lãm sản phẩm nghề nghiệp.' }
        ]
      },
      {
        month: 'Tháng 12',
        monthOrder: 12,
        mainTheme: 'Thế giới Thực vật – Hệ sinh thái và Môi trường bền vững',
        description: 'Dự án nông nghiệp xanh, chữ u-ư, tách gộp phạm vi 7, bảo vệ rừng và biến đổi khí hậu.',
        subThemes: [
          { id: '56y-t12-w1', name: 'Đa dạng thực vật quanh ta và môi trường sống của cây', weekName: 'Tuần 1', focusContent: 'Phân loại thực vật (ưa nước, ưa cạn, sa mạc); làm quen chữ cái u, ư; đếm đến 7.' },
          { id: '56y-t12-w2', name: 'Dự án STEM: Trồng rau thủy canh và ươm mầm hạt giống', weekName: 'Tuần 2', focusContent: 'Ghi nhật ký phát triển của cây bằng hình vẽ, đo đạc chiều cao cây bằng thước chia vạch.' },
          { id: '56y-t12-w3', name: 'Rừng nhiệt đới – Lá phổi xanh của Trái Đất (Ngày 22/12)', weekName: 'Tuần 3', focusContent: 'Tìm hiểu vai trò chống lũ xói mòn của rừng; giao lưu cùng chú bộ đội biên phòng giữ rừng.' },
          { id: '56y-t12-w4', name: 'Nông nghiệp hữu cơ, phân loại rác và bảo vệ môi trường', weekName: 'Tuần 4', focusContent: 'Phân loại rác hữu cơ/vô cơ/tái chế, thiết kế trang phục thời trang tái chế.' }
        ]
      },
      {
        month: 'Tháng 1',
        monthOrder: 1,
        mainTheme: 'Thế giới Động vật hoang dã và Bảo tồn sinh thái',
        description: 'Động vật quý hiếm, chuỗi thức ăn, chữ i-t-c, toán phạm vi 8, bảo vệ động vật hoang dã.',
        subThemes: [
          { id: '56y-t1-w1', name: 'Động vật hoang dã trong Sách Đỏ cần được bảo vệ', weekName: 'Tuần 1', focusContent: 'Tìm hiểu sao la, voọc mũi hếch, gấu trúc; làm quen chữ cái i, t, c; đếm tạo nhóm 8.' },
          { id: '56y-t1-w2', name: 'Chuỗi thức ăn tự nhiên và sự cân bằng sinh thái', weekName: 'Tuần 2', focusContent: 'Xây dựng sa bàn chuỗi thức ăn (Cỏ - Thỏ - Cáo); tách gộp trong phạm vi 8.' },
          { id: '56y-t1-w3', name: 'Kỳ quan đại dương và các loài sinh vật biển bí ẩn', weekName: 'Tuần 3', focusContent: 'Khám phá rạn san hô, cá mập, mực khổng lồ; chiến dịch bảo vệ biển không rác thải.' },
          { id: '56y-t1-w4', name: 'Tình bạn giữa con người và thế giới động vật', weekName: 'Tuần 4', focusContent: 'Nuôi dưỡng lòng trắc ẩn, cam kết không săn bắt động vật hoang dã, hòa tấu âm nhạc muôn loài.' }
        ]
      },
      {
        month: 'Tháng 2',
        monthOrder: 2,
        mainTheme: 'Tết cổ truyền – Bản sắc văn hóa và Di sản dân tộc',
        description: 'Phong tục đón Tết 3 miền, ẩm thực truyền thống, chữ b-d-đ, tách gộp phạm vi 8, trò chơi dân gian.',
        subThemes: [
          { id: '56y-t2-w1', name: 'Phong tục đón Tết 3 miền: Bắc – Trung – Nam', weekName: 'Tuần 1', focusContent: 'So sánh hoa đào miền Bắc - hoa mai miền Nam; làm quen chữ b, d, đ; tách gộp 8.' },
          { id: '56y-t2-w2', name: 'Nghệ thuật ẩm thực ngày Tết và tinh hoa bánh chưng truyền thống', weekName: 'Tuần 2', focusContent: 'Trải nghiệm gói bánh chưng chuẩn quy cách, trang trí mâm cỗ Tết mang hồn cốt Việt.' },
          { id: '56y-t2-w3', name: 'Lễ hội đầu xuân – Di sản văn hóa phi vật thể', weekName: 'Tuần 3', focusContent: 'Tìm hiểu hội Gióng, hội Lim, hát ca trù, múa rối nước; rèn luyện sự tự tin biểu diễn.' },
          { id: '56y-t2-w4', name: 'Hành vi ứng xử văn minh và nét đẹp lì xì ngày Tết', weekName: 'Tuần 4', focusContent: 'Giáo dục quản lý tiền lì xì, nuôi heo đất giúp đỡ bạn nghèo, văn hóa chúc xuân.' }
        ]
      },
      {
        month: 'Tháng 3',
        monthOrder: 3,
        mainTheme: 'Giao thông thông minh và Văn hóa giao thông hiện đại',
        description: 'Hệ thống giao thông thông minh, luật an toàn, chữ l-m-n, toán phạm vi 9, đo lường.',
        subThemes: [
          { id: '56y-t3-w1', name: 'Hệ thống giao thông thông minh (Tàu cao tốc, tàu điện ngầm, xe buýt điện)', weekName: 'Tuần 1', focusContent: 'Quy hoạch sa bàn thành phố giao thông thông minh; làm quen chữ l, m, n; đếm đến 9.' },
          { id: '56y-t3-w2', name: 'Luật an toàn giao thông đường bộ và các biển báo chuẩn', weekName: 'Tuần 2', focusContent: 'Nhận diện các nhóm biển báo (Cấm, Nguy hiểm, Hiệu lệnh); tách gộp 9 đối tượng.' },
          { id: '56y-t3-w3', name: 'Giao thông đường thủy quốc tế và đường hàng không vũ trụ', weekName: 'Tuần 3', focusContent: 'Kênh đào Suez/Panama, trạm vũ trụ ISS; đo độ dài các loại phương tiện bằng thước đo.' },
          { id: '56y-t3-w4', name: 'Hội thi: "Bé với an toàn giao thông – Em là tuyên truyền viên xuất sắc"', weekName: 'Tuần 4', focusContent: 'Xử lý tình huống giao thông thực tế trên sa bàn sân trường, tiểu phẩm tuyên truyền.' }
        ]
      },
      {
        month: 'Tháng 4',
        monthOrder: 4,
        mainTheme: 'Khám phá Tự nhiên, Vũ trụ và Biến đổi khí hậu',
        description: 'Vũ trụ, hệ mặt trời, thời tiết, chữ h-k, toán phạm vi 10, đo thể tích và dự án STEM.',
        subThemes: [
          { id: '56y-t4-w1', name: 'Hệ Mặt Trời và các hành tinh kỳ thú trong vũ trụ', weekName: 'Tuần 1', focusContent: 'Mô hình 8 hành tinh, hiện tượng ngày và đêm; làm quen chữ h, k; đếm đến 10.' },
          { id: '56y-t4-w2', name: 'Nước, không khí và vòng tuần hoàn của nước', weekName: 'Tuần 2', focusContent: 'Thí nghiệm sự bay hơi ngưng tụ, đong nước xác định dung tích chai lọ; tách gộp 10.' },
          { id: '56y-t4-w3', name: 'Hiện tượng thời tiết cực đoan và ứng phó biến đổi khí hậu', weekName: 'Tuần 3', focusContent: 'Tìm hiểu bão, lũ quét, hạn hán; kỹ năng phòng chống đuối nước và trú ẩn khi có dông sét.' },
          { id: '56y-t4-w4', name: 'Dự án STEM: "Hành tinh xanh – Chung tay bảo vệ Trái Đất"', weekName: 'Tuần 4', focusContent: 'Chế tạo mô hình lọc nước mini từ cát sỏi, thiết kế poster bảo vệ nguồn nước sạch.' }
        ]
      },
      {
        month: 'Tháng 5',
        monthOrder: 5,
        mainTheme: 'Bác Hồ kính yêu – Quê hương đất nước – Tự tin vào Lớp 1',
        description: 'Bác Hồ, thủ đô Hà Nội, chữ p-q-v-r, ôn 29 chữ cái, tham quan trường tiểu học, tạm biệt mầm non.',
        subThemes: [
          { id: '56y-t5-w1', name: 'Chủ tịch Hồ Chí Minh – Vị lãnh tụ vĩ đại muôn vàn kính yêu (19/5)', weekName: 'Tuần 1', focusContent: 'Cuộc đời Bác Hồ, Lăng Bác, làm quen chữ p, q, v, r; hát các làn điệu ca ngợi Bác Hồ.' },
          { id: '56y-t5-w2', name: 'Việt Nam – Đất nước ngàn năm văn hiến và biển đảo quê hương', weekName: 'Tuần 2', focusContent: 'Hoàng Sa, Trường Sa thiêng liêng, bản đồ Tổ quốc; ôn tập 29 chữ cái và chữ số 1-10.' },
          { id: '56y-t5-w3', name: 'Tham quan trường Tiểu học và chuẩn bị hành trang vào Lớp 1', weekName: 'Tuần 3', focusContent: 'Trải nghiệm ngồi bàn học lớp 1, làm quen cặp sách, bút mực, sách giáo khoa Tiếng Việt.' },
          { id: '56y-t5-w4', name: 'Lễ ra trường trang trọng – Tạm biệt búp bê, tạm biệt trường Mầm non', weekName: 'Tuần 4', focusContent: 'Biểu diễn lễ tri ân và ra trường, khẳng định tâm thế tự tin, sẵn sàng vào học Lớp 1.' }
        ]
      }
    ]
  },

  // -------------------------------------------------------------
  // 6. LỚP GHÉP ĐA ĐỘ TUỔI (2-3; 3-4; 4-5; 3-4-5; 2-3-4-5)
  // -------------------------------------------------------------
  'lop-ghep': {
    ageGroup: 'lop-ghep',
    ageGroupLabel: 'Lớp ghép đa độ tuổi (3-4-5 tuổi)',
    months: [
      {
        month: 'Tháng 9',
        monthOrder: 9,
        mainTheme: 'Trường Mầm Non thân yêu của chúng mình',
        description: 'Làm quen lớp ghép, phân công đôi bạn giúp đỡ nhau, rèn luyện nề nếp sinh hoạt chung.',
        subThemes: [
          { id: 'ghep-t9-w1', name: 'Lớp ghép yêu thương – Đôi bạn cùng tiến', weekName: 'Tuần 1', focusContent: 'Anh chị 5T giúp em 3-4T cất ba lô, thỏa thuận nội quy lớp ghép hòa đồng.' },
          { id: 'ghep-t9-w2', name: 'Đồ chơi và các góc hoạt động trong lớp ghép', weekName: 'Tuần 2', focusContent: 'Phân hóa góc chơi theo độ tuổi, đếm đồ chơi theo năng lực (3T: 1-3, 4T: 5, 5T: 6).' },
          { id: 'ghep-t9-w3', name: 'Kỹ năng giao tiếp và tăng cường tiếng Việt', weekName: 'Tuần 3', focusContent: 'Trẻ lớn làm mẫu nói chuẩn câu, trẻ nhỏ tập nói tiếng Việt trong mọi sinh hoạt.' },
          { id: 'ghep-t9-w4', name: 'Tết Trung thu sum vầy của lớp ghép', weekName: 'Tuần 4', focusContent: 'Cùng nhau làm đèn lồng tre, múa hát dân vũ chào mừng rằm Trung thu.' }
        ]
      },
      {
        month: 'Tháng 10',
        monthOrder: 10,
        mainTheme: 'Bản thân và Những người bạn quanh em',
        description: 'Phân tầng khám phá cơ thể, các giác quan, kỹ năng tự phục vụ và yêu thương bạn bè.',
        subThemes: [
          { id: 'ghep-t10-w1', name: 'Bé là ai? Khám phá cơ thể kỳ diệu theo độ tuổi', weekName: 'Tuần 1', focusContent: '3T: nhận biết bộ phận; 4T: công dụng giác quan; 5T: sơ đồ cơ thể và tăng trưởng.' },
          { id: 'ghep-t10-w2', name: 'Kỹ năng tự phục vụ và giữ gìn vệ sinh cá nhân', weekName: 'Tuần 2', focusContent: 'Quy trình rửa tay 6 bước, tự gấp áo, cài cúc, giúp bạn lau mặt sạch sẽ.' },
          { id: 'ghep-t10-w3', name: 'Dinh dưỡng đủ chất và bữa ăn gia đình ấm cúng', weekName: 'Tuần 3', focusContent: 'Ăn hết suất, phân biệt thức ăn tốt cho sức khỏe, thói quen ăn uống văn minh.' },
          { id: 'ghep-t10-w4', name: 'An toàn cho bản thân và bạn bè nơi lớp học', weekName: 'Tuần 4', focusContent: 'Phòng tránh ngã, không nghịch đồ sắc nhọn, bảo vệ em nhỏ khi vui chơi.' }
        ]
      },
      {
        month: 'Tháng 11',
        monthOrder: 11,
        mainTheme: 'Gia đình bản làng và Thầy cô yêu quý',
        description: 'Gia đình bản làng, nếp nhà sàn, tri ân ngày 20/11 và đồ dùng gia đình.',
        subThemes: [
          { id: 'ghep-t11-w1', name: 'Gia đình thân yêu trên bản làng quê em', weekName: 'Tuần 1', focusContent: 'Kể về ngôi nhà sàn, công việc nương rẫy của cha mẹ, gắn bó tình cảm bản làng.' },
          { id: 'ghep-t11-w2', name: 'Ngôi nhà sàn và đồ dùng gia đình truyền thống', weekName: 'Tuần 2', focusContent: 'Xếp hình nhà sàn từ que tre, khối gỗ; phân loại đồ dùng đan lát mây tre.' },
          { id: 'ghep-t11-w3', name: 'Ngày hội 20/11 - Tri ân thầy cô giáo cắm bản', weekName: 'Tuần 3', focusContent: 'Hát múa mừng cô giáo vùng cao, xé dán hoa rừng dâng tặng thầy cô.' },
          { id: 'ghep-t11-w4', name: 'Giúp đỡ cha mẹ việc nhỏ trong gia đình', weekName: 'Tuần 4', focusContent: 'Nhặt rau, quét nhà, xếp quần áo gọn gàng theo khả năng từng độ tuổi.' }
        ]
      },
      {
        month: 'Tháng 12',
        monthOrder: 12,
        mainTheme: 'Nghề nghiệp và Người lao động vùng cao',
        description: 'Khám phá nghề trồng ngô lúa, dệt thổ cẩm, chú bộ đội biên phòng bảo vệ biên cương.',
        subThemes: [
          { id: 'ghep-t12-w1', name: 'Nghề làm nương rẫy, trồng ngô, trồng lúa nước', weekName: 'Tuần 1', focusContent: 'Tìm hiểu hạt bắp ngô, hạt lúa nương; trân trọng giọt mồ hôi người lao động.' },
          { id: 'ghep-t12-w2', name: 'Nghề dệt thổ cẩm, rèn dao và đan lát truyền thống', weekName: 'Tuần 2', focusContent: 'Khám phá hoa văn thổ cẩm sặc sỡ, in hoa văn thổ cẩm trên giấy.' },
          { id: 'ghep-t12-w3', name: 'Chú bộ đội biên phòng tuần tra biên giới (22/12)', weekName: 'Tuần 3', focusContent: 'Tập hành quân, hát vang bài hát về người lính canh giữ biên cương Tổ quốc.' },
          { id: 'ghep-t12-w4', name: 'Thầy giáo, cô giáo và cô y tá bản làng', weekName: 'Tuần 4', focusContent: 'Đóng vai phòng khám quân dân y, ước mơ tương lai của các cháu mầm non.' }
        ]
      },
      {
        month: 'Tháng 1',
        monthOrder: 1,
        mainTheme: 'Thế giới Động vật muôn loài nơi núi rừng',
        description: 'Động vật nuôi, muôn thú vùng cao, chim hót và bảo vệ muôn loài.',
        subThemes: [
          { id: 'ghep-t1-w1', name: 'Những con vật nuôi quen thuộc (Con trâu, con ngựa, con lợn bản)', weekName: 'Tuần 1', focusContent: 'Đặc điểm, tiếng kêu, con trâu giúp bác nông dân cày ruộng, chăm sóc vật nuôi.' },
          { id: 'ghep-t1-w2', name: 'Thú rừng vùng cao (Con nai, con sóc, chim công múa)', weekName: 'Tuần 2', focusContent: 'Mô phỏng sóc nhảy, nai chạy, chim công múa; bảo vệ thú rừng không săn bắn.' },
          { id: 'ghep-t1-w3', name: 'Cá suối, tôm suối bơi lội dưới làn nước trong', weekName: 'Tuần 3', focusContent: 'Khám phá dòng suối trong vắt, giữ gìn nguồn nước sạch cho cá suối sinh sống.' },
          { id: 'ghep-t1-w4', name: 'Tiếng chim hót líu lo chào ngày mới', weekName: 'Tuần 4', focusContent: 'Nghe tiếng chim rừng, làm tổ chim nhân tạo, bồi dưỡng tình yêu thiên nhiên.' }
        ]
      },
      {
        month: 'Tháng 2',
        monthOrder: 2,
        mainTheme: 'Tết và Lễ hội mùa xuân trên bản làng',
        description: 'Phong tục đón Tết, hội ném còn, múa khèn, hoa đào rừng và bánh chưng gù.',
        subThemes: [
          { id: 'ghep-t2-w1', name: 'Hoa đào rừng nở rộ đón xuân sang', weekName: 'Tuần 1', focusContent: 'Vẽ hoa đào rừng khoe sắc, cảm nhận khí trời ấm áp của mùa xuân vùng cao.' },
          { id: 'ghep-t2-w2', name: 'Bánh chưng gù và ẩm thực ngày Tết bản em', weekName: 'Tuần 2', focusContent: 'Tập gói bánh chưng gù, bày mâm cỗ Tết ấm cúng sum vầy.' },
          { id: 'ghep-t2-w3', name: 'Hội xuân ném còn, múa khèn và trò chơi dân gian', weekName: 'Tuần 3', focusContent: 'Tung còn qua vòng tròn, múa sạp, kéo co, nhảy bao bố rộn ràng tiếng cười.' },
          { id: 'ghep-t2-w4', name: 'Bé đi chúc Tết bản làng và mặc trang phục truyền thống', weekName: 'Tuần 4', focusContent: 'Mặc trang phục dân tộc đẹp rực rỡ, học lời chúc Tết ông bà cha mẹ.' }
        ]
      },
      {
        month: 'Tháng 3',
        monthOrder: 3,
        mainTheme: 'Thế giới Cây cối, Rau quả và Ngày hội 8/3',
        description: 'Vườn rau trường em, cây ăn quả, hoa rừng thơm ngát và tình cảm với bà, mẹ, cô giáo.',
        subThemes: [
          { id: 'ghep-t3-w1', name: 'Ngày 08/3 - Bé tặng hoa rừng kính dâng Bà, Mẹ và Cô', weekName: 'Tuần 1', focusContent: 'Làm hoa từ lá cây, que tre tặng mẹ; hát dân ca mừng ngày 8/3.' },
          { id: 'ghep-t3-w2', name: 'Cây xanh cho bóng mát và giữ đất sườn đồi', weekName: 'Tuần 2', focusContent: 'Khám phá rễ cây bám chặt giữ đất chống sạt lở, trồng cây xanh quanh trường.' },
          { id: 'ghep-t3-w3', name: 'Vườn rau xanh tốt của trường em', weekName: 'Tuần 3', focusContent: 'Nhổ cỏ, tưới nước cho luống rau cải, nhận biết rau ăn lá và rau ăn củ.' },
          { id: 'ghep-t3-w4', name: 'Những quả ngọt vùng cao (Quả mận, quả đào, quả chuối tiêu)', weekName: 'Tuần 4', focusContent: 'Phân biệt quả chua quả ngọt, sờ nắn vỏ quả, thưởng thức quả tươi sạch.' }
        ]
      },
      {
        month: 'Tháng 4',
        monthOrder: 4,
        mainTheme: 'Giao thông trên quê hương em và Nguồn nước thiên nhiên',
        description: 'Đường đèo dốc, xe cộ quen thuộc, an toàn khi đi bộ và nguồn nước suối trong lành.',
        subThemes: [
          { id: 'ghep-t4-w1', name: 'Phương tiện đi lại trên đường bản em (Xe máy, ngựa thồ, xe ô tô khách)', weekName: 'Tuần 1', focusContent: 'Nhận biết các phương tiện qua lại, an toàn khi đi bộ bám sát lề đường bên phải.' },
          { id: 'ghep-t4-w2', name: 'Cầu treo, đường đèo và quy tắc an toàn giao thông', weekName: 'Tuần 2', focusContent: 'Không chơi đùa trên cầu treo, chấp hành hiệu lệnh người lớn khi qua đường.' },
          { id: 'ghep-t4-w3', name: 'Nguồn nước mó mát lành và con suối chảy', weekName: 'Tuần 3', focusContent: 'Khám phá nước sạch sinh hoạt, không xả rác xuống suối nguồn.' },
          { id: 'ghep-t4-w4', name: 'Mây mù, mưa rào và hiện tượng thời tiết vùng cao', weekName: 'Tuần 4', focusContent: 'Giữ ấm khi có sương mù, mặc áo mưa khi trời mưa, phòng chống cảm lạnh.' }
        ]
      },
      {
        month: 'Tháng 5',
        monthOrder: 5,
        mainTheme: 'Bác Hồ kính yêu – Quê hương tươi đẹp – Bé vững bước lên lớp trên',
        description: 'Tình yêu Bác Hồ, non sông Việt Nam, chuẩn bị trẻ 5 tuổi vào lớp 1 và tổng kết năm học.',
        subThemes: [
          { id: 'ghep-t5-w1', name: 'Bác Hồ với thiếu nhi các dân tộc vùng cao (19/5)', weekName: 'Tuần 1', focusContent: 'Nghe kể chuyện Bác Hồ với đồng bào thiểu số, hát "Em mơ gặp Bác Hồ".' },
          { id: 'ghep-t5-w2', name: 'Bản làng quê em đổi mới từng ngày', weekName: 'Tuần 2', focusContent: 'Vẽ tranh bản làng có điện sáng, trường học mới khang trang, đường bê tông.' },
          { id: 'ghep-t5-w3', name: 'Chuẩn bị tâm thế cho anh chị 5 tuổi vào Lớp 1', weekName: 'Tuần 3', focusContent: 'Tập ngồi bàn học, làm quen cặp sách, các em nhỏ chúc mừng anh chị lớn.' },
          { id: 'ghep-t5-w4', name: 'Liên hoan tổng kết năm học – Tạm biệt lớp ghép yêu thương', weekName: 'Tuần 4', focusContent: 'Hòa tấu văn nghệ các dân tộc, chia sẻ cảm xúc và chúc nhau mùa hè vui khỏe.' }
        ]
      }
    ]
  }
};

export function getThemeFrameworkForAge(ageGroup: AgeGroup): AgeThemeFramework {
  return THEME_FRAMEWORK_BY_AGE[ageGroup] || THEME_FRAMEWORK_BY_AGE['5-6-tuoi'];
}

export function getMainThemesForAge(ageGroup: AgeGroup): MonthThemeItem[] {
  const fw = getThemeFrameworkForAge(ageGroup);
  return fw.months;
}

export function getSubThemesForAgeAndMonth(ageGroup: AgeGroup, monthOrderOrName: number | string): SubThemeItem[] {
  const fw = getThemeFrameworkForAge(ageGroup);
  const found = fw.months.find(m => 
    (typeof monthOrderOrName === 'number' && m.monthOrder === monthOrderOrName) ||
    m.month.toLowerCase().includes(String(monthOrderOrName).toLowerCase()) ||
    m.mainTheme.toLowerCase().includes(String(monthOrderOrName).toLowerCase())
  );
  return found ? found.subThemes : (fw.months[0]?.subThemes || []);
}

export interface GameProgramOption {
  id: string;
  name: string;
  fieldLabel: string;
  domain: string;
  description: string;
  icon: string;
  badge: string;
  suggestedGames: string[];
}

export const GAME_PROGRAMS: GameProgramOption[] = [
  {
    id: 'the-chat',
    name: 'Phát triển Thể chất (Vận động)',
    fieldLabel: 'PHÁT TRIỂN THỂ CHẤT',
    domain: 'physical-edu',
    icon: '🏃',
    badge: 'Rèn tố chất vận động',
    description: 'Trò chơi rèn luyện tố chất vận động cơ bản (nhanh, mạnh, khéo, bền, phản xạ và giữ thăng bằng).',
    suggestedGames: [
      'Mèo đuổi chuột',
      'Cáo và thỏ',
      'Chạy tiếp sức',
      'Kéo co',
      'Bật qua vật cản cắp cờ',
      'Đua thuyền trên cạn',
      'Chó chìm cá nổi',
      'Ai nhanh hơn',
      'Tung bóng vào rổ',
      'Gieo hạt nảy mầm'
    ]
  },
  {
    id: 'toan',
    name: 'Làm quen với Toán (Nhận thức)',
    fieldLabel: 'PHÁT TRIỂN NHẬN THỨC (LÀM QUEN VỚI TOÁN)',
    domain: 'math',
    icon: '🔢',
    badge: 'Số lượng & Hình học',
    description: 'Trò chơi củng cố biểu tượng số lượng, đếm, so sánh, hình học và định hướng không gian.',
    suggestedGames: [
      'Tìm đúng số nhà',
      'Về đúng chuồng',
      'Bé ghép hình thông minh',
      'Ai đếm nhanh hơn',
      'Chiếc hộp bí mật số lượng',
      'Vòng quay chữ số',
      'Bé tìm bạn có cùng số lượng',
      'Chọn hình theo yêu cầu',
      'Xếp theo quy tắc nhanh nhất'
    ]
  },
  {
    id: 'ngon-ngu',
    name: 'Phát triển Ngôn ngữ (Chữ cái / Từ vựng)',
    fieldLabel: 'PHÁT TRIỂN NGÔN NGỮ',
    domain: 'letters',
    icon: '🔤',
    badge: 'Chữ cái & Phát âm',
    description: 'Trò chơi rèn phát âm, nhận biết chữ cái, ghép từ và mở rộng vốn từ tiếng Việt.',
    suggestedGames: [
      'Vòng quay chữ cái kỳ diệu',
      'Bến xe chữ cái',
      'Tìm chữ cái còn thiếu trong từ',
      'Gắn nét tạo chữ',
      'Ai phát âm chuẩn nhất',
      'Hái quả tìm chữ',
      'Xúc xắc chữ cái',
      'Tìm bạn thân mang chữ cái tương ứng'
    ]
  },
  {
    id: 'am-nhac',
    name: 'Giáo dục Âm nhạc (Nghệ thuật)',
    fieldLabel: 'GIÁO DỤC ÂM NHẠC',
    domain: 'music',
    icon: '🎵',
    badge: 'Cảm thụ & Tiết tấu',
    description: 'Trò chơi cảm thụ âm nhạc, nhận biết giai điệu, rèn tai nghe và phản xạ theo tiết tấu.',
    suggestedGames: [
      'Nghe giai điệu đoán tên bài hát',
      'Chiếc ghế âm nhạc (Ai nhanh nhất)',
      'Vũ điệu tượng đá',
      'Hát to - hát nhỏ theo hiệu lệnh',
      'Nghe tiếng xắc xô đoán hướng',
      'Vận động theo tiết tấu nhanh chậm',
      'Vòng tròn âm nhạc vui nhộn'
    ]
  },
  {
    id: 'kham-pha',
    name: 'Khám phá Khoa học / Xã hội',
    fieldLabel: 'PHÁT TRIỂN NHẬN THỨC (KHÁM PHÁ)',
    domain: 'discovery',
    icon: '🔬',
    badge: 'Khám phá giác quan',
    description: 'Trò chơi phán đoán giác quan, phân loại đặc điểm sự vật hiện tượng và nghề nghiệp.',
    suggestedGames: [
      'Chiếc túi kỳ diệu (Đoán vật bằng xúc giác)',
      'Đoán con vật qua tiếng kêu và bóng',
      'Vật chìm - vật nổi',
      'Phân loại lá cây và hạt giống',
      'Bác nông dân tài ba',
      'Chú cảnh sát giao thông nhí',
      'Phân loại trang phục 4 mùa'
    ]
  },
  {
    id: 'ngoai-troi',
    name: 'Hoạt động Ngoài trời (Trò chơi Dân gian)',
    fieldLabel: 'HOẠT ĐỘNG NGOÀI TRỜI (TRÒ CHƠI DÂN GIAN)',
    domain: 'outdoor',
    icon: '🌳',
    badge: 'Dân gian & Vận động',
    description: 'Trò chơi dân gian tập thể, phối hợp đồng đội và gắn kết lời đồng dao nhịp nhàng.',
    suggestedGames: [
      'Rồng rắn lên mây',
      'Bịt mắt bắt dê',
      'Nhảy sạp mầm non',
      'Ô ăn quan',
      'Kéo co dân gian',
      'Cắp cua bỏ giỏ',
      'Nhảy bao bố mini',
      'Nu na nu nống'
    ]
  },
  {
    id: 'hd-chieu',
    name: 'Hoạt động Chiều (Trò chơi Tĩnh / Dân gian)',
    fieldLabel: 'HOẠT ĐỘNG CHIỀU',
    domain: 'afternoon',
    icon: '🌅',
    badge: 'Trò chơi tĩnh & Ngón tay',
    description: 'Trò chơi tĩnh rèn phản xạ nhẹ nhàng, rèn luyện sự khéo léo của các ngón tay.',
    suggestedGames: [
      'Tập tầm vông',
      'Chi chi chành chành',
      'Nu na nu nống',
      'Truyền tin bí mật',
      'Trò chơi ghép hình tĩnh',
      'Ai đoán giỏi nhất',
      'Trò chơi ngón tay nhịp nhàng'
    ]
  }
];

