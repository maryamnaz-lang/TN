/* ============================================================
   CANDIDATE INTERVIEWS DATA — copied from Phase 1 (hifi data.js AGENTS,
   views.js report / scenes / checkout / modals), read 15 Oct 2026.
   ============================================================ */
import { PEOPLE } from "./seed";
import { COMMISSION_PCT, priceFor, type TrackFees, type TrackKey } from "./fees";

/* `fees` is the agent's fee per track (paid to them in full); `price` is what THIS candidate
   pays: the fee for their track with TalentNext's commission in (data/fees.ts, 26 Oct 2026). */
export type Agent = {
  key: string; name: string; email: string; img: string; rating: number; range: string; ivs: number;
  slot: string; fees: TrackFees; price: number; yrs: string; tags: string[]; recommended?: boolean;
  /* false = the agent turned their availability off on their profile (22 Dec 2026). */
  available?: boolean;
};

/* Every Phase 0 candidate stage is on the Explorer track (STAGE descs in data/candidate.ts). */
export const CAND_TRACK: TrackKey = "explorer";
export const candPrice = (fees: TrackFees) => priceFor(fees[CAND_TRACK], COMMISSION_PCT);

/* Phase 1 AGENTS (data.js:629-660). Camila's photo is Phase 1's CALL_ART.faceW. The per-track
   fees are AUTHORED PLACEHOLDER; each Explorer fee keeps the price the candidate saw before,
   except Owen, now $110 to match his own portal (data/agent.ts). */
/* The agent's EMAIL is shown to a candidate in place of a rating (Maryam 17 Dec 2026: no agent
   rating anywhere a candidate looks). Full, realistic addresses for the UI (Maryam 17 Dec 2026), AUTHORED PLACEHOLDER. */
/* Samuel and Hana list NO expertise (Maryam 17 Dec 2026): an agent may leave it empty, and the
   list shows a hyphen in its place. */
const ROWS: Omit<Agent, "price">[] = [
  { key: "priya", name: "Priya Nair", email: "priya.nair@northbridgeleadership.com", img: PEOPLE.priya.img, rating: 4.8, range: "E1–E3", ivs: 210, slot: "08/20/2026 · 6:30 PM", fees: { explorer: 76, builder: 96, trailblazer: 116 }, yrs: "3", tags: ["Leadership", "Strategy", "Communication", "Operations"], recommended: true },
  { key: "owen", name: "Owen Clarke", email: "owen.clarke@fieldstoneadvisory.com", img: PEOPLE.owen.img, rating: 4.6, range: "E2–B1", ivs: 164, slot: "08/21/2026 · 5:00 PM", fees: { explorer: 88, builder: 100, trailblazer: 120 }, yrs: "2.5", tags: ["Technical", "Problem Solving", "Systems", "Retail Operations"] },
  { key: "lena", name: "Lena Fischer", email: "lena.fischer@brightpathconsulting.com", img: PEOPLE.lena.img, rating: 4.5, range: "E1–E4", ivs: 98, slot: "08/24/2026 · 7:00 PM", fees: { explorer: 64, builder: 80, trailblazer: 96 }, yrs: "4", tags: ["Product", "Communication", "Leadership", "Engineering Management"] },
  { key: "samuel", name: "Samuel Adeyemi", email: "samuel.adeyemi@clearviewanalytics.com", img: PEOPLE.samuel.img, rating: 4.4, range: "E3–B2", ivs: 143, slot: "09/02/2026 · 6:00 PM", fees: { explorer: 72, builder: 88, trailblazer: 104 }, yrs: "2", tags: [] },
  { key: "hana", name: "Hana Kim", email: "hana.kim@designforwardstudio.com", img: "/images/people/av-hana.jpg", rating: 4.3, range: "B1–B4", ivs: 121, slot: "09/03/2026 · 5:30 PM", fees: { explorer: 88, builder: 104, trailblazer: 120 }, yrs: "3", tags: [], available: false },
  { key: "camila", name: "Camila Rocha", email: "camila.rocha@growthlinepartners.com", img: "/images/people/call-art-facew.webp", rating: 4.7, range: "E4–B1", ivs: 176, slot: "08/25/2026 · 5:30 PM", fees: { explorer: 80, builder: 96, trailblazer: 112 }, yrs: "3", tags: ["Product", "Growth", "Communication", "Go-to-Market"] },
];
export const AGENTS: Agent[] = ROWS.map((a) => ({ ...a, price: candPrice(a.fees) }));
export const agentByKey = (k: string) => AGENTS.find((a) => a.key === k) ?? AGENTS[0];

