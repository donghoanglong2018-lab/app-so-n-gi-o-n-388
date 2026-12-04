export type AgeOptionId =
  | '18-24-thang'
  | '24-36-thang'
  | '3-4-tuoi'
  | '4-5-tuoi'
  | '5-6-tuoi';

export type FieldOptionId =
  | 'phat-trien-the-chat'
  | 'ngon-ngu'
  | 'nhan-thuc'
  | 'tinh-cam-xa-hoi'
  | 'tham-my-nghe-thuat';

export interface AgeOption {
  id: AgeOptionId;
  label: string;
  stage: 'nha-tre' | 'mau-giao';
  defaultDuration: string;
  bangARule: string;
  supportLevel: string;
}

export interface FieldOption {
  id: FieldOptionId;
  label: string;
  formalHeader: string;
}

export interface ActivityOption {
  id: string;
  label: string;
  field: FieldOptionId;
  ages: AgeOptionId[];
  needsWorkText: boolean;
  headerFormatHint: string;
  lessonNamePlaceholder: string;
  themePlaceholder: string;
  steps: string[];
  bangBBlock: string;
  sampleLessonMarkdown: string;
}

export const AGE_OPTIONS: AgeOption[] = [
  {
    id: '18-24-thang',
    label: '18–24 tháng',
    stage: 'nha-tre',
    defaultDuration: '10–15 phút',
    bangARule:
      '18–24 tháng (nhà trẻ): hoạt động ngắn 10–15 phút, chơi để học; trẻ dùng nhiều giác quan, bắt chước, nhắc lại cùng cô; câu hỏi rất ngắn, trực quan (Đây là gì? Màu gì? To hay nhỏ?); mục tiêu dùng động từ "nhận biết, bắt chước, làm theo, nói được từ/cụm từ ngắn" với sự hỗ trợ trực tiếp của cô.',
    supportLevel: 'có sự hướng dẫn và hỗ trợ trực tiếp của cô',
  },
  {
    id: '24-36-thang',
    label: '24–36 tháng',
    stage: 'nha-tre',
    defaultDuration: '12–15 phút',
    bangARule:
      '24–36 tháng (nhà trẻ): hoạt động ngắn 12–15 phút, chơi để học; trẻ dùng nhiều giác quan, bắt chước, nhắc lại cùng cô; câu hỏi ngắn, trực quan (Đây là gì? Màu gì? To hay nhỏ?); mục tiêu dùng động từ "nhận biết, bắt chước, làm theo, nói được từ/cụm từ" với sự gợi ý trực tiếp của cô.',
    supportLevel: 'có sự gợi ý, hướng dẫn trực tiếp của cô',
  },
  {
    id: '3-4-tuoi',
    label: '3–4 tuổi',
    stage: 'mau-giao',
    defaultDuration: '20–25 phút',
    bangARule:
      '3–4 tuổi (mẫu giáo bé): thời lượng 20–25 phút; trẻ thực hiện với sự hướng dẫn, hỗ trợ trực tiếp của cô; câu hỏi ngắn, mỗi câu một yêu cầu rõ ràng.',
    supportLevel: 'với sự hướng dẫn, hỗ trợ trực tiếp của cô',
  },
  {
    id: '4-5-tuoi',
    label: '4–5 tuổi',
    stage: 'mau-giao',
    defaultDuration: '25–30 phút',
    bangARule:
      '4–5 tuổi (mẫu giáo nhỡ): thời lượng 25–30 phút; trẻ thực hiện trong tình huống quen thuộc, có gợi ý của cô khi cần; trả lời đủ câu, bắt đầu so sánh, giải thích đơn giản, làm việc nhóm nhỏ.',
    supportLevel: 'trong tình huống quen thuộc, có gợi ý của cô khi cần',
  },
  {
    id: '5-6-tuoi',
    label: '5–6 tuổi',
    stage: 'mau-giao',
    defaultDuration: '30–35 phút',
    bangARule:
      '5–6 tuổi (mẫu giáo lớn): thời lượng 30–35 phút; trẻ chủ động lựa chọn, trao đổi, biết tự điều chỉnh cách làm; suy luận, đề xuất cách giải quyết; câu hỏi mở "Vì sao? / Nếu... thì?".',
    supportLevel: 'một cách chủ động, biết tự điều chỉnh khi cần',
  },
];

export const FIELD_OPTIONS: FieldOption[] = [
  {
    id: 'phat-trien-the-chat',
    label: 'Phát triển thể chất',
    formalHeader: 'PHÁT TRIỂN THỂ CHẤT',
  },
  {
    id: 'ngon-ngu',
    label: 'Ngôn ngữ',
    formalHeader: 'PHÁT TRIỂN NGÔN NGỮ',
  },
  {
    id: 'nhan-thuc',
    label: 'Nhận thức',
    formalHeader: 'PHÁT TRIỂN NHẬN THỨC',
  },
  {
    id: 'tinh-cam-xa-hoi',
    label: 'Tình cảm – xã hội',
    formalHeader: 'PHÁT TRIỂN TÌNH CẢM VÀ KỸ NĂNG XÃ HỘI',
  },
  {
    id: 'tham-my-nghe-thuat',
    label: 'Thẩm mỹ/Nghệ thuật',
    formalHeader: 'PHÁT TRIỂN THẨM MỸ',
  },
];

// ===== GIÁO ÁN MẪU NGẮN GỌN CHUẨN KHUNG XUẤT (1 MẪU RIÊNG CHO TỪNG LOẠI HOẠT ĐỘNG) =====

const SAMPLE_NT_THE_CHAT = `LĨNH VỰC: PHÁT TRIỂN THỂ CHẤT
VĐCB: Bò trong đường hẹp
TC: Bóng tròn to
Độ tuổi: 24–36 tháng | Thời gian: 12–15 phút

I. MỤC TIÊU
1. Kiến thức
- Trẻ nhận biết đường hẹp và biết bò bằng hai bàn tay, hai cẳng chân trong đường hẹp khi có cô làm mẫu.
- Trẻ nhận biết cách nắm tay tạo vòng tròn trong trò chơi "Bóng tròn to".
2. Kỹ năng
- Trẻ phối hợp tay và chân bò tiến về phía trước không chạm vạch với sự hỗ trợ trực tiếp của cô.
- Trẻ bước ra, thu vào theo nhịp lời ca cùng cô và bạn khi chơi "Bóng tròn to".
3. Phẩm chất
- Yêu thương: Trẻ vui vẻ vỗ tay cổ vũ khi bạn bò tới đích.
- Tôn trọng: Trẻ biết chờ đến lượt mình đứng ở vạch xuất phát khi cô gọi tên.
- Trung thực: Trẻ bò lại từ đầu đường hẹp nếu bò ra ngoài vạch khi cô nhắc nhẹ.
- Trách nhiệm: Trẻ cùng cô cất quả bóng vào rổ sau khi chơi xong.
4. Năng lực
- Tự lực (nổi bật): Trẻ tự đặt tay, gối xuống thảm và bò hết đường hẹp với lời khích lệ của cô.
- Thích ứng (nổi bật): Trẻ làm quen không gian sân tập và chuyển sang trò chơi theo hiệu lệnh của cô.
- Giao tiếp (hỗ trợ): Trẻ nói được từ ngắn "bò", "bóng to" khi cô hỏi.
- Hợp tác (hỗ trợ): Trẻ nắm tay cô và các bạn tạo thành vòng tròn khi chơi "Bóng tròn to".
- Giải quyết vấn đề (hỗ trợ): Trẻ chỉnh lại hướng bò vào giữa đường hẹp khi chạm mép thảm.

II. CHUẨN BỊ
1. Của cô:
- 2 đường hẹp bằng thảm xốp dài 2m, rộng 40cm.
- 1 quả bóng nhựa mềm, loa nhạc bài "Đoàn tàu nhỏ xíu".
2. Của trẻ:
- Trang phục gọn gàng, đi dép quai hậu hoặc chân trần trên thảm.
3. Môi trường/không gian:
- Sàn lớp sạch, bằng phẳng, không trơn trượt, có thảm êm.

III. TIẾN HÀNH HOẠT ĐỘNG

Bước 1. Khởi động
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Các con ơi, lên tàu đi chơi với cô nào! Tu tu xình xịch! | - Trẻ nối đuôi đi theo cô. |
| - Tàu lên dốc, mình đi chậm thôi nào! Tàu xuống dốc, chạy bước nhỏ thật nhẹ nhé! | - Trẻ đi chậm rồi chạy bước nhỏ theo nhịp cô hô. |
| - Tàu dừng ga rồi, các con đứng rộng ra một chút để khỏi chạm bạn nhé. | - Trẻ dừng lại, đứng giãn đều quanh cô. |

Bước 2. Trọng động
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Giờ mình cùng tập bài thể dục tay – bụng – chân nhé! Hai tay đưa lên cao, hạ xuống! | - Trẻ giơ tay lên cao, hạ xuống cùng cô 3 lần. |
| - Cúi xuống chạm đầu gối nào! Đứng thẳng lên! Bật nhẹ tại chỗ hai cái nào! | - Trẻ cúi người và bật nhẹ tại chỗ cùng cô. |
| - Các con nhìn xem trước mặt có gì đây? | - Đường hẹp ạ.<br>- Thảm ạ. |
| - Cô bò mẫu nhé: hai bàn tay áp sàn, hai cẳng chân chạm thảm, mắt nhìn về phía trước, bò thật khéo trong đường hẹp. | - Trẻ chăm chú nhìn cô bò. |
| - Mời bạn An và bạn Bống lên bò trước nào! Mỗi bạn bò 2–3 lượt nhé. | - Từng trẻ đặt tay và gối xuống thảm bò hết đường hẹp. |
| - (Với trẻ còn rụt rè) Cô bò bên cạnh cùng con nhé, con đặt tay lên thảm nào, đúng rồi, tiến lên một bước nữa! | - Trẻ mạnh dạn bò cùng cô tới cuối thảm. |
| - Các con bò giỏi lắm! Bây giờ mình nắm tay tạo vòng tròn chơi "Bóng tròn to" nhé! Khi hát "bóng tròn to" mình lùi ra rộng, "xì hơi" mình ngồi thụp xuống. | - Trẻ nắm tay cô và bạn đứng thành vòng tròn. |
| - Nào, bóng tròn to, tròn tròn tròn to... xì hơi! Mình chơi thêm hai lần nữa nhé. | - Trẻ bước lùi rộng vòng rồi ngồi thụp xuống cười vui. |

Bước 3. Hồi tĩnh
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Các con thả tay ra, đi nhẹ nhàng quanh lớp hít thở sâu như chú chim bay chậm nào! | - Trẻ đi chậm, dang tay vẫy nhẹ quanh lớp. |
| - Hôm nay các con vừa tập vận động gì? | - Bò ạ.<br>- Bò đường hẹp ạ. |
| - Các con cùng cô cất bóng vào rổ rồi đi rửa tay uống nước nhé! | - Trẻ nhặt bóng bỏ vào rổ cùng cô. |`;

const SAMPLE_MG_THE_CHAT = `LĨNH VỰC: PHÁT TRIỂN THỂ CHẤT
VĐCB: Ném trúng đích nằm ngang
TC: Chuyển bóng tiếp sức
Độ tuổi: 4–5 tuổi | Thời gian: 25–30 phút

I. MỤC TIÊU
1. Kiến thức
- Trẻ biết tư thế đứng chân trước chân sau, tay cầm túi cát đưa từ dưới lên cao qua đầu và ném vào đích nằm ngang ở khoảng cách 1,5m.
- Trẻ hiểu cách chơi và luật chơi "Chuyển bóng tiếp sức" theo hai đội.
2. Kỹ năng
- Trẻ phối hợp tay – mắt ngắm trúng vòng đích nằm ngang trong tình huống quen thuộc, có gợi ý của cô khi cần.
- Trẻ thực hiện thuần thục bài tập phát triển chung và chuyền bóng không làm rơi trong trò chơi.
3. Phẩm chất
- Yêu thương: Trẻ biết vỗ tay động viên khi bạn ném chưa trúng đích.
- Tôn trọng: Trẻ xếp hàng ngay ngắn, chờ đến lượt, không bước qua vạch chuẩn khi bạn đang ném.
- Trung thực: Trẻ tự nhận khi túi cát rơi ra ngoài vòng đích và nhặt lên chờ lượt sau.
- Trách nhiệm: Trẻ tự thu dọn túi cát, bóng và vòng đặt đúng rổ sau giờ tập.
4. Năng lực
- Tự lực (nổi bật): Trẻ tự chọn vị trí vạch ném phù hợp sức mình và tự thực hiện đủ lượt tập.
- Giải quyết vấn đề (nổi bật): Trẻ thử nhiều cách ném và tự điều chỉnh lực tay khi túi cát rơi gần hoặc vượt qua đích.
- Giao tiếp (hỗ trợ): Trẻ nói rõ cách cầm và ném túi cát để rơi đúng vòng đích.
- Hợp tác (hỗ trợ): Trẻ phối hợp nhịp nhàng chuyền bóng cùng các bạn trong đội.
- Thích ứng (hỗ trợ): Trẻ giữ khoảng cách an toàn khi chuyển từ đội hình vòng tròn sang hai hàng dọc.

II. CHUẨN BỊ
1. Của cô:
- 2 vòng đích nằm ngang đường kính 40cm, 15 túi cát 150g, vạch chuẩn cách đích 1,2m và 1,5m.
- 2 quả bóng nhựa đường kính 20cm, 2 rổ đựng, còi và nhạc khởi động.
2. Của trẻ:
- Quần áo gọn gàng, đi giày hoặc dép có quai hậu.
3. Môi trường/không gian:
- Sân tập phẳng, sạch, không vật cản; khu vực ném không có trẻ đứng phía sau đích.

III. TIẾN HÀNH HOẠT ĐỘNG

Bước 1. Khởi động – Tạo tình huống học tập
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô mời cả lớp xếp thành vòng tròn đi đều theo nhịp nhạc nào! Đi bằng mũi chân, đi bằng gót chân, chạy chậm, chạy nhanh rồi đi thường! | - Trẻ đi các kiểu chân, chạy chậm, chạy nhanh theo hiệu lệnh. |
| - Cả lớp giãn cách một sải tay tập bài thể dục tay – bụng – chân – bật cùng cô nhé! | - Trẻ tập đều các động tác theo nhịp hô của cô. |
| - Các chú thỏ đang cần gửi những gói hạt giống qua con suối nhỏ vào đúng ô đất bên kia mà không được bước qua vạch suối. Theo các con, làm thế nào đưa gói hạt vào đúng ô? | - Mình ném sang ạ.<br>- Mình tung nhẹ vào vòng ạ. |

Bước 2. Khám phá – Trải nghiệm nhiệm vụ vận động
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô chuẩn bị sẵn túi cát và vòng đích trước mặt. Các con tự thử ném xem cách nào đưa túi cát vào đúng vòng nhé! Nhớ chỉ đứng sau vạch, không chạy ra trước khi bạn đang ném. | - Trẻ đứng sau vạch tự thử nhiều cách: tung từ dưới lên, ném ngang, ném bằng một tay. |
| - Con vừa ném bằng cách nào? Túi cát rơi ở đâu rồi? | - Con tung thấp nên chưa tới ạ.<br>- Con ném mạnh quá nên bay qua vòng ạ. |
| - Nếu túi cát rơi gần quá thì con thử chỉnh lực tay thế nào? | - Con ném mạnh hơn một chút ạ. |

Bước 3. Chia sẻ – Hình thành cách thực hiện
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Mời bạn Minh lên làm lại cách con vừa ném trúng đích cho cả lớp xem nhé! | - Một trẻ lên đứng chân trước chân sau, ngắm và ném trúng vòng đích. |
| - Theo các con, để ném trúng đích nằm ngang, chân và tay mình cần đứng thế nào? | - Chân trước chân sau ạ.<br>- Mắt nhìn vào vòng đích ạ. |
| - Đúng rồi! Cô làm mẫu chuẩn nhé: đứng chân trước chân sau sát vạch chuẩn, tay cùng phía chân sau cầm túi cát đưa từ dưới lên cao qua đầu, mắt nhìn thẳng vòng đích rồi ném mạnh vừa phải vào đích. | - Trẻ quan sát kỹ động tác mẫu của cô. |
| - Khi bạn đang ném, các bạn còn lại đứng ở đâu để an toàn? | - Đứng sau vạch chờ lượt ạ. |

Bước 4. Thực hành – Vận dụng
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô kẻ hai vạch: vạch xanh 1,2m và vạch đỏ 1,5m. Các con chọn vạch phù hợp để tập ném mỗi bạn 3 lần nhé! | - Trẻ xếp hai hàng dọc, tự chọn vạch và lần lượt lên ném trúng đích. |
| - (Với trẻ ném lệch hoặc rụt rè) Cô đứng cạnh con nhé. Con lùi chân phải ra sau một chút, mắt nhìn vào giữa vòng rồi mới vung tay nào! | - Trẻ chỉnh tư thế chân và ném lại trúng đích. |
| - Bây giờ mình chơi trò chơi "Chuyển bóng tiếp sức". Hai đội xếp hàng dọc, chuyền bóng qua đầu cho bạn sau; nếu rơi bóng thì nhặt lên chuyền tiếp tại chỗ. Đội nào đưa hết 3 bóng về rổ trước là thắng. | - Trẻ nghe rõ cách chơi, luật chơi và vào hai hàng dọc. |
| - Chuẩn bị... Bắt đầu! Nhanh tay nhưng không xô đẩy bạn nhé! | - Trẻ hào hứng chuyền bóng qua đầu cho nhau về đích. |

Bước 5. Chia sẻ – Đánh giá và hồi tĩnh
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Hôm nay con thấy lúc nào mình ném trúng đích nhất? Con muốn khen bạn nào trong đội? | - Lúc con nhìn thẳng vào vòng ạ.<br>- Con khen bạn Lan chuyền bóng không làm rơi ạ. |
| - Cả lớp cùng thu dọn túi cát, bóng vào rổ rồi đi nhẹ nhàng quanh sân, hít sâu, thở ra thả lỏng tay chân nhé! | - Trẻ cất đồ dùng gọn gàng rồi đi nhẹ thả lỏng quanh sân.`;

