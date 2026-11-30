import type { Roadmap } from "../types";

// Vietnamese. Northern (Hà Nội) usage is the default; southern forms are noted in the focus text.
const vi: Roadmap = {
  lang: "vi",
  name: "Vietnamese",
  travel: "Traveling around Vietnam: motorbike taxis and sleeper buses, street food and markets, cafés, homestays, Hà Nội's Old Quarter, Hội An and the Mekong Delta",
  concepts: [
    { id: "address", level: "A1", name: "Pronouns and kinship terms", after: [], focus: "the address system: tôi, anh, chị, em, cô, chú, bác, ông, bà, cháu, bạn, chosen by age and relationship; self-reference shifts (Em chào anh, Cháu cảm ơn bác), calling with ơi (Chị ơi!), and polite ạ and dạ (Dạ, em cảm ơn chị ạ)" },
    { id: "la", level: "A1", name: "Là and identity", after: ["address"], focus: "là for identity with nouns (Tôi là sinh viên, Đây là bạn tôi), negative không phải là (Anh ấy không phải là người Mỹ), and no là before adjectives (Tôi mệt, never Tôi là mệt); đây, đó, kia" },
    { id: "co-khong", level: "A1", name: "Có…không questions", after: ["la"], focus: "yes/no questions with có…không (Anh có khỏe không?, Chị có muốn đi không?, Cái này có đắt không?), answers Có / Không / Dạ có, and phải không? to confirm (Anh là người Hà Nội, phải không?)" },
    { id: "classifiers", level: "A1", name: "Classifiers: con, cái", after: [], focus: "classifiers between a number or này / đó and the noun: con for animals (hai con mèo), cái for objects (cái bàn này), quyển / cuốn for books, chiếc for vehicles and single items, tờ, bức, người; các and những for plurals" },
    { id: "numbers", level: "A1", name: "Numbers, time, prices", after: [], focus: "numbers, time and prices: Mấy giờ rồi? (ba giờ rưỡi), Bao nhiêu tiền?, năm mươi nghìn (ngàn in the South), mốt and lăm (hai mươi mốt, ba mươi lăm), thứ hai, ngày mười tháng năm, mấy vs bao nhiêu" },
    { id: "question-words", level: "A1", name: "Gì, đâu, ai, bao giờ", after: ["la"], focus: "question words stay in place: gì (Anh tên gì?), đâu (Chị đi đâu?), ai, nào (cái nào?), sao / tại sao, thế nào; bao giờ and khi nào at the start ask about the future (Bao giờ anh đi?), at the end about the past (Anh đến bao giờ?)" },
    { id: "adjectives", level: "A1", name: "Rất, lắm, quá", after: [], focus: "adjectives as predicates with degree words: rất đẹp, đẹp lắm, đẹp quá!, hơi mệt, khá xa, không đắt lắm; adjectives follow the noun (nhà mới, áo đỏ, món này ngon)" },
    { id: "want", level: "A1", name: "Muốn, thích, cho tôi", after: ["co-khong"], focus: "wants, likes and needs: muốn + verb (Tôi muốn ăn phở), thích, cần, and ordering with cho tôi (Cho tôi một ly cà phê sữa đá; cốc in the North, ly in the South)" },

    { id: "aspect", level: "A2", name: "Đã, đang, sẽ", after: ["co-khong"], focus: "aspect markers đã (past), đang (in progress), sẽ (future), often dropped when a time word makes it clear (Hôm qua tôi đi chợ, Anh ấy đang ngủ, Mai em sẽ gọi), plus sắp (about to) and vừa / mới (just: Tôi vừa ăn xong)" },
    { id: "roi-chua", level: "A2", name: "Rồi and chưa", after: ["aspect"], focus: "rồi and chưa: …chưa? questions (Anh ăn cơm chưa?, Chị có gia đình chưa?), answers Rồi / Chưa, đã…rồi, vẫn chưa, and final rồi for a change (Mưa rồi!, Muộn rồi, đi thôi)" },
    { id: "particles", level: "A2", name: "À, nhé, nhỉ, đi", after: ["address", "co-khong"], focus: "final particles: à for a surprised check (Anh đi à?), nhé to soften suggestions and promises (Mai gặp nhé), nhỉ to seek agreement (Hôm nay nóng nhỉ?), đi to urge (Ăn đi!); in the South nha for nhé and ha for nhỉ" },
    { id: "location", level: "A2", name: "Của, ở, có", after: ["la", "classifiers"], focus: "possession and location: của (sách của tôi, often dropped: mẹ tôi), ở (Tôi ở Hà Nội, Anh ấy đang ở nhà), có for there is (Ở đây có nhà vệ sinh không?), and trên, dưới, trong, ngoài, trước, sau, bên cạnh" },
    { id: "compare", level: "A2", name: "Hơn, nhất, bằng", after: ["adjectives"], focus: "comparisons: hơn (Anh ấy cao hơn tôi), nhất (cái này đắt nhất), bằng (hai đứa cao bằng nhau), không…bằng (Tôi không cao bằng anh), giống, khác, and như" },
    { id: "requests", level: "A2", name: "Requests and đừng", after: ["want", "address"], focus: "requests: cho tôi + verb (Cho tôi xem), làm ơn, xin, giúp tôi, …được không? (Anh nói chậm được không?), đừng (Đừng lo), and hãy for gentle commands" },
    { id: "can", level: "A2", name: "Được, có thể, biết", after: ["want", "co-khong"], focus: "ability and permission: verb + được (Tôi nói được tiếng Việt), có thể…được không? (Anh có thể giúp tôi được không?), biết + verb for learned skills (biết bơi), and không được for not allowed (Ở đây không được hút thuốc)" },
    { id: "reasons", level: "A2", name: "Vì…nên, nhưng, hay", after: ["adjectives"], focus: "linking clauses: vì / tại vì / bởi vì…nên (Vì trời mưa nên tôi ở nhà), nhưng, mà (but), còn (as for), và, and hay in questions vs hoặc in statements (Anh uống trà hay cà phê?)" },
    { id: "experience", level: "A2", name: "Đã từng, bao giờ chưa", after: ["roi-chua"], focus: "experience: đã từng (Tôi đã từng sống ở Huế), …bao giờ chưa? (Anh đã bao giờ ăn bún chả chưa?), chưa bao giờ, chưa…lần nào, and lần đầu tiên" },
    { id: "time-clauses", level: "A2", name: "Khi, trước khi, sau khi", after: ["aspect"], focus: "time clauses: khi / lúc (Khi tôi đến thì anh ấy đi rồi), trước khi, sau khi, trong khi, cho đến khi, từ khi, and xong rồi for then (Ăn xong rồi đi)" },

    { id: "passive", level: "B1", name: "Bị vs được", after: ["aspect"], focus: "bị for unwelcome outcomes and được for good ones: Tôi bị mất ví, Anh ấy bị cảnh sát phạt, Em được thầy khen, được nghỉ; with states (bị cảm, bị ốm in the North / bị bệnh in the South, được thăng chức)" },
    { id: "if", level: "B1", name: "Nếu…thì", after: ["reasons"], focus: "conditions: nếu…thì (Nếu mai mưa thì mình ở nhà), giá mà / giá như for wishes, hễ…là (Hễ uống cà phê là mất ngủ), lỡ…thì for 'in case', and kẻo for 'or else' (Mặc áo vào kẻo lạnh)" },
    { id: "results", level: "B1", name: "Thấy, xong, hết, được", after: ["can", "aspect"], focus: "result complements after verbs: nhìn thấy, nghe thấy, tìm thấy, làm xong, ăn hết, mua được, hiểu ra, nhớ ra; negated with không…được or chưa…xong (Tôi không tìm thấy, Chưa làm xong)" },
    { id: "directions", level: "B1", name: "Ra, vào, lên, xuống", after: ["results"], focus: "directional verbs after the main verb: đi ra, chạy vào, đứng lên, ngồi xuống, mang về, quay lại, đi qua, cầm lấy, vứt đi, and nói to lên" },
    { id: "particles-2", level: "B1", name: "Chứ, mà, thôi, vậy", after: ["particles"], focus: "more final particles: chứ (Đi chứ!), mà for insisting (Em nói rồi mà), thôi for only or let's just (Đi thôi, Một chút thôi), cơ, hả for blunt questions, and vậy / thế (Sao vậy?, Làm gì thế?; vậy is more southern)" },
    { id: "relative", level: "B1", name: "Relative clauses with mà", after: ["location"], focus: "relative clauses after the noun, with or without mà: người (mà) tôi gặp hôm qua, cái áo chị mua, quán phở ở đầu ngõ, chỗ mà chúng ta ăn tối" },
    { id: "purpose", level: "B1", name: "Để for purpose", after: ["want", "reasons"], focus: "purpose with để (Tôi học tiếng Việt để nói chuyện với bà), để mà, cho for 'so that' (Nói to lên cho mọi người nghe), and nhằm in formal speech" },
    { id: "quoting", level: "B1", name: "Nói là, nghe nói", after: ["co-khong", "roi-chua"], focus: "reported speech and thoughts: nói (là), bảo, hỏi, nghĩ (là / rằng), nghe nói, and reported questions with có…không / chưa (Anh ấy hỏi em có đi không)" },
    { id: "for-others", level: "B1", name: "Cho, giúp, hộ", after: ["requests"], focus: "doing things for others: cho (mua cho mẹ, làm cho tôi), giúp (giúp tôi với), hộ in the North and dùm / giùm in the South (Mở cửa hộ tôi; Mở cửa dùm tôi)" },

    { id: "causative", level: "B2", name: "Cho, để, bắt, làm", after: ["for-others", "passive"], focus: "causatives: cho for let (Mẹ cho tôi đi chơi), để (Để tôi làm), bắt for make or force (Thầy bắt cả lớp học lại), làm for cause (Bộ phim làm tôi khóc), and khiến in formal speech" },
    { id: "neg-emphasis", level: "B2", name: "Chẳng, đâu, làm gì có", after: ["particles-2"], focus: "emphatic negation: chẳng / chả (Chẳng ai biết), không hề, đâu (Tôi không biết đâu), có…đâu (Tôi có nói gì đâu!), làm gì có (Làm gì có chuyện đó), and …cả (Tôi không hiểu gì cả)" },
    { id: "concession", level: "B2", name: "Mặc dù, tuy…nhưng", after: ["reasons", "if"], focus: "concession: mặc dù / dù…nhưng (Mặc dù mệt nhưng anh ấy vẫn làm), tuy…nhưng, cho dù…cũng, dù sao (thì), and vẫn or cũng for still" },
    { id: "indefinite", level: "B2", name: "Ai cũng, gì cũng", after: ["question-words", "neg-emphasis"], focus: "question words as any or no: Ai cũng biết, Đi đâu cũng được, Ăn gì cũng ngon, Không ai đến, Chẳng có gì, Bao nhiêu cũng được, and Lúc nào cũng bận" },
    { id: "cang", level: "B2", name: "Càng…càng", after: ["compare"], focus: "the more…: càng…càng (Càng học càng thích), ngày càng (Thành phố ngày càng đông), càng ngày càng, and thêm or nữa for more (ăn thêm đi, một chút nữa)" },
    { id: "emphasis", level: "B2", name: "Chính, ngay, mới vs đã", after: ["time-clauses", "particles-2"], focus: "emphasis: chính (chính tôi, chính là nó), ngay (ngay bây giờ, ngay cả), cả…cũng (Cả nhà cũng đi), đến…cũng (Đến trẻ con cũng biết), and mới vs đã for later or sooner than expected (Mười giờ anh ấy mới đến)" },

    { id: "formal", level: "C1", name: "Formal and service speech", after: ["requests", "particles-2"], focus: "formal and service speech: thưa, kính, xin phép, quý khách, quý vị, xin mời, xin vui lòng, vâng / dạ, trân trọng, and polite refusals (Dạ, để em xem lại đã)" },
    { id: "reduplicatives", level: "C1", name: "Reduplicative words", after: ["adjectives", "cang"], focus: "reduplicative words that soften or color a description: đo đỏ, xinh xinh, nhè nhẹ, lành lạnh, từ từ, vội vàng, sạch sẽ, lung tung, in natural descriptive sentences" },
    { id: "connectors", level: "C1", name: "Discourse connectors", after: ["concession"], focus: "discourse connectors: tuy nhiên, hơn nữa, do đó, vì vậy, thậm chí, không những…mà còn, chẳng những…mà còn, ngược lại, nói cách khác, dẫu vậy" },
    { id: "hedging", level: "C1", name: "Hình như, chắc, e là", after: ["quoting", "if"], focus: "hedging and inference: hình như…thì phải (Hình như anh ấy về rồi thì phải), có lẽ, chắc (là), chưa chắc, Không biết…có…không, hay là for suggestions, and e là (I'm afraid)" },
    { id: "topic", level: "C1", name: "Thì, còn, là for contrast", after: ["emphasis"], focus: "topic and contrast with thì, còn and là: Tôi thì không thích, Nói thì dễ, làm thì khó, Anh ấy đi rồi còn tôi ở lại, Đẹp thì đẹp thật nhưng đắt, and Thế là xong" },
  ],
};

export default vi;
