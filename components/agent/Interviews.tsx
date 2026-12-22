"use client";
import { AgentCall, useAgentCall, useAgentUpcoming } from "./Call";
import { EmptyResult } from "../ui/EmptyResult";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Page, PageHeader, Section, SectionHeader, Text, Stack } from "../primitives";
import { DarkCard } from "../ui/DarkCard";
import { When } from "../ui/CallRow";
import { Tabs } from "../ui/Tabs";
import { PersonRow, PersonList } from "../ui/PersonRow";
import { Table, PersonCell } from "../ui/Table";
import { Badge } from "../ui/Badge";
import { RecCard } from "../ui/RecCard";
import { KV } from "../ui/KV";
import { Stats, Stat } from "../ui/Figures";
import { Button } from "../ui/Button";
import { Confirm } from "../ui/Confirm";
import { Field, TextArea } from "../ui/Field";
import { Disclosure, HowItWorks } from "../ui/Disclosure";
import { Icon } from "../Icon";
import { NextCall } from "./Dashboard";
import {
  AGENT as A, IVS, PHOTO, PAST_COUNT, TX, TX_TAGS, LVL_CODES, TALENT,
  ivById, first, dayDate, relDay, schedDay, kindLabel, levelLine, lvlName, lvlCode, ivFee, ivPrice, ivEmail, ivIntent, bookedOn, type Iv,
} from "@/data/agent";
import s from "./agent.module.css";

const BASE = "/agent/interviews";

/* ============================================================
   INTERVIEWS — Phase 1 V.interviews: Upcoming / Pending Evaluations /
   Past Interviews. CUT (client, 15 Sep 2026): the New Requests tab and
   accept/decline (a paid booking is a commitment).
   ============================================================ */
export function AgentInterviews() {
  const [tab, setTab] = useState("next");
  useEffect(() => {
    const t = new URLSearchParams(location.search).get("tab");
    if (t === "next" || t === "eval" || t === "done") setTab(t);
  }, []);
  const next = useAgentUpcoming();
  const report = IVS.filter((x) => x.st === "report");
  const past = IVS.filter((x) => x.st === "report" || x.st === "done");
  return (
    <Page>
      <PageHeader title="Interviews" desc="Your upcoming interviews, the evaluations still to send, and past interviews." />
      <Section kind="tabs">
        <Tabs value={tab} onChange={setTab} items={[
          { key: "next", label: "Upcoming", count: next.length },
          { key: "eval", label: "Pending evaluations", count: report.length },
          { key: "done", label: "Past interviews", count: PAST_COUNT },
        ]} />
      </Section>
      {tab === "next" && !next.length && (
        <Section kind="block">
          <EmptyResult icon="calendar" title="No upcoming interviews" desc="Interviews candidates book with you will appear here." />
        </Section>
      )}
      {tab === "next" && !!next.length && (
        <>
          <DarkCard title="Your next interview" slot={<When>{relDay(next[0].day)} · {next[0].time}</When>}>
            <NextCall id={next[0].id} />
          </DarkCard>
          <Section kind="block">
            <SectionHeader title="Your schedule" actions={<Button kind="secondary" size="sm" href="/agent/profile/">Availability</Button>} />
            <PersonList>
              {next.slice(1).map((x) => (
                <PersonRow key={x.id} href={`${BASE}/${x.id}/`} img={PHOTO[x.id]} name={x.n}
                  day={schedDay(x.day)} time={x.time}
                  lines={[ivEmail(x), x.kind === "Re-interview"
                    ? "Re-interview · 45 minutes · Recorded"
                    : `First interview · 45 minutes · Recorded · $${ivFee(x)} your fee`]} />
              ))}
            </PersonList>
          </Section>
        </>
      )}
      {tab === "eval" && (
        <Section kind="block">
          <SectionHeader title="Pending evaluations" />
          <PersonList>
            {report.map((x) => (
              <PersonRow key={x.id} roomy href={`${BASE}/${x.id}/`} img={PHOTO[x.id]} name={x.n}
                badge={x.overdue ? <Badge>{overdueText(x.overdue)}</Badge> : undefined}
                lines={[ivEmail(x), `${kindLabel(x)} · ${dayDate(x.day)}`]} />
            ))}
          </PersonList>
        </Section>
      )}
      {tab === "done" && <PastTable rows={past} />}
    </Page>
  );
}