/* ============================================================
   THE AGENT'S PUBLIC PROFILE, as a candidate reads it before booking (Maryam 10 Nov 2026).
   It is what the agent's own Public Profile tab says candidates see: About, specialities,
   industries, the goals they work with, plus candidates' reviews. NEVER here: earnings,
   payouts, commission, the agent's own fee split, the Agent Score, a RATING, other candidates'
   names, recommendations or interview records (the Super Admin's detail page only).
   Owen's About, industries and goals are his own (data/agent.ts PUB); the other five and
   every review are AUTHORED PLACEHOLDER (Phase 1 §74), reviews anonymised to track + month.
   ============================================================ */
export type AgentReview = { stars: number; text: string; who: string };
export type AgentPublic = { about: string; industries: string[]; goals: string[]; reviews: AgentReview[] };
export const AGENT_PUBLIC: Record<string, AgentPublic> = {
  priya: {
    about: "I spent nine years leading platform teams before I started interviewing. I ask about the decisions you made under real constraints: who you brought in, what you gave up and what you would change. Expect plain questions and a report that names one thing to work on next.",
    industries: ["Technology", "Healthcare"], goals: ["Develop in my current role", "Develop for another role"],
    reviews: [
      { stars: 5, text: "She made it easy to talk about a project that went badly. The report was specific and fair.", who: "Explorer candidate · August 2026" },
      { stars: 5, text: "Clear questions, no trick ones. I knew exactly what to work on afterwards.", who: "Explorer candidate · July 2026" },
      { stars: 4, text: "Calm and well prepared. I would have liked a little more time on my second example.", who: "Builder candidate · July 2026" },
    ],
  },
  owen: {
    about: "I came to interviewing from running delivery teams, which is where I learned that what somebody says about a week and what they did in it are two different accounts. I ask for the second one. Eleven years in delivery, six of them managing managers. You will leave with one thing to work on, named plainly.",
    industries: ["Technology", "Sales"], goals: ["Develop in my current role", "Develop for ownership"],
    reviews: [
      { stars: 5, text: "Direct but kind. He pushed for detail in a way that helped me think.", who: "Explorer candidate · August 2026" },
      { stars: 4, text: "Good questions about handing work over. The feedback matched what my manager says.", who: "Builder candidate · June 2026" },
    ],
  },
  lena: {
    about: "I have managed product and engineering teams for twelve years. I listen for how you bring people with you, not just what shipped. The conversation is relaxed and you can use any example from work or outside it.",
    industries: ["Technology", "Education"], goals: ["Develop for another role"],
    reviews: [
      { stars: 5, text: "Felt like a conversation, not a test. Very encouraging.", who: "Explorer candidate · August 2026" },
      { stars: 4, text: "Helpful feedback on how I run team meetings.", who: "Explorer candidate · June 2026" },
    ],
  },
  samuel: {
    about: "Analytics and operations lead for ten years. I like examples with numbers in them: what you measured, what changed and how you knew. I will help you find the evidence in your own story.",
    industries: ["Transportation and logistics", "Retail"], goals: ["Develop in my current role", "Develop for ownership"],
    reviews: [
      { stars: 4, text: "Practical and structured. He asked how I would know my plan was working.", who: "Builder candidate · July 2026" },
      { stars: 5, text: "Best preparation I have had for a promotion conversation.", who: "Explorer candidate · May 2026" },
    ],
  },
  hana: {
    about: "I lead research and design teams and interview mostly Builder candidates. I ask about moments when you had to change someone's mind with evidence rather than authority.",
    industries: ["Technology", "Food and hospitality"], goals: ["Develop for another role", "Develop in my current role"],
    reviews: [
      { stars: 4, text: "Thoughtful questions. The written report was detailed.", who: "Builder candidate · August 2026" },
      { stars: 4, text: "She took time to understand my role before asking anything.", who: "Builder candidate · June 2026" },
    ],
  },
  camila: {
    about: "Growth and go-to-market leader who has built two teams from scratch. I focus on how you set direction when the plan is unclear and how you look after your people while doing it.",
    industries: ["Sales", "Franchise ownership"], goals: ["Develop for ownership", "Develop in my current role"],
    reviews: [
      { stars: 5, text: "Energetic and generous with examples of her own. I left with a clear next step.", who: "Explorer candidate · August 2026" },
      { stars: 5, text: "Asked about the hard parts of running my own shop without making it awkward.", who: "Builder candidate · July 2026" },
    ],
  },
};
export const agentPublic = (k: string) => AGENT_PUBLIC[k] ?? AGENT_PUBLIC.priya;

