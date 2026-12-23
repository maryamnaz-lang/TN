"use client";
import { Badge } from "../ui/Badge";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { Page, PageHeader, Section, SectionHeader, Stack, Text } from "../primitives";
import { DarkCard } from "../ui/DarkCard";
import { Button } from "../ui/Button";
import { Dialog } from "../ui/Dialog";
import { Disclosure, HowItWorks } from "../ui/Disclosure";
import { CardPicker, PayModal, defaultCard } from "../ui/CardPicker";
import { ReceiptModal } from "../ui/Receipt";
import { DiscountField, type Applied } from "../ui/DiscountField";
import { PayBar } from "../ui/PayBar";
import { redeem, saleFor } from "@/data/discounts";
import { Price } from "../ui/Price";
import { COMMISSION_PCT } from "@/data/fees";
import { PEOPLE } from "@/data/seed";
import { purchase, type Payment } from "@/data/payments";
import { LevelCard } from "./LevelCard";
import { Field, TextArea, Search } from "../ui/Field";
import { EmptyResult } from "../ui/EmptyResult";
import { Icon } from "../Icon";
import { useDemo } from "@/lib/demo";
import { atLeast } from "@/lib/demo";
import { AGENTS, agentPublic, HOW_IT_WORKS, PAST, REPORT, SAVED_CARDS, SCENES, SCENES_PRICE, SCENE_STILL, SHARE_NETS, CAND_TRACK, agentByKey, isReinterview, type Agent } from "@/data/interviews";
import { CallRow, When } from "./CallRow";
import { BookingCalendar } from "./BookingCalendar";
import s from "./interviews.module.css";
import pf from "./profile.module.css";
import Link from "next/link";
import { setCrumb } from "@/lib/crumb";
import { Stats, Stat } from "../ui/Figures";
import { Chips, Chip } from "../ui/Chip";

const BASE = "/candidate/interviews";
/* Where "Book" goes: a re-interview pays first (checkout); a first interview goes straight
   to the calendar and is booked there, with no price, "Free" or "$0" anywhere on the way
   (Maryam 26 Oct 2026; Phase 1 13 Oct 2026 for the skipped payment step). */
/* The agent's public profile (Maryam 10 Nov 2026). */
export const profHref = (key: string) => `${BASE}/agents/${key}/`;
export const bookHref = (stage: string, key = "priya") =>
  `${BASE}/${isReinterview(stage) ? "checkout" : "book"}/${key}/`;
/* RESCHEDULE IS WITH THE SAME AGENT, AND A CANDIDATE CANNOT CANCEL (Maryam 20 Nov 2026, Phase 0).
   Once an interview is booked the candidate has paid for THAT agent, so a reschedule only moves
   the time: the calendar is always the booked agent's, nothing is charged again, and no other
   agent can be booked while the booking stands. There is no candidate "Cancel interview" in
   Phase 0 (Phase 1's cancel-with-a-reason flow is not carried over). The booked agent is Priya
   in this build (AUTHORED PLACEHOLDER: the seed books every candidate with her). */
export const BOOKED_AGENT = "priya";
export const hasBooking = (stage: string) => stage === "booked" || stage === "resched";
export const reschedHref = `${BASE}/book/${BOOKED_AGENT}/`;

/* ============================================================
   /candidate/interviews/ — the module page. Phase 1 V.interviews, stage
   by stage: the agents table (before a booking, and again for the
   re-interview), the scheduled card (booked), the held tile, past
   interviews, and "How it works" on every stage.
   ============================================================ */
