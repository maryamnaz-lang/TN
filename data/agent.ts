/* ============================================================
   THE TALENT AGENT'S DATA — copied from Phase 1 tn-agent-portal.html as it
   renders on the `working` stage (read 15 Oct 2026). Phase 0 keeps the
   working week only (decision §4). Cuts are marked CUT with the decision.
   CUT (client, 15 Sep 2026): booking requests / accept-decline (Nadia, Joel,
   Inès were `st:'req'`), so their open slots stay open slots.
   ============================================================ */
import { PEOPLE } from "./seed";
import { COMMISSION_PCT, FEE_TRACKS, priceFor, trackOf, type TrackFees } from "./fees";

export const AGENT = {
  name: "Owen Clarke", first: "Owen", email: "owen.clarke@fieldstone.co",
  img: "/images/people/agent.jpg",
  range: "Explorer E2 – Builder B1", rangeShort: "E2 – B1",
  /* Set by a Super Admin (Maryam 26 Oct 2026, data/fees.ts): a fee PER TRACK, paid to the
     agent in full, and one commission % that is a share of what the candidate pays. So an
     Explorer interview is $88 to Owen and $110 to the candidate. AUTHORED PLACEHOLDER
     figures; the Explorer price keeps the $110 the portal showed before. */
  fees: { explorer: 88, builder: 100, trailblazer: 120 } as TrackFees, commission: COMMISSION_PCT,
  rating: 4.6, ivs: 164, month: 9,
  rank: 12, pool: 38,
  manager: { name: "Nadia Rahman", img: PEOPLE.lena.img },
  approvedScore: 4.5, rubric: 4.5, scoreAt: "07/01/2026", reviewNext: "10/01/2026",
  ivsQ: 47, cancels: 2, lateCancels: 1,
  earned: 612,
  /* Set by the Super Admin on the invite (Users.tsx AgentProfileFields, Maryam 6 Nov 2026) and
     shown read-only on the agent's own profile (Maryam 17 Nov 2026): the years of experience and
     the TALENT candidate types (keys of TALENT below) the agent interviews. AUTHORED PLACEHOLDER;
     the eleven years match PUB.yrs and the About copy. */
  years: 11, types: ["t1", "l", "t2"],
};

/* Five portraits across more than five people — Phase 1's own fidelity
   choice (PHOTOS), the design system's five shared portraits reused. */
const P = { lena: PEOPLE.lena.img, hana: "/images/people/av-hana.jpg", priya: PEOPLE.priya.img, samuel: PEOPLE.samuel.img };
export const PHOTO: Record<string, string> = {
  rafael: P.lena, amara: P.hana, sofia: P.priya, tom: P.samuel, nina: P.hana,
  marcus: P.samuel, yuki: P.priya, diego: P.hana,
  grace: P.lena, omar: P.samuel, farah: P.hana, daniel: P.samuel, petra: P.priya,
  leah: P.lena, owenp: P.samuel,
};

export type Iv = {
  id: string; n: string; st: "next" | "report" | "done";
  day: string; time: string; kind: "First interview" | "Re-interview";
  band?: string; asked?: string; paid?: string; summary?: boolean; level?: string;
  talLevel?: string; talType?: string; talEval?: string;
  /* Tal's evaluation in three labelled parts, under the summary (Maryam 17 Dec 2026): what earns the
     track, what holds it below the next level, what to ask in the room. AUTHORED PLACEHOLDER copy (§74). */
  talParts?: [string, string, string];
  seedWhy?: string; seedStrength?: string; seedGrowth?: string;
  signed?: string; money?: string; follow?: number; depth?: number;
  /* The evaluation the agent SENT, read back on a past interview's view page (Maryam 22 Dec 2026).
     AUTHORED PLACEHOLDER (§74) on the two completed rows. `level` is a rung code, `letters` TALENT keys. */
  sent?: { level: string; letters: string[]; why: string; strength: string; growth: string; notes?: string };
  /* Days past the 24-hour report deadline (Maryam 17 Dec 2026). AUTHORED PLACEHOLDER on two rows. */
  overdue?: number;
};

/* FIRST INTERVIEWS ONLY in Phase 0 (Maryam 17 Dec 2026): the seed's five re-interviews (Amara, Yuki,
   Omar, Daniel, Tom) are first interviews now, their track predicted by the quiz. */
