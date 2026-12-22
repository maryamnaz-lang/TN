"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { Page, PageHeader, Section, SectionHeader, Stack, Text } from "../primitives";
import { Table, PersonCell, Status, RowMenu, type RowAction } from "../ui/Table";
import { Tabs } from "../ui/Tabs";
import { KV } from "../ui/KV";
import { Button } from "../ui/Button";
import { Dropdown } from "../ui/Dropdown";
import { Search, Toolbar, Field, TextArea } from "../ui/Field";
import { DateRangeFilter } from "../ui/DateFilter";
import { Sheet } from "../ui/Sheet";
import { Confirm } from "../ui/Confirm";
import { Icon } from "../Icon";
import { Facts, Fact } from "../ui/Figures";
import { downloadRecording } from "../ui/RecCard";
import { UpcomingBody, RecCard, Transcript } from "./People";
import { commit, toast, useStore, usePageTab } from "@/lib/store";
import {
  RAW, BOOKINGS, TXNS, BK_STAGE, BK_STAGE_ORDER, bkStage, bkStageTone, bkType, bkFirst, bkFunding, bkPaid, bkEscrow,
  bkWhen, dpFmt, slot12, emailOf, candEmail, scenesConsent, recStatus, face, money, toneOf, type Tone,
  priceFor, commissionFor, COMMISSION_PCT, userByName,
} from "@/data/admin";
import s from "./admin.module.css";
import { EmptyResult } from "../ui/EmptyResult";
import t from "../candidate/interviews.module.css";
import pr from "../candidate/profile.module.css";

/* ============================================================
   INTERVIEWS — Phase 1 Epic 8: the register (marketBookings), the booking
   detail (marketBooking), the recordings register (marketRecordings) and
   the recording detail (marketRecordingDetail). CUT (rebooking credit):
   Resolve and the "Awaiting candidate" stage — a Not-held booking is final.
   ============================================================ */
const St = ({ v }: { v: [Tone, string] | null }) => (v ? <Status tone={v[0]}>{v[1]}</Status> : <>—</>);
const overdue = (word: string, days: number) => <Status tone="red">{`${word} ${days} day${days === 1 ? "" : "s"} overdue`}</Status>;
const reportDue = (b: any) => bkStage(b) !== "held" ? "—" : b.overdue ? overdue("Evaluation", b.overdueDays) : "Within 24h";
const approvalDue = (b: any) => bkStage(b) !== "await" ? "—" : b.apprOverdue ? overdue("Approval", b.apprOverdueDays) : "Within 24h";
const twoLine = (a: string, b: string) => <span className={s.two}><span>{a}</span><Text role="caption" as="span">{b}</Text></span>;
const inRange = (d: string, from: string, to: string) => (!from || d >= from) && (!to || d <= to);

