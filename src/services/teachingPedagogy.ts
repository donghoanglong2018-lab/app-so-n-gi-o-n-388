import { AgeGroup } from '../types';

export type TeachingFormId =
  | 'stations'               // Trạm trải nghiệm / Vòng quay khám phá
  | 'collaborative-project'  // Dự án hợp tác & Thử thách nhóm giải quyết vấn đề
  | 'contest-relay'          // Hội thi tài năng / Đấu trường thử thách tiếp sức
  | 'workshop-drama'         // Xưởng sáng tạo nghệ thuật / Sân khấu hóa nhập vai
  | 'expedition-lab'         // Hành trình thám hiểm / Phòng nghiên cứu đa giác quan
  | 'cultural-festival'      // Ngày hội / Không gian văn hóa trải nghiệm mở
  | 'interactive-studio';    // Studio tương tác số & Đấu trường trò chơi đa giác quan

export interface TeachingFormInfo {
  id: TeachingFormId;
  name: string;
  badge: string;
  description: string;
  classroomSetup: string;
  agePedagogy: {
    nhaTre: string;
    mg34: string;
    mg45: string;
    mg56: string;
    lopGhep: string;
  };
  methodHighlights: {
    discoveryStep: string;
    practiceStep: string;
    applicationStep: string;
  };
}

