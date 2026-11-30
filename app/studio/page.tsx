import type { Metadata } from "next";
import Studio from "@/components/studio/Studio";

const title = "Studio: AI Anki card generator and audio drill builder";
const description =
  "Write or import Anki cards with your own AI key, choose voices, render Pimsleur- and Glossika-style MP3 drills, and export an .apkg deck with audio on every card.";

export const metadata: Metadata = { title, description, alternates: { canonical: "/studio" }, openGraph: { title, description, url: "/studio" } };

export default function StudioPage() {
  return <Studio />;
}
