"use client";

import { useState } from "react";

const kinds = [
  ["question", "Question"],
  ["bug", "Something's broken"],
  ["feature-request", "Feature idea"],
  ["voice-cloning", "Voice cloning help"],
  ["deck-request", "Deck request"],
  ["other", "Other"],
] as const;

export default function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setState("sending");
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.fromEntries(f)),
        }).catch(() => null);
        const j = res ? await res.json().catch(() => ({})) : {};
        if (res?.ok) setState("sent");
        else { setState("error"); setError(j.error ?? "Couldn't reach the server"); }
      }}
    >
      <div>
        <label htmlFor="c-name" className="text-sm font-semibold">Name</label>
        <input id="c-name" name="name" required maxLength={100} className="field mt-1" />
      </div>
      <div>
        <label htmlFor="c-email" className="text-sm font-semibold">Email</label>
        <input id="c-email" name="email" type="email" required className="field mt-1" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="c-kind" className="text-sm font-semibold">About</label>
        <select id="c-kind" name="kind" className="field mt-1">
          {kinds.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="c-details" className="text-sm font-semibold">Message</label>
        <textarea id="c-details" name="details" required minLength={10} maxLength={3000} rows={4} className="field mt-1" />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" className="btn btn-pine" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send message"}
        </button>
        {state === "sent" && <span className="text-sm text-pine">Sent. We&apos;ll reply by email.</span>}
        {state === "error" && <span className="text-sm text-danger">Not sent: {error}</span>}
      </div>
    </form>
  );
}