export const IVS: Iv[] = [
  { id: "rafael", n: "Rafael Ortiz", st: "next", day: "Thursday 20 August", time: "3:00 PM", kind: "First interview", band: "Explorer, predicted by the quiz", asked: "Delegation, and being new to managing former peers", paid: "Paid at booking, 19 August" },
  { id: "amara", n: "Amara Osei", st: "next", day: "Monday 24 August", time: "6:00 PM", kind: "First interview", band: "Builder, predicted by the quiz", asked: "Hard conversations, and holding a line under pressure", paid: "Paid at booking, 18 August" },
  { id: "marcus", n: "Marcus Bell", st: "next", day: "Thursday 27 August", time: "4:00 PM", kind: "First interview", band: "Explorer, predicted by the quiz", asked: "Giving feedback that lands without bruising", paid: "Paid at booking, 22 August" },
  { id: "yuki", n: "Yuki Tanaka", st: "next", day: "Monday 31 August", time: "5:00 PM", kind: "First interview", band: "Builder, predicted by the quiz", asked: "Delegating the work she is best at", paid: "Paid at booking, 25 August" },
  { id: "diego", n: "Diego Ramos", st: "next", day: "Wednesday 2 September", time: "6:00 PM", kind: "First interview", band: "Explorer, predicted by the quiz", asked: "Running a standup that does not run long", paid: "Paid at booking, 28 August" },

  /* Pending evaluations. Tal's read, the seeds and the levels are
     authored placeholder in the shape a transcript pass would fill (Phase 1 flag). */
  { id: "sofia", n: "Sofia Marek", st: "report", day: "Tuesday 18 August", time: "5:00 PM", kind: "First interview", band: "Explorer, predicted by the quiz", level: "Explorer – E2", asked: "Running her first team of four", talLevel: "Explorer – E3", talType: "Leader",
    talEval: "<p>Tal suggests <b>Explorer – E3</b>. The transcript presents Sofia as a <b>planner rather than an announcer</b>: she gives specific, evidence-based examples of delegation and describes one well-planned handover, but offers less evidence of initiating difficult conversations herself.</p>", talParts: ["Two delegation examples with named owners and checkpoints, plus a detailed plan for handing over the vendor review. She discusses her team of four with specific examples rather than generalities.", "Her examples of difficult conversations were situations she was brought into, rather than ones she initiated. There is not yet evidence of addressing problems before they become urgent or asking for what she needs.", "Ask her about a conflict she initiated and how it turned out. A concrete outcome could support consideration for E4."],
    seedStrength: "Plans handovers rather than simply announcing them. Described the vendor review handover in detail and gave specific examples of managing her team of four.",
    seedGrowth: "Initiating difficult conversations and asking for support before problems become urgent.",
    seedWhy: "E3 reflects Sofia’s demonstrated delegation skills, including a detailed plan for handing over the vendor review. E4 is not yet supported because her examples of difficult conversations involved situations she was asked to handle, rather than ones she initiated." },
  { id: "grace", n: "Grace Liu", st: "report", day: "Monday 17 August", time: "4:30 PM", kind: "First interview", band: "Explorer, predicted by the quiz", level: "Explorer – E2", asked: "Picking up a team halfway through a project", talLevel: "Explorer – E2", talType: "Team Player",
    talEval: "<p>Tal suggests <b>Explorer – E2</b>. Grace is <b>calm on a handover</b> and reads a half-built plan quickly, but most of what she described was <b>keeping a plan running</b> rather than setting one.</p>", talParts: ["She picked up a team halfway through a project and kept it on its dates, with a clear account of what she checked first.", "The decisions she named were continuations of someone else’s. There is little evidence yet of a call she made from scratch.", "Ask her for one decision she made on her own and the trade-off behind it."],
    seedWhy: "E2 matches what she evidenced: steady continuation of an inherited plan, read and kept moving. Below E3 because the decisions were continuations, not ones she originated.",
    seedStrength: "Reads a half-finished plan fast and keeps it moving without dropping threads. Steady on a mid-project handover.",
    seedGrowth: "Owning a decision from the start: naming the trade-off and making the call, not only maintaining one already made." },
  { id: "omar", n: "Omar Sethi", st: "report", day: "Friday 14 August", time: "3:00 PM", kind: "First interview", band: "Builder, predicted by the quiz", level: "Builder – B1", asked: "A deadline he had to move, and how he told the client", talLevel: "Builder – B2", talType: "Entrepreneur",
    talEval: "<p>Tal suggests <b>Builder – B2</b>. Since the last read Omar has started <b>naming problems early</b>. He opened the deadline conversation himself, with a plan, before it slipped.</p>", talParts: ["A renegotiation he initiated, and a clean account of the trade-off he offered the client.", "He is still thin on delegating the parts of the work he is best at.", "Ask him what he handed off on that project and how he checked it was done."],
    seedWhy: "B2 matches the shift since May. He now opens the hard conversation rather than waiting for it. Held below B3 because he still holds the work he could hand off.",
    seedStrength: "Opens a difficult conversation early and comes with the trade-off already worked out. Clear with a client under pressure.",
    seedGrowth: "Delegating the work he is strongest at instead of keeping it, and trusting the team with the parts he defaults to owning." },
  { id: "farah", n: "Farah Nasser", st: "report", overdue: 2, day: "Thursday 13 August", time: "5:30 PM", kind: "First interview", band: "Explorer, predicted by the quiz", level: "Explorer – E3", asked: "Turning around a report that had gone quiet", talLevel: "Explorer – E3", talType: "Leader",
    talEval: "<p>Tal suggests <b>Explorer – E3</b>. Farah is <b>specific about people</b>. She named where a report had disengaged and what she changed, with dates.</p>", talParts: ["A re-engagement she planned and ran, evidenced move by move.", "The strategy behind the turnaround was mostly her manager’s, not her own.", "Ask her what she would have done differently if she had set the plan herself."],
    seedWhy: "E3 matches the planned, evidenced re-engagement she ran. Below E4 because the strategy was set above her. She executed it well rather than shaping it.",
    seedStrength: "Reads where a person has checked out and acts on it early, with concrete steps and dates rather than a general read.",
    seedGrowth: "Shaping the strategy, not only running it: bringing the plan she would set if the call were hers." },
  { id: "daniel", n: "Daniel Okafor", st: "report", day: "Wednesday 12 August", time: "2:00 PM", kind: "First interview", band: "Builder, predicted by the quiz", level: "Builder – B2", asked: "A call that went wrong, and what he did next", talLevel: "Builder – B2", talType: "Top Performer",
    talEval: "<p>Tal suggests <b>Builder – B2</b>, unchanged. Daniel is <b>honest about a miss</b>. He walked through a call that went wrong and the repair without softening it.</p>", talParts: ["A sound repair after the call went wrong, told plainly and in order.", "The repair was reactive. There is no evidence yet of a check he put in so the same miss cannot recur.", "Ask him what he changed afterward so it would not happen again."],
    seedWhy: "B2 holds: a clear-eyed account of a mistake and a sound repair. Not yet B3 because the fix was reactive, with no system change to stop a repeat.",
    seedStrength: "Names his own miss plainly and repairs it without defensiveness. Quick to make an unhappy stakeholder whole.",
    seedGrowth: "Turning a repair into a guardrail: the change that stops the same failure happening twice." },
  { id: "petra", n: "Petra Nowak", st: "report", overdue: 4, day: "Wednesday 12 August", time: "11:00 AM", kind: "First interview", band: "Explorer, predicted by the quiz", level: "Explorer – E1", asked: "Running her first weekly one-to-one", talLevel: "Explorer – E2", talType: "Not Sure",
    talEval: "<p>Tal suggests <b>Explorer – E2</b>, one above the quiz. Petra is <b>early but deliberate</b>. She set up her one-to-ones with a real structure rather than a chat.</p>", talParts: ["A routine she designed and stuck to, and one example of acting on what it surfaced.", "Little yet on the harder conversations the routine will eventually raise.", "Ask her about a one-to-one that turned difficult and what she did next."],
    seedWhy: "E2 rather than the quiz E1. She designed a real one-to-one routine and acted on it, which is past the E1 line. Below E3 because it has not yet met a hard conversation.",
    seedStrength: "Builds a deliberate routine early rather than winging it, and follows through on what it surfaces.",
    seedGrowth: "The harder conversations a one-to-one eventually raises: naming an issue with someone she has only just started managing." },

  { id: "tom", n: "Tom Whelan", st: "done", day: "Monday 17 August", time: "6:30 PM", kind: "First interview", level: "Builder – B1", signed: "17 August", money: "Paid 20 August", follow: 4.6, depth: 4.8,
    talLevel: "Builder – B1", talType: "Entrepreneur",
    talEval: "<p>Tal suggests <b>Builder – B1</b>. The transcript presents Tom as someone who <b>builds the process before the team needs it</b>: he describes setting up a weekly planning rhythm for a team of six and owning a budget line end to end.</p>",
    talParts: ["He owns outcomes beyond his own role: a planning rhythm he introduced, a budget line he defends, and a hire he made and onboarded himself.", "His examples stay inside one team. There is not yet evidence of leading through other leaders or aligning peers who do not report to him.", "Ask him about a decision he had to win across teams and what he gave up to get it."],
    sent: { level: "B1", letters: ["e", "l"], why: "B1 reflects Tom’s ownership of a full planning rhythm and a budget line, with a hire he made and onboarded. B2 is not yet supported because his examples stay within one team.", strength: "Builds structure early. Introduced a weekly planning rhythm and owns a budget line end to end.", growth: "Aligning peers and other teams who do not report to him.", notes: "Strong candidate. Responds well to direct questions and gives specific numbers." } },
  { id: "nina", n: "Nina Haddad", st: "done", day: "Friday 14 August", time: "4:00 PM", kind: "First interview", level: "Explorer – E4", signed: "15 August", money: "Paid 19 August", follow: 4.3, depth: 4.7,
    talLevel: "Explorer – E4", talType: "Team Player",
    talEval: "<p>Tal suggests <b>Explorer – E4</b>. The transcript presents Nina as a <b>steady first-time lead</b>: she runs her team’s standups, gives feedback in the moment, and raised a staffing gap with her manager before it became urgent.</p>",
    talParts: ["Consistent day-to-day leadership: regular one-to-ones, feedback given in the moment, and a staffing gap raised early with a proposed fix.", "Her planning horizon is the next sprint. There is not yet evidence of setting direction for a quarter or owning a budget.", "Ask her what she would change about her team’s goals for the next quarter and why."],
    sent: { level: "E4", letters: ["t2"], why: "E4 reflects Nina’s consistent day-to-day leadership and her early escalation of a staffing gap with a proposed fix. E5 is not yet supported because her planning stays within the next sprint.", strength: "Gives feedback in the moment and raises problems early, with a proposed fix.", growth: "Setting direction beyond the next sprint and owning a budget." } },
];
export const ivById = (id: string) => IVS.find((x) => x.id === id);
export const ivByName = (n: string) => IVS.find((x) => x.n === n);