function PastTable({ rows }: { rows: Iv[] }) {
  const router = useRouter();
  return (
    <Section kind="block">
      <SectionHeader title="Past interviews" />
      {/* Each row's menu opens the read-only past interview (Maryam 22 Dec 2026); the candidate cell is
          the photo + name + email, like every admin listing. No Follow-up or Depth columns. */}
      <Table rows={rows} rowKey={(x) => x.id} href={(x) => `${BASE}/${x.id}/view/`}
        actions={(x) => [{ icon: "view", label: "View", onClick: () => router.push(`${BASE}/${x.id}/view/`) }]} cols={[
        { key: "n", label: "Candidate", cell: (x) => <PersonCell name={x.n} img={PHOTO[x.id]} sub={ivEmail(x)} /> },
        { key: "d", label: "Interviewed", cell: (x) => dayDate(x.day) },
        { key: "l", label: "Level", cell: (x) => (x.st === "report" ? "Evaluation pending" : x.level) },
      ]} />
    </Section>
  );
}

/* ============================================================
   ONE INTERVIEW — upcoming (the call card + the brief), pending (the
   evaluation), or done (the outcome). Phase 1 V.interview.
   ============================================================ */
export function AgentInterview({ id }: { id: string }) {
  const x = ivById(id);
  if (!x) return null;
  if (x.st === "next") return <Upcoming x={x} />;
  if (x.st === "report") return <Recommend x={x} />;
  return <PastView x={x} />;
}

const overdueText = (n: number) => `Report ${n} day${n === 1 ? "" : "s"} overdue`;

const STEPS = [
  /* Step copy as supplied by Maryam (17 Dec 2026). */
  ["Review the Candidate’s Information", "Take two minutes to review the candidate’s intent and experience."],
  ["Open the Room Early", "Join before the scheduled time. Recording starts when you both join, and the candidate is notified."],
  ["Submit Your Evaluation", "Tal drafts an evaluation from the transcript. Review it and submit your evaluation. TALENTnext determines the final level after analysis."],
] as const;

function Upcoming({ x }: { x: Iv }) {
  const call = useAgentCall();
  const f = first(x.n);
  const level = x.kind === "First interview" ? levelLine(x) : (x.band ?? "").replace(", set ", " · Set ");
  return (
    <Page>
      <PageHeader back={`${BASE}/`} title={x.n} desc={`${x.kind} · ${dayDate(x.day)} · ${x.time}`} />
      <AgentCall />
      <DarkCard title={`Upcoming ${x.kind === "First interview" ? "first interview" : "re-interview"}`} slot={<When>{dayDate(x.day)} · {x.time}</When>}>
        {/* Join only (Maryam 17 Dec 2026): an agent cannot cancel a booked interview, and a booking
            lands in their calendar on its own, so there is no Add to Calendar either. */}
        <NextCall id={x.id} actions={<Button kind="accent" iconEnd="video" onClick={() => call.join(x.id)}>Join Call</Button>} />
      </DarkCard>
      {/* Candidate intent: the answer the candidate picked at onboarding, then a divider
          (Maryam 17 Dec 2026, was "Candidate brief" / "Their priorities, in their own words."). */}
      <Section>
        <SectionHeader title="Candidate intent" desc={ivIntent(x)} />
      </Section>
      <Section>
        <SectionHeader title={`What ${f} wants to focus on`} />
        <KV rows={[
          ["Current level", level],
          ["Assessment areas", `${(x.asked ?? "").replace(", and ", " and ")}.`],
          ["Booked on", bookedOn(x)],
          ["Interview fee", `$${ivFee(x)}`],
          /* CUT (G8): "Cohort leader evaluation" and its 90-day summary sheet. */
        ]} />
      </Section>
      {/* Open on arrival and on the page ground, no grey tint (Maryam 17 Dec 2026). */}
      <Section>
        <Disclosure title="Before the interview" open>
          <Text role="desc">Three steps to prepare, then send your evaluation after the call.</Text>
          <HowItWorks steps={STEPS} />
        </Disclosure>
      </Section>
    </Page>
  );
}

/* Tal's read: paragraphs with highlighted phrases (Phase 1 .tal-eval). */
export function Rich({ html, className }: { html: string; className?: string }) {
  const paras = html.split(/<\/?p[^>]*>/).map((p) => p.trim()).filter(Boolean);
  return (
    <div className={className}>
      {paras.map((p, i) => (
        <Text key={i} role="desc" as="p">
          {p.split(/(<b>.*?<\/b>)/).map((seg, j) => seg.startsWith("<b>") ? <b key={j}>{seg.slice(3, -4)}</b> : seg)}
        </Text>
      ))}
    </div>
  );
}

