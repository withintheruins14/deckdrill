import type { Roadmap } from "../types";

// Japanese. Levels track roughly JLPT N5 (A1) to N1 (C1).
const ja: Roadmap = {
  lang: "ja",
  name: "Japanese",
  travel: "Traveling around Japan: trains and the Shinkansen, convenience stores, ryokan and onsen, ordering at restaurants, shrines and temples, asking for directions",
  concepts: [
    { id: "desu-masu", level: "A1", name: "です and ます", after: [], focus: "polite sentences: X は Y です (学生です), じゃありません / ではありません, でした; verbs in ます, ません, ました, ませんでした (行きます, 食べませんでした)" },
    { id: "particles-basic", level: "A1", name: "は, も, の, か", after: [], focus: "topic は, also も, linking の (私の友達, 日本の車), question か, and と for 'and' between nouns: これは私のかばんです, 田中さんも学生ですか, パンと牛乳を買いました" },
    { id: "particles-verbs", level: "A1", name: "を, に, で, へ", after: ["desu-masu"], focus: "verb particles: を for the object, に for time and destination, で for the place of an action and for means, へ for direction, から and まで: 駅で友達に会います, バスで学校へ行きます, 七時に起きます" },
    { id: "aru-iru", level: "A1", name: "ある and いる", after: ["particles-verbs"], focus: "existence and location: ある for things, いる for people and animals; 〜に〜があります, 〜は〜にいます, with 上, 下, 中, 前, 後ろ, 隣: 机の上に本があります, 猫はどこにいますか" },
    { id: "adjectives", level: "A1", name: "い and な adjectives", after: ["desu-masu"], focus: "い- and な-adjectives before nouns and at the end, present, negative and past: 高い, 高くない, 高かった; 静かな町, 静かじゃない, 静かでした; irregular いい → よくない, よかった" },
    { id: "numbers", level: "A1", name: "Questions, time, counters", after: [], focus: "question words (何, どこ, いつ, だれ, いくら, どうして) with times, prices and counters: 〜時〜分, 〜円, 〜つ, 一人, 二人, 〜本, 〜枚: りんごを三つください, 今何時ですか" },
    { id: "wants-invites", level: "A1", name: "Wants and invitations", after: ["particles-verbs"], focus: "wants and invitations: 〜たいです (日本へ行きたいです), 〜がほしいです, 〜ませんか (一緒に行きませんか), 〜ましょう, and 〜ましょうか to offer (窓を開けましょうか)" },

    { id: "te-form", level: "A2", name: "The て-form", after: ["particles-verbs"], focus: "the て-form to link actions in order (起きて、顔を洗って、出かけます), with adjectives (安くておいしい, 静かで便利), 〜てから, and requests with 〜てください (ちょっと待ってください)" },
    { id: "te-iru", level: "A2", name: "〜ている", after: ["te-form"], focus: "〜ている for actions in progress (今食べています), resulting states (結婚しています, 窓が開いています), habits (毎日走っています), and 住んでいる, 持っている, 知っている / 知りません" },
    { id: "rules", level: "A2", name: "May, mustn't, must", after: ["te-form"], focus: "permission, prohibition and obligation: 〜てもいいですか, 〜てはいけません, 〜なくてもいいです, 〜なければなりません, casual 〜なきゃ and 〜ちゃだめ" },
    { id: "plain-form", level: "A2", name: "Plain vs polite", after: ["desu-masu", "adjectives"], focus: "plain forms for casual speech with friends and family: 行く, 行かない, 行った, 行かなかった; 学生だ, 学生じゃない; dropping だ and か in casual questions (今日、暇?), contrasted with polite ます forms" },
    { id: "wa-ga", level: "A2", name: "は vs が", after: ["particles-basic", "aru-iru"], focus: "は for the topic or contrast vs が for new information and the subject: question words take が (誰が来ましたか) and so do answers (田中さんが来ました), が with 好き, 上手, 分かる, ある; contrastive は (肉は食べますが、魚は食べません)" },
    { id: "giving", level: "A2", name: "あげる, くれる, もらう", after: ["particles-verbs"], focus: "giving and receiving: あげる (giving outward), くれる (someone gives to me or my side), もらう (receive from someone with に or から): 友達が本をくれました, 母に花をあげました, 先生に辞書をもらいました" },
    { id: "experience", level: "A2", name: "〜たことがある, 〜たり", after: ["plain-form"], focus: "〜たことがある for experience (富士山に登ったことがあります, 一度もありません) and 〜たり〜たりする for listing activities (週末は掃除をしたり買い物をしたりします)" },
    { id: "reasons", level: "A2", name: "から, ので, けど", after: ["plain-form"], focus: "reasons and contrast: から, ので (softer, more polite), けど / が for but: 雨だから行かない, 電車が遅れたので遅刻しました, 高いけど買いたい; な before ので after nouns and な-adjectives (休みなので)" },
    { id: "compare", level: "A2", name: "Comparisons", after: ["adjectives"], focus: "comparisons: AはBより〜, BよりAのほうが〜, AとBとどちらが〜ですか, 〜の中で何が一番〜ですか, and 〜ほど〜ない (東京ほど高くない)" },
    { id: "relative", level: "A2", name: "Clauses before nouns", after: ["plain-form"], focus: "noun-modifying clauses with plain forms before the noun: 昨日買った本, 私が住んでいる町, 日本語が話せる人; が may become の inside the clause (母の作った料理)" },
    { id: "intentions", level: "A2", name: "Plans: 〜よう, つもり", after: ["plain-form", "wants-invites"], focus: "intentions and plans: volitional 〜(よ)う (行こう, 食べよう), 〜(よ)うと思っています, 〜つもりです and 〜ないつもりです, 〜予定です (来週大阪に行く予定です)" },
    { id: "final-particles", level: "A2", name: "よ, ね, よね", after: ["desu-masu"], focus: "sentence-final particles: よ to inform or assert (明日は休みですよ), ね to share or seek agreement (いい天気ですね), よね to check (これ、おいしいよね), and かな to wonder aloud (雨かな)" },

    { id: "potential", level: "B1", name: "Potential form", after: ["plain-form"], focus: "potential forms: 食べられる, 読める, 来られる, できる, and 〜ことができる; the object often takes が (漢字が読めます); 見える and 聞こえる vs 見られる and 聞ける" },
    { id: "to-tara", level: "B1", name: "Ifs with と and たら", after: ["plain-form"], focus: "conditionals: と for automatic results and directions (右に曲がると駅があります, 春になると暖かくなる) and たら for one-off conditions, 'when/after' and advice (駅に着いたら電話して, 〜たらどうですか)" },
    { id: "ba-nara", level: "B1", name: "Ifs with ば and なら", after: ["to-tara"], focus: "ば conditionals (安ければ買う, 行けば分かる, 〜ばよかった for regret) and なら for 'if that's the case' or advice on a topic (京都に行くなら秋がいい, 君が行くなら私も行く), contrasted with たら" },
    { id: "passive", level: "B1", name: "Passive", after: ["plain-form", "particles-verbs"], focus: "passive 〜られる: direct (先生に褒められた, この寺は七百年前に建てられた) and the suffering passive (雨に降られた, 隣の人にタバコを吸われた, 財布を盗まれた), with に for the doer" },
    { id: "te-helpers", level: "B1", name: "てしまう, ておく, てみる", after: ["te-form"], focus: "て-form helpers: 〜てしまう for completion or regret (casual 〜ちゃう: 全部食べちゃった), 〜ておく for in advance (予約しておきます, casual 〜とく), 〜てみる for trying (着てみてもいいですか), 〜てある (準備してある)" },
    { id: "te-favors", level: "B1", name: "Favors: てあげる, てくれる", after: ["giving", "te-form"], focus: "favors with the て-form: 〜てあげる, 〜てくれる (友達が手伝ってくれた), 〜てもらう (駅まで送ってもらった), and requests 〜てくれない?, 〜てもらえませんか, 〜ていただけませんか" },
    { id: "guess", level: "B1", name: "そう, かもしれない, でしょう", after: ["adjectives", "plain-form"], focus: "guesses and likelihood: 〜そう for how things look (おいしそう, 雨が降りそう, 元気そうですね; いい → よさそう), 〜かもしれない, 〜でしょう / だろう, and 〜と思います" },
    { id: "ndesu", level: "B1", name: "Explaining with 〜んです", after: ["plain-form", "reasons"], focus: "explanatory 〜んです / 〜の: giving or asking for reasons and background (どうしたんですか, 頭が痛いんです), softening requests (ちょっと聞きたいんですが…), casual 〜の? and 〜んだ" },
    { id: "quoting", level: "B1", name: "Quoting: と言う, って", after: ["plain-form"], focus: "quoting and thoughts: 〜と言いました, 〜と思います, 〜と聞きました, casual って (明日来るって), 〜という + noun (「さくら」という店), and 〜って何ですか" },
    { id: "purpose", level: "B1", name: "ために and ように", after: ["potential", "intentions"], focus: "purpose and goals: 〜ために (健康のために, 日本で働くために), 〜ように with potential or negative verbs (よく聞こえるように, 忘れないように), 〜ようになる (読めるようになった), 〜ようにする" },

    { id: "causative", level: "B2", name: "Causative", after: ["passive", "te-favors"], focus: "causative 〜させる for making or letting (子供に野菜を食べさせる, 友達を待たせた), 〜させてください / させてもらえますか to ask permission, and the causative-passive (部長に飲まされた, 一時間も待たされた)" },
    { id: "keigo", level: "B2", name: "Honorific and humble", after: ["te-favors", "passive"], focus: "respectful and humble keigo: honorific いらっしゃる, 召し上がる, おっしゃる, ご覧になる, お〜になる (お待ちになる); humble 参る, 申す, 伺う, いただく, 拝見する, お〜する (お持ちします); who is raised and who is lowered" },
    { id: "hearsay", level: "B2", name: "そうだ, らしい, みたい", after: ["guess", "quoting"], focus: "hearsay and inference: 〜そうだ after plain forms (雨が降るそうです), 〜らしい, 〜ようだ / みたい (誰もいないようだ), and みたいな / ような for likeness (夢みたい), contrasted with looks-like 〜そう" },
    { id: "hazu-wake", level: "B2", name: "はず, わけ, べき", after: ["guess", "ndesu"], focus: "expectation and logic: 〜はずだ / はずがない (もう着いたはずです), 〜わけだ (それで高いわけだ), 〜わけではない, 〜わけがない, 〜べきだ / べきではない (謝るべきだ)" },
    { id: "noni-temo", level: "B2", name: "Even if: ても, のに", after: ["to-tara", "reasons"], focus: "concession: 〜ても / 〜でも for even if (雨が降っても行きます, 高くても買う), question word + ても (いくら食べても太らない), and 〜のに for frustration or surprise (勉強したのに落ちた)" },
    { id: "tokoro", level: "B2", name: "ところ, ばかり, ながら", after: ["te-iru", "experience"], focus: "timing: 〜るところ (about to), 〜ているところ (in the middle of), 〜たところ (just did), 〜たばかり (recently did), plus 〜ながら (歩きながら話す) and 〜うちに (若いうちに, 暗くならないうちに)" },

    { id: "business-keigo", level: "C1", name: "Business keigo", after: ["keigo", "causative"], focus: "business and service keigo: でございます, 〜させていただきます, お〜いただけますか, 恐れ入りますが, 申し訳ございません, かしこまりました, 少々お待ちください, ご〜ください, and cushion phrases like お手数ですが" },
    { id: "formal-ni", level: "C1", name: "について, に対して…", after: ["relative", "passive"], focus: "formal relational phrases from news and work: 〜について, 〜に関して, 〜に対して, 〜によって, 〜として, 〜にとって, 〜にもかかわらず, 〜をきっかけに" },
    { id: "hedges", level: "C1", name: "Hedges and double negatives", after: ["hazu-wake", "hearsay"], focus: "hedges and layered negatives: 〜ような気がする, 〜んじゃないかな, 〜とは限らない, 〜ないこともない, 〜わけにはいかない, 〜ざるを得ない, and trailing off politely (ちょっと…, 〜んですけど…)" },
    { id: "emphasis", level: "C1", name: "こそ, さえ, どころか", after: ["ba-nara", "wa-ga"], focus: "emphatic particles: こそ (今度こそ), さえ / でさえ (名前さえ知らない, 時間さえあれば), まで (子供まで), すら, なんて (そんなことを言うなんて), and 〜どころか (休むどころか、もっと忙しくなった)" },
    { id: "mono-koto", level: "C1", name: "ものだ and ことだ", after: ["hazu-wake"], focus: "ものだ for natural truths and nostalgia (人は変わるものだ, 昔はよく遊んだものだ), ものか for flat refusal (行くものか), ことだ for advice (早く寝ることだ), and 〜ことにする / 〜ことになる for decisions" },
  ],
};

export default ja;