/* THE FEE FOR ONE INTERVIEW is the agent's fee for the candidate's track (their set level,
   else the quiz band), paid in full; the candidate paid it with the commission in. */
const $ = (n: number) => `$${n}`;
export const ivFee = (x: Pick<Iv, "level" | "band">) => AGENT.fees[trackOf(x.level || x.band)];
export const ivPrice = (x: Pick<Iv, "level" | "band">) => priceFor(ivFee(x), AGENT.commission);
/* A payments row names a person: their interview's fee, else the Explorer fee. */
export const payFee = (name: string) => { const x = IVS.find((i) => i.n === name); return x ? ivFee(x) : AGENT.fees.explorer; };
/* The three fees as one figure: "$88–$120". */
export const FEE_SPAN = (() => { const v = FEE_TRACKS.map((t) => AGENT.fees[t.key]); return `${$(Math.min(...v))}–${$(Math.max(...v))}`; })();
export const first = (n: string) => n.split(" ")[0];
/* "Thursday 20 August" → "08/20/2026": the platform's US date, MM/DD/YYYY (Maryam 11 Nov 2026,
   was "20 August"). A bare weekday ("Monday", an open slot) has no date and stays as it is. */
export const dayDate = (d: string) => {
  if (!/\d/.test(d)) return d;
  const x = ivDate(d), p = (n: number) => String(n).padStart(2, "0");
  return `${p(x.getMonth() + 1)}/${p(x.getDate())}/${x.getFullYear()}`;
};

