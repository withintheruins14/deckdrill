// A small hand-drawn set, so the site doesn't need an icon dependency for a dozen glyphs.
const paths = {
  play: <path d="M6 4.2v11.6a.6.6 0 0 0 .92.5l9-5.8a.6.6 0 0 0 0-1L6.92 3.7a.6.6 0 0 0-.92.5Z" fill="currentColor" stroke="none" />,
  pause: <path d="M6 4h2.6v12H6zM11.4 4H14v12h-2.6z" fill="currentColor" stroke="none" />,
  stop: <rect x="5" y="5" width="10" height="10" rx="1.5" fill="currentColor" stroke="none" />,
  x: <path d="m5.5 5.5 9 9m0-9-9 9" />,
  check: <path d="m4.5 10.5 3.5 3.5 7.5-8" />,
  plus: <path d="M10 4.5v11M4.5 10h11" />,
  arrow: <path d="M4 10h12m-4.5-4.5L16 10l-4.5 4.5" />,
  back: <path d="M16 10H4m4.5-4.5L4 10l4.5 4.5" />,
  chevron: <path d="m5.5 8 4.5 4.5L14.5 8" />,
  search: <><circle cx="9" cy="9" r="5" /><path d="m13 13 3.5 3.5" /></>,
  download: <path d="M10 3.5v9m-4-4 4 4 4-4M4 16.5h12" />,
  upload: <path d="M10 13V4m-4 4 4-4 4 4M4 16.5h12" />,
  sparkle: <path d="M10 3.5 11.6 8 16 9.6 11.6 11.2 10 15.7 8.4 11.2 4 9.6 8.4 8Z" />,
  paste: <><rect x="5" y="4.5" width="10" height="12" rx="1.5" /><path d="M8 3.5h4v2.5H8zM8 10h4M8 13h4" /></>,
  deck: <><rect x="4" y="6.5" width="10" height="10" rx="1.5" /><path d="M7 3.5h7.5A1.5 1.5 0 0 1 16 5v8" /></>,
  mic: <><rect x="7.5" y="3" width="5" height="9" rx="2.5" /><path d="M4.5 10a5.5 5.5 0 0 0 11 0M10 15.5V17" /></>,
  key: <><circle cx="7" cy="13" r="3.2" /><path d="m9.4 10.6 6.1-6.1m-2.5 2.5 2 2" /></>,
  alert: <><path d="M10 3.5 17.5 16h-15Z" /><path d="M10 8.5v3.5M10 14v.01" /></>,
  headphones: <><path d="M3.5 13v-2.5a6.5 6.5 0 0 1 13 0V13" /><rect x="3.5" y="12" width="3" height="5" rx="1.2" /><rect x="13.5" y="12" width="3" height="5" rx="1.2" /></>,
  spinner: <path d="M10 3a7 7 0 1 0 7 7" />,
} as const;

export type IconName = keyof typeof paths;

export default function Icon({ name, size = 16, className = "" }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" className={`flex-none ${name === "spinner" ? "spin" : ""} ${className}`}>
      {paths[name]}
    </svg>
  );
}
