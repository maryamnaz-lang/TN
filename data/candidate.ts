/* ============================================================
   THE CANDIDATE'S DATA, BY STAGE — copied from Phase 1 as it renders
   (hifi candidate portal, read 15 Oct 2026), with the Phase 0 cuts
   applied. Every cut is marked CUT with the decision it follows
   (PHASE0-DECISIONS.md G-numbers / section 3).
   ============================================================ */
import type { IconName } from "@/lib/icons";
import { PEOPLE } from "./seed";
import { COMMISSION_PCT, priceFor } from "./fees";
import { agentByKey } from "./interviews";

export type QA = { icon: IconName; title: string; desc: string; href?: string; ring?: number };

export const AGENT_PRIYA = {
  name: "Priya Nair",
  /* Email and expertise are READ from her agent record (data/interviews.ts), so the call card
     says what her profile says (Maryam 17 Dec 2026). */
  email: agentByKey("priya").email,
  img: PEOPLE.priya.img,
  rating: 4.8,
  interviews: 210,
  /* What this (Explorer) candidate pays Priya: her Explorer fee, $76, with the 20% commission
     in (data/fees.ts, 26 Oct 2026). Same fees as her row in data/interviews.ts. */
  price: priceFor(76, COMMISSION_PCT),
  call: "45 mins call",
  /* No assessed range anywhere a candidate looks (Maryam 17 Dec 2026). */
  expertise: agentByKey("priya").tags.join(", "),
  /* Names her real expertise (her agent record), not "Architecture" (Maryam 17 Dec 2026). */
  why: "Priya’s expertise in Leadership and Strategy fits what your Leadership Quiz showed.",
  nextSlot: "08/20/2026 · 6:30 PM",
};


/* The journey list. CUT (G8): step four read "90-Day Cohort Journey"; the course is self-paced,
   so it is the "Course journey" (Maryam 16 Oct 2026). */
/* NO COURSES IN PHASE 0 (Maryam 17 Dec 2026): the journey is the quiz and the interview only. */
export const JOURNEY = ["Leadership Quiz", "Interview & levelling"];

export type Progress = { pct: number; seg: number; chapters: string; tasks: string; time: string };

export type Card =
  | { kind: "rec"; title: string; charged?: boolean }
  | { kind: "call"; when: string; resched?: boolean }
  | { kind: "held" }
  | { kind: "enrol"; level: "E3" | "E4"; opens?: string }
  | { kind: "pulse"; spent: number; left: number; ch: number };

export type StageView = {
  desc: string;                 // the factual line under the greeting
  journeyStep?: number;         // 0-based current step; undefined when progress shows instead
  journeyOf?: number;
  progress?: Progress;
  card: Card;
  qa: QA[];
};

/* Quick actions that open the Tal chat are CUT (G2): "Quick-Start Preparation",
   "What to bring", "What happens next". Points / standing actions are CUT (G9).
   A coursework link is re-pointed to Course Progress (Coursework is not a
   Phase 0 module; the learning itself happens in LightSpeedVT). */