/* Phase 1 counts Past Interviews as the agent's lifetime total. */
export const PAST_COUNT = AGENT.ivs;

export type PayRow = { n: string; d: string; s: string; st: "quiet" | "warn" | "green" };
export const PAYMENTS: PayRow[] = [
  /* No held funds or awaiting payments for now (Maryam 10 Nov 2026): every row is paid. */
  { n: "Rafael Ortiz", d: "08/19/2026", s: "Paid 08/19/2026", st: "green" },
  { n: "Sofia Marek", d: "08/18/2026", s: "Paid 08/18/2026", st: "green" },
  { n: "Tom Whelan", d: "08/17/2026", s: "Paid 08/20/2026", st: "green" },
  { n: "Leah Carr", d: "08/15/2026", s: "Paid 08/18/2026", st: "green" },
  { n: "Nina Haddad", d: "08/14/2026", s: "Paid 08/19/2026", st: "green" },
  { n: "Owen Pryce", d: "08/13/2026", s: "Returned", st: "quiet" },
  { n: "Marcus Bell", d: "08/12/2026", s: "Paid 08/17/2026", st: "green" },
];

/* The payout destination: ONE Stripe reference, not a card wallet (13.1). */
export const PAYOUT = { bank: "Wells Fargo", last: "4417", verified: "06/12/2026" };