const SAMPLE_MG_THO = `LĨNH VỰC: PHÁT TRIỂN NGÔN NGỮ
Thơ: Yêu mẹ
Độ tuổi: 3–4 tuổi | Thời gian: 20–25 phút

I. MỤC TIÊU
1. Kiến thức
- Trẻ nhớ tên bài thơ "Yêu mẹ", tên tác giả và hiểu nội dung bài thơ nói về tình cảm yêu thương của bạn nhỏ dành cho mẹ.
- Trẻ nhận ra một số hình ảnh quen thuộc trong bài thơ khi xem tranh minh họa.
2. Kỹ năng
- Trẻ lắng nghe cô đọc, trả lời câu hỏi ngắn về nội dung bài thơ và đọc theo cô từ đầu đến cuối bài với sự hướng dẫn trực tiếp của cô.
- Trẻ biết đọc to, rõ lời, ngắt nghỉ theo nhịp cùng lớp và theo tổ.
3. Phẩm chất
- Yêu thương: Trẻ nói được việc mình yêu thương, ôm mẹ khi về nhà.
- Tôn trọng: Trẻ ngồi lắng nghe khi cô đọc thơ và khi bạn phát biểu.
- Trung thực: Trẻ nói thật cảm xúc của mình về hình ảnh con thích nhất trong bài thơ.
- Trách nhiệm: Trẻ ngồi ngay ngắn, cất tranh minh họa đúng khay cùng cô sau giờ học.
4. Năng lực
- Giao tiếp (nổi bật): Trẻ trả lời câu hỏi rõ ràng và đọc diễn cảm bài thơ cùng cô và bạn.
- Hợp tác (nổi bật): Trẻ đọc thơ đều nhịp theo tổ và luân phiên cùng nhóm bạn.
- Tự lực (hỗ trợ): Trẻ mạnh dạn xung phong lên đọc thơ trước lớp khi cô mời.
- Giải quyết vấn đề (hỗ trợ): Trẻ nhìn tranh gợi ý để nhớ tiếp câu thơ khi quên.
- Thích ứng (hỗ trợ): Trẻ điều chỉnh giọng đọc to – nhỏ theo hiệu lệnh tay của cô.

II. CHUẨN BỊ
1. Của cô:
- Bộ 3 tranh minh họa nội dung bài thơ "Yêu mẹ" cỡ A3.
- Giá treo tranh, nhạc nền nhẹ nhàng.
2. Của trẻ:
- Ghế ngồi hình chữ U thoải mái, đủ chỗ cho cả lớp.

III. TIẾN HÀNH HOẠT ĐỘNG

Bước 1. Khởi động
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Sáng nay ai đưa các con đến lớp? | - Mẹ con ạ.<br>- Bố con ạ. |
| - Ở nhà, mẹ thường làm gì cho các con? | - Mẹ nấu cơm ạ.<br>- Mẹ ru con ngủ ạ. |
| - Các con có yêu mẹ không? Hôm nay cô có một bài thơ rất tình cảm nói về mẹ đấy! | - Có ạ! Trẻ ngồi ngay ngắn hướng về cô. |

Bước 2. Giới thiệu bài thơ, tác giả
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Bài thơ có tên là "Yêu mẹ" của tác giả Nguyễn Bao. Cả lớp nhắc lại tên bài thơ cùng cô nào! | - Bài thơ "Yêu mẹ" ạ. |

Bước 3. Cô đọc diễn cảm
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Các con lắng nghe cô đọc bài thơ nhé: [GV bổ sung văn bản đúng bản của trường]. | - Trẻ lắng nghe cô đọc diễn cảm lần 1. |
| - Bây giờ các con vừa nghe cô đọc lại, vừa nhìn từng bức tranh xem bạn nhỏ làm gì cùng mẹ nhé! [GV bổ sung văn bản đúng bản của trường]. | - Trẻ quan sát tranh và nghe cô đọc lần 2. |

Bước 4. Đàm thoại về bài thơ
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Các con vừa nghe bài thơ gì? | - Bài thơ "Yêu mẹ" ạ. |
| - Trong bài thơ có ai? | - Có mẹ và em bé ạ. |
| - Em bé trong bài thơ yêu mẹ như thế nào? | - Em bé thương mẹ đi làm về mệt ạ.<br>- Em bé ngoan cho mẹ vui ạ. |
| - Con thích hình ảnh nào nhất trong tranh? | - Con thích tranh em bé ôm mẹ ạ. |
| - Về nhà, con sẽ làm gì để mẹ vui? | - Con ôm mẹ ạ.<br>- Con tự cất dép ạ. |

Bước 5. Hướng dẫn trẻ đọc thuộc, diễn cảm
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cả lớp mình cùng đọc bài thơ "Yêu mẹ" từ đầu đến cuối với cô nhé! | - Cả lớp đọc trọn bài cùng cô. |
| - Bây giờ tổ Thỏ Trắng đọc trước, tổ Gấu Bông lắng nghe rồi đọc nối tiếp nhé! | - Từng tổ đọc trọn bài thơ theo nhịp cô bắt. |
| - Mời nhóm 3 bạn lên đọc thật dịu dàng như đang nói với mẹ nào! | - Nhóm trẻ đứng lên đọc thơ diễn cảm. |
| - (Khi một trẻ đọc nhầm một tiếng) Cô đọc lại cả câu thơ cùng con nhé, hai cô trò mình đọc lại câu này thật êm nào! | - Trẻ đọc lại cả câu theo cô, không bị ngượng. |
| - Hôm nay lớp mình đọc thơ rất tình cảm. Chiều về các con đọc tặng mẹ nhé! | - Vâng ạ! Trẻ vỗ tay vui vẻ. |`;

const SAMPLE_MG_TRUYEN = `LĨNH VỰC: PHÁT TRIỂN NGÔN NGỮ
Truyện: Thỏ con không vâng lời
Độ tuổi: 3–4 tuổi | Thời gian: 20–25 phút

I. MỤC TIÊU
1. Kiến thức
- Trẻ nhớ tên truyện "Thỏ con không vâng lời", kể đúng tên các nhân vật trong truyện.
- Trẻ hiểu diễn biến chính và bài học biết nghe lời mẹ, không tự ý đi chơi xa một mình.
2. Kỹ năng
- Trẻ chú ý lắng nghe cô kể chuyện và trả lời các câu hỏi ngắn về nhân vật, tình tiết với sự hướng dẫn trực tiếp của cô.
- Trẻ biết nói lại một số câu thoại quen thuộc của nhân vật khi tham gia trò chơi củng cố.
3. Phẩm chất
- Yêu thương: Trẻ bày tỏ sự lo lắng cho Thỏ con khi bị lạc và vui khi Thỏ về với mẹ.
- Tôn trọng: Trẻ lắng nghe bạn trả lời câu hỏi, không ngắt lời bạn.
- Trung thực: Trẻ biết nhận lỗi khi làm sai giống bạn Thỏ con xin lỗi mẹ.
- Trách nhiệm: Trẻ giữ gìn tranh rối cẩn thận, đặt lại khay sau khi chơi xong.
4. Năng lực
- Giao tiếp (nổi bật): Trẻ gọi tên nhân vật và trả lời trọn câu khi trò chuyện về câu chuyện.
- Giải quyết vấn đề (nổi bật): Trẻ nêu được cách làm an toàn khi đi chơi cùng người lớn để không bị lạc.
- Hợp tác (hỗ trợ): Trẻ cùng bạn ghép đúng thứ tự tranh trong trò chơi củng cố.
- Tự lực (hỗ trợ): Trẻ tự chọn thẻ nhân vật mình thích để gắn lên bảng.
- Thích ứng (hỗ trợ): Trẻ nhanh chóng chuyển từ ngồi nghe kể chuyện sang chơi trò chơi theo nhóm.

II. CHUẨN BỊ
1. Của cô:
- Bộ rối que các nhân vật trong truyện và 4 tranh minh họa diễn biến truyện.
- Bảng gắn tranh và thẻ hình nhân vật cho trò chơi.
2. Của trẻ:
- Ghế ngồi hình vòng cung, mỗi nhóm 1 bộ 4 thẻ tranh nhỏ.

III. TIẾN HÀNH HOẠT ĐỘNG

Bước 1. Khởi động
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Các con nhìn xem hôm nay bạn nào đến thăm lớp mình đây? (Cô giơ rối Thỏ con) | - Bạn Thỏ con ạ! |
| - Bạn Thỏ con có đôi tai thế nào? | - Tai dài ạ.<br>- Lông trắng ạ. |
| - Hôm nay cô kể cho lớp mình nghe một câu chuyện về bạn Thỏ con này nhé! | - Vâng ạ! Trẻ ngồi ngay ngắn. |

Bước 2. Giới thiệu câu chuyện
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Câu chuyện có tên là "Thỏ con không vâng lời". Các con cùng nhắc lại tên truyện nào! | - Truyện "Thỏ con không vâng lời" ạ. |

Bước 3. Cô kể diễn cảm
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Mời các con lắng nghe cô kể chuyện nhé: [GV bổ sung văn bản đúng bản của trường]. | - Trẻ lắng nghe cô kể diễn cảm lần 1 bằng lời. |
| - Bây giờ cô kể lại câu chuyện kết hợp cùng bạn rối que và tranh minh họa để các con nhìn rõ hơn nhé! [GV bổ sung văn bản đúng bản của trường]. | - Trẻ chăm chú xem rối que, tranh và nghe kể lần 2. |

Bước 4. Đàm thoại về câu chuyện
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô vừa kể cho các con nghe câu chuyện gì? | - Truyện "Thỏ con không vâng lời" ạ. |
| - Trong truyện có những nhân vật nào? | - Thỏ mẹ, Thỏ con, Bươm bướm, bác Gấu ạ. |
| - Trước khi đi chợ, Thỏ mẹ dặn Thỏ con điều gì? | - Ở nhà không được đi chơi xa ạ. |
| - Vì sao Thỏ con bị lạc đường? | - Vì Thỏ con mải đuổi theo Bươm bướm ạ. |
| - Khi đi chơi cùng bố mẹ ở nơi đông người, con cần làm gì để không bị lạc? | - Con nắm tay bố mẹ ạ.<br>- Con không chạy đi một mình ạ. |

Bước 5. Củng cố bằng trò chơi
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Bây giờ mình chơi trò chơi "Ai tìm đúng bạn" nhé! Cô chia lớp thành 3 nhóm, mỗi nhóm chọn tranh theo đúng thứ tự truyện rồi gắn lên bảng. | - Trẻ về 3 nhóm, thảo luận chọn tranh gắn lên bảng. |
| - (Với trẻ còn lúng túng) Con nhìn xem ở bức tranh này Thỏ con đang nói chuyện với ai? Mình đặt trước hay sau tranh Thỏ mẹ đi chợ nhé? | - Trẻ quan sát tranh và xếp đúng thứ tự cùng nhóm. |
| - Cả lớp cùng kiểm tra kết quả 3 nhóm nào! Hôm nay các con nghe chuyện rất chăm chú và nhớ bài học vâng lời người lớn. | - Trẻ vỗ tay và cùng cô cất thẻ tranh vào rổ. |`;

const SAMPLE_MG_KE_LAI = `LĨNH VỰC: PHÁT TRIỂN NGÔN NGỮ
Kể lại truyện: Ba chú lợn con
Độ tuổi: 4–5 tuổi | Thời gian: 25–30 phút

I. MỤC TIÊU
1. Kiến thức
- Trẻ nhớ trình tự sự kiện và tính cách các nhân vật trong truyện "Ba chú lợn con".
- Trẻ biết sử dụng tranh hoặc rối để nối tiếp các đoạn khi kể lại truyện.
2. Kỹ năng
- Trẻ kể lại được đoạn truyện hoặc trọn truyện bằng lời của mình, biết thay đổi giọng điệu nhân vật có gợi ý của cô khi cần.
- Trẻ biết phân vai và phối hợp lời thoại với bạn trong nhóm nhỏ.
3. Phẩm chất
- Yêu thương: Trẻ thể hiện tinh thần đoàn kết giúp đỡ nhau của anh em lợn con.
- Tôn trọng: Trẻ giữ trật tự lắng nghe khi nhóm bạn lên sân khấu kể chuyện.
- Trung thực: Trẻ nhận xét đúng những điều bạn kể hay và điều cần nói to hơn.
- Trách nhiệm: Trẻ hoàn thành vai diễn mình chọn và cất mũ nhân vật vào đúng hộp.
4. Năng lực
- Giao tiếp (nổi bật): Trẻ diễn đạt trọn câu, biểu cảm giọng nói và cử chỉ khi kể lại truyện.
- Hợp tác (nổi bật): Trẻ phân công vai nhân vật và phối hợp ăn ý cùng nhóm bạn.
- Giải quyết vấn đề (hỗ trợ): Trẻ dùng tranh minh họa để tự nối tiếp ý khi quên lời thoại.
- Tự lực (hỗ trợ): Trẻ tự chọn mũ nhân vật và chủ động bước ra vị trí kể.
- Thích ứng (hỗ trợ): Trẻ linh hoạt thay đổi tốc độ, âm lượng khi chuyển từ lời dẫn sang lời Sói.

II. CHUẨN BỊ
1. Của cô:
- Sân khấu rối nhỏ, 5 tranh diễn biến truyện "Ba chú lợn con".
- Bộ mũ đội đầu: Lợn anh, Lợn hai, Lợn út, Sói xám.
2. Của trẻ:
- Mỗi nhóm 1 bộ tranh nhỏ để tự tập kể theo đoạn.

III. TIẾN HÀNH HOẠT ĐỘNG

Bước 1. Giới thiệu truyện
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô có ba ngôi nhà: nhà rơm, nhà gỗ và nhà gạch. Nhìn ba ngôi nhà này các con nhớ tới câu chuyện nào? | - Truyện "Ba chú lợn con" ạ! |
| - Hôm nay chính các con sẽ là những người kể chuyện và diễn lại truyện "Ba chú lợn con" nhé! | - Thích quá ạ! Trẻ vỗ tay. |

Bước 2. Cô kể (hoặc tóm tắt)
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô kể tóm tắt nhanh theo 5 bức tranh để cả lớp nhớ lại mạch truyện nhé: [GV bổ sung văn bản đúng bản của trường]. | - Trẻ nhìn tranh và lắng nghe cô kể tóm tắt. |

Bước 3. Đàm thoại theo diễn biến
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Ba chú lợn con đã xây những ngôi nhà bằng gì? | - Nhà rơm, nhà gỗ và nhà gạch ạ. |
| - Khi Sói đến thổi nhà rơm và nhà gỗ, chuyện gì xảy ra? | - Nhà rơm và nhà gỗ bị đổ bay ạ.<br>- Hai anh chạy sang nhà em út ạ. |
| - Giọng của Sói nghe thế nào, còn giọng các chú lợn nghe ra sao? | - Giọng Sói ồm ồm ạ.<br>- Giọng lợn con nhỏ và sợ ạ. |

Bước 4. Hướng dẫn trẻ kể
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Mời 4 bạn lên kể nối tiếp theo từng bức tranh trước nào! Các con được kể bằng lời của mình, không cần thuộc từng chữ nhé. | - 4 trẻ lần lượt cầm que chỉ tranh và kể từng đoạn. |
| - (Khi một trẻ ngập ngừng) Con nhìn tranh này, Sói đang phồng má làm gì nhỉ? Con thử giả giọng Sói nói xem! | - Trẻ nói lại: "Ta sẽ thổi bay nhà ngươi!" và kể tiếp. |
| - Giờ mình chia 3 nhóm tự chọn mũ nhân vật để đóng vai kể lại truyện trong 4 phút, sau đó lên sân khấu biểu diễn nhé! | - Trẻ chia nhóm, chọn mũ và tập phân vai kể chuyện. |
| - Xin mời đội Hoa Hồng lên sân khấu kể chuyện cho cả lớp cùng xem! | - Nhóm trẻ đội mũ nhân vật, kết hợp cử chỉ và lời thoại kể lại truyện. |

Bước 5. Nhận xét và kết thúc
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Con thích nhân vật nào nhóm bạn vừa diễn? Vì sao? | - Con thích bạn đóng Sói vì giọng rất giống ạ.<br>- Con thích Lợn út vì nói to, rõ ạ. |
| - Cả lớp khen các nghệ sĩ nhí nào! Các con cất mũ nhân vật vào hộp giúp cô nhé. | - Trẻ vỗ tay và cất mũ gọn gàng. |`;

