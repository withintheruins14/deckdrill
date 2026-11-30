// Drill patterns as strips: what the learner hears and says, drawn to scale. Used in the studio
// and on the home page, always from a real schedule. Colors live with the tokens in globals.css.
import { SEGMENT_LABELS, type DrillAnatomy, type Segment, type SegmentKind } from "@/lib/drill/anatomy";

const seconds = (s: number) => `${s < 10 ? s.toFixed(1) : Math.round(s)} s`;

/** One card, step by step: each block is as wide as it is long. */
export function CardStrip({ segments, label }: { segments: Segment[]; label: string }) {
  return (
    <div role="img" aria-label={label} className="flex h-5 gap-[2px]">
      {segments.map((s, i) => (
        <span key={i} className={`strip-${s.kind} min-w-[2px] rounded-[2px] first:rounded-l-[4px] last:rounded-r-[4px]`}
          style={{ flexGrow: s.seconds, flexBasis: 0 }}
          title={`${SEGMENT_LABELS[s.kind]} · ${seconds(s.seconds)}${s.text ? `\n${s.text}` : ""}`} />
      ))}
    </div>
  );
}

/** How the whole drill's time divides up. Always in the same order, so styles compare side by side. */
export function MixStrip({ mix, label }: { mix: DrillAnatomy["mix"]; label: string }) {
  const total = mix.reduce((n, m) => n + m.seconds, 0);
  return (
    <div role="img" aria-label={`${label}: ${mix.map((m) => `${SEGMENT_LABELS[m.kind]} ${Math.round((m.seconds / total) * 100)}%`).join(", ")}`} className="flex h-3 gap-[2px]">
      {mix.map((m) => (
        <span key={m.kind} className={`strip-${m.kind} rounded-[2px] first:rounded-l-[4px] last:rounded-r-[4px]`}
          style={{ flexGrow: m.seconds, flexBasis: 0 }}
          title={`${SEGMENT_LABELS[m.kind]} · ${Math.round((m.seconds / total) * 100)}% of the drill`} />
      ))}
    </div>
  );
}

const LEGEND: SegmentKind[] = ["cue", "say", "slow", "chunk", "you"];

export function StripLegend({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2 ${className}`}>
      {LEGEND.map((k) => (
        <li key={k} className="flex items-center gap-1.5">
          <span className={`strip-${k} inline-block size-3 rounded-[3px]`} aria-hidden="true" />
          {SEGMENT_LABELS[k]}
        </li>
      ))}
    </ul>
  );
}

/** The strip as text: the same information without relying on color or hover. */
export function CardSteps({ segments }: { segments: Segment[] }) {
  return (
    <ol className="space-y-1 text-xs text-ink-2">
      {segments.filter((s) => s.kind !== "rest").map((s, i) => (
        <li key={i} className="flex gap-2">
          <span className={`strip-${s.kind} mt-1 inline-block size-2.5 flex-none rounded-[2px]`} aria-hidden="true" />
          <span className="min-w-0">
            {s.text ? <span className={s.kind === "cue" ? "" : "target text-sm"}>{s.text}</span> : SEGMENT_LABELS[s.kind]}
            <span className="nums text-slate"> · {seconds(s.seconds)}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