function Recommend({ x }: { x: Iv }) {
  const router = useRouter();
  const f = first(x.n);
  const pr = x.n === "Omar Sethi" || x.n === "Daniel Okafor" ? "him" : "her";
  const pos = pr === "him" ? "his" : "her";
  const talCode = lvlCode(x.talLevel);
  const [pick, setPick] = useState(talCode);
  const [letters, setLetters] = useState<string[]>(x.talType ? ["l"] : []);
  const [confirm, setConfirm] = useState<null | "send" | "draft">(null);
  const diff = LVL_CODES.indexOf(pick) - LVL_CODES.indexOf(talCode);
  return (
    <Page>
      <PageHeader back={`${BASE}/?tab=eval`} title={x.n} desc={`${x.kind} · ${dayDate(x.day)} · ${x.time}`} />
      <Section kind="block" noline>
        <SectionHeader title="The interview" />
        <Stats>
          <Stat icon="calendar" label="Held" desc={`${dayDate(x.day)} · ${x.time}`} />
          <Stat icon="time" label="Total duration" desc="48 min" />
          <Stat icon="document" label="Transcript" desc={<Link className={s.statLink} href={`${BASE}/${x.id}/transcript/`}>Ready<Icon name="arrowRight" /></Link>} />
          {/* An overdue report swaps the Recording cell for "Due", in red, the chip's own words (Maryam 17 Dec 2026). */}
          {x.overdue
            ? <Stat icon="time" label="Due" desc={<span className={s.overdue}>{overdueText(x.overdue)}</span>} />
            : <Stat icon="video" label="Recording" desc="Ready for evaluation" />}
        </Stats>
      </Section>
      <Section>
        <SectionHeader title="Interview recording" />
        <RecCard cand={x.n} />
      </Section>
      <TalEvalSection x={x} />
      <Section>
        <SectionHeader title="Your evaluation" />
        <div className={s.evalForm}>
          <Text role="compact" as="p" className={s.evalLede}>Tal suggests <b>{x.talLevel}</b> based on the transcript. Select the level you would give {f} across the 15 rungs and the TALENT letters that best describe {pr}. TALENTnext will determine {pos} final level after analysis.</Text>
          <div>
            <Text role="label" as="span" strong ink="primary" className={s.lbl}>Your suggested level</Text>
            <div className={s.ladder} role="radiogroup" aria-label="Your suggested level">
              {LVL_CODES.map((c, i) => (
                <button key={c} type="button" role="radio" aria-checked={c === pick} aria-label={lvlName(c)}
                  className={i < LVL_CODES.indexOf(pick) ? s.done : c === pick ? s.on : ""} onClick={() => setPick(c)}>
                  <b>{c}</b>
                </button>
              ))}
            </div>
            <div className={s.ladderLab}><span>Explorer</span><span>Builder</span><span>Trailblazer</span></div>
            {diff !== 0 && (
              <Text role="desc" as="p" className={s.diverge}>This is <b>{Math.abs(diff)} rung{Math.abs(diff) > 1 ? "s" : ""} {diff > 0 ? "higher" : "lower"}</b> than Tal&apos;s suggestion. The difference and your reason are recorded for the reviewer.</Text>
            )}
          </div>
          <div>
            <Text role="label" as="span" strong ink="primary" className={s.lbl}>TALENT letters</Text>
            <div className={s.ltrs}>
              {TALENT.map((t) => (
                <button key={t.k} type="button" aria-pressed={letters.includes(t.k)}
                  className={`${s.ltr} ${letters.includes(t.k) ? s.on : ""}`}
                  onClick={() => setLetters((l) => l.includes(t.k) ? l.filter((k) => k !== t.k) : [...l, t.k])}>
                  <span className={s.ltrC}>{t.c}</span><span>— {t.n}</span>
                </button>
              ))}
            </div>
          </div>
          <Field label="Why this level?"><TextArea rows={3} defaultValue={x.seedWhy} /></Field>
          {diff !== 0 && <Field label={`Why not ${x.talLevel}`}><TextArea rows={3} /></Field>}
          <Field label="Strengths"><TextArea rows={3} defaultValue={x.seedStrength} /></Field>
          <Field label="Growth areas"><TextArea rows={3} defaultValue={x.seedGrowth} /></Field>
          <Field label={`Additional Notes About ${f} (Optional)`}><TextArea rows={3} /></Field>
        </div>
      </Section>
      {/* The action row is a block: no divider above it (Maryam 16 Oct 2026). */}
      <Section kind="block" noline>
        <Stack row gap={3}>
          <Button kind="secondary" onClick={() => setConfirm("draft")}>Save Draft</Button>
          <Button kind="primary" onClick={() => setConfirm("send")}>Send Evaluation</Button>
        </Stack>
      </Section>
      {confirm === "send" && (
        <Confirm icon="send" title="Send this evaluation?" ok="Send Evaluation"
          desc="Your proposed level and TALENT letters go to a reviewer, who has 24 hours to approve them. You cannot change them after sending."
          onCancel={() => setConfirm(null)} onOk={() => { setConfirm(null); router.push(`${BASE}/`); }} />
      )}
      {confirm === "draft" && (
        <Confirm icon="checkOutline" title="Draft saved" ok="Done"
          desc="Your evaluation is saved and visible only to you. The interview stays in Pending Evaluations until you send it."
          onCancel={() => setConfirm(null)} onOk={() => setConfirm(null)} />
      )}
    </Page>
  );
}

