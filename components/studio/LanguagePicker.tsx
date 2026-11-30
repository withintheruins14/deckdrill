"use client";
// The language being learned: pick a suggestion or type any language tag (or its English name).
import { useState } from "react";
import { canonicalLang, langName, LANGUAGES, MORE_LANGUAGES } from "@/lib/providers/catalog";

const SUGGESTED = [...new Set([...LANGUAGES.map((l) => l.code), ...MORE_LANGUAGES])];

/** "Japanese", "ja-jp" or "Spanish (Mexico)" → a canonical tag, or null. */
function resolve(input: string): string | null {
  const t = input.trim();
  if (!t) return null;
  const byName = SUGGESTED.find((c) => langName(c).toLowerCase() === t.toLowerCase())
    ?? SUGGESTED.find((c) => langName(c).toLowerCase().startsWith(t.toLowerCase()));
  if (byName) return byName;
  const code = canonicalLang(t);
  return code && langName(code) !== code ? code : null;
}

export default function LanguagePicker({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [bad, setBad] = useState(false);

  function commit() {
    if (draft === null) return;
    const code = resolve(draft);
    setBad(!code);
    if (!code) return;
    setDraft(null);
    if (code !== value) onChange(code);
  }

  return (
    <>
      <input id="lang" className="field mt-1" list="lang-options" autoComplete="off" spellCheck={false}
        value={draft ?? langName(value)} aria-describedby="lang-help" aria-invalid={bad || undefined}
        onFocus={(e) => { setDraft(e.target.value); e.target.select(); }}
        onChange={(e) => { setDraft(e.target.value); setBad(false); }}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } if (e.key === "Escape") { setDraft(null); setBad(false); } }} />
      <datalist id="lang-options">
        {SUGGESTED.map((c) => <option key={c} value={langName(c)} label={c} />)}
      </datalist>
      <p id="lang-help" className={`mt-1 text-xs ${bad ? "text-danger" : "text-slate"}`} role={bad ? "alert" : undefined}>
        {bad ? "Not a language we recognize. Try a name like “Japanese” or a code like ja-JP." : `${value}. Type any language or code.`}
      </p>
    </>
  );
}