export function InterviewsHome() {
  const { stage } = useDemo();
  const booked = stage === "booked" || stage === "resched";
  const choosing = stage === "new" || stage === "day90";
  const past = PAST[stage] ?? [];
  const joinOpen = stage === "booked";
  return (
    <Page>
      <PageHeader title="Interviews" desc="Your interviews with talent agents, past and upcoming, and how a session works." />
      {booked && (
        /* JOIN OPENS 10 MINUTES BEFORE THE START, and once it is open there is no Reschedule
           (Maryam 17 Dec 2026). "resched" is two days out: Reschedule, Join still shut. */
        <DarkCard title="Scheduled" slot={<When>{joinOpen ? "In 10 minutes" : "In 2 days"}</When>}>
          <CallRow action={joinOpen
            ? <Button kind="accent" go>Join call</Button>
            : <Stack row gap={3}>
                <Button kind="secondary" icon="calendar" href={reschedHref}>Reschedule</Button>
                <Button kind="accent" go disabled>Join call</Button>
              </Stack>} />
        </DarkCard>
      )}
      {stage === "held" && (
        <Section kind="block">
          <div className={s.tile}>
            <Text role="h3">Interview held</Text>
            <Text role="body">Your interview is being analysed. TALENTnext will assign your level and notify you when your report is ready, within 48 hours.</Text>
          </div>
        </Section>
      )}
      {/* No agent listing on this page (Maryam 22 Dec 2026): it is the candidate's own interviews
          and how a session works. When the next step is an interview, one card says so and
          "Choose Your Agent" opens the agents page, which carries the listing. */}
      {choosing && (
        /* A plain section, no card (Maryam 22 Dec 2026): heading + line left, the button at the
           right end, a divider under it before How it works. */
        <Section>
          <SectionHeader title={stage === "day90" ? "Book your re-interview" : "Book your interview"}
            desc={stage === "day90"
              ? "You have finished your course. Your next step is a re-interview with a talent agent, who will confirm your next level."
              : "Your next step is a 45-minute recorded interview with a talent agent. Choose an agent and pick a time that suits you."}
            actions={<Button kind="primary" go href={`${BASE}/agents/`}>Choose Your Agent</Button>} />
        </Section>
      )}
      {past.length > 0 && (
        <Section>
          <SectionHeader title="Past interviews" />
          <PastList items={past} />
        </Section>
      )}
      <Section>
        <Disclosure title="How it works" open><HowItWorks {...HOW_IT_WORKS} /></Disclosure>
      </Section>
    </Page>
  );
}

/* /candidate/interviews/agents/ — "View All Agents" from the dashboard. */
export function AgentsPage() {
  /* A search at the right end of the heading row (Maryam 17 Dec 2026): name, email or expertise. */
  const [q, setQ] = useState("");
  return (
    <Page>
      <PageHeader title="All agents" desc="Select an agent to conduct your interview." back={`${BASE}/`}
        actions={<div className={s.agtSearch}><Search value={q} onChange={setQ} placeholder="Search agents" /></div>} />
      <Section kind="block"><AgentsTable q={q} /></Section>
    </Page>
  );
}

function AgentsTable({ q = "" }: { q?: string }) {
  const { stage } = useDemo();
  const n = q.trim().toLowerCase();
  const rows = n ? AGENTS.filter((a) => [a.name, a.email, ...a.tags].some((x) => x.toLowerCase().includes(n))) : AGENTS;
  const charged = isReinterview(stage);
  /* A first interview is booked with no price shown anywhere (Maryam 26 Oct 2026): no Rate column. */
  const heads = charged ? ["Agent", "Expertise", "Experience", "Rate", ""] : ["Agent", "Expertise", "Experience", ""];
  return (
    <div className={`${s.agt} ${charged ? "" : s.noRate}`}>
      {rows.length > 0 && (
        <div className={s.agtH}>
          {heads.map((h, i) => <Text key={i} role="compact" as="span" strong ink="primary">{h}</Text>)}
        </div>
      )}
      {rows.length === 0 && <div className={s.agtNone}><EmptyResult icon="search" title="No agents match" desc={`Nothing matches “${q.trim()}”. Try a name, email or expertise.`} /></div>}
      {rows.map((a) => (
        <div key={a.key} className={s.agtR}>
          <div className={s.who}>
            {/* The photo and the name open the agent's profile (Maryam 10 Nov 2026). */}
            <Link href={profHref(a.key)} aria-label={`${a.name} profile`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.img} alt="" />
            </Link>
            <span className={s.wb}>
              <span className={s.nm}>
                <Link href={profHref(a.key)} className={s.profLink}><Text role="h4" as="span">{a.name}</Text></Link>
                {a.recommended && <Badge>Recommended</Badge>}
              </span>
              {/* The agent's email, not the assessed range and interview count (Maryam 17 Dec 2026). */}
              <Text role="caption" as="span" className={`${s.email} ${s.emailFit}`}>{a.email.replace("@", "@\u200b")}</Text>
            </span>
          </div>
          <div className={`${s.tags} ${s.tagsC}`}>
            {/* Two chips and a count keep the row on one line (Maryam 16 Oct 2026). */}
            {a.tags.length === 0 && <Text role="compact" as="span" ink="secondary">-</Text>}
            {a.tags.slice(0, 2).map((t) => <Text key={t} role="label" as="span" className={s.tag}>{t}</Text>)}
            {a.tags.length > 2 && <Text role="label" as="span" className={s.tag}>+{a.tags.length - 2}</Text>}
          </div>
          <div><Text role="caption" as="span" className={s.cellL}>Experience</Text><Text role="compact" as="span">{a.yrs} yrs</Text></div>
          {charged && <div><Text role="caption" as="span" className={s.cellL}>Rate</Text><Text role="h4" as="span"><Price amount={a.price} /></Text></div>}
          {/* With a booking standing, only its agent has a button, and it reschedules (20 Nov 2026). */}
          <div className={s.act}>
            {!hasBooking(stage) ? <Button kind="primary" size="sm" href={bookHref(stage, a.key)}>Book</Button>
              : a.key === BOOKED_AGENT && stage !== "booked" ? <Button kind="secondary" size="sm" href={reschedHref}>Reschedule</Button> : null}
          </div>
        </div>
      ))}
    </div>
  );
}