export const STAGE: Record<string, StageView> = {
  new: {
    desc: "Explorer track · No level yet",
    journeyStep: 1,
    card: { kind: "rec", title: "Your next step: interview" },
    qa: [],
  },
  booked: {
    desc: "Explorer track · Interview 08/20/2026 · No level yet",
    journeyStep: 1,
    /* Inside the join window (Maryam 17 Dec 2026): Join opens 10 minutes before the start, and
       from then on there is no Reschedule. Was "In 5 minutes". */
    card: { kind: "call", when: "In 10 minutes" },
    qa: [{ icon: "video", title: "Your session, step by step", desc: "Understand your interview process.", href: "/candidate/interviews/" }],
  },
  resched: {
    desc: "Explorer track · Interview 08/20/2026 · No level yet",
    journeyStep: 1,
    card: { kind: "call", when: "In 2 days", resched: true },
    qa: [{ icon: "video", title: "Your session, step by step", desc: "Understand your interview process.", href: "/candidate/interviews/" }],
  },
  held: {
    desc: "Explorer track · Interview held · Report within 48 hours",
    journeyStep: 1,
    card: { kind: "held" },
    qa: [{ icon: "video", title: "Your interview", desc: "Review your interview recording.", href: "/candidate/interviews/" }],
  },
  assessed: {
    desc: "Explorer track – E3 · Level 3 of 15",
    journeyStep: 2,
    card: { kind: "enrol", level: "E3" },
    qa: [
      { icon: "book", title: "What the course covers", desc: "Explore the chapters of your course.", href: "/candidate/enrollment/" },
      { icon: "document", title: "What the interview found", desc: "Review your agent’s interview evaluation.", href: "/candidate/interviews/report/level/" },
    ],
  },
  week1: {
    desc: "Explorer track – E3 · 0 of 13 chapters",
    progress: { pct: 0, seg: 0, chapters: "0 of 13", tasks: "0 of 3", time: "0h 0m" },
    card: { kind: "pulse", spent: 20, left: 45, ch: 1 },
    qa: [
      { icon: "flag", title: "Current focus", desc: "Complete Chapter 1 in 45 minutes.", href: "/candidate/progress/" },
      { icon: "time", title: "Your pace", desc: "20 minutes completed this week.", href: "/candidate/progress/" },
    ],
  },
  day34: {
    desc: "Explorer track – E3 · 5 of 13 chapters",
    progress: { pct: 38, seg: 5, chapters: "5 of 13", tasks: "1 of 3", time: "4h 20m" },
    card: { kind: "pulse", spent: 12, left: 58, ch: 4 },
    qa: [
      { icon: "flag", title: "Current focus", desc: "Complete Chapter 4 in 70 minutes.", href: "/candidate/progress/" },
      { icon: "time", title: "Your pace", desc: "12 minutes completed this week.", href: "/candidate/progress/" },
    ],
  },
  day90: {
    desc: "Explorer track – E3 · Course complete",
    progress: { pct: 100, seg: 13, chapters: "13 of 13", tasks: "3 of 3", time: "11h 40m" },
    card: { kind: "rec", title: "Your next step: re-interview", charged: true },
    qa: [{ icon: "time", title: "Your pace", desc: "746 minutes completed in total.", href: "/candidate/progress/" }],
  },
  promoted: {
    desc: "Explorer track – E4 · Level 4 of 15",
    journeyStep: 1,
    card: { kind: "enrol", level: "E4" },
    qa: [
      { icon: "book", title: "What the course covers", desc: "13 chapters at E4", href: "/candidate/enrollment/" },
      { icon: "document", title: "What the re-interview found", desc: "Write-up by the agent on re-interview", href: "/candidate/interviews/report/re/" },
    ],
  },
};

/* Stages before the product (nil, signup, onboard) have no dashboard: they
   are the auth and onboarding flows. Until those are ported they fall back to
   the "new" dashboard. */
/* EVERY stage's Quick Actions lead with these two (Maryam 17 Dec 2026), then the stage's own.
   "View your profile" carries the person mark, no completion ring (off the dev build). */
export const QA_ALWAYS: QA[] = [
  { icon: "user", title: "View your profile", desc: "Update your profile details.", href: "/candidate/profile/" },
  /* Quiz results are ALWAYS one click away (Maryam 22 Dec 2026, reversing 18 Dec's removal): the
     candidate never loses sight of them. Opens the quiz dialog (Dashboard's onPick). */
  { icon: "trophy", title: "Open quiz results", desc: "View your quiz results." },
];
export const stageView = (k: string): StageView => {
  const v = STAGE[k] ?? STAGE.new;
  return { ...v, qa: [...QA_ALWAYS, ...v.qa.filter((q) => !/^open quiz results$/i.test(q.title) && !QA_ALWAYS.some((x) => x.title === q.title))] };
};