const SAMPLE_MG_KE_TIEP = `LĨNH VỰC: PHÁT TRIỂN NGÔN NGỮ
Kể tiếp truyện: Chú vịt xám lạc đàn
Độ tuổi: 5–6 tuổi | Thời gian: 30–35 phút

I. MỤC TIÊU
1. Kiến thức
- Trẻ nắm được bối cảnh, nhân vật và tình tiết thắt nút của đoạn mở đầu câu chuyện "Chú vịt xám lạc đàn".
- Trẻ hiểu rằng một câu chuyện có thể có nhiều diễn biến tiếp theo và kết thúc khác nhau.
2. Kỹ năng
- Trẻ chủ động tưởng tượng, thảo luận nhóm để sáng tạo phần tiếp theo, kết thúc và đặt tên mới cho câu chuyện.
- Trẻ kể lại phần sáng tạo mạch lạc, đủ ý và biết tự điều chỉnh lời kể khi cần.
3. Phẩm chất
- Yêu thương: Trẻ nghĩ ra những cách giúp đỡ ấm áp để Vịt xám tìm lại gia đình.
- Tôn trọng: Trẻ lắng nghe và đón nhận ý tưởng kết truyện khác với mình của bạn.
- Trung thực: Trẻ kể đúng ý tưởng do mình và nhóm nghĩ ra.
- Trách nhiệm: Trẻ hoàn thành phần vẽ tranh gợi ý và phân công người kể trong nhóm.
4. Năng lực
- Giao tiếp (nổi bật): Trẻ trình bày mạch lạc đoạn truyện sáng tạo trước lớp và trả lời câu hỏi của bạn.
- Giải quyết vấn đề (nổi bật): Trẻ đề xuất các cách xử lý hợp lý giúp nhân vật vượt qua tình huống bị lạc.
- Hợp tác (hỗ trợ): Trẻ bàn bạc thống nhất tình tiết kết truyện và tên truyện trong nhóm nhỏ.
- Tự lực (hỗ trợ): Trẻ tự vẽ ký hiệu nhắc ý và chủ động lên kể trước lớp.
- Thích ứng (hỗ trợ): Trẻ mạnh dạn điều chỉnh câu kể khi có bạn đặt câu hỏi thêm.

II. CHUẨN BỊ
1. Của cô:
- 2 tranh mở đầu truyện "Chú vịt xám lạc đàn" đến đoạn thắt nút.
- Bảng ghi ý tưởng, micro đồ chơi cho người kể chuyện.
2. Của trẻ:
- Giấy A4, bút sáp cho 3 nhóm vẽ nhanh 1–2 hình gợi nhớ kết truyện.

III. TIẾN HÀNH HOẠT ĐỘNG

Bước 1. Cô kể đến tình tiết thắt nút thì dừng
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Các con lắng nghe đoạn đầu câu chuyện nhé: [GV bổ sung văn bản đúng bản của trường]. | - Trẻ lắng nghe chăm chú. |
| - Đến lúc trời bắt đầu tối, Vịt xám đứng một mình bên bờ ao mà chẳng thấy mẹ và các anh chị đâu... Cô dừng lại ở đây nhé! | - Trẻ hồi hộp nhìn cô. |

Bước 2. Câu hỏi gợi tưởng tượng
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Lúc này Vịt xám cảm thấy thế nào? | - Vịt xám sợ và nhớ mẹ ạ. |
| - Theo các con, chuyện gì có thể xảy ra tiếp theo? Ai có thể xuất hiện giúp Vịt xám? | - Bác Cò bay qua chỉ đường ạ.<br>- Bạn Ếch xanh giúp tìm mẹ ạ.<br>- Vịt xám kêu "cạp cạp" thật to để mẹ nghe ạ. |
| - Nếu con là Vịt xám, con sẽ làm gì tiếp để về nhà an toàn? | - Con đứng ở chỗ sáng gọi to ạ.<br>- Con nhờ bác Rùa đưa về ạ. |

Bước 3. Trẻ thảo luận, sáng tạo phần tiếp và đặt tên truyện
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Bây giờ 3 nhóm bàn bạc trong 5 phút: nhóm mình chọn cách nào giúp Vịt xám, kết thúc ra sao và đặt tên mới cho câu chuyện nhé! Có thể vẽ nhanh 1 hình để nhớ ý. | - Trẻ chia 3 nhóm thảo luận sôi nổi và vẽ phác ý tưởng. |
| - (Với nhóm còn bí ý tưởng) Nhóm con muốn bạn nào gặp Vịt xám bên bờ ao? Hai bạn sẽ nói gì với nhau nào? | - Nhóm trẻ nảy ra ý tưởng chú Cá Chép nghe tiếng khóc liền đi báo Vịt mẹ. |

Bước 4. Trẻ kể sáng tạo
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Mời đại diện nhóm 1 cầm micro kể tiếp câu chuyện và giới thiệu tên truyện nhóm mình đặt nhé! | - Trẻ đại diện nhóm 1 kể đoạn tiếp theo và nêu tên truyện mới. |
| - Rất sáng tạo! Các bạn nhóm khác có muốn hỏi thêm nhóm 1 điều gì không? | - Một trẻ hỏi: "Bác Cò có chở Vịt xám trên lưng không?" và bạn nhóm 1 trả lời. |
| - Tiếp theo xin mời nhóm 2 và nhóm 3 lên kể câu chuyện của nhóm mình! | - Đại diện nhóm 2 và nhóm 3 lần lượt kể sáng tạo trước lớp. |

Bước 5. Nhận xét
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Từ cùng một đoạn mở đầu, lớp mình tạo ra tận 3 câu chuyện thú vị! Con ấn tượng nhất với chi tiết nào hôm nay? | - Con thích chi tiết Cá Chép bơi đi gọi Vịt mẹ ạ.<br>- Con thích tên truyện "Vịt xám dũng cảm" ạ. |
| - Cô khen tất cả các nhóm đã sáng tạo rất tự tin. Mình cùng treo tranh lên góc Thư viện để chiều kể tiếp nhé! | - Trẻ mang tranh treo gọn lên góc Thư viện. |`;

const SAMPLE_MG_CHU_CAI = `LĨNH VỰC: PHÁT TRIỂN NGÔN NGỮ
Làm quen chữ cái: o, ô, ơ
Độ tuổi: 5–6 tuổi | Thời gian: 30–35 phút

I. MỤC TIÊU
1. Kiến thức
- Trẻ nhận biết tên gọi, âm đọc và đặc điểm cấu tạo của chữ in thường o, ô, ơ.
- Trẻ phân biệt được điểm giống và khác nhau giữa ba chữ o, ô, ơ.
2. Kỹ năng
- Trẻ phát âm rõ, đúng khẩu hình chữ o, ô, ơ và chủ động tìm đúng chữ cái trong từ, thẻ chữ.
- Trẻ sử dụng nhiều giác quan (sờ chữ nhám, xếp hột hạt, tìm thẻ) để nhận diện và tạo hình chữ o, ô, ơ.
3. Phẩm chất
- Yêu thương: Trẻ vui vẻ giúp đỡ bạn tìm thẻ chữ khi chơi theo cặp.
- Tôn trọng: Trẻ lắng nghe bạn phát âm và nhận xét nhẹ nhàng.
- Trung thực: Trẻ chỉ giơ đúng thẻ chữ mình tìm được, không nhìn bài bạn.
- Trách nhiệm: Trẻ cất gọn thẻ chữ và khay hột hạt vào đúng vị trí sau giờ học.
4. Năng lực
- Giao tiếp (nổi bật): Trẻ phát âm rõ ràng và mô tả được cấu tạo chữ o, ô, ơ bằng lời của mình.
- Giải quyết vấn đề (nổi bật): Trẻ tự so sánh, tìm ra điểm khác nhau ở dấu mũ của ô và nét móc của ơ.
- Hợp tác (hỗ trợ): Trẻ phối hợp cùng bạn trong đội tìm nhanh chữ cái ở trò chơi tiếp sức.
- Tự lực (hỗ trợ): Trẻ tự chọn vật liệu xếp chữ o, ô, ơ trên bảng cá nhân.
- Thích ứng (hỗ trợ): Trẻ nhanh chóng đổi luật chơi từ tĩnh (xếp chữ) sang động (tìm nhà chữ cái).

II. CHUẨN BỊ
1. Của cô:
- Tranh và từ in thường: "chùm nho", "cái ô", "lá cờ".
- Bộ thẻ chữ in thường o, ô, ơ khổ lớn (có chữ nổi để trẻ sờ), 3 ngôi nhà gắn chữ o, ô, ơ.
2. Của trẻ:
- Mỗi trẻ 1 rổ gồm thẻ chữ in thường o, ô, ơ, dây len mềm và hột hạt sạch (không cho vào miệng).

III. TIẾN HÀNH HOẠT ĐỘNG

Bước 1. Tạo nhu cầu muốn biết chữ
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô có ba bức tranh: chùm nho, cái ô, lá cờ, bên dưới đều có băng từ. Các con nhìn xem trong ba băng từ này có những chữ nào trông tròn tròn giống nhau nhé! | - Trẻ quan sát và chỉ vào chữ o, ô, ơ trong các băng từ. |
| - Đố các con biết ba chữ tròn này đọc thế nào và khác nhau ở đâu? Hôm nay mình cùng khám phá chữ o, ô, ơ nhé! | - Trẻ hào hứng lắng nghe. |

Bước 2. Trải nghiệm âm và cấu tạo chữ
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô giơ thẻ chữ o. Cả lớp nghe cô phát âm nhé: "o" (miệng mở tròn). Cả lớp phát âm cùng cô! | - Cả lớp phát âm: "o", "o". |
| - Mời tổ 1, tổ 2 và bạn Minh phát âm lại nào! | - Tổ và cá nhân trẻ phát âm chữ o. |
| - Con lấy tay sờ viền chữ o nổi xem chữ o có nét gì? | - Một nét cong tròn khép kín ạ. |
| - Bây giờ cô đội thêm cái mũ xuôi lên trên nét cong tròn, mình có chữ "ô"! Mời cả lớp và từng bạn đọc "ô" (môi chu tròn nhỏ hơn). | - Trẻ phát âm "ô" theo lớp, tổ, cá nhân. |
| - Cô thay dấu mũ bằng một nét móc nhỏ bên phải phía trên, mình có chữ "ơ"! Cả lớp đọc "ơ" nhé. | - Trẻ phát âm "ơ" theo lớp, tổ, cá nhân. |
| - (Với trẻ phát âm chưa rõ) Con nhìn miệng cô nhé: "ô" – môi tròn gọn lại nào, đúng rồi, giỏi lắm! | - Trẻ nhìn khẩu hình cô và phát âm lại đúng. |
| - So sánh ba chữ o, ô, ơ: chúng giống nhau ở điểm nào và khác nhau ở điểm nào? | - Đều có nét cong tròn khép kín ạ.<br>- Chữ o không có dấu, ô có mũ, ơ có râu bên phải ạ. |

Bước 3. Trò chơi chữ cái
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Trò chơi 1 "Đôi tay khéo": Các con dùng dây len hoặc hột hạt tự xếp chữ o, ô, ơ trên bảng của mình nhé! Nhớ không bỏ hột hạt vào miệng. | - Trẻ tự chọn vật liệu và xếp chữ o, ô, ơ rồi đọc to chữ mình xếp. |
| - Trò chơi 2 "Về đúng nhà": Mỗi trẻ cầm một thẻ chữ o, ô hoặc ơ, đi vòng tròn hát; khi cô gõ xắc xô, con chạy nhẹ về đúng ngôi nhà có chữ giống thẻ trên tay, không chen đẩy bạn nhé! | - Trẻ đi hát rồi chạy về đúng ngôi nhà chữ o, ô, ơ. |
| - Các bạn ở nhà chữ "ô" giơ thẻ lên và đọc to cùng cô nào! | - Nhóm trẻ giơ thẻ và đọc to "ô". |

Bước 4. Kết thúc
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Hôm nay các con vừa làm quen ba chữ cái nào? Con thích trò chơi nào nhất? | - Chữ o, ô, ơ ạ.<br>- Con thích xếp chữ bằng dây len ạ. |
| - Về góc học tập, các con có thể tìm thêm chữ o, ô, ơ trên bìa sách nhé. Giờ mình cùng cất đồ dùng gọn gàng nào! | - Trẻ xếp thẻ chữ, hột hạt vào rổ cất đúng nơi quy định. |`;

const SAMPLE_MG_KY_HIEU = `LĨNH VỰC: PHÁT TRIỂN NGÔN NGỮ
Ký hiệu, biển báo: Biển báo nơi rửa tay và thùng rác
Độ tuổi: 4–5 tuổi | Thời gian: 25–30 phút

I. MỤC TIÊU
1. Kiến thức
- Trẻ nhận biết hình ảnh, màu sắc và ý nghĩa của ký hiệu nơi rửa tay và ký hiệu bỏ rác đúng nơi quy định.
- Trẻ biết vị trí thường gặp hai ký hiệu này trong trường mầm non và nơi công cộng.
2. Kỹ năng
- Trẻ quan sát, mô tả hình ảnh trên ký hiệu và gắn đúng ký hiệu vào vị trí phù hợp có gợi ý của cô khi cần.
- Trẻ nói được hành động cần làm khi nhìn thấy từng ký hiệu.
3. Phẩm chất
- Yêu thương: Trẻ nhắc bạn nhẹ nhàng rửa tay sạch và bỏ rác vào thùng.
- Tôn trọng: Trẻ tôn trọng quy định giữ vệ sinh chung ở lớp và nơi công cộng.
- Trung thực: Trẻ tự giác làm theo ký hiệu kể cả khi không có cô đứng bên cạnh.
- Trách nhiệm: Trẻ bỏ mẩu giấy vụn đúng thùng và khóa vòi nước sau khi rửa tay.
4. Năng lực
- Giao tiếp (nổi bật): Trẻ mô tả rõ hình vẽ trên ký hiệu và giải thích ý nghĩa bằng câu đầy đủ.
- Thích ứng (nổi bật): Trẻ biết nhìn ký hiệu để thực hiện đúng hành vi khi đến trường học hay công viên.
- Hợp tác (hỗ trợ): Trẻ cùng nhóm tìm và gắn ký hiệu đúng góc lớp.
- Giải quyết vấn đề (hỗ trợ): Trẻ chọn đúng ký hiệu cần dán khi thấy góc ăn uống chưa có biển nhắc.
- Tự lực (hỗ trợ): Trẻ tự lấy thẻ ký hiệu và tự dán ngay ngắn lên bảng.

II. CHUẨN BỊ
1. Của cô:
- 2 bảng ký hiệu lớn: ký hiệu rửa tay (bàn tay dưới vòi nước) và ký hiệu bỏ rác vào thùng.
- 3 bức tranh tình huống: sân chơi, phòng vệ sinh, bàn ăn.
2. Của trẻ:
- Mỗi nhóm 1 bộ thẻ ký hiệu nhỏ và băng dính hai mặt.

III. TIẾN HÀNH HOẠT ĐỘNG

Bước 1. Khởi động
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Khi đi công viên hay siêu thị, không có chữ nhưng nhìn hình mũi tên hoặc hình thùng rác các con có biết phải làm gì không? | - Biết bỏ rác vào thùng ạ.<br>- Biết đi theo hướng mũi tên ạ. |
| - Những hình vẽ ngắn gọn giúp mình hiểu ngay như vậy gọi là ký hiệu. Hôm nay mình cùng tìm hiểu hai ký hiệu rất quen thuộc nhé! | - Vâng ạ! |

Bước 2. Nhận biết, mô tả
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô đưa bảng ký hiệu số 1. Các con nhìn thấy hình gì vẽ trên đây? | - Có vòi nước và hai bàn tay ạ.<br>- Có giọt nước ạ. |
| - Ký hiệu này nhắc chúng mình làm gì? Mình vừa nói vừa làm động tác rửa tay nào! | - Nhắc rửa tay sạch ạ. (Trẻ vừa nói vừa xoa tay mô phỏng rửa tay) |
| - Còn bảng ký hiệu số 2 vẽ hình gì? Màu sắc ra sao? | - Một bạn nhỏ đang bỏ giấy vào thùng rác ạ. |
| - Nếu con cầm vỏ bánh trên tay và nhìn thấy ký hiệu này, con sẽ làm gì? | - Con đi tới thùng rác bỏ vỏ bánh vào ạ. |

Bước 3. Luyện tập bằng trò chơi
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Trò chơi "Dán đúng chỗ": 3 nhóm nhận tranh tình huống và thẻ ký hiệu. Các con bàn nhau xem chỗ nào cần dán biển rửa tay, chỗ nào cần dán biển bỏ rác nhé! | - Trẻ làm việc nhóm, thảo luận và dán ký hiệu lên tranh. |
| - (Với nhóm dán nhầm) Con nhìn xem chỗ này là bồn rửa hay thùng rác nhỉ? Nếu dán biển bỏ rác ở bồn rửa tay thì các bạn có hiểu nhầm không? | - Nhóm trẻ nhận ra và đổi lại thẻ ký hiệu đúng chỗ. |
| - Mời đại diện các nhóm chỉ vào tranh và giải thích vì sao nhóm con dán ở đó! | - Đại diện nhóm giải thích lựa chọn của mình. |

Bước 4. Nhận xét
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Hôm nay các con nhận biết được hai ký hiệu nào? | - Ký hiệu rửa tay và ký hiệu bỏ rác vào thùng ạ. |
| - Sau giờ học, mình cùng kiểm tra xem góc rửa tay và thùng rác lớp mình đã có ký hiệu rõ chưa nhé! | - Trẻ hào hứng hưởng ứng và cất đồ dùng cùng cô. |`;

