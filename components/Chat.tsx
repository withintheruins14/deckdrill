"use client";

import { useChat } from "@ai-sdk/react";
import { useState } from "react";
import type { SiteAgentUIMessage } from "@/lib/agent";

const suggestions = [
  "How long is a Pimsleur drill of 30 cards?",
  "Break down: no vendo la tierra ni aunque me lo pidiera Leo",
  "Can I use my own voice?",
  "I found a bug",
];

export default function Chat() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error } = useChat<SiteAgentUIMessage>();
  const busy = status === "submitted" || status === "streaming";
  const send = (text: string) => {
    if (!text.trim() || busy) return;
    sendMessage({ text });
    setInput("");
  };

  return (
    <div className="panel p-4 sm:p-5">
      <div className="space-y-4" aria-live="polite">
        {messages.length === 0 && (
          <p className="text-ink-2">Ask how the drills work, what a deck will cost, or tell us about a problem and the assistant will email us.</p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-lg bg-paper-2 px-3 py-2" : "max-w-[95%]"}>
            {m.parts.map((part, i) => {
              const key = `${m.id}-${i}`;
              if (part.type === "text") return <p key={key} className="whitespace-pre-wrap">{part.text}</p>;
              if (part.type === "tool-breakDownSentence" && part.state === "output-available") {
                return (
                  <ol key={key} className="my-2 space-y-1 border-l-2 border-reel pl-3 text-right">
                    {[...part.output.chunks, part.output.sentence].map((c) => <li key={c} className="target">{c}</li>)}
                  </ol>
                );
              }
              if (part.type === "tool-estimateDrill" && part.state === "output-available") {
                const o = part.output;
                return (
                  <p key={key} className="my-2 rounded border border-rule px-3 py-2 text-sm">
                    {o.cards} cards, {o.style === "pimsleur" ? "Pimsleur-style" : "Glossika-style"}: about {o.minutes} minutes,{" "}
                    {o.speakerCharacters.toLocaleString()} characters for the speaker and {o.teacherCharacters.toLocaleString()} for the English cues.
                  </p>
                );
              }
              if (part.type === "tool-contactTeam" && part.state === "output-available") {
                return <p key={key} className="text-sm text-slate">{part.output.sent ? "Message sent." : `Not sent: ${part.output.error}`}</p>;
              }
              return null;
            })}
          </div>
        ))}
        {status === "submitted" && <p className="text-slate">Thinking…</p>}
        {error && <p className="text-danger">The assistant isn&apos;t answering right now. Try again in a minute, or use the contact form.</p>}
      </div>

      {messages.length === 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button key={s} type="button" className="btn btn-sm whitespace-normal text-left font-normal" onClick={() => send(s)}>{s}</button>
          ))}
        </div>
      )}

      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <label htmlFor="chat-input" className="sr-only">Ask the assistant</label>
        <input id="chat-input" className="field" value={input} maxLength={600} onChange={(e) => setInput(e.target.value)} placeholder="Ask about drills, decks or your own voice" />
        <button type="submit" className="btn btn-primary" disabled={busy}>Send</button>
      </form>
    </div>
  );
}
