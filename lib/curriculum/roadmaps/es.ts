import type { Roadmap } from "../types";

// Spanish. The demo decks (lib/demo/farm.json) cover Quedar and Coulda Woulda Shoulda.
const es: Roadmap = {
  lang: "es",
  name: "Spanish",
  travel: "Traveling around Mexico: buses, hotels, markets, street food, asking for directions, small towns and beaches",
  concepts: [
    { id: "be-have", level: "A1", name: "Ser, estar, tener, hay", after: [], focus: "ser vs. estar for identity vs. state and location; tener for age, hunger and obligation (tener que); hay for there is / there are" },
    { id: "ser-estar-2", level: "B2", name: "Ser vs. estar shifts", after: ["be-have"], focus: "adjectives whose meaning changes with ser or estar: listo, rico, aburrido, malo, verde, vivo, seguro" },
    { id: "becoming", level: "B2", name: "Becoming", after: ["ser-estar-2", "reflexive"], focus: "verbs of change: ponerse (moods, colors), volverse (lasting change), hacerse (effort, profession), quedarse (result: quedarse callado)" },

    { id: "present", level: "A1", name: "Present tense", after: [], focus: "regular -ar, -er and -ir present tense in everyday statements and questions" },
    { id: "ir-a", level: "A1", name: "Ir a + infinitive", after: ["present"], focus: "the near future with ir a + infinitive: voy a llamar, ¿vas a venir?" },
    { id: "irregular", level: "A2", name: "Boot verbs & irregular yo", after: ["present"], focus: "stem-changing verbs (quiero, puedo, pido) and irregular yo forms (tengo, hago, pongo, salgo, conozco)" },
    { id: "future-cond", level: "B1", name: "Future & conditional", after: ["ir-a", "irregular"], focus: "simple future and conditional with irregular stems (tendré, haría, podría), the future of probability (¿qué hora será?) and yo que tú" },
    { id: "periphrases", level: "B2", name: "Verb phrases", after: ["irregular"], focus: "llevar + gerund for duration (llevo dos años viviendo aquí), acabar de, volver a, dejar de, soler, seguir + gerund" },
    { id: "conjecture", level: "C1", name: "Guessing", after: ["future-cond", "perfects"], focus: "future perfect and conditional of probability: habrá salido, ¿quién habrá sido?, serían las diez, habría llovido" },

    { id: "preterite", level: "A2", name: "Preterite", after: ["irregular"], focus: "preterite of regular and common irregular verbs (fui, hice, tuve, dije, pude) for finished events, with ayer, anoche, el año pasado" },
    { id: "imperfect", level: "A2", name: "Imperfect", after: ["present"], focus: "imperfect for habits and background in the past: iba, era, tenía, de niño…" },
    { id: "pret-imp", level: "B1", name: "Preterite vs. imperfect", after: ["preterite", "imperfect"], focus: "preterite vs. imperfect in one sentence (a scene interrupted by an event) and the meaning shifts conocí/conocía, supe/sabía, quise/quería" },
    { id: "perfects", level: "B1", name: "He comido, había comido", after: ["pret-imp"], focus: "present perfect and pluperfect (he comido, había comido); in Mexico the preterite is preferred with ya and todavía no" },

    { id: "gustar", level: "A1", name: "Gustar & backwards verbs", after: ["present"], focus: "gustar-type verbs with indirect object pronouns: me gusta(n), encantar, doler, faltar, importar" },
    { id: "objects", level: "A2", name: "Lo, la, le, se lo", after: ["gustar"], focus: "direct and indirect object pronouns, double pronouns (se lo, se la), placement before the verb and attached to infinitives" },
    { id: "reflexive", level: "A2", name: "Reflexive verbs", after: ["present"], focus: "reflexive verbs for daily routine and reciprocal actions: levantarse, bañarse, vestirse, verse" },
    { id: "quedar", level: "B1", name: "Quedar", after: ["objects", "reflexive"], demo: "quedar", focus: "the jobs of quedar and quedarse: location (¿dónde queda?), leftovers (me quedan dos), fit (te queda bien), agreeing (quedamos en), staying (me quedo)" },
    { id: "se", level: "B1", name: "Oops se & impersonal se", after: ["reflexive", "objects"], focus: "accidental se (se me olvidó, se me cayó, se nos acabó) and impersonal or passive se (se vende, aquí se habla)" },
    { id: "pronominal", level: "B2", name: "Verbs that shift with se", after: ["reflexive"], focus: "verbs whose meaning shifts with the pronoun: ir/irse, dormir/dormirse, llevar/llevarse, acordar/acordarse, parecer/parecerse" },

    { id: "commands", level: "B1", name: "Commands", after: ["objects", "irregular"], focus: "affirmative and negative commands for tú, usted and ustedes, with pronouns attached or in front (dímelo, no me lo digas)" },
    { id: "subj-wish", level: "B1", name: "Subjunctive: want, feel, doubt", after: ["commands"], focus: "present subjunctive after wishes, requests, emotions and doubt: quiero que, te pido que, me alegra que, no creo que, ojalá (y)" },
    { id: "subj-when", level: "B1", name: "Subjunctive: when, so that", after: ["subj-wish"], focus: "subjunctive after cuando, en cuanto, hasta que, antes de que, para que, sin que for future time or purpose, against the indicative for habits" },
    { id: "subj-who", level: "B2", name: "Subjunctive: someone who…", after: ["subj-wish", "relatives"], focus: "subjunctive in relative clauses about unknown or non-existent things: busco a alguien que sepa, no hay nada que me guste" },
    { id: "subj-past", level: "B2", name: "Imperfect subjunctive", after: ["subj-wish", "preterite"], focus: "imperfect subjunctive in past-time sentences (quería que vinieras, me pidió que esperara) and como si" },
    { id: "subj-perfect", level: "C1", name: "Haya, hubiera", after: ["subj-past", "perfects"], focus: "present perfect and pluperfect subjunctive: no creo que haya llegado, me alegra que hayas venido, ojalá hubieras visto" },

    { id: "si-real", level: "A2", name: "Real ifs", after: ["ir-a"], focus: "real conditions with si + present, then present, future or a command: si llueve, no vamos; si puedes, llámame" },
    { id: "si-unreal", level: "B2", name: "Unreal ifs", after: ["si-real", "subj-past", "future-cond"], focus: "hypothetical present: si + imperfect subjunctive with the conditional (si tuviera tiempo, iría; si yo fuera tú…)" },
    { id: "coulda", level: "B2", name: "Coulda Woulda Shoulda", after: ["si-unreal", "perfects"], demo: "coulda-woulda-shoulda", focus: "past counterfactuals and regrets: si hubiera…, habría… (si hubiera sabido, habría ido), mixed (si hubiera estudiado, ahora tendría), debí / debería haber, pude / podría haber, tenía que haber" },
    { id: "reported", level: "C1", name: "Reported speech", after: ["subj-past", "future-cond", "perfects"], focus: "reported speech: dijo que vendría, me contó que había llegado, me pidió que le llamara, preguntó si…" },

    { id: "questions", level: "A1", name: "Questions, time, numbers", after: [], focus: "question words (qué vs. cuál, dónde, cuándo, cuánto, por qué), telling time, prices and dates" },
    { id: "por-para", level: "A2", name: "Por vs. para", after: ["present"], focus: "por (cause, exchange, duration, through, per) vs. para (purpose, recipient, deadline, destination, para mí)" },
    { id: "compare", level: "A2", name: "Comparisons", after: ["be-have"], focus: "más / menos que, tan / tanto como, mejor, peor, el más…, -ísimo" },
    { id: "relatives", level: "B1", name: "Lo que & relatives", after: ["questions"], focus: "relative words: que, quien, lo que, donde, el que / la que, cuyo" },
    { id: "connectors", level: "B1", name: "Connectors", after: ["present"], focus: "connectors for longer thoughts: aunque, sin embargo, así que, o sea, en cambio, por eso, además, mientras" },
    { id: "emphasis", level: "C1", name: "Emphasis", after: ["relatives"], focus: "lo + adjective (lo bueno es que, lo cansada que estoy) and cleft sentences (fue Ana quien…, es aquí donde…)" },
    { id: "softening", level: "C1", name: "Softening", after: ["future-cond", "subj-past"], focus: "polite and indirect requests: usted, ¿me podría…?, quisiera, ¿le molestaría que…?, hedges like a lo mejor and capaz que" },

    { id: "mx-1", only: ["es-MX"], level: "A1", name: "¿Mande?, qué onda", after: [], focus: "everyday Mexican expressions: ¿mande?, ¿qué onda?, sale, va, con permiso, provecho" },
    { id: "mx-2", only: ["es-MX"], level: "A2", name: "Ahorita & -ito", after: ["mx-1"], focus: "ahorita (now, soon, or maybe never), diminutives (cafecito, tantito, cerquita), ¿me regalas…?, padre, chido, chamba" },
    { id: "mx-3", only: ["es-MX"], level: "B1", name: "La neta, órale", after: ["mx-2"], focus: "la neta, no manches, órale, ándale, aguas, lana, ¿a poco?, está cañón" },
    { id: "mx-4", only: ["es-MX"], level: "B2", name: "Talk among friends", after: ["mx-3"], focus: "informal speech among friends: güey (and when it's rude), me late, chale, fresa, codo, ni modo, échale ganas" },
  ],
};

export default es;