const SAMPLE_MG_DOC_SACH = `LĨNH VỰC: PHÁT TRIỂN NGÔN NGỮ
Đọc sách: Cuốn sách nhỏ về chú sâu háu ăn
Độ tuổi: 4–5 tuổi | Thời gian: 25–30 phút

I. MỤC TIÊU
1. Kiến thức
- Trẻ nhận biết bìa sách, tên sách, tên tác giả và nội dung chính của cuốn sách tranh.
- Trẻ biết cách cầm sách bằng hai tay, mở từng trang từ phải sang trái và giữ sách sạch đẹp.
2. Kỹ năng
- Trẻ biết giở từng trang sách nhẹ nhàng, quan sát tranh đoán nội dung và chia sẻ cảm nhận có gợi ý của cô khi cần.
- Trẻ tham gia đọc lặp lại cụm từ quen thuộc cùng cô.
3. Phẩm chất
- Yêu thương: Trẻ thể hiện sự yêu quý sách, nâng niu từng trang giấy không làm rách.
- Tôn trọng: Trẻ giữ yên lặng lắng nghe khi cô đọc và nhường góc nhìn cho bạn ngồi cạnh.
- Trung thực: Trẻ nói thật chi tiết mình thích hoặc chưa rõ trong tranh.
- Trách nhiệm: Trẻ gập sách ngay ngắn và đặt đúng giá góc Thư viện sau khi xem xong.
4. Năng lực
- Giao tiếp (nổi bật): Trẻ chia sẻ điều mình thấy trên trang tranh và đọc nối tiếp cùng cô.
- Tự lực (nổi bật): Trẻ tự cầm sách, mở từng trang đúng chiều và tự xem lại trang mình thích.
- Hợp tác (hỗ trợ): Trẻ cùng bạn ngồi cạnh xem chung một cuốn sách tranh.
- Giải quyết vấn đề (hỗ trợ): Trẻ dựa vào chi tiết hình vẽ để đoán điều xảy ra ở trang tiếp theo.
- Thích ứng (hỗ trợ): Trẻ biết điều chỉnh giọng nói nhỏ vừa nghe khi vào hoạt động đọc sách nhóm.

II. CHUẨN BỊ
1. Của cô:
- 1 cuốn sách tranh khổ lớn "Chú sâu háu ăn".
2. Của trẻ:
- 5 cuốn sách tranh cùng loại cho các nhóm nhỏ, thảm ngồi đọc sạch êm.

III. TIẾN HÀNH HOẠT ĐỘNG

Bước 1. Giới thiệu sách
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Hôm nay cô mang đến một cuốn sách rất đẹp. Các con nhìn bìa sách xem trên bìa vẽ gì? | - Có một chú sâu màu xanh ạ.<br>- Có chiếc lá ạ. |
| - Đây là phần bìa trước, dòng chữ to là tên sách, dòng chữ nhỏ bên dưới là tên tác giả. Các con đoán xem cuốn sách kể chuyện gì? | - Chú sâu đi ăn quả ạ.<br>- Chú sâu biến thành bướm ạ. |

Bước 2. Đọc từng trang, hướng dẫn cách cầm, giở sách
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô cầm sách bằng hai tay, đặt gọn trước ngực để cả lớp cùng nhìn. Khi sang trang mới, cô cầm nhẹ góc trên bên phải lật từ từ sang trái để không làm rách giấy nhé. | - Trẻ quan sát cách cô cầm và giở trang. |
| - Bây giờ cô đọc từng trang sách cho các con nghe nhé: [GV bổ sung văn bản đúng bản của trường]. | - Trẻ lắng nghe và nhìn theo tay cô chỉ từng trang tranh. |

Bước 3. Đàm thoại
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Trang tranh nào làm con thấy thích nhất? | - Con thích trang chú sâu ăn nhiều quả ạ.<br>- Con thích trang biến thành con bướm sặc sỡ ạ. |
| - Khi chú sâu ăn quá nhiều thứ, chuyện gì xảy ra với bụng bạn ấy? | - Bạn ấy bị đau bụng ạ. |
| - Con thấy màu sắc cánh bướm ở trang cuối thế nào? | - Rất nhiều màu đẹp ạ. |

Bước 4. Khuyến khích trẻ tham gia, đọc lại
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô đọc lại một lần nữa, đến chỗ đếm số quả các con đọc thật to cùng cô nhé! | - Trẻ hào hứng đọc hòa giọng cùng cô ở các đoạn lặp. |
| - Bây giờ mỗi nhóm 3–4 bạn nhận một cuốn sách, cùng nhau cầm sách đúng cách, giở từng trang nhẹ nhàng và chỉ cho bạn xem trang con thích nhé! | - Trẻ ngồi theo nhóm nhỏ, tự cầm sách, giở từng trang và trò chuyện với bạn. |
| - (Với trẻ giở mạnh tay) Con cầm nhẹ góc giấy như cô thế này nhé, lật chậm thôi kẻo bạn sách bị đau đấy! | - Trẻ điều chỉnh tay lật trang nhẹ nhàng hơn. |
| - Đã đến lúc cất sách rồi, các con khép sách lại và xếp ngay ngắn lên giá Thư viện giúp cô nào! | - Trẻ khép sách và đặt gọn lên giá sách. |`;

const SAMPLE_NT_CHUNG = `LĨNH VỰC: PHÁT TRIỂN NHẬN THỨC
Nhận biết phân biệt: Quả cam – Quả chuối
Độ tuổi: 24–36 tháng | Thời gian: 12–15 phút

I. MỤC TIÊU
1. Kiến thức
- Trẻ nhận biết và gọi đúng tên quả cam, quả chuối.
- Trẻ nhận biết đặc điểm nổi bật bên ngoài: quả cam tròn màu cam/xanh, quả chuối dài màu vàng.
2. Kỹ năng
- Trẻ dùng tay sờ, mũi ngửi, mắt nhìn để phân biệt quả cam và quả chuối với sự gợi ý trực tiếp của cô.
- Trẻ nói được từ/cụm từ ngắn "quả cam tròn", "quả chuối vàng".
3. Phẩm chất
- Yêu thương: Trẻ vui vẻ mời cô và bạn cùng thưởng thức miếng trái cây.
- Tôn trọng: Trẻ lắng nghe cô gọi tên quả và chờ đến lượt chọn quả trong rổ.
- Trung thực: Trẻ lấy đúng loại quả cô yêu cầu khi chơi trò chơi.
- Trách nhiệm: Trẻ bỏ vỏ quả vào đĩa rác sau khi nếm thử.
4. Năng lực
- Giao tiếp (nổi bật): Trẻ gọi tên quả và trả lời câu hỏi ngắn "Đây là gì? Màu gì?".
- Giải quyết vấn đề (nổi bật): Trẻ sờ và nhìn để chọn đúng quả cam hay quả chuối trong túi vải.
- Tự lực (hỗ trợ): Trẻ tự cầm quả quan sát và tự đưa lên mũi ngửi.
- Hợp tác (hỗ trợ): Trẻ cùng bạn xếp quả cam vào rổ đỏ, quả chuối vào rổ vàng.
- Thích ứng (hỗ trợ): Trẻ thực hiện rửa tay sạch trước khi nếm trái cây theo hướng dẫn của cô.

II. CHUẨN BỊ
1. Của cô:
- 2 quả cam tươi và 2 quả chuối chín đã rửa sạch, 1 túi vải bí mật, đĩa đựng múi cam và lát chuối.
- 2 rổ màu đỏ và vàng, khăn lau tay ẩm.
2. Của trẻ:
- Mỗi trẻ 1 quả cam nhựa/thật và 1 quả chuối đồ chơi sạch để thao tác.

III. TIẾN HÀNH HOẠT ĐỘNG

Bước 1. Tạo hứng thú và định hướng khám phá
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô có chiếc túi bí mật này! Đố các con bên trong có gì? | - Quả ạ.<br>- Bóng ạ. |
| - Mời bạn Bống thò tay sờ thử xem quả bên trong tròn hay dài nhé! | - Trẻ thò tay vào túi sờ và nói: "Tròn ạ." |

Bước 2. Cho trẻ quan sát và trải nghiệm
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô lấy ra nhé! Đây là quả gì? | - Quả cam ạ! |
| - Cả lớp nói to cùng cô: "Quả cam"! Con sờ vỏ quả cam xem tròn hay dài? | - Quả cam! Tròn ạ. |
| - Con đưa lên mũi ngửi xem quả cam thơm không nào! | - Trẻ đưa quả cam lên ngửi: "Thơm ạ." |
| - Cô lấy tiếp quả thứ hai trong túi ra nhé! Đây là quả gì? Màu gì? | - Quả chuối ạ.<br>- Màu vàng ạ. |
| - Quả chuối tròn hay dài hả các con? | - Dài ạ. |

Bước 3. Thực hành, khám phá và củng cố
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Bây giờ mỗi con cầm hai quả trước mặt nào! Khi cô nói "Quả cam", con giơ quả cam lên nhé! | - Trẻ giơ quả cam lên và nói: "Quả cam". |
| - Con giơ "Quả chuối" màu vàng lên nào! | - Trẻ giơ quả chuối lên và nói: "Quả chuối". |
| - (Với trẻ giơ nhầm) Con nhìn xem quả trên tay con tròn hay dài nhỉ? Quả dài màu vàng là quả chuối, còn quả tròn đây là quả cam nhé! | - Trẻ nhìn lại và đổi sang đúng quả cô gọi. |

Bước 4. Vận dụng trong tình huống mới
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Mình chơi trò chơi "Giúp cô xếp quả": rổ đỏ đựng quả cam tròn, rổ vàng đựng quả chuối dài. Các con chọn quả đặt vào đúng rổ nhé! | - Trẻ chọn từng quả mang bỏ vào đúng rổ đỏ hoặc rổ vàng. |
| - Bây giờ mình lau tay sạch bằng khăn ẩm rồi nếm thử miếng cam và lát chuối nhé! Nhớ nhai chậm kẻo sặc nha các con. | - Trẻ lau tay và ăn thử, nói vị "ngọt ạ". |

Bước 5. Củng cố, nhận xét và kết thúc hoạt động
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Hôm nay các con vừa khám phá hai quả gì? | - Quả cam, quả chuối ạ. |
| - Ăn trái cây rất tốt cho sức khỏe! Các con cùng cô cất rổ quả gọn gàng nhé. | - Trẻ mang rổ đặt lên bàn giúp cô. |`;

const SAMPLE_MG_KHAM_PHA = `LĨNH VỰC: PHÁT TRIỂN NHẬN THỨC
Khám phá: Vật chìm – Vật nổi
Độ tuổi: 4–5 tuổi | Thời gian: 25–30 phút

I. MỤC TIÊU
1. Kiến thức
- Trẻ nhận biết một số vật nổi trên mặt nước (nắp chai nhựa, lá cây, thìa gỗ) và một số vật chìm xuống đáy (viên sỏi, chìa khóa, thìa inox).
- Trẻ bước đầu giải thích đơn giản vì sao có vật chìm, có vật nổi qua chất liệu và độ nặng nhẹ.
2. Kỹ năng
- Trẻ dự đoán, trực tiếp thả từng vật vào chậu nước, quan sát kết quả và phân loại hai nhóm chìm – nổi có gợi ý của cô khi cần.
- Trẻ biết ghi nhận kết quả thí nghiệm vào bảng 2 cột cùng nhóm nhỏ.
3. Phẩm chất
- Yêu thương: Trẻ chia sẻ khăn lau và nhường vị trí quan sát cho bạn trong nhóm.
- Tôn trọng: Trẻ lắng nghe dự đoán của bạn trước khi thả vật vào nước.
- Trung thực: Trẻ đánh dấu đúng kết quả thực tế nhìn thấy trong chậu nước dù khác dự đoán ban đầu.
- Trách nhiệm: Trẻ lau khô bàn, vớt vật ra khay và thu dọn gọn gàng sau thí nghiệm.
4. Năng lực
- Giải quyết vấn đề (nổi bật): Trẻ đặt dự đoán, tự thử nghiệm và rút ra nhận xét vì sao vật chìm hay nổi.
- Giao tiếp (nổi bật): Trẻ trình bày kết quả nhóm mình khám phá được trước cả lớp bằng câu đầy đủ.
- Hợp tác (hỗ trợ): Trẻ phân công bạn thả vật, bạn ghi bảng trong nhóm 4 trẻ.
- Tự lực (hỗ trợ): Trẻ chủ động xắn tay áo, cầm vật thả nhẹ vào nước.
- Thích ứng (hỗ trợ): Trẻ tuân thủ quy tắc an toàn với nước, không hất nước vào bạn.

II. CHUẨN BỊ
1. Của cô:
- 1 bể kính trong suốt đựng nước sạch, bảng ghi chép 2 cột (Nổi / Chìm).
- Khay vật mẫu: viên sỏi, lá cây, nắp chai nhựa, thìa gỗ, thìa inox, đồng xu.
2. Của trẻ:
- 3 chậu nước trong suốt cho 3 nhóm, mỗi nhóm 1 khay 6 vật giống nhau, 1 bảng phân loại, khăn lau tay.
3. Môi trường/không gian:
- Bàn thí nghiệm phủ khăn thấm nước, sàn khô ráo không trơn trượt.

III. TIẾN HÀNH HOẠT ĐỘNG

Bước 1. Khơi gợi hứng thú và tạo tình huống học tập
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô có một chậu nước trong, một chiếc lá và một viên sỏi. Nếu cô thả cả hai vào nước, các con đoán xem điều gì sẽ xảy ra? | - Viên sỏi rơi xuống đáy ạ.<br>- Chiếc lá nổi trên mặt nước ạ. |
| - Còn nắp chai, thìa gỗ, thìa inox và đồng xu thì sao nhỉ? Mình cùng tự tay làm thí nghiệm để kiểm tra nhé! | - Trẻ hào hứng hướng về bàn thí nghiệm. |

Bước 2. Khám phá và trải nghiệm
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Trước khi thả, các con xắn tay áo lên và nhớ thả vật nhẹ tay để nước không bắn vào mắt bạn hay ướt sàn nhé! | - Trẻ xắn tay áo và ngồi gọn quanh 3 chậu nước. |
| - Từng bạn trong nhóm cầm từng vật lên tay cảm nhận nặng hay nhẹ, đoán xem nổi hay chìm rồi thả nhẹ vào nước và đặt vật đã thử sang đúng ô trên bảng nhé! | - Trẻ lần lượt cầm, cảm nhận, dự đoán, thả từng vật vào nước và quan sát. |
| - (Với trẻ làm đổ nước hoặc còn lúng túng) Không sao đâu, con lấy khăn lau khô ngay cạnh chậu nhé. Giờ con thả chiếc thìa gỗ vào thử xem nó nằm ở trên hay dưới đáy? | - Trẻ lau khô bàn, thả thìa gỗ và reo lên: "Nó nổi cô ơi!" |

Bước 3. Chia sẻ, phân tích và kiến tạo hiểu biết
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Mời nhóm 1 lên cho cả lớp biết những vật nào nổi, những vật nào chìm? | - Vật nổi là lá cây, nắp nhựa, thìa gỗ; vật chìm là sỏi, thìa inox, đồng xu ạ. |
| - Cùng là cái thìa, vì sao thìa gỗ nổi mà thìa inox lại chìm? | - Vì thìa inox nặng hơn ạ.<br>- Vì thìa gỗ làm bằng gỗ nhẹ hơn ạ. |
| - Cô chốt lại từ phát hiện của các con: những vật nhẹ hoặc làm từ gỗ, nhựa rỗng như lá, nắp chai, thìa gỗ sẽ nổi; những vật nặng, đặc bằng đá hay kim loại như sỏi, thìa inox, đồng xu sẽ chìm xuống đáy. | - Trẻ lắng nghe và gật đầu ghi nhớ. |

Bước 4. Vận dụng và mở rộng
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Thử thách nhỏ nhé: viên đất nặn tròn thả vào nước bị chìm. Theo các con, làm cách nào để miếng đất nặn đó nổi được trên mặt nước? | - Con nặn dẹt ra thành cái thuyền ạ.<br>- Con ấn lõm ở giữa như cái bát ạ. |
| - Các nhóm cùng nặn thử thành chiếc thuyền nhỏ rồi thả vào chậu nước xem sao nhé! | - Trẻ nặn thuyền đất nặn và thả thử vào chậu nước. |

Bước 5. Quan sát, đánh giá và điều chỉnh
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Hôm nay con bất ngờ nhất với vật nào khi làm thí nghiệm? | - Con bất ngờ vì đất nặn làm thành thuyền lại nổi được ạ. |
| - Các nhóm cùng vớt đồ dùng ra rổ, lau khô bàn và rửa tay sạch sẽ nhé! | - Trẻ vớt đồ, lau bàn gọn gàng rồi đi rửa tay. |`;