/* ---------------- The register ---------------- */
export function AdminInterviews() {
  useStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [stage, setStage] = usePageTab("all");
  const [kind, setKind] = useState("all");
  const [from, setFrom] = useState(""), [to, setTo] = useState("");
  const ql = q.toLowerCase();
  const base = BOOKINGS
    .filter((b) => kind === "all" || (kind === "re") === /re-?interview/i.test(b.kind))
    .filter((b) => inRange(b.date || "", from, to))
    .filter((b) => !q || [b.cand, b.agent, candEmail(b.cand), emailOf(b.agent)].some((x) => x.toLowerCase().includes(ql)))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.slot).localeCompare(String(a.slot)));
  const rows = base.filter((b) => stage === "all" || bkStage(b) === stage);
  return (
    <Page>
      <PageHeader title="Interview register" desc="Every interview and the stage it reached. A record of who met whom, and where each one stands."
        actions={<Button kind="ghost" size="sm" icon="download" onClick={() => exportToast(rows.length)}>Export</Button>} />
      <Section kind="tabs">
        <Tabs value={stage} onChange={setStage} items={[{ key: "all", label: "All", count: base.length },
          ...BK_STAGE_ORDER.map((k) => ({ key: k, label: BK_STAGE[k], count: base.filter((b) => bkStage(b) === k).length }))]} />
      </Section>
      <Section kind="block">
        <Toolbar search={<Search value={q} onChange={setQ} placeholder="Search by candidate or agent" />}
          filters={<>
            <Dropdown label="Type" value={kind} onChange={setKind} options={[{ value: "all", label: "All" }, { value: "first", label: "First interview" }, { value: "re", label: "Re-interview" }]} />
            <DateRangeFilter value={[from, to]} onChange={([a, b]) => { setFrom(a); setTo(b); }} />
          </>} />
        {rows.length ? (
          <Table rows={rows} rowKey={(b) => b.id} href={(b) => `/admin/interviews/all/${b.id}/`} cols={[
            { key: "c", label: "Candidate", cell: (b) => <PersonCell name={b.cand} img={face(b.cand)} sub={candEmail(b.cand)} /> },
            { key: "a", label: "Agent", cell: (b) => <PersonCell name={b.agent} img={face(b.agent)} /> },
            { key: "t", label: "Type", cell: (b) => bkType(b) },
            { key: "w", label: "Scheduled", cell: (b) => twoLine(dpFmt(b.date), slot12(b.slot)) },
            { key: "s", label: "Stage", cell: (b) => <St v={bkStageTone(b)} /> },
            { key: "f", label: "Fee", cell: (b) => (bkFirst(b) || !b.fee ? "Free" : money(b.fee)) },
            { key: "p", label: "Payout state", cell: (b) => <St v={bkEscrow(b.escrow)} /> },
            { key: "r", label: "Evaluation due", cell: reportDue },
            { key: "ap", label: "Approval due", cell: approvalDue },
          ]} actions={(b) => [{ icon: "view", label: "View", onClick: () => router.push(`/admin/interviews/all/${b.id}/`) }]} />
        ) : <Empty title="No interviews match" q={q} />}
      </Section>
    </Page>
  );
}
const exportToast = (n: number) => toast(n ? `Exporting ${n} row${n === 1 ? "" : "s"}. A download link will reach your notifications, valid 7 days.` : "Nothing to export in this filter", n ? "ok" : "warn");
function Empty({ title, q }: { title: string; q?: string }) {
  return <EmptyResult icon="video" title={title} desc={q ? `Nothing matches “${q}” in this filter.` : "Nothing in this filter yet."} />;
}