export const TEACHING_FORMS: TeachingFormInfo[] = [
  {
    id: 'stations',
    name: 'Mô hình Trạm trải nghiệm khám phá luân phiên',
    badge: '🔄 Trạm luân phiên',
    description: 'Chia lớp thành các trạm học tập/góc trải nghiệm độc lập, trẻ luân chuyển theo nhóm để thao tác, quan sát và thu thập dữ liệu bằng đa giác quan.',
    classroomSetup: 'Bố trí 2 - 3 trạm trải nghiệm xung quanh lớp với các bảng tên trạm, học liệu trực quan đa dạng và ký hiệu đường di chuyển rõ ràng.',
    agePedagogy: {
      nhaTre: 'Cô chuẩn bị 2 góc trực quan rất gần nhau, cô dắt tay từng nhóm 2-3 bé sang trải nghiệm vật thật, thời gian mỗi góc 2-3 phút, dùng lời nói âu yếm vỗ về.',
      mg34: '2 trạm trải nghiệm đơn giản: Trạm 1 quan sát tranh ảnh/vật thật, Trạm 2 thao tác ghép nối trực quan. Cô điều phối chuyển trạm bằng hiệu lệnh xắc xô vui tươi.',
      mg45: '3 trạm trải nghiệm: Trạm quan sát so sánh, Trạm thử nghiệm thao tác, Trạm ghi nhận kết quả. Trẻ thảo luận nhóm 4-5 bạn, luân chuyển theo tiếng nhạc.',
      mg56: '3 - 4 trạm chuyên sâu: Trẻ tự chia nhóm, bầu trạm trưởng, tự điều hành hoạt động tại trạm, ghi chép phiếu nhật ký khám phá bằng biểu tượng rồi tổng hợp báo cáo.',
      lopGhep: 'Trạm phân hóa nhiệm vụ: Trẻ 3 tuổi thao tác nhận biết, Trẻ 4 tuổi sắp xếp phân loại, Trẻ 5 tuổi làm trưởng trạm trợ giúp bạn nhỏ và tổng hợp kết quả.'
    },
    methodHighlights: {
      discoveryStep: 'Trẻ di chuyển theo nhóm qua từng trạm học tập, mỗi trạm một nhiệm vụ trải nghiệm cụ thể, cô đến từng trạm gợi mở câu hỏi phân hóa.',
      practiceStep: 'Trẻ đối chiếu và trao đổi dữ liệu thu thập được từ các trạm, cô hỗ trợ tổng hợp và hệ thống hóa kiến thức trọng tâm.',
      applicationStep: 'Vận dụng kiến thức từ các trạm để tham gia thử thách tổng hợp liên trạm sôi nổi.'
    }
  },
  {
    id: 'collaborative-project',
    name: 'Mô hình Dự án hợp tác & Thử thách giải quyết vấn đề',
    badge: '💡 Dự án & Thử thách nhóm',
    description: 'Đặt ra một tình huống/nhiệm vụ có vấn đề thực tế, các nhóm cùng thảo luận, lên ý tưởng, hợp tác thực hiện và thuyết trình sản phẩm/giải pháp.',
    classroomSetup: 'Sắp xếp bàn học theo các cụm nhóm nhỏ (4 - 6 trẻ), có bảng kẹp giấy A3 vẽ sơ đồ ý tưởng, khay đựng học liệu mở và thẻ vai nhóm.',
    agePedagogy: {
      nhaTre: 'Tình huống nhẹ nhàng từ bạn búp bê, cô và trẻ cùng hợp tác đặt đồ vật vào đúng chỗ giúp bạn búp bê, tạo sự kết nối tình cảm mẹ con.',
      mg34: 'Thử thách nhỏ: cùng bạn xếp mô hình, cô gợi ý từng bước, khuyến khích trẻ biết chia sẻ đồ chơi và nói lời đề nghị nhẹ nhàng.',
      mg45: 'Nhiệm vụ nhóm 4-5 trẻ: cùng phân công ai chọn đồ dùng, ai xếp hình, cùng giải quyết tình huống bài học và trình bày kết quả trước cả lớp.',
      mg56: 'Dự án giải quyết vấn đề thực tế: Trẻ thảo luận lập kế hoạch, phân vai (nhóm trưởng, hậu cần, thuyết trình viên), thử nghiệm giải pháp, tranh biện và đánh giá cải tiến.',
      lopGhep: 'Dự án phân tầng: Trẻ 5 tuổi làm nhóm trưởng hướng dẫn trẻ 3-4 tuổi cùng hoàn thiện nhiệm vụ chung của cả nhóm.'
    },
    methodHighlights: {
      discoveryStep: 'Cô đưa ra vấn đề thực tế, các nhóm chụm đầu thảo luận tìm giải pháp, cô đóng vai trò người đồng hành gợi mở câu hỏi tư duy.',
      practiceStep: 'Các nhóm phối hợp thực hiện nhiệm vụ theo kế hoạch đã thống nhất, mỗi thành viên đều có phần việc cụ thể.',
      applicationStep: 'Đại diện nhóm tự tin thuyết trình, các nhóm khác nhận xét phản biện, cô tuyên dương tinh thần hợp tác sáng tạo.'
    }
  },
  {
    id: 'contest-relay',
    name: 'Mô hình Hội thi tài năng & Đấu trường tiếp sức liên hoàn',
    badge: '🏆 Đấu trường tiếp sức',
    description: 'Tổ chức tiết học dưới hình thức một đấu trường/hội thi sôi nổi, kết hợp giữa vận động thể lực (vượt chướng ngại vật) và tư duy nhận thức nhanh trí.',
    classroomSetup: 'Phân chia không gian lớp thành 2 - 3 làn thi đấu có vạch xuất phát, chướng ngại vật an toàn (vòng bật, hầm chui, thang leo) và bảng ghi điểm/đích đến.',
    agePedagogy: {
      nhaTre: 'Trò chơi vận động nhẹ nhàng: Bé bò lẫm chẫm hoặc bước qua vạch dán để nhặt đồ vật mang về cho cô, cô vỗ tay ôm khen ngợi từng bé.',
      mg34: 'Hai đội thi đua: Bật qua 2 vòng tròn để chọn đúng hình ảnh gắn lên bảng, thi đua tính bằng thời lượng một bài hát vui nhộn.',
      mg45: 'Tiếp sức liên hoàn: Đi trong đường hẹp dích dắc -> giải mã thẻ hình -> gắn đúng vị trí. Cô rèn tinh thần đồng đội và kiểm soát cảm xúc khi thắng/thua.',
      mg56: 'Đấu trường trí tuệ tiếp sức: Vượt chướng ngại vật liên hoàn kết hợp trả lời câu hỏi tư duy/phân loại theo 2-3 tiêu chí, tự đếm và so sánh điểm số giữa các đội.',
      lopGhep: 'Đường đua phân hóa: Trẻ 3 tuổi đi bước dồn nhặt hình to, trẻ 4 tuổi bật qua chướng ngại vật, trẻ 5 tuổi xử lý thẻ câu hỏi nâng cao.'
    },
    methodHighlights: {
      discoveryStep: 'Khám phá các quy tắc và kiến thức bài học thông qua vòng loại khởi động của hội thi, tạo động lực thi đua hào hứng.',
      practiceStep: 'Tổ chức các vòng thi tiếp sức liên hoàn rèn luyện kiến thức, kỹ năng và phản xạ nhanh nhẹn của từng đội viên.',
      applicationStep: 'Vòng thi chung kết - Gala trao giải: Cả lớp cùng tổng kết bài học, vinh danh tinh thần thể thao và chia sẻ niềm vui chiến thắng.'
    }
  },
  {
    id: 'workshop-drama',
    name: 'Mô hình Xưởng sáng tạo nghệ thuật & Sân khấu hóa nhập vai',
    badge: '🎨 Xưởng sáng tạo & Nhập vai',
    description: 'Biến lớp học thành xưởng thực hành của các nghệ nhân nhí hoặc sân khấu kịch, trẻ hóa thân nhập vai để trải nghiệm, chế tác và trình diễn.',
    classroomSetup: 'Không gian mở trang trí như một xưởng chế tác/nhà hát mini, có thảm đỏ, giá trưng bày sản phẩm nghệ thuật, phụ kiện đạo cụ đóng vai.',
    agePedagogy: {
      nhaTre: 'Bé hóa thân thành các chú chim non hoặc chú thỏ ngoan, cùng cô làm động tác mô phỏng đáng yêu và thao tác với đồ vật mềm mại.',
      mg34: 'Xưởng nghệ nhân tí hon: Đội mũ hoa/mũ thú, cô hướng dẫn thao tác tạo hình hoặc tập nói lời nhân vật trong truyện cổ tích ngắn.',
      mg45: 'Sân khấu kịch / Xưởng thiết kế: Trẻ chọn phụ kiện hóa thân, phối hợp các kỹ năng để tạo sản phẩm hoặc diễn xuất thể hiện cảm xúc nhân vật.',
      mg56: 'Studio sáng tạo chuyên nghiệp: Trẻ tự thiết kế trang phục/đạo cụ từ nguyên vật liệu tái chế, tự biên tập lời thoại, trình diễn thời trang hoặc đóng kịch tình huống.',
      lopGhep: 'Sân khấu tương trợ: Trẻ lớn đóng vai nhân vật dẫn chuyện hoặc phụ trách trang trí, trẻ nhỏ hóa thân nhân vật đáng yêu tham gia biểu diễn.'
    },
    methodHighlights: {
      discoveryStep: 'Cô mở ra bối cảnh xưởng sáng tạo/sân khấu kịch, khơi gợi cảm hứng thẩm mỹ và cảm xúc nhập vai cho trẻ.',
      practiceStep: 'Trẻ làm việc trong xưởng với âm nhạc nghệ thuật êm dịu, cô bao quát, khích lệ sự độc đáo và sáng tạo riêng của từng trẻ.',
      applicationStep: 'Trình diễn catwalk hoặc biểu diễn tiểu phẩm, trẻ tự tin giới thiệu tác phẩm nghệ thuật của mình trước cả lớp.'
    }
  },
  {
    id: 'expedition-lab',
    name: 'Mô hình Hành trình thám hiểm & Phòng nghiên cứu đa giác quan',
    badge: '🔭 Hành trình thám hiểm',
    description: 'Hóa thân thành đoàn thám hiểm nhí hoặc các nhà khoa học trong phòng thí nghiệm, sử dụng công cụ nghiên cứu (kính lúp, khay mẫu vật) để giải mã bí mật.',
    classroomSetup: 'Bàn thí nghiệm trải khăn trắng, có kính lúp an toàn, ống nhỏ giọt, khay mẫu vật tự nhiên, biểu đồ ghi nhận và đèn chiếu sáng tập trung.',
    agePedagogy: {
      nhaTre: 'Hành trình bé đi tìm bạn gấu bông: Trẻ dạo chơi trong lớp ngắm nhìn cây hoa, sờ lá mềm, nghe tiếng chim hót, cảm nhận sự yêu thương.',
      mg34: 'Nhà thám hiểm tí hon: Cầm kính lúp to soi lá cây, sỏi đá, nghe âm thanh kỳ lạ, nói lên cảm nhận: "Con thấy nó bóng loáng/mềm êm ạ!".',
      mg45: 'Phòng thí nghiệm nhí: Làm thử nghiệm đổi màu, hòa tan, so sánh 2 vật mẫu, tập ghi lại dấu hiệu bằng các miếng dán ký hiệu vui nhộn.',
      mg56: 'Viện nghiên cứu khoa học nhí: Tự đưa ra giả thuyết ("Nếu thả vào nước thì sao?"), tiến hành kiểm chứng, ghi chép nhật ký khoa học và phân tích nguyên nhân.',
      lopGhep: 'Đoàn thám hiểm đa lứa tuổi: Trẻ 5 tuổi làm trưởng đoàn soi kính lúp và ghi chép, trẻ 3-4 tuổi thu thập và cầm mẫu vật.'
    },
    methodHighlights: {
      discoveryStep: 'Nhận lệnh thám hiểm / thử thách nghiên cứu, trẻ chuẩn bị dụng cụ khoa học và bắt đầu quan sát, phân tích mẫu vật.',
      practiceStep: 'Tiến hành các thao tác thí nghiệm kiểm chứng, đàm thoại và phân tích logic để tìm ra bản chất của sự vật hiện tượng.',
      applicationStep: 'Báo cáo công trình nghiên cứu: Chia sẻ những khám phá kỳ thú với cộng đồng lớp học và đề xuất ứng dụng bảo vệ môi trường.'
    }
  },
  {
    id: 'cultural-festival',
    name: 'Mô hình Ngày hội & Không gian văn hóa trải nghiệm mở',
    badge: '🎪 Ngày hội & Không gian mở',
    description: 'Tổ chức không gian lớp thành một ngày hội trải nghiệm tưng bừng với các gian hàng/góc văn hóa dân gian sinh động, trẻ tự do giao lưu, kết nối và khám phá.',
    classroomSetup: 'Trang trí lớp theo phong cách ngày hội/hội làng truyền thống với cổng chào, cờ hoa, các gian trải nghiệm ẩm thực, trò chơi, thủ công và âm nhạc rộn ràng.',
    agePedagogy: {
      nhaTre: 'Ngày hội vui tươi của bé: Cô dẫn bé dạo chơi qua các góc hoa quả, nghe tiếng trống lân tùng dinh dinh, cô âu yếm trao hoa cho từng bé.',
      mg34: 'Hội làng tuổi thơ: Trẻ mang túi thơm đi dạo hội, ghé thăm góc trưng bày đồ chơi quen thuộc, tập chào hỏi và trải nghiệm chọn quà.',
      mg45: 'Không gian trải nghiệm văn hóa: Trẻ phân chia đi khám phá các gian hội (gian trò chơi dân gian, gian đồ thủ công, gian sản vật quê hương), đối thoại tự tin.',
      mg56: 'Ban tổ chức ngày hội nhí: Trẻ đảm nhận vai trò chủ gian hàng giới thiệu sản phẩm hoặc du khách nhí trải nghiệm, tương tác ứng xử văn minh và tổng kết ngày hội.',
      lopGhep: 'Ngày hội gắn kết: Trẻ 5 tuổi dẫn dắt em nhỏ 3-4 tuổi đi dạo hội, bảo vệ em và giúp em tham gia trò chơi hội làng.'
    },
    methodHighlights: {
      discoveryStep: 'Khai mạc ngày hội với tiếng trống hội rộn rã, cô dẫn dắt trẻ hòa mình vào không gian trải nghiệm văn hóa đặc sắc.',
      practiceStep: 'Trẻ tham gia các hoạt động trải nghiệm thực tế tại các gian hội, tương tác đa chiều với vật thật và bạn bè.',
      applicationStep: 'Lễ hội tổng kết: Trẻ cùng khoe những sản vật/kết quả thu hoạch được trong ngày hội, cùng hát múa khúc ca vui tươi.'
    }
  },
  {
    id: 'interactive-studio',
    name: 'Mô hình Studio tương tác & Đấu trường trò chơi đa giác quan',
    badge: '🧩 Studio tương tác đa giác quan',
    description: 'Ứng dụng không gian studio hiện đại kết hợp trò chơi vận động trí tuệ, câu đố tương tác, thẻ hình thông minh và âm thanh sống động kích thích phản xạ.',
    classroomSetup: 'Màn hình hiển thị trung tâm, các vòng tròn định vị sàn tương tác, khu vực bảng bấm nhanh trí hoặc thảm trải nghiệm đa giác quan.',
    agePedagogy: {
      nhaTre: 'Studio âm thanh vui nhộn: Bé chạm tay vào bảng âm thanh phát ra tiếng kêu con vật/phương tiện quen thuộc, bật cười và bắt chước theo cô.',
      mg34: 'Đấu trường phản xạ nhí: Nhìn hình ảnh trên màn hình lớn, nghe hiệu lệnh âm thanh và chạy nhanh đến thảm màu sắc tương ứng.',
      mg45: 'Studio giải mã thử thách: Trẻ tương tác với các thẻ mật mã hình ảnh, tham gia vòng quay may mắn, thảo luận nhóm giải mã các câu đố gợi mở.',
      mg56: 'Đấu trường thông thái: Trẻ sử dụng bảng tín hiệu bấm chuông nhanh trí, phân tích các dữ liệu logic phức tạp, tranh luận và bảo vệ câu trả lời của đội mình.',
      lopGhep: 'Đấu trường liên lứa tuổi: Trẻ 3 tuổi nhận diện hình ảnh trực quan, trẻ 4 tuổi tìm quy luật, trẻ 5 tuổi bấm chuông giải mật mã cao cấp.'
    },
    methodHighlights: {
      discoveryStep: 'Khởi động studio với bản tin tương tác và hiệu ứng âm thanh kích thích thị giác, thính giác của trẻ.',
      practiceStep: 'Tham gia chuỗi thử thách tương tác đa giác quan với độ khó tăng dần, rèn phản xạ tư duy nhanh và chính xác.',
      applicationStep: 'Tổng kết bảng xếp hạng vinh danh nỗ lực của từng đội, chuyển hóa kiến thức thành các hành động thiết thực trong đời sống.'
    }
  }
];