const SAMPLE_MG_TOAN = `LĨNH VỰC: PHÁT TRIỂN NHẬN THỨC
Toán: Đếm đến 5, nhận biết nhóm có 5 đối tượng và chữ số 5
Độ tuổi: 4–5 tuổi | Thời gian: 25–30 phút

I. MỤC TIÊU
1. Kiến thức
- Trẻ đếm đúng đến 5, nhận biết nhóm đồ vật có số lượng 5 và nhận biết chữ số 5.
- Trẻ hiểu mối quan hệ hơn kém trong phạm vi 5 (4 thêm 1 là 5).
2. Kỹ năng
- Trẻ xếp tương ứng 1–1, đếm từ trái sang phải không bỏ sót và chọn đúng thẻ số 5 gắn vào nhóm có 5 đối tượng có gợi ý của cô khi cần.
- Trẻ biết tạo nhóm có số lượng 5 bằng nhiều cách trong trò chơi.
3. Phẩm chất
- Yêu thương: Trẻ vui vẻ giúp bạn đếm lại khi bạn đếm nhầm số lượng.
- Tôn trọng: Trẻ lắng nghe bạn nêu kết quả đếm của mình trước lớp.
- Trung thực: Trẻ đếm đúng số đồ vật thực tế trong rổ, tự sửa khi thiếu hoặc thừa.
- Trách nhiệm: Trẻ xếp lại toàn bộ thẻ hoa, chậu và thẻ số gọn gàng vào rổ sau giờ học.
4. Năng lực
- Giải quyết vấn đề (nổi bật): Trẻ tự tìm cách làm cho nhóm 4 chậu bằng với nhóm 5 bông hoa.
- Giao tiếp (nổi bật): Trẻ đếm to, rõ ràng và nói đủ câu kết quả so sánh hai nhóm.
- Tự lực (hỗ trợ): Trẻ tự xếp đồ dùng trên bảng cá nhân từ trái sang phải.
- Hợp tác (hỗ trợ): Trẻ cùng nhóm tìm đúng 5 đồ vật trong lớp ở trò chơi vận dụng.
- Thích ứng (hỗ trợ): Trẻ nhanh chóng đổi từ thao tác cá nhân sang làm việc nhóm.

II. CHUẨN BỊ
1. Của cô:
- 5 bông hoa, 5 chậu hoa gắn bảng, thẻ số 1 đến 5 khổ lớn.
2. Của trẻ:
- Mỗi trẻ 1 rổ gồm 5 bông hoa, 5 chậu hoa, bộ thẻ số từ 1 đến 5.

III. TIẾN HÀNH HOẠT ĐỘNG

Bước 1. Khơi gợi hứng thú và tạo tình huống học tập
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Lớp mình chuẩn bị trang trí vườn hoa đón mùa xuân. Cô có rất nhiều bông hoa và chậu hoa trong rổ. Các con đếm nhanh xem trên bàn cô có mấy bình tưới nước nhé! | - Một, hai, ba, bốn... 4 bình tưới ạ. |
| - Hôm nay mình cùng xếp hoa vào chậu và khám phá một con số mới lớn hơn số 4 nhé! | - Vâng ạ! |

Bước 2. Khám phá và trải nghiệm
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Các con lấy hết số bông hoa trong rổ xếp thành một hàng ngang từ trái sang phải nào! | - Trẻ xếp 5 bông hoa thành hàng ngang trên bảng. |
| - Giờ con lấy 4 cái chậu xếp ngay bên dưới, mỗi bông hoa một cái chậu nhé! | - Trẻ xếp tương ứng 1–1 gồm 4 chậu hoa dưới 4 bông hoa. |
| - Các con nhìn hai hàng hoa và chậu xem chúng có bằng nhau không? Nhóm nào nhiều hơn, nhiều hơn mấy? | - Không bằng nhau ạ.<br>- Nhóm hoa nhiều hơn, nhiều hơn 1 ạ. |
| - Muốn số chậu bằng số hoa, theo các con mình làm cách nào? | - Thêm 1 cái chậu nữa ạ.<br>- Bớt 1 bông hoa ạ. |
| - Mình chọn cách thêm 1 cái chậu nữa để bông hoa nào cũng có chậu nhé! 4 chậu thêm 1 chậu là mấy chậu? | - 4 thêm 1 là 5 chậu ạ. |

Bước 3. Chia sẻ, phân tích và kiến tạo hiểu biết
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cả lớp cùng chỉ tay đếm số bông hoa và số chậu từ trái sang phải nào! | - 1, 2, 3, 4, 5, tất cả là 5 bông hoa; 1, 2, 3, 4, 5, tất cả là 5 chậu hoa ạ. |
| - Cô giơ thẻ số 5 lên: "Để chỉ nhóm có số lượng 5, ta dùng thẻ chữ số 5. Cả lớp đọc to cùng cô: Số 5!" | - Số 5! Số 5! |
| - Con nhìn xem chữ số 5 gồm những nét nào? | - Có nét ngang ở trên, nét thẳng đứng và nét cong hở trái ạ. |
| - Các con chọn thẻ số 5 đặt cạnh nhóm hoa và nhóm chậu của mình nhé! | - Trẻ chọn đúng thẻ số 5 đặt bên phải hai hàng. |
| - (Với trẻ đếm nhầm nhảy cóc) Con đặt ngón trỏ chạm vào từng bông hoa rồi mới nói số nhé: 1... 2... 3... 4... 5. Đúng rồi! | - Trẻ chạm tay từng bông hoa đếm lại chính xác đến 5. |

Bước 4. Vận dụng và mở rộng
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Trò chơi "Siêu thị số 5": 3 nhóm đi quanh lớp tìm đúng 5 đồ chơi cùng loại bỏ vào giỏ gắn thẻ số 5 trong 1 bản nhạc nhé! Nhớ đi nhẹ không xô bạn. | - Trẻ chạy nhẹ theo nhóm, cùng đếm đủ 5 khối gỗ/5 quả bóng bỏ vào giỏ. |
| - Nào, mình cùng kiểm tra giỏ của 3 nhóm xem nhóm nào chọn đúng 5 nhé! | - Cả lớp cùng đếm to kiểm tra từng giỏ. |

Bước 5. Quan sát, đánh giá và điều chỉnh
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Hôm nay các con học đếm đến mấy và làm quen chữ số nào? | - Đếm đến 5 và số 5 ạ. |
| - Trên bàn tay con có mấy ngón tay? Cả lớp giơ 5 ngón tay vẫy chào rồi cất đồ dùng gọn vào rổ nhé! | - 5 ngón tay ạ! Trẻ giơ tay và cất đồ dùng vào rổ. |`;

const SAMPLE_MG_TCXH = `LĨNH VỰC: PHÁT TRIỂN TÌNH CẢM VÀ KỸ NĂNG XÃ HỘI
Tình cảm – xã hội: Bé biết nói lời cảm ơn và xin lỗi
Độ tuổi: 4–5 tuổi | Thời gian: 25–30 phút

I. MỤC TIÊU
1. Kiến thức
- Trẻ nhận biết các tình huống cần nói lời cảm ơn (khi nhận quà, được giúp đỡ) và lời xin lỗi (khi lỡ làm đau bạn, làm hỏng hoặc rơi đồ của bạn).
- Trẻ hiểu rằng nói lời cảm ơn, xin lỗi chân thành giúp mọi người vui vẻ, hòa thuận hơn.
2. Kỹ năng
- Trẻ chủ động nói trọn câu lời cảm ơn, xin lỗi với thái độ lễ phép, mắt nhìn người đối diện trong tình huống quen thuộc, có gợi ý của cô khi cần.
- Trẻ biết đóng vai xử lý tình huống cùng bạn theo nhóm nhỏ.
3. Phẩm chất
- Yêu thương: Trẻ quan tâm, an ủi bạn khi lỡ làm bạn đau.
- Tôn trọng: Trẻ biết nhìn thẳng, cúi nhẹ đầu lễ phép khi nói lời cảm ơn hoặc xin lỗi.
- Trung thực: Trẻ dũng cảm nhận lỗi khi mình làm sai, không đổ lỗi cho bạn khác.
- Trách nhiệm: Trẻ biết nhặt lại đồ chơi cho bạn sau khi nói lời xin lỗi.
4. Năng lực
- Giao tiếp (nổi bật): Trẻ nói rõ ràng, lễ phép lời cảm ơn, xin lỗi phù hợp với người lớn và bạn bè.
- Hợp tác (nổi bật): Trẻ phối hợp đóng vai xử lý tình huống tự nhiên cùng bạn trong nhóm.
- Giải quyết vấn đề (hỗ trợ): Trẻ chọn đúng cách ứng xử khi xảy ra va chạm nhỏ lúc chơi.
- Tự lực (hỗ trợ): Trẻ tự nhớ nói cảm ơn khi nhận khăn, nước hoặc đồ dùng.
- Thích ứng (hỗ trợ): Trẻ bình tĩnh nhận lỗi và hòa giải thay vì khóc hay cãi nhau.

II. CHUẨN BỊ
1. Của cô:
- 2 bạn rối tay Gấu con và Thỏ con.
- 3 thẻ tranh tình huống: bạn nhặt giúp bút màu, vô tình làm đổ tháp gỗ của bạn, nhận bánh từ bà.
2. Của trẻ:
- Không gian thoáng để các nhóm đóng vai, 3 bộ khối gỗ nhỏ và hộp bút màu.

III. TIẾN HÀNH HOẠT ĐỘNG

Bước 1. Khởi động – Kết nối trải nghiệm
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Sáng nay có bạn nào được bạn khác giúp lấy dép hay đưa đồ chơi chưa? Lúc đó con nói gì với bạn? | - Con nói "Cảm ơn bạn" ạ. |
| - Thế nếu lỡ tay làm rơi hộp bút của bạn xuống sàn, con sẽ nói gì? | - Con nói "Tớ xin lỗi bạn" ạ. |
| - Hai câu nói nhỏ ấy giống như phép màu làm ai cũng thấy vui đấy! Hôm nay mình cùng thực hành nói lời cảm ơn và xin lỗi nhé! | - Vâng ạ! |

Bước 2. Trải nghiệm – Khám phá
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Các con xem vở kịch ngắn nhé: Gấu con chạy nhanh va phải Thỏ con làm rơi giỏ cà rốt. Gấu con đứng im không nói gì. Thỏ con buồn bã ôm giỏ. | - Trẻ chăm chú theo dõi rối tay. |
| - Thỏ con đang cảm thấy thế nào? Vì sao? | - Thỏ con buồn và đau ạ.<br>- Vì Gấu con không xin lỗi ạ. |
| - Nếu là Gấu con, con sẽ nói và làm gì để Thỏ con hết buồn? | - Con nói "Tớ xin lỗi bạn, bạn có đau không?" ạ.<br>- Con nhặt cà rốt giúp bạn ạ. |
| - Còn khi Thỏ con được Gấu con nhặt giúp cà rốt, Thỏ con nên nói gì? | - "Cảm ơn bạn Gấu nhé!" ạ. |

Bước 3. Thực hành
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Bây giờ mình chia 3 nhóm, mỗi nhóm bốc một thẻ tranh tình huống và cùng đóng vai xử lý trong 4 phút nhé! | - Trẻ chia 3 nhóm, nhận tranh và phân vai tập nói. |
| - (Với trẻ nói nhỏ còn ngại) Con nhìn vào mắt bạn và nói to hơn một chút nhé: "Tớ xin lỗi cậu, để tớ xếp lại tháp cùng cậu nhé!" | - Trẻ nhìn bạn và nói lại trọn câu rõ ràng hơn. |
| - Mời từng nhóm lên diễn tình huống của mình cho cả lớp cùng xem nào! | - Từng nhóm lần lượt đóng vai, nói lời cảm ơn, xin lỗi kèm hành động cụ thể. |

Bước 4. Vận dụng trong thực tiễn
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô phát cho mỗi bạn một chiếc kẹo giấy đồ chơi để chơi trò "Trao quà yêu thương": con tặng bạn một món quà nhỏ hoặc nhờ bạn cầm giúp đồ, rồi nói lời cảm ơn thật chân thành nhé! | - Trẻ thực hành trao – nhận đồ dùng bằng hai tay và nói lời cảm ơn vui vẻ. |

Bước 5. Chia sẻ – Đánh giá
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Khi được bạn nói lời cảm ơn hoặc xin lỗi, con thấy trong lòng thế nào? | - Con thấy rất vui ạ.<br>- Con không giận bạn nữa ạ. |
| - Hôm nay cô khen cả lớp đã nói rất chân thành và lễ phép. Chiều về nhà mình nhớ nói cảm ơn ông bà, bố mẹ khi được giúp nhé! | - Vâng ạ! Trẻ cất đồ dùng gọn gàng cùng cô. |`;

