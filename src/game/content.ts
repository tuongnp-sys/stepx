import type { Fragment, StoryEvent } from './types';

export const OMEN_LINE = {
  gap: 'Trên đường có người đứng chờ, như thể đúng hẹn.',
  giu: 'Cánh cửa vẫn khóa đúng chìa hôm qua.',
  gio: 'Gió lật một tờ giấy cậu tưởng đã đè yên.',
  am: 'Đèn trong nhà ai đó để dành một ghế.',
} as const;

export const FRAGMENTS: Fragment[] = [
  {
    id: 'hien',
    omen: 'giu',
    lines: [
      'Hiên có bốn bậc. Bậc trên cùng nứt một đường.',
      'Bậc thứ ba có một chiếc lá, chưa khô.',
      'Dưới hiên để hai đôi dép, một chiếc lệch khỏi bậc. Phần còn lại mưa làm nhòe.',
    ],
  },
  {
    id: 'quan',
    omen: 'gap',
    lines: [
      'Trong quán, bàn gần cửa ngồi hai người.',
      'Một người gọi thêm chén rồi không uống.',
      'Đồng hồ trên tường thiếu kim giây. Tiếng thìa vẫn đều.',
    ],
  },
  {
    id: 'chim',
    omen: 'gio',
    lines: [
      'Ba con chim trên dây. Con giữa quay đầu.',
      'Chuông nhà thờ điểm, rồi ngừng giữa chừng.',
      'Một chiếc lông rơi xuống bậc. Gió đưa nó đi trước khi chạm đất.',
    ],
  },
  {
    id: 'ao',
    omen: 'am',
    lines: [
      'Áo mưa treo sau cửa, hai túi đều nặng.',
      'Túi trái thủng một lỗ nhỏ, hạt gì đó rơi ra rồi biến mất.',
      'Trong túi phải có mẩu giấy ướt. Chữ nhòe thành một vệt.',
    ],
  },
  {
    id: 'cho',
    omen: 'gap',
    lines: [
      'Ở chợ, một mẹ và một con đứng trước cân.',
      'Kim cân lệch, người bán gõ nhẹ vào thành.',
      'Đứa trẻ đếm bằng ngón tay rồi cười, không nói con số.',
    ],
  },
  {
    id: 'gac',
    omen: 'am',
    lines: [
      'Gác trọ chỉ còn một đèn.',
      'Ba bậc thang cuối kêu to hơn các bậc dưới.',
      'Trên chiếu có một chỗ lõm, như vừa có người ngồi dậy.',
    ],
  },
  {
    id: 'thu',
    omen: 'gio',
    lines: [
      'Phong thư thiếu câu cuối.',
      'Dấu son lệch sang một bên, không tròn.',
      'Mặt sau có một nét gạch, có thể là số, có thể chỉ là vết gấp.',
    ],
  },
  {
    id: 'song',
    omen: 'giu',
    lines: [
      'Bến vắng. Một thuyền cột vào cọc, dây chùng.',
      'Dọc bờ có vài viên đá kê thành lối, rồi lối đứt.',
      'Trong thuyền một mái chèo, mái kia không thấy.',
    ],
  },
];

const keepEcho = (tags: string[]) => {
  if (tags.includes('giu_chia') && !tags.includes('giu_giay')) {
    return 'Chìa khóa vẫn ở trong túi.';
  }
  if (tags.includes('giu_giay')) {
    return 'Xấp giấy vẫn ở trong túi, góc quăn thêm một chút.';
  }
  return null;
};

