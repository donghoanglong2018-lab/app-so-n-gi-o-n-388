import { LessonPlan, LessonActivityStep } from '../types';
import { detectActivityDomain, detectMathBranch, extractShapesFromTopic } from './subjectPedagogy';
import { buildFiveFoundationalCompetencies } from './integrationHelper';

export function isLopGhepAgeGroup(ageGroup?: string): boolean {
  return ageGroup === 'lop-ghep';
}

/**
 * Xác định tiêu đề Lĩnh vực hiển thị chuẩn cho Lớp ghép theo văn phong chuẩn mẫu
 */
export function getLopGhepDomainTitle(data: any): string {
  const domain = detectActivityDomain(data);
  const type = data.activityType || '';
  const lessonName = (data.lessonName || '').toLowerCase();

  if (domain === 'math' || type === 'lam-quen-toan') {
    return 'LĨNH VỰC NHẬN THỨC (TOÁN)';
  }
  if (domain === 'social-emotional' || type === 'tinh-cam-xa-hoi') {
    return 'LĨNH VỰC TÌNH CẢM - XÃ HỘI';
  }
  if (domain === 'music' || type === 'am-nhac') {
    return 'LĨNH VỰC NGHỆ THUẬT (ÂM NHẠC)';
  }
  if (domain === 'art' || type === 'tao-hinh') {
    return 'LĨNH VỰC NGHỆ THUẬT (TẠO HÌNH)';
  }
  if (domain === 'letters' || type === 'lq-chu-cai') {
    return 'LĨNH VỰC NGÔN NGỮ (LÀM QUEN CHỮ CÁI)';
  }
  if (domain === 'literature' || type === 'lam-quen-van-hoc') {
    const isPoem = lessonName.includes('thơ') || lessonName.includes('đồng dao');
    return isPoem ? 'LĨNH VỰC NGÔN NGỮ (THƠ)' : 'LĨNH VỰC NGÔN NGỮ (TRUYỆN)';
  }
  if (domain === 'physical-edu' || type === 'pt-the-chat' || type === 'the-chat') {
    return 'LĨNH VỰC THỂ CHẤT';
  }
  if (domain === 'social-discovery' || type === 'kham-pha-xa-hoi') {
    return 'LĨNH VỰC NHẬN THỨC (KHÁM PHÁ XÃ HỘI)';
  }
  return 'LĨNH VỰC NHẬN THỨC (KHÁM PHÁ KHOA HỌC)';
}

export function buildLopGhepQualities(lessonName: string): string[] {
  const name = (lessonName || 'bài học').trim();
  return [
    `- Yêu thương: Trẻ biết yêu quý, trân trọng và thể hiện tình cảm gắn bó với đối tượng bài học "${name}", biết sẻ chia, nhường nhịn và quan tâm giúp đỡ cô giáo cùng các bạn trong lớp ghép.`,
    `- Tự tin: Trẻ mạnh dạn, chủ động tham gia vào các hoạt động học tập và trải nghiệm về "${name}", tự tin phát biểu, bày tỏ cảm xúc và thể hiện khả năng trước tập thể.`,
    `- Trách nhiệm: Có ý thức giữ gìn cẩn thận đồ dùng, đồ chơi và học liệu liên quan đến "${name}", kiên trì hoàn thành tốt nhiệm vụ được giao phù hợp với độ tuổi.`,
    `- Trung thực: Thật thà trong vui chơi và học tập về "${name}", tôn trọng luật chơi và quy tắc chung của lớp học ghép, dũng cảm nhận lỗi khi chưa làm đúng.`
  ];
}

export function buildLopGhepCompetencies(lessonName: string): string[] {
  const name = (lessonName || 'bài học').trim();
  return [
    `- Năng lực tự chủ và tự học: Trẻ tự giác chuẩn bị đồ dùng cá nhân, chủ động thao tác và kiên trì thực hiện nhiệm vụ bài học "${name}" phù hợp với lứa tuổi của mình.`,
    `- Năng lực giao tiếp: Sử dụng ngôn ngữ mạch lạc, rõ ràng, lễ phép để trao đổi, đàm thoại và diễn đạt suy nghĩ về "${name}" với cô giáo và các bạn.`,
    `- Năng lực hợp tác: Biết làm việc theo nhóm đa độ tuổi, các anh chị lớn biết hướng dẫn, nhường nhịn và giúp đỡ các em nhỏ cùng hoàn thành hoạt động "${name}".`,
    `- Năng lực giải quyết vấn đề và sáng tạo: Linh hoạt xử lý các tình huống nảy sinh và thể hiện những ý tưởng sáng tạo độc đáo khi thực hành, trải nghiệm "${name}".`,
    `- Năng lực thích ứng: Nhanh nhẹn hòa nhập với môi trường lớp học ghép, chủ động thích ứng với các hoạt động chung và hoạt động nhóm phân hóa theo lứa tuổi về "${name}".`
  ];
}

/**
 * Xây dựng prompt chuyên biệt cho Lớp ghép gửi AI Gemini
 */
