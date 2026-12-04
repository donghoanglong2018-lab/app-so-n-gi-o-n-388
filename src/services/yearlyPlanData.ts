import { AgeGroup } from '../types';
import { YEARLY_PLAN_3_4YO } from './yearlyPlan3_4yo';
import { YEARLY_PLAN_4_5YO } from './yearlyPlan4_5yo';
import { YEARLY_PLAN_5_6YO } from './yearlyPlan5_6yo';

export interface YearlyPlanGoalItem {
  code: string;
  domain: 'the-chat' | 'tinh-cam-xa-hoi' | 'ngon-ngu' | 'nhan-thuc' | 'nghe-thuat';
  domainLabel: string;
  competencyGroup: string;
  statement: string; // Nội dung mục tiêu đúng độ tuổi
}

export interface YearlyPlanTableTopic {
  tt: number;
  topicName: string; // e.g. "Chủ đề Trường Mầm non / Dự án..."
  duration: string; // e.g. "02 tuần (Từ 05/09/2026 đến 18/09/2026)"
  coreGoals: string[]; // e.g. ["[TC 1.1]", "[TX 1.1]", "[NN 1.1]", "[NT 3.1]", "[NgT 2.1]"]
  content: {
    domain: string;
    items: string[];
  }[];
  method: string;
  form: string;
  environment: string;
  adjustments?: string;
}

export interface OfficialYearlyPlanData {
  ageGroup: AgeGroup;
  ageGroupLabel: string;
  className: string;
  classSize: string;
  legalBases: string[];
  situation: {
    className: string;
    ageGroup: string;
    classSize: string;
    teachers: string;
    facilities: string;
    childCharacteristics: string;
    advantages: string;
    difficulties: string;
  };
  goalsByDomain: {
    domain: 'the-chat' | 'tinh-cam-xa-hoi' | 'ngon-ngu' | 'nhan-thuc' | 'nghe-thuat';
    domainLabel: string;
    goals: {
      code: string;
      statement: string;
    }[];
  }[];
  yearlyTopics: YearlyPlanTableTopic[];
  implementation: {
    principal: string[];
    vicePrincipal: string[];
    subjectGroup: string[];
    teacher: string[];
    parentsAndCommunity: string[];
  };
  evaluation: string[];
}