const SAMPLE_TAO_HINH = `LĨNH VỰC: PHÁT TRIỂN THẨM MỸ
Tạo hình (Vẽ): Vẽ bông hoa mùa xuân
Độ tuổi: 4–5 tuổi | Thời gian: 25–30 phút

I. MỤC TIÊU
1. Kiến thức
- Trẻ nhận biết các bộ phận cơ bản của bông hoa (nhụy, cánh hoa, cành, lá) và sự đa dạng về hình dáng, màu sắc hoa mùa xuân.
- Trẻ biết có thể phối hợp nhiều chất liệu và nét vẽ khác nhau để tạo bức tranh hoa theo ý thích.
2. Kỹ năng
- Trẻ cầm bút đúng cách, vẽ các nét cong, nét thẳng, tô màu đều và bố cục cân đối trên giấy có gợi ý của cô khi cần.
- Trẻ biết giới thiệu ý tưởng bức tranh của mình trước cô và bạn.
3. Phẩm chất
- Yêu thương: Trẻ thể hiện tình yêu thiên nhiên và trân trọng sản phẩm của mình cũng như của bạn.
- Tôn trọng: Trẻ giữ im lặng nghe bạn giới thiệu bức tranh, không vẽ bậy sang giấy bạn.
- Trung thực: Trẻ tự vẽ theo ý tưởng của chính mình.
- Trách nhiệm: Trẻ cất bút sáp, kéo, khay màu và lau sạch tay sau khi hoàn thành bức tranh.
4. Năng lực
- Giải quyết vấn đề (nổi bật): Trẻ tự chọn hình dáng cánh hoa, màu sắc và thêm chi tiết nền (mặt trời, bướm, cỏ) theo ý tưởng riêng.
- Tự lực (nổi bật): Trẻ tự chọn nguyên vật liệu ở bàn mở và hoàn thành bức tranh của mình.
- Giao tiếp (hỗ trợ): Trẻ đặt tên và kể về bức tranh hoa của mình cho bạn nghe.
- Hợp tác (hỗ trợ): Trẻ chia sẻ hộp màu và khung trưng bày chung với bạn cùng bàn.
- Thích ứng (hỗ trợ): Trẻ biết đổi nét hoặc thêm chi tiết sáng tạo khi lỡ vẽ lệch một nét.

II. CHUẨN BỊ
1. Của cô:
- 1 bình hoa tươi nhiều màu (hoa cúc, hoa đồng tiền) và 3 bức ảnh hoa mùa xuân ngoài tự nhiên (không dùng tranh mẫu bắt trẻ chép giống hệt).
- Giá trưng bày sản phẩm, nhạc không lời êm dịu.
2. Của trẻ:
- Giấy vẽ A4, giấy màu, bút sáp, màu nước, tăm bông, khăn lau tay đặt ở bàn nguyên vật liệu mở.

III. TIẾN HÀNH HOẠT ĐỘNG

Bước 1. Khởi động – Tạo tình huống
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Các con nhìn xem cô mang gì vào lớp hôm nay? (Cô đặt bình hoa tươi giữa vòng tròn) | - Bình hoa tươi ạ!<br>- Hoa cúc màu vàng, hoa hồng màu đỏ ạ. |
| - Lớp mình sắp mở "Triển lãm Vườn hoa mùa xuân". Các con có muốn tự tạo những bức tranh hoa thật riêng của mình để trưng bày không? | - Có ạ! |

Bước 2. Khám phá – Trải nghiệm
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Các con lại gần quan sát và chạm nhẹ vào cánh hoa nhé! Nhớ nâng niu không ngắt cánh hoa. Bông hoa có những bộ phận nào? | - Có nhụy ở giữa, nhiều cánh hoa, cành và lá ạ. |
| - Cánh hoa cúc và cánh hoa đồng tiền có giống nhau không? | - Cánh hoa cúc nhỏ dài, cánh hoa kia tròn to hơn ạ. |
| - Nếu vẽ bông hoa trên giấy, con định vẽ bông hoa có cánh tròn, cánh dài hay nhiều lớp cánh? Con sẽ dùng màu gì? | - Con vẽ hoa cánh tròn màu đỏ, thêm ông mặt trời ạ.<br>- Con dùng tăm bông chấm thêm hoa nhỏ màu tím ạ. |

Bước 3. Chia sẻ
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Mời 2 bạn chia sẻ ý tưởng bức tranh mình sắp làm cho cả lớp nghe nhé! | - Hai trẻ nói ý tưởng bố cục và chất liệu mình chọn. |
| - Mình có rất nhiều cách vẽ hoa đẹp, mỗi bạn vẽ theo ý thích riêng, không cần giống nhau nhé! Khi dùng bút và màu nước các con nhớ không đưa bút lên miệng. | - Trẻ lắng nghe và chọn chỗ ngồi. |

Bước 4. Vận dụng – Mở rộng
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Mời các con tự chọn giấy, bút sáp hoặc màu nước ở bàn nguyên vật liệu để thực hiện bức tranh "Vườn hoa mùa xuân" nhé! | - Trẻ tự chọn đồ dùng và say sưa vẽ, chấm màu tạo bức tranh hoa. |
| - (Với trẻ còn lúng túng chưa bắt đầu) Con muốn bông hoa của con nằm ở giữa tờ giấy hay ở góc? Mình thử vẽ một chấm tròn làm nhụy trước xem nhé! | - Trẻ vẽ nhụy hoa trước rồi tự tin vẽ thêm cánh hoa xung quanh. |
| - Các bạn vẽ xong rồi có thể thêm cỏ, bướm hoặc mây cho bức tranh sinh động hơn rồi mang lên giá trưng bày nhé! | - Trẻ hoàn thiện bức tranh và kẹp lên giá trưng bày. |

Bước 5. Đánh giá – Điều chỉnh
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Mời cả lớp đi tham quan "Triển lãm Vườn hoa mùa xuân"! Con thích bức tranh nào? Con thấy bạn ấy vẽ điều gì thú vị? | - Con thích tranh bạn Na vì có rất nhiều bông hoa màu sắc ạ.<br>- Con thích tranh bạn Bi vì có chú bướm đang bay ạ. |
| - Mời tác giả bạn Na kể về bức tranh của mình nào! Cô khen tất cả các con đều sáng tạo rất riêng và chăm chú hoàn thành bài. Mình cùng cất bút màu, lau tay sạch nhé! | - Trẻ giới thiệu tranh của mình, sau đó thu dọn đồ dùng gọn gàng. |`;

const SAMPLE_AM_NHAC = `LĨNH VỰC: PHÁT TRIỂN THẨM MỸ
DH: Em yêu cây xanh
NH: Lý cây xanh
TC: Tai ai tinh
Độ tuổi: 4–5 tuổi | Thời gian: 25–30 phút

I. MỤC TIÊU
1. Kiến thức
- Trẻ nhớ tên bài hát "Em yêu cây xanh", tên tác giả và cảm nhận giai điệu vui tươi, nhí nhảnh của bài hát.
- Trẻ biết lắng nghe làn điệu dân ca Nam Bộ "Lý cây xanh" và hiểu luật chơi trò chơi âm nhạc "Tai ai tinh".
2. Kỹ năng
- Trẻ hát rõ lời, đúng giai điệu bài "Em yêu cây xanh" theo tổ, nhóm, cá nhân có gợi ý của cô khi cần.
- Trẻ lắng nghe, nhận ra âm thanh nhạc cụ và gõ đệm theo nhịp vui vẻ.
3. Phẩm chất
- Yêu thương: Trẻ thể hiện tình cảm yêu cây xanh qua giọng hát tươi vui và ánh mắt rạng rỡ.
- Tôn trọng: Trẻ giữ yên lặng thưởng thức khi cô hát bài nghe hát và khi bạn biểu diễn.
- Trung thực: Trẻ bịt mắt đúng quy định khi chơi trò chơi "Tai ai tinh".
- Trách nhiệm: Trẻ cất xắc xô, phách tre gọn gàng vào rổ sau giờ học.
4. Năng lực
- Giao tiếp (nổi bật): Trẻ hát rõ lời, tự tin biểu diễn và nói lên cảm xúc khi nghe giai điệu bài hát.
- Hợp tác (nổi bật): Trẻ hát hòa giọng đều nhịp theo tổ, nhóm nhỏ và chơi trò chơi cùng bạn.
- Tự lực (hỗ trợ): Trẻ mạnh dạn xung phong lên biểu diễn cá nhân trước lớp.
- Giải quyết vấn đề (hỗ trợ): Trẻ lắng nghe phân biệt âm thanh của từng loại nhạc cụ khi bịt mắt.
- Thích ứng (hỗ trợ): Trẻ thay đổi sắc thái vận động nhẹ nhàng hay sôi nổi theo tốc độ bản nhạc.

II. CHUẨN BỊ
1. Của cô:
- Nhạc đệm bài "Em yêu cây xanh" và dân ca "Lý cây xanh".
- Nhạc cụ: phách tre, xắc xô, trống lắc, khăn bịt mắt sạch.
2. Của trẻ:
- Mỗi trẻ 1 cặp phách tre hoặc xắc xô nhỏ, ghế ngồi hình chữ U.

III. TIẾN HÀNH HOẠT ĐỘNG

Bước 1. Khởi động – Tạo tình huống
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cô đố cả lớp nhé: ngoài sân trường mình có gì tỏa bóng mát và có nhiều chim đến hót? | - Cây xanh ạ! |
| - Các con có thích trồng và chăm sóc cây xanh không? Hôm nay mình cùng đến với một bài hát rất vui về cây xanh nhé! | - Có ạ! |

Bước 2. Khám phá – Cảm nhận âm nhạc
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Mời các con nghe cô hát bài "Em yêu cây xanh" của nhạc sĩ Hoàng Văn Yến nhé: [GV bổ sung văn bản đúng bản của trường]. | - Trẻ lắng nghe cô hát mộc lần 1. |
| - Giai điệu bài hát nghe vui tươi hay buồn? Bài hát nhắc tới điều gì? | - Nghe rất vui ạ.<br>- Nhắc trồng nhiều cây xanh cho chim hót trên cành ạ. |
| - Cô hát lại lần 2 kết hợp giai điệu nhạc đệm và động tác nhún nhảy, các con có thể đung đưa theo nhạc nhé! [GV bổ sung văn bản đúng bản của trường]. | - Trẻ đung đưa, vỗ tay nhẹ theo nhịp cô hát. |

Bước 3. Thực hành, thể hiện
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Cả lớp mình cùng hát trọn bài "Em yêu cây xanh" với cô hai lần nhé! | - Cả lớp hát hòa giọng cùng cô. |
| - Bây giờ tổ Chim Sâu hát trước, tổ Bướm Vàng hát tiếp theo nhé! | - Từng tổ đứng lên hát vui vẻ, rõ lời. |
| - Mời một nhóm bạn trai, một nhóm bạn gái và bạn nào muốn lên hát đơn ca với micro nào! | - Các nhóm và cá nhân trẻ tự tin lên hát trước lớp. |
| - (Với trẻ còn rụt rè hoặc hát lệch nhịp) Cô cầm tay con cùng hát câu này chậm hơn một chút nhé, con hát vui lên nào! | - Trẻ tự tin hát theo nhịp cùng cô. |

Bước 4. Vận dụng – Sáng tạo, biểu diễn, trò chơi âm nhạc
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Bây giờ các con ngồi nghe cô hát tặng làn điệu dân ca Nam Bộ "Lý cây xanh" thật ngọt ngào nhé: [GV bổ sung văn bản đúng bản của trường]. | - Trẻ ngồi lắng nghe, đung đưa nhẹ theo làn điệu dân ca. |
| - Tiếp theo mình chơi trò chơi "Tai ai tinh". Một bạn đứng lên trên bịt mắt nhẹ bằng khăn; một bạn bên dưới gõ phách tre, trống lắc hoặc xắc xô. Bạn bịt mắt đoán xem đó là âm thanh nhạc cụ nào nhé! | - Trẻ lắng nghe cách chơi và luật chơi. |
| - Mời bạn An lên đoán trước nào! Cả lớp giữ yên lặng để bạn nghe thật rõ nhé. | - Trẻ bịt mắt lắng nghe và đoán đúng tên nhạc cụ, cả lớp vỗ tay. |

Bước 5. Đánh giá – Điều chỉnh
| Hoạt động của cô | Hoạt động của trẻ |
|---|---|
| - Hôm nay các con thấy thích nhất phần hát cùng bạn, nghe cô hát dân ca hay chơi "Tai ai tinh"? | - Con thích chơi "Tai ai tinh" ạ.<br>- Con thích hát bài "Em yêu cây xanh" ạ. |
| - Cô khen các con hôm nay hát rất tự tin và vui vẻ. Mình cùng cất nhạc cụ vào rổ gọn gàng nhé! | - Trẻ xếp phách tre, xắc xô vào rổ giúp cô. |`;