export const PUB = {
  about: "I came to interviewing from running delivery teams, which is where I learned that what somebody says about a week and what they did in it are two different accounts. I ask for the second one. Eleven years in delivery, six of them managing managers, means most of what I probe for I have had to do myself under a deadline. In the room, I listen for how a decision actually got made: who was there, what was traded off, and what you would do differently. I am not looking for the version that sounds best in an interview. You will leave with one thing to work on, named plainly, and a report you can point at the evidence for.",
  industries: ["Technology", "Sales"],
  intents: ["Develop in my current role", "Develop for ownership"],
  yrs: "11 years", hoursFig: "2–3h",
};
export const SPECIALISMS = ["Delegation", "Hard conversations", "First-time managers", "Delivery under pressure", "Prioritization", "Stakeholder management", "Coaching for growth", "Remote and hybrid teams"];
/* The fixed list an agent picks specialities from: a multi-select dropdown, never free text
   (Maryam 22 Dec 2026, supplied list, kept in her order). */
export const SPECIALITY_OPTS = ["Delegation", "Hard conversations", "First-time managers", "Delivery under pressure", "Prioritization", "Stakeholder management", "Coaching for growth", "Remote and hybrid teams", "Giving and receiving feedback", "Strategic thinking", "Decision making", "Leading change", "Managing managers", "Building and scaling teams", "Communication and influence", "Conflict resolution"];
export const INDUSTRIES = ["Security", "Franchise ownership", "Retail", "Food and hospitality", "Trades and construction", "Healthcare", "Transportation and logistics", "Sales", "Education", "Technology"];
export const INTENTS = ["Develop in my current role", "Develop for another role", "Develop for ownership"];

export const AGENT_NOTIF_TOGGLES: [string, string, boolean][] = [
  ["New interview booking", "Get notified when a candidate books a slot, with their brief attached.", true],
  ["Evaluation needed", "Get notified after a call when an evaluation is ready to submit.", true],
  ["Payout updates", "Get notified when a payout arrives in your account.", true],
  ["Product updates", "Receive portal updates no more than once a month.", false],
];

/* ---- Availability (Phase 1 SLOTS; today is Wed 19 Aug 2026, 2:20 PM) ---- */
export type Slot = { id: string; y: number; m: number; d: number; t: string; iv?: string };
export const CAL_TODAY = { y: 2026, m: 7, d: 19 };
export const CAL_NOW_MIN = 14 * 60 + 20;
export const SLOTS: Slot[] = [
  { id: "s19", y: 2026, m: 7, d: 19, t: "3:00 PM" }, { id: "s19b", y: 2026, m: 7, d: 19, t: "7:00 PM" },
  { id: "s20", y: 2026, m: 7, d: 20, t: "3:00 PM", iv: "rafael" }, { id: "s20b", y: 2026, m: 7, d: 20, t: "5:30 PM" },
  { id: "s21", y: 2026, m: 7, d: 21, t: "5:00 PM" }, { id: "s21b", y: 2026, m: 7, d: 21, t: "7:00 PM" },
  { id: "s22", y: 2026, m: 7, d: 22, t: "1:00 PM" },
  { id: "s24", y: 2026, m: 7, d: 24, t: "6:00 PM", iv: "amara" }, { id: "s24b", y: 2026, m: 7, d: 24, t: "3:00 PM" },
  { id: "s25", y: 2026, m: 7, d: 25, t: "5:00 PM" }, { id: "s25b", y: 2026, m: 7, d: 25, t: "7:30 PM" },
  { id: "s26", y: 2026, m: 7, d: 26, t: "7:00 PM" },
  { id: "s27", y: 2026, m: 7, d: 27, t: "3:00 PM" }, { id: "s27b", y: 2026, m: 7, d: 27, t: "4:00 PM", iv: "marcus" },
  { id: "s27c", y: 2026, m: 7, d: 27, t: "6:00 PM" }, { id: "s27d", y: 2026, m: 7, d: 27, t: "7:30 PM" },
  { id: "s28", y: 2026, m: 7, d: 28, t: "5:00 PM" }, { id: "s28b", y: 2026, m: 7, d: 28, t: "7:00 PM" },
  { id: "s31", y: 2026, m: 7, d: 31, t: "5:00 PM", iv: "yuki" }, { id: "s31b", y: 2026, m: 7, d: 31, t: "3:00 PM" },
  { id: "sp1", y: 2026, m: 8, d: 1, t: "1:30 PM" }, { id: "sp1b", y: 2026, m: 8, d: 1, t: "4:00 PM" },
  { id: "sp2", y: 2026, m: 8, d: 2, t: "6:00 PM", iv: "diego" }, { id: "sp2b", y: 2026, m: 8, d: 2, t: "3:00 PM" },
  { id: "sp3", y: 2026, m: 8, d: 3, t: "5:00 PM" },
  { id: "sp4", y: 2026, m: 8, d: 4, t: "3:00 PM" }, { id: "sp4b", y: 2026, m: 8, d: 4, t: "6:30 PM" },
];
/* The agent's weekly availability (Maryam 19 Oct 2026: set on the Profile, no calendar
   module). Read off SLOTS: every weekday and start time the diary offers, each slot the
   45-minute interview length. */
