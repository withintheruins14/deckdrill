"use client";

import Icon from "@/components/Icon";
import type { VoiceRef } from "@/lib/drill/schedule";
import { togglePreview, usePreview } from "./usePreview";

/** A round play/stop button for one line. `previewKey` must be unique among buttons on the page. */
export default function PreviewButton({ previewKey, voice, text, lang, label, disabled }: {
  previewKey: string; voice: VoiceRef | null; text: string; lang: string; label: string; disabled?: boolean;
}) {
  const { key, loading } = usePreview();
  const on = key === previewKey;
  return (
    <button type="button" className="icon-btn" aria-label={label} title={label} aria-pressed={on} disabled={disabled || !text}
      onClick={() => togglePreview(previewKey, voice, text, lang)}>
      <Icon name={on ? (loading ? "spinner" : "stop") : "play"} size={14} />
    </button>
  );
}