/* The first interview is booked straight away with no payment step and no price shown
   anywhere, never "Free", "$0" or "Complimentary" (Maryam 26 Oct 2026); the re-interview
   (day 90) is charged at the agent's price (Phase 1 ivCharged). */
export const isReinterview = (stage: string) => stage === "day90";

/* The "Fee · First interview free" fact is gone with the wording (26 Oct 2026); the facts
   grid is auto-fit, so three cells fill the row. */
export const HOW_IT_WORKS = {
  facts: [["Duration", "45 minutes"], ["Format", "Recorded video call"], ["Your report", "Within 48 hours"]] as const,
  steps: [
    ["Choose your agent", "Browse available agents and choose your preferred interview slot."],
    ["Complete your interview", "Join a 45-minute video call to discuss real-life situations based on your answers. No preparation or passing score required."],
    ["Get your level", "Within 48 hours, your interview is evaluated to determine your level, strengths, and growth areas."],
    ["Access your report", "Your report stays in your account, and you control who can access it. Your confirmed level determines which course you can enroll in."],
  ] as const,
};

export const SAVED_CARDS = [
  { brand: "Visa", last4: "4242", exp: "09/29", def: true },
  { brand: "Mastercard", last4: "8210", exp: "04/28" },
  { brand: "Amex", last4: "1005", exp: "11/27" },
];

/* Past interviews, by stage. */
export const PAST: Record<string, { kind: "level" | "re"; outcome: string; date: string }[]> = {
  assessed: [{ kind: "level", outcome: "Confirmed Explorer – E3", date: "08/20/2026" }],
  week1: [{ kind: "level", outcome: "Confirmed Explorer – E3", date: "08/20/2026" }],
  day34: [{ kind: "level", outcome: "Confirmed Explorer – E3", date: "08/20/2026" }],
  day90: [{ kind: "level", outcome: "Confirmed Explorer – E3", date: "08/20/2026" }],
  promoted: [
    { kind: "re", outcome: "Promoted to Explorer – E4", date: "11/21/2026" },
    { kind: "level", outcome: "Confirmed Explorer – E3", date: "08/20/2026" },
  ],
};

export const SCENES = [
  ["1:48", "The reorganization call"], ["2:10", "Handing over the vendor review"], ["1:22", "The Friday rhythm"],
  ["2:41", "Managing up"], ["1:56", "Conflict with a peer"], ["1:11", "Closing reflection"],
] as const;
export const SCENES_PRICE = "$29"; // authored placeholder in Phase 1 (§74)
export const SCENE_STILL = PEOPLE.maryam.img; // Phase 1 draws every still from the candidate's photo

/* The report. FLAG: Phase 1's re-interview report (promoted) shows the E4 level
   card over the FIRST interview's details (Aug 20, "an E3, not an E2"). Copied
   as Phase 1 has it; needs a real re-interview write-up. */
export const REPORT = {
  level: { level: "Explorer – E3", rung: 3, when: "Confirmed 08/21/2026 · Assigned by TALENTnext" },
  re: { level: "Explorer – E4", rung: 4, when: "Promoted 11/21/2026 · Assigned by TALENTnext" },
  details: {
    agent: "Priya Nair · Talent Agent",
    date: "08/20/2026",
    strengths: "You consider both outcomes and people when making decisions, supported by specific examples from your interview.",
    growth: "Delegation and coaching instead of taking over. Chapters 4 and 12 address these skills.",
    note: "“She talks cautiously, but she has already run a reorganization and can explain every call she made in it. That is an E3, not an E2.”",
  },
};
export const LADDER = ["E1", "E2", "E3", "E4", "E5", "B1", "B2", "B3", "B4", "B5", "T1", "T2", "T3", "T4", "T5"];
export const SHARE_NETS = ["LinkedIn", "Instagram", "X"];