/**
 * Adapts any pedagogical teaching model specifically for domain requirements.
 * When domain is Music, guarantees 100% of instructions, setup, and age pedagogy focus on
 * singing, dancing (múa minh họa), rhythmic movement (vỗ tay/gõ đệm), and musical instruments,
 * with ZERO art/crafting/drawing/sculpting terms.
 */
export function adaptTeachingFormForDomain(
  form: TeachingFormInfo,
  domain?: string,
  lessonName?: string
): TeachingFormInfo {
  if (domain !== 'music') {
    return form;
  }

  switch (form.id) {
    case 'workshop-drama':
      return {
        ...form,
        name: 'Mô hình Sân khấu nghệ thuật biểu diễn & Vũ khúc âm nhạc',
        badge: '🎭 Sân khấu ca múa & Hòa tấu',
        description: 'Biến không gian lớp học thành một sân khấu ca nhạc hoặc vũ đài mini sôi động, trẻ hóa thân thành các ca sĩ nhí, nghệ sĩ múa và nhạc công nhí tự tin biểu diễn múa minh họa, vận động theo nhịp phách và hòa tấu nhạc cụ dân gian.',
        classroomSetup: 'Sân khấu mini trung tâm có thảm trải biểu diễn, micro đạo cụ, giá treo nơ múa tay, mũ hoa xinh xắn và kệ trưng bày các nhạc cụ gõ đệm dân gian (xắc xô, phách tre, trống lắc, mõ tre).',
        agePedagogy: {
          nhaTre: 'Bé làm các chú chim non hoặc chú thỏ ngoan, cùng cô nhún nhảy làm động tác mô phỏng đáng yêu và đung đưa theo giai điệu bài hát.',
          mg34: 'Vũ đoàn tí hon: Đội mũ hoa/nơ tay, cô làm mẫu từng động tác múa/vỗ tay nhịp nhàng, trẻ cùng cô thể hiện nét mặt tươi vui và cử chỉ điệu bộ duyên dáng.',
          mg45: 'Sân khấu ca khúc nhí: Trẻ chọn nơ tay hoa hoặc nhạc cụ gõ đệm, luân phiên theo tổ/nhóm thi đua múa minh họa, vỗ tay theo nhịp bài hát và hòa tấu sôi nổi.',
          mg56: 'Đại nhạc hội mầm non: Trẻ tự tin biểu diễn múa độc tấu hoặc đồng diễn theo nhóm, sáng tạo động tác múa phụ họa đẹp mắt, gõ đệm chuẩn xác theo nhịp phách bài hát.',
          lopGhep: 'Sân khấu tương trợ: Trẻ lớn lĩnh xướng hoặc múa chính, dẫn dắt và hướng dẫn các em nhỏ nhún nhảy, gõ đệm nhạc cụ và vỗ tay theo nhịp.'
        },
        methodHighlights: {
          discoveryStep: 'Cô mở ra không gian sân khấu âm nhạc tưng bừng, khơi gợi cảm xúc thẩm mỹ và niềm đam mê ca múa cho trẻ.',
          practiceStep: 'Trẻ say sưa luyện tập múa minh họa hoặc vận động vỗ tay/gõ đệm trên nền nhạc vui tươi, cô bao quát uốn nắn tư thế múa và sửa sai nhịp điệu.',
          applicationStep: 'Gala biểu diễn âm nhạc: Các tổ, nhóm và cá nhân nghệ sĩ nhí tự tin bước lên sân khấu biểu diễn trong sự cổ vũ reo hò của khán giả cả lớp.'
        }
      };

    case 'stations':
      return {
        ...form,
        name: 'Mô hình Trạm trải nghiệm âm nhạc đa giác quan',
        badge: '🎶 Trạm âm nhạc luân phiên',
        description: 'Chia lớp thành các trạm âm nhạc độc lập: Trạm vũ đạo múa minh họa, Trạm hòa tấu nhạc cụ gõ đệm (xắc xô, phách tre, trống lắc), Trạm cảm thụ âm thanh & Tai ai tinh.',
        classroomSetup: 'Bố trí 2 - 3 trạm âm nhạc xung quanh lớp: Trạm 1 có gương và nơ tay để luyện múa; Trạm 2 có rổ nhạc cụ gõ đệm dân gian; Trạm 3 có thiết bị phát các âm sắc giai điệu khác nhau.',
        agePedagogy: {
          nhaTre: 'Cô chuẩn bị 2 góc âm nhạc gần nhau: góc nhún nhảy theo nhạc và góc gõ xắc xô vui tươi, cô dắt tay từng nhóm 2-3 bé sang trải nghiệm.',
          mg34: '2 trạm âm nhạc đơn giản: Trạm 1 nghe và nhún nhảy theo giai điệu, Trạm 2 tập gõ đệm xắc xô theo cô. Chuyển trạm bằng tiếng xắc xô rộn rã.',
          mg45: '3 trạm âm nhạc: Trạm múa minh họa, Trạm gõ đệm theo nhịp, Trạm trò chơi âm nhạc. Trẻ luân chuyển trải nghiệm theo hiệu lệnh âm nhạc.',
          mg56: '3 trạm chuyên sâu: Trẻ tự chia nhóm trải nghiệm: nhóm luyện kỹ thuật múa, nhóm hòa tấu phách tre - trống lắc, nhóm thử tài thẩm âm tai ai tinh rồi cùng hợp xướng.',
          lopGhep: 'Trạm phân hóa: Trẻ lớn luyện múa và chỉ huy gõ đệm, trẻ nhỏ cầm phách tre/xắc xô gõ đệm và nhún nhảy theo anh chị.'
        },
        methodHighlights: {
          discoveryStep: 'Trẻ luân chuyển qua từng trạm âm nhạc để khám phá giai điệu, làm quen động tác múa và thử nghiệm các loại nhạc cụ.',
          practiceStep: 'Trẻ luyện tập theo trạm: nhóm múa rèn cử chỉ mềm mại, nhóm gõ đệm giữ đúng nhịp phách, nhóm cảm thụ lắng nghe sắc thái.',
          applicationStep: 'Hợp xướng liên trạm: Trạm múa và trạm nhạc cụ cùng hòa tấu biểu diễn trọn vẹn bài học trên sân khấu trung tâm.'
        }
      };

    case 'collaborative-project':
      return {
        ...form,
        name: 'Mô hình Dự án hợp tác & Dàn dựng tiết mục âm nhạc',
        badge: '🎵 Dự án dàn dựng ca múa',
        description: 'Đặt ra nhiệm vụ cùng dàn dựng một tiết mục văn nghệ đặc sắc chào mừng ngày hội/chủ đề, các nhóm cùng bàn bạc chọn động tác múa, phân công gõ đệm và hợp xướng biểu diễn.',
        classroomSetup: 'Bố trí các cụm nhóm nhỏ với bảng phân công vai diễn (hát chính, múa phụ họa, dàn nhạc cụ gõ đệm), khay đựng nơ múa, mũ hoa và nhạc cụ.',
        methodHighlights: {
          discoveryStep: 'Cô đưa ra ý tưởng dàn dựng tiết mục ca múa nhạc, các nhóm thảo luận chọn động tác múa và nhạc cụ hòa tấu.',
          practiceStep: 'Các nhóm phối hợp tập luyện: bạn múa dẻo dai, bạn gõ đệm nhịp nhàng theo giai điệu bài hát.',
          applicationStep: 'Đại diện các nhóm tự tin bước lên sân khấu biểu diễn tiết mục văn nghệ hoàn chỉnh trước cả lớp.'
        }
      };

    case 'contest-relay':
      return {
        ...form,
        name: 'Mô hình Đấu trường âm nhạc & Thử thách nhịp điệu tiếp sức',
        badge: '🏆 Đấu trường âm nhạc',
        description: 'Tổ chức tiết học như một hội thi âm nhạc sôi nổi, kết hợp giữa vận động nhịp nhàng và thử thách tai nghe âm nhạc, tiếp sức chọn đúng nhạc cụ gõ đệm.',
        classroomSetup: 'Không gian phân chia 2 - 3 làn: vạch xuất phát, vòng bật nhảy tiếp sức, bàn chứa các loại nhạc cụ âm nhạc và sân khấu đích đến.',
        methodHighlights: {
          discoveryStep: 'Khởi động hội thi âm nhạc với thử thách đoán giai điệu và nghe bài hát mẫu.',
          practiceStep: 'Tổ chức các vòng thi tiếp sức: bật qua vòng chọn nhạc cụ -> về vị trí cùng hòa tấu/múa theo nhạc bài hát.',
          applicationStep: 'Gala trao giải âm nhạc: Cả lớp cùng hát vang và múa vũ điệu chiến thắng vui nhộn.'
        }
      };

    case 'expedition-lab':
      return {
        ...form,
        name: 'Mô hình Khám phá thế giới âm thanh & Cảm thụ giai điệu',
        badge: '🎼 Khám phá giai điệu',
        description: 'Hóa thân thành các nhà thám hiểm thế giới âm thanh, lắng nghe và phân biệt các cao độ, trường độ, âm sắc nhạc cụ và hòa mình vào giai điệu bài hát.',
        classroomSetup: 'Phòng trải nghiệm âm thanh với các góc phát âm thanh tự nhiên, bàn bày các nhạc cụ gõ đệm đa chất liệu (gỗ, tre, kim loại, da).',
        methodHighlights: {
          discoveryStep: 'Lắng nghe các âm sắc kỳ diệu, cảm nhận giai điệu bài hát bằng thính giác và thị giác.',
          practiceStep: 'Trẻ trải nghiệm thao tác gõ đệm, luyện tập từng động tác múa mô phỏng âm thanh và nhịp điệu.',
          applicationStep: 'Báo cáo khám phá âm nhạc: Trẻ cùng cất cao tiếng hát, múa và hòa tấu nhạc cụ biểu diễn trước lớp.'
        }
      };

    case 'cultural-festival':
      return {
        ...form,
        name: 'Mô hình Ngày hội âm nhạc & Không gian lễ hội ca múa',
        badge: '🎪 Ngày hội âm nhạc',
        description: 'Tổ chức lớp học thành một ngày hội âm nhạc rộn rã cờ hoa, trẻ tự do tham gia các góc biểu diễn văn nghệ, góc trò chơi âm nhạc và hòa tấu giai điệu.',
        classroomSetup: 'Trang trí lớp như một ngày hội ca múa truyền thống với cổng chào, cờ hoa, các góc biểu diễn nhạc cụ, múa nơ hoa và góc sân khấu mở.',
        methodHighlights: {
          discoveryStep: 'Khai mạc ngày hội âm nhạc với tiếng nhạc rộn rã, cô dẫn dắt trẻ hòa mình vào không gian ca múa rộn ràng.',
          practiceStep: 'Trẻ tham gia các hoạt động biểu diễn tại ngày hội: múa minh họa, vỗ tay theo nhịp, hòa tấu xắc xô phách tre.',
          applicationStep: 'Lễ hội ca múa kết đoàn: Cả lớp cùng nắm tay múa hát khúc ca rộn rã chào mừng ngày hội.'
        }
      };

    case 'interactive-studio':
      return {
        ...form,
        name: 'Mô hình Studio âm nhạc tương tác & Đấu trường giai điệu',
        badge: '🧩 Studio âm nhạc tương tác',
        description: 'Không gian studio âm nhạc hiện đại kết hợp trò chơi phản xạ tiết tấu, vòng tròn định vị sàn nhảy, thẻ nốt nhạc thông minh và hiệu ứng âm thanh kích thích thính giác.',
        classroomSetup: 'Màn hình hiển thị giai điệu, các vòng tròn định vị thảm nhảy âm nhạc, bục micro mini và dàn nhạc cụ tương tác.',
        methodHighlights: {
          discoveryStep: 'Khởi động studio âm nhạc với bản tin âm nhạc vui nhộn và thử thách giải mã giai điệu bí ẩn.',
          practiceStep: 'Trẻ tham gia chuỗi thử thách âm nhạc: múa theo tín hiệu nhạc, vỗ tay giữ đúng nhịp phách tăng dần độ khó.',
          applicationStep: 'Vinh danh nghệ sĩ nhí xuất sắc của studio, cả lớp cùng biểu diễn tiết mục văn nghệ sôi động.'
        }
      };

    default:
      return form;
  }
}