function PastList({ items }: { items: (typeof PAST)[string] }) {
  const a = agentByKey("priya");
  return (
    <div className={s.ivlist}>
      {items.map((p) => (
        <a key={p.kind} href={`${BASE}/report/${p.kind}/`} className={s.ivrow}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={a.img} alt="" />
          <span className={s.ivB}>
            <Text role="h4" as="span" className={s.ivN}>{a.name}</Text>
            <Text role="compact" as="span" className={s.ivOut}>{p.outcome}</Text>
            <Text role="eyebrow" as="span" className={s.ivEb}>{p.date}</Text>
          </span>
          <Icon name="chevRight" />
        </a>
      ))}
    </div>
  );
}

/* The agent's head on the booking and checkout pages (Phase 1 .bkp). */
/* `fixed`: a reschedule, where the agent is not a choice, so the head does not link out to the
   profile (and from there to the other agents). */
function AgentHead({ a, charged, fixed }: { a: Agent; charged: boolean; fixed?: boolean }) {
  return (
    <div className={s.bkp}>
      {fixed
        /* eslint-disable-next-line @next/next/no-img-element */
        ? <img src={a.img} alt="" />
        : <Link href={profHref(a.key)} aria-label={`${a.name} profile`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={a.img} alt="" />
        </Link>}
      <div className={s.bkpB}>
        <span className={s.nameRow}>{fixed ? <Text role="h3" as="span">{a.name}</Text> : <Link href={profHref(a.key)} className={s.profLink}><Text role="h3" as="span">{a.name}</Text></Link>}<Icon name="verified" className={s.verified} /></span>
        <Text role="compact" as="span" className={s.email}>{a.email.replace("@", "@\u200b")}</Text>
        <Text role="compact" as="span" className={s.meta}>
          {/* A first interview shows no fee line at all (Maryam 26 Oct 2026). */}
          {charged && <span><Icon name="wallet" /><Price amount={a.price} /> Interview Fee</span>}
          <span><Icon name="video" />45 mins call</span>
        </Text>
      </div>
    </div>
  );
}

/* ============================================================
   /candidate/interviews/book/<agent>/ — pick a slot (Phase 1 V.agent).
   Calendly is third-party UI, so it is EMBEDDED as its picture, never
   redrawn. "Confirm booking" books: stage → booked (a reschedule keeps
   its stage), then the dashboard opens on "Interview booked!".
   ============================================================ */
/* Names the page in the header trail ("Interviews › Book <agent>") without drawing a heading. */
function Unavailable({ title }: { title: string }) {
  useEffect(() => { setCrumb({ title, back: `${BASE}/` }); return () => setCrumb(null); }, [title]);
  return null;
}
export function BookPage({ agent }: { agent: string }) {
  const { stage, setStage, setUi } = useDemo();
  /* With a booking standing this page is a RESCHEDULE, always with the booked agent, whatever
     agent the address names (20 Nov 2026). */
  const resched = hasBooking(stage);
  const a = agentByKey(resched ? BOOKED_AGENT : agent);
  const router = useRouter();
  const charged = isReinterview(stage);
  const first = a.name.split(" ")[0];
  const [slot, setSlot] = useState<string | null>(null);
  /* An agent who has turned their availability off can't be booked (Maryam 22 Dec 2026): the
     page keeps its crumb ("Book <name>") and shows only the empty state with a way back to the
     agents. Seed: Hana Kim (authored placeholder). */
  if (a.available === false && !resched) return (
    <Page>
      <Unavailable title={`Book ${a.name}`} />
      <EmptyResult icon="group" title="This agent is not available any more."
        desc="Choose another Talent Agent to book your interview."
        action={<Button kind="primary" href={`${BASE}/agents/`}>All Agents</Button>} />
    </Page>
  );
  const confirm = () => {
    setUi({ ivBooked: { agent: a.key, charged, resched } });
    /* A first booking moves to the "booked" stage; a paid RE-interview stays on its own
       stage (day 90), or the candidate would drop back to the first-interview journey and
       lose the course from Payments (26 Oct 2026). */
    if (!charged && stage !== "resched") setStage("booked");
    router.push("/candidate/");
  };
  return (
    <Page>
      {resched
        ? <PageHeader title={`Reschedule with ${first}`} back={`${BASE}/`} desc={`Pick a new time for your interview with ${first}. Your interview stays with ${first} and nothing is charged again.`} />
        : <PageHeader title={`Book ${a.name}`} back={`${BASE}/`} desc="Pick a time that suits you for your 45-minute recorded interview." />}
      <Section><AgentHead a={a} charged={charged} fixed={resched} /></Section>
      <Section kind="block">
        <div className={s.col}>
          {/* Our own calendar, not the Calendly picture (Maryam 22 Dec 2026): ./BookingCalendar. */}
          <BookingCalendar time={slot} onTime={(t) => setSlot(t)} />
          <Field label="What do you want to talk about?">
            <TextArea rows={3} maxLength={300} placeholder="A real leadership situation from the last few months works best." />
          </Field>
          <div className={s.go}><Button kind="primary" go disabled={!slot} onClick={confirm}>{resched ? "Confirm new time" : "Confirm booking"}</Button></div>
        </div>
      </Section>
    </Page>
  );
}

/* ============================================================
   /candidate/interviews/checkout/<agent>/ — a charged re-interview pays
   first (Phase 1 V.checkout): saved cards, "Add a Card" (the Stripe
   picture), "Pay $X" → "Payment successful" → "Pick a slot" → calendar.
   ============================================================ */
export function CheckoutPage({ agent }: { agent: string }) {
  const a = agentByKey(agent);
  const router = useRouter();
  const { ui, setUi } = useDemo();
  const [add, setAdd] = useState(false);
  const [card, setCard] = useState(defaultCard(SAVED_CARDS));
  const [review, setReview] = useState(false);
  const [paid, setPaid] = useState(false);
  /* The receipt the candidate reviews BEFORE paying (Maryam 26 Oct 2026) is the row the
     Payments ledger keeps afterwards: same item, card, date and amount. */
  const [disc, setDisc] = useState<Applied>(null);
  /* A discount code works on the candidate's track fee with TalentNext's commission in; the
     candidate portal's agents carry no platform fee (data/interviews.ts). */
  const auto = saleFor(a.price);
  const eff: Applied = disc ?? (auto ? { code: auto.name, off: auto.off, d: auto.d } : null);
  const bill = purchase("re", `Re-interview · ${a.name}`, a.price, SAVED_CARDS[card], eff ?? undefined);
  const confirm = () => {
    if (eff) redeem(eff.d, PEOPLE.maryam.name, `TXN-${String(Date.now()).slice(-4)}`, a.price, eff.off);
    const made = (ui.purchases as Payment[] | undefined) ?? [];
    setUi({ purchases: [bill, ...made.filter((p) => p.id !== bill.id)] });
    setReview(false);
    setPaid(true);
  };
  return (
    <Page>
      <PageHeader title="Checkout" back={`${BASE}/`} desc="Choose a saved card to pay for your interview." />
      <Section><AgentHead a={a} charged /></Section>
      <Section kind="block">
        <div className={`${s.col} ${s.full}`}>
          <div>
            <SectionHeader small title="Pay with" actions={<Button kind="link" icon="add" asIs onClick={() => setAdd(true)}>Add a Card</Button>} />
            <CardPicker cards={SAVED_CARDS} value={card} onChange={setCard} />
          </div>
          <DiscountField ctx={{ kind: "interview", track: CAND_TRACK, fee: a.fees[CAND_TRACK], pct: COMMISSION_PCT, platform: 0 }} cand={PEOPLE.maryam.name} value={disc} onChange={setDisc} auto={auto} />
        </div>
      </Section>
      {/* The pay action is a sticky bar at the foot (Maryam 10 Nov 2026), ui/PayBar. */}
      <PayBar amount={a.price - (eff?.off ?? 0)} was={a.price} label={`Pay $${a.price - (eff?.off ?? 0)}`} onPay={() => setReview(true)} />
      {add && <PayModal onClose={() => setAdd(false)} />}
      {review && <ReceiptModal r={bill} review onClose={() => setReview(false)} onConfirm={confirm} />}
      {paid && (
        <Dialog icon="checkFilled" title="Payment successful"
          fee={{ label: "Interview fee", value: <Price amount={a.price} paid={a.price - (eff?.off ?? 0)} /> }}
          desc="Your payment was successfully processed. You can now continue to select a time for your interview."
          actions={<Button kind="primary" onClick={() => router.push(`${BASE}/book/${a.key}/`)}>Pick a slot</Button>} />
      )}
    </Page>
  );
}

/* The "Interview booked!" dialog, raised on the dashboard after booking. */
export function BookedDialog() {
  const { ui, setUi } = useDemo();
  const b = ui.ivBooked as { agent: string; charged: boolean; resched?: boolean } | undefined;
  if (!b) return null;
  const a = agentByKey(b.agent);
  const close = () => setUi({ ivBooked: undefined });
  /* What was actually paid for the re-interview (Maryam 26 Oct 2026), after any code or sale. */
  const bought = ((ui.purchases as Payment[] | undefined) ?? []).find((p) => p.id === "re");
  const paid = bought ? Number(bought.amount.replace(/[^\d.]/g, "")) : undefined;
  if (b.resched) return (
    <Dialog icon="checkFilled" title="Interview rescheduled" onClose={close}
      desc={<>Your interview with {a.name} has moved to your new time. Nothing was charged again.</>}
      actions={<Button kind="primary" onClick={close}>View My Dashboard</Button>} />
  );
  return (
    <Dialog icon="checkFilled" title="Interview booked!" onClose={close}
      desc={<>{b.charged ? <>You have booked an interview with {a.name} for <Price amount={a.price} paid={paid} />.</> : <>You have booked an interview with {a.name}.</>} Join the interview on your selected slot and get to know of your level.</>}
      actions={<Button kind="primary" onClick={close}>View My Dashboard</Button>} />
  );
}

/* ============================================================
   /candidate/interviews/report/<level|re>/ — Phase 1 V.report: the level
   card (black, with the ladder), Choose Your Scenes (pick three → save →
   offer the rest), the kept scenes with share, Interview Details, Enroll.
   CUT (G2): "Ask Tal: Why were these scenes selected…".
   ============================================================ */
const SCENES_ON = false, COURSES_ON = false;
export function ReportPage({ kind }: { kind: "level" | "re" }) {
  const { stage, ui, setUi } = useDemo();
  const lv = REPORT[kind];
  const d = REPORT.details;
  const key = `scenes-${kind}`;
  const kept = ui[key] as number[] | undefined;
  const [pick, setPick] = useState<number[]>([]);
  const [upsell, setUpsell] = useState(false);
  const toggle = (i: number) => setPick((p) => p.includes(i) ? p.filter((x) => x !== i) : p.length < 3 ? [...p, i] : p);
  const save = () => { setUi({ [key]: pick.slice() }); setUpsell(true); };
  const enrolled = atLeast(stage, "week1");

  return (
    <Page>
      <PageHeader title="Interview report" back={`${BASE}/`} desc="Your level and your interview details." />
      <LevelCard card={{ kind: "level", level: lv.level, rung: lv.rung, when: lv.when }} />

      {/* No scenes in the MVP (Maryam, 23 Dec 2026): the pick, the kept row and the upsell are off. */}
      {SCENES_ON && (kept ? (
        <Section>
          <SectionHeader title="Scenes" />
          <div className={s.kept}>
            {kept.map((i) => <SceneCell key={i} i={i} share />)}
          </div>
        </Section>
      ) : (
        <Section>
          <SectionHeader title="Choose your scenes" desc="Six moments were selected from your interview. Choose three you’re comfortable sharing."
            actions={<Button kind="primary" size="sm" go disabled={pick.length !== 3} onClick={save}>Save Scenes</Button>} />
          <div className={s.pick}>
            {SCENES.map((_, i) => <SceneCell key={i} i={i} selectable selected={pick.includes(i)} onToggle={() => toggle(i)} />)}
          </div>
        </Section>
      ))}

      <Section>
        <SectionHeader title="Interview details" />
        <div className={s.sigH}>
          <span className={s.sigWho}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={agentByKey("priya").img} alt="" />
            <span className={s.sigB}><Text role="desc" as="span">Interviewed by</Text><Text role="h4" as="span">{d.agent}</Text></span>
          </span>
          <span className={s.sigWhen}>
            <Icon name="calendar" />
            <span className={s.sigB}><Text role="desc" as="span">Interview date</Text><Text role="h4" as="span">{d.date}</Text></span>
          </span>
        </div>
        <div className={s.pair}>
          <SigCard tone="green" icon="growth" title="Strengths" tag="Strong" text={d.strengths} />
          <SigCard tone="violet" icon="flag" title="Growth areas" tag="Focus" text={d.growth} />
        </div>
        <div className={s.note}><SigCard tone="blue" icon="comment" title="Priya’s note" text={d.note} /></div>
      </Section>

      {/* No "Enroll in Course" in the MVP (Maryam, 23 Dec 2026). */}
      {COURSES_ON && !enrolled && (
        <Section kind="block"><Button kind="primary" go asIs href="/candidate/enrollment/">Enroll in Course</Button></Section>
      )}

      {upsell && (
        <Dialog icon="video" title="Get All Scenes" fee={{ label: "Only in", value: SCENES_PRICE }} onClose={() => setUpsell(false)}
          desc="You’ve selected your 3 included scenes. Want to keep the rest? Purchase the remaining interview scenes and get access to the complete set."
          actions={<>
            <Button kind="secondary" onClick={() => setUpsell(false)}>Continue with 3</Button>
            <Button kind="primary" go onClick={() => { setUi({ [key]: SCENES.map((_, i) => i) }); setUpsell(false); }}>Get All Scenes</Button>
          </>} />
      )}
    </Page>
  );
}

export function SigCard({ tone, icon, title, tag, text }: { tone: "green" | "violet" | "blue"; icon: "growth" | "flag" | "comment"; title: string; tag?: string; text: string }) {
  return (
    <div className={`${s.sigC} ${s[tone]}`}>
      <Icon name={icon} />
      <div className={s.sigCB}>
        <span className={s.sigTop}><Text role="h4" as="span" className={s.sigT}>{title}</Text>{tag && <span className={s.sigTag}>{tag}</span>}</span>
        <Text role="body" as="p" className={s.sigX}>{text}</Text>
      </div>
    </div>
  );
}

function SceneCell({ i, selectable, selected, onToggle, share }: {
  i: number; selectable?: boolean; selected?: boolean; onToggle?: () => void; share?: boolean;
}) {
  const [len, title] = SCENES[i];
  return (
    <div className={s.cell}>
      <button className={`${s.scene} ${selected ? s.sel : ""}`} onClick={onToggle} aria-pressed={selectable ? selected : undefined}>
        <span className={s.still} style={{ "--still": `url(${SCENE_STILL})` } as CSSProperties}>
          <span className={s.play}><Icon name="play" /></span>
          <span className={s.len}>{len}</span>
          {selectable && <span className={s.box}>{selected && <Icon name="check" />}</span>}
        </span>
        <span className={s.sceneT}>{title}</span>
      </button>
      {share && <ShareMenu />}
    </div>
  );
}

/* Share: a round disc on the still → Share on LinkedIn / Instagram / X. Also on the Profile scenes. */
export function ShareMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  return (
    <div className={s.share} ref={ref}>
      <button className={s.shareT} aria-label="Share scene" aria-expanded={open} onClick={() => setOpen((o) => !o)}><Icon name="share" /></button>
      {open && (
        <div className={s.shareM} role="menu">
          {SHARE_NETS.map((n) => (
            <button key={n} role="menuitem" className={`${s.shareI} t-body`} onClick={() => setOpen(false)}>Share on {n}</button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   /candidate/interviews/agents/<agent>/ — THE AGENT'S PROFILE, as a candidate
   reads it before booking (Maryam 10 Nov 2026). Opened from the agent's photo or
   name on the dashboard's recommendation card, the All Agents list, and the
   booking and checkout heads. Only the public side (data/interviews.ts
   AGENT_PUBLIC): no earnings, payouts, commission, Agent Score or other
   candidates. A first interview shows no price anywhere (26 Oct 2026), so the
   fee figure is swapped for the interview count until the re-interview.
   ============================================================ */
export function AgentProfilePage({ agent }: { agent: string }) {
  const a = agentByKey(agent);
  const pub = agentPublic(a.key);
  const { stage } = useDemo();
  const charged = isReinterview(stage);
  return (
    <Page>
      <PageHeader title={a.name} back={`${BASE}/agents/`} />
      <Section kind="block" noline>
        {/* The photo is as tall as the name + email beside it, and the "Assesses E1–E3" line is
            gone (Maryam 17 Dec 2026). */}
        <div className={`${pf.idhead} ${pf.fit}`}>
          <span className={pf.photo}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.img} alt="" />
          </span>
          <span className={pf.idB}>
            <span className={s.nameRow}><Text role="h3" as="span">{a.name}</Text><Icon name="verified" className={s.verified} /></span>
            {/* desc role, as on the admin profile, so --avatar-id-fit (h3 + 4 + desc = 44) matches it */}
            <Text role="desc" as="span" className={s.email}>{a.email.replace("@", "@\u200b")}</Text>
          </span>
          {/* With a booking standing, the booked agent's profile offers Reschedule and every
              other agent's offers nothing (20 Nov 2026). */}
          {!hasBooking(stage)
            ? <span className={pf.idAct}><Button kind="primary" go href={bookHref(stage, a.key)}>Book {a.name.split(" ")[0]}</Button></span>
            : a.key === BOOKED_AGENT && stage !== "booked" && <span className={pf.idAct}><Button kind="secondary" icon="calendar" href={reschedHref}>Reschedule</Button></span>}
        </div>
      </Section>
      <Section kind="block" bare>
        {/* No "Interviews conducted" block for a candidate (Maryam 17 Dec 2026): three blocks on a
            first interview; a re-interview still leads with its fee. */}
        <Stats cols={charged ? 4 : 3}>
          {charged && <Stat icon="wallet" label="Interview fee" value={<Price amount={a.price} />} desc="For your re-interview" />}
          <Stat icon="work" label="Experience" value={`${a.yrs} yrs`} desc="Interviewing" />
          {/* Was "Next slot" (Maryam 17 Nov 2026: a next slot is shown nowhere else in the
              system, so it went). The interview's length takes the cell, the same 45 minutes
              the booking flow states (data/interviews.ts facts), so the band keeps four. */}
          <Stat icon="hourglass" label="Length" value="45 mins" desc="Recorded call" />
          <Stat icon="time" label="Your report" value="48 hrs" desc="After your call" />
        </Stats>
      </Section>
      <Section>
        <SectionHeader title="About" />
        <Text role="body" ink="secondary">{pub.about}</Text>
      </Section>
      <Section noline><SectionHeader title="Expertise" />{a.tags.length ? <Chips>{a.tags.map((t) => <Chip key={t}>{t}</Chip>)}</Chips> : <Text role="body" ink="secondary">-</Text>}</Section>
      <Section noline><SectionHeader title="Industries" /><Chips>{pub.industries.map((t) => <Chip key={t}>{t}</Chip>)}</Chips></Section>
      <Section><SectionHeader title="Goals they work with" /><Chips>{pub.goals.map((t) => <Chip key={t}>{t}</Chip>)}</Chips></Section>
      {/* "What candidates say" is HIDDEN (Maryam 17 Nov 2026). The reviews stay in
          AGENT_PUBLIC; the .revs / .rev markup is one revert away in git. */}
    </Page>
  );
}