export type WeekSlot = { id: string; day: string; start: string; end: string };
const WD_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const tMin = (t: string) => { const [hm, ap] = t.split(" "); const [h, m] = hm.split(":").map(Number); return ((h % 12) + (ap === "PM" ? 12 : 0)) * 60 + m; };
const tFmt = (n: number) => { const h = Math.floor(n / 60), m = n % 60; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
export const slotMin = tMin;
export const SLOT_LEN = 45;
export const slotEnd = (start: string) => tFmt(tMin(start) + SLOT_LEN);
export const WEEK_SLOTS: WeekSlot[] = (() => {
  const seen = new Set<string>(); const out: WeekSlot[] = [];
  SLOTS.forEach((x) => {
    const day = WD_LONG[(new Date(Date.UTC(x.y, x.m, x.d)).getUTCDay() + 6) % 7];
    const k = `${day} ${x.t}`; if (seen.has(k)) return; seen.add(k);
    out.push({ id: k, day, start: x.t, end: tFmt(tMin(x.t) + 45) });
  });
  return out;
})();
/* The agent's weekly SHIFTS (Maryam 19 Oct 2026): a day carries any number of shifts (the
   two-a-day cap was lifted 10 Nov 2026), each a
   start-to-end window; candidates book 45-minute interviews inside them. A single start time
   per interview read wrongly (10:00 and 10:30 on one day overlap a 45-minute call). Authored
   placeholder (§74), set around the diary's existing booked times. */
export type Shift = { id: string; day: string; start: string; end: string };
/* THE AGENT'S TIME ZONE, WORKING DAYS AND WORKING HOURS (Maryam 20 Nov 2026), set on My Profile.
   Each agent's own; when the Outlook calendar is connected, their availability is read inside
   these days and hours, in this zone. A zone is a real IANA id so its offset is worked out live
   (summer time included) rather than typed, and so it can be compared with the zone the
   agent's device reports. The list is the US first, then Canada, then the countries the team
   works from; AUTHORED PLACEHOLDER until the client names the full set. */
export const TIME_ZONES: { id: string; name: string }[] = [
  { id: "America/New_York", name: "US Eastern" }, { id: "America/Chicago", name: "US Central" },
  { id: "America/Denver", name: "US Mountain" }, { id: "America/Phoenix", name: "US Arizona" },
  { id: "America/Los_Angeles", name: "US Pacific" }, { id: "America/Anchorage", name: "US Alaska" },
  { id: "Pacific/Honolulu", name: "US Hawaii" },
  { id: "America/Halifax", name: "Canada Atlantic" }, { id: "America/Toronto", name: "Canada Eastern" },
  { id: "America/Winnipeg", name: "Canada Central" }, { id: "America/Edmonton", name: "Canada Mountain" },
  { id: "America/Vancouver", name: "Canada Pacific" },
  { id: "Europe/London", name: "United Kingdom" }, { id: "Asia/Dubai", name: "United Arab Emirates" },
  { id: "Asia/Karachi", name: "Pakistan" }, { id: "Asia/Kolkata", name: "India" },
];
/* A zone's offset right now, in minutes east of UTC, and as "UTC−08:00". */
export function tzOffsetMin(id: string, at = new Date()) {
  try {
    const p = new Intl.DateTimeFormat("en-US", { timeZone: id, timeZoneName: "longOffset" }).formatToParts(at);
    const m = (p.find((x) => x.type === "timeZoneName")?.value ?? "").match(/([+-])(\d{2}):?(\d{2})?/);
    return m ? (m[1] === "-" ? -1 : 1) * (+m[2] * 60 + +(m[3] ?? 0)) : 0;
  } catch { return 0; }
}
export function tzOffsetLabel(id: string) {
  const o = tzOffsetMin(id), a = Math.abs(o);
  return `UTC${o < 0 ? "−" : "+"}${String(Math.floor(a / 60)).padStart(2, "0")}:${String(a % 60).padStart(2, "0")}`;
}
/* "US Pacific (UTC−08:00)" for a listed zone; "Lagos, Africa (UTC+01:00)" for any other, the same
   words the searchable field lists it under. */
export function tzLabel(id: string) {
  const parts = id.split("/");
  const name = TIME_ZONES.find((z) => z.id === id)?.name
    ?? (parts.length > 1 ? `${parts[parts.length - 1].replace(/_/g, " ")}, ${parts[0].replace(/_/g, " ")}` : id);
  return `${name} (${tzOffsetLabel(id)})`;
}
/* EVERY zone, for the type-to-search field (Maryam 20 Nov 2026): the named ones above first,
   then every other zone the browser knows, as "Karachi, Asia (UTC+05:00)". A row matches on its
   label and on its city, region and offset, so "toronto", "pacific" or "+05" all find it. */
export function zoneOptions() {
  const off = (id: string) => { const l = tzOffsetLabel(id); return `${l} ${l.replace("UTC", "").replace("−", "-")} gmt`; };
  const city = (id: string) => id.split("/").reverse().join(" ").replace(/_/g, " ");
  const named = TIME_ZONES.map((z) => ({ value: z.id, label: tzLabel(z.id), kw: `${city(z.id)} ${off(z.id)}` }));
  let all: string[] = [];
  try { all = (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf("timeZone"); } catch { all = []; }
  const rest = all.filter((id) => id.includes("/") && !TIME_ZONES.some((z) => z.id === id)).map((id) => {
    return { value: id, label: tzLabel(id), kw: `${city(id)} ${off(id)}` };
  });
  return [...named, ...rest];
}
/* The zone this device reports, or "" where the browser cannot say. */
export function deviceTz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { return ""; } }
export const WORK_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
/* Working hours on the half hour, 6:00 AM to 10:00 PM. */
export const WORK_TIMES = (() => {
  const out: string[] = [];
  for (let m = 6 * 60; m <= 22 * 60; m += 30) {
    const h = Math.floor(m / 60), mm = m % 60;
    out.push(`${((h + 11) % 12) + 1}:${mm === 0 ? "00" : mm} ${h < 12 ? "AM" : "PM"}`);
  }
  return out;
})();
export type WorkWeek = { tz: string; days: string[]; start: string; end: string };
/* Owen's starting week: AUTHORED PLACEHOLDER, a US Eastern weekday 9 to 5. */
export const AGENT_WORK: WorkWeek = { tz: "America/New_York", days: WORK_DAYS.slice(0, 5), start: "9:00 AM", end: "5:00 PM" };
export const WEEK_SHIFTS: Shift[] = [
  { id: "mon1", day: "Monday", start: "9:00 AM", end: "12:00 PM" },
  { id: "mon2", day: "Monday", start: "2:00 PM", end: "7:00 PM" },
  { id: "tue1", day: "Tuesday", start: "1:00 PM", end: "8:00 PM" },
  { id: "wed1", day: "Wednesday", start: "3:00 PM", end: "8:00 PM" },
  { id: "thu1", day: "Thursday", start: "9:00 AM", end: "1:00 PM" },
  { id: "thu2", day: "Thursday", start: "3:00 PM", end: "8:30 PM" },
  { id: "fri1", day: "Friday", start: "9:00 AM", end: "5:00 PM" },
  { id: "sat1", day: "Saturday", start: "10:00 AM", end: "2:00 PM" },
];
export const SLOT_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const SLOT_TIMES = (() => {
  const out: string[] = [];
  for (let m = 8 * 60; m <= 21 * 60; m += 30) {
    const h = Math.floor(m / 60), mm = m % 60;
    out.push(`${((h + 11) % 12) + 1}:${mm === 0 ? "00" : mm} ${h < 12 ? "AM" : "PM"}`);
  }
  return out;
})();
export const CANCEL_REASONS = ["Unwell", "Emergency", "Double booked", "Candidate asked me to", "Other"];

/* ---- The transcript (Phase 1 TX_LINES, Sofia; authored placeholder) ---- */
export const TX_TAGS: [string, string][] = [["all", "Everything"], ["scene", "Marked scenes"], ["delegation", "Delegation"], ["conflict", "Hard conversations"], ["decisions", "Decisions"]];
export const TX: [string, "you" | "them", string, string, boolean][] = [
  ["00:42", "you", "Before we start, nothing here is a test you can fail. Tell me about a handover you planned rather than announced.", "", false],
  ["01:58", "them", "The vendor review. I wrote down who owned each thread and set two checkpoints before I handed it over.", "delegation", true],
  ["03:10", "you", "Who did it go to, and what did you keep hold of?", "", false],
  ["03:24", "them", "It went to my second, Sam. I kept the two checkpoints and the final sign-off, nothing in between.", "delegation", false],
  ["06:47", "you", "Tell me about a conversation you had to open yourself, one nobody handed you.", "", false],
  ["07:05", "them", "Honestly, most of those came to me. I handle them once they land, but I could be earlier.", "conflict", true],
  ["09:31", "you", "When a deadline moved on that review, who made the call to change scope?", "", false],
  ["09:49", "them", "I did. I cut the second checkpoint rather than push the date, and told the team why the same afternoon.", "decisions", true],
  ["12:15", "them", "If I am honest, I planned the handover well but I did not start the hard conversation that the delay needed.", "conflict", false],
  ["14:02", "you", "What would you do differently next time?", "", false],
  ["14:20", "them", "Name the problem before it is urgent, and ask for the time I need instead of absorbing it.", "decisions", false],
];

/* ---- The 15 rungs and the six TALENT letters (agent evaluation, 13.13) ---- */
export const LVL_CODES = ["E1", "E2", "E3", "E4", "E5", "B1", "B2", "B3", "B4", "B5", "T1", "T2", "T3", "T4", "T5"];
export const lvlName = (c: string) => ({ E: "Explorer", B: "Builder", T: "Trailblazer" } as Record<string, string>)[c[0]] + " – " + c;
export const lvlCode = (name?: string) => (name?.match(/[EBT]\d/) ?? [""])[0];
export const TALENT = [
  { k: "t1", c: "T", n: "Top Performer" }, { k: "a", c: "A", n: "Athlete" }, { k: "l", c: "L", n: "Leader" },
  { k: "e", c: "E", n: "Entrepreneur" }, { k: "n", c: "N", n: "Not Sure" }, { k: "t2", c: "T", n: "Team Player" },
];

/* The candidate types an agent interviews, as their TALENT acronyms in TALENT order ("T, L, T"),
   and as full names for the tooltip, since the word TALENT repeats T. */
export const typeLetters = (keys: string[]) => TALENT.filter((x) => keys.includes(x.k)).map((x) => x.c).join(", ");
export const typeNames = (keys: string[]) => TALENT.filter((x) => keys.includes(x.k)).map((x) => x.n).join(", ");

/* ---- Dates against Phase 1's fixed "today" (Wed 19 Aug 2026) ---- */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const ivDate = (day: string) => {
  const [, d, mon] = day.split(" ");
  return new Date(2026, MONTHS.indexOf(mon), Number(d));
};
export const daysOut = (day: string) =>
  Math.round((ivDate(day).getTime() - new Date(CAL_TODAY.y, CAL_TODAY.m, CAL_TODAY.d).getTime()) / 864e5);
/* "Tomorrow" / "Today" / "In 5 days" (Phase 1 crow-x). */
export const relDay = (day: string) => {
  const n = daysOut(day);
  return n === 0 ? "Today" : n === 1 ? "Tomorrow" : `In ${n} days`;
};
/* The schedule's day block: the US date, MM/DD/YYYY, always (Maryam 18 Dec 2026; was the weekday
   within a week, else "Thursday, 27th"). */
export const schedDay = (day: string) => dayDate(day);
/* The level line a card prints: "Explorer track predicted by quiz" for a first
   interview, "Builder – B1 · Level set 4 March" for a re-interview. */
export const levelLine = (x: Iv) =>
  x.kind === "First interview"
    ? `${(x.band ?? "").split(",")[0]} track, based on the quiz`
    : (x.band ?? "").replace(/, set /, " · Level set ");
/* The candidate's email on the agent's cards (Maryam 17 Dec 2026). AUTHORED PLACEHOLDER: first.last
   at a mail domain, until the seed carries real addresses. */
export const ivEmail = (x: Iv) => `${x.n.toLowerCase().replace(/[^a-z ]/g, "").trim().replace(/\s+/g, ".")}@gmail.com`;
/* The intent the candidate chose at onboarding (Maryam 17 Dec 2026), one of INTENTS. AUTHORED
   PLACEHOLDER: picked per candidate from the seed order until bookings carry the real answer. */
export const ivIntent = (x: Iv) => INTENTS[IVS.indexOf(x) % INTENTS.length] ?? INTENTS[0];
/* The day the candidate booked, MM/DD/YYYY, off "Paid at booking, 18 August". */
export const bookedOn = (x: Iv) => (x.paid ? dayDate(`- ${x.paid.split(", ").pop()}`) : "");
/* MVP: one interview type, "First interview" (Maryam, 23 Dec 2026). */
export const kindLabel = (_x: Iv) => "First interview";