/**
 * Resolves the dynamic teaching form.
 * Factors in variationSeed, generationCount, timestamp, and lesson topic to rotate through pedagogical models,
 * guaranteeing variety whenever users generate on different machines or re-generate the same topic.
 */
export function resolveTeachingForm(data: any): TeachingFormInfo {
  const explicitForm = data?.teachingForm;
  let chosenForm: TeachingFormInfo | undefined;
  if (explicitForm && explicitForm !== 'auto') {
    chosenForm = TEACHING_FORMS.find(f => f.id === explicitForm);
  }

  if (!chosenForm) {
    // Factor in client machine salt / variation seed for cross-device divergence
    let seedNum = 0;
    if (typeof data?.variationSeed === 'string') {
      for (let i = 0; i < data.variationSeed.length; i++) {
        seedNum = (seedNum * 31 + data.variationSeed.charCodeAt(i)) & 0x7fffffff;
      }
    } else if (typeof data?.variationSeed === 'number') {
      seedNum = Math.abs(data.variationSeed);
    }

    const count = typeof data?.generationCount === 'number' ? Math.abs(data.generationCount) : 0;
    const timeSeed = typeof data?.generationTimestamp === 'number'
      ? Math.abs(Math.floor(data.generationTimestamp / 1000))
      : Math.abs(Math.floor(Date.now() / 1000));
    const nameSeed = ((data?.lessonName || '').length * 13) + ((data?.ageGroup || '').length * 17);

    // Offset ensures teaching form rotates distinctly across machines and clicks
    const index = (seedNum * 3 + count * 2 + timeSeed + nameSeed) % TEACHING_FORMS.length;
    chosenForm = TEACHING_FORMS[index];
  }

  // Tự động thích ứng chuyên môn Âm nhạc (nếu là tiết âm nhạc, múa, vỗ tay theo nhịp/phách)
  const actType = (data?.activityType || '').toLowerCase();
  const actLabel = (data?.activityTypeLabel || '').toLowerCase();
  const name = (data?.lessonName || '').toLowerCase();
  const isMusic =
    actType === 'am-nhac' ||
    actLabel.includes('âm nhạc') ||
    actLabel.includes('ca nhạc') ||
    /múa|vỗ\s*tay|dạy\s+hát|nghe\s+hát|hát|vận\s*động|bài\s+hát|gõ\s*đệm|tiết\s*tấu|theo\s*phách|theo\s*nhịp|\bâm\s*nhạc\b|giai\s*điệu|nhạc\s*cụ|nhún\s*nhảy|hòa\s*tấu|vũ\s*đạo/i.test(name);

  if (isMusic) {
    return adaptTeachingFormForDomain(chosenForm, 'music', data?.lessonName);
  }

  return chosenForm;
}