/* Tal's evaluation: one section, shared by the evaluation form and the past view. */
function TalEvalSection({ x }: { x: Iv }) {
  return (
    <Section>
        <SectionHeader title="Tal’s evaluation" />
        <div className={s.talEval}>
          <Rich html={x.talEval ?? ""} />
          {x.talType && <Text role="desc" as="p">Tal identifies the candidate as <b>{x.talType}</b>.</Text>}
          {x.talParts && (
            <div className={s.talParts}>
              {[`What earns ${(x.talLevel ?? "").split(" ")[0]}`, "What holds it below the next level", "Ask in the room"].map((h, i) => (
                <div key={h} className={s.talPart}>
                  <Text role="h4" as="h3">{h}</Text>
                  <Text role="desc" as="p">{x.talParts![i]}</Text>
                </div>
              ))}
            </div>
          )}
        </div>
    </Section>
  );
}

/* ============================================================
   A PAST INTERVIEW, READ-ONLY (Maryam 22 Dec 2026): the pending evaluation page's
   sections and fields, every field showing what was sent rather than an input.
   ============================================================ */
export function AgentPastInterview({ id }: { id: string }) {
  const x = ivById(id);
  if (!x || x.st === "next") return null;
  return <PastView x={x} />;
}

const ReadField = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className={s.readField}>
    <Text role="label" as="span" strong ink="primary">{label}</Text>
    <Text role="body" as="p" ink="secondary">{children}</Text>
  </div>
);

function PastView({ x }: { x: Iv }) {
  const f = first(x.n);
  const e = x.sent;
  const pick = e?.level ?? "";
  const at = LVL_CODES.indexOf(pick);
  return (
    <Page>
      <PageHeader back={`${BASE}/?tab=done`} title={x.n} />
      <Section kind="block" noline>
        <SectionHeader title="The interview" />
        <Stats>
          <Stat icon="calendar" label="Held" desc={`${dayDate(x.day)} · ${x.time}`} />
          <Stat icon="time" label="Total duration" desc="48 min" />
          <Stat icon="document" label="Transcript" desc={<Link className={s.statLink} href={`${BASE}/${x.id}/transcript/`}>Ready<Icon name="arrowRight" /></Link>} />
          {x.st === "done"
            ? <Stat icon="stairs" label="Final level" desc={x.level} />
            : <Stat icon="time" label="Evaluation" desc="Not sent yet" />}
        </Stats>
      </Section>
      <Section>
        <SectionHeader title="Interview recording" />
        <RecCard cand={x.n} />
      </Section>
      <TalEvalSection x={x} />
      <Section kind="block" noline>
        <SectionHeader title="Your evaluation" desc={e && x.signed ? `Sent ${dayDate(`On ${x.signed}`)}` : undefined} />
        {e ? (
          <div className={s.evalForm}>
            <div>
              <Text role="label" as="span" strong ink="primary" className={s.lbl}>Your suggested level</Text>
              <div className={`${s.ladder} ${s.ladderRo}`} aria-label={`Your suggested level: ${lvlName(pick)}`}>
                {LVL_CODES.map((c, i) => <span key={c} className={i < at ? s.done : c === pick ? s.on : ""}><b>{c}</b></span>)}
              </div>
              <div className={s.ladderLab}><span>Explorer</span><span>Builder</span><span>Trailblazer</span></div>
            </div>
            <div>
              <Text role="label" as="span" strong ink="primary" className={s.lbl}>TALENT letters</Text>
              <div className={s.ltrs}>
                {TALENT.filter((t) => e.letters.includes(t.k)).map((t) => (
                  <span key={t.k} className={`${s.ltr} ${s.on}`}><span className={s.ltrC}>{t.c}</span><span>— {t.n}</span></span>
                ))}
              </div>
            </div>
            <ReadField label="Why this level?">{e.why}</ReadField>
            <ReadField label="Strengths">{e.strength}</ReadField>
            <ReadField label="Growth areas">{e.growth}</ReadField>
            <ReadField label={`Additional notes about ${f}`}>{e.notes || "None added."}</ReadField>
          </div>
        ) : (
          <EmptyResult icon="document" title="Evaluation not sent yet" desc={`Send your evaluation of ${f} from Pending evaluations.`}
            action={<Button kind="primary" href={`${BASE}/${x.id}/`}>Evaluate Now</Button>} />
        )}
      </Section>
    </Page>
  );
}