export const ACTIVITY_OPTIONS: ActivityOption[] = [
  // ===== PHÁT TRIỂN THỂ CHẤT =====
  {
    id: 'nt-the-chat-vdcb',
    label: 'Vận động cơ bản + Trò chơi vận động',
    field: 'phat-trien-the-chat',
    ages: ['18-24-thang', '24-36-thang'],
    needsWorkText: false,
    headerFormatHint: 'VĐCB: [tên vận động] / TC: [tên trò chơi nếu có]',
    lessonNamePlaceholder: 'Bò trong đường hẹp. TC: Bóng tròn to',
    themePlaceholder: 'Đồ chơi của bé',
    steps: ['Bước 1. Khởi động', 'Bước 2. Trọng động', 'Bước 3. Hồi tĩnh'],
    bangBBlock: `Nhà trẻ – Thể chất (3 bước bắt buộc):
- Bước 1. Khởi động
- Bước 2. Trọng động (gồm: bài tập phát triển chung ngắn; vận động cơ bản – mỗi trẻ tập tối thiểu 2–3 lần; trò chơi vận động luật đơn giản)
- Bước 3. Hồi tĩnh
Nguyên tắc: Chơi để tập, không áp lực thành tích, câu nói rất ngắn và an toàn tuyệt đối.`,
    sampleLessonMarkdown: SAMPLE_NT_THE_CHAT,
  },
  {
    id: 'nt-the-chat-vdt',
    label: 'Vận động tinh',
    field: 'phat-trien-the-chat',
    ages: ['18-24-thang', '24-36-thang'],
    needsWorkText: false,
    headerFormatHint: 'Vận động tinh: [tên bài]',
    lessonNamePlaceholder: 'Xếp chồng 3–4 khối gỗ',
    themePlaceholder: 'Đồ dùng, đồ chơi của bé',
    steps: ['Bước 1. Khởi động', 'Bước 2. Trọng động', 'Bước 3. Hồi tĩnh'],
    bangBBlock: `Nhà trẻ – Thể chất / Vận động tinh (3 bước bắt buộc):
- Bước 1. Khởi động (khởi động cổ tay, bàn tay, ngón tay nhẹ nhàng theo nhịp)
- Bước 2. Trọng động (cô làm mẫu chậm, trẻ trực tiếp cầm – đặt – xếp/xâu với vật kích thước an toàn, mỗi trẻ thực hiện 2–3 lần, chơi trò chơi nhỏ củng cố)
- Bước 3. Hồi tĩnh (thả lỏng ngón tay, khen ngợi và cất đồ dùng).`,
    sampleLessonMarkdown: SAMPLE_NT_THE_CHAT,
  },
  {
    id: 'mg-the-chat-vdcb',
    label: 'Vận động cơ bản + Trò chơi vận động',
    field: 'phat-trien-the-chat',
    ages: ['3-4-tuoi', '4-5-tuoi', '5-6-tuoi'],
    needsWorkText: false,
    headerFormatHint: 'VĐCB: [tên vận động] / TC: [tên trò chơi]',
    lessonNamePlaceholder: 'Bò bằng bàn tay, bàn chân 3–4m. TC: Kéo cưa lừa xẻ',
    themePlaceholder: 'Bản thân',
    steps: [
      'Bước 1. Khởi động – Tạo tình huống học tập',
      'Bước 2. Khám phá – Trải nghiệm nhiệm vụ vận động',
      'Bước 3. Chia sẻ – Hình thành cách thực hiện',
      'Bước 4. Thực hành – Vận dụng',
      'Bước 5. Chia sẻ – Đánh giá và hồi tĩnh',
    ],
    bangBBlock: `Mẫu giáo – Thể chất (vận động cơ bản + trò chơi vận động, 5 bước bắt buộc):
- Bước 1. Khởi động – Tạo tình huống học tập (đi/chạy các kiểu, bài tập phát triển chung và tạo tình huống dẫn vào nhiệm vụ; chưa nêu ngay tên bài tập)
- Bước 2. Khám phá – Trải nghiệm nhiệm vụ vận động (trẻ tự thử nhiều cách, cô KHÔNG làm mẫu ngay)
- Bước 3. Chia sẻ – Hình thành cách thực hiện (trẻ chia sẻ cách làm, cô khái quát rồi mới làm mẫu chuẩn hóa kỹ thuật)
- Bước 4. Thực hành – Vận dụng (có nhiều mức thử thách cho trẻ chọn, sửa sai nhẹ nhàng, kết hợp trò chơi vận động có cách chơi, luật chơi, kiểm tra an toàn)
- Bước 5. Chia sẻ – Đánh giá và hồi tĩnh (trẻ tự đánh giá, nhận xét bạn và đi nhẹ thả lỏng).`,
    sampleLessonMarkdown: SAMPLE_MG_THE_CHAT,
  },
  {
    id: 'mg-the-chat-vdt',
    label: 'Vận động tinh',
    field: 'phat-trien-the-chat',
    ages: ['3-4-tuoi', '4-5-tuoi', '5-6-tuoi'],
    needsWorkText: false,
    headerFormatHint: 'Vận động tinh: [tên bài]',
    lessonNamePlaceholder: 'Xếp nhà cho thỏ',
    themePlaceholder: 'Gia đình',
    steps: [
      'Bước 1. Khởi động – Tạo tình huống học tập',
      'Bước 2. Khám phá – Trải nghiệm nhiệm vụ vận động',
      'Bước 3. Chia sẻ – Hình thành cách thực hiện',
      'Bước 4. Thực hành – Vận dụng',
      'Bước 5. Chia sẻ – Đánh giá và hồi tĩnh',
    ],
    bangBBlock: `Mẫu giáo – Thể chất / Vận động tinh (5 bước bắt buộc):
- Bước 1. Khởi động – Tạo tình huống học tập (khởi động khớp tay, ngón tay và tạo tình huống gần gũi)
- Bước 2. Khám phá – Trải nghiệm nhiệm vụ vận động (trẻ tự thử thao tác với đồ dùng an toàn, cô không làm mẫu ngay)
- Bước 3. Chia sẻ – Hình thành cách thực hiện (trẻ chia sẻ cách cầm, xoay, đặt/xâu, cô chuẩn hóa thao tác)
- Bước 4. Thực hành – Vận dụng (trẻ luyện tập theo mức độ phù hợp, kết hợp trò chơi vận động tinh an toàn)
- Bước 5. Chia sẻ – Đánh giá và hồi tĩnh (trẻ nhận xét sản phẩm/quá trình và thả lỏng đôi tay).`,
    sampleLessonMarkdown: SAMPLE_MG_THE_CHAT,
  },

  // ===== NGÔN NGỮ =====
  {
    id: 'nt-nhan-biet-tap-noi',
    label: 'Nhận biết tập nói',
    field: 'ngon-ngu',
    ages: ['18-24-thang', '24-36-thang'],
    needsWorkText: false,
    headerFormatHint: 'Nhận biết tập nói: [tên bài]',
    lessonNamePlaceholder: 'Con gà trống – Con vịt',
    themePlaceholder: 'Những con vật đáng yêu',
    steps: [
      'Bước 1. Tạo hứng thú và định hướng khám phá',
      'Bước 2. Cho trẻ quan sát và trải nghiệm',
      'Bước 3. Thực hành, khám phá và củng cố',
      'Bước 4. Vận dụng trong tình huống mới',
      'Bước 5. Củng cố, nhận xét và kết thúc hoạt động',
    ],
    bangBBlock: `Nhà trẻ – Nhận biết tập nói (5 bước bắt buộc):
- Bước 1. Tạo hứng thú và định hướng khám phá (đồ vật thật, con rối, âm thanh ngắn gọn trực quan)
- Bước 2. Cho trẻ quan sát và trải nghiệm (nhìn, nghe, sờ; câu hỏi rất ngắn: Đây là gì? Kêu thế nào?; trẻ nhắc lại từ/cụm từ ngắn cùng cô)
- Bước 3. Thực hành, khám phá và củng cố (gọi tên theo lớp, nhóm, cá nhân; sửa phát âm nhẹ nhàng)
- Bước 4. Vận dụng trong tình huống mới (trò chơi tìm đồ vật/con vật và gọi tên)
- Bước 5. Củng cố, nhận xét và kết thúc hoạt động.`,
    sampleLessonMarkdown: SAMPLE_NT_CHUNG,
  },
  {
    id: 'nt-doc-tho',
    label: 'Đọc thơ / Đồng dao',
    field: 'ngon-ngu',
    ages: ['18-24-thang', '24-36-thang'],
    needsWorkText: true,
    headerFormatHint: 'Đọc thơ: [tên bài]',
    lessonNamePlaceholder: 'Chi chi chành chành',
    themePlaceholder: 'Bé và các bạn',
    steps: [
      'Bước 1. Tạo hứng thú và định hướng',
      'Bước 2. Cô đọc thơ diễn cảm',
      'Bước 3. Trò chuyện ngắn và đọc thơ cùng cô',
      'Bước 4. Vận dụng qua chơi',
      'Bước 5. Củng cố, nhận xét và kết thúc',
    ],
    bangBBlock: `Nhà trẻ – Đọc thơ / Đồng dao (5 bước bắt buộc):
- Bước 1. Tạo hứng thú và định hướng
- Bước 2. Cô đọc thơ diễn cảm (dựa vào nhịp điệu, vần điệu, kết hợp tranh/cử chỉ; ĐỌC chứ không kể; không tự sáng tác hay đổi lời)
- Bước 3. Trò chuyện ngắn và đọc thơ cùng cô (câu hỏi rất ngắn, trẻ đọc lặp lại theo khả năng)
- Bước 4. Vận dụng qua chơi (vận động hoặc trò chơi dân gian gắn với bài thơ)
- Bước 5. Củng cố, nhận xét và kết thúc.`,
    sampleLessonMarkdown: SAMPLE_MG_THO,
  },
  {
    id: 'nt-ke-chuyen',
    label: 'Nghe kể chuyện',
    field: 'ngon-ngu',
    ages: ['18-24-thang', '24-36-thang'],
    needsWorkText: true,
    headerFormatHint: 'Truyện: [tên truyện]',
    lessonNamePlaceholder: 'Đôi bạn nhỏ',
    themePlaceholder: 'Động vật gần gũi',
    steps: [
      'Bước 1. Khởi động',
      'Bước 2. Giới thiệu câu chuyện',
      'Bước 3. Cô kể diễn cảm',
      'Bước 4. Đàm thoại về câu chuyện',
      'Bước 5. Củng cố bằng trò chơi',
    ],
    bangBBlock: `Nhà trẻ – Nghe kể chuyện ngắn (5 bước bắt buộc):
- Bước 1. Khởi động (trực quan với rối tay hoặc con vật)
- Bước 2. Giới thiệu câu chuyện (ngắn gọn)
- Bước 3. Cô kể diễn cảm (KỂ, không đọc; lần 1 bằng lời kết hợp cử chỉ, lần 2 kèm rối/tranh; không tự sáng tác lời nếu chưa có văn bản)
- Bước 4. Đàm thoại về câu chuyện (câu hỏi rất ngắn về tên nhân vật, tiếng kêu)
- Bước 5. Củng cố bằng trò chơi đơn giản.`,
    sampleLessonMarkdown: SAMPLE_MG_TRUYEN,
  },
  {
    id: 'mg-tho',
    label: 'Thơ / Ca dao / Đồng dao',
    field: 'ngon-ngu',
    ages: ['3-4-tuoi', '4-5-tuoi', '5-6-tuoi'],
    needsWorkText: true,
    headerFormatHint: 'Thơ: [tên bài thơ]',
    lessonNamePlaceholder: 'Yêu mẹ',
    themePlaceholder: 'Gia đình',
    steps: [
      'Bước 1. Khởi động',
      'Bước 2. Giới thiệu bài thơ, tác giả',
      'Bước 3. Cô đọc diễn cảm',
      'Bước 4. Đàm thoại về bài thơ',
      'Bước 5. Hướng dẫn trẻ đọc thuộc, diễn cảm',
    ],
    bangBBlock: `Mẫu giáo – Thơ / Ca dao / Đồng dao (5 bước bắt buộc):
- Bước 1. Khởi động
- Bước 2. Giới thiệu bài thơ, tác giả
- Bước 3. Cô đọc diễn cảm (THƠ thì ĐỌC, không kể; lần 1 đọc diễn cảm không giải thích; lần 2 kèm tranh/slide)
- Bước 4. Đàm thoại về bài thơ (chỉ giải thích từ khó thực sự có trong văn bản)
- Bước 5. Hướng dẫn trẻ đọc thuộc, diễn cảm (cô và trẻ đọc từ đầu đến cuối, KHÔNG dạy từng câu; đa dạng tổ/nhóm/cá nhân/to–nhỏ/nối tiếp; trẻ đọc sai thì cô đọc lại cả câu, không tách từ ra sửa).`,
    sampleLessonMarkdown: SAMPLE_MG_THO,
  },
  {
    id: 'mg-truyen',
    label: 'Truyện (Nghe kể)',
    field: 'ngon-ngu',
    ages: ['3-4-tuoi', '4-5-tuoi', '5-6-tuoi'],
    needsWorkText: true,
    headerFormatHint: 'Truyện: [tên truyện]',
    lessonNamePlaceholder: 'Thỏ con không vâng lời',
    themePlaceholder: 'Thế giới động vật',
    steps: [
      'Bước 1. Khởi động',
      'Bước 2. Giới thiệu câu chuyện',
      'Bước 3. Cô kể diễn cảm',
      'Bước 4. Đàm thoại về câu chuyện',
      'Bước 5. Củng cố bằng trò chơi',
    ],
    bangBBlock: `Mẫu giáo – Truyện: nghe kể (5 bước bắt buộc):
- Bước 1. Khởi động
- Bước 2. Giới thiệu câu chuyện
- Bước 3. Cô kể diễn cảm (TRUYỆN thì KỂ, không đọc; lần 1 kể diễn cảm bằng lời; lần 2 kèm tranh/rối/mô hình)
- Bước 4. Đàm thoại về câu chuyện (nhân vật, diễn biến, ý nghĩa, câu hỏi trích dẫn, chỉ giải thích từ khó thực sự có trong truyện)
- Bước 5. Củng cố bằng trò chơi.`,
    sampleLessonMarkdown: SAMPLE_MG_TRUYEN,
  },
  {
    id: 'mg-ke-lai-truyen',
    label: 'Kể lại truyện',
    field: 'ngon-ngu',
    ages: ['3-4-tuoi', '4-5-tuoi', '5-6-tuoi'],
    needsWorkText: true,
    headerFormatHint: 'Kể lại truyện: [tên truyện]',
    lessonNamePlaceholder: 'Ba chú lợn con',
    themePlaceholder: 'Gia đình',
    steps: [
      'Bước 1. Giới thiệu truyện',
      'Bước 2. Cô kể (hoặc tóm tắt)',
      'Bước 3. Đàm thoại theo diễn biến',
      'Bước 4. Hướng dẫn trẻ kể',
      'Bước 5. Nhận xét và kết thúc',
    ],
    bangBBlock: `Mẫu giáo – Kể lại truyện (5 bước bắt buộc):
- Bước 1. Giới thiệu truyện
- Bước 2. Cô kể (hoặc tóm tắt)
- Bước 3. Đàm thoại theo diễn biến
- Bước 4. Hướng dẫn trẻ kể (cá nhân, phân đoạn, phân vai, dùng tranh/rối; không áp đặt, cho trẻ kể sáng tạo bằng lời của trẻ)
- Bước 5. Nhận xét và kết thúc.`,
    sampleLessonMarkdown: SAMPLE_MG_KE_LAI,
  },
  {
    id: 'mg-ke-tiep-truyen',
    label: 'Kể tiếp truyện',
    field: 'ngon-ngu',
    ages: ['4-5-tuoi', '5-6-tuoi'],
    needsWorkText: true,
    headerFormatHint: 'Kể tiếp truyện: [tên truyện]',
    lessonNamePlaceholder: 'Chú vịt xám lạc đàn',
    themePlaceholder: 'Thế giới động vật',
    steps: [
      'Bước 1. Cô kể đến tình tiết thắt nút thì dừng',
      'Bước 2. Câu hỏi gợi tưởng tượng',
      'Bước 3. Trẻ thảo luận, sáng tạo phần tiếp và đặt tên truyện',
      'Bước 4. Trẻ kể sáng tạo',
      'Bước 5. Nhận xét',
    ],
    bangBBlock: `Mẫu giáo – Kể tiếp truyện (5 bước bắt buộc):
- Bước 1. Cô kể đến tình tiết thắt nút thì dừng
- Bước 2. Câu hỏi gợi tưởng tượng
- Bước 3. Trẻ thảo luận, sáng tạo phần tiếp và đặt tên truyện (trẻ thảo luận nhóm, chấp nhận nhiều kết thúc khác nhau)
- Bước 4. Trẻ kể sáng tạo
- Bước 5. Nhận xét.`,
    sampleLessonMarkdown: SAMPLE_MG_KE_TIEP,
  },
  {
    id: 'mg-chu-cai',
    label: 'Làm quen chữ cái',
    field: 'ngon-ngu',
    ages: ['4-5-tuoi', '5-6-tuoi'],
    needsWorkText: false,
    headerFormatHint: 'Làm quen chữ cái: [nhóm chữ cái]',
    lessonNamePlaceholder: 'Làm quen chữ cái o, ô, ơ',
    themePlaceholder: 'Trường mầm non',
    steps: [
      'Bước 1. Tạo nhu cầu muốn biết chữ',
      'Bước 2. Trải nghiệm âm và cấu tạo chữ',
      'Bước 3. Trò chơi chữ cái',
      'Bước 4. Kết thúc',
    ],
    bangBBlock: `Mẫu giáo – Làm quen chữ cái (4 bước bắt buộc):
- Bước 1. Tạo nhu cầu muốn biết chữ
- Bước 2. Trải nghiệm âm và cấu tạo chữ (chỉ dạy đúng nhóm chữ cái người dùng nhập, dùng chữ in; trải nghiệm đa giác quan, phát âm cá nhân, sửa sai nhẹ nhàng)
- Bước 3. Trò chơi chữ cái (đa dạng: nhóm/cá nhân, động/tĩnh)
- Bước 4. Kết thúc.`,
    sampleLessonMarkdown: SAMPLE_MG_CHU_CAI,
  },
  {
    id: 'mg-ky-hieu',
    label: 'Ký hiệu, biển báo',
    field: 'ngon-ngu',
    ages: ['3-4-tuoi', '4-5-tuoi', '5-6-tuoi'],
    needsWorkText: false,
    headerFormatHint: 'Ký hiệu, biển báo: [tên bài]',
    lessonNamePlaceholder: 'Biển báo nơi rửa tay và thùng rác',
    themePlaceholder: 'Trường mầm non',
    steps: [
      'Bước 1. Khởi động',
      'Bước 2. Nhận biết, mô tả',
      'Bước 3. Luyện tập bằng trò chơi',
      'Bước 4. Nhận xét',
    ],
    bangBBlock: `Mẫu giáo – Ký hiệu, biển báo (4 bước bắt buộc):
- Bước 1. Khởi động
- Bước 2. Nhận biết, mô tả (câu hỏi để trẻ vừa làm vừa nói)
- Bước 3. Luyện tập bằng trò chơi
- Bước 4. Nhận xét.`,
    sampleLessonMarkdown: SAMPLE_MG_KY_HIEU,
  },
  {
    id: 'mg-doc-sach',
    label: 'Đọc sách, truyện tranh',
    field: 'ngon-ngu',
    ages: ['3-4-tuoi', '4-5-tuoi', '5-6-tuoi'],
    needsWorkText: true,
    headerFormatHint: 'Đọc sách: [tên sách]',
    lessonNamePlaceholder: 'Cuốn sách nhỏ về chú sâu háu ăn',
    themePlaceholder: 'Thế giới động vật',
    steps: [
      'Bước 1. Giới thiệu sách',
      'Bước 2. Đọc từng trang, hướng dẫn cách cầm, giở sách',
      'Bước 3. Đàm thoại',
      'Bước 4. Khuyến khích trẻ tham gia, đọc lại',
    ],
    bangBBlock: `Mẫu giáo – Đọc sách, truyện tranh (4 bước bắt buộc):
- Bước 1. Giới thiệu sách (bìa, tên sách, tác giả, dự đoán nội dung)
- Bước 2. Đọc từng trang, hướng dẫn cách cầm, giở sách
- Bước 3. Đàm thoại (tự nhiên, cảm nhận tranh, không kiểm tra kiến thức gượng ép)
- Bước 4. Khuyến khích trẻ tham gia, đọc lại (trẻ trực tiếp cầm và xem sách theo nhóm).`,
    sampleLessonMarkdown: SAMPLE_MG_DOC_SACH,
  },

  // ===== NHẬN THỨC =====
  {
    id: 'nt-nhan-biet-phan-biet',
    label: 'Nhận biết phân biệt',
    field: 'nhan-thuc',
    ages: ['18-24-thang', '24-36-thang'],
    needsWorkText: false,
    headerFormatHint: 'Nhận biết phân biệt: [tên bài]',
    lessonNamePlaceholder: 'Quả cam – Quả chuối',
    themePlaceholder: 'Cây xanh và quả ngọt',
    steps: [
      'Bước 1. Tạo hứng thú và định hướng khám phá',
      'Bước 2. Cho trẻ quan sát và trải nghiệm',
      'Bước 3. Thực hành, khám phá và củng cố',
      'Bước 4. Vận dụng trong tình huống mới',
      'Bước 5. Củng cố, nhận xét và kết thúc hoạt động',
    ],
    bangBBlock: `Nhà trẻ – Hoạt động học chung / Nhận biết phân biệt (5 bước bắt buộc):
- Bước 1. Tạo hứng thú và định hướng khám phá
- Bước 2. Cho trẻ quan sát và trải nghiệm (vật thật, nhìn – nghe – sờ – ngửi, câu hỏi rất ngắn)
- Bước 3. Thực hành, khám phá và củng cố
- Bước 4. Vận dụng trong tình huống mới (trò chơi phân loại đơn giản)
- Bước 5. Củng cố, nhận xét và kết thúc hoạt động.`,
    sampleLessonMarkdown: SAMPLE_NT_CHUNG,
  },
  {
    id: 'nt-do-vat',
    label: 'Hoạt động với đồ vật',
    field: 'nhan-thuc',
    ages: ['18-24-thang', '24-36-thang'],
    needsWorkText: false,
    headerFormatHint: 'Hoạt động với đồ vật: [tên bài]',
    lessonNamePlaceholder: 'Lồng các hộp to – nhỏ vào nhau',
    themePlaceholder: 'Đồ dùng, đồ chơi của bé',
    steps: [
      'Bước 1. Tạo hứng thú và định hướng khám phá',
      'Bước 2. Cho trẻ quan sát và trải nghiệm',
      'Bước 3. Thực hành, khám phá và củng cố',
      'Bước 4. Vận dụng trong tình huống mới',
      'Bước 5. Củng cố, nhận xét và kết thúc hoạt động',
    ],
    bangBBlock: `Nhà trẻ – Hoạt động với đồ vật (5 bước bắt buộc):
- Bước 1. Tạo hứng thú và định hướng khám phá
- Bước 2. Cho trẻ quan sát và trải nghiệm (sờ, lồng, xếp thử trực tiếp bằng vật thật an toàn)
- Bước 3. Thực hành, khám phá và củng cố (cô hướng dẫn nhẹ nhàng khi trẻ cần)
- Bước 4. Vận dụng trong tình huống mới
- Bước 5. Củng cố, nhận xét và kết thúc hoạt động.`,
    sampleLessonMarkdown: SAMPLE_NT_CHUNG,
  },
  {
    id: 'nt-kham-pha',
    label: 'Khám phá',
    field: 'nhan-thuc',
    ages: ['18-24-thang', '24-36-thang'],
    needsWorkText: false,
    headerFormatHint: 'Khám phá: [tên bài]',
    lessonNamePlaceholder: 'Khám phá nước mát',
    themePlaceholder: 'Nước và hiện tượng tự nhiên',
    steps: [
      'Bước 1. Tạo hứng thú và định hướng khám phá',
      'Bước 2. Cho trẻ quan sát và trải nghiệm',
      'Bước 3. Thực hành, khám phá và củng cố',
      'Bước 4. Vận dụng trong tình huống mới',
      'Bước 5. Củng cố, nhận xét và kết thúc hoạt động',
    ],
    bangBBlock: `Nhà trẻ – Khám phá (5 bước bắt buộc):
- Bước 1. Tạo hứng thú và định hướng khám phá
- Bước 2. Cho trẻ quan sát và trải nghiệm bằng đa giác quan
- Bước 3. Thực hành, khám phá và củng cố
- Bước 4. Vận dụng trong tình huống mới
- Bước 5. Củng cố, nhận xét và kết thúc hoạt động.`,
    sampleLessonMarkdown: SAMPLE_NT_CHUNG,
  },
  {
    id: 'mg-kham-pha',
    label: 'Khám phá',
    field: 'nhan-thuc',
    ages: ['3-4-tuoi', '4-5-tuoi', '5-6-tuoi'],
    needsWorkText: false,
    headerFormatHint: 'Khám phá: [tên bài]',
    lessonNamePlaceholder: 'Vật chìm – Vật nổi',
    themePlaceholder: 'Nước và hiện tượng tự nhiên',
    steps: [
      'Bước 1. Khơi gợi hứng thú và tạo tình huống học tập',
      'Bước 2. Khám phá và trải nghiệm',
      'Bước 3. Chia sẻ, phân tích và kiến tạo hiểu biết',
      'Bước 4. Vận dụng và mở rộng',
      'Bước 5. Quan sát, đánh giá và điều chỉnh',
    ],
    bangBBlock: `Mẫu giáo – Khám phá khoa học/xã hội (5 bước bắt buộc):
- Bước 1. Khơi gợi hứng thú và tạo tình huống học tập (tình huống bất ngờ/gần gũi, câu hỏi mở cho trẻ dự đoán)
- Bước 2. Khám phá và trải nghiệm (trẻ trực tiếp thao tác, thử nghiệm, quan sát đa giác quan, so sánh, phân loại)
- Bước 3. Chia sẻ, phân tích và kiến tạo hiểu biết (trẻ trình bày, giải thích trước rồi cô mới khái quát, chuẩn hóa)
- Bước 4. Vận dụng và mở rộng (trò chơi, thử thách mới)
- Bước 5. Quan sát, đánh giá và điều chỉnh.`,
    sampleLessonMarkdown: SAMPLE_MG_KHAM_PHA,
  },
  {
    id: 'mg-toan',
    label: 'Toán',
    field: 'nhan-thuc',
    ages: ['3-4-tuoi', '4-5-tuoi', '5-6-tuoi'],
    needsWorkText: false,
    headerFormatHint: 'Toán: [tên bài]',
    lessonNamePlaceholder: 'Đếm đến 5, nhận biết nhóm có 5 đối tượng và chữ số 5',
    themePlaceholder: 'Thế giới thực vật',
    steps: [
      'Bước 1. Khơi gợi hứng thú và tạo tình huống học tập',
      'Bước 2. Khám phá và trải nghiệm',
      'Bước 3. Chia sẻ, phân tích và kiến tạo hiểu biết',
      'Bước 4. Vận dụng và mở rộng',
      'Bước 5. Quan sát, đánh giá và điều chỉnh',
    ],
    bangBBlock: `Mẫu giáo – Làm quen với Toán (5 bước bắt buộc):
- Bước 1. Khơi gợi hứng thú và tạo tình huống học tập
- Bước 2. Khám phá và trải nghiệm (trẻ thao tác với số lượng/vật thật trước, xếp tương ứng, đếm, so sánh, tách gộp hoặc đo)
- Bước 3. Chia sẻ, phân tích và kiến tạo hiểu biết (hình thành biểu tượng/chữ số sau khi trẻ đã thao tác; cô gợi mở, chuẩn hóa sau)
- Bước 4. Vận dụng và mở rộng (trò chơi toán học có nhiều cách làm)
- Bước 5. Quan sát, đánh giá và điều chỉnh.`,
    sampleLessonMarkdown: SAMPLE_MG_TOAN,
  },
  {
    id: 'mg-trai-nghiem',
    label: 'Trải nghiệm',
    field: 'nhan-thuc',
    ages: ['3-4-tuoi', '4-5-tuoi', '5-6-tuoi'],
    needsWorkText: false,
    headerFormatHint: 'Trải nghiệm: [tên bài]',
    lessonNamePlaceholder: 'Pha nước cam tươi',
    themePlaceholder: 'Thực vật – Dinh dưỡng',
    steps: [
      'Bước 1. Khơi gợi hứng thú và tạo tình huống học tập',
      'Bước 2. Khám phá và trải nghiệm',
      'Bước 3. Chia sẻ, phân tích và kiến tạo hiểu biết',
      'Bước 4. Vận dụng và mở rộng',
      'Bước 5. Quan sát, đánh giá và điều chỉnh',
    ],
    bangBBlock: `Mẫu giáo – Hoạt động trải nghiệm (5 bước bắt buộc):
- Bước 1. Khơi gợi hứng thú và tạo tình huống học tập
- Bước 2. Khám phá và trải nghiệm (trẻ trực tiếp dùng đa giác quan, thao tác thật, bảo đảm vệ sinh – an toàn dụng cụ/thực phẩm)
- Bước 3. Chia sẻ, phân tích và kiến tạo hiểu biết (trẻ chia sẻ phát hiện, quy trình trước khi cô chốt lại)
- Bước 4. Vận dụng và mở rộng (trẻ tự thực hiện hoặc biến tấu theo ý thích)
- Bước 5. Quan sát, đánh giá và điều chỉnh.`,
    sampleLessonMarkdown: SAMPLE_MG_KHAM_PHA,
  },

  // ===== TÌNH CẢM – XÃ HỘI =====
  {
    id: 'nt-tcxh',
    label: 'Tình cảm – kỹ năng xã hội',
    field: 'tinh-cam-xa-hoi',
    ages: ['18-24-thang', '24-36-thang'],
    needsWorkText: false,
    headerFormatHint: 'Tình cảm – xã hội: [tên bài]',
    lessonNamePlaceholder: 'Bé biết chào cô và tạm biệt bố mẹ',
    themePlaceholder: 'Trường mầm non của bé',
    steps: [
      'Bước 1. Tạo hứng thú và định hướng khám phá',
      'Bước 2. Cho trẻ quan sát và trải nghiệm',
      'Bước 3. Thực hành, khám phá và củng cố',
      'Bước 4. Vận dụng trong tình huống mới',
      'Bước 5. Củng cố, nhận xét và kết thúc hoạt động',
    ],
    bangBBlock: `Nhà trẻ – Tình cảm – kỹ năng xã hội (5 bước bắt buộc):
- Bước 1. Tạo hứng thú và định hướng khám phá (tình huống rối/tranh rất gần gũi)
- Bước 2. Cho trẻ quan sát và trải nghiệm
- Bước 3. Thực hành, khám phá và củng cố (trẻ làm theo hành động/lời nói ngắn)
- Bước 4. Vận dụng trong tình huống mới (đóng vai đơn giản cùng cô và bạn)
- Bước 5. Củng cố, nhận xét và kết thúc hoạt động. Không giảng đạo lý dài dòng.`,
    sampleLessonMarkdown: SAMPLE_MG_TCXH,
  },
  {
    id: 'mg-tcxh',
    label: 'Tình cảm – kỹ năng xã hội',
    field: 'tinh-cam-xa-hoi',
    ages: ['3-4-tuoi', '4-5-tuoi', '5-6-tuoi'],
    needsWorkText: false,
    headerFormatHint: 'Tình cảm – xã hội: [tên bài]',
    lessonNamePlaceholder: 'Bé biết nói lời cảm ơn và xin lỗi',
    themePlaceholder: 'Gia đình – Bạn bè',
    steps: [
      'Bước 1. Khởi động – Kết nối trải nghiệm',
      'Bước 2. Trải nghiệm – Khám phá',
      'Bước 3. Thực hành',
      'Bước 4. Vận dụng trong thực tiễn',
      'Bước 5. Chia sẻ – Đánh giá',
    ],
    bangBBlock: `Mẫu giáo – Tình cảm – xã hội (5 bước bắt buộc):
- Bước 1. Khởi động – Kết nối trải nghiệm
- Bước 2. Trải nghiệm – Khám phá (qua tình huống gần gũi, tranh, rối hoặc đóng vai ngắn)
- Bước 3. Thực hành (xử lý tình huống theo nhóm nhỏ, không giảng đạo lý dài dòng)
- Bước 4. Vận dụng trong thực tiễn
- Bước 5. Chia sẻ – Đánh giá.`,
    sampleLessonMarkdown: SAMPLE_MG_TCXH,
  },

  // ===== THẨM MỸ / NGHỆ THUẬT =====
  {
    id: 'nt-tao-hinh',
    label: 'Tạo hình',
    field: 'tham-my-nghe-thuat',
    ages: ['18-24-thang', '24-36-thang'],
    needsWorkText: false,
    headerFormatHint: 'Tạo hình: [tên bài]',
    lessonNamePlaceholder: 'Di màu quả bóng tròn',
    themePlaceholder: 'Đồ chơi của bé',
    steps: [
      'Bước 1. Khởi động – Tạo tình huống',
      'Bước 2. Khám phá – Trải nghiệm',
      'Bước 3. Chia sẻ',
      'Bước 4. Vận dụng – Mở rộng',
      'Bước 5. Đánh giá – Điều chỉnh',
    ],
    bangBBlock: `Nhà trẻ – Tạo hình (5 bước bắt buộc):
- Bước 1. Khởi động – Tạo tình huống
- Bước 2. Khám phá – Trải nghiệm (quan sát vật thật, làm quen màu/đất nặn an toàn, không cho vào miệng)
- Bước 3. Chia sẻ (trẻ chọn màu/vật liệu mình thích)
- Bước 4. Vận dụng – Mở rộng (trẻ tự thực hiện thoải mái, cô KHÔNG sửa sản phẩm theo ý người lớn, không đòi sản phẩm giống nhau)
- Bước 5. Đánh giá – Điều chỉnh (khen quá trình tham gia vui vẻ, không so sánh sản phẩm).`,
    sampleLessonMarkdown: SAMPLE_TAO_HINH,
  },
  {
    id: 'nt-am-nhac',
    label: 'Âm nhạc',
    field: 'tham-my-nghe-thuat',
    ages: ['18-24-thang', '24-36-thang'],
    needsWorkText: true,
    headerFormatHint: 'DH: [bài dạy hát] / NH: [bài nghe hát] / TC: [trò chơi]',
    lessonNamePlaceholder: 'DH: Một con vịt. NH: Con gà trống',
    themePlaceholder: 'Những con vật đáng yêu',
    steps: [
      'Bước 1. Khởi động – Tạo tình huống',
      'Bước 2. Khám phá – Cảm nhận âm nhạc',
      'Bước 3. Thực hành, thể hiện',
      'Bước 4. Vận dụng – Sáng tạo, biểu diễn, trò chơi âm nhạc',
      'Bước 5. Đánh giá – Điều chỉnh',
    ],
    bangBBlock: `Nhà trẻ – Âm nhạc (5 bước bắt buộc):
- Bước 1. Khởi động – Tạo tình huống
- Bước 2. Khám phá – Cảm nhận âm nhạc (cô hát diễn cảm, phân biệt rõ dạy hát với nghe hát)
- Bước 3. Thực hành, thể hiện (trẻ hát theo hoặc nhún nhảy, vỗ tay cùng cô, không ép trẻ)
- Bước 4. Vận dụng – Sáng tạo, biểu diễn, trò chơi âm nhạc (nghe hát/vận động/trò chơi ngắn gọn)
- Bước 5. Đánh giá – Điều chỉnh (coi trọng hứng thú, vui vẻ).`,
    sampleLessonMarkdown: SAMPLE_AM_NHAC,
  },
  {
    id: 'mg-tao-hinh',
    label: 'Tạo hình',
    field: 'tham-my-nghe-thuat',
    ages: ['3-4-tuoi', '4-5-tuoi', '5-6-tuoi'],
    needsWorkText: false,
    headerFormatHint: 'Tạo hình (Vẽ / Nặn / Cắt dán / Xé dán): [tên bài]',
    lessonNamePlaceholder: 'Vẽ bông hoa mùa xuân',
    themePlaceholder: 'Thế giới thực vật',
    steps: [
      'Bước 1. Khởi động – Tạo tình huống',
      'Bước 2. Khám phá – Trải nghiệm',
      'Bước 3. Chia sẻ',
      'Bước 4. Vận dụng – Mở rộng',
      'Bước 5. Đánh giá – Điều chỉnh',
    ],
    bangBBlock: `Mẫu giáo – Tạo hình (5 bước bắt buộc):
- Bước 1. Khởi động – Tạo tình huống
- Bước 2. Khám phá – Trải nghiệm (quan sát vật thật/ảnh tự nhiên; vẽ khác nặn khác cắt dán)
- Bước 3. Chia sẻ (trẻ chia sẻ ý tưởng; cô KHÔNG làm mẫu hoàn chỉnh, KHÔNG sửa sản phẩm theo ý người lớn, không đòi sản phẩm giống nhau)
- Bước 4. Vận dụng – Mở rộng (trẻ tự chọn vật liệu, bố cục, thực hiện sáng tạo và trưng bày sản phẩm)
- Bước 5. Đánh giá – Điều chỉnh (trẻ giới thiệu sản phẩm; đánh giá quá trình, không so sánh sản phẩm).`,
    sampleLessonMarkdown: SAMPLE_TAO_HINH,
  },
  {
    id: 'mg-am-nhac',
    label: 'Âm nhạc',
    field: 'tham-my-nghe-thuat',
    ages: ['3-4-tuoi', '4-5-tuoi', '5-6-tuoi'],
    needsWorkText: true,
    headerFormatHint: 'DH: [bài dạy hát] / NH: [bài nghe hát] / TC: [trò chơi âm nhạc]',
    lessonNamePlaceholder: 'DH: Em yêu cây xanh. NH: Lý cây xanh. TC: Tai ai tinh',
    themePlaceholder: 'Thế giới thực vật',
    steps: [
      'Bước 1. Khởi động – Tạo tình huống',
      'Bước 2. Khám phá – Cảm nhận âm nhạc',
      'Bước 3. Thực hành, thể hiện',
      'Bước 4. Vận dụng – Sáng tạo, biểu diễn, trò chơi âm nhạc',
      'Bước 5. Đánh giá – Điều chỉnh',
    ],
    bangBBlock: `Mẫu giáo – Âm nhạc (5 bước bắt buộc):
- Bước 1. Khởi động – Tạo tình huống
- Bước 2. Khám phá – Cảm nhận âm nhạc (phân biệt rõ dạy hát với nghe hát)
- Bước 3. Thực hành, thể hiện (tổ, nhóm, cá nhân; hỗ trợ trẻ còn rụt rè)
- Bước 4. Vận dụng – Sáng tạo, biểu diễn, trò chơi âm nhạc (nghe hát / vận động / trò chơi âm nhạc có cách chơi và luật chơi rõ ràng)
- Bước 5. Đánh giá – Điều chỉnh (không đặt nặng hát đúng, múa đẹp; coi trọng hứng thú, chủ động, tự tin).`,
    sampleLessonMarkdown: SAMPLE_AM_NHAC,
  },
];

export function getAgeOption(ageId: string): AgeOption {
  return AGE_OPTIONS.find((a) => a.id === ageId) || AGE_OPTIONS[3]; // default 4-5 tuổi
}

export function getFieldOption(fieldId: string): FieldOption {
  return FIELD_OPTIONS.find((f) => f.id === fieldId) || FIELD_OPTIONS[0];
}

export function getActivitiesForFieldAndAge(
  fieldId: FieldOptionId,
  ageId: AgeOptionId
): ActivityOption[] {
  return ACTIVITY_OPTIONS.filter(
    (act) => act.field === fieldId && act.ages.includes(ageId)
  );
}

export function getActivityOption(activityId: string): ActivityOption | undefined {
  return ACTIVITY_OPTIONS.find((a) => a.id === activityId);
}
