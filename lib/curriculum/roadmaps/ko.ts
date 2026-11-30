import type { Roadmap } from "../types";

// Korean. Levels track roughly TOPIK 1 (A1) to TOPIK 6 (C1).
const ko: Roadmap = {
  lang: "ko",
  name: "Korean",
  travel: "Traveling around Korea: the Seoul subway and KTX trains, ordering at restaurants and cafés, markets, convenience stores, guesthouses, Busan and Jeju, asking for directions",
  concepts: [
    { id: "copula", level: "A1", name: "이에요 / 예요", after: [], focus: "identity with 이에요 (after a consonant) and 예요 (after a vowel), negative 이/가 아니에요: 저는 학생이에요, 제 친구예요, 여기는 서울이 아니에요; 이거, 그거, 저거 and 뭐예요?" },
    { id: "particles-basic", level: "A1", name: "은/는, 이/가, 도, 의", after: ["copula"], focus: "topic 은/는, subject 이/가, also 도, possessive 의 (often dropped or fused: 제 친구, 우리 엄마), and 하고 / (이)랑 for and, with: 저는 커피하고 빵을 먹어요, 저도 학생이에요" },
    { id: "object-place", level: "A1", name: "을/를, 에, 에서", after: ["particles-basic"], focus: "을/를 for objects, 에 for time and destination, 에서 for where an action happens and for from, 한테 / 에게 for people: 학교에 가요, 카페에서 공부해요, 일곱 시에 일어나요, 친구한테 전화해요" },
    { id: "present", level: "A1", name: "Present -아요/어요", after: [], focus: "polite present 해요체 -아요/어요/해요 (가요, 먹어요, 마셔요, 공부해요), 안 for negation (안 가요, 공부 안 해요), and -고 있어요 for right now (지금 밥 먹고 있어요)" },
    { id: "itda", level: "A1", name: "있어요 and 없어요", after: ["object-place"], focus: "있어요 / 없어요 for existence and having (시간 있어요?, 동생이 없어요) with 위, 아래, 앞, 뒤, 옆, 안: 화장실이 어디에 있어요? 은행 옆에 있어요; also 맛있어요, 재미없어요" },
    { id: "numbers", level: "A1", name: "Two number systems", after: [], focus: "native Korean numbers for hours, ages and counters (세 시, 두 명, 커피 한 잔, 사과 다섯 개, 스무 살) vs Sino-Korean for minutes, money and dates (삼십 분, 만 오천 원, 시월 구 일), with 몇 and 얼마예요?" },
    { id: "past", level: "A1", name: "Past -았/었어요", after: ["present"], focus: "past tense -았/었어요 (갔어요, 먹었어요, 했어요, 마셨어요, 봤어요) with 어제, 지난주, 아까, and negative past with 안 (어제 학교에 안 갔어요)" },
    { id: "wants", level: "A1", name: "Wants and let's", after: ["present"], focus: "wants and suggestions: -고 싶어요 (한국에 가고 싶어요), -(으)ㄹ까요? for shall we / shall I (같이 갈까요?, 창문 열까요?), and -아요/어요 as let's (같이 먹어요)" },

    { id: "future", level: "A2", name: "-(으)ㄹ 거예요 vs -(으)ㄹ게요", after: ["present"], focus: "future and plans with -(으)ㄹ 거예요 (주말에 쉴 거예요, 내일 비가 올 거예요) vs the promise or offer -(으)ㄹ게요 (제가 할게요, 이따 전화할게요), and -(으)ㄹ래요 for what you'd like (뭐 먹을래요?)" },
    { id: "go-jiman", level: "A2", name: "-고, -지만, -거나", after: ["present"], focus: "linking clauses with -고 for and, then (밥 먹고 커피 마셔요, 싸고 맛있어요), -지만 for but (비싸지만 좋아요), and -거나 for or (주말에 영화를 보거나 쉬어요)" },
    { id: "aseo", level: "A2", name: "-아서/어서", after: ["past", "go-jiman"], focus: "-아서/어서 for cause (배가 고파서 먹었어요, 늦어서 죄송해요) and for a sequence where the first action sets up the second (친구를 만나서 영화를 봤어요, 앉아서 기다리세요); no past tense before -아서 and no commands after a cause" },
    { id: "nikka", level: "A2", name: "-(으)니까 vs -아서", after: ["aseo"], focus: "-(으)니까 for reasons, needed before commands and suggestions (비가 오니까 우산 가져가세요, 늦었으니까 택시 타요) and for discovery (집에 가니까 아무도 없었어요), contrasted with -아서" },
    { id: "requests", level: "A2", name: "Requests and commands", after: ["present"], focus: "requests and commands: -(으)세요 (여기 앉으세요), -아/어 주세요 (사진 좀 찍어 주세요, 천천히 말해 주세요), -지 마세요 (걱정하지 마세요), and softening with 좀" },
    { id: "ability", level: "A2", name: "Can, can't, 못", after: ["present"], focus: "ability and negation: -(으)ㄹ 수 있어요 / 없어요, 못 (못 가요, 수영 못 해요), -지 않아요, -지 못해요, and -(으)ㄹ 줄 알아요 / 몰라요 for knowing how (운전할 줄 알아요?)" },
    { id: "obligation", level: "A2", name: "Must, may, mustn't", after: ["requests"], focus: "must, may and mustn't: -아야/어야 해요 / 돼요 (일찍 일어나야 돼요), -아도/어도 돼요 (들어가도 돼요?), -(으)면 안 돼요 (여기서 사진 찍으면 안 돼요), and 안 -아도 돼요 (안 와도 돼요)" },
    { id: "if", level: "A2", name: "If: -(으)면", after: ["present"], focus: "conditions with -(으)면: 시간이 있으면 같이 가요, 비가 오면 집에 있을 거예요, 모르면 물어보세요, and -(으)면 좋겠어요 for wishes (주말에 날씨가 좋으면 좋겠어요)" },
    { id: "honorific", level: "A2", name: "Honorific -(으)시-", after: ["requests", "past"], focus: "honorific -(으)시- for elders and strangers (어디 가세요?, 선생님이 오셨어요), special forms 드시다, 주무시다, 계시다, 말씀하시다, 연세, 성함, and 께서, 께 (할머니께 선물을 드렸어요)" },
    { id: "formal", level: "A2", name: "Formal -습니다", after: ["copula", "present"], focus: "formal 합쇼체 for announcements, service and work: -ㅂ니다 / -습니다, -ㅂ니까? / -습니까?, -(으)십시오, 감사합니다, 처음 뵙겠습니다, and when to switch back to 해요체" },
    { id: "wa-ga", level: "A2", name: "은/는 vs 이/가", after: ["particles-basic", "itda"], focus: "은/는 vs 이/가: question words and new information take 이/가 (누가 왔어요? 민수가 왔어요), 은/는 for topic and contrast (고기는 먹지만 생선은 안 먹어요), 이/가 with 있다, 좋다, 필요하다, and the forms 제가, 내가, 누가" },

    { id: "modifiers", level: "B1", name: "Noun modifiers -는/-(으)ㄴ", after: ["past", "future"], focus: "modifiers before nouns: present -는 (먹는 사람), past -(으)ㄴ (어제 본 영화), future -(으)ㄹ (내일 할 일), adjectives -(으)ㄴ (예쁜 옷, 큰 집), and 있는 / 없는 (맛있는 식당)" },
    { id: "banmal", level: "B1", name: "반말 casual speech", after: ["present", "past"], focus: "반말 with friends and younger people: -아/어 (뭐 해? 밥 먹었어?), -자 (가자), -(이)야 (내 친구야), 나, 너, 내가, 네가, 응 and 아니, and when 반말 sounds rude" },
    { id: "experience", level: "B1", name: "Trying and experience", after: ["requests", "past"], focus: "trying and experience: -아/어 보다 (한번 먹어 보세요, 입어 봐도 돼요?), -아/어 봤어요, and -(으)ㄴ 적이 있다 / 없다 (한국에 가 본 적이 있어요?)" },
    { id: "purpose", level: "B1", name: "-(으)러, -(으)려고", after: ["future"], focus: "purpose and plans: -(으)러 가다 / 오다 (밥 먹으러 가요), -(으)려고 (하다) (운동하려고 일찍 일어났어요, 이사하려고 해요), -기 위해서 (건강을 위해서), and -기로 하다 (같이 가기로 했어요)" },
    { id: "time-clauses", level: "B1", name: "When, before, after", after: ["modifiers"], focus: "time clauses: -(으)ㄹ 때 (어렸을 때), -기 전에, -(으)ㄴ 후에 / 다음에, -는 동안, -자마자 (집에 오자마자 잤어요), and -(으)면서 (음악을 들으면서 공부해요)" },
    { id: "guessing", level: "B1", name: "It seems: 것 같다", after: ["modifiers"], focus: "guessing: -(으)ㄴ/는/(으)ㄹ 것 같다 (비가 올 것 같아요, 요즘 바쁜 것 같아요, 벌써 간 것 같아요), -겠- for a quick reaction (맛있겠다!, 힘드시겠어요), and -(으)ㄹ까 봐 for worry" },
    { id: "neunde", level: "B1", name: "-는데 background", after: ["go-jiman"], focus: "-는데 / -(으)ㄴ데 for background before a question or request (지금 마트에 가는데 같이 갈래?), mild contrast (비싼데 맛있어요), and -는데요 to soften or hint (제가 지금 좀 바쁜데요)" },
    { id: "nominalize", level: "B1", name: "-기 and -는 것", after: ["modifiers"], focus: "-기 and -는 것 to turn verbs into nouns: 요리하는 것을 좋아해요, 한국어는 배우기 쉬워요, -기 때문에 (비가 오기 때문에), -기 시작하다, -기 싫다" },
    { id: "endings", level: "B1", name: "-네요, -죠, -군요", after: ["present", "wants"], focus: "spoken endings: -네요 for something you just noticed (한국어 잘하시네요), -지요 / -죠 to confirm (덥죠?, 그렇죠), -군요 for realizing (아, 그렇군요), and -(으)ㄹ까요? for wondering (내일 비가 올까요?)" },

    { id: "reported", level: "B2", name: "Indirect speech -다고", after: ["banmal", "requests"], focus: "indirect speech: -다고 하다 (바쁘다고 했어요), -냐고 묻다, -자고 하다, -(으)라고 하다, -아/어 달라고 하다, and contractions -대요, -냬요, -재요, -래요 (민수가 내일 온대요)" },
    { id: "passive", level: "B2", name: "Passive and 있다 states", after: ["past", "wa-ga"], focus: "passive verbs -이/히/리/기- (보이다, 열리다, 잡히다, 팔리다, 안기다), -아/어지다 (만들어지다), and resulting states -아/어 있다 (문이 열려 있어요, 앉아 있어요) vs -고 있다" },
    { id: "causative", level: "B2", name: "Causative and -게 되다", after: ["passive"], focus: "causative verbs (먹이다, 입히다, 울리다, 웃기다, 재우다, 낮추다), -게 하다 (아이를 일찍 자게 했어요), and -게 되다 for how things turned out (한국에서 일하게 됐어요)" },
    { id: "concession", level: "B2", name: "Even if: -아도, -더라도", after: ["obligation", "neunde"], focus: "concession: -아도/어도 (비가 와도 갈 거예요), -더라도 (힘들더라도 끝까지 해요), -는데도 (약을 먹었는데도 안 나아요), and 아무리 -아도 (아무리 먹어도 배고파요)" },
    { id: "retrospective", level: "B2", name: "Recalling: -더라고요, -던", after: ["modifiers", "banmal"], focus: "recalling what you saw or felt: -더라고요 (그 식당 정말 맛있더라고요), -던 for past habits or unfinished actions (자주 가던 카페, 먹던 빵), and -았던 (처음 만났던 날)" },
    { id: "humble", level: "B2", name: "Humble speech", after: ["honorific", "formal"], focus: "humble forms and deference: 저 and 저희, 드리다 (말씀드릴게요), 여쭤보다, 뵙다, 모시다, titles with 님, and -(으)시- with 합쇼체 in service speech (주문하시겠습니까?, 이쪽으로 오십시오)" },
    { id: "spoken-endings", level: "B2", name: "-거든요, -잖아요", after: ["banmal", "endings"], focus: "-거든요 for the reason behind what you said (오늘 못 가요. 약속이 있거든요), -잖아요 for 'you know' (제가 말했잖아요), and -다니까요 to insist (괜찮다니까요)" },

    { id: "mishaps", level: "C1", name: "Close calls and outcomes", after: ["experience", "time-clauses"], focus: "outcomes and close calls: -(으)ㄹ 뻔했다 (넘어질 뻔했어요), -는 바람에 (늦잠을 자는 바람에 늦었어요), -고 말다 (결국 울고 말았어요), -아/어 버리다 (다 먹어 버렸어요), and -(으)ㄴ 김에" },
    { id: "likelihood", level: "C1", name: "Inference and judgment", after: ["guessing", "nominalize"], focus: "inference and judgment: -(으)ㄹ 리가 없다, -(으)ㄹ지도 모르다, -는 셈이다 (거의 다 끝난 셈이에요), -기 마련이다, -(으)ㄹ 수밖에 없다, and -나 보다 / -는 모양이다" },
    { id: "formal-style", level: "C1", name: "Formal and news style", after: ["humble", "nominalize"], focus: "formal and news-style speech: -(으)며, -고자, -에 따라, -에 대해, -에 의해, -(으)ㄴ/는 반면에, -뿐만 아니라, and the plain -다 / -ㄴ다 style (물가가 계속 오른다)" },
    { id: "hedging", level: "C1", name: "Hedging and softening", after: ["guessing", "spoken-endings"], focus: "hedging and softening: -(으)ㄹ걸요, -지 않을까요?, -(으)ㄴ/는 편이다 (매운 걸 잘 먹는 편이에요), -기는 하지만 (좋기는 하지만 비싸요), and -는 것 같기도 해요" },
  ],
};

export default ko;
