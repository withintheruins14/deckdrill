"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { AZURE_REGIONS, LLM_PROVIDERS, TTS_PROVIDERS, type LlmProvider } from "@/lib/providers/catalog";
import { forgetKeys, OPEN_KEYS_EVENT, setSettings, useSettings, type Settings } from "@/lib/store/settings";

type KeyName = keyof Settings["keys"];

function KeyField({ id, label, hint, url }: { id: KeyName; label: string; hint?: string; url: string }) {
  const s = useSettings();
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={`key-${id}`} className="flex items-baseline justify-between text-sm font-semibold">
        {label}
        <a href={url} target="_blank" rel="noreferrer" className="link text-xs font-normal">
          Get a key
        </a>
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id={`key-${id}`}
          className="field"
          type={show ? "text" : "password"}
          autoComplete="off"
          spellCheck={false}
          placeholder={hint ?? "Paste your key"}
          value={s.keys[id] ?? ""}
          onChange={(e) => setSettings((p) => ({ keys: { ...p.keys, [id]: e.target.value.trim() || undefined } }))}
        />
        <button type="button" className="btn btn-sm flex-none" onClick={() => setShow(!show)} aria-pressed={show}>
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}

export default function SettingsButton() {
  const ref = useRef<HTMLDialogElement>(null);
  const s = useSettings();
  const count = Object.values(s.keys).filter(Boolean).length;
  useEffect(() => {
    const open = () => { if (!ref.current?.open) ref.current?.showModal(); };
    window.addEventListener(OPEN_KEYS_EVENT, open);
    return () => window.removeEventListener(OPEN_KEYS_EVENT, open);
  }, []);

  return (
    <>
      <button type="button" className="btn btn-sm" onClick={() => ref.current?.showModal()}>
        <Icon name="key" size={14} /> Keys
        {count > 0 && <span className="nums rounded-full bg-pine px-1.5 text-xs text-pine-ink">{count}</span>}
      </button>
      <dialog
        ref={ref}
        aria-labelledby="settings-title"
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-md overflow-y-auto border-l border-rule bg-paper p-0 text-ink backdrop:bg-black/40"
        onClick={(e) => e.target === ref.current && ref.current?.close()}
      >
        <div className="space-y-6 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="settings-title" className="text-xl font-bold">Your keys</h2>
              <p className="mt-1 text-sm text-ink-2">
                Keys stay in this browser. Each request sends the key through our relay to that one provider; nothing is stored or logged.
              </p>
            </div>
            <button type="button" className="icon-btn" aria-label="Close" onClick={() => ref.current?.close()}>
              <Icon name="x" />
            </button>
          </div>

          <section aria-labelledby="k-cards" className="space-y-3">
            <h3 id="k-cards" className="font-semibold">Writing cards</h3>
            <div className="segmented" role="radiogroup" aria-label="Card-writing provider">
              {(Object.keys(LLM_PROVIDERS) as LlmProvider[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={s.llm === p}
                  aria-pressed={s.llm === p}
                  onClick={() => setSettings({ llm: p })}
                >
                  {LLM_PROVIDERS[p].name}
                </button>
              ))}
            </div>
            <KeyField id={s.llm} label={`${LLM_PROVIDERS[s.llm].name} key`} hint={LLM_PROVIDERS[s.llm].keyHint} url={LLM_PROVIDERS[s.llm].keyUrl} />
            <div>
              <label htmlFor="model" className="text-sm font-semibold">Model</label>
              <input
                id="model"
                className="field mt-1"
                value={s.models[s.llm] ?? ""}
                placeholder={LLM_PROVIDERS[s.llm].defaultModel}
                onChange={(e) => setSettings((p) => ({ models: { ...p.models, [p.llm]: e.target.value.trim() || undefined } }))}
              />
              <p className="mt-1 text-xs text-slate">Leave blank for {LLM_PROVIDERS[s.llm].defaultModel}.</p>
            </div>
          </section>

          <section aria-labelledby="k-voices" className="space-y-3">
            <h3 id="k-voices" className="font-semibold">Voices</h3>
            <KeyField id="elevenlabs" label="ElevenLabs key" url={TTS_PROVIDERS.elevenlabs.keyUrl} />
            <p className="-mt-1 text-xs text-slate">{TTS_PROVIDERS.elevenlabs.note}</p>
            <KeyField id="azure" label="Azure Speech key" url={TTS_PROVIDERS.azure.keyUrl} />
            <div>
              <label htmlFor="region" className="text-sm font-semibold">Azure region</label>
              <select id="region" className="field mt-1" value={s.azureRegion} onChange={(e) => setSettings({ azureRegion: e.target.value })}>
                {AZURE_REGIONS.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <p className="text-xs text-slate">No voice key? Drills can still play live with your device&apos;s own voices.</p>
          </section>

          <section className="space-y-3 border-t border-rule pt-4">
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-1" checked={s.remember} onChange={(e) => setSettings({ remember: e.target.checked })} />
              <span>Remember keys on this device. Otherwise they&apos;re cleared when you close the tab.</span>
            </label>
            <button type="button" className="btn btn-sm text-danger" onClick={() => forgetKeys()}>
              Forget all keys
            </button>
          </section>
        </div>
      </dialog>
    </>
  );
}
