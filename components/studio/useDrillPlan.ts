"use client";
// The drill the current project would make, in every style. The stage header, the card list and
// the drills stage all read this one plan.
import { useMemo } from "react";
import { describeDrill, type DrillAnatomy } from "@/lib/drill/anatomy";
import { buildSchedule, DRILL_STYLES, type DrillCard, type DrillStyle, type Step } from "@/lib/drill/schedule";
import { assignVoices } from "@/lib/drill/voices";
import type { Project } from "@/lib/store/project";

export type StyledDrill = { steps: Step[]; anatomy: DrillAnatomy };
export type DrillPlan = { cards: DrillCard[]; styles: Record<DrillStyle, StyledDrill> };

export function useDrillPlan(p: Project): DrillPlan | null {
  return useMemo(() => {
    if (!p.cards.length || !p.teachers.length || !(p.speakers.length || p.primary)) return null;
    const cards = assignVoices(p.cards, { primary: p.primary, primaryShare: p.primaryShare, speakers: p.speakers, teachers: p.teachers }, p.lang);
    const styles = Object.fromEntries(DRILL_STYLES.map((st) => {
      const steps = buildSchedule(st, cards);
      return [st, { steps, anatomy: describeDrill(steps, cards) }];
    })) as Record<DrillStyle, StyledDrill>;
    return { cards, styles };
  }, [p.cards, p.primary, p.primaryShare, p.speakers, p.teachers, p.lang]);
}
