import type { Roadmap } from "../types";

// Turkish. Everything is a suffix that follows vowel harmony, so each concept asks for many
// different stems to show the harmony and consonant changes (kitap → kitabı, git → gidiyor).
const tr: Roadmap = {
  lang: "tr",
  name: "Turkish",
  travel: "Traveling around Turkey: Istanbul's ferries and bazaars, long-distance buses, pensions and hotels, Cappadocia, the Aegean coast, tea gardens and street food",
  concepts: [
    // A1
    { id: "being", level: "A1", name: "To be: -(y)ım, -sın", after: [], focus: "personal endings for 'to be' with vowel harmony: öğrenciyim, yorgunum, Türk müsün?, o doktor, evdeyiz, hazır mısınız?; negative with değil: hasta değilim, burası pahalı değil; a mix of nouns and adjectives with front and back vowels" },
    { id: "plurals", level: "A1", name: "Plurals, bu / şu / o", after: [], focus: "plural -ler / -lar by vowel harmony (evler, arabalar, kitaplar, çocuklar), demonstratives bu, şu, o (bu ev, şu çanta, o adam, bunlar ne?), and numbers or çok with a singular noun: iki çay, üç kişi, beş lira, çok insan, birkaç gün" },
    { id: "cases", level: "A1", name: "Where: -de, -e, -den", after: [], focus: "locative, dative and ablative with harmony and hard-consonant changes: evdeyim, parkta, otobüste; okula, eve, Ankara'ya; İstanbul'dan, işten, Türkiye'den; answer Nerede?, Nereye?, Nereden? in short sentences" },
    { id: "iyor", level: "A1", name: "Present tense -iyor", after: ["being"], focus: "present continuous -(i)yor for now and current plans: geliyorum, gidiyorsun (git → gid-), yapıyor, okuyoruz, bekliyorlar (bekle → bekli-); negative gelmiyorum; questions geliyor musun?, ne yapıyorsun?, bu akşam ne yapıyorsunuz?" },
    { id: "possessives", level: "A1", name: "My, your & var / yok", after: ["being"], focus: "possessive suffixes with harmony and softening (evim, evin, evi, evimiz; arabam, araban, arabası; kitap → kitabım) and having with var / yok: bir kardeşim var, zamanım yok, araban var mı?, burada eczane var mı?, adım Ayşe" },
    { id: "questions", level: "A1", name: "Questions & mı", after: [], focus: "the question particle mı / mi / mu / mü written separately, with harmony (Çay mı kahve mi?, Pahalı mı?) and question words ne, kim, nerede, ne zaman, nasıl, neden, kaç, hangi: Bu ne kadar?, Saat kaç?, Adın ne?, Nerelisin?, Kaç yaşındasın?" },
    { id: "want", level: "A1", name: "Want to: -mek istiyorum", after: ["iyor"], focus: "istemek with a noun or infinitive: bir çay istiyorum, gitmek istiyorum, Türkçe öğrenmek istiyorum; sevmek with -meyi (yüzmeyi seviyorum, okumayı sevmiyorum) and başlamak with -meye (çalışmaya başlıyorum)" },

    // A2
    { id: "past", level: "A2", name: "Past tense -di", after: ["iyor"], focus: "past -di with harmony and -ti after hard consonants: geldim, gittin, yaptı, okuduk, baktım, içtiniz, gördüler; negative gelmedim; question geldin mi?; the past of 'to be': evdeydim, yorgundum, hastaydı; with dün, geçen hafta, iki yıl önce" },
    { id: "accusative", level: "A2", name: "Definite object -(y)i", after: ["iyor"], focus: "accusative -(y)ı / -i / -u / -ü for definite objects vs. bare indefinite ones: kitap okuyorum vs. kitabı okuyorum, su içtim vs. suyu içtim; seni seviyorum, bu filmi izledin mi?, Ali'yi tanıyor musun?, arabamı, annesini" },
    { id: "genitive", level: "A2", name: "Ali'nin arabası", after: ["possessives"], focus: "genitive-possessive pairs: Ali'nin arabası, evin kapısı, benim annem, onun adı, İstanbul'un merkezi, otelin adresi; vs. compounds without genitive: Türk kahvesi, otobüs durağı, tren istasyonu, oda numarası" },
    { id: "future", level: "A2", name: "Future -ecek", after: ["iyor"], focus: "future -(y)ecek / -(y)acak with softening before vowels: geleceğim, yapacaksın, gideceğiz (git → gid-), olacak, ne yapacaksın?; negative gelmeyeceğim; with yarın, haftaya, seneye, bir gün" },
    { id: "aorist", level: "A2", name: "Aorist: habits & offers", after: ["iyor"], focus: "the aorist for habits, general truths, offers and promises: her gün kahve içerim, hafta sonu geç kalkarım, sigara içmem, o gelmez; çay alır mısınız?, pencereyi açar mısın?, yarın ararım; irregulars gelir, alır, olur, bilir, verir; contrast şu an çalışıyorum" },
    { id: "ability", level: "A2", name: "Can: -ebil-, -eme-", after: ["aorist"], focus: "ability and permission with -(y)ebil-: yüzebilirim, gelebilir misin?, burada oturabilir miyim?, yağmur yağabilir; inability with -(y)eme-: gelemem, anlayamadım, uyuyamıyorum, bulamıyorum" },
    { id: "must", level: "A2", name: "Must: -meli, lazım", after: ["possessives", "want"], focus: "obligation and need: gitmeliyim, dikkat etmelisin, gitmem lazım, yarın erken kalkmam gerek, gitmek zorundayım, gelmene gerek yok, bunu yapmamalısın" },
    { id: "imperative", level: "A2", name: "Commands & let's", after: ["iyor"], focus: "commands for sen and siz: gel / gelin, otur / oturun, bak / bakın; negative gelme, korkma, unutmayın; polite requests bakar mısınız?, lütfen; let's with -(y)elim (gidelim, bakalım); third person -sin (gelsin, beklesin)" },
    { id: "with", level: "A2", name: "-le, -li, -siz", after: ["cases"], focus: "with and without: ile / -(y)le (arkadaşımla, otobüsle, trenle, kartla ödedim), -li for having (sütlü kahve, bahçeli ev, deniz manzaralı oda, İzmirliyim) and -siz for lacking (şekersiz çay, parasız, internetsiz)" },
    { id: "compare", level: "A2", name: "Comparisons", after: ["cases", "being"], focus: "comparisons with the ablative: İstanbul Ankara'dan (daha) büyük, bu daha ucuz, çok daha iyi, daha az; superlatives with en (en güzel, en iyi, en yakın otel); equality with kadar: senin kadar uzun, benim kadar yorgun" },

    // B1
    { id: "mis", level: "B1", name: "-di vs. -miş", after: ["past"], focus: "-miş for what you didn't witness, heard or inferred vs. -di for what you saw: Ali evlenmiş, yağmur yağmış (the ground is wet), ne kadar büyümüşsün! (surprise), dükkân kapalıymış, hastaymış; vs. dün yağmur yağdı" },
    { id: "iyordu", level: "B1", name: "Was doing & used to", after: ["past", "aorist"], focus: "past continuous -iyordu (uyuyordum, telefon çaldı; o sırada ne yapıyordun?) and past habit -erdi (çocukken her yaz köye giderdik, eskiden çok çay içerdim), contrasted with simple -di" },
    { id: "if", level: "B1", name: "If: -se", after: ["aorist"], focus: "real conditions with -se: yağmur yağarsa evde kalırız, gelirsen haber ver, istersen birlikte gideriz, vaktin olursa ara, gelmezse ne yaparız?; with nouns and var: zamanın varsa, sorunuz varsa, pahalıysa almayalım" },
    { id: "en", level: "B1", name: "Relative clauses -en", after: ["accusative", "cases"], focus: "subject participles in -(y)en: gelen adam, kapıda bekleyen kadın, İstanbul'da yaşayan arkadaşım, Türkçe bilen biri, burada çalışanlar, bu otobüse binenler; and as nouns: gelenler, kazanan" },
    { id: "dik", level: "B1", name: "Relative clauses -dik", after: ["genitive", "past", "accusative"], focus: "object participles with possessive endings: okuduğum kitap, oturduğumuz ev, gittiğin şehir, dün aldığım ayakkabılar, tanıdığım biri; future -(y)eceği: gideceğimiz yer, kalacağımız otel" },
    { id: "time", level: "B1", name: "When: -ince, -ken", after: ["cases", "aorist"], focus: "time clauses: eve gelince, yürürken, küçükken, yemekten önce / yemeden önce, işten sonra / işi bitirdikten sonra, ben gelene kadar, geldiğin zaman, -dığından beri (taşındığımdan beri)" },
    { id: "reason", level: "B1", name: "Because & so that", after: ["dik", "want"], focus: "reason and purpose: çünkü, bu yüzden, onun için; için with infinitives and nouns (öğrenmek için, senin için); -diği için (yorgun olduğum için gelmedim, yağmur yağdığı için); diye for purpose (geç kalmayayım diye taksiye bindim)" },

    // B2
    { id: "noun-clauses", level: "B2", name: "That-clauses: -dığını", after: ["dik", "want"], focus: "noun clauses instead of 'that': geldiğini biliyorum, ne dediğini anlamadım, nerede oturduğunu bilmiyorum, ne zaman geleceğini söyledi mi?; -mesini for wanting and asking (gitmesini istiyorum, gelmeni bekliyorum, beklemeyi sevmiyorum)" },
    { id: "unreal", level: "B2", name: "Unreal ifs & keşke", after: ["if", "iyordu"], focus: "unreal conditions and wishes: param olsa alırdım, yerinde olsam gitmezdim, zamanım olsaydı gelirdim, bilseydim söylerdim; keşke burada olsan, keşke gelseydin, keşke söylemeseydim" },
    { id: "passive", level: "B2", name: "Passive: -il, -in", after: ["aorist", "past"], focus: "passive with -il- / -in- / -n-: bu ev 1900'de yapıldı, kapı açıldı, toplantı ertelendi, bu kelime nasıl okunur?, bu nasıl yapılır?, burada sigara içilmez (impersonal), her yerde Türkçe konuşulur, kim tarafından yazıldı?" },
    { id: "causative", level: "B2", name: "Causative: -dir, -t", after: ["accusative", "past"], focus: "causative suffixes for making or having someone do something: arabayı yıkattım, saçımı kestirdim, ceketimi temizlettim, beni güldürdü, bizi beklettiler, çocuğu uyuttu, öğretmen bize kitap okuttu; yapmak → yaptırmak" },
    { id: "probability", level: "B2", name: "Probably: -dır, -miştir", after: ["mis", "being"], focus: "-dır for assumption: evdedir, yorgunsundur, şimdi uyuyordur, çoktan gitmiştir, unutmuştur; with herhalde, galiba, belki; and -dır in facts and formal statements: Ankara Türkiye'nin başkentidir, giriş ücretsizdir" },
    { id: "reported", level: "B2", name: "Reported speech: diye", after: ["mis", "future"], focus: "reporting with demek and diye: 'Yarın gelirim' dedi, ne zaman gelirsin diye sordu, geç kalırım diye korktum; -mış to pass on what was said (gelecekmiş, gelmeyecekmiş, toplantı iptal edilmiş); söylediğine göre" },
    { id: "reflexive", level: "B2", name: "Reflexive & reciprocal", after: ["accusative"], focus: "reflexive -n- (yıkanmak, giyinmek, hazırlanmak) and reciprocal -(i)ş- (görüşmek, buluşmak, tanışmak, anlaşmak, kucaklaşmak) and kendi: kendim yaptım, kendine iyi bak, kendi evim, birbirimizi tanıyoruz, yarın görüşürüz" },

    // C1
    { id: "converbs", level: "C1", name: "Converbs: -ip, -erek", after: ["time"], focus: "converbs that link actions: kalkıp gitti, gülerek anlattı, yürüyerek gittik, düşünmeden konuştu, okudukça daha çok seviyorum, eve gelir gelmez uyudum, buraya geleli iki yıl oldu" },
    { id: "concessive", level: "C1", name: "Even if: -se bile", after: ["if", "unreal"], focus: "concession: gelse bile, yorgun olsam da giderim, ne yaparsan yap, nereye gidersen git, her ne kadar zor olsa da, yağmura rağmen, yorgun olmasına rağmen, bildiği halde söylemedi" },
    { id: "as-if", level: "C1", name: "As if: -miş gibi", after: ["mis", "unreal"], focus: "as if and as though: hiçbir şey olmamış gibi, her şeyi biliyormuş gibi davranıyor, sanki beni tanımıyormuş gibi, sanki ağlayacakmış gibi, uyuyor gibi yaptı, delicesine çalışıyor" },
    { id: "past-perfect", level: "C1", name: "-mişti & -ecekti", after: ["mis", "iyordu"], focus: "past perfect and plans that didn't happen: ben geldiğimde o çoktan gitmişti, daha önce hiç görmemiştim, gelecektim ama işim çıktı, tam çıkacaktım ki telefon çaldı, arayacaktın hani?" },
    { id: "particles", level: "C1", name: "Particles: de, bile, ya, ki", after: ["questions", "reason"], focus: "particles that add attitude: de / da (ben de geldim, sen de mi?, gel de gör), bile (o bile biliyor), ya (ya gelmezse?, ya, öyle mi?), hani (hani söz vermiştin?), işte, ki (öyle yorgunum ki…), güzel mi güzel" },
    { id: "formal", level: "C1", name: "Formal: -mekte, takdirde", after: ["passive", "noun-clauses"], focus: "formal and written Turkish: -mektedir (çalışmalar sürmektedir, fiyatlar artmaktadır), -diği takdirde, -mek suretiyle, -e göre, -e ilişkin, -mesi gerekmektedir, and -dığından in place of -dığı için" },
  ],
};

export default tr;
