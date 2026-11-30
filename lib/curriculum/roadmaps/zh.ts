import type { Roadmap } from "../types";

// Mandarin Chinese. Levels track roughly HSK 1 (A1) to HSK 6 (C1). Shared concepts use simplified
// characters; the zh-TW line uses traditional characters and Taiwan usage.
const zh: Roadmap = {
  lang: "zh",
  name: "Mandarin Chinese",
  travel: "Traveling around China: high-speed trains and the metro, hotels, ordering food, paying by phone, bargaining at markets, asking for directions",
  concepts: [
    { id: "shi-you-zai", level: "A1", name: "是, 有, 在", after: [], focus: "是 for identity (我是老师), 有 for having and there is (我有两个哥哥, 这儿有银行吗?), 在 for location (他在家, 厕所在哪儿?), and 没有 as the negative of 有" },
    { id: "questions", level: "A1", name: "吗, 呢, question words", after: [], focus: "yes/no questions with 吗 and A-not-A (你去不去?, 好不好?), follow-up 呢 (我很好，你呢?), and question words in place: 什么, 谁, 哪儿, 几, 多少, 怎么, 为什么, 什么时候" },
    { id: "measure", level: "A1", name: "Measure words", after: [], focus: "measure words between a number or 这/那 and the noun: 一个人, 两本书, 三张票, 一杯咖啡, 一件衣服, 一条裤子, 一只猫, 这家饭店; 两 vs 二, 几个 vs 多少" },
    { id: "time", level: "A1", name: "Time, dates, money", after: [], focus: "time, dates and money: 三点半, 差五分八点, 星期一, 五月三号, 二十块 (钱), 多少钱?; time words go before the verb (我明天去, 他八点上班)" },
    { id: "bu-mei", level: "A1", name: "不 vs 没", after: ["shi-you-zai"], focus: "不 vs 没: 不 for habits, wishes and the future (我不喝酒, 明天不去), 没(有) for the past and with 有 (我昨天没去, 没有时间); 不是, 不要, and 别 for don't" },
    { id: "adjectives", level: "A1", name: "很 + adjective", after: ["shi-you-zai"], focus: "adjectives as predicates without 是: 很 + adjective (今天很热), 太…了, 有点儿 for mild complaints (有点儿贵), 非常, 不太, and adjective + 的 before nouns (很好吃的菜)" },
    { id: "want", level: "A1", name: "想, 要, 喜欢", after: [], focus: "wanting and liking: 想 (would like: 我想喝茶), 要 (want, order: 我要一杯咖啡), 喜欢 + verb (喜欢游泳), 不想 vs 不要, and 请 + verb for polite requests (请坐)" },
    { id: "de", level: "A1", name: "的 for possession", after: ["shi-you-zai"], focus: "的 for possession and description: 我的书, 老师的车, dropping 的 with family and close ties (我妈妈, 我们学校), and 的 standing in for a noun (红的, 这是我的)" },

    { id: "le-done", level: "A2", name: "了 for completed actions", after: ["bu-mei"], focus: "verb + 了 for completed actions, especially with a quantified object (我买了两本书, 他喝了三杯咖啡), negated with 没 and no 了 (我没买), and questions with 了吗 or 了没有" },
    { id: "le-change", level: "A2", name: "了 for change", after: ["bu-mei", "adjectives"], focus: "sentence-final 了 for a new situation or change of state (下雨了, 我饿了, 他是大学生了, 我不去了) and imminence with 快…了 and 要…了 (快到了, 火车要开了)" },
    { id: "guo", level: "A2", name: "过 for experience", after: ["le-done"], focus: "verb + 过 for life experience (你去过上海吗?, 我吃过北京烤鸭), negated with 没…过 (我从来没坐过飞机), contrasted with 了" },
    { id: "zai", level: "A2", name: "在 for ongoing actions", after: ["shi-you-zai"], focus: "actions in progress with 在 / 正在 + verb, often with 呢 (他在吃饭呢, 我正在开会), negated with 没在, and 在 + place + verb (我在家看电视)" },
    { id: "modals", level: "A2", name: "会, 能, 可以", after: ["want", "bu-mei"], focus: "会 for learned skills (我会游泳) and likely futures (明天会下雨), 能 for ability or circumstances (我今天不能来), 可以 for permission (这儿可以拍照吗?), plus 应该 and 得 (děi) for must" },
    { id: "compare", level: "A2", name: "比 comparisons", after: ["adjectives"], focus: "comparisons: A 比 B + adjective with no 很 (他比我高), 比…多了 / 一点儿 / 得多, 比…更, 没有…那么, 跟…一样 / 不一样, and 最" },
    { id: "prepositions", level: "A2", name: "从, 到, 离, 往, 给", after: ["shi-you-zai", "time"], focus: "place and direction phrases before the verb: 在 (在家吃饭), 从…到 (从北京到上海), 离 (离这儿远吗?), 往 (往前走, 往左拐), 给 (给妈妈打电话), 跟 (跟朋友去)" },
    { id: "choice", level: "A2", name: "还是 vs 或者", after: ["questions"], focus: "还是 in questions (你喝茶还是咖啡?) vs 或者 in statements (周末我看书或者看电影), plus 还是…吧 for 'had better' (你还是去吧)" },
    { id: "de-manner", level: "A2", name: "得 for how well", after: ["adjectives"], focus: "得 complements for manner and degree: 他说得很快, 你汉语说得真好, 我昨天睡得不好; with an object, repeat the verb or front the object (他说中文说得很流利, 他中文说得很流利)" },
    { id: "because", level: "A2", name: "因为, 所以, 虽然", after: ["adjectives"], focus: "linking clauses: 因为…所以 (因为下雨，所以我们没去), 但是 / 可是, 虽然…但是 (虽然很贵，但是很好吃), and 不过" },
    { id: "time-clauses", level: "A2", name: "以前, 以后, 的时候", after: ["time", "le-done"], focus: "time clauses: …的时候, …以前, …以后, 先…再… (先吃饭再走), 然后, and 一…就… (我一到家就睡觉了)" },

    { id: "resultative", level: "B1", name: "Result complements", after: ["le-done"], focus: "resultative complements for the outcome: 看完, 听懂, 找到, 做好, 写错, 洗干净, 记住, 睡着 (shuìzháo); negated with 没 (我没听懂), and questions like 你吃完了吗?" },
    { id: "directional", level: "B1", name: "Direction complements", after: ["resultative"], focus: "directional complements: simple (上来, 下去, 进来, 出去, 回来) and compound (拿出来, 带回去, 站起来, 走进教室来), with place objects before 来 / 去 (回家去, 进屋来)" },
    { id: "potential", level: "B1", name: "听得懂, 买不到", after: ["resultative", "modals"], focus: "potential complements with 得 / 不: 听得懂 / 听不懂, 看不清楚, 买不到, 吃不下, 找不到, 睡不着, 来得及 / 来不及, 受不了" },
    { id: "ba", level: "B1", name: "把 sentences", after: ["resultative"], focus: "the 把 construction for doing something to a specific thing: 把门关上, 请把护照给我, 把书放在桌子上, 我把作业写完了, 别把钥匙忘了; the verb needs a result or complement" },
    { id: "bei", level: "B1", name: "被 passive", after: ["ba"], focus: "被 passive, often for unwelcome events: 我的手机被偷了, 他被老师批评了, 蛋糕被吃完了; colloquial 让 and 叫 with an agent (我的自行车让人骑走了)" },
    { id: "shi-de", level: "B1", name: "是…的 for past details", after: ["le-done", "questions"], focus: "是…的 to focus on the time, place, manner or person of a known past event: 你是什么时候来的?, 我是坐飞机来的, 是他告诉我的; 是 can drop in speech (你在哪儿买的?)" },
    { id: "zhe", level: "B1", name: "着 for states", after: ["zai"], focus: "着 for ongoing states (门开着, 他穿着一件红衣服), existence (墙上挂着一张画), and manner alongside another action (笑着说, 躺着看书, 走着去)" },
    { id: "relative", level: "B1", name: "Clauses with 的", after: ["de"], focus: "modifier clauses with 的 before the noun: 我昨天买的衣服, 穿红衣服的那个人, 你说的那家饭店, 会说中文的人" },
    { id: "if", level: "B1", name: "如果, 要是, 只要", after: ["because"], focus: "conditions: 如果 / 要是…(的话)，就… (如果明天下雨，我们就不去了), 只要…就 (as long as), 只有…才 (only if), and 除非" },
    { id: "jiu-cai", level: "B1", name: "就 vs 才", after: ["time-clauses"], focus: "就 vs 才 for earlier or later than expected: 他七点就来了 vs 他十点才来; 才 for 'only' with small amounts (才五块钱) and 就 for 'right away, then' (说完就走了)" },

    { id: "lian", level: "B2", name: "连…都, 一点儿也不", after: ["bu-mei", "measure"], focus: "emphasis with 连…都 / 也 (他连饭都没吃, 连小孩都知道) and 一 + measure word + 也 / 都 + negative (一个人也没有, 一点儿也不累, 一分钱都没有)" },
    { id: "yue", level: "B2", name: "越…越, 越来越", after: ["compare"], focus: "越…越 (越想越生气, 越快越好), 越来越 (天气越来越冷, 他的中文越来越好), and 再…也 (再忙也要吃饭)" },
    { id: "rhetorical", level: "B2", name: "Rhetorical questions", after: ["questions", "shi-de"], focus: "rhetorical questions: 不是…吗? (你不是说过吗?), 难道…吗? (难道你不知道吗?), 怎么会…呢?, 哪儿…啊 (我哪儿有钱啊), and 谁知道…" },
    { id: "duration", level: "B2", name: "Duration and 了…了", after: ["le-done", "le-change"], focus: "duration: verb + length of time (我等了半天), double 了 for still ongoing (我学了三年中文了), repeating the verb with an object (他看书看了两个小时), and negative duration (我三天没睡好了)" },
    { id: "concessive", level: "B2", name: "即使, 不管, 无论", after: ["if"], focus: "concession and 'no matter': 即使…也, 就算…也, 不管 / 无论…都 (不管多忙，他都去健身房), and 尽管…还是" },
    { id: "indefinite", level: "B2", name: "谁都, 什么都不", after: ["questions", "lian"], focus: "question words as 'any' or 'whatever': 谁都知道, 什么都不想吃, 哪儿也不去, 怎么也想不起来, and paired forms (想吃什么就吃什么, 谁先到谁买票)" },
    { id: "particles", level: "B2", name: "吧, 啊, 嘛", after: ["le-change", "questions"], focus: "mood particles: 吧 for suggestions and guesses (走吧, 你是老师吧?), 呢 for ongoing or follow-up, 啊 / 呀 for warmth or surprise (好啊!), and 嘛 for the obvious or urging (我早就说了嘛, 你说嘛), vs 吗" },

    { id: "formal", level: "C1", name: "Formal and written style", after: ["relative", "because"], focus: "formal speech: 对于, 关于, 由于, 通过, 进行 (进行讨论), 并 / 并且, 而, 以…为…, …之一 (最大的城市之一), and 在…方面 / 在…下" },
    { id: "softening", level: "C1", name: "Politeness and softening", after: ["particles", "modals"], focus: "politeness and softening: 麻烦你…, 能不能…?, 不好意思, 恐怕, 好像, 是不是…?, 要不…吧 (要不我们改天吧), 您 and 请问, and indirect refusals (我再考虑考虑)" },
    { id: "connectors", level: "C1", name: "Paired connectors", after: ["concessive", "if"], focus: "paired connectors for longer arguments: 不但…而且, 不仅…还, 既…又, 与其…不如, 宁可…也不, 否则, 何况, 甚至" },
    { id: "attitude", level: "C1", name: "反而, 居然, 毕竟", after: ["jiu-cai", "concessive"], focus: "attitude adverbs: 反而 (counter to expectation), 倒 / 倒是, 偏偏, 居然 / 竟然, 简直, 难怪, 果然, 毕竟, 总算" },
    { id: "topic", level: "C1", name: "Topic fronting, emphasis", after: ["ba", "lian"], focus: "fronted topics and emphasis: 这本书我看过, 饭我已经吃了, 这件事你别管; stressed 是 (他是很聪明), 就是 (就是他!), and 可 (这可不行, 你可别忘了)" },

    { id: "tw-1", only: ["zh-TW"], level: "A1", name: "Taiwan greetings, replies", after: [], focus: "everyday Taiwan Mandarin in traditional characters: 不會 in reply to 謝謝, 好喔, 對啊, 沒有啦 to brush off praise, 拜拜, 哈囉, 不好意思, 歹勢 (from Taiwanese); 這裡, 那裡, 哪裡 rather than 这儿, 哪儿, with no 儿 endings" },
    { id: "tw-2", only: ["zh-TW"], level: "A2", name: "有 + verb, Taiwan style", after: ["tw-1", "guo"], focus: "Taiwan grammar habits: 有 + verb for did or do (你有吃早餐嗎? 我有去, 我沒有去), 會 + adjective for 'is it…' (會不會冷? 不會啊), 用 as a general 'do, fix' verb (我幫你用一下), and 給 + person + verb (給我看)" },
    { id: "tw-3", only: ["zh-TW"], level: "B1", name: "Taiwan vs mainland words", after: ["tw-2"], focus: "Taiwan words where mainland usage differs, in natural sentences: 捷運, 計程車, 機車 (scooter), 腳踏車, 便利商店, 鳳梨, 馬鈴薯, 高麗菜, 影片, 網路, 品質, 資訊, 垃圾車" },
    { id: "tw-4", only: ["zh-TW"], level: "B2", name: "Casual Taiwan talk", after: ["tw-3", "particles"], focus: "casual Taiwan speech among friends: particles 啦, 喔, 耶, 齁, 欸; 超 + adjective (超好吃), 好扯, 傻眼, 真的假的, 很瞎, 機車 (annoying), 夯 (popular), 母湯 (no way, from Taiwanese)" },
  ],
};

export default zh;
