import { ActivityDomain } from '../types';

export type OpeningStyleId = 'game' | 'ai-tech' | 'puppet' | 'gift-box' | 'situation' | 'audio-secret' | 'science-magic';

export interface OpeningStyleInfo {
  id: string;
  name: string;
  badge: string;
  description: string;
  example: string;
  iconName: string;
}

export const OPENING_STYLES: OpeningStyleInfo[] = [
  {
    id: 'auto',
    name: 'Tự động đổi mới mỗi lần soạn (Mặc định)',
    badge: '🎲 Luân phiên thông minh',
    description: 'Tự động đổi mới cách mở bài sau mỗi lần bấm: Trò chơi, AI, Rối tay, Hộp quà, Tình huống...',
    example: 'Mỗi lần bấm Soạn giáo án là một ý tưởng mở bài hoàn toàn mới lạ',
    iconName: 'Sparkles'
  },
  {
    id: 'game',
    name: 'Trò chơi tương tác sôi nổi',
    badge: '🎮 Trò chơi / Vận động',
    description: 'Trò chơi vận động mô phỏng, phản xạ nhanh trí, mini game khởi động vui nhộn',
    example: 'Hóa thân thành những nhà thám hiểm nhí, vượt chướng ngại vật, phản xạ theo nhạc',
    iconName: 'Gamepad2'
  },
  {
    id: 'ai-tech',
    name: 'Trợ lý AI / Video công nghệ thông minh',
    badge: '🤖 AI & Công nghệ',
    description: 'Nhân vật hoạt hình AI gửi video clip ngắn, thông điệp số, câu đố tương tác',
    example: 'Bạn AI ảo gửi thử thách hình ảnh, video tương tác 3D, âm thanh công nghệ kích thích tò mò',
    iconName: 'Bot'
  },
  {
    id: 'puppet',
    name: 'Bạn Rối tay / Búp bê ngộ nghĩnh giao lưu',
    badge: '🧸 Rối tay / Búp bê',
    description: 'Rối tay sinh động hoặc bạn Búp bê xuất hiện trò chuyện, giao lưu âu yếm',
    example: 'Bạn Rối tay cất tiếng chào, kể chuyện dở dang, ôm ấp vỗ về tạo cảm xúc ấm áp',
    iconName: 'Smile'
  },
  {
    id: 'gift-box',
    name: 'Chiếc hộp bí mật / Rương kho báu',
    badge: '🎁 Hộp quà / Rương báu',
    description: 'Hộp quà thắt nơ rực rỡ hoặc rương báu chứa mẫu vật thật trải nghiệm đa giác quan',
    example: 'Trẻ chạm tay vào khe bí mật đoán vật, ngửi hương vị, gõ nghe âm thanh, mở rương báu',
    iconName: 'Gift'
  },
  {
    id: 'situation',
    name: 'Tình huống đời sống có vấn đề / Tiểu phẩm',
    badge: '🎭 Tình huống / Tiểu phẩm',
    description: 'Tình huống thực tế nảy sinh trong lớp hoặc tiểu phẩm nhỏ cần trẻ chung tay giải quyết',
    example: 'Hoạt cảnh thực tế nảy sinh thách thức, cô và trẻ cùng thảo luận tìm cách giải quyết',
    iconName: 'Theater'
  },
  {
    id: 'audio-secret',
    name: 'Âm thanh kỳ thú / Bức thư mật mã',
    badge: '🎵 Âm thanh / Mật mã',
    description: 'Âm thanh tiếng động thực tế bí ẩn hoặc bức thư mật mã từ người bạn phương xa',
    example: 'Bản tin âm thanh bí mật, phong bì thư khổng lồ kèm thẻ manh mối suy luận',
    iconName: 'Volume2'
  },
  {
    id: 'science-magic',
    name: 'Thí nghiệm vui / Hiện tượng kỳ diệu',
    badge: '🔬 Thí nghiệm / Kỳ diệu',
    description: 'Thao tác thí nghiệm nhỏ tạo hiệu ứng biến hóa bất ngờ "ồ, à" thu hút mọi ánh nhìn',
    example: 'Hiện tượng biến hóa màu sắc, phản chiếu ánh sáng, vật nổi chìm kích thích óc tò mò',
    iconName: 'FlaskConical'
  }
];

export interface CreativeOpeningResult {
  teacherActivity: string[];
  childrenActivity: string[];
  prepItems: string[];
  openingStyle: OpeningStyleId;
}

