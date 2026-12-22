"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Chips, Chip } from "../ui/Chip";
import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Page, PageHeader, Section, SectionHeader, Text } from "../primitives";
import { Facts, Fact, Stats, Stat } from "../ui/Figures";
import { Table, PersonCell, Status, RowMenu } from "../ui/Table";
import { Tabs } from "../ui/Tabs";
import { KV } from "../ui/KV";
import { Button } from "../ui/Button";
import { Accordion } from "../ui/Accordion";
import { PerfChart } from "../ui/PerfChart";
import { Disclosure } from "../ui/Disclosure";
import { Icon } from "../Icon";
import { SigCard } from "../candidate/Interviews";
import { Rich } from "../agent/Interviews";
import { rowActs, UserSheets, type SheetKey } from "./Users";
import { commit, useStore, toast, usePageTab } from "@/lib/store";
import {
  RAW, USER_BY_ID, BOOKINGS, PAST_IVS, PAYOUTS, TXNS, userCand, userTrack, staffRoleName, staffRoles,
  userStatus, agRange, rangeLabel, face, money, agScore, toneOf, userByName, feeRange, priceRange, dpFmt, bkWhen, candEmail, trackFees, type U,
} from "@/data/admin";
import p from "../candidate/profile.module.css";
import iv from "../candidate/interviews.module.css";
import a from "../agent/agent.module.css";
import { RecCard, downloadRecording } from "../ui/RecCard";
import s from "./admin.module.css";

/* ============================================================
   A PERSON'S RECORD — Phase 1 candidatesDetail / agentsDetail /
   staffDetailView, at /admin/users/all/<id>/. One menu per person (the
   same rows the All Users kebab draws). CUT (G8): the Cohorts panel, the
   "View as Cohort Leader" switch, Remove as Cohort Leader. CUT (G9): the
   Points fact and the completed course's certificate card.
   ============================================================ */