export function buildLopGhepAIPrompt(
  data: any,
  recentOpenings?: string[],
  forcedOpeningStyle?: string,
  forcedTeachingForm?: any
): string {
  const {
    schoolName,
    locationName,
    ghepType,
    mainTheme,
    subTheme,
    lessonName,
    teacherName,
    teachingDate,
    duration,
  } = data;

  const domain = detectActivityDomain(data);
  const domainTitle = getLopGhepDomainTitle(data);
  const activeAges = parseAgesFromGhepType(ghepType);
  const activeAgeLabels = activeAges.map(a => `${a} tuổi`).join(', ');

  const isMath = domain === 'math' || data.activityType === 'lam-quen-toan';
  const mathBranch = isMath ? detectMathBranch(lessonName, data.description) : null;
  const isGeometry = mathBranch === 'geometry';
  const shapesInfo = isGeometry ? extractShapesFromTopic(lessonName) : null;
  const shapesText = shapesInfo ? shapesInfo.shapeNames.join(', ') : '';

  const defaultKnowledgeMap: Record<number, string> = isGeometry ? {
    2: `- 2 tuổi: Trẻ chú ý quan sát các hình học nhiều màu sắc (${shapesText}), sờ đường bao, nhận biết và tập nói tên hình, lăn thử hình cùng cô.`,
    3: `- 3 tuổi: Trẻ nhận biết và gọi đúng tên hình cơ bản (${shapesText}), sờ đường bao cong hoặc đường bao thẳng, nhận biết hình tròn lăn được, hình vuông/tam giác không lăn được.`,
    4: `- 4 tuổi: Trẻ nhận biết, gọi đúng tên các hình (${shapesText}); đếm số cạnh, số góc; so sánh phân biệt 2 hình học (về đường bao, cạnh góc, khả năng lăn).`,
    5: `- 5 tuổi: Trẻ phân biệt sâu sắc các hình học/hình khối (${shapesText}); giải thích bản chất vì sao hình tròn lăn được còn các hình khác không lăn được; chắp ghép các hình học tạo thành sản phẩm sáng tạo mới; hỗ trợ em nhỏ.`
  } : {
    2: `- 2 tuổi: Trẻ chú ý quan sát, nhận biết qua trực quan, bắt chước hành động và tập nói từ đơn, từ đôi theo cô về đề tài bài học "${lessonName}".`,
    3: `- 3 tuổi: Trẻ nhận biết, gọi tên đúng đối tượng/đồ vật/số lượng/màu sắc cơ bản, hiểu và thực hiện hiệu lệnh của cô về "${lessonName}".`,
    4: `- 4 tuổi: Trẻ nhận biết rõ đặc điểm, thực hiện được yêu cầu bài học ở mức độ vừa sức, so sánh đơn giản, phát âm rõ ràng về "${lessonName}".`,
    5: `- 5 tuổi: Trẻ nắm vững kiến thức trọng tâm bài học "${lessonName}", giải thích nguyên lý, so sánh, khái quát hóa, tạo sản phẩm hoàn thiện hoặc đếm/tách gộp/phát âm chuẩn xác, hỗ trợ em nhỏ.`
  };
  const activeKnowledgeLines = activeAges.map(a => defaultKnowledgeMap[a]).join('\n');

  return `BẠN LÀ CHUYÊN GIA GIÁO DỤC MẦM NON VÀ THIẾT KẾ HOẠT ĐỘNG GIÁO DỤC SÁNG TẠO. HÃY SOẠN GIÁO ÁN THEO ĐÚNG ĐỘ TUỔI, LĨNH VỰC/HOẠT ĐỘNG, TÊN BÀI VÀ KHUNG PHƯƠNG PHÁP DO HỆ THỐNG CUNG CẤP.
NHIỆM VỤ CỦA BẠN: Soạn 01 GIÁO ÁN LỚP GHÉP CHI TIẾT, CHUẨN MỰC SƯ PHẠM VÀ PHÂN HÓA SÂU SẮC ĐÚNG THEO ĐỘ TUỔI ĐƯỢC CHỌN: ${ghepType || activeAgeLabels}.

========================================================================================================
YÊU CẦU BẮT BUỘC:
========================================================================================================

1. GIỮ NGUYÊN KHUNG PHƯƠNG PHÁP:
Không đổi tên, thứ tự hoặc bản chất các bước; không trộn phương pháp giữa các lĩnh vực. Nội dung bên trong từng bước được sáng tạo linh hoạt.

2. PHÂN TÍCH TÊN BÀI TRƯỚC KHI SOẠN:
Xác định ngầm: trẻ cần biết gì, làm được gì, trải nghiệm gì và sản phẩm/kết quả mong đợi là gì đối với bài "${lessonName}" phân hóa theo từng độ tuổi (${activeAgeLabels}). Toàn bộ kiến thức, kỹ năng, phẩm chất, năng lực, học liệu, câu hỏi, hoạt động và đánh giá phải bám trực tiếp tên bài và phù hợp độ tuổi.

3. SOẠN THEO TÌNH HUỐNG THỰC TẾ:
Mỗi bước phải thể hiện rõ:
- Cô chuẩn bị/đưa ra cái gì?
- Cô tổ chức như thế nào?
- Cô nói và hỏi trẻ câu gì? (kèm lời thoại rõ ràng + "...")
- Trẻ từng độ tuổi quan sát, trả lời, thao tác, trải nghiệm hoặc giải quyết nhiệm vụ gì? (kèm lời thoại dự kiến + "...")
- Cô gợi mở, hỗ trợ và chốt kiến thức gì?
TUYỆT ĐỐI KHÔNG sinh ra những cụm từ rườm rà như: “Cô giới thiệu...”, “Cô đặt câu hỏi...”, “Cô đặt câu hỏi gợi mở...”, “cô giới thiệu”, “cô đặt câu hỏi”, hay các câu rập khuôn sáo rỗng như: “Cô mỉm cười âu yếm, vỗ về động viên và hướng dẫn từng bé”. Viết ngắn gọn, đi thẳng vào câu hỏi hoặc hành động cụ thể để giáo án không bị rườm rà.
Không viết chung chung như “cô cho trẻ khám phá”, “tổ chức trò chơi phù hợp” mà phải viết cụ thể để giáo viên có thể sử dụng trực tiếp.

4. HỌC LIỆU THỰC TẾ:
Ưu tiên đồ dùng an toàn, dễ kiếm, dễ làm, chi phí thấp và quen thuộc trong trường mầm non: vật thật, đồ chơi lớp học, tranh ảnh, thẻ hình, hộp giấy, chai/lọ an toàn, khối gỗ, lá cây, nguyên vật liệu mở, sản phẩm tái sử dụng...
Không tạo đạo cụ cầu kỳ, khó chuẩn bị chỉ để làm giáo án hấp dẫn.

5. CÂU HỎI ĐÚNG CHUYÊN MÔN MẦM NON:
Câu hỏi phải ngắn, rõ, tự nhiên, sát đối tượng trẻ đang quan sát/trải nghiệm; phù hợp vốn từ và khả năng nhận thức của từng độ tuổi trong lớp ghép (${activeAgeLabels}).
Sắp xếp hợp lý từ quan sát → nhận biết → mô tả → so sánh → suy nghĩ/giải thích → lựa chọn → vận dụng tùy từng độ tuổi và phương pháp.
Hạn chế hỏi dồn, hỏi quá khó, câu hỏi hình thức hoặc câu hỏi mà cô tự trả lời.

6. TRẺ LÀ TRUNG TÂM:
Tăng cơ hội để trẻ quan sát, lựa chọn, dự đoán, thao tác, thử nghiệm, trao đổi, hợp tác (bạn lớn hỗ trợ em nhỏ), thể hiện ý kiến, giải quyết tình huống và tạo sản phẩm.
Cô đóng vai trò tổ chức, gợi mở, hỗ trợ và chuẩn hóa kiến thức; hạn chế cô nói nhiều – trẻ nghe thụ động.

7. AI VÀ CHUYỂN ĐỔI SỐ:
Khi thực sự phù hợp với tên bài và độ tuổi, tích hợp tự nhiên 1–2 ứng dụng như:
- hình ảnh/video/tình huống do AI hỗ trợ tạo;
- nhân vật AI dẫn dắt hoặc giao nhiệm vụ;
- âm thanh/giọng kể AI;
- trò chơi tương tác hoặc học liệu số;
- mã QR để mở sản phẩm, video hoặc hoạt động mở rộng;
- trẻ tương tác với nội dung số dưới sự hướng dẫn của giáo viên.
AI/chuyển đổi số chỉ là công cụ hỗ trợ trải nghiệm, KHÔNG lạm dụng và KHÔNG thay thế hoạt động trực tiếp, vật thật, giao tiếp cô – trẻ hoặc trải nghiệm của trẻ.

8. TẠO ĐIỂM NHẤN SƯ PHẠM:
Mỗi giáo án cần có ít nhất một điểm nhấn phù hợp như: tình huống có vấn đề, nhiệm vụ bất ngờ, trải nghiệm thực tế, sản phẩm của trẻ, hoạt động hợp tác liên độ tuổi, ứng dụng AI/chuyển đổi số hoặc vận dụng vào đời sống.
Điểm nhấn phải phục vụ mục tiêu bài học, không trình diễn công nghệ hình thức.

9. TÍNH ĐỒNG BỘ:
Tên bài → mục tiêu → chuẩn bị → khởi động → trải nghiệm/khám phá → câu hỏi → thực hành/vận dụng → sản phẩm → đánh giá phải liên kết chặt chẽ.
Mỗi mục tiêu phải có hoạt động giúp trẻ đạt được và có biểu hiện để giáo viên quan sát, đánh giá.

10. KHÔNG LẶP GIÁO ÁN:
Khi SOẠN lại cùng tên bài, giữ nguyên kiến thức cốt lõi và khung phương pháp nhưng tạo phương án tổ chức mới bằng cách thay đổi hợp lý tình huống, học liệu, cách vào bài, câu hỏi, nhiệm vụ, trò chơi, sản phẩm hoặc cách ứng dụng AI. Không đổi kiến thức chỉ để tạo sự khác biệt.

11. CHẤT LƯỢNG:
Viết như một giáo viên mầm non có chuyên môn vững đang chuẩn bị một hoạt động dự giờ/hội thi: chính xác, sáng tạo, có điểm nhấn nhưng tự nhiên, khả thi và lấy trẻ làm trung tâm.
Không dùng lời dẫn sáo rỗng, khoa trương hoặc mơ hồ như “cánh cửa kỳ diệu”, “vô vàn điều thú vị”, “thử thách siêu nhí” nếu không phục vụ trực tiếp nội dung bài.

---
TRƯỚC KHI XUẤT GIÁO ÁN, TỰ KIỂM TRA:
Đúng khung – đúng độ tuổi – sát tên bài – đúng phương pháp – đồ dùng khả thi – câu hỏi phù hợp – trẻ được hoạt động – AI tích hợp hợp lý – mục tiêu và đánh giá đồng bộ.
Nếu giáo viên đọc xong mà chưa biết rõ “chuẩn bị gì – cô làm gì – cô hỏi gì – trẻ làm gì – trẻ học được gì” thì phải tự chỉnh lại trước khi xuất.

QUY TẮC CỐT LÕI (TUYỆT ĐỐI TUÂN THỦ):
- BÀI SOẠN NÀY LÀ LỚP GHÉP: ${ghepType || activeAgeLabels}.
- BẮT BUỘC CHỈ SOẠN NỘI DUNG CHO ĐÚNG CÁC ĐỘ TUỔI ĐƯỢC CHỌN: ${activeAgeLabels}.
- TUYỆT ĐỐI KHÔNG ĐƯA NỘI DUNG CỦA BẤT KỲ ĐỘ TUỔI NÀO KHÁC VÀO BÀI SOẠN!
  (Ví dụ: Nếu là lớp ghép 2 - 3 tuổi, TUYỆT ĐỐI KHÔNG có mục tiêu, câu hỏi hay lời đáp của trẻ 4 tuổi hoặc 5 tuổi).
${isGeometry ? `
- ĐẶC BIỆT: ĐÂY LÀ TIẾT TOÁN HÌNH HỌC / HÌNH KHỐI ("${lessonName}").
  + TUYỆT ĐỐI KHÔNG DẠY ĐẾM SỐ LƯỢNG HÀNG NGANG TƯƠNG ỨNG 1-1, KHÔNG THÊM BỚT TẠO SỰ BẰNG NHAU, KHÔNG DẠY CHỮ SỐ, KHÔNG DÙNG THẺ SỐ HAY TRÒ CHƠI "AI ĐẾM NHANH"!
  + BẮT BUỘC DẠY ĐÚNG PHƯƠNG PHÁP HÌNH HỌC MẦM NON: Sờ đường bao, đếm cạnh, đếm góc, lăn thử trên mặt bàn phẳng, so sánh điểm giống và khác nhau giữa các hình, tìm đồ vật quanh lớp có dạng hình học, chắp ghép các hình học thành tranh sáng tạo.` : ''}

THÔNG TIN BÀI DẠY:
- Trường: ${schoolName || 'Trường Mầm non'}
- Địa điểm: ${locationName || 'Phòng học lớp ghép'}
- Hình thức: HOẠT ĐỘNG CHUNG
- Phân môn / Lĩnh vực: ${domainTitle}
- Đề tài: ${lessonName}
- Chủ đề lớn: ${mainTheme || 'Bé và môi trường xung quanh'}
- Chủ đề nhánh: ${subTheme || 'Khám phá trải nghiệm'}
- Thời lượng: ${duration || '25 - 35 phút'}
- Giáo viên thực hiện: ${teacherName || 'Giáo viên mầm non'}
- Ngày dạy: ${teachingDate || 'Năm học 2026 - 2027'}
- Đối tượng lớp ghép: ${ghepType || `Lớp ghép (${activeAgeLabels})`}

=============================================================================
CẤU TRÚC VÀ QUY TẮC BẮT BUỘC KHI SOẠN GIÁO ÁN LỚP GHÉP (TUYỆT ĐỐI TUÂN THỦ):
=============================================================================

1. TIÊU ĐỀ BÀI SOẠN:
HOẠT ĐỘNG CHUNG
${domainTitle}
${lessonName.toUpperCase()}

2. PHẦN I. MỤC TIÊU:
Bắt buộc có đủ 4 mục nhỏ theo đúng định dạng sau:
1. Kiến thức (BẮT BUỘC CHỈ SOẠN ĐÚNG CÁC ĐỘ TUỔI: ${activeAgeLabels}):
${activeKnowledgeLines}
2. Kỹ năng
- Trẻ chủ động hợp tác nhóm đa độ tuổi, biết chia sẻ đồ dùng học tập và hỗ trợ nhau.
- Rèn kỹ năng quan sát, thao tác đồ dùng khéo léo, phản xạ nhanh nhẹn qua các hoạt động và trò chơi.
- Phát triển ngôn ngữ mạch lạc, tự tin diễn đạt suy nghĩ, trả lời câu hỏi và đàm thoại cùng cô và bạn.
3. Phẩm chất (4 phẩm chất) hãy bám sát vào tên bài:
- Yêu thương: Trẻ biết yêu quý, trân trọng và thể hiện tình cảm gắn bó với đối tượng bài học "${lessonName}", biết sẻ chia và quan tâm giúp đỡ bạn bè, cô giáo.
- Tự tin: Trẻ mạnh dạn tham gia các hoạt động học tập, hào hứng phát biểu và tự tin thể hiện khả năng trước tập thể.
- Trách nhiệm: Có ý thức giữ gìn cẩn thận đồ dùng, đồ chơi và học liệu liên quan đến "${lessonName}", kiên trì hoàn thành nhiệm vụ được giao.
- Trung thực: Thật thà trong vui chơi và học tập "${lessonName}", tôn trọng luật chơi chung, biết nhận lỗi và sửa sai.
4. Năng lực (5 năng lực) bám sát tên bài:
- Năng lực tự chủ và tự học: Trẻ tự giác chuẩn bị đồ dùng, chủ động thao tác và kiên trì thực hiện nhiệm vụ trong hoạt động "${lessonName}".
- Năng lực giao tiếp: Sử dụng ngôn ngữ mạch lạc, rõ ràng, lễ phép để trao đổi, đàm thoại và tự tin diễn đạt suy nghĩ về "${lessonName}".
- Năng lực hợp tác: Biết làm việc theo nhóm, các anh chị lớn biết hướng dẫn, nhường nhịn và hỗ trợ các em nhỏ cùng hoàn thành hoạt động "${lessonName}".
- Năng lực giải quyết vấn đề và sáng tạo: Linh hoạt xử lý các tình huống nảy sinh và thể hiện ý tưởng sáng tạo độc đáo khi thực hành "${lessonName}".
- Năng lực thích ứng: Nhanh nhẹn hòa nhập với nề nếp lớp học ghép, linh hoạt thích ứng với các hoạt động chung và hoạt động nhóm phân hóa theo lứa tuổi.

3. PHẦN II. CHUẨN BỊ:
1. Chuẩn bị của cô: Đồ dùng trực quan lớn, tranh ảnh, mô hình, bài hát, thiết bị âm thanh, giáo cụ thao tác mẫu chuẩn đẹp an toàn.
2. Chuẩn bị của trẻ: Rổ đồ dùng cá nhân cho từng trẻ phù hợp đề tài "${lessonName}", học liệu mở theo từng nhóm tuổi, bàn ghế, trang phục gọn gàng.
3. Chuẩn bị của phụ huynh: Phối hợp cùng giáo viên chuẩn bị các nguyên vật liệu mở, đồ dùng trực quan an toàn liên quan đến bài dạy; trao đổi thông tin và cùng ôn luyện cho trẻ tại nhà.

4. PHẦN III. TIẾN HÀNH (TIẾN TRÌNH 2 CỘT: HOẠT ĐỘNG CỦA CÔ & HOẠT ĐỘNG CỦA TRẺ):
Gồm đúng 5 bước sau cho mọi bài soạn lớp ghép:
1. Bước 1: Gây hứng thú
- AI tự phân tích đề tài "${lessonName}", chọn DUY NHẤT 1 phương án mở đầu tự nhiên, hấp dẫn, đúng đặc trưng bộ môn ${domainTitle}.
- Tuyệt đối KHÔNG rập khuôn: không dùng rối gặp khó khăn, không bạn bí mật nhờ giúp, không hộp thần kỳ, không hội thi/gameshow, không đoán tên bài, không nhân vật ảo AI gượng ép.
- Không đưa nguyên tên đề tài vào lời thoại của nhân vật một cách máy móc.
- Lời dẫn tự nhiên (+ "..."), tạo cơ hội cho các lứa tuổi (${activeAgeLabels}) cùng tương tác, thời lượng 2-3 phút, chuyển tiếp mượt mà sang Bước 2.
- Hoạt động cô và trẻ đối ứng 1-1 chính xác, lời đáp của trẻ (+ "...") ngắn gọn, ngây thơ, đúng lứa tuổi.
2. Bước 2: Khám phá – Trải nghiệm
(Đặt hệ thống câu hỏi kiến thức và hoạt động phân hóa phù hợp CHỈ cho các độ tuổi được chọn: ${activeAgeLabels}. TUYỆT ĐỐI KHÔNG đưa câu hỏi hay lời đáp của độ tuổi khác vào).
3. Bước 3: Chia sẻ – Thảo luận
(Trẻ chia sẻ cảm nhận, nêu kết quả; cô chốt kiến thức chuẩn mực, phân tích kỹ năng, đàm thoại làm rõ nội dung).
4. Bước 4: Vận dụng – Mở rộng
(Trẻ thực hành, trải nghiệm, chơi trò chơi củng cố phân hóa nhiệm vụ theo từng lứa tuổi trong lớp ghép; trẻ lớn hỗ trợ trẻ nhỏ).
5. Bước 5: Đánh giá – Điều chỉnh
(Cô nhận xét, tuyên dương tinh thần học tập và sự tiến bộ của từng lứa tuổi, dọn dẹp đồ dùng).

=============================================================================
ĐẶC BIỆT LƯU Ý VỀ CÂU HỎI VÀ LỜI THOẠI TRONG TỪNG HOẠT ĐỘNG:
- Trong mỗi bước, BẮT BUỘC phải đưa ra CÂU HỎI KIẾN THỨC PHÂN HÓA PHÙ HỢP CHỈ VỚI CÁC ĐỘ TUỔI: ${activeAgeLabels}:
${activeAges.includes(2) ? '  + Đối với trẻ 2 tuổi (hoặc 2 - 3 tuổi): Câu hỏi trực quan, ngắn, đơn giản ("Đây là gì?", "Màu gì?", "Bé chỉ cho cô nào!").\n' : ''}${activeAges.includes(3) ? '  + Đối với trẻ 3 tuổi: Câu hỏi gọi tên, đếm, nhận biết đặc điểm ("Có mấy...?", "Hình gì?", "Bạn nào nhiều hơn?").\n' : ''}${activeAges.includes(4) ? '  + Đối với trẻ 4 tuổi: Câu hỏi so sánh, vì sao, tìm cách giải quyết ("Vì sao con biết?", "Làm thế nào để hai nhóm bằng nhau?").\n' : ''}${activeAges.includes(5) ? '  + Đối với trẻ 5 tuổi (hoặc 5 - 6 tuổi): Câu hỏi tư duy logic, dự đoán, giải thích và nêu ý tưởng sáng tạo ("Nếu... thì sao?", "Con có cách nào khác không?").\n' : ''}- Lời thoại trực tiếp của cô đặt trong dấu cộng và ngoặc kép: + "..."
- Lời đáp của trẻ đặt trong dấu cộng và ngoặc kép: + "..."
- TUYỆT ĐỐI KHÔNG xuất hiện độ tuổi nào nằm ngoài danh sách (${activeAgeLabels}).
- KHÔNG dùng markdown ** trong các dòng.

=============================================================================
CẤU TRÚC JSON ĐẦU RA BẮT BUỘC (TRẢ VỀ JSON THUẦN TÚY):
=============================================================================
{
  "integration": "Ngôn ngữ (Rèn phát âm, mở rộng vốn từ); Âm nhạc (Vận động vui tươi); Giáo dục kỹ năng sống (Đoàn kết, chia sẻ)",
  "objectives": {
    "title": "I. MỤC TIÊU",
    "knowledge": [
${activeAges.map(a => `      "- ${a} tuổi: ..."`).join(',\n')}
    ],
    "skills": [
      "- Trẻ chủ động hợp tác nhóm, biết phối hợp và hỗ trợ các em nhỏ trong hoạt động.",
      "- Rèn kỹ năng quan sát, so sánh, thao tác đồ dùng khéo léo.",
      "- Rèn ngôn ngữ diễn đạt rõ ràng, mạch lạc, tự tin trả lời câu hỏi của cô."
    ],
    "qualities": [
      "- Yêu thương: ...",
      "- Tự tin: ...",
      "- Trách nhiệm: ...",
      "- Trung thực: ..."
    ],
    "competencies": [
      "- Năng lực tự chủ và tự học: ...",
      "- Năng lực giao tiếp: ...",
      "- Năng lực hợp tác: ...",
      "- Năng lực giải quyết vấn đề và sáng tạo: ...",
      "- Năng lực thích ứng: ..."
    ],
    "yccdCodes": ["TC1.1", "NN2.2", "NT1.2"]
  },
  "preparation": {
    "teacherItems": [
      "- Đồ dùng trực quan của cô..."
    ],
    "childrenItems": [
      "- Đồ dùng học tập của trẻ..."
    ],
    "parentCoordination": [
      "- Chuẩn bị của phụ huynh: Phối hợp chuẩn bị học liệu mở và hỗ trợ trẻ tại gia đình..."
    ]
  },
  "procedure": {
    "title": "III. TIẾN HÀNH",
    "steps": [
      {
        "stepNumber": 1,
        "stepTitle": "1. Bước 1: Gây hứng thú",
        "teacherActivity": [
          "- Cô cho trẻ chơi trò chơi / hát vận động tạo không khí sôi nổi...",
          "- Dẫn dắt... vào bài học ${lessonName}."
        ],
        "childrenActivity": [
          "- Trẻ hưởng ứng hào hứng...",
          "- ..."
        ]
      },
      {
        "stepNumber": 2,
        "stepTitle": "2. Bước 2: Khám phá – Trải nghiệm",
        "teacherActivity": [
          "- ..."
        ],
        "childrenActivity": [
          "- ..."
        ]
      },
      {
        "stepNumber": 3,
        "stepTitle": "3. Bước 3: Chia sẻ – Thảo luận",
        "teacherActivity": [
          "- ..."
        ],
        "childrenActivity": [
          "- ..."
        ]
      },
      {
        "stepNumber": 4,
        "stepTitle": "4. Bước 4: Vận dụng – Mở rộng",
        "teacherActivity": [
          "- ..."
        ],
        "childrenActivity": [
          "- ..."
        ]
      },
      {
        "stepNumber": 5,
        "stepTitle": "5. Bước 5: Đánh giá – Điều chỉnh",
        "teacherActivity": [
          "- ..."
        ],
        "childrenActivity": [
          "- ..."
        ]
      }
    ]
  },
  "evaluationNotes": [
    "- Trẻ 5 tuổi: ...",
    "- Trẻ 3 - 4 tuổi: ...",
    "- Điều chỉnh bài dạy: ..."
  ]
}`;
}

export function parseAgesFromGhepType(ghepType?: string): number[] {
  if (!ghepType) return [2, 3, 4, 5];
  const lower = ghepType.toLowerCase();

  // If 4-age group (2 - 3 - 4 - 5 tuổi)
  if (lower.includes('2') && lower.includes('3') && lower.includes('4') && lower.includes('5')) {
    return [2, 3, 4, 5];
  }

  // If 3 - 4 - 5 tuổi (no 2)
  if (lower.includes('3') && lower.includes('4') && lower.includes('5') && !lower.includes('2')) {
    return [3, 4, 5];
  }

  // If 2 - 3 tuổi (no 4, no 5)
  if (lower.includes('2') && lower.includes('3') && !lower.includes('4') && !lower.includes('5')) {
    return [2, 3];
  }

  // If 3 - 4 tuổi (no 2, no 5)
  if (lower.includes('3') && lower.includes('4') && !lower.includes('2') && !lower.includes('5')) {
    return [3, 4];
  }

  // If 4 - 5 tuổi (no 2, no 3)
  if (lower.includes('4') && lower.includes('5') && !lower.includes('2') && !lower.includes('3')) {
    return [4, 5];
  }

  // General fallback
  const ages: number[] = [];
  if (lower.includes('2')) ages.push(2);
  if (lower.includes('3')) ages.push(3);
  if (lower.includes('4')) ages.push(4);
  if (lower.includes('5')) ages.push(5);
  return ages.length > 0 ? ages : [2, 3, 4, 5];
}

export function filterKnowledgeByGhepType(items: string[], ghepType?: string, lessonName?: string): string[] {
  const activeAges = parseAgesFromGhepType(ghepType);
  if (activeAges.length === 4 && (!ghepType || (ghepType.includes('2') && ghepType.includes('3') && ghepType.includes('4') && ghepType.includes('5')))) {
    return items;
  }

  const defaultKnowledgeMap: Record<number, string> = {
    2: `- 2 tuổi: Trẻ chú ý quan sát đồ vật/hình ảnh, bắt chước hành động và tập nói từ đơn, từ đôi theo cô${lessonName ? ` về "${lessonName}"` : ''}.`,
    3: `- 3 tuổi: Trẻ nhận biết, gọi tên đúng đối tượng, hiểu và thực hiện được các hiệu lệnh đơn giản của cô${lessonName ? ` về "${lessonName}"` : ''}.`,
    4: `- 4 tuổi: Trẻ nhận biết rõ đặc điểm, thực hiện được yêu cầu bài học ở mức độ vừa sức, so sánh đơn giản${lessonName ? ` về "${lessonName}"` : ''}.`,
    5: `- 5 tuổi: Trẻ nắm vững kiến thức trọng tâm bài học, giải thích nguyên lý, so sánh và vận dụng linh hoạt${lessonName ? ` về "${lessonName}"` : ''}, biết hỗ trợ em nhỏ.`
  };

  const result: string[] = [];

  for (const age of activeAges) {
    const found = items.find((line) => {
      const l = line.toLowerCase();
      if (age === 2) {
        return (l.includes('2 tuổi') || l.startsWith('- 2') || l.startsWith('2t') || l.includes('trẻ 2')) && !l.includes('3 - 4') && !l.includes('4 - 5') && !l.includes('5');
      }
      if (age === 3) {
        return (l.includes('3 tuổi') || l.startsWith('- 3') || l.startsWith('3t') || l.includes('trẻ 3')) && !l.includes('2 - 3') && !l.includes('4 - 5') && !l.includes('5');
      }
      if (age === 4) {
        return (l.includes('4 tuổi') || l.startsWith('- 4') || l.startsWith('4t') || l.includes('trẻ 4')) && !l.includes('3 - 4') && !l.includes('5');
      }
      if (age === 5) {
        return l.includes('5 tuổi') || l.startsWith('- 5') || l.startsWith('5t') || l.includes('trẻ 5') || l.includes('5 - 6');
      }
      return false;
    });

    if (found) {
      result.push(found);
    } else {
      result.push(defaultKnowledgeMap[age]);
    }
  }

  return result;
}