function cleanText(txt: string): string {
  if (!txt) return '';
  return txt
    .replace(/\([A-Z]{1,4}\s*[\d\.]+\)/gi, '')
    .replace(/["\n\r]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Resolves the targeted opening style.
 * If 'auto' or unspecified, dynamically rotates through the 7 distinct styles
 * based on click count and timestamp to guarantee each generation produces a fresh approach.
 */
export function resolveOpeningStyle(data: any): OpeningStyleId {
  const explicit = data?.openingStyle;
  const validStyles: OpeningStyleId[] = ['game', 'ai-tech', 'puppet', 'gift-box', 'situation', 'audio-secret', 'science-magic'];
  if (explicit && explicit !== 'auto' && validStyles.includes(explicit as OpeningStyleId)) {
    return explicit as OpeningStyleId;
  }

  let seedNum = 0;
  if (typeof data?.variationSeed === 'string') {
    for (let i = 0; i < data.variationSeed.length; i++) {
      seedNum = (seedNum * 37 + data.variationSeed.charCodeAt(i)) & 0x7fffffff;
    }
  } else if (typeof data?.variationSeed === 'number') {
    seedNum = Math.abs(data.variationSeed);
  }

  const count = typeof data?.generationCount === 'number' ? Math.abs(data.generationCount) : 0;
  const timeSeed = typeof data?.generationTimestamp === 'number'
    ? Math.abs(Math.floor(data.generationTimestamp / 1000))
    : Math.abs(Math.floor(Date.now() / 1000));
  const nameSeed = ((data?.lessonName || '').length * 7) + ((data?.mainTheme || '').length * 11);
  const index = (seedNum * 5 + count + timeSeed + nameSeed) % validStyles.length;
  return validStyles[index];
}

/**
 * Generates rich, realistic, age-differentiated, subject-specific openings for Step 1.
 * Strict compliance with preschool pedagogy:
 * - NO cliché puppets in distress or asking for help.
 * - NO virtual AI assistants or robot characters.
 * - NO magic boxes or treasure chests by default.
 * - NO TV gameshows or guessing lesson titles.
 * - NO mechanical insertion of lesson name into character dialogue.
 * - Direct 1-to-1 correspondence between teacher and children activities.
 * - Subject-grounded: Music uses melodies/rhythm; Literature uses expressive recitation/visuals;
 *   Math uses real classroom objects/shapes; Discovery uses multi-sensory real items;
 *   Art uses beautiful samples/colors; PE uses light warm-up walking & safety checks.
 */
export function generateCreativeOpening(data: any, domain?: ActivityDomain, forcedStyle?: string): CreativeOpeningResult {
  const lessonName = cleanText(data?.lessonName || 'bài học');
  const mainTheme = data?.mainTheme || 'Trường mầm non thân yêu';
  const isNhaTre =
    data?.ageGroup === '3-12-thang' ||
    data?.ageGroup === '12-18-thang' ||
    data?.ageGroup === '18-24-thang' ||
    data?.ageGroup === '24-36-thang';
  const isMG34 = data?.ageGroup === '3-4-tuoi';
  const isMG45 = data?.ageGroup === '4-5-tuoi';
  const isMG56 = data?.ageGroup === '5-6-tuoi';
  const isGhep = data?.ageGroup === 'lop-ghep';

  const style: OpeningStyleId = (forcedStyle && ['game', 'ai-tech', 'puppet', 'gift-box', 'situation', 'audio-secret', 'science-magic'].includes(forcedStyle as OpeningStyleId))
    ? (forcedStyle as OpeningStyleId)
    : resolveOpeningStyle(data);

  // -------------------------------------------------------------
  // 1. NHÀ TRẺ (18-24 THÁNG & 24-36 THÁNG)
  // Ưu tiên: Trực quan sinh động, vật thật, âm thanh vui tươi, lời nói ngắn 2-4 từ, cử chỉ âu yếm vỗ về.
  // -------------------------------------------------------------
  if (isNhaTre) {
    if (domain === 'music') {
      return {
        openingStyle: 'game',
        prepItems: [
          `- Xắc xô hiệu lệnh, bài hát/nhạc không lời thiếu nhi rộn ràng liên quan đến "${lessonName}".`,
          `- Không gian sàn lớp sạch sẽ, an toàn cho trẻ nhún nhảy theo nhạc.`
        ],
        teacherActivity: [
          `- Cô bật một đoạn giai điệu âm nhạc vui tươi, nở nụ cười tươi và vỗ tay theo nhịp: + "Bé ngoan ơi! Chúng mình cùng vỗ tay và lắc lư theo tiếng nhạc vui cùng cô nào!"`,
          `- Cô cùng trẻ nhún nhảy nhẹ nhàng, làm động tác nghiêng đầu, vỗ tay nhịp nhàng theo tiếng xắc xô: + "Nhún chân xinh... vỗ tay đều nào!"`,
          `- Cô trò chuyện ngắn gọn, dẫn dắt nhẹ nhàng vào bài học âm nhạc "${lessonName}".`
        ],
        childrenActivity: [
          `- Trẻ đứng quanh cô, cười tươi, tròn xoe mắt nhìn cô và lắc lư nhún nhảy theo nhịp nhạc.`,
          `- Trẻ bắt chước cô vỗ tay bập bẹ theo nhịp: + "Vỗ... vỗ!", + "Nhún... nhún!"`,
          `- Trẻ vui vẻ, hào hứng hướng mắt về phía cô giáo, sẵn sàng tham gia giờ học.`
        ]
      };
    }

    if (domain === 'literature') {
      return {
        openingStyle: 'situation',
        prepItems: [
          `- Bức tranh minh họa màu sắc tươi sáng, hình ảnh rõ nét, ngộ nghĩnh gắn với "${lessonName}".`,
          `- Chiếu ngồi sạch sẽ, ấm áp để trẻ quây quần bên cô.`
        ],
        teacherActivity: [
          `- Cô nhẹ nhàng vẫy tay gọi trẻ lại gần, giọng nói dịu dàng, âu yếm: + "Các bé ngoan ơi, lại đây ngồi gần bên cô nào!"`,
          `- Cô đưa bức tranh màu sắc tươi sáng ra trước mắt trẻ, dùng ngón tay chỉ vào hình ảnh gợi mở: + "Bé nhìn xem trong tranh có ai đây nhỉ?"`,
          `- Cô mỉm cười, giọng truyền cảm dẫn dắt vào bài: + "Hôm nay cô có bài thơ/câu chuyện rất hay, các bé cùng lắng tai nghe cô kể nhé!"`
        ],
        childrenActivity: [
          `- Trẻ xúm xít lại gần, ngồi ngoan ngoãn quanh cô giáo.`,
          `- Trẻ chăm chú nhìn vào bức tranh, chỉ ngón tay nhỏ bập bẹ nói: + "Cô ơi!", + "Đẹp quá!"`,
          `- Trẻ im lặng, háo hức chờ nghe cô đọc thơ / kể chuyện.`
        ]
      };
    }

    if (domain === 'object-activity') {
      return {
        openingStyle: 'situation',
        prepItems: [
          `- Bộ đồ chơi/học liệu trực quan đẹp mắt, an toàn, kích thước vừa tay cầm của trẻ.`,
          `- Bàn thấp hoặc thảm xốp êm ái cho trẻ ngồi thao tác.`
        ],
        teacherActivity: [
          `- Cô nhẹ nhàng mang khay đồ chơi đặt trước mặt trẻ, ánh mắt trìu mến: + "Bé ngoan ơi, nhìn xem cô có đồ chơi gì đẹp thế này!"`,
          `- Cô cầm đồ vật lên, lắc nhẹ phát ra âm thanh vui tai và đưa cho trẻ sờ: + "Bé cầm thử xem nào! Thích quá đúng không?"`,
          `- Cô khuyến khích trẻ phát âm từ ngắn và nhẹ nhàng dẫn vào bài tập thao tác với đồ vật.`
        ],
        childrenActivity: [
          `- Trẻ ngồi quây quần, tròn xoe mắt nhìn đồ chơi trên khay của cô.`,
          `- Trẻ giơ bàn tay nhỏ đón lấy đồ chơi, chạm sờ và bập bẹ: + "Đồ chơi!", + "Thích ạ!"`,
          `- Trẻ vui vẻ chuẩn bị tập thao tác cùng cô giáo.`
        ]
      };
    }

    // Mặc định Nhà trẻ: Trực quan vật thật gần gũi, thao tác nhẹ nhàng
    return {
      openingStyle: 'situation',
      prepItems: [
        `- Đồ dùng / vật thật trực quan đẹp mắt, an toàn, màu sắc rõ nét, kích thước vừa tay cầm của trẻ.`,
        `- Sân lớp hoặc thảm xốp êm ái, sạch sẽ.`
      ],
      teacherActivity: [
        `- Cô nhẹ nhàng âu yếm trò chuyện cùng trẻ: + "Các bé ngoan ơi, hôm nay cô có đồ dùng rất đẹp mang đến lớp mình này!"`,
        `- Cô giơ vật mẫu trực quan ra trước mắt từng trẻ, cho trẻ được sờ tay cảm nhận: + "Bé sờ xem có thích không nào?"`,
        `- Cô tươi cười dẫn dắt trẻ vào hoạt động một cách tự nhiên và ấm áp.`
      ],
      childrenActivity: [
        `- Trẻ quây quần quanh cô, ánh mắt rạng rỡ, thích thú.`,
        `- Trẻ giơ bàn tay nhỏ chạm nhẹ vào đồ dùng, bập bẹ phát âm theo cô.`,
        `- Trẻ sẵn sàng tâm thế vui vẻ bước vào giờ học.`
      ]
    };
  }

  // -------------------------------------------------------------
  // 2. MÔN ÂM NHẠC (MẪU GIÁO: 3-4, 4-5, 5-6 TUỔI & LỚP GHÉP)
  // Ưu tiên: Giai điệu, âm thanh, vận động nhẹ, nhạc cụ, cảm thụ âm nhạc vui tươi.
  // -------------------------------------------------------------
  if (domain === 'music') {
    return {
      openingStyle: 'game',
      prepItems: [
        `- File âm thanh/giai điệu bài hát vui tươi, xắc xô và thanh gõ đệm.`,
        `- Không gian lớp học thoáng đãng, sàn tập sạch sẽ.`
      ],
      teacherActivity: [
        `- Cô gõ một nhịp xắc xô vui tai, bật một đoạn giai điệu âm nhạc rộn ràng và tươi cười dẫn dắt: + "Xin chào tất cả những nốt nhạc xinh xắn! Chúng mình hãy cùng đứng lên nhún nhảy và vỗ tay theo giai điệu vui tươi này nào!"`,
        `- Cô cùng trẻ vận động tự do theo nhịp điệu (nghiêng đầu, vỗ tay theo phách, nhún chân nhịp nhàng).`,
        `- Cô đặt câu hỏi cảm thụ âm nhạc ngắn gọn: + "Giai điệu vừa rồi các con nghe thấy vui tươi hay êm dịu? Âm nhạc luôn mang đến cho chúng mình niềm vui đúng không nào?"`,
        `- Cô chuyển tiếp tự nhiên vào hoạt động âm nhạc trọng tâm của bài học "${lessonName}".`
      ],
      childrenActivity: [
        `- Trẻ nhanh nhẹn đứng dậy, tươi cười nhún nhảy và vỗ tay nhịp nhàng theo giai điệu âm nhạc cùng cô.`,
        `- Trẻ hào hứng trả lời câu hỏi của cô: + "Giai điệu rất vui tươi ạ!"`,
        `- Trẻ ổn định chỗ ngồi ngay ngắn, mắt sáng ngời sẵn sàng bước vào giờ học âm nhạc.`
      ]
    };
  }

  // -------------------------------------------------------------
  // 3. MÔN VĂN HỌC (THƠ, TRUYỆN)
  // Ưu tiên: Cảm thụ nghệ thuật, giọng đọc diễn cảm, hình ảnh gợi mở, âm thanh thiên nhiên, câu đố đồng dao.
  // -------------------------------------------------------------
  if (domain === 'literature') {
    return {
      openingStyle: 'situation',
      prepItems: [
        `- Tranh minh họa nghệ thuật / sa bàn cảnh vật đẹp mắt liên quan đến bối cảnh tác phẩm "${lessonName}".`,
        `- Đoạn âm thanh tự nhiên nhẹ nhàng (tiếng chim hót, tiếng suối reo, tiếng gió thổi) làm nền mở đầu.`
      ],
      teacherActivity: [
        `- Cô tạo không gian lớp học lắng đọng, bật đoạn âm thanh êm dịu và đọc một câu đố dân gian / câu thơ gợi mở liên quan đến tác phẩm: + "Lắng nghe... lắng nghe! Các con hãy lắng nghe tiếng âm thanh quen thuộc này và xem điều gì đang đến nhé!"`,
        `- Cô giơ bức tranh minh họa nghệ thuật với gam màu ấm áp, giọng truyền cảm: + "Bức tranh này gợi cho các con cảm xúc gì? Khung cảnh trong tranh thật đẹp và chan chứa bao điều thú vị!"`,
        `- Cô dẫn dắt tự nhiên vào tác phẩm: + "Vẻ đẹp ấy đã được tác giả gửi gắm trọn vẹn qua bài thơ/câu chuyện '${lessonName}'. Cô mời các con cùng lắng nghe nhé!"`
      ],
      childrenActivity: [
        `- Trẻ im lặng lắng nghe đoạn âm thanh êm dịu, ánh mắt tò mò hướng về phía cô giáo.`,
        `- Trẻ quan sát bức tranh minh họa, hào hứng phát biểu cảm nhận ban đầu: + "Tranh đẹp quá cô ơi!", + "Con thấy khung cảnh rất ấm áp ạ!"`,
        `- Trẻ ngồi ngay ngắn, chăm chú lắng nghe cô bắt đầu bài học văn học.`
      ]
    };
  }

  // -------------------------------------------------------------
  // 4. MÔN LÀM QUEN VỚI TOÁN
  // Ưu tiên: Đồ vật trực quan quen thuộc, tình huống toán học thực tế, so sánh/phân loại/đếm tự nhiên.
  // -------------------------------------------------------------
  if (domain === 'math') {
    return {
      openingStyle: 'game',
      prepItems: [
        `- Đồ dùng học tập trực quan quen thuộc trong lớp học (khối hình, đồ chơi, thẻ hình liên quan đến "${lessonName}").`,
        `- Xắc xô hiệu lệnh hoặc nhạc nền khởi động nhẹ nhàng.`
      ],
      teacherActivity: [
        `- Cô tổ chức một tình huống tương tác thực tế ngắn ngay trong lớp học: + "Các con ơi! Hôm nay lớp mình chuẩn bị xếp dọn lại các góc chơi thật ngăn nắp. Ai tinh mắt quan sát xem xung quanh lớp có những đồ dùng đồ chơi gì nào?"`,
        `- Cô mời 1 - 2 trẻ chỉ vào các đồ vật quen thuộc và gợi mở yếu tố toán học: + "Bạn nào chỉ cho cô những đồ vật có màu sắc/hình dáng/số lượng mà con nhìn thấy nào?"`,
        `- Cô khen ngợi sự nhanh mắt của trẻ và dẫn dắt tự nhiên: + "Đôi mắt của các con rất tinh tường! Hôm nay cô con mình sẽ cùng nhau khám phá thêm nhiều điều kỳ thú qua bài học '${lessonName}' nhé!"`
      ],
      childrenActivity: [
        `- Trẻ hào hứng hướng mắt quan sát xung quanh lớp học, tích cực giơ tay phát biểu.`,
        `- Trẻ tự tin gọi tên các đồ vật quen thuộc và nhận xét đặc điểm hình dáng, số lượng: + "Thưa cô, con thấy có những khối đồ chơi ạ!"`,
        `- Trẻ ngồi trật tự vào bàn học, sẵn sàng tiếp nhận bài học toán.`
      ]
    };
  }

  // -------------------------------------------------------------
  // 5. MÔN TẠO HÌNH
  // Ưu tiên: Cảm thụ thẩm mỹ, ngắm nhìn sản phẩm mẫu đẹp mắt, nguyên vật liệu đa dạng, khơi gợi ý tưởng sáng tạo.
  // -------------------------------------------------------------
  if (domain === 'art') {
    return {
      openingStyle: 'situation',
      prepItems: [
        `- Tranh ảnh nghệ thuật / sản phẩm mẫu sắc màu hài hòa, bố cục đẹp mắt về "${lessonName}".`,
        `- Giá trưng bày tranh hoặc khay đựng học liệu mở phong phú.`
      ],
      teacherActivity: [
        `- Cô tạo sự chú ý bằng cách trưng bày tác phẩm mẫu đẹp mắt trước lớp: + "Các con hãy cùng ngắm nhìn tác phẩm tuyệt đẹp này và cho cô biết con có cảm nhận gì đầu tiên?"`,
        `- Cô đàm thoại gợi mở cảm xúc thẩm mỹ: + "Màu sắc trong bức tranh được phối hợp như thế nào? Đường nét và bố cục có gì đặc biệt khiến con thích thú?"`,
        `- Cô khích lệ tinh thần sáng tạo: + "Đôi bàn tay khéo léo của các họa sĩ nhí lớp mình hôm nay chắc chắn cũng sẽ tạo nên những tác phẩm tuyệt vời về '${lessonName}'. Chúng mình cùng bắt đầu nhé!"`
      ],
      childrenActivity: [
        `- Trẻ mở to mắt ngắm nhìn tác phẩm nghệ thuật, trầm trồ trước màu sắc rực rỡ và bố cục hài hòa.`,
        `- Trẻ sôi nổi chia sẻ cảm nhận: + "Bức tranh có màu sắc rất tươi sáng ạ!", + "Con thích chi tiết này lắm cô ơi!"`,
        `- Trẻ háo hức chuẩn bị đồ dùng để tự tay sáng tạo sản phẩm.`
      ]
    };
  }

  // -------------------------------------------------------------
  // 6. MÔN KHÁM PHÁ (KHOA HỌC / MTXQ / XÃ HỘI)
  // Ưu tiên: Vật thật gần gũi, hiện tượng đời sống, đa giác quan (nhìn, sờ, ngửi, nghe), kích thích tò mò tự nhiên.
  // -------------------------------------------------------------
  if (domain === 'discovery' || domain === 'social-discovery') {
    return {
      openingStyle: 'situation',
      prepItems: [
        `- Mẫu vật thật hoặc hiện vật đời sống gần gũi, an toàn liên quan đến "${lessonName}".`,
        `- Khay đựng học liệu sạch sẽ phục vụ trải nghiệm đa giác quan.`
      ],
      teacherActivity: [
        `- Cô mang vật thật gần gũi đặt trên bàn trước mặt trẻ, khơi gợi sự quan sát tự nhiên: + "Các con hãy chú ý quan sát xem hôm nay cô mang đến lớp mình điều gì đặc biệt đây?"`,
        `- Cô cho trẻ sử dụng các giác quan để cảm nhận (nhìn màu sắc, sờ bề mặt, ngửi mùi hương nhẹ): + "Con nhìn thấy điều gì? Khi chạm tay vào con cảm nhận thế nào?"`,
        `- Cô chốt lại và dẫn dắt tự nhiên: + "Thế giới xung quanh chúng mình có biết bao điều kỳ thú. Hôm nay cô con mình cùng nhau tìm hiểu thật kỹ về '${lessonName}' nhé!"`
      ],
      childrenActivity: [
        `- Trẻ chăm chú dõi mắt nhìn vào vật thật trên bàn, ánh mắt tò mò thích thú.`,
        `- Trẻ đưa tay chạm thử, quan sát kỹ lưỡng và hào hứng trả lời: + "Thưa cô, con thấy rất nhẵn và có màu đẹp ạ!"`,
        `- Trẻ tập trung cao độ, sẵn sàng tham gia hoạt động khám phá.`
      ]
    };
  }

  // -------------------------------------------------------------
  // 7. MÔN GIÁO DỤC THỂ CHẤT (VẬN ĐỘNG CƠ BẢN)
  // Ưu tiên: Kiểm tra trang phục/sức khỏe an toàn, vận động nhẹ nhàng theo nhạc, tạo tâm thế phấn khởi.
  // -------------------------------------------------------------
  if (domain === 'physical-edu') {
    return {
      openingStyle: 'game',
      prepItems: [
        `- Sân tập sạch sẽ, an toàn, bằng phẳng; xắc xô hiệu lệnh.`,
        `- Nhạc thiếu nhi vui tươi rộn rã làm nền cho các kiểu đi khởi động.`
      ],
      teacherActivity: [
        `- Cô tập trung trẻ, kiểm tra trang phục, giày dép và sức khỏe của trẻ: + "Hôm nay có bạn nào cảm thấy mệt mỏi hay đau chân không? Trang phục của các con đã gọn gàng sẵn sàng chưa nào?"`,
        `- Cô bật nhạc vui tươi, dùng hiệu lệnh xắc xô hướng dẫn trẻ khởi động đi thành vòng tròn kết hợp các kiểu đi: đi thường -> đi bằng mũi chân -> đi thường -> đi bằng gót chân -> chạy chậm -> chạy nhanh -> về đội hình hàng dọc dãn cách.`,
        `- Lời dẫn hào hứng: + "Khởi động rất xuất sắc! Bây giờ cô mời các vận động viên nhí cùng dãn hàng chuẩn bị bước vào bài tập '${lessonName}' nhé!"`
      ],
      childrenActivity: [
        `- Trẻ đứng ngay ngắn, tự tin kiểm tra trang phục và đồng thanh trả lời: + "Chúng con khỏe mạnh ạ!"`,
        `- Trẻ đi thành vòng tròn nhịp nhàng theo hiệu lệnh xắc xô và nền nhạc vui tươi.`,
        `- Trẻ dãn hàng đều đặn, mắt hướng về cô với tinh thần thể thao phấn khởi.`
      ]
    };
  }

  // -------------------------------------------------------------
  // 8. CHỮ CÁI (LÀM QUEN / TẬP TÔ / TRÒ CHƠI CHỮ CÁI)
  // Ưu tiên: Giao tiếp tự nhiên, hình ảnh trực quan, đồ vật, câu chuyện hoặc trò chơi ngôn ngữ gần gũi.
  // -------------------------------------------------------------
  if (domain === 'letters') {
    return {
      openingStyle: 'game',
      prepItems: [
        `- Thẻ chữ cái, tranh ảnh có từ ngữ chứa chữ cái mục tiêu của bài "${lessonName}".`,
        `- Khay cát hoặc bảng con cho trẻ trải nghiệm nét chữ.`
      ],
      teacherActivity: [
        `- Cô cùng trẻ chơi trò chơi khởi động ngón tay vui nhộn "Ngón tay khiêu vũ": + "Đôi bàn tay xinh xắn của chúng mình đâu rồi? Cùng múa ngón tay theo điệu nhạc với cô nào!"`,
        `- Cô đưa bức tranh sinh động chứa từ ngữ quen thuộc ra trước lớp: + "Bạn nào tinh mắt tìm xem trong bức tranh có chữ cái xinh xắn nào mà chúng mình sắp được làm quen?"`,
        `- Cô mỉm cười khích lệ và giới thiệu bài học chữ cái "${lessonName}" một cách tự nhiên.`
      ],
      childrenActivity: [
        `- Trẻ hào hứng giơ các ngón tay nhỏ múa theo điệu nhạc cùng cô giáo.`,
        `- Trẻ chăm chú nhìn vào bức tranh, hào hứng giơ tay phát hiện chữ cái: + "Con thấy chữ cái đây rồi ạ!"`,
        `- Trẻ ngồi ngay ngắn vào bàn, sẵn sàng bước vào giờ học chữ cái.`
      ]
    };
  }

  // -------------------------------------------------------------
  // 9. TÌNH CẢM & KỸ NĂNG XÃ HỘI
  // Ưu tiên: Trải nghiệm thực tế đời thường, cảm xúc chân thực và tình huống gần gũi với cuộc sống của trẻ.
  // -------------------------------------------------------------
  if (domain === 'social-emotional') {
    return {
      openingStyle: 'situation',
      prepItems: [
        `- Tranh tình huống thực tế hoặc đoạn hoạt cảnh gần gũi với đề tài "${lessonName}".`,
        `- Không gian lớp học thân thiện, ấm áp.`
      ],
      teacherActivity: [
        `- Cô ngồi quây quần cùng trẻ, trò chuyện thân mật bằng một tình huống thực tế xảy ra trong sinh hoạt hàng ngày: + "Các con ơi, trong giờ chơi hôm nay, có một tình huống rất thú vị diễn ra, chúng mình cùng lắng nghe nhé!"`,
        `- Cô kể lại tình huống ngắn gọn, gợi mở cảm xúc: + "Nếu là con trong tình huống đó, con sẽ cảm thấy thế nào và làm gì?"`,
        `- Cô lắng nghe trẻ chia sẻ và dẫn dắt nhẹ nhàng vào bài học kỹ năng sống "${lessonName}".`
      ],
      childrenActivity: [
        `- Trẻ quây quần quanh cô, chăm chú lắng nghe tình huống với ánh mắt đồng cảm.`,
        `- Trẻ tự tin giơ tay bày tỏ suy nghĩ chân thật: + "Thưa cô, con sẽ giúp bạn ạ!", + "Con thấy rất vui ạ!"`,
        `- Trẻ sẵn sàng tiếp thu bài học kỹ năng sống bổ ích.`
      ]
    };
  }

  // -------------------------------------------------------------
  // 10. HOẠT ĐỘNG NGOÀI TRỜI
  // Ưu tiên: Quan sát thiên nhiên, thời tiết, kiểm tra trang phục và dặn dò an toàn.
  // -------------------------------------------------------------
  if (domain === 'outdoor') {
    return {
      openingStyle: 'situation',
      prepItems: [
        `- Giày dép, mũ nón gọn gàng, phù hợp thời tiết.`,
        `- Sân trường thoáng mát, an toàn để trẻ quan sát "${lessonName}".`
      ],
      teacherActivity: [
        `- Cô tập trung trẻ trước cửa lớp, kiểm tra trang phục, giày dép và đội mũ nón ngay ngắn: + "Hôm nay thời tiết thế nào các con? Các con đã sẵn sàng ra sân trường dạo chơi cùng cô chưa?"`,
        `- Cô nhắc nhở quy định an toàn khi hoạt động ngoài trời: + "Khi ra sân trường, các con đi theo hàng, không xô đẩy bạn và chú ý lắng nghe hiệu lệnh của cô nhé!"`,
        `- Cô dẫn trẻ nhẹ nhàng ra địa điểm quan sát đề tài "${lessonName}".`
      ],
      childrenActivity: [
        `- Trẻ đứng ngay ngắn thành 2 hàng, kiểm tra mũ nón, giày dép theo hướng dẫn.`,
        `- Trẻ đồng thanh hưởng ứng: + "Chúng con sẵn sàng rồi ạ!"`,
        `- Trẻ vui tươi nối bước nhau ra sân trường theo sự hướng dẫn của cô.`
      ]
    };
  }

  // -------------------------------------------------------------
  // 11. HOẠT ĐỘNG GÓC
  // Ưu tiên: Trò chuyện về các góc chơi, thỏa thuận vai chơi, bầu nhóm trưởng tự nguyện.
  // -------------------------------------------------------------
  if (domain === 'corners') {
    return {
      openingStyle: 'game',
      prepItems: [
        `- Các góc chơi được sắp xếp ngăn nắp, đồ chơi phong phú, hấp dẫn.`,
        `- Nhạc thiếu nhi nhẹ nhàng làm nền cho giờ chơi.`
      ],
      teacherActivity: [
        `- Cô cùng trẻ hát vang một bài hát vui tươi về chủ đề "${mainTheme}": + "Hôm nay lớp mình có những góc chơi nào đã sẵn sàng đón các bé đến vui chơi?"`,
        `- Cô trò chuyện về nội dung chơi ở từng góc: + "Góc xây dựng hôm nay các bác thợ sẽ xây công trình gì? Góc phân vai các đầu bếp nhí sẽ nấu món ngon nào?"`,
        `- Cô cho trẻ thỏa thuận vai chơi, nhắc nhở đoàn kết và nhẹ nhàng cho trẻ về các góc chơi đã chọn.`
      ],
      childrenActivity: [
        `- Trẻ hát vang cùng cô, ánh mắt rạng rỡ hướng về các góc chơi quen thuộc.`,
        `- Trẻ sôi nổi đăng ký góc chơi: + "Thưa cô, con chơi ở góc xây dựng ạ!", + "Con làm bác sĩ khám bệnh ạ!"`,
        `- Trẻ nhẹ nhàng di chuyển về góc chơi của mình, tự giác nhận đồ dùng.`
      ]
    };
  }

  // -------------------------------------------------------------
  // 12. DẠY TRÒ CHƠI MỚI (NEW-GAME)
  // Ưu tiên: Tạo tình huống bất ngờ dẫn dắt vào trò chơi, kích thích tinh thần thể thao đồng đội.
  // -------------------------------------------------------------
  if (domain === 'new-game') {
    return {
      openingStyle: 'game',
      prepItems: [
        `- Dụng cụ phục vụ trò chơi "${lessonName}" (thẻ hình, cờ, vạch mức, bóng...).`,
        `- Sân chơi rộng rãi, bằng phẳng, đảm bảo an toàn.`
      ],
      teacherActivity: [
        `- Cô tạo sự chú ý bằng một nhịp xắc xô rộn rã: + "Các bé ngoan ơi! Hôm nay cô mang đến cho lớp mình một trò chơi vô cùng kỳ thú và sôi nổi!"`,
        `- Cô đặt câu hỏi gợi mở liên quan đến luật chơi: + "Ai muốn thử tài nhanh mắt, nhanh chân cùng các bạn nào?"`,
        `- Cô hào hứng giới thiệu tên trò chơi mới "${lessonName}" và mời trẻ ngồi quây quần chuẩn bị lắng nghe cách chơi.`
      ],
      childrenActivity: [
        `- Trẻ reo vui, vỗ tay hào hứng khi nghe cô giới thiệu trò chơi mới.`,
        `- Cả lớp đồng thanh hưởng ứng: + "Chúng con thích lắm ạ!"`,
        `- Trẻ nhanh chóng ổn định chỗ ngồi, tập trung quan sát cô hướng dẫn.`
      ]
    };
  }

  // -------------------------------------------------------------
  // 13. MẶC ĐỊNH CHO CÁC MÔN CÒN LẠI (TỔNG QUÁT)
  // Mở đầu tự nhiên, giao tiếp gần gũi, câu đố hoặc trò chuyện đời thường.
  // -------------------------------------------------------------
  return {
    openingStyle: 'situation',
    prepItems: [
      `- Tranh ảnh trực quan hoặc hiện vật gần gũi liên quan đến "${lessonName}".`,
      `- Không gian lớp học thân thiện, ấm áp.`
    ],
    teacherActivity: [
      `- Cô trò chuyện thân mật, tự nhiên cùng trẻ về những trải nghiệm quen thuộc hàng ngày: + "Mỗi ngày đến trường các con thấy có những điều gì khiến mình cảm thấy vui vẻ và thích thú nhất?"`,
      `- Cô lắng nghe trẻ chia sẻ, khéo léo kết nối với nội dung bài học: + "Những điều các con vừa chia sẻ thật tuyệt vời! Hôm nay cô con mình sẽ cùng nhau tìm hiểu thêm về bài học '${lessonName}' nhé!"`,
      `- Cô giới thiệu bài học ngắn gọn, tự nhiên và dẫn dắt trẻ vào bước tiếp theo.`
    ],
    childrenActivity: [
      `- Trẻ ngồi ngay ngắn, ánh mắt tươi vui, hào hứng lắng nghe câu hỏi của cô.`,
      `- Nhiều cánh tay giơ lên, trẻ tự tin chia sẻ suy nghĩ và cảm xúc chân thật của mình.`,
      `- Trẻ ổn định trật tự, tập trung theo dõi hoạt động tiếp theo của cô giáo.`
    ]
  };
}

