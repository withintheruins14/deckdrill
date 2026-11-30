// Provider metadata shared by the UI, the relay routes, the agent and /llms.txt.

export type LlmProvider = "anthropic" | "openai" | "google";
export type TtsProvider = "elevenlabs" | "azure";

export const LLM_PROVIDERS: Record<LlmProvider, { name: string; defaultModel: string; keyUrl: string; keyHint: string }> = {
  anthropic: { name: "Anthropic", defaultModel: "claude-sonnet-5-5", keyUrl: "https://console.anthropic.com/settings/keys", keyHint: "sk-ant-…" },
  openai: { name: "OpenAI", defaultModel: "gpt-5-mini", keyUrl: "https://platform.openai.com/api-keys", keyHint: "sk-…" },
  google: { name: "Google Gemini", defaultModel: "gemini-2.5-flash", keyUrl: "https://aistudio.google.com/apikey", keyHint: "AIza…" },
};

export const TTS_PROVIDERS: Record<TtsProvider, { name: string; keyUrl: string; note: string }> = {
  elevenlabs: {
    name: "ElevenLabs",
    keyUrl: "https://elevenlabs.io/app/settings/api-keys",
    note: "Most natural voices, and the only option for cloning your own voice (Starter plan or higher).",
  },
  azure: {
    name: "Azure Speech",
    keyUrl: "https://portal.azure.com/#create/Microsoft.CognitiveServicesSpeechServices",
    note: "Microsoft's neural voices (es-MX Dalia, Jorge…). Free tier covers about 500,000 characters a month.",
  },
};

export const ELEVEN_MODEL = "eleven_multilingual_v2";

export const LANGUAGES = [
  { code: "es-MX", name: "Spanish (Mexico)" },
  { code: "es-US", name: "Spanish (US)" },
  { code: "es-ES", name: "Spanish (Spain)" },
  { code: "pt-BR", name: "Portuguese (Brazil)" },
  { code: "fr-FR", name: "French" },
  { code: "it-IT", name: "Italian" },
  { code: "de-DE", name: "German" },
  { code: "pl-PL", name: "Polish" },
] as const;
export type LangCode = (typeof LANGUAGES)[number]["code"];

/**
 * Suggestions for the language box (mostly Azure neural locales). Any other BCP 47 code works
 * too: ElevenLabs voices are multilingual and the drill engine has no per-language limits.
 */
export const MORE_LANGUAGES = `af-ZA am-ET ar-EG ar-SA ar-MA az-AZ bg-BG bn-IN bs-BA ca-ES cs-CZ cy-GB da-DK de-AT de-CH
el-GR en-AU en-GB en-IN en-US es-AR es-CO es-CL es-PE et-EE eu-ES fa-IR fi-FI fil-PH fr-BE fr-CA fr-CH ga-IE gl-ES gu-IN
he-IL hi-IN hr-HR hu-HU hy-AM id-ID is-IS it-CH ja-JP jv-ID ka-GE kk-KZ km-KH kn-IN ko-KR lo-LA lt-LT lv-LV mk-MK ml-IN
mn-MN mr-IN ms-MY mt-MT my-MM nb-NO ne-NP nl-BE nl-NL pa-IN ps-AF pt-PT ro-RO ru-RU si-LK sk-SK sl-SI so-SO sq-AL sr-RS
su-ID sv-SE sw-KE sw-TZ ta-IN te-IN th-TH tr-TR uk-UA ur-PK uz-UZ vi-VN wuu-CN yue-CN zh-CN zh-HK zh-TW zu-ZA`.split(/\s+/);

let names: Intl.DisplayNames | null = null;
export const langName = (code: string) => {
  const known = LANGUAGES.find((l) => l.code === code)?.name;
  if (known) return known;
  try {
    names ??= new Intl.DisplayNames(["en"], { type: "language", languageDisplay: "standard" });
    return names.of(code) ?? code;
  } catch {
    return code;
  }
};

/** A well-formed language tag in canonical case ("pt-br" → "pt-BR"), or null. */
export function canonicalLang(code: string): string | null {
  try {
    const [c] = Intl.getCanonicalLocales(code.trim().replace(/_/g, "-"));
    return c && /^[a-z]{2,3}(-|$)/.test(c) ? c : null;
  } catch {
    return null;
  }
}

/** First subtag ("es-MX" → "es", "yue-CN" → "yue"). */
export const baseLang = (code: string) => code.split(/[-_]/)[0].toLowerCase();

/** Azure neural voices we suggest by default (the same ones the original demo drills used). */
export const AZURE_SUGGESTED: Record<string, string[]> = {
  "es-MX": ["es-MX-DaliaNeural", "es-MX-JorgeNeural"],
  "es-US": ["es-US-PalomaNeural", "es-US-AlonsoNeural"],
  "es-ES": ["es-ES-ElviraNeural", "es-ES-AlvaroNeural"],
  "pt-BR": ["pt-BR-FranciscaNeural", "pt-BR-AntonioNeural"],
  "fr-FR": ["fr-FR-DeniseNeural", "fr-FR-HenriNeural"],
  "it-IT": ["it-IT-ElsaNeural", "it-IT-DiegoNeural"],
  "de-DE": ["de-DE-KatjaNeural", "de-DE-ConradNeural"],
  "pl-PL": ["pl-PL-ZofiaNeural", "pl-PL-MarekNeural"],
  "en-US": ["en-US-GuyNeural", "en-US-JennyNeural", "en-US-AndrewNeural", "en-US-AriaNeural"],
};

export const AZURE_REGIONS = ["eastus", "eastus2", "westus", "westus2", "westus3", "centralus", "southcentralus", "canadacentral", "brazilsouth", "westeurope", "northeurope", "uksouth", "francecentral", "germanywestcentral", "swedencentral", "japaneast", "southeastasia", "australiaeast", "centralindia"];