export function adaptLopGhepText(text: string, activeAges: number[]): string {
  if (activeAges.length === 4) return text;
  const minAge = Math.min(...activeAges);
  const maxAge = Math.max(...activeAges);

  let s = text;
  if (activeAges.length === 2 && minAge === 2 && maxAge === 3) {
    s = s.replace(/trẻ 5 tuổi và 4 tuổi/gi, 'trẻ 3 tuổi')
         .replace(/trẻ 5 tuổi và trẻ 4 tuổi/gi, 'trẻ 3 tuổi')
         .replace(/trẻ 5 tuổi và các em 3 - 4 tuổi/gi, 'trẻ 3 tuổi và các em 2 tuổi')
         .replace(/trẻ 5 tuổi làm mẫu và nhắc các em 3 - 4 tuổi/gi, 'trẻ 3 tuổi làm mẫu và nhắc các em 2 tuổi')
         .replace(/anh chị 5 tuổi chủ động nhường đồ chơi và hướng dẫn các em 3 - 4 tuổi/gi, 'trẻ 3 tuổi chủ động nhường đồ chơi và chơi cùng các em 2 tuổi')
         .replace(/anh chị 5 tuổi/gi, 'trẻ 3 tuổi')
         .replace(/trẻ 5 tuổi/gi, 'trẻ 3 tuổi')
         .replace(/các em 3 - 4 tuổi/gi, 'các em 2 tuổi')
         .replace(/trẻ 3 - 4 tuổi/gi, 'trẻ 3 tuổi')
         .replace(/trẻ 4 tuổi/gi, 'trẻ 3 tuổi');
  } else if (activeAges.length === 2 && minAge === 3 && maxAge === 4) {
    s = s.replace(/trẻ 5 tuổi và 4 tuổi/gi, 'trẻ 4 tuổi')
         .replace(/trẻ 5 tuổi và trẻ 4 tuổi/gi, 'trẻ 4 tuổi')
         .replace(/trẻ 5 tuổi và các em 3 - 4 tuổi/gi, 'trẻ 4 tuổi và các em 3 tuổi')
         .replace(/trẻ 5 tuổi làm mẫu và nhắc các em 3 - 4 tuổi/gi, 'trẻ 4 tuổi làm mẫu và nhắc các em 3 tuổi')
         .replace(/anh chị 5 tuổi chủ động nhường đồ chơi và hướng dẫn các em 3 - 4 tuổi/gi, 'trẻ 4 tuổi chủ động nhường đồ chơi và hướng dẫn các em 3 tuổi')
         .replace(/anh chị 5 tuổi/gi, 'trẻ 4 tuổi')
         .replace(/trẻ 5 tuổi/gi, 'trẻ 4 tuổi')
         .replace(/các em 2 tuổi/gi, 'các em 3 tuổi')
         .replace(/trẻ 2 tuổi/gi, 'trẻ 3 tuổi')
         .replace(/trẻ 2 - 3 tuổi/gi, 'trẻ 3 tuổi');
  } else if (activeAges.length === 2 && minAge === 4 && maxAge === 5) {
    s = s.replace(/các em 3 - 4 tuổi/gi, 'các em 4 tuổi')
         .replace(/trẻ 3 - 4 tuổi/gi, 'trẻ 4 tuổi')
         .replace(/trẻ 2 - 3 tuổi/gi, 'trẻ 4 tuổi')
         .replace(/trẻ 2 tuổi/gi, 'trẻ 4 tuổi')
         .replace(/trẻ 3 tuổi/gi, 'trẻ 4 tuổi');
  } else if (activeAges.length === 3 && !activeAges.includes(2)) {
    s = s.replace(/trẻ 2 - 3 tuổi/gi, 'trẻ 3 tuổi')
         .replace(/trẻ 2 tuổi/gi, 'trẻ 3 tuổi');
  }

  return s;
}

export function filterTeacherActivity(lines: string[], activeAges: number[]): string[] {
  if (activeAges.length === 4) return lines;

  const result: string[] = [];

  for (const rawLine of lines) {
    const l = rawLine.toLowerCase();

    const isAgeQuestion = (l.includes('đối với trẻ') || l.includes('câu hỏi cho trẻ') || l.includes('nhiệm vụ cho trẻ') || l.includes('cho trẻ 2') || l.includes('cho trẻ 3') || l.includes('cho trẻ 4') || l.includes('cho trẻ 5')) && l.includes('tuổi');

    if (isAgeQuestion) {
      if (activeAges.length === 2 && activeAges.includes(2) && activeAges.includes(3)) {
        if (l.includes('4 - 5') || l.includes('4-5') || l.includes('5 - 6') || l.includes('5-6') || l.includes('5 tuổi') || l.includes('5t')) {
          continue;
        }
        if (l.includes('3 - 4') || l.includes('3-4')) {
          const adapted = rawLine.replace(/3 - 4 tuổi/g, '3 tuổi').replace(/3-4 tuổi/g, '3 tuổi');
          result.push(adaptLopGhepText(adapted, activeAges));
          continue;
        }
        if (l.includes('4 tuổi') || l.includes('4t')) {
          continue;
        }
        result.push(adaptLopGhepText(rawLine, activeAges));
        continue;
      }

      if (activeAges.length === 2 && activeAges.includes(3) && activeAges.includes(4)) {
        if (l.includes('2 - 3') || l.includes('2-3') || l.includes('2 tuổi') || l.includes('2t') || l.includes('5 - 6') || l.includes('5-6') || l.includes('5 tuổi') || l.includes('5t')) {
          continue;
        }
        if (l.includes('4 - 5') || l.includes('4-5')) {
          const adapted = rawLine.replace(/4 - 5 tuổi/g, '4 tuổi').replace(/4-5 tuổi/g, '4 tuổi');
          result.push(adaptLopGhepText(adapted, activeAges));
          continue;
        }
        result.push(adaptLopGhepText(rawLine, activeAges));
        continue;
      }

      if (activeAges.length === 2 && activeAges.includes(4) && activeAges.includes(5)) {
        if (l.includes('2 - 3') || l.includes('2-3') || l.includes('2 tuổi') || l.includes('2t') || l.includes('3 - 4') || l.includes('3-4') || l.includes('3 tuổi') || l.includes('3t')) {
          continue;
        }
        result.push(adaptLopGhepText(rawLine, activeAges));
        continue;
      }

      if (activeAges.length === 3 && !activeAges.includes(2)) {
        if (l.includes('2 - 3') || l.includes('2-3') || l.includes('2 tuổi') || l.includes('2t')) {
          continue;
        }
        result.push(adaptLopGhepText(rawLine, activeAges));
        continue;
      }
    }

    result.push(adaptLopGhepText(rawLine, activeAges));
  }

  return result;
}

export function filterChildrenActivity(lines: string[], activeAges: number[], lessonName?: string): string[] {
  if (activeAges.length === 4) return lines;

  const result: string[] = [];
  let skippingCurrentAge = false;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const l = rawLine.toLowerCase().trim();

    const isAgeHeader = (l.startsWith('+ trẻ') || l.startsWith('- trẻ') || l.startsWith('+ đối với trẻ') || l.startsWith('+ câu hỏi')) &&
      (l.includes('tuổi') || l.includes('t:'));

    if (isAgeHeader) {
      let isAllowed = true;
      if (activeAges.length === 2 && activeAges.includes(2) && activeAges.includes(3)) {
        if (l.includes('4') || l.includes('5')) {
          isAllowed = false;
        }
      } else if (activeAges.length === 2 && activeAges.includes(3) && activeAges.includes(4)) {
        if (l.includes('2') || l.includes('5')) {
          isAllowed = false;
        }
      } else if (activeAges.length === 2 && activeAges.includes(4) && activeAges.includes(5)) {
        if (l.includes('2') || l.includes('3')) {
          isAllowed = false;
        }
      } else if (activeAges.length === 3 && !activeAges.includes(2)) {
        if (l.includes('2')) {
          isAllowed = false;
        }
      }

      if (!isAllowed) {
        skippingCurrentAge = true;
        continue;
      } else {
        skippingCurrentAge = false;
        result.push(adaptLopGhepText(rawLine, activeAges));
        continue;
      }
    }

    if (skippingCurrentAge) {
      if (l.startsWith('+') || l.startsWith('- con') || rawLine.startsWith('  +')) {
        if ((l.startsWith('+ trẻ') || l.startsWith('- trẻ')) && l.includes('tuổi')) {
          skippingCurrentAge = false;
          i--;
          continue;
        }
        continue;
      }
      if (l.startsWith('- ') && !l.includes('tuổi')) {
        skippingCurrentAge = false;
        result.push(adaptLopGhepText(rawLine, activeAges));
        continue;
      }
      if (!l.startsWith('+') && !l.startsWith('  +')) {
        skippingCurrentAge = false;
        result.push(adaptLopGhepText(rawLine, activeAges));
        continue;
      }
    }

    result.push(adaptLopGhepText(rawLine, activeAges));
  }

  // Safety check: For [2, 3], if there is a "+ Trẻ 3 tuổi:" but NO "+ Trẻ 2 tuổi:", insert a gentle 2-year-old response
  if (activeAges.includes(2) && !result.some(line => line.toLowerCase().includes('2 tuổi') || line.toLowerCase().includes('2 - 3'))) {
    const hasAnyAge = result.some(line => line.toLowerCase().includes('trẻ 3 tuổi') || line.toLowerCase().includes('trẻ 4 tuổi') || line.toLowerCase().includes('trẻ 5 tuổi'));
    if (hasAnyAge) {
      const insertIdx = result.findIndex(line => line.toLowerCase().includes('trẻ 3 tuổi'));
      const line2Header = '  + Trẻ 2 tuổi:';
      const line2Answer = '  + "Trẻ chú ý quan sát, vui vẻ làm theo cô và nói: Dạ có ạ / Chơi cùng bạn ạ!"';
      if (insertIdx !== -1) {
        result.splice(insertIdx, 0, line2Header, line2Answer);
      } else {
        result.push(line2Header, line2Answer);
      }
    }
  }

  return result;
}

export function filterLopGhepPlanByAges(plan: any, ghepType?: string): any {
  if (!plan) return plan;
  const targetGhepType = ghepType || plan.ghepType;
  if (!targetGhepType) return plan;

  const activeAges = parseAgesFromGhepType(targetGhepType);
  const lessonName = plan.lessonName || '';

  // 1. Objectives knowledge
  if (plan.objectives && Array.isArray(plan.objectives.knowledge)) {
    plan.objectives.knowledge = filterKnowledgeByGhepType(plan.objectives.knowledge, targetGhepType, lessonName);
  }

  // 2. Preparation children items
  if (plan.preparation && Array.isArray(plan.preparation.childrenItems)) {
    plan.preparation.childrenItems = plan.preparation.childrenItems.map((it: string) => adaptLopGhepText(it, activeAges));
  }

  // 3. Procedure steps
  if (plan.procedure && Array.isArray(plan.procedure.steps)) {
    plan.procedure.steps = plan.procedure.steps.map((step: any) => {
      const clonedStep = { ...step };
      if (Array.isArray(clonedStep.teacherActivity)) {
        clonedStep.teacherActivity = filterTeacherActivity(clonedStep.teacherActivity, activeAges);
      }
      if (Array.isArray(clonedStep.childrenActivity)) {
        clonedStep.childrenActivity = filterChildrenActivity(clonedStep.childrenActivity, activeAges, lessonName);
      }
      return clonedStep;
    });
  }

  // 4. Evaluation notes
  if (Array.isArray(plan.evaluationNotes)) {
    plan.evaluationNotes = plan.evaluationNotes.filter((note: string) => {
      const l = note.toLowerCase();
      if ((l.includes('5 tuổi') || l.includes('5t')) && !activeAges.includes(5)) return false;
      if ((l.includes('4 tuổi') || l.includes('4t')) && !l.includes('3 - 4') && !activeAges.includes(4)) return false;
      if (l.includes('3 - 4') && (!activeAges.includes(3) && !activeAges.includes(4))) return false;
      if (l.includes('3 - 4') && !activeAges.includes(4) && activeAges.includes(2) && activeAges.includes(3)) return false;
      if ((l.includes('3 tuổi') || l.includes('3t')) && !l.includes('2 - 3') && !l.includes('3 - 4') && !activeAges.includes(3)) return false;
      if (l.includes('2 - 3') && (!activeAges.includes(2) && !activeAges.includes(3))) return false;
      if ((l.includes('2 tuổi') || l.includes('2t')) && !l.includes('2 - 3') && !activeAges.includes(2)) return false;
      return true;
    }).map((note: string) => adaptLopGhepText(note, activeAges));
  }

  plan.ghepType = targetGhepType;
  return plan;
}

/**
 * Bộ sinh giáo án tự động chuyên biệt cho LỚP GHÉP (Offline / Fallback / Instant synthesizer)
 * Bám sát 100% mẫu chuẩn của người dùng cung cấp cho tất cả các môn!
 */