/* ---------------- One booking ---------------- */
export function AdminBooking({ id }: { id: string }) {
  useStore();
  const router = useRouter();
  const b = BOOKINGS.find((x) => x.id === id);
  if (!b) return null;
  const st = bkStage(b);
  const back = "/admin/interviews/all/";
  const first = bkType(b) === "First interview";
  /* Every interview detail reads like a person's detail page (Maryam 22 Dec 2026): the candidate's
     photo, name and email on the left; the stage, the evaluation status and the menu on the right;
     then one band of four blocks; then what the candidate wants to talk about. Recording and
     Payment are tables, like the candidate detail's Interviews. */
  const evalStatus: [Tone, string] | null =
    st === "held" ? (b.overdue ? ["red", `Evaluation ${b.overdueDays} day${b.overdueDays === 1 ? "" : "s"} overdue`] : ["warn", "Evaluation due within 24h"])
    : st === "await" ? (b.apprOverdue ? ["red", `Approval ${b.apprOverdueDays} day${b.apprOverdueDays === 1 ? "" : "s"} overdue`] : ["warn", "Evaluation awaiting approval"])
    : st === "reported" ? ["green", "Evaluation approved"]
    : null;
  const live = b.recExists && !b.recDeleted;
  const menu = live ? <RowMenu items={[{ icon: "download", label: "Download Recording", onClick: () => downloadRecording(b.cand) }]} /> : null;
  const topic = st === "booked" ? RAW.IV_TOPICS[hashName(b.cand) % RAW.IV_TOPICS.length] : b.topic;
  /* `b.fee` is the agent's fee, paid in full; the candidate paid it with the commission in
     (data/fees.ts, Maryam 26 Oct 2026). A first interview is paid for by TalentNext. */
  const share = b.fee || userByName(b.agent)?.fee || 0, com = commissionFor(share);
  const tr = b.transcript === "Ready" ? "green" : b.transcript === "Failed" ? "red" : "warn";
  const consent = scenesConsent(b);
  return (
    <Page>
      <PageHeader back={back} title="Interview details" desc="The interview, its recording and its payment." />
      <Section kind="block">
        <div className={`${pr.idhead} ${pr.fit}`}>
          <span className={pr.photo}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={face(b.cand)} alt="" />
          </span>
          <span className={pr.idB}>
            <span className={s.nameRow}><Text role="h3" as="span">{b.cand}</Text></span>
            <Text role="desc" as="span">{candEmail(b.cand)}</Text>
          </span>
          <span className={pr.idAct}>
            <Text role="compact" as="span" strong><St v={bkStageTone(b)} /></Text>
            {evalStatus && <><span className="ink-helper">·</span><Text role="compact" as="span" strong><St v={evalStatus} /></Text></>}
            {menu}
          </span>
        </div>
      </Section>
      <Section kind="block">
        <Facts cols={4}>
          <Fact icon="group" label="Talent agent" value={b.agent} />
          <Fact icon="video" label="Type" value={bkType(b)} />
          <Fact icon="calendar" label="Scheduled" value={bkWhen(b)} />
          {st === "booked"
            ? <Fact icon="wallet" label="Interview fee" value={money(share)} />
            : <Fact icon="renew" label="Reschedule history" value={b.rescheduled || "None"} />}
        </Facts>
      </Section>
      {topic && (
        <Section>
          <SectionHeader title={`What ${b.cand.split(" ")[0]} wants to talk about`} />
          <Text role="body" as="p" className={s.quote}><span>“</span>{topic}<span>”</span></Text>
        </Section>
      )}
      {st !== "booked" && (
        <Section>
          <SectionHeader title="Recording" />
          {!b.recExists ? <Text role="desc" as="p">The interview did not take place, so there is no recording.</Text>
            : b.recDeleted ? <Text role="desc" as="p">The recording and its transcript were deleted here. The row remains as a record that the interview happened.</Text>
            : <Table rows={[b]} rowKey={(x) => x.id} cols={[
                { key: "r", label: "Recording", cell: () => <Status tone="green">Available</Status> },
                { key: "l", label: "Length", cell: (x) => x.recLen || "—" },
                { key: "t", label: "Transcript", cell: (x) => <Status tone={tr}>{x.transcript}</Status> },
                { key: "c", label: "SCENES consent", cell: () => <Status tone={consent === "Given" ? "green" : consent === "Withdrawn" ? "red" : "plain"}>{consent}</Status> },
                /* Recordings are downloaded, not watched here: the same black underlined Download
                   link the candidate and talent agent detail pages carry (Maryam 22 Dec 2026). */
                { key: "d", label: "Recording file", cell: (x) => <button type="button" className={s.txLink} aria-label={`Download the recording of ${x.cand}'s interview`}
                    onClick={() => downloadRecording(x.cand)}><Icon name="download" />Download</button> },
              ]} />}
        </Section>
      )}
      {/* Payment keeps only what settles this interview (Maryam 22 Dec 2026). */}
      {st !== "booked" && (
        <Section>
          <SectionHeader title="Payment" />
          {/* Blocks, not a table (Maryam 22 Dec 2026). */}
          {first
            ? <Facts cols={3}>
                <Fact icon="wallet" label="Paid by" value="TalentNext" />
                <Fact icon="user" label="Agent fee" value={money(share)} />
                <Fact icon="receipt" label="Payout state" value={<St v={bkEscrow(b.escrow)} />} />
              </Facts>
            : <Facts cols={4}>
                <Fact icon="wallet" label="Candidate paid" value={money(priceFor(share))} />
                <Fact icon="user" label="Agent fee" value={money(share)} />
                <Fact icon="discount" label={`Commission (${COMMISSION_PCT}%)`} value={money(com)} />
                <Fact icon="receipt" label="Payout state" value={<St v={bkEscrow(b.escrow)} />} />
              </Facts>}
        </Section>
      )}
    </Page>
  );
}
const hashName = (n: string) => { let h = 0; for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
type ReactNodeLike = React.ReactNode;

/* ---------------- The recordings register ---------------- */
type RecSheet = { k: "withdraw" | "delete"; id: string } | null;
export function AdminRecordings() {
  useStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [f, setF] = useState({ scenes: "all", status: "all", tr: "all" });
  const [from, setFrom] = useState(""), [to, setTo] = useState("");
  const [sheet, setSheet] = useState<RecSheet>(null);
  const ql = q.toLowerCase();
  const rows = BOOKINGS.filter((b) => b.recExists)
    .filter((b) => f.scenes === "all" || scenesConsent(b) === f.scenes)
    .filter((b) => f.status === "all" || recStatus(b) === f.status)
    .filter((b) => f.tr === "all" || b.transcript === f.tr)
    .filter((b) => inRange(b.date || "", from, to))
    .filter((b) => !q || [b.cand, candEmail(b.cand), b.agent].some((x) => x.toLowerCase().includes(ql)))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const dd = (k: keyof typeof f, label: string, opts: string[]) => (
    <Dropdown label={label} value={f[k]} onChange={(v) => setF((x) => ({ ...x, [k]: v }))} options={["all", ...opts].map((o) => ({ value: o, label: o === "all" ? "All" : o }))} />
  );
  const acts = (b: any): RowAction[] => {
    if (b.recDeleted) return [];
    return [
      { icon: "download", label: "Download Recording", onClick: () => downloadRecording(b.cand) },
      ...(b.transcript === "Ready" ? [{ icon: "document" as const, label: "Transcript", onClick: () => router.push(`/admin/interviews/recordings/${b.id}/?tab=transcript`) }] : []),
      ...(scenesConsent(b) === "Given" ? [{ icon: "renew" as const, label: "Withdraw SCENES consent", onClick: () => setSheet({ k: "withdraw", id: b.id }) }] : []),
      { icon: "delete", label: "Delete recording", danger: true, onClick: () => setSheet({ k: "delete", id: b.id }) },
    ];
  };
  return (
    <Page>
      <PageHeader title="Recordings & transcripts" desc="Every interview recording with its consent state, transcript and status. The register shows that a recording exists, not any of its content."
        actions={<Button kind="ghost" size="sm" icon="download" onClick={() => exportToast(rows.length)}>Export</Button>} />
      <Section kind="block">
        <Toolbar search={<Search value={q} onChange={setQ} placeholder="Search by candidate or agent" />}
          filters={<>
            {dd("scenes", "SCENES consent", ["Given", "Withdrawn", "Not asked"])}
            {dd("status", "Status", ["Available", "Deleted"])}
            {dd("tr", "Transcript", ["Generating", "Ready", "Failed"])}
            <DateRangeFilter value={[from, to]} onChange={([a, b]) => { setFrom(a); setTo(b); }} />
          </>} />
        {rows.length ? (
          <Table rows={rows} rowKey={(b) => b.id} href={(b) => (b.recDeleted ? undefined : `/admin/interviews/recordings/${b.id}/`)} cols={[
            { key: "c", label: "Candidate", cell: (b) => <PersonCell name={b.cand} img={face(b.cand)} sub={candEmail(b.cand)} /> },
            { key: "a", label: "Agent", cell: (b) => <PersonCell name={b.agent} img={face(b.agent)} /> },
            { key: "i", label: "Interview", cell: (b) => twoLine(dpFmt(b.date), bkType(b)) },
            { key: "l", label: "Length", cell: (b) => b.recLen || "—" },
            { key: "t", label: "Transcript", cell: (b) => (
              <span className={s.two}><Status tone={b.transcript === "Ready" ? "green" : b.transcript === "Failed" ? "red" : "warn"}>{b.transcript}</Status>
                {b.transcript === "Failed" && <Text role="caption" as="span">No transcript, so this interview was not evaluated by Tal.</Text>}</span>) },
            { key: "s", label: "SCENES consent", cell: (b) => { const c = scenesConsent(b); return <Status tone={c === "Given" ? "green" : c === "Withdrawn" ? "red" : "plain"}>{c}</Status>; } },
            { key: "st", label: "Status", cell: (b) => <Status tone={recStatus(b) === "Available" ? "green" : "plain"}>{recStatus(b)}</Status> },
          ]} actions={acts} />
        ) : <Empty title="No recordings match" q={q} />}
      </Section>
      {sheet && <RecSheets sheet={sheet} close={() => setSheet(null)} />}
    </Page>
  );
}

/* Withdraw SCENES consent / Delete recording: a reason, then a confirmation. */
function RecSheets({ sheet, close }: { sheet: NonNullable<RecSheet>; close: () => void }) {
  const b = BOOKINGS.find((x) => x.id === sheet.id)!;
  const [why, setWhy] = useState("");
  const [ask, setAsk] = useState(false);
  const del = sheet.k === "delete";
  if (ask) {
    return del
      ? <Confirm icon="warning" danger title={`Delete the recording and transcript for ${b.cand}?`} desc="This cannot be undone. Their level is unaffected." ok="Delete Recording"
          onCancel={close} onOk={() => { commit(() => { b.recDeleted = true; }, "Recording deleted"); close(); }} />
      : <Confirm icon="warning" danger title={`Withdraw SCENES consent for ${b.cand}?`} desc="Their SCENES stop being used immediately. The recording and their level are unaffected." ok="Withdraw Consent"
          onCancel={close} onOk={() => { commit(() => { b.scenesWithdrawn = true; }, `SCENES consent withdrawn for ${b.cand}`); close(); }} />;
  }
  return (
    <Sheet title={del ? `Delete recording — ${b.cand} with ${b.agent}` : `Withdraw SCENES consent — ${b.cand}`} onClose={close}
      footer={<><Button kind="secondary" onClick={close}>Cancel</Button><Button kind="danger" disabled={!why.trim()} onClick={() => setAsk(true)}>{del ? "Delete Recording" : "Withdraw Consent"}</Button></>}>
      <Stack gap={6}>
        <KV rows={[["Candidate", `${b.cand} · ${candEmail(b.cand)}`], ["Interview", bkWhen(b)], del ? ["Transcript", b.transcript || "—"] : ["SCENES consent", scenesConsent(b)]]} />
        <Field label="Reason" required><TextArea rows={3} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Required — written to the audit log" /></Field>
        <Text role="desc" as="p">{del
          ? "The recording, its transcript and every SCENE cut from it are deleted at the platform and at Twilio. This cannot be undone. The candidate’s level and the agent’s report both stand."
          : "Every SCENE cut from this interview stops being used immediately and is hidden from the candidate’s profile. The recording itself and the candidate’s level are unaffected."}</Text>
      </Stack>
    </Sheet>
  );
}

/* ---------------- One recording: Interview Assets ---------------- */
export function AdminRecording({ id }: { id: string }) {
  useStore();
  const b = BOOKINGS.find((x) => x.id === id);
  const [tab, setTab] = useState(() => (typeof location !== "undefined" && new URLSearchParams(location.search).get("tab") === "transcript" ? "transcript" : "recording"));
  if (!b) return null;
  const desc = `${b.cand} with ${b.agent} · ${bkType(b)} · ${bkWhen(b)} · ${b.recLen} recorded`;
  const menu = <RowMenu items={[{ icon: "download", label: "Download Transcript", onClick: () => toast("Transcript downloaded") }]} />;
  return (
    <Page>
      <PageHeader back="/admin/interviews/recordings/" title="Interview assets" desc={desc} actions={b.recDeleted ? undefined : menu} />
      {b.recDeleted ? (
        <Section><Text role="desc" as="p">The recording and its transcript were deleted. The row remains as a record that the interview happened.</Text></Section>
      ) : (
        <>
          <Section kind="tabs"><Tabs value={tab} onChange={setTab} items={[{ key: "recording", label: "Recording & scenes" }, { key: "transcript", label: "Transcript" }]} /></Section>
          {tab === "recording" ? (
            <>
              <Section>
                <SectionHeader title="Recording" desc={`The recorded interview of ${b.cand} with ${b.agent}.`} />
                <RecCard cand={b.cand} len={b.recLen} />
              </Section>
              <Section kind="block">
                <SectionHeader title="Interview scenes" />
                <div className={pr.scvRow}>
                  {(RAW.ADM_SCENE_SET as [string, string][]).map(([title, at]) => (
                    <div key={title} className={pr.scv}>
                      <span className={t.still} style={{ "--still": `url(${face(b.cand)})` } as CSSProperties}>
                        <span className={t.play}><Icon name="play" /></span>
                        <Text role="caption" as="span" className={t.len}>{at}</Text>
                      </span>
                      <Text role="h4" as="span">{title}</Text>
                      <span className={pr.att}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={face(b.agent)} alt="" />
                        <Text role="caption" as="span">Talent agent: {b.agent}</Text>
                      </span>
                    </div>
                  ))}
                </div>
              </Section>
            </>
          ) : <Transcript cand={b.cand} />}
        </>
      )}
    </Page>
  );
}
