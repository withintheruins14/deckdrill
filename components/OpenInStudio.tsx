"use client";

import { useRouter } from "next/navigation";
import demo from "@/lib/demo/farm.json";
import type { Card } from "@/lib/drill/voices";
import { setProject } from "@/lib/store/project";

export default function OpenInStudio({ slug, name }: { slug: string; name: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="btn btn-primary"
      onClick={() => {
        const deck = demo.subdecks.find((s) => s.slug === slug);
        if (!deck) return;
        // Voices picked for another language wouldn't speak this deck.
        setProject((cur) => ({ deck: `deckdrill demo::${name}`, lang: "es-MX", cards: deck.cards as Card[], ...(cur.lang === "es-MX" ? {} : { speakers: [], primary: undefined }) }));
        router.push("/studio");
      }}
    >
      Open this deck in the studio
    </button>
  );
}