function Done({ x }: { x: Iv }) {
  return (
    <Page>
      <PageHeader back={`${BASE}/?tab=done`} title={x.n} desc={`${x.kind} · ${dayDate(x.day)} · ${x.time}`} />
      <Section>
        <SectionHeader title="The outcome" />
        <KV rows={[
          ["Level set by TalentNext", x.level], ["Recording confirmed", x.signed],
          ["Follow-up scored", String(x.follow)], ["Depth scored", String(x.depth)],
        ]} />
      </Section>
      <Section>
        <SectionHeader title="The recording" desc={`Confirmed ${x.signed} · ${x.level}`}
          actions={<Button kind="secondary" size="sm" href={`${BASE}/${x.id}/transcript/`}>Transcript</Button>} />
        <Text role="body" as="p" ink="secondary">{x.n}&apos;s level was set by TalentNext at {x.level} from the transcript. You ran the interview and confirmed the recording; the level decision was not yours to make.</Text>
      </Section>
      <Section>
        <SectionHeader title="The fee" />
        {/* Per-track fee and the commission (26 Oct 2026, data/fees.ts). */}
        <KV rows={[["Candidate paid", `$${ivPrice(x)}`], [`Commission (${A.commission}%)`, `$${ivPrice(x) - ivFee(x)}`], ["Your fee", `$${ivFee(x)}`], ["Status", x.money]]} />
      </Section>
    </Page>
  );
}

/* ============================================================
   THE TRANSCRIPT — Phase 1 V.transcript (§124): search, topic chips,
   the lines; a marked scene carries its tag.
   ============================================================ */
export function AgentTranscript({ id }: { id: string }) {
  const x = ivById(id);
  const [f, setF] = useState("all");
  const [q, setQ] = useState("");
  if (!x) return null;
  const them = first(x.n);
  const lines = TX.filter(([, , text, tag, scene]) =>
    (f === "all" || (f === "scene" ? scene : tag === f)) && (!q || text.toLowerCase().includes(q.toLowerCase())));
  return (
    <Page>
      <PageHeader back={`${BASE}/${x.id}/`} title="Interview transcript" desc={`${x.n} · ${dayDate(x.day)} · ${x.time}`} />
      <Section>
        <label className={s.txSrch}>
          <Icon name="search" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a word in the transcript" aria-label="Find a word in the transcript" />
        </label>
        <div className={s.txFilters}>
          {TX_TAGS.map(([k, l]) => (
            <button key={k} type="button" className={`${s.txF} ${f === k ? s.on : ""} t-caption`} aria-pressed={f === k} onClick={() => setF(k)}>{l}</button>
          ))}
        </div>
        <div>
          {lines.map(([t, who, text, , scene]) => (
            <div key={t} className={`${s.txLine} ${who === "you" ? s.me : ""}`}>
              <Text role="caption" as="span">{t}</Text>
              <div className={s.txB}>
                <Text role="label" as="span" strong className={s.txW}>
                  {who === "you" ? "You" : them}
                  {scene && <span className={`${s.txScene} t-caption`}><Icon name="video" />Marked scene</span>}
                </Text>
                <Text role="body" as="p">{text}</Text>
              </div>
            </div>
          ))}
          {lines.length === 0 && <Text role="desc">Nothing in this transcript matches.</Text>}
        </div>
      </Section>
    </Page>
  );
}