export function synthesizeLopGhepLessonPlan(data: any): LessonPlan {
  const lessonName = (data.lessonName || 'Đếm đến 6, nhận biết nhóm có 6 đối tượng, nhận biết số 6').trim();
  const domain = detectActivityDomain(data);
  const domainTitle = getLopGhepDomainTitle(data);
  const lowerName = lessonName.toLowerCase();

  // Khởi tạo mục tiêu mặc định cho Lớp ghép phân hóa từng độ tuổi
  let knowledgeByAge: string[] = [];
  let steps: LessonActivityStep[] = [];
  let teacherPrep: string[] = [];
  let childrenPrep: string[] = [];
  let vietnameseWords: string = lessonName;

  // -------------------------------------------------------------
  // PHÂN LOẠI THEO LĨNH VỰC HOẠT ĐỘNG
  // -------------------------------------------------------------
  if (domain === 'math' || data.activityType === 'lam-quen-toan') {
    const mathBranch = detectMathBranch(lessonName, data.description);
    if (mathBranch === 'geometry') {
      const { shapeNames } = extractShapesFromTopic(lessonName);
      const shapesText = shapeNames.join(', ');

      knowledgeByAge = [
        `- 2 tuổi: Trẻ chú ý quan sát các hình học nhiều màu sắc (${shapesText}), sờ men theo đường bao của hình, tập nói tên hình và tập lăn thử hình cùng cô.`,
        `- 3 tuổi: Trẻ nhận biết và gọi đúng tên các hình học cơ bản (${shapesText}); biết sờ đường bao cong hoặc đường bao thẳng; nhận biết được hình tròn lăn được còn hình vuông/tam giác không lăn được.`,
        `- 4 tuổi: Trẻ nhận biết, gọi đúng tên các hình (${shapesText}); dùng ngón tay đếm số cạnh, số góc của hình; so sánh phân biệt điểm giống và khác nhau giữa 2 hình học (về đường bao, cạnh góc, khả năng lăn).`,
        `- 5 tuổi: Trẻ phân biệt sâu sắc đặc điểm các hình học/hình khối (${shapesText}); giải thích bản chất vì sao hình tròn lăn được còn hình vuông/tam giác/chữ nhật không lăn được; biết chắp ghép các hình học tạo thành sản phẩm sáng tạo mới; hỗ trợ các em nhỏ trong rổ đồ dùng.`
      ];

      teacherPrep = [
        `- Bộ đồ dùng trực quan các hình học (${shapesText}) kích thước lớn của cô để gắn bảng và thao tác mẫu.`,
        `- Hộp quà bí mật / Chiếc túi kỳ diệu chứa các hình học đa chất liệu (gỗ, xốp, nhựa).`,
        `- Các ngôi nhà hình học cho trò chơi củng cố "Về đúng nhà hình".`,
        `- Nhạc bài hát thiếu nhi vui nhộn về các hình, hệ thống câu hỏi đàm thoại phân hóa cho từng lứa tuổi trong lớp ghép.`
      ];

      childrenPrep = [
        `- Mỗi trẻ 1 rổ đồ dùng học tập sạch sẽ, an toàn: gồm đầy đủ các hình học (${shapesText}) có màu sắc tươi sáng.`,
        `- Bảng con, rổ con đựng hình cho từng trẻ.`,
        `- Bàn ghế kê theo nhóm đa độ tuổi (trẻ 5 tuổi ngồi xen kẽ hỗ trợ trẻ 3 - 4 tuổi).`
      ];

      steps = [
        {
          stepNumber: 1,
          stepTitle: '1. Bước 1: Gây hứng thú',
          teacherActivity: [
            `- Cô tạo bất ngờ xuất hiện "Chiếc túi kỳ diệu" (hoặc "Hộp quà bí mật") trên nền nhạc vui nhộn: + "Hôm nay cô mang đến cho lớp mình một chiếc túi bí mật chứa những điều kỳ diệu!"`,
            `- Cô mời đại diện trẻ lên thò tay vào trong túi, dùng các ngón tay sờ nắn và phán đoán: + "Con sờ thấy đồ vật này như thế nào? Bề mặt cong hay phẳng? Có góc nhọn hay trơn nhẵn?"`,
            `- Cô cùng trẻ mở túi, lấy ra các hình học rực rỡ sắc màu: ${shapesText}.`,
            `- Cô khéo léo dẫn dắt vào bài học: + "Để khám phá xem các hình học này có đặc điểm đường bao, cạnh, góc và khả năng lăn kỳ diệu như thế nào, hôm nay chúng mình cùng học bài: '${lessonName}' nhé!"`
          ],
          childrenActivity: [
            `- Cả lớp hào hứng chú ý lên chiếc túi kỳ diệu của cô với ánh mắt tò mò, thích thú.`,
            `- Đại diện trẻ lên thò tay vào túi sờ nắn, nét mặt ngạc nhiên và phát biểu cảm nhận: + "Thưa cô, con sờ thấy có hình trơn nhẵn, có hình có góc nhọn ạ!"`,
            `- Trẻ òa lên thích thú khi thấy các hình học nhiều màu sắc xuất hiện.`,
            `- Cả lớp vỗ tay đồng thanh sẵn sàng bước vào bài học.`
          ]
        },
        {
          stepNumber: 2,
          stepTitle: '2. Bước 2: Khám phá – Trải nghiệm',
          teacherActivity: [
            `- Cô cho trẻ lấy rổ hình học về vị trí ngồi theo từng nhóm tuổi (anh chị 5 tuổi nhắc các em 3 - 4 tuổi đặt rổ ngay ngắn trước mặt).`,
            `- Cô hướng dẫn trẻ lấy từng hình ra khám phá bằng đa giác quan:`,
            `  + Hướng dẫn trẻ dùng ngón tay trỏ phải sờ men theo đường bao của từng hình.`,
            `  + Cho trẻ đặt hình xuống mặt bàn phẳng và lăn thử sang trái, sang phải, về phía trước.`,
            `- Cô đặt hệ thống câu hỏi kiến thức gợi mở phân hóa theo từng độ tuổi:`,
            `  + Đối với trẻ 2 - 3 tuổi: "Con đang cầm hình gì trên tay? Hình này màu gì? Con lăn thử xem hình có lăn được không?"`,
            `  + Đối với trẻ 3 - 4 tuổi: "Đường bao của hình tròn như thế nào? Hình tròn có lăn được không? Hình vuông/tam giác có cạnh không?"`,
            `  + Đối với trẻ 4 - 5 tuổi: "Hình tam giác có mấy cạnh, mấy góc? Hình vuông có mấy cạnh, mấy góc? Vì sao hình vuông không lăn được?"`,
            `  + Đối với trẻ 5 - 6 tuổi: "Con hãy so sánh xem hình tròn và hình vuông (hoặc tam giác) giống nhau và khác nhau ở điểm nào? Vì sao hình tròn lăn được về mọi phía còn các hình kia không lăn được?"`,
            `- Cô bao quát, đến từng nhóm cầm tay trẻ nhỏ, động viên trẻ lớn hỗ trợ em.`
          ],
          childrenActivity: [
            `- Trẻ nhận rổ hình học, các anh chị lớn giúp các em nhỏ đặt rổ ngay ngắn.`,
            `- Trẻ chăm chú cầm từng hình, dùng ngón tay trỏ sờ đường bao và lăn thử trên bàn.`,
            `- Trẻ các độ tuổi tự tin trả lời câu hỏi phân hóa của cô:`,
            `  + Trẻ 2 - 3 tuổi: + "Hình tròn màu đỏ ạ!", + "Hình tròn lăn được ạ!"`,
            `  + Trẻ 3 - 4 tuổi: + "Đường bao cong tròn ạ!", + "Hình vuông có cạnh không lăn được ạ!"`,
            `  + Trẻ 4 - 5 tuổi: + "Hình tam giác có 3 cạnh và 3 góc ạ!", + "Hình vuông có 4 cạnh bằng nhau và 4 góc ạ!"`,
            `  + Trẻ 5 - 6 tuổi: + "Thưa cô, hình tròn khác hình vuông vì hình tròn có đường bao cong tròn khép kín nên lăn được, còn hình vuông có 4 cạnh thẳng và 4 góc cản trở nên không lăn được ạ!"`
          ]
        },
        {
          stepNumber: 3,
          stepTitle: '3. Bước 3: Chia sẻ – Thảo luận',
          teacherActivity: [
            `- Cô mời đại diện trẻ các độ tuổi lên bảng giơ hình và chia sẻ kết quả khám phá trước lớp.`,
            `- Cô thao tác trên bộ hình mẫu lớn gắn bảng, chuẩn hóa kiến thức chuẩn mực:`,
            `  + Khẳng định lại tên gọi, màu sắc, đặc điểm đường bao, số cạnh, số góc và khả năng lăn của từng hình.`,
            `- Cô mở rộng liên hệ thực tế gần gũi: + "Các con hãy nhìn xung quanh lớp mình xem có những đồ dùng, đồ chơi nào có dạng ${shapesText}?"`,
            `- Cô hướng dẫn trẻ 4 - 5 tuổi và 5 - 6 tuổi tìm và chỉ cho các em 2 - 3 tuổi cùng quan sát (mặt đồng hồ tròn, đĩa tròn, khung tranh chữ nhật, viên gạch vuông, biển báo tam giác...).`
          ],
          childrenActivity: [
            `- Đại diện trẻ tự tin lên bảng giơ hình và nói rõ đặc điểm trước cô và các bạn.`,
            `- Trẻ chăm chú lắng nghe cô chốt kiến thức và ghi nhớ sâu sắc.`,
            `- Trẻ hào hứng nhìn quanh lớp tìm kiếm và chỉ tay:`,
            `  + "Thưa cô, chiếc đồng hồ treo tường có dạng hình tròn ạ!"`,
            `  + "Cửa sổ lớp mình có dạng hình vuông ạ!"`,
            `  + "Chiếc bảng con của chúng con có dạng hình chữ nhật ạ!"`
          ]
        },
        {
          stepNumber: 4,
          stepTitle: '4. Bước 4: Vận dụng – Mở rộng',
          teacherActivity: [
            `- Cô tổ chức 2 trò chơi hình học phân hóa sôi nổi:`,
            `  + Trò chơi 1: "Chọn hình nhanh theo hiệu lệnh" (cô gọi tên hình hoặc nêu đặc điểm: "Tìm hình lăn được!", "Tìm hình có 3 cạnh!" -> trẻ tìm nhanh trong rổ giơ lên và phát âm to).`,
            `  + Trò chơi 2: "Về đúng nhà hình kết hợp Ghép tranh hình học":`,
            `    * Nhóm trẻ 2 - 3 tuổi và 3 - 4 tuổi: Cầm hình trên tay, vừa đi vừa hát theo nhạc, khi nghe hiệu lệnh "Tìm nhà" thì chạy nhanh về đúng ngôi nhà có biểu tượng hình đó.`,
            `    * Nhóm trẻ 4 - 5 tuổi và 5 - 6 tuổi: Vận dụng các hình học trong rổ để chắp ghép sáng tạo thành các sản phẩm có ý nghĩa (ngôi nhà từ hình vuông và tam giác, xe ô tô từ hình chữ nhật và hình tròn, đoàn tàu, bông hoa...).`,
            `- Cô mở nhạc vui tươi, bao quát các nhóm chơi, tuyên dương trẻ thao tác nhanh nhẹn.`
          ],
          childrenActivity: [
            `- Trẻ hào hứng tham gia trò chơi chọn hình, nhanh tay tìm đúng hình giơ lên cao.`,
            `- Trẻ nhỏ vui vẻ chạy về đúng ngôi nhà hình học theo hiệu lệnh của cô.`,
            `- Trẻ lớn say sưa ghép các hình học thành bức tranh ngôi nhà, xe ô tô sinh động trên bảng nhóm.`,
            `- Cả lớp reo vui hào hứng trong tiếng nhạc rộn rã.`
          ]
        },
        {
          stepNumber: 5,
          stepTitle: '5. Bước 5: Đánh giá – Điều chỉnh',
          teacherActivity: [
            `- Cô tập trung cả lớp, cùng trẻ chiêm ngưỡng các sản phẩm tranh ghép hình học và kết quả chơi.`,
            `- Cô nhận xét, biểu dương tinh thần học tập tích cực của cả lớp, khen ngợi các anh chị lớn đã biết hướng dẫn và giúp đỡ các em nhỏ.`,
            `- Giáo dục trẻ ý thức giữ gìn đồ dùng học tập sạch sẽ, an toàn.`,
            `- Hướng dẫn trẻ tự giác xếp các hình học vào rổ ngay ngắn và cất vào góc toán.`
          ],
          childrenActivity: [
            `- Trẻ chú ý lắng nghe cô nhận xét và đón nhận lời khen ngọt ngào.`,
            `- Cả lớp vỗ tay tuyên dương bản thân và các bạn.`,
            `- Trẻ tự giác xếp gọn các hình vào rổ ngăn nắp, cùng bạn mang cất đúng nơi quy định.`
          ]
        }
      ];
    } else {
      // 1. TOÁN HỌC (ĐẾM, SỐ LƯỢNG VÀ CHỮ SỐ)
      knowledgeByAge = [
        `- 2 tuổi: Trẻ chú ý quan sát đồ vật nhiều màu sắc, nhận biết 1 và nhiều đồ vật, tập nói các từ chỉ số lượng và tên đồ dùng học tập theo cô.`,
        `- 3 tuổi: Trẻ biết chỉ và đếm các đối tượng cùng cô, nhận biết đồ vật to - nhỏ, nhiều - ít, tìm đồ dùng có số lượng tương ứng dưới sự trợ giúp của cô và các anh chị lớn.`,
        `- 4 tuổi: Trẻ biết đếm tuần tự theo thứ tự từ trái qua phải, nhận biết số lượng đồ dùng vừa sức, biết so sánh nhóm nhiều hơn - ít hơn và nhận biết mặt chữ số theo hướng dẫn.`,
        `- 5 tuổi: Trẻ biết đếm đến số lượng tương ứng bài học (${lessonName}), nhận biết nhóm đối tượng, biết ý nghĩa và nhận biết chữ số tương ứng. Biết so sánh, tạo sự bằng nhau giữa 2 nhóm đối tượng và thêm bớt linh hoạt.`
      ];

      teacherPrep = [
        `- Mô hình, đồ dùng trực quan kích thước lớn phục vụ bài học: Các nhóm đồ vật/con vật/hoa quả liên quan đến đề tài "${lessonName}" (đủ số lượng).`,
        `- Bộ thẻ số to từ 1 đến số tương ứng (thẻ gắn bảng cho cô), que chỉ, bảng từ.`,
        `- Nhạc bài hát thiếu nhi vui nhộn, các ngôi nhà số học cho trò chơi củng cố.`,
        `- Hệ thống câu hỏi đàm thoại phân hóa cho từng lứa tuổi trong lớp ghép.`
      ];

      childrenPrep = [
        `- Mỗi trẻ 1 rổ đồ dùng học tập sạch sẽ, an toàn: gồm các đối tượng đồ dùng (sách, bút, bạn gái, con vật...) và thẻ số tương ứng.`,
        `- Bảng con, rổ con đựng đồ chơi cho từng trẻ.`,
        `- Bàn ghế kê theo nhóm đa độ tuổi (trẻ 5 tuổi ngồi xen kẽ hỗ trợ trẻ 3 - 4 tuổi).`
      ];

      steps = [
        {
          stepNumber: 1,
          stepTitle: '1. Bước 1: Gây hứng thú',
          teacherActivity: [
            `- Cô cho trẻ chơi trò chơi / hát vận động tạo không khí sôi nổi: Tập trung trẻ, hát và vận động nhịp điệu bài hát vui nhộn liên quan đến chủ đề tạo không khí sôi nổi.`,
            `- Dẫn dắt khéo léo vào bài học: Cô cùng trẻ ghé thăm "Góc học tập / Khu vườn kỳ diệu của lớp" có chuẩn bị các đồ dùng đẹp mắt và đặt vấn đề bài học: "${lessonName}".`,
            `- Cho trẻ ôn nhận biết số lượng trong phạm vi đã học qua hệ thống câu hỏi gợi mở cho từng độ tuổi:`,
            `  + Câu hỏi cho trẻ 2 - 3 tuổi: "Con nhìn xem trong rổ có mấy quả bóng màu đỏ đây nào?"`,
            `  + Câu hỏi cho trẻ 3 - 4 tuổi: "Ai giỏi lên đếm giúp cô xem có bao nhiêu quyển sách trên giá?"`,
            `  + Câu hỏi cho trẻ 4 - 5 tuổi: "Có 4 hộp màu, muốn có 5 hộp màu thì chúng ta phải làm thế nào?"`,
            `  + Câu hỏi cho trẻ 5 - 6 tuổi: "Có 5 chiếc bút chì, nếu cô bớt đi 1 chiếc thì còn lại mấy chiếc?"`
          ],
          childrenActivity: [
            `- Cả lớp hào hứng vận động, vỗ tay theo bài hát cùng cô.`,
            `- Trẻ chăm chú quan sát góc học tập và đồ dùng của cô.`,
            `- Trẻ các lứa tuổi giơ tay phát biểu:`,
            `  + Trẻ 2 - 3 tuổi chỉ tay vào bóng và bập bẹ: + "Quả bóng đỏ ạ!"`,
            `  + Trẻ 3 - 4 tuổi đếm: + "1, 2, 3, 4, 5... Tất cả có 5 quyển sách ạ!"`,
            `  + Trẻ 4 - 5 tuổi trả lời: + "Thưa cô, thêm 1 hộp màu nữa ạ!"`,
            `  + Trẻ 5 tuổi giải thích nhanh: + "5 bớt 1 còn 4 chiếc bút chì ạ!"`
          ]
        },
        {
          stepNumber: 2,
          stepTitle: '2. Bước 2: Khám phá – Trải nghiệm',
          teacherActivity: [
            `- Cô cho trẻ nhẹ nhàng lấy rổ đồ dùng về vị trí ngồi theo từng nhóm tuổi.`,
            `- Hướng dẫn trẻ tự tay xếp tất cả các đối tượng thứ nhất thành một hàng ngang ngay ngắn từ trái sang phải:`,
            `  + Trẻ 5 tuổi làm mẫu và nhắc các em 3 - 4 tuổi cùng xếp đúng kỹ thuật.`,
            `- Trẻ đếm số lượng nhóm đối tượng thứ nhất vừa xếp.`,
            `- Hướng dẫn trẻ xếp nhóm đối tượng thứ hai tương ứng 1–1 dưới nhóm thứ nhất (bớt lại 1 đối tượng).`,
            `- Cô đặt hệ thống câu hỏi kiến thức gợi mở phân hóa:`,
            `  + Đối với trẻ 2 - 3 tuổi: "Con chỉ cho cô xem chiếc cặp sách màu gì đây nào?"`,
            `  + Đối với trẻ 3 - 4 tuổi: "Con đếm xem có bao nhiêu chiếc cặp sách nào? Nhóm nào nhiều hơn, nhóm nào ít hơn?"`,
            `  + Đối với trẻ 4 - 5 tuổi: "Nhóm bạn gái và nhóm cặp sách như thế nào với nhau? Nhóm nào nhiều hơn là mấy? Nhóm nào ít hơn là mấy?"`,
            `  + Đối với trẻ 5 - 6 tuổi: "Muốn cho số cặp sách bằng số bạn gái thì các con phải làm thế nào?"`,
            `- Cô hướng dẫn trẻ tự lấy thêm 1 đối tượng đặt vào hàng và đếm lại toàn bộ.`,
            `- Cho trẻ cùng phát âm cấu trúc toán học: + "5 thêm 1 bằng 6!" (hoặc phép thêm tương ứng bài học).`
          ],
          childrenActivity: [
            `- Trẻ tự giác lấy rổ đồ dùng về chỗ ngồi ngay ngắn.`,
            `- Trẻ chăm chú xếp các đối tượng ra hàng ngang từ trái qua phải cách đều nhau.`,
            `- Trẻ xếp tương ứng 1-1 nhóm thứ hai dưới nhóm thứ nhất.`,
            `- Trẻ hào hứng trả lời câu hỏi theo sự gợi mở của cô:`,
            `  + Trẻ 3 tuổi: + "Thưa cô, nhóm trên nhiều hơn, nhóm dưới ít hơn ạ!"`,
            `  + Trẻ 4 tuổi: + "Thưa cô, nhóm bạn gái nhiều hơn 1, nhóm cặp sách ít hơn 1 ạ!"`,
            `  + Trẻ 5 tuổi: + "Con thưa cô, muốn bằng nhau ta phải lấy thêm 1 chiếc cặp đặt vào ạ!"`,
            `  + Trẻ 5 tuổi giải thích nhanh: + "5 bớt 1 còn 4 chiếc bút chì ạ!"`
          ]
        },
        {
          stepNumber: 3,
          stepTitle: '3. Bước 3: Chia sẻ – Thảo luận',
          teacherActivity: [
            `- Cô mời đại diện trẻ các độ tuổi lên chia sẻ kết quả vừa thực hiện trước lớp:`,
            `  + "Cả 2 nhóm đồ dùng bây giờ như thế nào với nhau? Đều bằng mấy?"`,
            `- Giới thiệu chữ số bài học (${lessonName}):`,
            `  + Cô hỏi trẻ: "Dùng thẻ số mấy để biểu thị cho nhóm có số lượng này?"`,
            `  + Cô gắn thẻ số to trên bảng, phân tích rõ cấu tạo nét của chữ số, đọc mẫu phát âm chuẩn 2 - 3 lần.`,
            `- Cho cả lớp, từng tổ, nhóm tuổi và cá nhân đọc lại chữ số:`,
            `  + Cho trẻ 2 - 3 tuổi nhìn thẻ số, sờ đường viền chữ số và nhắc lại theo cô.`,
            `  + Cho trẻ 3 - 4 tuổi và 4 - 5 tuổi đọc to, rõ ràng.`,
            `  + Cho trẻ 5 - 6 tuổi mô tả cấu tạo của số (gồm nét gì, giống hình ảnh gì quen thuộc).`,
            `- Cho trẻ tìm thẻ số trong rổ và gắn cạnh cả 2 nhóm đối tượng trên bảng con.`
          ],
          childrenActivity: [
            `- Đại diện trẻ 5 tuổi và 4 tuổi tự tin đứng dậy chia sẻ: + "Thưa cô, cả 2 nhóm bây giờ đã bằng nhau và đều bằng số lượng mới ạ!"`,
            `- Trẻ quan sát thẻ số trên bảng của cô, lắng nghe cô phát âm và phân tích cấu tạo.`,
            `- Cả lớp, từng tổ và cá nhân hăng hái đọc to chữ số.`,
            `- Trẻ nhanh tay tìm thẻ số trong rổ của mình, giơ lên cao cho cô kiểm tra và đặt cạnh 2 nhóm đồ dùng.`
          ]
        },
        {
          stepNumber: 4,
          stepTitle: '4. Bước 4: Vận dụng – Mở rộng',
          teacherActivity: [
            `- Cho trẻ trải nghiệm cất dần từng đối tượng vào rổ (vừa cất vừa đếm lùi, bớt 1, bớt 2 rồi lại thêm vào để tạo số lượng bài học).`,
            `- Trò chơi vận dụng "Thi xem đội nào nhanh" - Phân hóa nhiệm vụ theo 3 nhóm lứa tuổi:`,
            `  + Nhóm 1 (Trẻ 2 - 3 tuổi và 3 - 4 tuổi): Dán hoặc gắn các nhóm đồ chơi có số lượng bài học vào bảng nhóm.`,
            `  + Nhóm 2 (Trẻ 4 - 5 tuổi): Tô màu đúng nhóm đồ chơi có số lượng bài học trên phiếu bài tập.`,
            `  + Nhóm 3 (Trẻ 5 - 6 tuổi): Nối các nhóm đồ chơi có số lượng bài học về chữ số tương ứng và giải thích kết quả.`,
            `- Cô bật nhạc vui tươi, đi đến từng nhóm bao quát, động viên các anh chị 5 tuổi hướng dẫn các em 3 tuổi cùng hoàn thành nhiệm vụ.`
          ],
          childrenActivity: [
            `- Trẻ thực hành cất dần đồ dùng vào rổ một cách ngay ngắn, vừa cất vừa đếm.`,
            `- Các nhóm nhanh nhẹn về khu vực hoạt động của nhóm mình:`,
            `  + Nhóm 1 chăm chú chọn và dán đồ chơi có đủ số lượng.`,
            `  + Nhóm 2 cẩn thận cầm bút tô màu các nhóm đồ chơi.`,
            `  + Nhóm 3 nhanh mắt đếm và nối chính xác về chữ số tương ứng.`,
            `- Trẻ vỗ tay vui vẻ khi hoàn thành xuất sắc bài tập của đội mình.`
          ]
        },
        {
          stepNumber: 5,
          stepTitle: '5. Bước 5: Đánh giá – Điều chỉnh',
          teacherActivity: [
            `- Cô tập trung cả lớp, cùng trẻ quan sát sản phẩm của các nhóm.`,
            `- Mời đại diện từng lứa tuổi nhận xét sản phẩm của nhóm mình và nhóm bạn.`,
            `- Cô nhận xét chung, biểu dương tinh thần đoàn kết, giúp đỡ lẫn nhau của các anh chị 5 tuổi với các em nhỏ.`,
            `- Giáo dục trẻ biết ứng dụng việc đếm và sắp xếp đồ dùng ngăn nắp trong sinh hoạt hàng ngày ở lớp và ở nhà.`,
            `- Hướng dẫn trẻ cùng cô thu dọn đồ dùng học tập cất gọn gàng vào góc toán.`
          ],
          childrenActivity: [
            `- Trẻ chú ý lắng nghe cô nhận xét và tuyên dương cả lớp.`,
            `- Trẻ cùng cô vỗ tay khen ngợi các bạn.`,
            `- Trẻ vui vẻ xếp gọn đồ dùng vào rổ và cất đúng nơi quy định trong lớp học.`
          ]
        }
      ];
    }
  } else if (domain === 'social-emotional' || data.activityType === 'tinh-cam-xa-hoi') {
    // 2. TÌNH CẢM - XÃ HỘI
    knowledgeByAge = [
      `- 2 tuổi: Trẻ nhận ra cô giáo và bạn bè quen thuộc, thích chơi cùng bạn, không cắn hoặc đánh bạn, tập nói từ "Cảm ơn", "Dạ" theo cô.`,
      `- 3 tuổi: Trẻ biết chơi cạnh bạn, không tranh giành đồ chơi, biết nhường đồ chơi cho bạn và thể hiện tình cảm vui vẻ khi đến lớp.`,
      `- 4 tuổi: Trẻ nhận biết hành vi đúng - sai, biết nói lời cảm ơn, xin lỗi, chia sẻ đồ chơi cùng bạn khi được gợi ý và nhắc nhở.`,
      `- 5 tuổi: Trẻ hiểu rõ ý nghĩa của hành vi văn minh, biết chia sẻ, quan tâm, giúp đỡ cô và các em nhỏ, chủ động hòa giải và hợp tác thân thiện với bạn bè trong mọi tình huống.`
    ];

    teacherPrep = [
      `- Video clip/tranh ảnh về các tình huống chia sẻ đồ dùng, đồ chơi và thể hiện tình cảm yêu thương trong lớp học liên quan đến "${lessonName}".`,
      `- Hộp quà bí mật, các món đồ chơi hấp dẫn (gấu bông, ôtô, bóng...) để tổ chức tình huống đóng vai.`,
      `- Nhạc bài hát về tình bạn: "Tìm bạn thân", "Vui đến trường", "Cả nhà thương nhau".`
    ];

    childrenPrep = [
      `- Mỗi nhóm một bộ đồ chơi đa dạng để trẻ thực hành chia sẻ.`,
      `- Tâm thế vui tươi, cởi mở, trang phục gọn gàng thoải mái.`
    ];

    steps = [
      {
        stepNumber: 1,
        stepTitle: '1. Bước 1: Gây hứng thú',
        teacherActivity: [
          `- Cô cho trẻ chơi trò chơi / hát vận động tạo không khí sôi nổi: Cả lớp cùng hát và vận động bài hát "Tìm bạn thân" (hoặc "Cả nhà thương nhau") tạo không khí vui tươi, gắn kết.`,
          `- Dẫn dắt khéo léo vào bài học: Cô trò chuyện tạo tình huống kết nối dẫn dắt vào bài học ý nghĩa: "${lessonName}".`,
          `  + "Hôm nay đến lớp các con cảm thấy thế nào? Con chơi với bạn nào vui nhất?"`,
          `  + "Nếu thấy bạn chưa có đồ chơi hoặc đang buồn thì con sẽ làm gì?"`
        ],
        childrenActivity: [
          `- Cả lớp cùng nắm tay nhau kết bạn, lắc lư theo điệu nhạc vui tươi.`,
          `- Trẻ hào hứng trả lời: + "Thưa cô, con rủ bạn cùng chơi chung đồ chơi ạ!"`,
          `- Trẻ chú ý lắng nghe cô chia sẻ bài học ý nghĩa hôm nay.`
        ]
      },
      {
        stepNumber: 2,
        stepTitle: '2. Bước 2: Khám phá – Trải nghiệm',
        teacherActivity: [
          `- Cô đưa ra tình huống thực tế qua màn kịch ngắn hoặc tranh ảnh: "Hai bạn cùng muốn chơi một chiếc ô tô / búp bê duy nhất".`,
          `- Cô đặt hệ thống câu hỏi khám phá phân hóa theo độ tuổi:`,
          `  + Đối với trẻ 2 - 3 tuổi: "Bạn gấu có ngoan không? Các con có tranh đồ chơi của bạn không nào?"`,
          `  + Đối với trẻ 3 - 4 tuổi: "Nếu bạn muốn mượn đồ chơi của con thì con sẽ nói thế nào với bạn?"`,
          `  + Đối với trẻ 4 - 5 tuổi: "Theo con, việc chia sẻ đồ chơi với bạn mang lại niềm vui gì cho chúng mình?"`,
          `  + Đối với trẻ 5 - 6 tuổi: "Nếu trong góc chơi chỉ có một món đồ chơi mà có 2 bạn cùng thích, con sẽ làm thế nào để cả hai cùng vui vẻ?"`,
          `- Khuyến khích trẻ trải nghiệm tình huống theo cặp (trẻ 5 tuổi tương tác cùng trẻ 3 - 4 tuổi).`
        ],
        childrenActivity: [
          `- Trẻ chăm chú theo dõi tình huống cô đưa ra.`,
          `- Trẻ hăng hái đưa ra ý kiến của bản thân:`,
          `  + Trẻ 3 tuổi: + "Con cho bạn chơi cùng ạ!"`,
          `  + Trẻ 4 tuổi: + "Con nói 'Tớ cho bạn mượn này, chúng mình cùng chơi nhé' ạ!"`,
          `  + Trẻ 5 tuổi: + "Con sẽ rủ bạn chơi oẳn tù tì để phân lượt, hoặc chia sẻ cùng xây chung ngôi nhà ạ!"`
        ]
      },
      {
        stepNumber: 3,
        stepTitle: '3. Bước 3: Chia sẻ – Thảo luận',
        teacherActivity: [
          `- Cô mời đại diện từng nhóm tuổi lên chia sẻ cảm nghĩ và cách ứng xử vừa thảo luận.`,
          `- Cô chuẩn hóa và khắc sâu bài học: Giáo dục trẻ ý nghĩa của sự sẻ chia, nhường nhịn và tinh thần đoàn kết trong lớp học.`,
          `- Cho trẻ phát biểu cảm xúc của mình khi nhận được sự giúp đỡ hoặc khi chia sẻ với bạn.`
        ],
        childrenActivity: [
          `- Đại diện trẻ 5 tuổi và 4 tuổi tự tin đứng lên phát biểu suy nghĩ của mình trước lớp.`,
          `- Trẻ lắng nghe lời cô dặn dò và ghi nhớ bài học yêu thương, chia sẻ.`
        ]
      },
      {
        stepNumber: 4,
        stepTitle: '4. Bước 4: Vận dụng – Mở rộng',
        teacherActivity: [
          `- Cho trẻ thực hành theo nhóm lớp ghép: Chia trẻ thành các nhóm hỗn hợp độ tuổi cùng chơi với bộ đồ chơi chung.`,
          `- Động viên anh chị 5 tuổi chủ động nhường đồ chơi và hướng dẫn các em 3 - 4 tuổi cùng chơi.`,
          `- Đặt các tình huống ứng dụng mở rộng:`,
          `  + "Khi ở nhà, có em bé muốn mượn đồ chơi của con, con sẽ làm gì?"`,
          `  + "Khi thấy bạn vô tình đánh rơi đồ dùng, con sẽ giúp bạn như thế nào?"`
        ],
        childrenActivity: [
          `- Trẻ về các góc chơi, các anh chị lớn vui vẻ nhường đồ chơi cho em nhỏ.`,
          `- Trẻ nhỏ lễ phép cảm ơn anh chị và phối hợp chơi ngoan ngoãn.`,
          `- Trẻ hào hứng xung phong đóng vai xử lý các tình huống mở rộng.`
        ]
      },
      {
        stepNumber: 5,
        stepTitle: '5. Bước 5: Đánh giá – Điều chỉnh',
        teacherActivity: [
          `- Cô trò chuyện cùng trẻ: "Hôm nay con học được điều gì bổ ích? Con cảm thấy thế nào khi biết sẻ chia cùng bạn?"`,
          `- Tuyên dương tinh thần đoàn kết, tương thân tương ái của cả lớp ghép.`,
          `- Nhắc nhở trẻ luôn ghi nhớ và thực hiện việc chia sẻ, yêu thương bạn bè ở mọi lúc, mọi nơi.`,
          `- Cho trẻ cùng cô thu dọn đồ chơi cất vào các góc ngăn nắp.`
        ],
        childrenActivity: [
          `- Trẻ hào hứng chia sẻ: + "Thưa cô, con thấy rất vui khi được chia sẻ đồ chơi cùng các bạn ạ!"`,
          `- Cả lớp cùng vỗ tay khen ngợi lẫn nhau và thu dọn đồ dùng gọn gàng.`
        ]
      }
    ];
  } else if (domain === 'music' || data.activityType === 'am-nhac') {
    // 3. ÂM NHẠC
    knowledgeByAge = [
      `- 2 tuổi: Trẻ chú ý lắng nghe giai điệu âm nhạc, bập bẹ hát theo vài từ cuối của câu hát và hào hứng nhún nhảy theo nhạc.`,
      `- 3 tuổi: Trẻ hát thuộc các câu hát ngắn, biết vỗ tay, nhún nhảy nhịp nhàng theo điệu nhạc dưới sự bắt nhịp của cô.`,
      `- 4 tuổi: Trẻ hát rõ lời, đúng giai điệu bài hát, biết gõ đệm theo nhịp/phách cơ bản cùng bạn và hào hứng tham gia trò chơi âm nhạc.`,
      `- 5 tuổi: Trẻ hát đúng cao độ, trường độ, lời ca bài hát trọng tâm (${lessonName}), biết thể hiện sắc thái tình cảm vui tươi qua giọng hát và vận động minh họa sáng tạo; chú ý lắng nghe bài hát nghe và hưởng ứng cảm xúc cùng cô.`
    ];

    teacherPrep = [
      `- Nhạc nền không lời và có lời bài hát dạy hát và bài hát nghe hát đạt chuẩn chất lượng âm thanh: "${lessonName}".`,
      `- Dụng cụ âm nhạc đa dạng: Phách tre, xắc xắc, trống lục lạc, gáo dừa...`,
      `- Đạo cụ biểu diễn: Mũ múa hoa, nơ tay xinh xắn, ghế âm nhạc cho trò chơi.`
    ];

    childrenPrep = [
      `- Dụng cụ âm nhạc tự chọn cho mỗi trẻ trong rổ.`,
      `- Mũ múa xinh xắn đội đầu.`
    ];

    steps = [
      {
        stepNumber: 1,
        stepTitle: '1. Bước 1: Gây hứng thú',
        teacherActivity: [
          `- Cô cho trẻ chơi trò chơi / hát vận động tạo không khí sôi nổi: Tổ chức cho trẻ chơi trò chơi "Lắng nghe giai điệu đoán tên nhạc cụ" hoặc đọc bài thơ ngắn rộn rã.`,
          `- Dẫn dắt khéo léo vào bài học: Cô dẫn dắt: "Hôm nay cô có một giai điệu vô cùng ngọt ngào và rộn rã muốn dành tặng cho cả lớp mình. Chúng mình cùng lắng nghe bài hát nhé!"`,
          `- Giới thiệu tên bài hát: "${lessonName}".`
        ],
        childrenActivity: [
          `- Trẻ hào hứng tham gia trò chơi khởi động cùng cô.`,
          `- Trẻ im lặng lắng nghe đoạn nhạc dạo đầu tiên và hào hứng đón chờ bài học mới.`
        ]
      },
      {
        stepNumber: 2,
        stepTitle: '2. Bước 2: Khám phá – Trải nghiệm',
        teacherActivity: [
          `- Cô hát lần 1: Thể hiện trọn vẹn cảm xúc, biểu cảm nét mặt tươi vui, phát âm chuẩn xác.`,
          `- Cô hát lần 2: Kết hợp cử chỉ điệu bộ và động tác minh họa nhẹ nhàng, duyên dáng.`,
          `- Cho trẻ trải nghiệm giai điệu: Cả lớp cùng lắng nghe và hòa mình vào từng câu hát của cô.`
        ],
        childrenActivity: [
          `- Trẻ chăm chú lắng nghe cô hát và ngắm nhìn động tác của cô.`,
          `- Trẻ đung đưa cơ thể theo giai điệu bài hát.`
        ]
      },
      {
        stepNumber: 3,
        stepTitle: '3. Bước 3: Chia sẻ – Thảo luận',
        teacherActivity: [
          `- Đàm thoại phân hóa về nội dung bài hát:`,
          `  + Đối với trẻ 2 - 3 tuổi: "Bài hát có hay không? Bạn nhỏ trong bài hát làm gì?"`,
          `  + Đối với trẻ 3 - 4 tuổi: "Giai điệu bài hát như thế nào (vui tươi hay êm dịu)?"`,
          `  + Đối với trẻ 4 - 5 tuổi: "Lời ca bài hát nhắc nhở các con điều gì?"`,
          `  + Đối với trẻ 5 - 6 tuổi: "Con cảm nhận được tình cảm gì của tác giả gửi gắm qua bài hát?"`,
          `- Cô đúc kết nội dung bài hát và giáo dục trẻ tình cảm yêu thương, trong sáng.`
        ],
        childrenActivity: [
          `- Trẻ các lứa tuổi tích cực giơ tay trả lời câu hỏi theo cảm nhận.`,
          `- Trẻ lắng nghe cô giải thích ý nghĩa lời ca bài hát.`
        ]
      },
      {
        stepNumber: 4,
        stepTitle: '4. Bước 4: Vận dụng – Mở rộng',
        teacherActivity: [
          `* DẠY HÁT & VẬN ĐỘNG THEO LỚP GHÉP:`,
          `- Cho cả lớp hát cùng cô 2 - 3 lần (cô chú ý sửa sai cao độ, nhịp điệu cho từng nhóm tuổi).`,
          `- Luyện tập theo nhiều hình thức phân hóa:`,
          `  + Trẻ 5 tuổi: Hát lĩnh xướng kết hợp vận động múa minh họa mềm mại, tự tin.`,
          `  + Trẻ 4 tuổi và 3 tuổi: Hát kết hợp gõ đệm bằng phách tre, xắc xắc theo phách/nhịp.`,
          `  + Trẻ 2 tuổi: Hát phụ họa theo từ cuối câu, vỗ tay và nhún nhảy nhịp nhàng.`,
          `* NGHE HÁT: Cô hát tặng trẻ bài hát nghe, kết hợp giao lưu cảm xúc cùng trẻ.`,
          `* TRÒ CHƠI ÂM NHẠC ("Ai nhanh nhất" / "Vũ điệu hoá đá"): Cho các lứa tuổi cùng tham gia vui nhộn.`
        ],
        childrenActivity: [
          `- Cả lớp cùng cất cao giọng hát trong trẻo theo nhạc đệm.`,
          `- Từng tổ, nhóm tự tin lên sân khấu biểu diễn với đạo cụ âm nhạc.`,
          `- Trẻ vui sướng tham gia trò chơi âm nhạc, chạy nhanh tìm ghế và vỗ tay chúc mừng bạn chiến thắng.`
        ]
      },
      {
        stepNumber: 5,
        stepTitle: '5. Bước 5: Đánh giá – Điều chỉnh',
        teacherActivity: [
          `- Cô nhận xét, khen ngợi sự tự tin, giọng hát trong sáng và tinh thần biểu diễn của các nhóm tuổi.`,
          `- Động viên các bạn còn hơi rụt rè giờ sau tự tin hơn.`,
          `- Cho trẻ hát lại bài hát một lần nữa kết hợp chào khán giả và nhẹ nhàng ra sân chơi.`
        ],
        childrenActivity: [
          `- Trẻ vui vẻ vỗ tay tuyên dương cả lớp.`,
          `- Trẻ cùng cô cất cao lời ca kết thúc giờ học vui vẻ, cất gọn nhạc cụ vào giá.`
        ]
      }
    ];
  } else if (domain === 'art' || data.activityType === 'tao-hinh') {
    // 4. TẠO HÌNH
    knowledgeByAge = [
      `- 2 tuổi: Trẻ làm quen với sáp màu, thích thú chấm màu, vò giấy, di màu tự do trên trang giấy và biết gọi tên màu sắc cơ bản theo cô.`,
      `- 3 tuổi: Trẻ biết cầm bút bằng các ngón tay phải, di màu theo mẫu dưới sự hướng dẫn của cô, nhận biết màu sắc cơ bản (đỏ, vàng, xanh).`,
      `- 4 tuổi: Trẻ biết tô màu đều nét, không chờm ra ngoài, biết chọn màu sắc tươi sáng theo ý thích và thể hiện được đặc điểm chính của sản phẩm.`,
      `- 5 tuổi: Trẻ biết bố cục bức tranh cân đối, phối màu sắc hài hòa, sáng tạo các chi tiết phụ sinh động (${lessonName}); sử dụng thành thạo các kỹ năng vẽ, nặn, xé dán để hoàn thành sản phẩm đẹp mắt, phong phú.`
    ];

    teacherPrep = [
      `- Tranh mẫu / sản phẩm tạo hình gợi ý của cô (2 - 3 sản phẩm có cách thể hiện và bố cục đa dạng về "${lessonName}").`,
      `- Giá trưng bày sản phẩm, que chỉ, nhạc không lời êm dịu tạo cảm hứng sáng tạo.`,
      `- Bàn ghế, khay đựng học liệu phong phú.`
    ];

    childrenPrep = [
      `- Giấy vẽ, tranh vẽ sẵn hình cho trẻ nhỏ tô màu, sáp màu, đất nặn, bảng con, khăn lau tay đủ cho từng trẻ.`
    ];

    steps = [
      {
        stepNumber: 1,
        stepTitle: '1. Bước 1: Gây hứng thú',
        teacherActivity: [
          `- Cô cho trẻ chơi trò chơi / hát vận động tạo không khí sôi nổi: Tổ chức cho trẻ chơi trò chơi ngón tay "Ngón tay nhúc nhích", "Bàn tay khéo léo" hoặc hát bài hát vui tươi.`,
          `- Dẫn dắt khéo léo vào bài học: Cô dẫn dắt trẻ vào thế giới sắc màu kỳ diệu và giới thiệu bài học tạo hình: "${lessonName}".`
        ],
        childrenActivity: [
          `- Trẻ hào hứng thực hiện các động tác khởi động ngón tay theo cô.`,
          `- Trẻ chăm chú lắng nghe cô dẫn dắt vào bài học.`
        ]
      },
      {
        stepNumber: 2,
        stepTitle: '2. Bước 2: Khám phá – Trải nghiệm',
        teacherActivity: [
          `* QUAN SÁT & ĐÀM THOẠI TRANH / SẢN PHẨM MẪU:`,
          `- Cô đưa ra 2 - 3 bức tranh mẫu về ${lessonName} cho trẻ quan sát và đặt câu hỏi khám phá phân hóa:`,
          `  + Đối với trẻ 2 - 3 tuổi: "Bức tranh này có màu gì? Đây là hình gì nào?"`,
          `  + Đối với trẻ 3 - 4 tuổi: "Bức tranh vẽ về cái gì đây? Màu sắc được tô như thế nào?"`,
          `  + Đối với trẻ 4 - 5 tuổi: "Bức tranh này có bố cục ra sao? Chi tiết chính ở đâu, chi tiết phụ xung quanh thế nào?"`,
          `  + Đối với trẻ 5 - 6 tuổi: "Để bức tranh thêm đẹp và sáng tạo, con sẽ phối màu và vẽ thêm những chi tiết phụ gì?"`,
          `* CÔ HƯỚNG DẪN KỸ NĂNG & THAO TÁC MẪU:`,
          `- Cô thị phạm kỹ năng thao tác chuẩn: tư thế ngồi thẳng lưng, cách cầm bút bằng 3 đầu ngón tay phải, tay trái giữ mép giấy, kỹ thuật di màu mịn, đều tay từ trên xuống dưới, từ trái sang phải không chờm ra ngoài.`
        ],
        childrenActivity: [
          `- Trẻ ngắm nhìn các sản phẩm mẫu của cô, mắt sáng ngời thích thú.`,
          `- Trẻ trả lời câu hỏi của cô theo khả năng quan sát của mình.`,
          `- Trẻ chăm chú theo dõi từng động tác hướng dẫn của cô giáo.`
        ]
      },
      {
        stepNumber: 3,
        stepTitle: '3. Bước 3: Chia sẻ – Thảo luận',
        teacherActivity: [
          `- Cô khuyến khích trẻ chia sẻ ý tưởng trước khi thực hiện:`,
          `  + "Hôm nay con sẽ chọn màu gì để tô/vẽ?"`,
          `  + "Các bạn 5 tuổi sẽ vẽ thêm những chi tiết phụ gì cho sinh động?"`,
          `- Phân hóa giao nhiệm vụ phù hợp từng nhóm tuổi:`,
          `  + Trẻ 2 - 3 tuổi: Tập cầm sáp màu di màu vào hình vẽ to, hoặc chấm dán đơn giản.`,
          `  + Trẻ 3 - 4 tuổi: Tô màu tranh theo mẫu cô đã chuẩn bị.`,
          `  + Trẻ 4 - 5 tuổi: Tô màu kết hợp vẽ thêm các chi tiết đơn giản.`,
          `  + Trẻ 5 - 6 tuổi: Tự do sáng tạo vẽ, phối màu đậm nhạt và bố cục bức tranh theo ý tưởng riêng.`
        ],
        childrenActivity: [
          `- Trẻ hào hứng chia sẻ ý tưởng tạo hình của mình trước lớp.`,
          `- Trẻ giơ tay mô phỏng động tác di màu trên không cùng cô.`
        ]
      },
      {
        stepNumber: 4,
        stepTitle: '4. Bước 4: Vận dụng – Mở rộng',
        teacherActivity: [
          `- Cô mở nhạc không lời êm dịu, mời trẻ nhẹ nhàng về các bàn nhóm thực hành sản phẩm.`,
          `- Cô đi đến từng bàn bao quát, hướng dẫn tận tình:`,
          `  + Uốn nắn tư thế ngồi, cách cầm bút cho trẻ nhỏ 2 - 3 tuổi và 3 - 4 tuổi.`,
          `  + Gợi ý trẻ 4 - 5 tuổi cách phối màu tươi sáng.`,
          `  + Khích lệ trẻ 5 - 6 tuổi vẽ thêm chi tiết sáng tạo để bức tranh thêm độc đáo.`,
          `  + Nhắc các anh chị 5 tuổi chia sẻ sáp màu cho các em nhỏ cùng bàn.`
        ],
        childrenActivity: [
          `- Trẻ ngồi ngay ngắn vào bàn, tự tin cầm bút thực hiện bài làm của mình.`,
          `- Trẻ say mê tô màu, vẽ tranh trên nền nhạc du dương.`,
          `- Trẻ biết nhường sáp màu cho bạn bên cạnh và tập trung hoàn thành sản phẩm.`
        ]
      },
      {
        stepNumber: 5,
        stepTitle: '5. Bước 5: Đánh giá – Điều chỉnh',
        teacherActivity: [
          `- Cho trẻ mang sản phẩm lên giá trưng bày của lớp ghép.`,
          `- Cho trẻ quan sát chung toàn bộ sản phẩm và mời trẻ chia sẻ nhận xét: "Con thích sản phẩm nào nhất? Vì sao?"`,
          `- Cô tổng hợp nhận xét, biểu dương sự tiến bộ của từng lứa tuổi (khen sự cố gắng của trẻ nhỏ và tính sáng tạo của trẻ lớn).`,
          `- Hướng dẫn trẻ thu dọn đồ dùng học tập, lau tay sạch sẽ.`
        ],
        childrenActivity: [
          `- Trẻ vui vẻ mang bài của mình lên treo trên giá sản phẩm.`,
          `- Đại diện trẻ tự tin chỉ vào bức tranh mình thích và chia sẻ lý do trước lớp.`,
          `- Trẻ tự giác thu dọn sáp màu và cất bàn ghế gọn gàng.`
        ]
      }
    ];
  } else if (domain === 'literature' || data.activityType === 'lam-quen-van-hoc') {
    // 5. VĂN HỌC (TRUYỆN / THƠ)
    const isPoem = lowerName.includes('thơ') || lowerName.includes('đồng dao');
    knowledgeByAge = [
      `- 2 tuổi: Trẻ chăm chú lắng nghe giọng kể ấm áp của cô, nhìn vào tranh ảnh/mô hình và bập bẹ nhắc lại từ đơn chỉ tên nhân vật (con thỏ, bạn gấu, mẹ...).`,
      `- 3 tuổi: Trẻ hứng thú nghe cô kể chuyện/đọc thơ, nhắc lại được tên nhân vật, tập đọc vuốt đuôi các từ/câu thơ ngắn cùng cô.`,
      `- 4 tuổi: Trẻ nhớ tên bài thơ/truyện, gọi tên các nhân vật chính, trả lời được các câu hỏi đàm thoại theo nội dung tác phẩm và đọc thuộc thơ/kể lại đoạn truyện quen thuộc.`,
      `- 5 tuổi: Trẻ hiểu sâu sắc nội dung câu chuyện/bài thơ (${lessonName}), nhớ tên tác phẩm, tên các nhân vật, trình tự diễn biến chính; biết đánh giá tính cách nhân vật (tốt - xấu) và rút ra bài học giáo dục ý nghĩa. Biết thể hiện ngữ điệu, cử chỉ khi đọc thơ/kể chuyện/đóng kịch.`
    ];

    teacherPrep = [
      `- Tranh minh họa truyện/thơ khổ lớn, hệ thống sa bàn rối hoặc video minh họa sinh động về "${lessonName}".`,
      `- Trang phục đóng kịch, mũ nhân vật cho trẻ đóng vai (thỏ, gấu, bác gấu...).`,
      `- Nhạc nền không lời nhẹ nhàng phù hợp nội dung tác phẩm.`
    ];

    childrenPrep = [
      `- Mũ nhân vật cho trẻ các nhóm tuổi.`,
      `- Tâm thế hào hứng, ngồi hình chữ U thoáng đãng để theo dõi cô.`
    ];

    steps = [
      {
        stepNumber: 1,
        stepTitle: '1. Bước 1: Gây hứng thú',
        teacherActivity: [
          `- Cô cho trẻ chơi trò chơi / hát vận động tạo không khí sôi nổi: Tổ chức cho trẻ hát hoặc chơi trò chơi vui nhộn liên quan đến nội dung tác phẩm.`,
          `- Dẫn dắt khéo léo vào bài học: Cô dẫn dắt: "Hôm nay có một bạn nhỏ rất đáng yêu muốn gửi tặng chúng mình một câu chuyện/bài thơ vô cùng thú vị. Chúng mình cùng lắng nghe nhé!"`,
          `- Giới thiệu tác phẩm: "${lessonName}".`
        ],
        childrenActivity: [
          `- Trẻ hào hứng chơi trò chơi cùng cô.`,
          `- Trẻ hướng mắt lên sân khấu chăm chú đón chờ tác phẩm mới.`
        ]
      },
      {
        stepNumber: 2,
        stepTitle: '2. Bước 2: Khám phá – Trải nghiệm',
        teacherActivity: [
          `- Cô kể/đọc lần 1: Diễn cảm trọn vẹn tác phẩm, kết hợp ánh mắt, cử chỉ điệu bộ, giọng điệu phù hợp tính cách từng nhân vật.`,
          `- Cô hỏi trẻ: "Cô vừa kể/đọc cho các con nghe câu chuyện/bài thơ gì?"`,
          `- Cô kể/đọc lần 2: Kết hợp trình chiếu hình ảnh sinh động trên màn hình (hoặc sử dụng sa bàn rối, mô hình trực quan).`
        ],
        childrenActivity: [
          `- Trẻ im lặng lắng nghe từng lời kể truyền cảm của cô.`,
          `- Trẻ đồng thanh trả lời tên tác phẩm khi cô hỏi.`,
          `- Trẻ hào hứng theo dõi từng nhân vật xuất hiện trên sa bàn/tranh ảnh.`
        ]
      },
      {
        stepNumber: 3,
        stepTitle: '3. Bước 3: Chia sẻ – Thảo luận',
        teacherActivity: [
          `- Cô đặt hệ thống câu hỏi đàm thoại phân hóa theo độ tuổi, kết hợp trích dẫn và làm rõ từ khó:`,
          `  + Đối với trẻ 2 - 3 tuổi: "Trong truyện/bài thơ có ai đây nào? Bạn nào đây các con?" (chỉ vào tranh trực quan).`,
          `  + Đối với trẻ 3 - 4 tuổi: "Bạn nhỏ trong câu chuyện đã làm gì? Chuyện gì đã xảy ra?"`,
          `  + Đối với trẻ 4 - 5 tuổi: "Ai đã đến giúp đỡ bạn? Sau đó bạn cảm thấy thế nào?"`,
          `  + Đối với trẻ 5 - 6 tuổi: "Con thấy hành động của nhân vật như thế nào? Nếu là con, con sẽ làm gì trong tình huống đó?"`,
          `- Cô giảng giải nội dung giáo dục: khuyên các con biết yêu thương, vâng lời ông bà cha mẹ, đoàn kết giúp đỡ bạn bè.`,
          `- Giải thích từ khó và rèn phát âm rõ ràng cho trẻ lớp ghép.`
        ],
        childrenActivity: [
          `- Trẻ các lứa tuổi tích cực giơ tay trả lời:`,
          `  + Trẻ 2 - 3 tuổi chỉ tay vào hình và nói: + "Bạn Thỏ ạ!"`,
          `  + Trẻ 3 - 4 tuổi trả lời câu đơn: + "Bạn Thỏ đi tìm củ cải ạ!"`,
          `  + Trẻ 4 - 5 tuổi: + "Thưa cô, bác Gấu đã đến giúp bạn Thỏ ạ!"`,
          `  + Trẻ 5 - 6 tuổi trả lời trọn câu, suy luận logic và nêu bài học giáo dục bản thân.`
        ]
      },
      {
        stepNumber: 4,
        stepTitle: '4. Bước 4: Vận dụng – Mở rộng',
        teacherActivity: [
          isPoem
            ? `- Hướng dẫn trẻ đọc thơ theo nhiều hình thức: Cả lớp đọc cùng cô, từng tổ, nhóm tuổi đọc nối tiếp, đọc theo hiệu lệnh tay cô.`
            : `- Cho trẻ kể lại truyện / đóng kịch phân vai:`,
          `  + Mời trẻ 5 tuổi đóng vai nhân vật chính (dẫn chuyện, thể hiện lời thoại phức tạp).`,
          `  + Trẻ 4 tuổi và 3 tuổi đóng vai các nhân vật phụ hoặc thể hiện hành động minh họa.`,
          `- Cô là người dẫn chuyện, hỗ trợ và động viên trẻ tự tin thể hiện cảm xúc nhân vật.`
        ],
        childrenActivity: [
          `- Trẻ đội mũ nhân vật, tự tin bước lên sân khấu biểu diễn.`,
          `- Trẻ nhớ lời thoại, kết hợp điệu bộ và cử chỉ ngộ nghĩnh, đáng yêu.`,
          `- Các bạn ngồi dưới vỗ tay cổ vũ nồng nhiệt cho các bạn trên sân khấu.`
        ]
      },
      {
        stepNumber: 5,
        stepTitle: '5. Bước 5: Đánh giá – Điều chỉnh',
        teacherActivity: [
          `- Cô nhận xét tiết học, khen ngợi tinh thần chăm chú lắng nghe và khả năng thể hiện tác phẩm của trẻ các độ tuổi.`,
          `- Nhắc nhở trẻ vận dụng bài học đạo đức trong cuộc sống hàng ngày.`,
          `- Cho trẻ làm động tác mô phỏng nhân vật nhẹ nhàng ra sân chơi.`
        ],
        childrenActivity: [
          `- Trẻ vui vẻ vỗ tay tuyên dương cả lớp.`,
          `- Trẻ vừa mô phỏng động tác nhân vật vừa nhẹ nhàng chuyển sang hoạt động tiếp theo.`
        ]
      }
    ];
  } else if (domain === 'physical-edu' || data.activityType === 'pt-the-chat' || data.activityType === 'the-chat') {
    // 6. THỂ CHẤT
    knowledgeByAge = [
      `- 2 tuổi: Trẻ thích thú vận động cơ thể theo cô, biết đi theo hướng thẳng và chạy lại gần cô khi có hiệu lệnh.`,
      `- 3 tuổi: Trẻ biết đi, chạy, thực hiện bài tập vận động ở mức độ gần/thấp hơn dưới sự hỗ trợ và cổ vũ của cô và anh chị lớn.`,
      `- 4 tuổi: Trẻ thực hiện được vận động cơ bản theo sự hướng dẫn của cô, giữ được thăng bằng cơ thể và hứng thú tham gia trò chơi vận động cùng bạn.`,
      `- 5 tuổi: Trẻ biết tên bài tập vận động cơ bản (${lessonName}), biết cách phối hợp nhịp nhàng các bộ phận cơ thể để thực hiện đúng kỹ thuật động tác; biết chơi trò chơi đúng luật, nhanh nhẹn, khéo léo và biết giữ trật tự an toàn.`
    ];

    teacherPrep = [
      `- Sân tập sạch sẽ, bằng phẳng, đảm bảo an toàn tuyệt đối cho trẻ.`,
      `- Dụng cụ tập luyện: Vạch chuẩn, đích ném (hoặc cổng chui, ghế thể dục, bao cát, bóng...) phù hợp cự ly từng nhóm tuổi.`,
      `- Nhạc khởi động, bài tập phát triển chung và hồi tĩnh sôi nổi.`
    ];

    childrenPrep = [
      `- Trang phục thể thao gọn gàng, dép quai hậu hoặc đi chân trần an toàn.`,
      `- Mỗi trẻ túi cát / bóng / dụng cụ thực hành theo bài.`
    ];

    steps = [
      {
        stepNumber: 1,
        stepTitle: 'Bước 1. Khởi động – Tạo tình huống học tập',
        teacherActivity: [
          `- Cô cho trẻ chơi trò chơi / hát vận động tạo không khí sôi nổi: Khởi động đi vòng tròn các kiểu chân (đi thường, đi bằng mũi bàn chân, gót chân, chạy chậm, chạy nhanh) trên nền nhạc thể dục sôi động.`,
          `- Dẫn dắt khéo léo vào bài học: Cô cùng trẻ về đội hình hàng ngang, trò chuyện dẫn dắt vào bài học rèn luyện sức khỏe: "${lessonName}".`
        ],
        childrenActivity: [
          `- Trẻ hào hứng khởi động các kiểu đi, chạy theo hiệu lệnh của cô.`,
          `- Trẻ chuyển về đội hình hàng ngang dãn cách đều nhau sẵn sàng tập luyện.`
        ]
      },
      {
        stepNumber: 2,
        stepTitle: 'Bước 2. Khám phá – Trải nghiệm nhiệm vụ vận động',
        teacherActivity: [
          `* BÀI TẬP PHÁT TRIỂN CHUNG: Tập các động tác phát triển nhóm cơ (Tay, Bụng, Chân, Bật) trên nền nhạc sôi nổi.`,
          `* TRẢI NGHIỆM VẬN ĐỘNG CƠ BẢN:`,
          `- Vận động cơ bản: "${lessonName}".`,
          `- Cô mời 1 - 2 trẻ 5 tuổi lên làm thử theo trải nghiệm của trẻ để cả lớp cùng quan sát.`,
          `- Cô hỏi trẻ nhận xét về cách bạn vừa thực hiện.`
        ],
        childrenActivity: [
          `- Cả lớp tập các động tác dứt khoát, khỏe khoắn theo nhịp đếm của cô.`,
          `- Trẻ 5 tuổi tự tin lên thực hiện vận động thử nghiệm.`,
          `- Trẻ chăm chú quan sát bạn và lắng nghe nhận xét.`
        ]
      },
      {
        stepNumber: 3,
        stepTitle: 'Bước 3. Chia sẻ – hình thành cách thực hiện',
        teacherActivity: [
          `- Cô tiến hành làm mẫu chuẩn xác kỹ thuật vận động:`,
          `  + Làm mẫu lần 1: Hoàn chỉnh, không phân tích, động tác chuẩn đẹp, dứt khoát.`,
          `  + Làm mẫu lần 2: Kết hợp phân tích kỹ thuật chi tiết từng thao tác (Tư thế chuẩn bị, hiệu lệnh xuất phát, cách dùng sức, hướng mắt nhìn thẳng về đích, điểm tiếp đất an toàn).`,
          `- Nhấn mạnh điểm cần lưu ý và phân hóa mức độ yêu cầu cho từng độ tuổi:`,
          `  + Trẻ 5 tuổi: Đứng đúng vạch quy định chuẩn, thực hiện dứt khoát, kỹ thuật chuẩn xác.`,
          `  + Trẻ 4 tuổi: Thực hiện đúng hướng, phối hợp tay - chân nhịp nhàng.`,
          `  + Trẻ 3 tuổi và 2 tuổi: Cô đứng gần hướng dẫn, dìu tay hoặc rút ngắn cự ly để trẻ dễ dàng thành công.`
        ],
        childrenActivity: [
          `- Trẻ chăm chú theo dõi cô làm mẫu và phân tích kỹ thuật.`,
          `- Trẻ ghi nhớ các điểm mấu chốt của động tác.`
        ]
      },
      {
        stepNumber: 4,
        stepTitle: 'Bước 4. Luyện tập – Vận dụng',
        teacherActivity: [
          `* TRẺ THỰC HÀNH VẬN ĐỘNG CƠ BẢN:`,
          `- Lần 1: Cho lần lượt từng cặp trẻ lên thực hiện (cô quan sát, sửa sai kịp thời).`,
          `- Lần 2: Cho các nhóm thi đua thực hiện theo lứa tuổi (phân hóa cự ly vạch xuất phát phù hợp từng nhóm tuổi: 2-3T gần hơn, 5T xa hơn).`,
          `- Lần 3: Mời các bạn thực hiện tốt nhất lên biểu diễn cho cả lớp cổ vũ.`,
          `* TRÒ CHƠI VẬN ĐỘNG ("Tiếp sức cho bạn" / "Cáo và thỏ"):`,
          `- Cô nêu tên trò chơi, hướng dẫn luật chơi và cách chơi.`,
          `- Tổ chức cho trẻ chơi 2 - 3 lần hào hứng, đoàn kết.`
        ],
        childrenActivity: [
          `- Từng cặp trẻ tự tin bước vào vạch xuất phát thực hiện động tác.`,
          `- Trẻ tích cực sửa sai theo nhắc nhở của cô.`,
          `- Trẻ hò reo cổ vũ nhiệt tình cho các đội trong trò chơi vận động sôi nổi.`
        ]
      },
      {
        stepNumber: 5,
        stepTitle: 'Bước 5. Hồi tĩnh – Đánh giá',
        teacherActivity: [
          `* HỒI TĨNH: Cho trẻ đi lại nhẹ nhàng hít thở sâu quanh sân tập 1 - 2 vòng để điều hòa nhịp thở.`,
          `- Cô nhận xét, tuyên dương tinh thần cố gắng, bền bỉ và sự dũng cảm của các bé.`,
          `- Nhắc nhở trẻ thường xuyên tập thể dục để cơ thể luôn khỏe mạnh, cao lớn.`
        ],
        childrenActivity: [
          `- Trẻ thả lỏng cơ thể, vung nhẹ hai tay, hít thở sâu theo cô.`,
          `- Trẻ vui vẻ vỗ tay và cùng cô thu dọn dụng cụ thể dục.`
        ]
      }
    ];
  } else if (domain === 'letters' || data.activityType === 'lq-chu-cai') {
    // 7. LÀM QUEN CHỮ CÁI
    knowledgeByAge = [
      `- 2 tuổi: Trẻ làm quen với âm thanh ngôn ngữ, tập phát âm từ đơn có chứa âm của chữ cái và thích thú chỉ vào tranh chữ cùng cô.`,
      `- 3 tuổi: Trẻ làm quen với biểu tượng chữ cái qua hình ảnh sinh động, tập phát âm âm thanh của chữ cái theo cô, nhận biết chữ cái in to nhiều màu sắc.`,
      `- 4 tuổi: Trẻ nhận ra mặt chữ cái quen thuộc, phát âm đúng theo cô, tìm được chữ cái trong từ đơn giản và ghép nét chữ dưới sự hỗ trợ.`,
      `- 5 tuổi: Trẻ nhận biết chính xác chữ cái riêng lẻ và chữ cái trong từ (${lessonName}); phát âm chuẩn xác, rõ ràng; nhận biết các kiểu chữ (in hoa, in thường, viết thường) và phân tích đúng cấu tạo các nét chữ.`
    ];

    teacherPrep = [
      `- Thẻ chữ cái to cho cô gắn bảng, các thẻ từ chứa chữ cái học kèm tranh minh họa: "${lessonName}".`,
      `- Bộ nét chữ cái rời (nét cong hở, nét thẳng, nét móc, dấu mũ...).`,
      `- Nhạc bài hát chữ cái vui nhộn, các trò chơi tương tác chữ cái trên máy tính/bảng tương tác.`
    ];

    childrenPrep = [
      `- Mỗi trẻ 1 rổ thẻ chữ cái học bài và bộ nét rời ghép chữ.`,
      `- Bảng gài thẻ chữ cho từng trẻ.`
    ];

    steps = [
      {
        stepNumber: 1,
        stepTitle: '1. Bước 1: Gây hứng thú',
        teacherActivity: [
          `- Cô cho trẻ chơi trò chơi / hát vận động tạo không khí sôi nổi: Tổ chức cho trẻ hát bài hát vui nhộn hoặc giải câu đố tìm từ khóa.`,
          `- Dẫn dắt khéo léo vào bài học: Cô rút ra thẻ từ có chứa chữ cái bài học "${lessonName}", đọc to từ khóa cho cả lớp cùng phát âm và đặt vấn đề tìm chữ cái mới.`
        ],
        childrenActivity: [
          `- Trẻ hào hứng hưởng ứng bài hát và câu đố của cô.`,
          `- Cả lớp cùng phát âm từ khóa theo cô và chú ý lên bảng.`
        ]
      },
      {
        stepNumber: 2,
        stepTitle: '2. Bước 2: Khám phá – Trải nghiệm',
        teacherActivity: [
          `* PHÁT ÂM CHỮ CÁI:`,
          `- Cô phát âm mẫu to, rõ ràng, dứt khoát 3 lần: mở khẩu hình miệng chuẩn.`,
          `- Hướng dẫn cả lớp, từng tổ, nhóm tuổi và cá nhân phát âm:`,
          `  + Trẻ 2 - 3 tuổi: Cô đến gần uốn nắn khẩu hình, nhắc lại âm thanh ngắn.`,
          `  + Trẻ 3 - 4 tuổi và 4 - 5 tuổi: Phát âm to, rõ, dứt khoát.`,
          `  + Trẻ 5 - 6 tuổi: Phát âm chuẩn xác, rèn phát âm trong từ tiếng Việt.`,
          `- Cho trẻ sờ đường viền chữ cái rỗng bằng ngón tay trỏ phải để cảm nhận cấu tạo.`
        ],
        childrenActivity: [
          `- Trẻ chăm chú quan sát khẩu hình miệng của cô và lắng nghe âm thanh.`,
          `- Trẻ hào hứng đứng dậy phát âm to, rõ ràng theo hiệu lệnh của cô.`,
          `- Trẻ dùng ngón tay trỏ sờ đường viền chữ cái để cảm nhận nét chữ.`
        ]
      },
      {
        stepNumber: 3,
        stepTitle: '3. Bước 3: Chia sẻ – Thảo luận',
        teacherActivity: [
          `- Cô gợi ý trẻ mô tả hình dáng / cấu tạo của chữ: "Chữ cái này gồm những nét gì ghép lại?"`,
          `- Trẻ 5 tuổi phân tích cấu tạo nét, cô khẳng định lại trên bảng và giới thiệu các nét chữ rời.`,
          `- Giới thiệu các kiểu chữ cái: in hoa, in thường, viết thường (tuy cách viết khác nhau nhưng đều phát âm giống nhau).`,
          `- Cho trẻ thực hành ghép nét rời tạo thành chữ cái trong rổ của mình.`
        ],
        childrenActivity: [
          `- Trẻ 5 tuổi xung phong phát biểu cấu tạo nét của chữ cái.`,
          `- Trẻ nhanh tay tìm và ghép các nét rời thành chữ cái hoàn chỉnh trong rổ.`
        ]
      },
      {
        stepNumber: 4,
        stepTitle: '4. Bước 4: Vận dụng – Mở rộng',
        teacherActivity: [
          `- Cô tổ chức học chữ cái thông qua các trò chơi đa giác quan sôi nổi:`,
          `  + Trò chơi 1 (Cá nhân - Phản xạ nhanh): "Tìm nhanh chữ cái theo hiệu lệnh" (Cô phát âm hoặc nêu cấu tạo nét, trẻ nhanh mắt tìm đúng thẻ chữ trong rổ giơ lên và đọc to).`,
          `  + Trò chơi 2 (Phối hợp nhóm lớp ghép): "Thi xem đội nào nhanh" - Chia 2 - 3 đội:`,
          `    * Trẻ 5 tuổi: Tìm và gạch chân chữ cái vừa học trong bài thơ/đoạn văn.`,
          `    * Trẻ 3 - 4 tuổi: Nhảy qua các ô chữ cái và nhặt đúng thẻ chữ mang về đội.`,
          `    * Trẻ 2 tuổi: Nhặt quả bóng có dán chữ cái thả vào rổ của đội mình dưới sự dắt tay của anh chị 5 tuổi.`,
          `- Cô bao quát, cổ vũ nhiệt tình, nhận xét kết quả sau mỗi lượt chơi.`
        ],
        childrenActivity: [
          `- Trẻ nhanh tay bới tìm đúng thẻ chữ trong rổ, giơ lên cao và đồng thanh đọc to.`,
          `- Các đội hăng hái phối hợp tiếp sức nhặt chữ cái về rổ của đội mình.`,
          `- Tiếng cười nói, vỗ tay rộn rã khắp phòng học.`
        ]
      },
      {
        stepNumber: 5,
        stepTitle: '5. Bước 5: Đánh giá – Điều chỉnh',
        teacherActivity: [
          `- Cô nhận xét, tuyên dương tinh thần học tập, khả năng nhận biết và phát âm chữ cái của các bạn.`,
          `- Nhắc nhở trẻ về nhà tìm chữ cái vừa học trên sách báo, lịch treo tường để chỉ cho ông bà bố mẹ.`,
          `- Cho trẻ cất thẻ chữ vào rổ gọn gàng và nhẹ nhàng chuyển hoạt động.`
        ],
        childrenActivity: [
          `- Trẻ vui vẻ vỗ tay tuyên dương cả lớp.`,
          `- Trẻ xếp gọn thẻ chữ vào rổ và cất đúng nơi quy định.`
        ]
      }
    ];
  } else {
    // 8. KHÁM PHÁ (KHOA HỌC / XÃ HỘI)
    knowledgeByAge = [
      `- 2 tuổi: Trẻ chú ý quan sát vật thật/tranh ảnh, thích sờ ngắm, tập gọi tên đồ vật/con vật/hoa quả quen thuộc theo sự hướng dẫn của cô.`,
      `- 3 tuổi: Trẻ nhận biết, gọi tên chính xác đối tượng, chỉ đúng các bộ phận cơ bản khi cô hỏi và tập nói các câu đơn đầy đủ.`,
      `- 4 tuổi: Trẻ nhận biết và gọi đúng tên, mô tả được 2 - 3 đặc điểm nổi bật qua các giác quan (màu sắc, hình dạng, công dụng); trả lời rõ ràng các câu hỏi đàm thoại của cô.`,
      `- 5 tuổi: Trẻ nhận biết sâu sắc tên gọi, các đặc điểm nổi bật, cấu tạo, công dụng, môi trường sống hoặc ý nghĩa thực tiễn của ${lessonName}; biết so sánh, phân loại, giải thích các mối liên hệ đơn giản và biết cách bảo vệ/chăm sóc hoặc ứng xử văn minh.`
    ];

    teacherPrep = [
      `- Vật thật hoặc mô hình, tranh ảnh sắc nét, video sống động về đề tài: "${lessonName}".`,
      `- Các đồ dùng, học liệu mở để trẻ thao tác, khám phá đa giác quan (sờ, ngửi, nếm, nhìn, lắng nghe).`,
      `- Bảng nhóm, hình ảnh phục vụ trò chơi củng cố.`
    ];

    childrenPrep = [
      `- Mỗi nhóm một khay đồ vật/học liệu để cùng nhau khám phá.`,
      `- Tâm thế hào hứng, sạch sẽ, trang phục gọn gàng.`
    ];

    steps = [
      {
        stepNumber: 1,
        stepTitle: '1. Bước 1: Gây hứng thú',
        teacherActivity: [
          `- Cô cho trẻ chơi trò chơi / hát vận động tạo không khí sôi nổi: Tập trung trẻ bằng một bài hát vui nhộn hoặc mang ra một "Hộp quà bí mật" liên quan đến đề tài: "${lessonName}".`,
          `- Dẫn dắt khéo léo vào bài học: Cô tạo bất ngờ mở hộp quà, đố trẻ đoán vật phẩm và dẫn dắt giới thiệu đề tài khám phá hôm nay: "${lessonName}".`
        ],
        childrenActivity: [
          `- Cả lớp xúm xít quanh cô, tò mò phỏng đoán món quà trong chiếc hộp bí mật.`,
          `- Trẻ òa lên thích thú khi cô hé lộ món quà và chăm chú lắng nghe cô chia sẻ bài học.`
        ]
      },
      {
        stepNumber: 2,
        stepTitle: '2. Bước 2: Khám phá – Trải nghiệm',
        teacherActivity: [
          `- Cô phát khay vật thật/mô hình về từng bàn cho các nhóm trẻ cùng khám phá đa giác quan:`,
          `  + Cho trẻ nhìn, sờ bề mặt, ngửi mùi hương, lắng nghe âm thanh và cùng nhau trao đổi.`,
          `- Cô đặt hệ thống câu hỏi khám phá phân hóa theo từng độ tuổi:`,
          `  + Đối với trẻ 2 - 3 tuổi: "Con sờ xem thấy thế nào? Đây là cái gì? Màu gì đây nào?"`,
          `  + Đối với trẻ 3 - 4 tuổi: "Nó có những bộ phận nào? Được dùng để làm gì?"`,
          `  + Đối với trẻ 4 - 5 tuổi: "Con thấy đặc điểm này có tác dụng gì? Chúng ta có thể so sánh nó với cái gì?"`,
          `  + Đối với trẻ 5 - 6 tuổi: "Vì sao nó lại có đặc điểm như vậy? Nếu không có nó thì cuộc sống của chúng ta sẽ ra sao?"`,
          `- Khuyến khích các anh chị 5 tuổi chia sẻ phát hiện của mình và chỉ dẫn cho các em nhỏ cùng bàn.`
        ],
        childrenActivity: [
          `- Trẻ hào hứng dùng các giác quan để sờ, ngắm nhìn và trao đổi sôi nổi cùng bạn.`,
          `- Trẻ các độ tuổi tự tin giơ tay trả lời câu hỏi:`,
          `  + Trẻ 2 - 3 tuổi chỉ tay và gọi tên: + "Quả cam màu vàng ạ!"`,
          `  + Trẻ 3 - 4 tuổi: + "Thưa cô, vỏ quả sần sùi và có mùi thơm ạ!"`,
          `  + Trẻ 4 - 5 tuổi: + "Bên trong có nhiều múi và hạt, ăn có vị chua ngọt ạ!"`,
          `  + Trẻ 5 - 6 tuổi giải thích rành mạch: + "Cung cấp nhiều vitamin C giúp cơ thể khỏe mạnh, chống ốm đau ạ!"`
        ]
      },
      {
        stepNumber: 3,
        stepTitle: '3. Bước 3: Chia sẻ – Thảo luận',
        teacherActivity: [
          `- Cô mời đại diện từng nhóm lên chia sẻ cảm nhận và phát hiện của nhóm mình trước lớp.`,
          `- Cô chuẩn hóa kiến thức khoa học/xã hội chính xác:`,
          `  + Khẳng định lại tên gọi, đặc điểm cấu tạo, công dụng và ý nghĩa của ${lessonName}.`,
          `  + Mở rộng thêm kiến thức thực tế liên hệ gần gũi với đời sống của trẻ.`,
          `- Giáo dục trẻ biết yêu quý, bảo vệ, giữ gìn và ứng xử đúng đắn.`
        ],
        childrenActivity: [
          `- Đại diện trẻ 5 tuổi và 4 tuổi tự tin cầm vật mẫu lên chỉ và thuyết trình trước cả lớp.`,
          `- Trẻ chăm chú lắng nghe cô chốt lại kiến thức và khắc sâu bài học.`
        ]
      },
      {
        stepNumber: 4,
        stepTitle: '4. Bước 4: Vận dụng – Mở rộng',
        teacherActivity: [
          `- Tổ chức trò chơi củng cố phân hóa: "Đội nào nhanh nhất":`,
          `  + Nhóm 1 (Trẻ nhỏ 2 - 3T, 3 - 4T): Chọn nhanh tranh ảnh đối tượng theo hiệu lệnh giơ lên.`,
          `  + Nhóm 2 (Trẻ 4 - 5T): Phân loại đối tượng theo nhóm đặc điểm (theo màu, theo môi trường sống, theo công dụng).`,
          `  + Nhóm 3 (Trẻ 5 - 6T): Gắn quy trình phát triển / chuỗi liên hệ hoặc vẽ sơ đồ tư duy đơn giản.`,
          `- Cô bật nhạc nền rộn rã, bao quát và động viên các đội thi đua.`
        ],
        childrenActivity: [
          `- Các nhóm nhanh chóng hội ý và bắt tay vào hoàn thành bài tập của đội mình.`,
          `- Các anh chị lớn nhiệt tình hướng dẫn và cùng em nhỏ dán hình ảnh đúng vị trí.`,
          `- Cả lớp reo hò vui mừng khi hoàn thành nhiệm vụ.`
        ]
      },
      {
        stepNumber: 5,
        stepTitle: '5. Bước 5: Đánh giá – Điều chỉnh',
        teacherActivity: [
          `- Cô trò chuyện cùng trẻ: "Hôm nay con thích điều gì nhất trong giờ học? Chiều nay về nhà con sẽ kể cho bố mẹ nghe điều gì?"`,
          `- Tuyên dương tinh thần tích cực khám phá và tinh thần đoàn kết của cả lớp ghép.`,
          `- Hướng dẫn trẻ thu dọn học liệu cất vào góc khám phá.`
        ],
        childrenActivity: [
          `- Trẻ hăng hái trả lời cô và vỗ tay khen ngợi cả lớp.`,
          `- Trẻ cùng cô cất dọn đồ dùng học tập ngăn nắp, sạch sẽ.`
        ]
      }
    ];
  }

  // Tăng cường tiếng Việt trích từ đề tài
  const vietnameseEnhancementList = [
    `- Tăng cường tiếng Việt: Rèn phát âm chuẩn các từ khóa chính liên quan đến bài học: "${lessonName}", các từ chỉ đặc điểm, số lượng, hành động của đối tượng.`,
    `- Hướng dẫn trẻ nói câu trọn vẹn: "Thưa cô...", tăng cường vốn từ và khả năng diễn đạt lưu loát cho trẻ đồng bào/trẻ nhỏ trong giao tiếp hàng ngày.`
  ];

  const educationList = [
    `- Trẻ có ý thức giữ gìn đồ dùng học tập, đồ chơi và đoàn kết với các bạn trong lớp.`,
    `- Bám sát vào phẩm chất, năng lực theo Chương trình GDMN để xác định yêu cầu cần đạt: Bồi dưỡng tình yêu thương bạn bè, sự tự tin trong giao tiếp, tinh thần trách nhiệm với công việc được giao và thái độ trung thực trong mọi hoạt động.`
  ];

  const skillsList = [
    `- Trẻ chủ động hợp tác nhóm, biết chia sẻ đồ dùng học tập và hỗ trợ nhau trong các hoạt động chung.`,
    `- Rèn kỹ năng quan sát có chủ định, kỹ năng thao tác đồ dùng chuẩn xác và kỹ năng giải quyết tình huống vừa sức.`,
    `- Phát triển ngôn ngữ mạch lạc, rèn kỹ năng lắng nghe và tự tin trả lời các câu hỏi đàm thoại của cô giáo.`
  ];

  const qualities = buildLopGhepQualities(lessonName);
  const competencies = buildLopGhepCompetencies(lessonName);

  const plan: LessonPlan = {
    id: data.id || `plan-ghep-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    schoolName: data.schoolName || 'Trường Mầm non',
    locationName: data.locationName || 'Lớp ghép đa độ tuổi',
    ageGroup: 'lop-ghep',
    ageGroupLabel: 'Lớp ghép',
    ghepType: data.ghepType || 'Lớp ghép đa độ tuổi',
    activityType: data.activityType || 'nhan-thuc',
    activityTypeLabel: domainTitle,
    planFormat: data.planFormat || 'khong-du-an',
    mainTheme: data.mainTheme || 'Bé và các sự vật hiện tượng xung quanh',
    subTheme: data.subTheme || 'Khám phá trải nghiệm',
    lessonName,
    duration: data.duration || '25 - 35 phút',
    teacherName: data.teacherName || 'Giáo viên mầm non',
    teachingDate: data.teachingDate || 'Năm học 2026 - 2027',
    integration: `Ngôn ngữ (Tăng cường tiếng Việt, đàm thoại lưu loát); Âm nhạc (Vận động theo bài hát); Kỹ năng sống (Đoàn kết, chia sẻ, giúp đỡ bạn nhỏ)`,
    integratedFields: ['Ngôn ngữ', 'Nhận thức', 'Nghệ thuật', 'Tình cảm - Xã hội'],
    objectives: {
      title: 'I. MỤC TIÊU',
      knowledge: filterKnowledgeByGhepType(knowledgeByAge, data.ghepType),
      skills: skillsList,
      education: educationList,
      vietnameseEnhancement: vietnameseEnhancementList,
      qualities,
      competencies,
      yccdCodes: ['TC1.1', 'TX2.1', 'NN1.2', 'NT2.1', 'NgT1.1']
    },
    preparation: {
      teacherItems: teacherPrep,
      childrenItems: childrenPrep,
      parentCoordination: [
        `- Chuẩn bị của phụ huynh: Phối hợp cùng cô giáo chuẩn bị các học liệu mở, đồ dùng trực quan, tranh ảnh hoặc vật thật an toàn liên quan đến bài học "${lessonName}".`,
        `- Trao đổi cùng giáo viên về đặc điểm của trẻ tại nhà, cùng trò chuyện và khuyến khích trẻ ôn tập, vận dụng kiến thức bài học trong sinh hoạt gia đình.`
      ]
    },
    procedure: {
      title: 'III. TIẾN HÀNH',
      steps
    },
    evaluationNotes: [
      `- Trẻ 5 tuổi: Đa số trẻ nắm vững kiến thức trọng tâm, biết hỗ trợ các em nhỏ trong lớp và tự tin trả lời câu hỏi.`,
      `- Trẻ 3 - 4 tuổi: Tham gia tích cực, nhận biết được đối tượng và thao tác đồ dùng vừa sức.`,
      `- Trẻ 2 tuổi: Được cô và anh chị giúp đỡ, thích thú tham gia cùng cô.`,
      `- Điều chỉnh: Tiếp tục tăng cường tiếng Việt và tạo cơ hội cho trẻ nhỏ được thao tác trực quan nhiều hơn.`
    ]
  };

  return filterLopGhepPlanByAges(plan, data.ghepType);
}