// 1. DATA CHO ĐỘ TUỔI 24 - 36 THÁNG
export const YEARLY_PLAN_24_36M: OfficialYearlyPlanData = {
  ageGroup: '24-36-thang',
  ageGroupLabel: '24 – 36 tháng',
  className: 'Nhóm trẻ 24 – 36 tháng',
  classSize: '15 – 20 trẻ',
  legalBases: [
    'Căn cứ Quyết định số 388/QĐ-BGDĐT ngày 12/02/2026 của Bộ Giáo dục và Đào tạo ban hành Chương trình Giáo dục mầm non thí điểm.',
    'Căn cứ Hướng dẫn thực hiện nhiệm vụ giáo dục mầm non năm học của Sở GD&ĐT và Phòng GD&ĐT.',
    'Căn cứ Kế hoạch phát triển chương trình giáo dục nhà trường năm học của Trường Mầm non.',
    'Căn cứ Bộ YCCĐ chuẩn cuối độ tuổi nhà trẻ và mục tiêu đã phân giải cho độ tuổi 24–36 tháng.',
    'Căn cứ đặc điểm tâm sinh lý, khả năng vận động, nhận biết tập nói và nhu cầu thích ứng của trẻ 24–36 tháng tại địa phương.'
  ],
  situation: {
    className: 'Nhóm trẻ 24 – 36 tháng',
    ageGroup: '24 – 36 tháng',
    classSize: '18 trẻ (Nam: 10, Nữ: 8)',
    teachers: '02 giáo viên đạt chuẩn đào tạo cao đẳng/đại học sư phạm mầm non, giàu lòng yêu thương, kiên nhẫn chăm sóc trẻ nhỏ.',
    facilities: 'Phòng nhóm sạch sẽ, thoáng mát, lát sàn gỗ ấm, đồ chơi góc mở an toàn, góc chơi với đồ vật phong phú, thiết bị vệ sinh phù hợp trẻ nhà trẻ.',
    childCharacteristics: 'Trẻ đang trong giai đoạn phát triển mạnh về vận động thô và ngôn ngữ (nhận biết tập nói), thích thao tác trực tiếp với đồ vật, bước đầu làm quen nền nếp ăn ngủ và tự phục vụ đơn giản.',
    advantages: 'Được Ban giám hiệu quan tâm đầu tư đồ dùng học liệu; phụ huynh đồng thuận phối hợp chăm sóc; sĩ số trẻ vừa phải thuận lợi cho giáo dục cá thể hóa.',
    difficulties: 'Một số trẻ mới ra lớp còn quấy khóc, chưa quen xa bố mẹ; kỹ năng tự phục vụ chưa đồng đều; vốn từ tiếng Việt của một số cháu cần được tăng cường thêm qua giao tiếp.'
  },
  goalsByDomain: [
    {
      domain: 'the-chat',
      domainLabel: '1. Lĩnh vực phát triển Thể chất',
      goals: [
        { code: 'TC 1.1', statement: 'Trẻ vui vẻ, hào hứng tham gia vào các hoạt động thể chất.' },
        { code: 'TC 1.2', statement: 'Trẻ biết cố gắng hoàn thành nhiệm vụ cụ thể thể chất được giao.' },
        { code: 'TC 2.1', statement: 'Trẻ duy trì và thích ứng được với chế độ sinh hoạt và môi trường ăn, ngủ, vệ sinh khi có sự thay đổi môi trường.' },
        { code: 'TC 2.2', statement: 'Trẻ sẵn sàng tham gia hoạt động thể chất khi có sự thay đổi về địa điểm, yêu cầu hoạt động, bạn cùng chơi.' },
        { code: 'TC 3.1', statement: 'Trẻ thực hiện được các vận động di chuyển (đi, chạy thay đổi hướng, tốc độ, địa hình; bò, đi lên, xuống cầu thang có bám vịn, bật tiến về phía trước bằng cả 2 chân).' },
        { code: 'TC 3.2', statement: 'Trẻ thực hiện được vận động với dụng cụ, thiết bị, vận động với giáo viên (di chuyển có mang theo vật; ném xa bằng 1 tay, ném trúng đích ngang tối thiểu 1,2m; tung, bắt bóng với giáo viên khoảng cách tối thiểu 1,2m; đá trúng quả bóng đứng yên; thực hiện mô hình vận động có người lớn hỗ trợ; bò qua các chướng ngại vật).' },
        { code: 'TC 3.3', statement: 'Trẻ thực hiện được vận động tại chỗ, bước đầu thể hiện khả năng giữ thăng bằng tĩnh (ngồi xổm thoải mái và đứng lên không cần hỗ trợ; giữ thăng bằng trên 1 chân; bật nhảy tại chỗ).' },
        { code: 'TC 3.4', statement: 'Trẻ thực hiện được các vận động thô phù hợp trong một số hoạt động sinh hoạt hàng ngày.' },
        { code: 'TC 4.1', statement: 'Trẻ thao tác với đồ vật, vật liệu bước đầu thể hiện được khả năng kiểm soát, điều chỉnh vận động cơ nhỏ của bàn tay, ngón tay và phối hợp tay – mắt; sử dụng được một số dụng cụ quen thuộc; vẽ nét xoay tròn, nét xổ thẳng, nét xiên; xếp chồng từ 5 khối; tháo lắp, xếp lồng; nhào nặn; xâu vòng cỡ lớn; lật giở từng trang sách.' },
        { code: 'TC 4.2', statement: 'Trẻ sử dụng được vận động tinh phù hợp trong một số hoạt động sinh hoạt hàng ngày như: Cầm thìa, cốc, mở hộp đơn giản, cài hoặc tháo đồ dùng đơn giản với sự hỗ trợ khi cần.' },
        { code: 'TC 5.1', statement: 'Trẻ thể hiện một số nhận biết về dinh dưỡng: nói được tên một số thực phẩm, món ăn thông thường và nhận biết một số thực phẩm không nên ăn.' },
        { code: 'TC 5.2', statement: 'Trẻ thực hiện hành vi tốt trong ăn uống hàng ngày: ăn được đa dạng các loại thực phẩm, món ăn; tự xúc ăn và ăn hết khẩu phần với khả năng.' },
        { code: 'TC 6.1', statement: 'Trẻ có một số thói quen tốt trong sinh hoạt: ngủ đúng giờ, đi vệ sinh đúng nơi quy định, giữ vệ sinh cơ thể.' },
        { code: 'TC 6.2', statement: 'Trẻ thực hiện được một số hành vi vệ sinh cá nhân: đi vệ sinh đúng cách, che miệng khi ho, hắt hơi; súc miệng; lau mặt, lau mũi, rửa tay với sự giúp đỡ của người lớn.' },
        { code: 'TC 6.3', statement: 'Trẻ sử dụng được một số đồ dùng, dụng cụ vệ sinh phù hợp như khăn mặt, cốc, bàn chải đánh răng, xà phòng với sự hỗ trợ của người lớn.' },
        { code: 'TC 6.4', statement: 'Trẻ nhận biết và nói cho người lớn biết khi bị đau, khó chịu hoặc bị thương; chấp nhận mặc trang phục phù hợp thời tiết.' },
        { code: 'TC 6.5', statement: 'Trẻ thực hiện được một số hành vi vệ sinh môi trường như bỏ rác đúng nơi quy định, giữ gìn lớp học sạch sẽ, không vứt rác bừa bãi.' },
        { code: 'TC 7.1', statement: 'Trẻ nhận biết một số dấu hiệu cảnh báo nguy hiểm.' },
        { code: 'TC 7.2', statement: 'Trẻ biết tránh một số đồ vật, địa điểm nguy hiểm, không thực hiện những hành động gây nguy hiểm khi được nhắc nhở.' }
      ]
    },
    {
      domain: 'tinh-cam-xa-hoi',
      domainLabel: '2. Lĩnh vực phát triển Tình cảm – Xã hội',
      goals: [
        { code: 'TX 1.1', statement: 'Trẻ tự nhận ra và gọi tên bản thân trong gương, trong ảnh khi được hỏi.' },
        { code: 'TX 1.2', statement: 'Trẻ diễn đạt, thể hiện được nhu cầu, sở thích của bản thân bằng cử chỉ, hành động, lời nói.' },
        { code: 'TX 1.3', statement: 'Tự tin thể hiện điều mình thích và không thích qua hành vi và lời nói.' },
        { code: 'TX 2.1', statement: 'Trẻ nhận ra một số cảm xúc cơ bản và biểu hiện bằng cử chỉ, lời nói.' },
        { code: 'TX 2.2', statement: 'Trẻ biết biểu lộ các cảm xúc khác nhau qua nét mặt, cử chỉ, hành động và diễn đạt bằng lời nói.' },
        { code: 'TX 2.3', statement: 'Trẻ biết nhận ra, dừng lại, thay đổi và điều chỉnh hành vi khi được nhắc nhở.' },
        { code: 'TX 3.1', statement: 'Trẻ nhận biết vị trí của bản thân trong gia đình, lớp học và chủ động xưng hô phù hợp.' },
        { code: 'TX 3.2', statement: 'Trẻ nói tên, tuổi, giới tính… của bản thân khi được hỏi.' },
        { code: 'TX 3.3', statement: 'Trẻ chủ động biết gọi đúng tên người thân, thầy/cô, bạn bè.' },
        { code: 'TX 4.1', statement: 'Trẻ biết chào hỏi, làm quen với người khác bằng cử chỉ, hành động, lời nói đơn giản.' },
        { code: 'TX 4.2', statement: 'Trẻ chủ động sử dụng cử chỉ, lời nói đơn giản để thể hiện nhu cầu, mong muốn và cảm xúc với người thân, cô giáo/thầy giáo và bạn bè.' },
        { code: 'TX 4.3', statement: 'Trẻ chủ động thực hiện một số hành động giúp đỡ bạn khi có sự gợi ý hoặc hướng dẫn của người lớn như lấy đồ dùng cho bạn, nhường đồ chơi, giúp bạn cất đồ dùng, an ủi hoặc hỗ trợ bạn trong các hoạt động hằng ngày.' },
        { code: 'TX 5.1', statement: 'Trẻ nhận ra và gọi tên cảm xúc người khác.' },
        { code: 'TX 5.2', statement: 'Trẻ biết thể hiện tình cảm yêu quý, gắn bó với người thân, cô giáo và bạn bè qua hành động, lời nói.' },
        { code: 'TX 5.3', statement: 'Trẻ không làm đau người thân và bạn bè: đánh, cắn, xô đẩy…' },
        { code: 'TX 6.1', statement: 'Trẻ chủ động biết chơi cạnh bạn, biết chia sẻ đồ chơi với bạn, không tranh giành đồ chơi với bạn.' },
        { code: 'TX 6.2', statement: 'Trẻ biết dùng lời nói/cử chỉ/hành động để yêu cầu người khác giúp đỡ.' },
        { code: 'TX 7.1', statement: 'Trẻ biết thể hiện sự lễ phép trong giao tiếp với người thân, cô giáo/thầy giáo.' },
        { code: 'TX 7.2', statement: 'Trẻ biết thực hiện một số quy định đơn giản trong gia đình và lớp học.' },
        { code: 'TX 7.3', statement: 'Trẻ biết cất dọn đồ chơi, đồ dùng cá nhân sau khi chơi với sự hướng dẫn của người lớn.' },
        { code: 'TX 8.1', statement: 'Trẻ biết thực hiện một số cử chỉ, hành động đơn giản để chăm sóc cây, vật nuôi khi được hướng dẫn.' },
        { code: 'TX 8.2', statement: 'Trẻ biết thực hiện một số hành vi quan tâm bảo vệ môi trường (nhặt rác, không hái lá, bẻ cành...).' }
      ]
    },
    {
      domain: 'ngon-ngu',
      domainLabel: '3. Lĩnh vực phát triển Ngôn ngữ',
      goals: [
        { code: 'NN 1.1', statement: 'Trẻ chú ý nghe và thực hiện được các hướng dẫn đơn giản bằng lời nói trong sinh hoạt, vui chơi và học tập hằng ngày.' },
        { code: 'NN 1.2', statement: 'Trẻ hiểu và trả lời được các câu hỏi đơn giản liên quan đến tình huống quen thuộc bằng lời nói.' },
        { code: 'NN 2.1', statement: 'Trẻ phát âm rõ các tiếng quen thuộc trong giao tiếp hằng ngày.' },
        { code: 'NN 2.2', statement: 'Trẻ sử dụng được các câu đơn với các từ ngữ quen thuộc để diễn đạt nhu cầu, ý muốn của bản thân.' },
        { code: 'NN 2.3', statement: 'Trẻ biết đặt được câu hỏi đơn giản về người, đồ vật, sự việc hoặc hiện tượng quen thuộc.' },
        { code: 'NN 2.4', statement: 'Trẻ biết kết hợp lời nói với cử chỉ, điệu bộ, ánh mắt để thể hiện ý kiến hoặc cảm xúc trong các tình huống giao tiếp quen thuộc.' },
        { code: 'NN 2.5', statement: 'Trẻ sử dụng được các từ chỉ sự lễ phép đơn giản như chào, cảm ơn, xin lỗi, tạm biệt phù hợp với tình huống giao tiếp và văn hóa.' },
        { code: 'NN 3.1', statement: 'Trẻ diễn đạt bằng lời nói các hành động của nhân vật trong tranh truyện theo cách của trẻ.' },
        { code: 'NN 3.2', statement: 'Trẻ kể chuyện, đọc thơ, hát... có nhịp điệu, diễn cảm theo cách của trẻ.' },
        { code: 'NN 4.1', statement: 'Trẻ chủ động cầm, mở, lật sách, ấn phẩm trong môi trường chơi – học.' },
        { code: 'NN 4.2', statement: 'Trẻ vui thích khi được nghe đọc sách và cùng người lớn xem sách tranh.' },
        { code: 'NN 5.1', statement: 'Trẻ chỉ được phần hình ảnh và chữ viết trong sách tranh.' },
        { code: 'NN 6.1', statement: 'Trẻ chủ động cầm và sử dụng bút hoặc sáp màu để tạo nét vẽ trên giấy hoặc bảng.' },
        { code: 'NN 7.1', statement: 'Trẻ tạo được các nét vẽ nguệch ngoạc theo ý thích.' }
      ]
    },
    {
      domain: 'nhan-thuc',
      domainLabel: '4. Lĩnh vực phát triển Nhận thức',
      goals: [
        { code: 'NT 1.1', statement: 'Trẻ thích thú với những điều mới: chăm chú nhìn, nghe, hỏi về con người, sự vật, hiện tượng.' },
        { code: 'NT 1.2', statement: 'Trẻ biết sử dụng các giác quan để tìm hiểu, khám phá các đối tượng gần gũi xung quanh; Trẻ mô tả bằng lời hoặc cử chỉ một vài đặc điểm đơn giản của đối tượng sau khi khám phá.' },
        { code: 'NT 2.1', statement: 'Trẻ biết chủ động thực hiện hoặc lặp lại các hành động tìm hiểu, khám phá con người, sự vật, hiện tượng gần gũi theo gợi ý hoặc bắt chước người khác.' },
        { code: 'NT 2.2', statement: 'Trẻ biết cách thử nghiệm, khám phá và sử dụng các đồ vật bằng các cách khác nhau như: Cầm, nắm, bóp, xếp hình hoặc đập...' },
        { code: 'NT 3.1', statement: 'Trẻ biết gọi đúng tên, mô tả được đặc điểm nổi bật của con người, sự vật, hiện tượng gần gũi (màu sắc, hình dáng, kích thước, âm thanh, hoạt động...).' },
        { code: 'NT 3.2', statement: 'Trẻ nhận biết số lượng và kích thước của một số đồ vật.' },
        { code: 'NT 3.3', statement: 'Trẻ nhận biết và gọi tên một số hình phẳng cơ bản.' },
        { code: 'NT 3.4', statement: 'Trẻ nói được công dụng của một số đồ vật quen thuộc.' },
        { code: 'NT 3.5', statement: 'Trẻ nhận biết và nói được một số thay đổi bên ngoài của con người, sự vật, hiện tượng gần gũi.' },
        { code: 'NT 4.1', statement: 'Trẻ phân biệt được hai đối tượng dựa trên đặc điểm nổi bật (màu sắc, kích thước, hình dạng, công dụng...).' },
        { code: 'NT 4.2', statement: 'Trẻ phân loại được các sự vật theo một đặc điểm chung (màu sắc, hình dạng, kích thước, công dụng...).' },
        { code: 'NT 4.3', statement: 'Trẻ nhận biết vị trí (trên - dưới, trước - sau…) của vật so với bản thân.' },
        { code: 'NT 5.1', statement: 'Trẻ tự giác thực hiện các thói quen giao tiếp lễ phép và thực hiện một số hành động đơn giản phù hợp với tình huống trong sinh hoạt hằng ngày.' },
        { code: 'NT 5.2', statement: 'Trẻ biết tự thay đổi hoặc điều chỉnh cách làm cho đến khi tự giải quyết được vấn đề đơn giản trong sinh hoạt hằng ngày.' },
        { code: 'NT 6.1', statement: 'Trẻ thực hiện các hành động đơn giản dựa trên hiểu biết về con người, đồ vật và môi trường xung quanh trong các tình huống quen thuộc.' },
        { code: 'NT 6.2', statement: 'Trẻ biết thực hiện hành động an toàn, bảo vệ bản thân, sự vật và môi trường gần gũi xung quanh…' }
      ]
    },
    {
      domain: 'nghe-thuat',
      domainLabel: '5. Lĩnh vực phát triển Nghệ thuật',
      goals: [
        { code: 'NgT 1.1', statement: 'Trẻ biết thể hiện cảm xúc bằng những cách khác nhau (thích/ không thích, dễ chịu/ khó chịu, tán thưởng, hát theo, vỗ tay, nhún nhảy, đung đưa, lắc lư...) khi tiếp xúc với vẻ đẹp trong thiên nhiên, cuộc sống và nghệ thuật.' },
        { code: 'NgT 2.1', statement: 'Trẻ biết lắng nghe và thể hiện được cảm nhận của bản thân với bài hát, bản nhạc.' },
        { code: 'NgT 2.2', statement: 'Trẻ biết hát theo giai điệu/bài hát ngắn, phù hợp lứa tuổi.' },
        { code: 'NgT 2.3', statement: 'Trẻ biết vận động đơn giản, lặp đi lặp lại theo bài hát, bản nhạc (vỗ tay, giậm chân, vẫy tay, nhún nhảy theo nhịp điệu âm nhạc...).' },
        { code: 'NgT 2.4', statement: 'Trẻ biết tạo ra âm thanh bằng cách chơi với các đồ dùng, dụng cụ âm nhạc.' },
        { code: 'NgT 2.5', statement: 'Trẻ biết thể hiện sự hứng thú khi tham gia biểu diễn âm nhạc với người lớn.' },
        { code: 'NgT 3.1', statement: 'Trẻ làm quen và sử dụng một số phương tiện, nguyên vật liệu tạo hình đơn giản.' },
        { code: 'NgT 3.2', statement: 'Trẻ thực hiện một số thao tác tạo hình cơ bản (di màu, vẽ nguệch ngoạc, vò, nặn, in, xé, dán, lắp ghép) để tạo ra sản phẩm đơn giản và thích thú với quá trình đó.' },
        { code: 'NgT 3.3', statement: 'Trẻ nói được cảm nhận của bản thân về sản phẩm tạo hình do trẻ tạo ra.' },
        { code: 'NgT 4.1', statement: 'Trẻ biết thể hiện hình ảnh của người thân (lời nói, cử chỉ, hành động, trang phục...) trong các hoạt động sinh hoạt hàng ngày.' },
        { code: 'NgT 4.2', statement: 'Trẻ thể hiện lại một vài lời nói, cử chỉ, hành động đơn giản của nhân vật trong câu chuyện, phim hoặc vở kịch mà trẻ yêu thích.' }
      ]
    }
  ],
  yearlyTopics: [
    {
      tt: 1,
      topicName: 'Chủ đề: Bé và các bạn',
      duration: '03 tuần (Từ 07/09/2026 đến 25/09/2026)',
      coreGoals: ['TC 1.1', 'TC 2.1', 'TX 1.1', 'TX 4.1', 'NN 1.1', 'NT 3.1', 'NgT 2.2'],
      content: [
        { domain: 'Thể chất', items: ['Vận động cơ bản: Đi theo cô, đi trong đường hẹp, chạy chậm.', 'Rèn thói quen ngồi bô, rửa tay với sự hỗ trợ của cô.'] },
        { domain: 'Tình cảm - Xã hội', items: ['Nhận biết bản thân, tên bạn gái bạn trai, xưng hô với cô giáo.', 'Tập chào cô khi đến lớp, tạm biệt khi ra về.'] },
        { domain: 'Ngôn ngữ', items: ['Nhận biết tập nói: Tên bé, tên bạn, tên đồ dùng cá nhân (ba lô, ca cốc).', 'Nghe thơ "Bạn mới", hát bài "Lời chào buổi sáng".'] },
        { domain: 'Nhận thức', items: ['Nhận biết màu đỏ, màu vàng của đồ chơi trong lớp.', 'Khám phá các góc chơi của nhóm trẻ.'] },
        { domain: 'Nghệ thuật', items: ['Nghe hát "Cháu đi mẫu giáo", nhún nhảy vỗ tay theo bài hát.', 'Tập di màu tự do trên giấy khổ lớn.'] }
      ],
      method: 'Sử dụng phương pháp trực quan hành động, trò chuyện âu yếm, dỗ dành trẻ mới đến lớp, tạo không khí ấm áp.',
      form: 'Tổ chức đón trẻ ân cần, hoạt động chơi - tập theo nhóm nhỏ 3-5 trẻ, đan xen vận động nhẹ nhàng và nghỉ ngơi.',
      environment: 'Góc chơi với búp bê, góc xếp hình khối gỗ to, thảm mềm an toàn, tranh ảnh các bạn nhỏ nhiều màu sắc.'
    },
    {
      tt: 2,
      topicName: 'Chủ đề: Đồ chơi của bé',
      duration: '04 tuần (Từ 28/09/2026 đến 23/10/2026)',
      coreGoals: ['TC 3.2', 'TC 4.1', 'TX 6.1', 'NN 2.1', 'NT 2.2', 'NT 3.4', 'NgT 3.1'],
      content: [
        { domain: 'Thể chất', items: ['Lăn bóng bằng 2 tay, ném bóng vào rổ to.', 'Tập xâu vòng hạt to, xếp chồng 5 khối gỗ.'] },
        { domain: 'Tình cảm - Xã hội', items: ['Chơi cạnh bạn, không cắn bạn, không tranh giành đồ chơi.', 'Cùng cô cất đồ chơi vào giỏ sau khi chơi xong.'] },
        { domain: 'Ngôn ngữ', items: ['Nhận biết tập nói: Quả bóng tròn, ô tô tải, búp bê bé xíu.', 'Tập trả lời câu hỏi: "Cái gì đây?", "Đồ chơi màu gì?".'] },
        { domain: 'Nhận thức', items: ['Phân biệt đồ chơi to - nhỏ; đồ chơi màu xanh, màu đỏ.', 'Khám phá công dụng của các đồ chơi quen thuộc.'] },
        { domain: 'Nghệ thuật', items: ['Gõ xắc xô tạo âm thanh vui nhộn.', 'Vò giấy màu, dán chấm tròn trang trí đồ chơi.'] }
      ],
      method: 'Thao tác mẫu, hướng dẫn tay chỉ - miệng nói, khen ngợi và động viên kịp thời.',
      form: 'Chơi với đồ vật tại các góc chơi mở, chơi ngoài trời trên bãi cỏ sạch.',
      environment: 'Đồ chơi phong phú, kích thước lớn an toàn, thùng đựng đồ chơi dán biểu tượng màu sắc rõ ràng.'
    },
    {
      tt: 3,
      topicName: 'Chủ đề: Các bác, các cô trong trường mầm non',
      duration: '03 tuần (Từ 26/10/2026 đến 13/11/2026)',
      coreGoals: ['TC 2.2', 'TX 3.3', 'TX 5.2', 'NN 2.5', 'NT 3.1', 'NgT 2.1'],
      content: [
        { domain: 'Thể chất', items: ['Đi bước qua vật cản thấp, bật tại chỗ 2 chân.', 'Tự cầm thìa xúc cơm gọn gàng, uống nước bằng cốc.'] },
        { domain: 'Tình cảm - Xã hội', items: ['Yêu quý cô giáo, cô cấp dưỡng, bác bảo vệ trường mầm non.', 'Biết nói "cảm ơn" khi được cô chia quà, xúc cơm.'] },
        { domain: 'Ngôn ngữ', items: ['Nhận biết tập nói: Cô giáo dạy múa, bác bảo vệ mở cổng.', 'Đọc thơ "Cô và mẹ", hát bài "Cô giáo của em".'] },
        { domain: 'Nhận thức', items: ['Quan sát công việc của cô giáo (chăm sóc bé, dạy bé chơi).', 'Nhận biết các phòng chức năng đơn giản (phòng ăn, phòng ngủ, sân chơi).'] },
        { domain: 'Nghệ thuật', items: ['Tập dán hoa tặng cô giáo nhân ngày 20/11.', 'Vỗ tay theo nhịp bài hát vui tươi.'] }
      ],
      method: 'Quan sát thực tế, đàm thoại đơn giản, giáo dục tình cảm yêu thương và gắn bó với cô.',
      form: 'Đi dạo tham quan khuôn viên lớp và bếp ăn, hoạt động tập thể chào mừng ngày Nhà giáo.',
      environment: 'Góc tranh ảnh cô giáo và bé, đồ dùng nấu ăn, đồ dùng dạy học quen thuộc.'
    },
    {
      tt: 4,
      topicName: 'Chủ đề: Những con vật đáng yêu',
      duration: '04 tuần (Từ 16/11/2026 đến 11/12/2026)',
      coreGoals: ['TC 3.1', 'TX 8.1', 'NN 3.2', 'NT 1.2', 'NT 3.1', 'NgT 2.3'],
      content: [
        { domain: 'Thể chất', items: ['Bò chui qua cổng, bắt chước dáng đi của chú thỏ, chú vịt.', 'Vận động tinh: Bẹo đất, nhào đất nặn thức ăn cho gà.'] },
        { domain: 'Tình cảm - Xã hội', items: ['Yêu quý con vật nuôi (chó con, mèo con, gà con).', 'Không trêu chọc, đánh đuổi con vật nuôi.'] },
        { domain: 'Ngôn ngữ', items: ['Bắt chước tiếng kêu: Meo meo, gâu gâu, cúc cu.', 'Kể chuyện theo tranh: "Đôi bạn nhỏ", "Gà trống choai".'] },
        { domain: 'Nhận thức', items: ['Nhận biết con vật có 2 chân (gà, vịt), 4 chân (chó, mèo).', 'Thức ăn của các con vật nuôi trong nhà.'] },
        { domain: 'Nghệ thuật', items: ['Hát và vận động bài "Đàn gà con", "Một con vịt".', 'In dấu bàn tay làm chú gà con xinh xắn.'] }
      ],
      method: 'Trực quan qua mô hình con vật, âm thanh thực tế, trò chơi mô phỏng vận động sinh động.',
      form: 'Hoạt động chơi ở góc thiên nhiên, chơi trò chơi vận động ngoài trời.',
      environment: 'Sa bàn mô hình trang trại con vật, đồ chơi thú bông an toàn, tranh ảnh động vật sắc nét.'
    },
    {
      tt: 5,
      topicName: 'Chủ đề: Cây, quả, rau và những bông hoa đẹp',
      duration: '04 tuần (Từ 14/12/2026 đến 08/01/2027)',
      coreGoals: ['TC 5.1', 'TC 5.2', 'TX 8.2', 'NN 2.2', 'NT 4.1', 'NgT 3.2'],
      content: [
        { domain: 'Thể chất', items: ['Đi kiễng gót hái quả, chạy đổi hướng tránh gốc cây.', 'Tập bóc vỏ quả chuối, nhặt rau cùng cô.'] },
        { domain: 'Tình cảm - Xã hội', items: ['Biết cùng cô tưới nước cho cây, không ngắt hoa bẻ cành.', 'Thích ăn nhiều loại rau củ, quả ngọt bổ dưỡng.'] },
        { domain: 'Ngôn ngữ', items: ['Nhận biết tập nói: Quả cam ngọt, bông hoa hồng đỏ, cây bắp cải xanh.', 'Nghe đọc thơ "Cây dây leo", "Hoa sen".'] },
        { domain: 'Nhận thức', items: ['Khám phá quả tròn (cam, táo), quả dài (chuối).', 'Phân biệt quả chua - quả ngọt qua trải nghiệm nếm thử.'] },
        { domain: 'Nghệ thuật', items: ['Nặn quả tròn màu đỏ, màu vàng.', 'Hát và múa bài "Màu hoa", "Cây bắp cải".'] }
      ],
      method: 'Trải nghiệm đa giác quan (sờ, ngửi, nếm, nhìn), thực hành nhặt rau, bóc quả thực tế.',
      form: 'Tham quan góc vườn rau của bé ngoài sân, hoạt động ăn hoa quả giờ xế.',
      environment: 'Mâm quả thật, rau củ thật, chậu hoa cảnh mini ở góc thiên nhiên lớp.'
    },
    {
      tt: 6,
      topicName: 'Chủ đề: Tết và mùa xuân tươi vui',
      duration: '03 tuần (Từ 11/01/2027 đến 29/01/2027)',
      coreGoals: ['TC 2.1', 'TX 4.1', 'TX 7.1', 'NN 2.5', 'NT 3.5', 'NgT 1.1'],
      content: [
        { domain: 'Thể chất', items: ['Bật nhảy tiến về phía trước qua vạch kẻ.', 'Mặc áo ấm, đội mũ len khi trời lạnh.'] },
        { domain: 'Tình cảm - Xã hội', items: ['Học khoanh tay chào ông bà, bố mẹ ngày Tết.', 'Vui mừng khi được nhận lì xì và biết nói cảm ơn.'] },
        { domain: 'Ngôn ngữ', items: ['Học câu chúc Tết: "Chúc ông bà mạnh khỏe", "Chúc mừng năm mới".', 'Đọc thơ "Tết đang vào nhà", "Hoa đào hoa mai".'] },
        { domain: 'Nhận thức', items: ['Nhận biết hoa đào màu hồng, hoa mai màu vàng, bánh chưng xanh.', 'Thời tiết mùa xuân có mưa phùn ấm áp.'] },
        { domain: 'Nghệ thuật', items: ['Dán hoa đào, hoa mai trang trí cành cây.', 'Hát bài "Sắp đến Tết rồi", nhún nhảy vui vẻ.'] }
      ],
      method: 'Lễ hội trải nghiệm, đóng vai chúc Tết, giáo dục văn hóa truyền thống gần gũi.',
      form: 'Hội chợ xuân mini tại lớp, hoạt động gói bánh chưng mô hình cùng cô.',
      environment: 'Trang trí góc Tết rực rỡ sắc màu, cành đào, bánh chưng giả, trang phục truyền thống.'
    },
    {
      tt: 7,
      topicName: 'Chủ đề: Mẹ và những người thân yêu',
      duration: '03 tuần (Từ 15/02/2027 đến 05/03/2027)',
      coreGoals: ['TC 4.2', 'TX 1.2', 'TX 3.1', 'TX 5.2', 'NN 3.1', 'NgT 4.1'],
      content: [
        { domain: 'Thể chất', items: ['Đi trong đường hẹp mang quà tặng mẹ, tung bóng lên cao.', 'Tự đi dép đúng chân, cởi áo với sự giúp đỡ.'] },
        { domain: 'Tình cảm - Xã hội', items: ['Yêu quý mẹ, bà, bố, anh chị em trong nhà.', 'Thể hiện cử chỉ yêu thương: Ôm mẹ, thơm má mẹ, xoa lưng bà.'] },
        { domain: 'Ngôn ngữ', items: ['Nói câu: "Con yêu mẹ", "Bé thương bà".', 'Kể về mẹ: "Mẹ đi làm", "Mẹ nấu cơm cho bé ăn".'] },
        { domain: 'Nhận thức', items: ['Nhận ra mẹ trong ảnh chụp gia đình.', 'Nhận biết các vật dụng mẹ hay dùng (túi xách, nón mũ).'] },
        { domain: 'Nghệ thuật', items: ['Làm bưu thiếp dán hoa tặng mẹ nhân ngày 08/3.', 'Hát bài "Mẹ yêu không nào", "Chỉ có một trên đời".'] }
      ],
      method: 'Trò chuyện tình cảm, xem album ảnh gia đình, khơi gợi cảm xúc chân thành.',
      form: 'Hoạt động giao lưu mẹ và bé, gửi thiệp chúc mừng ngày Quốc tế Phụ nữ.',
      environment: 'Góc gia đình ấm áp, ảnh chụp các gia đình của từng trẻ treo ngang tầm mắt.'
    },
    {
      tt: 8,
      topicName: 'Chủ đề: Bé có thể đi khắp nơi bằng phương tiện gì?',
      duration: '03 tuần (Từ 08/03/2027 đến 02/04/2027)',
      coreGoals: ['TC 3.1', 'TC 7.1', 'TX 7.2', 'NN 2.1', 'NT 3.4', 'NgT 2.4'],
      content: [
        { domain: 'Thể chất', items: ['Vận động đi theo hiệu lệnh "Đèn đỏ dừng lại - Đèn xanh đi tiếp".', 'Ngồi ngay ngắn khi đi xe máy (đội mũ bảo hiểm), ô tô.'] },
        { domain: 'Tình cảm - Xã hội', items: ['Chấp hành an toàn giao thông: Không thò đầu ra ngoài cửa sổ xe.', 'Cùng bạn chơi xếp hàng làm đoàn tàu.'] },
        { domain: 'Ngôn ngữ', items: ['Nhận biết tập nói: Xe máy, ô tô, xe đạp, máy bay, thuyền buồm.', 'Bắt chước âm thanh: "Bíp bíp", "Xình xịch", "Tu tu".'] },
        { domain: 'Nhận thức', items: ['Nhận biết phương tiện đi trên đường bộ (ô tô, xe máy), trên trời (máy bay).', 'Phân biệt xe to (ô tô buýt), xe nhỏ (xe đạp).'] },
        { domain: 'Nghệ thuật', items: ['Hát bài "Em tập lái ô tô", "Đoàn tàu nhỏ xíu".', 'Dán bánh xe tròn cho chiếc ô tô tải.'] }
      ],
      method: 'Trò chơi đóng vai bác tài xế, mô phỏng còi xe và chuyển động phương tiện.',
      form: 'Chơi sa bàn đường phố ngoài trời, xếp ghế làm đoàn tàu trong lớp.',
      environment: 'Mô hình phương tiện giao thông chạy pin/chạy cót, sa bàn vạch kẻ đường, biển báo giao thông đơn giản.'
    },
    {
      tt: 9,
      topicName: 'Chủ đề: Mùa hè với bé',
      duration: '04 tuần (Từ 05/04/2027 đến 30/04/2027)',
      coreGoals: ['TC 6.4', 'TX 8.1', 'NN 2.3', 'NT 1.1', 'NT 3.5', 'NgT 3.1'],
      content: [
        { domain: 'Thể chất', items: ['Tập các bài tập phát triển cơ bắp, chạy nhanh 10m.', 'Mặc áo cộc tay, quần đùi thoáng mát, uống đủ nước.'] },
        { domain: 'Tình cảm - Xã hội', items: ['Không tự ý nghịch nước bẩn, không ra nắng mà không đội mũ.', 'Thích cùng bạn nghịch cát, nước an toàn.'] },
        { domain: 'Ngôn ngữ', items: ['Hỏi và trả lời về thời tiết: "Trời nắng hay mưa?", "Có nóng không?".', 'Đọc thơ "Mưa rơi", "Trưa hè".'] },
        { domain: 'Nhận thức', items: ['Nhận biết trang phục mùa hè (áo cộc, váy mỏng, mũ rộng vành).', 'Khám phá nước mát, nước ấm; vật nổi trên mặt nước.'] },
        { domain: 'Nghệ thuật', items: ['Vẽ ông mặt trời tỏa tia nắng đỏ.', 'Hát và chơi trò chơi "Trời nắng trời mưa".'] }
      ],
      method: 'Trải nghiệm trực tiếp với nước, cát, ánh sáng tự nhiên, giáo dục vệ sinh cơ thể mùa hè.',
      form: 'Chơi góc nước - cát sân trường, hoạt động tắm rửa vệ sinh mát mẻ.',
      environment: 'Bể vầy cát nước sạch, quạt mát, đồ chơi xúc cát, thả thuyền giấy.'
    },
    {
      tt: 10,
      topicName: 'Chủ đề: Bé lên mẫu giáo (Chuyển tiếp)',
      duration: '03 tuần (Từ 03/05/2027 đến 21/05/2027)',
      coreGoals: ['TC 1.2', 'TC 3.4', 'TX 1.3', 'TX 7.3', 'NN 2.2', 'NT 5.1', 'NgT 2.5'],
      content: [
        { domain: 'Thể chất', items: ['Ôn luyện chuỗi vận động thô: Đi, chạy, nhảy, tung bóng vững vàng.', 'Thuần thục các kỹ năng tự phục vụ (tự xúc ăn, đi vệ sinh, cất dọn đồ chơi).'] },
        { domain: 'Tình cảm - Xã hội', items: ['Tâm thế hào hứng, vui vẻ, tự tin khi chuẩn bị bước lên lớp Mẫu giáo 3–4 tuổi.', 'Tạm biệt các cô nhóm trẻ, yêu mến các bạn.'] },
        { domain: 'Ngôn ngữ', items: ['Diễn đạt rõ ràng nhu cầu của bản thân bằng câu trọn vẹn.', 'Tự tin biểu diễn văn nghệ trước lớp.'] },
        { domain: 'Nhận thức', items: ['Tham quan lớp Mẫu giáo 3-4 tuổi, làm quen cô giáo mới và các anh chị.', 'Nhận biết các đồ dùng học tập của lớp mẫu giáo.'] },
        { domain: 'Nghệ thuật', items: ['Hát múa liên hoan tổng kết năm học.', 'Làm tranh lưu niệm dấu bàn tay xinh tặng cô giáo.'] }
      ],
      method: 'Trải nghiệm tham quan chuyển tiếp, động viên khích lệ, tạo tâm lý tự tin cho trẻ.',
      form: 'Tham quan lớp Mẫu giáo bé, biểu diễn văn nghệ tổng kết năm học.',
      environment: 'Trang trí góc "Bé lớn lên từng ngày", triển lãm sản phẩm cả năm học của bé.'
    }
  ],
  implementation: {
    principal: [
      'Chỉ đạo tổ chức xây dựng và triển khai thực hiện Kế hoạch giáo dục nhà trường trên cơ sở Chương trình giáo dục mầm non thí điểm do Bộ GD&ĐT ban hành.',
      'Đảm bảo đầy đủ cơ sở vật chất, đồ dùng đồ chơi và môi trường an toàn tuyệt đối cho nhóm trẻ.',
      'Tổ chức kiểm tra, giám sát định kỳ và hỗ trợ chuyên môn nâng cao chất lượng chăm sóc nuôi dưỡng trẻ nhà trẻ.'
    ],
    vicePrincipal: [
      'Tham mưu cho Hiệu trưởng xây dựng kế hoạch giáo dục nhóm lớp phù hợp đặc điểm trẻ 24-36 tháng.',
      'Hướng dẫn giáo viên thực hiện đúng chế độ sinh hoạt, phương pháp giáo dục lấy trẻ làm trung tâm và chăm sóc cá thể hóa.',
      'Tổ chức sinh hoạt chuyên môn, dự giờ hỗ trợ giáo viên đổi mới hình thức tổ chức chơi - tập.'
    ],
    subjectGroup: [
      'Sinh hoạt chuyên môn 2 lần/tháng, thảo luận xây dựng kế hoạch chủ đề và điều chỉnh hoạt động cho phù hợp thực tế nhóm trẻ.',
      'Thống nhất mục tiêu, nội dung giáo dục và chia sẻ kinh nghiệm rèn nề nếp ăn ngủ, tự phục vụ cho trẻ.'
    ],
    teacher: [
      'Chủ động thực hiện kế hoạch giáo dục nhóm trẻ hàng ngày, luôn ân cần, yêu thương, đảm bảo an toàn tuyệt đối tính mạng và sức khỏe cho trẻ.',
      'Thường xuyên theo dõi, đánh giá sự tiến bộ của từng trẻ để có biện pháp can thiệp, hỗ trợ kịp thời.',
      'Phối hợp chặt chẽ với cha mẹ trẻ hàng ngày vào giờ đón - trả trẻ về tình hình ăn, ngủ, sức khỏe của trẻ.'
    ],
    parentsAndCommunity: [
      'Phối hợp chặt chẽ với nhà trường và giáo viên trong việc theo dõi sức khỏe, tiêm chủng, rèn thói quen vệ sinh tự phục vụ tại nhà.',
      'Tích cực đóng góp nguyên vật liệu mở sẵn có tại địa phương để tạo đồ dùng đồ chơi cho trẻ.'
    ]
  },
  evaluation: [
    'Đánh giá trẻ hằng ngày: Theo dõi tình trạng sức khỏe, tâm lý, mức độ tham gia vào các hoạt động ăn, ngủ, vệ sinh và chơi - tập.',
    'Đánh giá cuối chủ đề / tháng: Rà soát việc thực hiện các mục tiêu trọng tâm, khả năng thích ứng và phát triển của trẻ để điều chỉnh nội dung, phương pháp giáo dục tháng tiếp theo.',
    'Đánh giá cuối năm học: Đánh giá sự phát triển toàn diện của trẻ 24-36 tháng theo Bộ YCCĐ chuẩn cuối độ tuổi nhà trẻ, làm căn cứ bàn giao trẻ lên lớp Mẫu giáo 3-4 tuổi.'
  ]
};