const LEVEL_NAME = (c: string) => ({ E: "Explorer", B: "Builder", T: "Trailblazer" } as Record<string, string>)[c?.[0]] + " – " + c;
const COVER = (lvl: string) => `/images/covers/cohort-art-${["e1", "e2", "e3"].includes(lvl) ? lvl : "e1"}.webp`;
const hash = (n: string) => { let h = 0; for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
/* AUTHORED PLACEHOLDER contact details for the candidate facts (Maryam 18 Dec 2026). */
const phoneOf = (n: string) => { const h = hash(n); return `+1 (${200 + (h % 700)}) 555-${String(1000 + (h % 9000)).padStart(4, "0")}`; };
const postalOf = (n: string) => String(10000 + (hash(n + "zip") % 89999));

export function PersonDetail({ id }: { id: string }) {
  useStore();
  const u = USER_BY_ID[id];
  const [sheet, setSheet] = useState<SheetKey>(null);
  if (!u) return null;
  /* An internal account cannot be deactivated for now, so its detail menu is Edit only (Maryam 18 Dec 2026). */
  const acts = rowActs(u, setSheet);
  /* The detail menu is the list's minus View: Edit and Deactivate; a Super Admin has none (Maryam 22 Dec 2026). */
  const menu = acts.length ? <RowMenu items={acts} /> : null;
  const body = u.internal ? <Staff u={u} menu={menu} /> : u.roles.includes("candidate") && userCand(u) ? <Candidate u={u} menu={menu} /> : <Agent u={u} menu={menu} />;
  return (
    <Page>
      <PageHeader back="/admin/users/all/" title={u.internal ? "User details" : u.roles.includes("candidate") && userCand(u) ? "Candidate details" : "Talent agent details"}
        desc={u.internal ? "The account, its role and its permissions." : u.roles.includes("candidate") && userCand(u) ? "The candidate's profile, interviews and CV." : "The agent's profile, marketplace standing and interviews."} />
      {body}
      <UserSheets sheet={sheet} close={() => setSheet(null)} />
    </Page>
  );
}

function IdHead({ u, meta, menu, rate, rated, status }: { u: U; meta: string; menu: React.ReactNode; rate?: number; rated?: number; status?: boolean }) {
  const [t, l] = userStatus(u);
  /* `status`: the candidate head always names the account state beside the menu, Active in
     green or Deactivated in red, at the email's 13.5px size (Maryam 18 Dec 2026). */
  const on = u.status === "active" || u.status === "ok";
  return (
    <div className={`${p.idhead} ${p.fit}`}>
      <span className={p.photo}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={face(u.name)} alt="" />
      </span>
      <span className={p.idB}>
        <span className={s.nameRow}>
          <Text role="h3" as="span">{u.name}</Text>
          <Icon name="verified" className={s.verify} />
          {rate !== undefined && <span className={s.score}><Icon name="star" />{rate.toFixed(1)}{rated !== undefined && <Text role="desc" as="span">· {rated} candidate{rated === 1 ? "" : "s"}</Text>}</span>}
        </span>
        <Text role="desc" as="span">{meta}</Text>
      </span>
      <span className={p.idAct}>
        {status
          ? <Text role="compact" as="span" strong><Status tone={on ? "green" : "red"}>{on ? "Active" : "Deactivated"}</Status></Text>
          : !on && <Status tone={t}>{l}</Status>}
        {menu}
      </span>
    </div>
  );
}

/* ---------------- Candidate ---------------- */
function Candidate({ u, menu }: { u: U; menu: React.ReactNode }) {
  const c = userCand(u);
  const pr = RAW.CAND_PROFILE[u.id] ?? (() => { const h = hash(u.name); return { role: RAW.CAND_ROLES[h % 6], industry: RAW.CAND_INDS[h % 5], years: `${3 + (h % 9)} years`, aspiration: RAW.CAND_ASP[h % 3] }; })();
  const letters = (c?.letters ?? []).join(", ");
  const ivs = BOOKINGS.filter((b) => b.cand === u.name);
  const cv = RAW.CAND_CV;
  return (
    <>
      {/* The email alone under the name; the status beside the menu (Maryam 18 Dec 2026). */}
      <Section kind="block">
        <IdHead u={u} menu={menu} meta={u.email} status />
      </Section>
      {/* Nine facts, three to a row, three rows (Maryam 18 Dec 2026): Total courses taken gave way to
          Member since, and the phone number and postal code joined. Phone and postal code are
          AUTHORED PLACEHOLDER (the seed holds neither), stable per candidate. */}
      <Section kind="block">
        <Facts cols={3}>
          <Fact icon="stairs" label="Track" value={`${userTrack(u)} track`} />
          <Fact icon="growth" label="Current level" value={c?.level ? `${LEVEL_NAME(c.level)}${letters ? ` (${letters})` : ""}` : "Not yet levelled"} />
          <Fact icon="calendar" label="Member since" value={u.joined || "—"} />
          <Fact icon="user" label="Current role" value={pr.role} />
          <Fact icon="factory" label="Industry" value={pr.industry} />
          <Fact icon="calendar03" label="Years of experience" value={pr.years} />
          <Fact icon="target" label="Intent" value={pr.aspiration} />
          <Fact icon="phone" label="Phone number" value={phoneOf(u.name)} />
          <Fact icon="location" label="Postal code" value={postalOf(u.name)} />
        </Facts>
      </Section>
      {/* Courses, Payments, Linked accounts and Quiz results are off this page (Maryam 18 Dec 2026). */}
      {/* Interviews are a table like the old Payments one: type, agent, fee, when, the transcript,
          and a download of the recording. No scenes, no video banner (Maryam 18 Dec 2026). */}
      {/* A text section, so it closes with the divider like the sections around it (Maryam 18 Dec 2026). */}
      <Section>
        <SectionHeader title="Interviews" />
        {ivs.length ? (
          <Table rows={ivs} rowKey={(b) => b.id} cols={[
            { key: "t", label: "Type", cell: (b) => (/re-?interview/i.test(b.kind) ? "Re-interview" : "First interview") },
            { key: "a", label: "Talent agent", cell: (b) => b.agent },
            { key: "p", label: "Price", cell: (b) => (b.fee ? money(b.fee) : "Free") },
            { key: "w", label: "When", cell: (b) => dpFmt(b.date) },
            { key: "x", label: "Transcript", cell: (b) => <Link className={s.txLink} href={`/admin/interviews/recordings/${b.id}/`}>View Transcript</Link> },
            { key: "d", label: "Recording", cell: (b) => <button type="button" className={s.txLink} aria-label={`Download the recording of the interview with ${b.agent}`}
                onClick={() => downloadRecording(u.name)}><Icon name="download" />Download</button> },
          ]} />
        ) : <Text role="desc">No interviews yet.</Text>}
      </Section>
      <Section>
        <SectionHeader title="Experience" />
        {cv.experience.map((e: Record<string, string>) => <CvRow key={e.role} t={`${e.role} · ${e.org}`} d={`${e.kind} · ${e.from} – ${e.to} · ${e.span}`} />)}
      </Section>
      <Section>
        <SectionHeader title="Education" />
        {cv.education.map((e: Record<string, string>) => <CvRow key={e.school} art={`/images/logos/pf-art-${e.art}.jpg`} t={e.school} d={`${e.from} – ${e.to}`} />)}
      </Section>
      <Section>
        <SectionHeader title="Licenses & certifications" />
        {cv.certs.map((e: Record<string, string>) => <CvRow key={e.name} art={`/images/logos/pf-art-${e.art}.webp`} t={e.name} d={`${e.org} · Issued ${e.issued}`} x={e.cred} />)}
      </Section>
      <Section>
        <SectionHeader title="Skills" />
        <Chips>{cv.skills.map((k: string) => <Chip key={k}>{k}</Chip>)}</Chips>
      </Section>
    </>
  );
}

const CvRow = ({ t, d, x, art }: { t: string; d: string; x?: string; art?: string }) => (
  <div className={p.cvRow}>
    {art && <span className={p.cvArt} style={{ "--art": `url(${art})` } as CSSProperties} />}
    <span className={p.cvB}><Text role="h4" as="span">{t}</Text><Text role="desc" as="span">{d}</Text>{x && <Text role="desc" as="span">{x}</Text>}</span>
  </div>
);

/* Quiz results: the strongest and weakest bands, then the two lists (no chart). */
export function Quiz({ first }: { first: string }) {
  const sc: [string, number][] = RAW.ADM_SCORES;
  const hi = [...sc].sort((x, y) => y[1] - x[1])[0], lo = [...sc].sort((x, y) => x[1] - y[1])[0];
  return (
    <Section>
      <SectionHeader title="Quiz results" desc="How the levelling quiz scored this candidate across the five bands." />
      <div className={s.quiz}>
        <Text role="body" as="p"><b>{hi[0]}</b> at {hi[1]} is {first}’s strongest band, {lo[0].toLowerCase()} at {lo[1]} the weakest. An agent pushes hardest on the two lowest, and both are honest starting points.</Text>
        <div className={s.quizG}>
          <div><Text role="h4" as="span" className={s.qzOk}>What they do well</Text><ol>{RAW.ADM_QZ_STR.map((x: string) => <li key={x}><Text role="compact" as="span">{x}</Text></li>)}</ol></div>
          <div><Text role="h4" as="span" className={s.acc}>Where they lose ground</Text><ol>{RAW.ADM_QZ_DEV.map((x: string) => <li key={x}><Text role="compact" as="span">{x}</Text></li>)}</ol></div>
        </div>
      </div>
    </Section>
  );
}

/* ---------------- Talent agent ---------------- */
/* No "Payouts to release" here: payouts are released outside the platform, through
   QuickBooks / FAS, so the admin never releases one (Maryam's senior, 19 Oct 2026).
   Every section on the talent-agent detail closes with a divider (Maryam 19 Oct 2026), so
   its table sections are text sections, like the agent's Earnings page. The identity head
   and the figure blocks row stay blocks: no line after the blocks (Maryam 19 Oct 2026). */
function Agent({ u, menu }: { u: U; menu: React.ReactNode }) {
  const pays = PAYOUTS.filter((x) => x.agent === u.name);
  const upcoming = BOOKINGS.filter((b) => b.agent === u.name);
  const past = PAST_IVS.filter((x) => x.agent === u.name);
  /* The agent is paid for every interview, first included: the first is free to the
     candidate only, so this page always shows the agent's fee, never "Free". */
  const fee = (f: number) => money(f || u.fee || 0);
  const kind = (k: string) => (/re-?interview/i.test(k) ? "Re-interview" : "First interview");
  /* A rating always reads to one decimal: "5.0", never "5" (Maryam 18 Dec 2026). */
  const rating = (r: number | undefined) => (r ? <span className={s.score}><Icon name="star" />{Number(r).toFixed(1)}</span> : <Text role="caption" as="span">—</Text>);
  const who = (n: string) => <PersonCell name={n} img={face(n)} sub={candEmail(n)} />;
  const tf = trackFees(u);
  return (
    <>
      {/* The email alone under the name; beside the rating, how many candidates gave it; the
          account state by the menu (Maryam 18 Dec 2026). */}
      <Section kind="block">
        <IdHead u={u} menu={menu} rate={u.rating} rated={past.filter((x) => x.rating).length} meta={u.email} status />
      </Section>
      {/* Six blocks, three to a row (Maryam 18 Dec 2026, content off her reference, our own icons). */}
      <Section kind="block">
        <Stats cols={3}>
          <Stat icon="wallet" label="Total earnings" value={money((u.interviewed || 0) * (u.fee || 0))} desc="Fees paid in full" />
          <Stat icon="video" label="Interviewed" value={String(u.interviewed || 0)} desc="Sessions conducted" />
          <Stat icon="calendar" label="Member since" value={u.joined || "—"} desc="Account created" />
          <Stat icon="creditCard" label="Explorer fee" value={tf.explorer ? money(tf.explorer) : "—"} desc="Per interview" />
          <Stat icon="creditCard" label="Builder fee" value={tf.builder ? money(tf.builder) : "—"} desc="Per interview" />
          <Stat icon="creditCard" label="Trailblazer fee" value={tf.trailblazer ? money(tf.trailblazer) : "—"} desc="Per interview" />
        </Stats>
      </Section>
      <Section>
        <SectionHeader title="Upcoming interviews" desc="Interviews scheduled with this talent agent." />
        <Table rows={upcoming} rowKey={(b) => b.id} href={(b) => `/admin/users/all/${u.id}/${b.id}/`} cols={[
          { key: "c", label: "Candidate", cell: (b) => who(b.cand) },
          { key: "t", label: "Type", cell: (b) => kind(b.kind) },
          { key: "f", label: "Fee", cell: (b) => fee(b.fee) },
          { key: "w", label: "When", cell: (b) => dpFmt(b.date) },
        ]} />
      </Section>
      <Section>
        <SectionHeader title="Past interviews" desc="Interviews this talent agent has conducted." />
        <Table rows={past} rowKey={(x) => x.id} href={(x) => `/admin/users/all/${u.id}/${x.id}/`} cols={[
          { key: "c", label: "Candidate", cell: (x) => who(x.cand) },
          { key: "t", label: "Type", cell: (x) => kind(x.kind) },
          { key: "f", label: "Fee", cell: (x) => fee(x.fee) },
          { key: "w", label: "When", cell: (x) => x.when },
          { key: "r", label: "Candidate rating", cell: (x) => rating(x.rating) },
        ]} />
      </Section>
      <Section>
        <SectionHeader title="Evaluations sent" desc="Evaluations this talent agent has submitted, with the proposed level." />
        <Table rows={past} rowKey={(x) => x.id} href={(x) => `/admin/users/all/${u.id}/${x.id}/`} cols={[
          { key: "c", label: "Candidate", cell: (x) => who(x.cand) },
          { key: "l", label: "Proposed level", cell: (x) => x.agentLevel },
          { key: "f", label: "Sent", cell: (x) => x.submitted },
          { key: "r", label: "Candidate rating", cell: (x) => rating(x.rating) },
        ]} />
      </Section>
      <Section>
        <SectionHeader title="Earnings" desc="What this talent agent has earned per interview, and who funded it." />
        {/* One row per interview, off the payout record (Maryam 18 Dec 2026): no Recorded column. */}
        <Table rows={pays} rowKey={(x) => x.id} cols={[
          { key: "c", label: "Candidate", cell: (x) => who(x.candidate) },
          { key: "d", label: "Interview date", cell: (x) => dpFmt(x.ivDate) },
          { key: "a", label: "Amount", cell: (x) => money(x.agentShare) },
          /* Candidates pay nothing for now, so every interview is platform-funded (Maryam 18 Dec 2026). */
          { key: "f", label: "Funded by", cell: () => "Platform" },
        ]} />
      </Section>
    </>
  );
}

/* ---------------- Internal staff ---------------- */
function Staff({ u, menu }: { u: U; menu: React.ReactNode }) {
  const [t, l] = userStatus(u);
  /* The admin detail follows the other person pages (Maryam 18 Dec 2026): photo head with the
     email beneath, the menu (Edit only), then the eight facts as blocks, four to a row. The
     permissions chips and recent activity are gone. */
  /* Invited by names the inviting account, never a raw id, and carries no photo (Maryam 18 Dec 2026). */
  const inviter = u.invitedBy ? USER_BY_ID[u.invitedBy]?.name || "—" : "—";
  return (
    <>
      <Section kind="block">
        <IdHead u={u} menu={menu} meta={u.email} />
      </Section>
      <Section kind="block">
        <Facts cols={4}>
          <Fact icon="shield" label={staffRoles(u).length > 1 ? "Roles" : "Role"} value={staffRoleName(u)} />
          <Fact icon="verified" label="Status" value={<Status tone={t}>{l}</Status>} />
          <Fact icon="work" label="Job title" value={u.job || "—"} />
          <Fact icon="group" label="Department" value={u.dept || "—"} />
          <Fact icon="phone" label="Phone" value={u.phone || "—"} />
          <Fact icon="calendar" label="Added" value={u.joined || "—"} />
          <Fact icon="user" label="Invited by" value={inviter} />
          <Fact icon="time" label="Last signed in" value={u.last || "Never"} />
        </Facts>
      </Section>
    </>
  );
}

/* ============================================================
   AN AGENT'S INTERVIEW — Phase 1 agentsInterview: a past one has two tabs
   (About Interview · Transcript); an upcoming booking shows its facts,
   the candidate's quiz and what they want to talk about.
   ============================================================ */
export function AgentInterviewDetail({ agentId, id }: { agentId: string; id: string }) {
  const [tab, setTab] = usePageTab("about");
  const x = PAST_IVS.find((v) => v.id === id);
  const b = BOOKINGS.find((v) => v.id === id);
  const back = `/admin/users/all/${agentId}/`;
  if (b) {
    const first = b.cand.split(" ")[0];
    return (
      <Page>
        <PageHeader back={back} title={`Interview with ${b.cand}`} desc={`${b.agent} · ${/re-?interview/i.test(b.kind) ? "Re-interview" : "First interview"} · ${bkWhen(b)}`} />
        <UpcomingBody b={b} />
      </Page>
    );
  }
  if (!x) return null;
  const first = x.cand.split(" ")[0], agentFirst = x.agent.split(" ")[0];
  return (
    <Page>
      <PageHeader back={back} title={`Interview with ${x.cand}`} desc={`${x.agent} · First interview · ${x.when}`} />
      <Section kind="tabs"><Tabs value={tab} onChange={setTab} items={[{ key: "about", label: "About interview" }, { key: "transcript", label: "Transcript" }]} /></Section>
      {tab === "about" ? (
        <>
          <Section kind="block">
            <Facts>
              <Fact icon="user" label="Candidate" value={x.cand} />
              <Fact icon="wallet" label="Interview fee" value={agentFee(x.fee, x.agent)} />
              <Fact icon="starOutline" label="Candidate rating" value={<span className={s.score}><Icon name="star" />{x.rating}</span>} />
              <Fact icon="calendar" label="When" value={x.when} />
            </Facts>
          </Section>
          <RecSection cand={x.cand} agent={x.agent} />
          <TalEval x={x} />
          <AgentEval x={x} />
          <Section>
            <SectionHeader title="Candidate’s rating and review" desc={`What ${first} said about this interview.`} />
            <span className={s.stars5}>{[1, 2, 3, 4, 5].map((n) => <Icon key={n} name={n <= x.rating ? "star" : "starOutline"} />)}</span>
            <Text role="body" as="p" ink="secondary">“{x.review}”</Text>
          </Section>
        </>
      ) : (
        <Transcript cand={x.cand} />
      )}
    </Page>
  );
}

/* The interview transcript (Phase 1 .tx-*, TX_LINES_ADM). */
export function Transcript({ cand }: { cand: string }) {
  const [f, setF] = useState("all");
  const [q, setQ] = useState("");
  const lines: [string, string, string, string, boolean][] = RAW.TX_LINES_ADM ?? TX_FALLBACK;
  const first = cand.split(" ")[0];
  const shown = lines.filter(([, , t, tag, sc]) => (f === "all" || (f === "scene" ? sc : tag === f)) && (!q || t.toLowerCase().includes(q.toLowerCase())));
  return (
    <Section>
      <label className={a.txSrch}><Icon name="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a word in the transcript" aria-label="Find a word in the transcript" /></label>
      <div className={a.txFilters}>
        {(RAW.TX_TAGS_ADM as [string, string][]).map(([k, l]) => (
          <button key={k} type="button" className={`${a.txF} ${f === k ? a.on : ""} t-caption`} aria-pressed={f === k} onClick={() => setF(k)}>{l}</button>
        ))}
      </div>
      {shown.map(([t, who, text, , sc]) => (
        <div key={t} className={`${a.txLine} ${who === "agent" ? a.me : ""}`}>
          <Text role="caption" as="span">{t}</Text>
          <div className={a.txB}>
            <Text role="label" as="span" strong className={a.txW}>{who === "agent" ? "Agent" : first}{sc && <span className={`${a.txScene} t-caption`}><Icon name="video" />Marked scene</span>}</Text>
            <Text role="body" as="p">{text}</Text>
          </div>
        </div>
      ))}
    </Section>
  );
}
const TX_FALLBACK: [string, string, string, string, boolean][] = [
  ["00:42", "agent", "Before we start, nothing here is a test you can fail. Tell me about a handover you planned rather than announced.", "", false],
];
/* What the agent is paid for an interview. The first interview is free to the candidate
   only; the agent still earns their fee, so the agent's pages never read "Free". */
const agentFee = (f: number | undefined, agent: string) => money(f || userByName(agent)?.fee || 0);
export const personLink = (name: string) => { const u = userByName(name); return u ? `/admin/users/all/${u.id}/` : undefined; };

/* An upcoming interview (Phase 1 upcomingInterviewBody): the four facts, the
   candidate's quiz and what they want to talk about. */
export function UpcomingBody({ b }: { b: any }) {
  const first = b.cand.split(" ")[0];
  return (
    <>
      <Section kind="block">
        <Facts>
          <Fact icon="user" label="Candidate" value={b.cand} />
          <Fact icon="wallet" label="Interview fee" value={agentFee(b.fee, b.agent)} />
          <Fact icon="video" label="Type" value={/re-?interview/i.test(b.kind) ? "Re-interview" : "First interview"} />
          <Fact icon="calendar" label="When" value={bkWhen(b)} />
        </Facts>
      </Section>
      {/* No Quiz results anywhere (Maryam 18 Dec 2026); the talk-about note stays. */}
      <Section>
        <SectionHeader title={`What ${first} wants to talk about`} />
        <Text role="body" as="p" className={s.quote}><span>“</span>{RAW.IV_TOPICS[hash(b.cand) % RAW.IV_TOPICS.length]}<span>”</span></Text>
      </Section>
    </>
  );
}

/* The compact recording card now lives in ui/RecCard (17 Dec 2026), shared with the agent portal. */
export { RecCard };
export function RecSection({ cand, agent, len = "48:00", title = "Interview recording", desc, action, onTranscript }: { cand: string; agent: string; len?: string; title?: string; desc?: string; action?: ReactNode; onTranscript?: () => void }) {
  return (
    <Section>
      <SectionHeader title={title} desc={desc ?? `The recorded ${parseInt(len)} minutes interview of ${cand} with ${agent}.`} actions={action} />
      <RecCard cand={cand} len={len} onTranscript={onTranscript} />
    </Section>
  );
}

/* The interview's assets as a one-row table (Maryam 22 Dec 2026, replacing the Interview assets
   card on the levelling detail pages): When · Transcript (an underlined "View Transcript") ·
   Recording (an underlined "Download"), the same cells the candidate detail's Interviews table uses.
   The transcript opens in place (`onTranscript`) or at the recording's Transcript tab (`txHref`);
   a failed transcript reads "Not available". */
export function IvAssetsTable({ cand, when, txHref, onTranscript, failed }: { cand: string; when: string; txHref?: string; onTranscript?: () => void; failed?: boolean }) {
  return (
    <Section>
      <SectionHeader title="Interview" />
      <Table rows={[{ id: "iv" }]} rowKey={(r) => r.id} cols={[
        { key: "w", label: "When", cell: () => when },
        { key: "x", label: "Transcript", cell: () => failed ? "Not available"
          : txHref ? <Link className={s.txLink} href={txHref}>View Transcript</Link>
          : <button type="button" className={s.txLink} onClick={onTranscript}>View Transcript</button> },
        { key: "d", label: "Recording", cell: () => <button type="button" className={s.txLink} aria-label={`Download the recording of the interview with ${cand}`}
            onClick={() => downloadRecording(cand)}><Icon name="download" />Download</button> },
      ]} />
    </Section>
  );
}

/* Tal's Evaluation (Phase 1 .tal-eval) — kept on the admin per the plan. */
export function TalEval({ x, kv }: { x: any; kv?: boolean }) {
  const first = x.cand.split(" ")[0];
  return (
    <Section>
      <SectionHeader title="Tal’s evaluation" desc="What Tal read from the interview." />
      <div className={a.talEval}><Rich html={x.tal} /></div>
      {x.talType && <div className={a.talEval}><Text role="body" as="p" ink="secondary">Tal reads {first} as a <b>{x.talType}</b>.</Text></div>}
      {kv && <KV rows={[["Suggested level", x.talLevel], ["Acronyms", (x.talLetters || []).join(", ")]]} />}
    </Section>
  );
}

/* The agent's evaluation: suggested level, acronyms, strengths, growth, note. */
export function AgentEval({ x }: { x: any }) {
  const agentFirst = (x.agent || x.proposedBy || "").split(" ")[0];
  const agent = x.agent || x.proposedBy;
  return (
    <Section>
      <SectionHeader title={`${agent}’s evaluation`} desc="What the agent recorded after the interview." />
      <KV rows={[["Suggested level", x.agentLevel], ["Acronyms", (x.agentLetters || []).join(", ")]]} />
      <div className={s.sig}>
        <SigCard tone="green" icon="growth" title="Strengths" tag="Strong" text={x.strengths} />
        <SigCard tone="violet" icon="flag" title="Growth areas" tag="Focus" text={x.growth} />
      </div>
      <SigCard tone="green" icon="comment" title={`${agentFirst}’s note`} text={`“${x.note}”`} />
    </Section>
  );
}