export const EVENTS: StoryEvent[] = [
  {
    id: 'p0',
    day: 0,
    title: 'Đêm trước',
    body: 'Trên bàn có hai thứ không cầm cùng lúc được. Một xấp giấy nhà vùng ven, góc đã quăn. Một chìa khóa tiệm, dây buộc bằng chỉ đỏ. Đèn dầu lập lòe. Ngoài hiên có gió.',
    choices: [
      {
        text: 'Giữ xấp giấy',
        tag: 'giu_giay',
        result: 'Cậu giữ giấy. Chìa khóa nằm lại dưới đèn.',
        labels: { money: 'có một tờ giấy', status: 'người giữ giấy', bond: 'một mình' },
      },
      {
        text: 'Giữ chìa khóa',
        tag: 'giu_chia',
        result: 'Cậu giữ chìa. Xấp giấy bị gió đẩy ra mép bàn.',
        labels: { money: 'đủ ngày', status: 'người giữ tiệm', bond: 'một mình' },
      },
    ],
  },
  {
    id: 'd1-giay',
    day: 1,
    requiresAny: ['giu_giay'],
    title: 'Sáng sau đêm ấy',
    pastLead: 'Cậu nhớ lại quãng đường về, giấy vẫn ấm trong túi.',
    futureLead: 'Cậu nghĩ tới cuối mùa, nếu mảnh đất kia còn đứng tên mình.',
    body: 'Người bạn nhắn: đất ấy có người hỏi mua lại, giá vừa đủ một năm thuê. Họ đợi ở đầu hẻm, không đợi lâu.',
    choices: [
      {
        text: 'Đi gặp họ',
        tag: 'ra_ngoai',
        result: 'Cậu ra đầu hẻm. Giấy vẫn nằm trong túi, chưa đưa.',
        labels: { status: 'người giữ giấy' },
      },
      {
        text: 'Ở lại, chưa bán',
        tag: 'o_lai',
        result: 'Cậu ở lại. Tin nhắn nguội trên bàn.',
        labels: { money: 'chưa đổi giấy' },
      },
    ],
  },
  {
    id: 'd1-chia',
    day: 1,
    requiresAny: ['giu_chia'],
    title: 'Sáng sau đêm ấy',
    pastLead: 'Cậu nhớ tiếng khóa xoay, hồi còn người khác mở cửa.',
    futureLead: 'Cậu nghĩ tới buổi sáng nào đó tiệm này đông khách.',
    body: 'Chủ cũ nhắn: tiệm còn hàng, cần người mở cửa trước bảy giờ. Chìa trong tay cậu vừa khớp.',
    choices: [
      {
        text: 'Đi mở cửa',
        tag: 'ra_ngoai',
        result: 'Cậu mở cửa trước khi phố thức. Bên trong còn mùi bụi và trà cũ.',
        labels: { status: 'người giữ tiệm' },
      },
      {
        text: 'Để cửa đóng thêm một buổi',
        tag: 'o_lai',
        result: 'Cậu để cửa đóng. Chìa khóa ấm trong lòng bàn tay.',
      },
    ],
  },
  {
    id: 'd2',
    day: 2,
    title: 'Ghế đối diện',
    pastLead: 'Trưa ấy quán vắng, cậu nhớ một ghế từng có người ngồi.',
    futureLead: 'Cậu hình dung cuối năm vẫn còn một ghế trống.',
    body: 'Gần trưa, một người ngồi đối diện và đẩy chén về phía cậu. Ngoài hiên có nắng gắt.',
    choices: [
      {
        text: 'Ngồi cùng',
        tag: 'an_chung',
        result: 'Hai người ăn hết một tô. Không ai hỏi tên.',
        labels: { bond: 'có người ghé' },
      },
      {
        text: 'Ăn một mình',
        tag: 'an_mot',
        result: 'Cậu ăn một mình. Chén kia nguội dần.',
        labels: { bond: 'một mình' },
      },
    ],
  },
  {
    id: 'd3',
    day: 3,
    title: 'Trận mưa',
    body: 'Mưa xuống đúng lúc cậu đang giữa đường. Hiên một nhà lạ để ngỏ, đèn vàng. Phía trước phố còn dài.',
    choices: [
      {
        text: 'Vào hiên lạ',
        tag: 'hien_la',
        result: 'Cậu đứng dưới hiên. Chủ nhà không ra, cũng không đuổi.',
      },
      {
        text: 'Đi tiếp dưới mưa',
        tag: 'di_mua',
        result: 'Cậu đi tiếp. Áo nặng nước, đường thì quen hơn.',
      },
    ],
  },
  {
    id: 'd4',
    day: 4,
    title: 'Một phong thư',
    body: 'Có phong thư không đề người gửi, kẹp ở cửa. Mực chưa nhòe hết.',
    echo: (tags) =>
      tags.includes('hien_la')
        ? 'Người ở hiên hôm nọ không còn đứng đó.'
        : tags.includes('di_mua')
          ? 'Áo vẫn ẩm từ trận mưa hôm trước.'
          : null,
    choices: [
      {
        text: 'Mở thư',
        tag: 'mo_thu',
        result: 'Trong thư một câu: "Cứ giữ thứ cậu đã cầm." Không ký tên.',
      },
      {
        text: 'Cất thư, chưa mở',
        tag: 'cat_thu',
        result: 'Cậu cất thư vào ngăn. Góc giấy đội lên như một người đang chờ.',
      },
    ],
  },
  {
    id: 'd5',
    day: 5,
    title: 'Món nợ nhỏ',
    body: 'Một người cũ nhắc món nợ ít, đủ một bữa. Họ nói nhỏ, không ép.',
    echo: keepEcho,
    choices: [
      {
        text: 'Trả món nợ',
        tag: 'tra_no',
        result: 'Cậu trả. Túi nhẹ, vai cũng nhẹ.',
        labels: { money: 'đủ ngày' },
      },
      {
        text: 'Giữ tiền lại',
        tag: 'giu_tien',
        result: 'Cậu xin khất. Họ gật, không cười.',
        labels: { money: 'còn một ít' },
      },
    ],
  },
  {
    id: 'd6',
    day: 6,
    title: 'Người ghé',
    body: 'Chiều có người đứng trước cửa, như đã biết đường. Họ không vội.',
    echo: (tags) =>
      tags.includes('giu_giay')
        ? 'Họ hỏi thăm mảnh đất, rồi thôi, nhìn cậu.'
        : 'Họ nhìn bảng hiệu tiệm, rồi nhìn chìa khóa trong tay cậu.',
    choices: [
      {
        text: 'Mời họ nói chuyện',
        tag: 'moi_o',
        result: 'Họ ngồi một lúc. Lúc đi còn ngoái lại.',
        labels: { bond: 'có người chờ' },
      },
      {
        text: 'Chỉ chào',
        tag: 'chi_chao',
        result: 'Cậu chào. Họ chào lại, rồi phố nhận họ đi.',
      },
    ],
  },
  {
    id: 'd7',
    day: 7,
    title: 'Việc lớn hơn một chút',
    pastLead: 'Cả tuần này cậu đã đi một vòng quen.',
    futureLead: 'Nếu nhận, các sáng sau sẽ khác các sáng vừa rồi.',
    body: 'Có một việc cần người. Không lớn, nhưng lớn hơn những gì cậu đang giữ.',
    echo: (tags) =>
      tags.includes('giu_giay')
        ? 'Cuối đường đất có người đóng cọc. Họ cần người trông.'
        : 'Trước giờ mở cửa đã có người đứng đợi. Họ cần người ứng.',
    choices: [
      {
        text: 'Nhận việc',
        tag: 'nhan_viec',
        result: 'Cậu nhận. Sáng mai có chỗ để đến.',
        labels: { status: 'quen mặt trong phố', money: 'khá hơn một chút' },
      },
      {
        text: 'Từ chối',
        tag: 'tu_choi',
        result: 'Cậu lắc đầu. Việc ấy tìm người khác.',
      },
    ],
  },
  {
    id: 'd8',
    day: 8,
    title: 'Đêm chưa ngủ',
    body: 'Đêm dài. Phố còn vài cửa sáng. Trong người cậu chưa nằm xuống được.',
    choices: [
      {
        text: 'Đi thêm một vòng',
        tag: 'di_them',
        result: 'Cậu đi thêm một vòng. Giày kể những cửa còn đèn.',
      },
      {
        text: 'Nằm lại',
        tag: 'nam_lai',
        result: 'Cậu nằm lại. Trần nhà có một vết nứt giống đường phố thu nhỏ.',
      },
    ],
  },
  {
    id: 'd9',
    day: 9,
    title: 'Cái tên',
    body: 'Ai đó trong phố gọi đúng tên cậu. Không phải tên ghi trên giấy. Cái tên người nhà vẫn gọi.',
    choices: [
      {
        text: 'Nhận cái tên đó',
        tag: 'nhan_ten',
        result: 'Cậu gật. Từ hôm ấy phố gọi cậu bằng tên ấy.',
        labels: { status: 'quen mặt trong phố' },
      },
      {
        text: 'Lắc đầu',
        tag: 'lac_dau',
        result: 'Cậu lắc đầu. Họ xin lỗi, và nhớ mặt cậu hơn.',
      },
    ],
  },
  {
    id: 'd10',
    day: 10,
    title: 'Giữa mùa',
    pastLead: 'Nửa kiếp này đã ở sau lưng.',
    futureLead: 'Nửa kia còn nằm phía trước, chưa có tên.',
    body: 'Đường rẽ. Một nhánh là hướng cậu đã chọn từ sáng đầu. Nhánh kia lạ.',
    echo: (tags) =>
      tags.includes('ra_ngoai')
        ? 'Sáng đầu cậu đã bước ra khỏi cửa.'
        : tags.includes('o_lai')
          ? 'Sáng đầu cậu đã ở lại.'
          : null,
    choices: [
      {
        text: 'Đi tiếp hướng cũ',
        tag: 'giu_huong',
        result: 'Cậu đi tiếp. Đường cũ nhận ra bước chân.',
      },
      {
        text: 'Rẽ',
        tag: 're_khac',
        result: 'Cậu rẽ. Một phố khác, cùng một đôi giày.',
      },
    ],
  },
  {
    id: 'd11',
    day: 11,
    title: 'Đồ cũ',
    body: 'Một món đồ cũ của cậu hỏng. Sửa thì mất một buổi. Bán thì được một ít tiền và một chỗ trống.',
    choices: [
      {
        text: 'Sửa',
        tag: 'sua_do',
        result: 'Cậu sửa. Món đồ kêu khẽ, rồi im, dùng được.',
      },
      {
        text: 'Bán',
        tag: 'ban_do',
        result: 'Cậu bán. Trong túi có thêm một ít, trong nhà vơi một chỗ.',
        labels: { money: 'có dư ít' },
      },
    ],
  },
  {
    id: 'd12',
    day: 12,
    title: 'Đứa trẻ lạc góc phố',
    body: 'Một đứa trẻ đứng ở góc phố, nhìn từng người đi qua. Nó không khóc. Nó đang đếm.',
    choices: [
      {
        text: 'Chỉ đường',
        tag: 'chi_duong',
        result: 'Cậu chỉ. Nó chạy đúng hướng, không ngoái lại.',
        labels: { bond: 'có người ghé' },
      },
      {
        text: 'Đi qua',
        tag: 'di_qua',
        result: 'Cậu đi qua. Phía sau có người khác dừng lại.',
      },
    ],
  },
  {
    id: 'd13',
    day: 13,
    title: 'Tin đồn',
    body: 'Phố đồn một chuyện về thứ cậu đang giữ. Tin ấy nghe hợp lý. Tin ấy cũng có thể sai.',
    echo: keepEcho,
    choices: [
      {
        text: 'Tin',
        tag: 'tin_don',
        result: 'Cậu tin một nửa. Nửa kia cậu để dành cho mắt mình.',
      },
      {
        text: 'Bỏ ngoài tai',
        tag: 'bo_tai',
        result: 'Cậu bỏ ngoài tai. Đêm ấy vẫn nghĩ đến nó một lần.',
      },
    ],
  },
  {
    id: 'd14',
    day: 14,
    title: 'Chỗ cũ',
    body: 'Con đường hôm mưa lại hiện ra. Cậu có thể gõ một cánh cửa, hoặc đi đường khác.',
    echo: (tags) =>
      tags.includes('hien_la')
        ? 'Hiên hôm ấy vẫn để ngỏ một khe đèn.'
        : tags.includes('di_mua')
          ? 'Chỗ cậu đi xuyên mưa nay khô, nhưng cậu nhớ từng vũng.'
          : null,
    choices: [
      {
        text: 'Gõ cửa',
        tag: 'go_cua',
        result: 'Cậu gõ. Bên trong có tiếng kéo ghế.',
        labels: { bond: 'có người chờ' },
      },
      {
        text: 'Đi đường khác',
        tag: 'duong_khac',
        result: 'Cậu đi đường khác. Cửa ấy khép sau lưng.',
      },
    ],
  },
  {
    id: 'd15',
    day: 15,
    title: 'Phần hơn một chút',
    body: 'Tuần này cậu dư ra một ít. Không nhiều. Đủ để chia, hoặc đủ để giữ cho ngày gầy.',
    echo: (tags) => (tags.includes('tra_no') ? 'Người cậu từng trả nợ giờ đang khó một bữa.' : null),
    choices: [
      {
        text: 'Chia cho người đã giúp',
        tag: 'chia_se',
        result: 'Cậu chia. Họ nhận bằng cả hai tay.',
        labels: { money: 'còn đủ', bond: 'một bàn nhỏ' },
      },
      {
        text: 'Giữ lại',
        tag: 'giu_het',
        result: 'Cậu giữ. Ngày mai bớt phải tính.',
        labels: { money: 'có dư ít' },
      },
    ],
  },
  {
    id: 'd16',
    day: 16,
    title: 'Bữa tối',
    body: 'Có một bữa đang chờ đúng giờ. Cơm nguội nhanh.',
    echo: (tags) =>
      tags.includes('moi_o') ? 'Người hôm nọ đã nấu. Họ không hỏi cậu có đến không.' : 'Bàn chỉ có một chén, nhưng chén thì đầy.',
    choices: [
      {
        text: 'Ngồi đúng giờ',
        tag: 'dung_gio',
        result: 'Cậu đến khi cơm còn nóng.',
        labels: { bond: 'một bàn nhỏ' },
      },
      {
        text: 'Về muộn',
        tag: 've_muon',
        result: 'Cậu về muộn. Đèn còn để, thức ăn đã đậy lại.',
      },
    ],
  },
  {
    id: 'd17',
    day: 17,
    title: 'Bị hỏi lại',
    pastLead: 'Đêm đầu tiên hiện lại, rõ hơn cậu tưởng.',
    futureLead: 'Nếu đổi bây giờ, những ngày sau sẽ kể một câu chuyện khác.',
    body: 'Người ta hỏi lại thứ cậu đã cầm đêm ấy. Lần này họ đợi câu trả lời thật.',
    echo: keepEcho,
    choices: [
      {
        text: 'Vẫn giữ',
        tag: 'van_giu',
        result: 'Cậu vẫn giữ. Bàn tay đã quen trọng lượng ấy.',
      },
      {
        text: 'Đổi ý',
        tag: 'doi_y',
        result: 'Cậu đổi. Thứ kia nằm vào tay, thứ cũ trả lại cho bàn.',
      },
    ],
  },
  {
    id: 'd18',
    day: 18,
    title: 'Việc ban đêm',
    body: 'Có người cần một chân đi đêm. Trả công rõ. Giấc thì mất.',
    choices: [
      {
        text: 'Nhận',
        tag: 'nhan_dem',
        result: 'Cậu nhận. Đêm ấy phố dài hơn ban ngày.',
        labels: { money: 'khá hơn một chút' },
      },
      {
        text: 'Đi ngủ',
        tag: 'di_ngu',
        result: 'Cậu đi ngủ. Sáng ra giày vẫn ở đúng chỗ.',
      },
    ],
  },
  {
    id: 'd19',
    day: 19,
    title: 'Điềm',
    body: 'Giày đặt lên bàn một mảnh nhiễu cậu đã nhặt. Nó không bảo cậu phải làm gì. Nó chỉ nằm đó.',
    choices: [
      {
        text: 'Tin điềm này',
        tag: 'tin_diem',
        result: 'Cậu tin vừa đủ để đi chậm hơn một nhịp.',
      },
      {
        text: 'Coi như gió',
        tag: 'coi_gio',
        result: 'Cậu gấp mảnh lại. Gió vẫn ở ngoài cửa.',
      },
    ],
  },
  {
    id: 'd20',
    day: 20,
    title: 'Một dòng cho người sau',
    pastLead: 'Kiếp này đã gần kín những ngày đã sống.',
    futureLead: 'Người mở mắt sau cậu sẽ thấy mặt bàn này.',
    body: 'Trên bàn có chỗ trống vừa một câu. Viết hay không, ngày mai kiếp này vẫn khép.',
    choices: [
      {
        text: 'Viết một dòng',
        tag: 'viet_dong',
        result: 'Cậu viết một dòng. Mực khô chậm.',
      },
      {
        text: 'Để trống',
        tag: 'khong_viet',
        result: 'Cậu để trống. Khoảng trống cũng là một câu.',
      },
    ],
  },
  {
    id: 'd21',
    day: 21,
    title: 'Ngày khép',
    pastLead: 'Cậu đứng nhìn lại cả mùa đi.',
    futureLead: 'Phía trước là một bàn khác, một người khác, cùng đôi giày này.',
    body: 'Phố thở đều. Việc của kiếp này đã xong phần cậu làm được.',
    echo: (tags) => {
      const kept =
        tags.includes('giu_chia') && !tags.includes('giu_giay')
          ? 'Chìa khóa vẫn nằm trong tay.'
          : 'Xấp giấy vẫn nằm trong tay.';
      const wrote = tags.includes('viet_dong') ? ' Dòng mực vừa khô.' : '';
      return kept + wrote;
    },
    ending: true,
    choices: [
      {
        text: 'Đặt lại lên bàn cho người sau',
        tag: 'trao_lai',
        result: 'Cậu đặt lại. Bàn nhận. Giày còn trên chân.',
        labels: { status: 'người để lại', bond: 'một mình' },
      },
      {
        text: 'Cầm theo đến hết đường',
        tag: 'cam_theo',
        result: 'Cậu cầm theo. Đường hết, thứ ấy vẫn còn.',
        labels: { status: 'người cầm theo' },
      },
    ],
  },
];