export { YEARLY_PLAN_3_4YO, YEARLY_PLAN_4_5YO, YEARLY_PLAN_5_6YO };

export function getOfficialYearlyPlanForAge(ageGroup: string): OfficialYearlyPlanData {
  switch (ageGroup) {
    case '3-12-thang':
    case '12-18-thang':
    case '24-36-thang':
    case '24-36m':
    case 'nha-tre':
    case '18-24-thang':
      return YEARLY_PLAN_24_36M;
    case '3-4-tuoi':
    case '3-4y':
    case 'mam-non-3-4':
      return YEARLY_PLAN_3_4YO;
    case '4-5-tuoi':
    case '4-5y':
    case 'mau-giao-nho':
      return YEARLY_PLAN_4_5YO;
    case '5-6-tuoi':
    case '5-6y':
    case 'mau-giao-lon':
    default:
      return YEARLY_PLAN_5_6YO;
  }
}

export function convertOfficialDataToYearlyPlan(
  official: OfficialYearlyPlanData,
  params: {
    schoolYear?: string;
    schoolName?: string;
    locationName?: string;
    teacherNotes?: string;
  }
) {
  // Domain goals mapping
  const domainGoals = official.goalsByDomain.map(g => ({
    domain: g.domain,
    domainLabel: g.domainLabel,
    goals: g.goals.map(item => ({
      code: item.code,
      targetStatement: item.statement,
      levelExpectation: ''
    }))
  }));

  // Build Educational Contents from yearly topics
  const domainItemsMap: Record<string, string[]> = {};
  official.yearlyTopics.forEach(t => {
    t.content.forEach(c => {
      if (!domainItemsMap[c.domain]) {
        domainItemsMap[c.domain] = [];
      }
      c.items.forEach(it => {
        if (!domainItemsMap[c.domain].includes(it)) {
          domainItemsMap[c.domain].push(it);
        }
      });
    });
  });

  const educationalContents = Object.keys(domainItemsMap).map(dom => ({
    domainLabel: dom,
    items: domainItemsMap[dom].map(it => ({
      servesGoalCode: `Phục vụ các mục tiêu ${dom} theo YCCĐ`,
      contentTitle: it,
      developmentalProgression: 'Phát triển kế thừa theo trình tự các chủ đề trong năm'
    }))
  }));

  // Build 9-month distribution from yearlyTopics
  const monthlyDistribution = official.yearlyTopics.map((topic, idx) => {
    const monthNumber = idx < 2 ? 'Tháng 9' :
      idx < 4 ? 'Tháng 10' :
      idx < 5 ? 'Tháng 11' :
      idx < 6 ? 'Tháng 12' :
      idx < 7 ? 'Tháng 1' :
      idx < 8 ? 'Tháng 2' :
      idx < 9 ? 'Tháng 3' :
      idx < 10 ? 'Tháng 4' : 'Tháng 5';

    const contentSummary = topic.content.map(c => `${c.domain}: ${c.items.join('; ')}`).join('\n');

    return {
      month: monthNumber,
      mainTheme: topic.topicName,
      allocatedGoals: topic.coreGoals,
      coreContent: contentSummary,
      methodAndEnvironment: `PP: ${topic.method} | HT: ${topic.form} | MT: ${topic.environment}`,
      projectOrNotes: topic.duration
    };
  });

  return {
    id: 'yearly-' + Date.now(),
    schoolYear: params.schoolYear || '2026 – 2027',
    schoolName: params.schoolName || 'TRƯỜNG MẦM NON TUNG QUA LÌN',
    locationName: params.locationName || 'XÃ DÀO SAN',
    ageGroup: official.ageGroup,
    ageGroupLabel: official.ageGroupLabel,
    className: official.className,
    classSize: official.classSize,
    legalBases: official.legalBases,
    currentSituation: {
      className: official.situation.className,
      ageGroup: official.situation.ageGroup,
      classSize: official.situation.classSize,
      childCharacteristics: [official.situation.childCharacteristics],
      teachingStaff: [official.situation.teachers],
      facilities: [official.situation.facilities],
      advantages: [official.situation.advantages],
      difficulties: [official.situation.difficulties]
    },
    domainGoals,
    educationalContents,
    monthlyDistribution,
    yearlyTopics: official.yearlyTopics,
    implementation: official.implementation,
    evaluation: official.evaluation,
    pedagogyNotes: [
      '1. Mục tiêu năm học là GỐC - kế thừa xuyên suốt cho Mục tiêu tháng -> Mục tiêu tuần -> Mục tiêu ngày -> Sinh hoạt động cụ thể.',
      '2. Tuyệt đối không tự ý thêm mục tiêu ngoài bộ Yêu cầu cần đạt chuẩn QĐ 388/QĐ-BGDĐT.',
      '3. Phân bổ cân đối 5 lĩnh vực trong 9 tháng, đảm bảo tính đồng tâm, liên thông và tích hợp toàn diện.'
    ],
    teacherName: 'Giáo viên phụ trách lớp',
    principalName: 'Ban Giám Hiệu'
  };
}

