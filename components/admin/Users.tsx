"use client";
import { Tooltip } from "../ui/Tooltip";
import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Page, PageHeader, Section, Stack, Text } from "../primitives";
import { Table, PersonCell, Status, BulkBar, type RowAction } from "../ui/Table";
import { Button } from "../ui/Button";
import { Confirm } from "../ui/Confirm";
import { Dropdown, MultiDropdown } from "../ui/Dropdown";
import { Field, Input, PhoneInput, TextArea, Search, Toolbar } from "../ui/Field";
import { TALENT } from "@/data/agent";
import { Slider } from "../ui/Slider";
import { Sheet } from "../ui/Sheet";
import { KV } from "../ui/KV";
import { Icon } from "../Icon";
import { commit, toast, useStore } from "@/lib/store";
import {
  RAW, USERS, USER_BY_ID, ROLE_FILTER, ROLE_BY_K, STAFF_ROLE_KEYS, USER_STATUS_OPTS, LVL_CODES,
  usersBase, roleGroup, roleMatch, userStatusKey, userStatus, userTypeName, staffRoles, staffRoleName,
  userCand, candLevel, userTrack, agState, agStateTone, agTraining, agTrainTone, agRange, rangeLabel, rangeCovers,
  agScore, face, money, personHref, COMMISSION_PCT, FEE_TRACKS, trackFees, feeRange, priceFor, commissionPct, type TrackKey, type U,
} from "@/data/admin";
import s from "./admin.module.css";

/* ============================================================
   ALL USERS — Phase 1 usersAll (7 Oct 2026 "one directory"): every account
   bar Super Admins and employers; the Role filter tells them apart and
   brings that role's own filters and columns. No deletes, ever.
   CUT (G8): the Cohort Leader role, its stage/type filters and columns,
   Invite A Leader, Allot a Cohort, Mark / Remove as Cohort Leader.
   ============================================================ */
/* Read live, so a department added or deleted in Settings shows at once. */
const depts = (): string[] => RAW.DEPARTMENTS.map((d: { name: string }) => d.name);
const NO_DEPTS = "No departments have been added yet. Add at least one before inviting users.";
const INTERNAL_ROLES: [string, string][] = STAFF_ROLE_KEYS.filter((k) => k !== "admin").map((k) => [k, ROLE_BY_K[k].name]);
const opt = ([value, label]: [string, string]) => ({ value, label });
/* The candidate TALENT types an agent interviews (Maryam, 23 Dec 2026). AUTHORED PLACEHOLDER (§74):
   the seed has no such field, so each agent gets a stable set of two to four types off a name hash. */
const AG_TYPES = ["Top Performer", "Athlete", "Leader", "Entrepreneur", "Team Player"];
const agTypes = (u: { name: string }) => {
  let h = 0; for (const c of u.name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const n = 2 + (h % 3), start = (h >> 4) % AG_TYPES.length;
  return Array.from({ length: n }, (_, i) => AG_TYPES[(start + i) % AG_TYPES.length]);
};

export type SheetKey = { k: string; id?: string } | null;

export function AdminUsers() {
  useStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [f, setF] = useState<Record<string, string>>({ role: "all", status: "all" });
  const [sel, setSel] = useState<string[]>([]);
  const [sheet, setSheet] = useState<SheetKey>(null);
  /* DEMO ONLY (Maryam 3 Nov 2026): the table body shows its skeleton for 3 seconds on
     arrival, then the rows. Seed data is instant, so the wait is simulated; the header,
     toolbar and page around it are live from the start. This is the one table that does it. */
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 3000); return () => clearTimeout(t); }, []);
  /* A link may pre-filter the directory: ?role=, ?status=, ?agstate= (the dashboard's
     "Needs your attention" rows open All Users this way, TN-22 D-15 / D-39). */
  useEffect(() => {
    const q = new URLSearchParams(location.search), pre: Record<string, string> = {};
    for (const k of ["role", "status", "agstate"]) { const v = q.get(k); if (v) pre[k] = v; }
    if (Object.keys(pre).length) setF((x) => ({ ...x, ...pre }));
  }, []);
  const g = roleGroup(f.role);
  const fv = (k: string) => f[k] ?? "all";
  const setRole = (v: string) => setF({ role: v, status: "all" });

  let rows = usersBase().filter((u) => roleMatch(u, f.role)).filter((u) => fv("status") === "all" || userStatusKey(u) === fv("status"));
  if (g === "candidate") rows = rows.filter((u) => fv("ctrack") === "all" || userTrack(u) === fv("ctrack"));
  if (g === "agent") rows = rows.filter((u) => fv("agstate") === "all" || agState(u) === fv("agstate")).filter((u) => fv("agtype") === "all" || agTypes(u).includes(fv("agtype"))).sort((a, b) => (a.rank || 99) - (b.rank || 99) || a.name.localeCompare(b.name));
  if (g === "internal") rows = rows.filter((u) => fv("dept") === "all" || u.dept === fv("dept"));
  const ql = q.toLowerCase();
  rows = rows.filter((u) => !q || [u.name, u.email, u.job, userCand(u)?.level].some((x) => String(x || "").toLowerCase().includes(ql)));

  const dd = (k: string, label: string, opts: [string, string][]) => (
    <Dropdown key={k} label={label} value={fv(k)} onChange={(v) => setF((x) => ({ ...x, [k]: v }))} options={opts.map(opt)} />
  );
  const filters = [
    <Dropdown key="role" label="Role" value={f.role} onChange={setRole} options={ROLE_FILTER.map(opt)} />,
    g !== "agent" && dd("status", "Status", USER_STATUS_OPTS),
    ...(g === "candidate" ? [dd("ctrack", "Track", [["all", "All"], ["Explorer", "Explorer"], ["Builder", "Builder"], ["Trailblazer", "Trailblazer"]])] : []),
    ...(g === "agent" ? [
      dd("agstate", "Listing", [["all", "All"], ["listed", "Listed"], ["notlisted", "Not listed"], ["invited", "Invited"], ["deactivated", "Deactivated"]]),
      dd("agtype", "Candidate types they interview", [["all", "All"], ...AG_TYPES.map((t) => [t, t] as [string, string])]),
    ] : []),
    ...(g === "internal" ? [dd("dept", "Department", [["all", "All"], ...depts().map((d) => [d, d] as [string, string])])] : []),
  ].filter(Boolean);

  const st = (u: U) => { const [t, l] = userStatus(u); return <Status tone={t}>{l}</Status>; };
  const dash = <Text role="caption" as="span">—</Text>;
  const name = { key: "u", label: "User", cell: (u: U) => <PersonCell name={u.name} img={face(u.name)} sub={u.email} /> };
  /* ONE column set for every role filter (Maryam 18 Dec 2026): User, Roles, Status, Last active,
     Joined, then Actions. A role's own details (level, score, department…) live on the detail page. */
  const cols = [name,
    { key: "ty", label: "Roles", cell: (u: U) => userTypeName(u) },
    { key: "s", label: "Status", cell: st },
    { key: "a", label: "Last active", cell: (u: U) => u.last || "Never" },
    { key: "j", label: "Joined", cell: (u: U) => u.joined }];

  const selUsers = sel.map((id) => USER_BY_ID[id]).filter(Boolean);
  /* NO USER CAN BE DEACTIVATED IN PHASE 0 (Maryam 22 Dec 2026): Deactivate / Reactivate leave every
     menu and the bulk bar. With no bulk action left, the table carries no row-select boxes. */

  return (
    <Page>
      <PageHeader title="All users" desc="Everyone with an account on the platform. Choose a role to see its filters, or select a user to open their details."
        actions={
          <Button kind="primary" size="sm" icon="add" onClick={() => setSheet({ k: "adduser" })}>Invite User</Button>
        } />
      <Section kind="block">
        <Toolbar search={<Search value={q} onChange={setQ} placeholder={g === "candidate" ? "Search by name, email, or level" : "Search by name or email"} />} filters={<>{filters}</>} />
        {loading || rows.length ? (
          <Table loading={loading} rows={rows} rowKey={(u) => u.id} href={personHref} cols={cols} actions={(u) => rowActs(u, setSheet, router.push)} />
        ) : (
          <div className={`${s.empty} empty-fill`}><Icon name="group" /><Text role="h4" as="span">No accounts match</Text><Text role="desc" as="span">{q ? `Nothing matches “${q}” with the current filters.` : "Nothing matches the current filters."}</Text></div>
        )}
      </Section>
      <UserSheets sheet={sheet} close={() => setSheet(null)} sel={selUsers} clearSel={() => setSel([])} />
    </Page>
  );
}

/* One menu per person (Phase 1 userMenuActs), shared by the row and the detail page. */
export function rowActs(u: U, open: (s: SheetKey) => void, go?: (href: string) => void): RowAction[] {
  const view: RowAction[] = go ? [{ icon: "view", label: "View", onClick: () => go(personHref(u)) }] : [];
  const active = u.status === "active" || u.status === "ok";
  if (u.status === "invited") return [...view,
    { icon: "renew", label: "Resend Invite", onClick: () => commit(() => { u.invitedOn = mdy(new Date()); }, `Invite resent to ${u.email}`) },
    { icon: "close", label: "Cancel Invite", onClick: () => commit(() => { const i = USERS.indexOf(u); if (i >= 0) USERS.splice(i, 1); }, `Invite to ${u.name} canceled`) }];
  /* A talent agent's menu is Edit and Deactivate only (Maryam 18 Dec 2026): pause / restore
     listing, assessment range, training gate and invite-as-candidate are out of scope, so
     they are not drawn. Their sheets stay defined. */
  const agentActs = (editLabel: string): RowAction[] => [
    { icon: "edit", label: editLabel, onClick: () => open({ k: "editagent", id: u.id }) },
  ];
  /* EVERY user's menu is View, Edit and Deactivate (or Reactivate) only (Maryam 22 Dec 2026):
     Change Roles, Mark as Talent Agent and the separate agent-details edit are gone from the menu;
     roles change inside Edit, with a mandatory reason. A Super Admin is View only: never edited
     or deactivated. */
  if (u.roles.includes("admin")) return [...view];
  if (u.internal) return [...view, ...(active ? [{ icon: "edit", label: "Edit", onClick: () => open({ k: "editstaff", id: u.id }) } as RowAction] : [])];
  if (u.roles.includes("agent") && !u.roles.includes("candidate")) return [...view, ...agentActs("Edit")];
  return [...view, { icon: "edit", label: "Edit", onClick: () => open({ k: "editcand", id: u.id }) } as RowAction];
}
const mdy = (d: Date) => `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${d.getFullYear()}`;

/* Every sheet a user row (or the detail page) opens. */
export function UserSheets({ sheet, close, sel = [], clearSel }: { sheet: SheetKey; close: () => void; sel?: U[]; clearSel?: () => void }) {
  if (!sheet) return null;
  const u: U | undefined = sheet.id ? USER_BY_ID[sheet.id] : undefined;
  switch (sheet.k) {
    case "adduser": return <AddUser close={close} />;
    case "candinvite":
      return u ? <Confirm icon="user" title={`Invite ${u.name} as a candidate?`} ok="Send Invite" onCancel={close}
        desc={`An invitation will be sent to ${u.email}. Their talent agent account won’t change. They become a candidate once they take the Leadership Quiz.`}
        onOk={() => { commit(() => { u.candInvited = mdy(new Date()); }, `Candidate invite sent to ${u.email}`); close(); }} /> : null;
    case "editagent": return u ? <EditAgent u={u} close={close} /> : null;
    case "editcand": return u ? <EditCand u={u} close={close} /> : null;
    case "editstaff": return u ? <EditStaff u={u} close={close} /> : null;
    case "deactext": case "deactivate":
      return u ? <Reason title={`Deactivate ${u.name}`} ok="Deactivate" danger close={close} reasons={DEACT_REASONS}
        ph={sheet.k === "deactext" ? "Enter a reason. Internal only." : "Enter a reason. Internal only, never shown to the user."}
        help={DEACT_HELP}
        onOk={() => commit(() => { u.status = "inactive"; u.deactivatedOn = mdy(new Date()); }, `${u.name} deactivated`)} /> : null;
    case "reactext": case "reactivate":
      return u ? <Reason title={`Reactivate ${u.name}`} ok="Reactivate" close={close} ph="Explain why access is being restored. Internal only."
        extra={sheet.k === "reactivate" ? <Field label="Role restored"><Input value={staffRoleName(u)} readOnly /></Field> : undefined}
        help={sheet.k === "reactivate" ? "Their password hasn’t changed. They log in as before, with a one-time code sent to their email." : undefined}
        onOk={() => commit(() => { u.status = "active"; delete u.deactivatedOn; }, `${u.name} reactivated`)} /> : null;
    case "bulkdeact":
      return <Reason title={`Deactivate ${sel.length} account${sel.length === 1 ? "" : "s"}`} ok={sel.length > 1 ? "Deactivate All" : "Deactivate"} danger close={close} reasons={DEACT_REASONS}
        ph="Enter a reason. Internal only."
        help={DEACT_HELP}
        onOk={() => commit(() => { sel.forEach((x) => { x.status = "inactive"; x.deactivatedOn = mdy(new Date()); }); clearSel?.(); }, `${sel.length} account${sel.length === 1 ? "" : "s"} deactivated`)} />;
    case "agpause":
      return u ? <Reason title={`Pause ${u.name}’s listing`} ok="Pause Listing" close={close} ph="Required. Recorded in the audit log and never shown to the agent."
        top={<KV rows={[["Agent", u.name], ["Email", u.email], ["Upcoming interviews", "6 scheduled"]]} />}
        onOk={() => commit(() => { u.paused = true; }, `${u.name}’s listing is paused`)} /> : null;
    case "agrestore":
      return u ? <Reason title={`Restore ${u.name}’s listing`} ok="Restore Listing" close={close} ph="Required. Recorded in the audit log and never shown to the agent."
        top={<KV rows={[["Agent", u.name], ["Email", u.email]]} />}
        help="They’ll reappear in the marketplace immediately and can receive new bookings. Their rank returns at the next weekly update."
        onOk={() => commit(() => { u.paused = false; if (u.status === "inactive") u.status = "active"; }, `${u.name}’s listing is restored`)} /> : null;
    case "agrange": return u ? <AgRange u={u} close={close} /> : null;
    case "agoverride":
      return u ? <Reason title={`Override training requirement: ${u.name}`} ok="Override and List" close={close} ph="Required. Recorded under your account and never shown to the agent."
        top={<KV rows={[["Agent", u.name], ["Email", u.email], ["LightspeedVT training", "Not complete"]]} />}
        help={<>This lists the agent before they complete the LightspeedVT training module. The Training column will show <b>Overridden</b> with your name and the date. The agent still needs an active account, a payout destination, and a completed profile and fee. The override stays in place until they complete the training.</>}
        onOk={() => commit(() => { u.training = "overridden"; }, `Training requirement overridden for ${u.name}`)} /> : null;
    case "changerole": return u ? <ChangeRole u={u} close={close} /> : null;
    case "markagent": return u ? <MarkAgent u={u} close={close} /> : null;
  }
  return null;
}

/* The line under the Reason on every Deactivate modal (Maryam 18 Dec 2026, supplied copy, kept exactly). */
const DEACT_HELP = "They’ll be logged out immediately and won’t be able to log in. Their record, role, and history are kept so the account can be reactivated.";
const Foot = ({ ok, onOk, disabled, danger, close }: { ok: string; onOk: () => void; disabled?: boolean; danger?: boolean; close: () => void }) => (
  <><Button kind="secondary" onClick={close}>Cancel</Button><Button kind={danger ? "danger" : "primary"} disabled={disabled} onClick={onOk}>{ok}</Button></>
);

/* A centred sheet whose one required field is a reason. With `reasons`, the reason is a
   DROPDOWN of set reasons, and only "Other reason" opens a text field to type one
   (Maryam 3 Nov 2026, on Deactivate). The list is authored placeholder (§74). */
const OTHER = "Other reason";
const DEACT_REASONS = ["No longer with the organization", "Requested by the account holder", "Policy or conduct violation", "Inactive for a long period", "Duplicate account", OTHER];
function Reason({ title, ok, ph, onOk, close, danger, top, help, extra, reasons }: {
  title: string; ok: string; ph: string; onOk: () => void; close: () => void; danger?: boolean; top?: ReactNode; help?: ReactNode; extra?: ReactNode; reasons?: string[];
}) {
  const [why, setWhy] = useState(""), [pick, setPick] = useState("");
  const ready = reasons ? !!pick && (pick !== OTHER || !!why.trim()) : !!why.trim();
  return (
    <Sheet title={title} onClose={close} footer={<Foot ok={ok} danger={danger} disabled={!ready} close={close} onOk={() => { onOk(); close(); }} />}>
      {top}
      {reasons ? (
        <>
          <Field label="Reason" required><Dropdown variant="form" placeholder="Select a reason" value={pick || undefined} onChange={setPick} options={reasons.map((r) => ({ value: r, label: r }))} /></Field>
          {pick === OTHER && <Field label="Other reason" required><TextArea rows={3} value={why} onChange={(e) => setWhy(e.target.value)} placeholder={ph} /></Field>}
        </>
      ) : <Field label="Reason" required><TextArea rows={3} value={why} onChange={(e) => setWhy(e.target.value)} placeholder={ph} /></Field>}
      {extra}
      {help && <Text role="desc" as="p">{help}</Text>}
    </Sheet>
  );
}

function AgRange({ u, close }: { u: U; close: () => void }) {
  const r = agRange(u);
  const [from, setFrom] = useState(r[0]), [to, setTo] = useState(r[1]), [why, setWhy] = useState("");
  const lv = LVL_CODES.map((l) => ({ value: l, label: l }));
  /* Save stays disabled until something changes (Maryam 18 Dec 2026). */
  const changed = from !== r[0] || to !== r[1];
  return (
    <Sheet title={`Set assessment range: ${u.name}`} onClose={close}
      footer={<Foot ok="Save Range" disabled={!changed || !why.trim()} close={close} onOk={() => { commit(() => { u.range = [from, to]; }, `${u.name} now assesses ${rangeLabel([from, to])}`); close(); }} />}>
      <KV rows={[["Agent", u.name], ["Current range", rangeLabel(r)]]} />
      <Field label="From level"><Dropdown variant="form" value={from} onChange={setFrom} options={lv} /></Field>
      <Field label="To level"><Dropdown variant="form" value={to} onChange={setTo} options={lv} /></Field>
      <Field label="Reason" required><TextArea rows={3} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Required. Recorded in the audit log and never shown to the agent." /></Field>
    </Sheet>
  );
}

/* Change roles: the internal roles a person holds, as a set. A person may hold
   several (23 Oct 2026); the sheet replaces the whole set and needs at least one. */
function ChangeRole({ u, close }: { u: U; close: () => void }) {
  const [roles, setRoles] = useState<string[]>(staffRoles(u).filter((k) => k !== "admin"));
  /* Adding or removing a role always takes a reason, and it is mandatory (Maryam 22 Dec 2026). */
  const [why, setWhy] = useState("");
  const names = andList(roles.map((k) => ROLE_BY_K[k].name));
  return (
    <Sheet title={`Change ${u.name}’s roles`} onClose={close}
      footer={<Foot ok="Confirm" disabled={!roles.length || !why.trim() || [...roles].sort().join() === staffRoles(u).filter((k) => k !== "admin").sort().join()} close={close} onOk={() => { commit(() => { u.roles = [...u.roles.filter((r: string) => !STAFF_ROLE_KEYS.includes(r) || r === "admin"), ...roles]; }, `${u.name} is now ${names}`); close(); }} />}>
      <Field label="User"><Input value={`${u.name} · ${u.email}`} readOnly /></Field>
      <Field label="Current roles"><Input value={staffRoleName(u)} readOnly /></Field>
      <Field label="Roles" required><MultiDropdown value={roles} onChange={setRoles} options={INTERNAL_ROLES.map(opt)} placeholder="Select roles" /></Field>
      <Field label="Reason" required><TextArea rows={3} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Explain why this role is changing. Required. Recorded in the audit log." /></Field>
      <Text role="desc" as="p">These replace the user’s current roles. They’ll be notified, and their access will change immediately.</Text>
    </Sheet>
  );
}

/* NO INITIAL RATING ON AN AGENT INVITE (Maryam 3 Nov 2026): the 5-star starting Agent
   Score picker is gone from Add a user and Mark as Talent Agent. A new agent has no score
   until their first review, so every score cell reads "—" for them. */

/* The fees that make up an interview's price, with the candidate's price worked out live
   underneath. Used by every form that creates or edits an agent. THE AGENT'S FEE IS SET
   PER TRACK (Maryam 26 Oct 2026): an Explorer, a Builder and a Trailblazer fee, each paid
   to the agent in full. Then ONE Commission (%), separate from all three, prefilled at 20
   (was a $25 "Platform fee"); it is a share of the candidate's price (data/fees.ts). The
   labels name the level group, not the word "track". */
const num = (x: string) => Number(String(x).replace(/[^\d.]/g, "")) || 0;
/* AN AGENT INTERVIEWS ONLY THE TRACKS PICKED (Maryam 2 Nov 2026): a "Tracks" picker comes
   first and each picked track grows its own fee field below it, so an agent can cover
   Explorers only, Builders and Trailblazers only, or all three. A key present in FeeStr
   is a picked track; its value is the fee typed for it. An unpicked track saves as 0. */
type FeeStr = Partial<Record<TrackKey, string>>;
const NO_FEES: FeeStr = {};
const COM_DEFAULT = String(COMMISSION_PCT);
const picked = (f: FeeStr) => FEE_TRACKS.filter((t) => t.key in f);
const feeStr = (u: U): FeeStr => { const f = trackFees(u), o: FeeStr = {}; FEE_TRACKS.forEach((t) => { if (f[t.key] > 0) o[t.key] = String(f[t.key]); }); return o; };
const feeNum = (f: FeeStr) => ({ explorer: num(f.explorer ?? ""), builder: num(f.builder ?? ""), trailblazer: num(f.trailblazer ?? "") });
/* At least one track, and a fee on every track picked. */
/* A track fee is a POSITIVE amount, nothing else (Maryam 22 Dec 2026): no minus, no zero, no blank.
   The field only takes digits and one decimal point (up to 2 places), and Save waits for every
   picked track to hold an amount above 0. */
const feeOk = (x: string) => /^\d+(\.\d{1,2})?$/.test(x.trim()) && Number(x) > 0;
const feeClean = (x: string) => { const d = x.replace(/[^\d.]/g, ""); const i = d.indexOf("."); return i < 0 ? d : d.slice(0, i + 1) + d.slice(i + 1).replace(/\./g, "").slice(0, 2); };
const feesReady = (f: FeeStr, _com?: string) => { const p = picked(f); return p.length > 0 && p.every((t) => feeOk(f[t.key] ?? "")); };
/* What a save writes: the three fees (0 = not interviewed), `fee` (the first picked track's fee) for the single-fee reads, and the commission.
   NO PLATFORM FEE HERE (Maryam 11 Nov 2026): it is one monthly value set in Settings → Platform → Money, never part of an interview price. */
const feeSave = (f: FeeStr, com: string) => { const n = feeNum(f); return { fees: n, fee: picked(f).map((t) => n[t.key])[0] ?? 0, commission: num(com) }; };
const TRACK_OPTS = FEE_TRACKS.map((t) => ({ value: t.key, label: t.label }));
function FeeFields({ fees, setFees }: { fees: FeeStr; com?: string; setFees: (f: FeeStr) => void; onCom?: (x: string) => void }) {
  const on = picked(fees);
  /* Picking keeps any fee already typed; unpicking drops that track's field and value. */
  const pick = (keys: string[]) => { const o: FeeStr = {}; FEE_TRACKS.forEach((t) => { if (keys.includes(t.key)) o[t.key] = fees[t.key] ?? ""; }); setFees(o); };
  return (
    <>
      <Field label="Interview tracks" required>
        <MultiDropdown value={on.map((t) => t.key)} onChange={pick} options={TRACK_OPTS} placeholder="Select tracks" />
      </Field>
      {on.length > 0 && (
        <Stack gap={6}>
          {on.map((t) => (
            <Field key={t.key} label={`${t.label} fee`} required
              error={(fees[t.key] ?? "") !== "" && !feeOk(fees[t.key] ?? "") ? "Enter an amount above $0." : undefined}>
              <Input value={fees[t.key] ?? ""} onChange={(e) => setFees({ ...fees, [t.key]: feeClean(e.target.value) })} inputMode="decimal" placeholder="$100" />
            </Field>
          ))}
        </Stack>
      )}
      {/* No commission and no "Candidates pay" line on the Super Admin (Maryam 22 Dec 2026): the
          admin sets the agent's fee per track and nothing else. The stored commission stays at its
          default (COMMISSION_PCT) so the price maths elsewhere still reads. */}
    </>
  );
}

/* An agent's CANDIDATE TYPES (the six TALENT types, any number) and YEARS OF EXPERIENCE,
   asked on every talent-agent invite, after the tracks and fees (Maryam 6 Nov 2026, off the
   build the developers shipped). They replace the 3 Nov Industry + Skills pair. Both are
   REQUIRED (Maryam 6 Nov 2026): at least one type, and a whole number of years. */
const TYPE_OPTS = TALENT.map((x) => ({ value: x.k, label: x.n }));
type Prof = { types: string[]; years: string };
const NO_PROF: Prof = { types: [], years: "" };
const yearsOk = (y: string) => /^\d{1,2}$/.test(y.trim()) && +y <= 60;
const profOk = (p: Prof) => p.types.length > 0 && yearsOk(p.years);
const profSave = (p: Prof) => ({ types: p.types, years: +p.years });
function AgentProfileFields({ p, onChange }: { p: Prof; onChange: (p: Prof) => void }) {
  return (
    <>
      <Field label="Candidate types they interview" required><MultiDropdown value={p.types} onChange={(types) => onChange({ ...p, types })} options={TYPE_OPTS} placeholder="Select candidate types" /></Field>
      <Field label="Years of experience" required help={!p.years.trim() || yearsOk(p.years) ? undefined : "Enter a whole number between 0 and 60."}><Input value={p.years} inputMode="numeric" onChange={(e) => onChange({ ...p, years: e.target.value })} placeholder="e.g., 8" /></Field>
    </>
  );
}

function MarkAgent({ u, close }: { u: U; close: () => void }) {
  const [fees, setFees] = useState<FeeStr>(NO_FEES), [com, setCom] = useState(COM_DEFAULT);
  const [prof, setProf] = useState<Prof>(NO_PROF);
  /* Adding a role always takes a mandatory reason (Maryam 22 Dec 2026). */
  const [why, setWhy] = useState("");
  return (
    <Sheet title={`Invite ${u.name} to be a talent agent`} onClose={close}
      footer={<Foot ok="Send Invite" disabled={!profOk(prof) || !feesReady(fees, com) || !why.trim()} close={close} onOk={() => { commit(() => { u.roles = [...u.roles, "agent"]; Object.assign(u, feeSave(fees, com)); Object.assign(u, profSave(prof)); u.onboarded = false; }, `Agent invite sent to ${u.email}`); close(); }} />}>
      <Text role="desc" as="p">{u.name} keeps their current account and role. Set their interview fees to send an invitation to the talent agent portal.</Text>
      <FeeFields fees={fees} com={com} setFees={setFees} onCom={setCom} />
      <AgentProfileFields p={prof} onChange={setProf} />
      <Field label="Reason" required><TextArea rows={3} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Explain why this role is changing. Required. Recorded in the audit log." /></Field>
    </Sheet>
  );
}

/* Invite User: one slider, one invite, ANY combination of roles (Maryam, 23 Oct
   2026). The Roles field is a multi-select of every role an admin may add (Phase 1
   ADDUSER_ROLES; CUT G8: Cohort Leader). Name and email are asked once; each picked
   role kind then adds its own headed section. Phone, job title and department
   belong to the PERSON, so every picked internal role shares ONE staff section,
   headed with their names. Values typed into a section survive removing and
   re-adding its role. */
/* Candidate joins the invitable roles (Maryam, 4 Nov 2026). The invite emails a link to the
   preliminary quiz; the candidate takes it and signs up from there, so nothing more is asked here.
   Picking it draws no block of its own; the confirmation toast names the quiz link (Maryam, 4 Nov 2026). */
const ROLE_OPTS = [{ value: "candidate", label: "Candidate" }, { value: "agent", label: "Talent agent" }, ...INTERNAL_ROLES.map(opt)];
const NOT_STAFF = ["agent", "candidate"];
/* One picked role's fields, in a block of their own: a white panel inside a hairline,
   its heading at the top (Maryam 26 Oct 2026: a divider alone "is looking very confusing"). */
/* Its top-right carries a red delete icon that takes the role(s) back out of the pick, for a
   role added by mistake (Maryam 26 Oct 2026). */
function RoleBlock({ title, onRemove, children }: { title: string; onRemove?: () => void; children: ReactNode }) {
  return (
    <section className={s.roleBlock}>
      <div className={s.roleBlockH}>
        <Text role="sec" as="h3">{title}</Text>
        {onRemove && (
          <Tooltip tip={`Remove ${title}`}>
            <button type="button" className={s.roleBlockX} onClick={onRemove} aria-label={`Remove ${title}`}>
              <Icon name="delete" />
            </button>
          </Tooltip>
        )}
      </div>
      <Stack gap={6}>{children}</Stack>
    </section>
  );
}
const andList = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
function AddUser({ close }: { close: () => void }) {
  const [roles, setRoles] = useState<string[]>([]);
  const [v, setV] = useState({ first: "", last: "", email: "", phone: "", job: "", dept: "", com: COM_DEFAULT });
  const [fees, setFees] = useState<FeeStr>(NO_FEES);
  const [prof, setProf] = useState<Prof>(NO_PROF);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value }));
  const agent = roles.includes("agent");
  const cand = roles.includes("candidate");
  const staff = roles.filter((r) => !NOT_STAFF.includes(r));
  const staffNames = staff.map((k) => ROLE_BY_K[k].name);
  const ready = roles.length > 0 && v.first.trim() && v.last.trim() && v.email.trim()
    && (!agent || (profOk(prof) && feesReady(fees, v.com)))
    && (!staff.length || (v.job.trim() && v.dept && v.phone.trim()));
  const send = () => {
    commit(() => {
      USERS.push({
        id: `u${Date.now()}`, name: `${v.first.trim()} ${v.last.trim()}`, email: v.email.trim(), roles: [...roles], status: "invited", invitedOn: mdy(new Date()),
        joined: mdy(new Date()), last: "Never", level: "—",
        ...(staff.length ? { internal: true, job: v.job, dept: v.dept, phone: v.phone } : {}),
        ...(agent ? { ...feeSave(fees, v.com), ...profSave(prof), interviewed: 0, onboarded: false, training: "notcomplete" } : {}),
      });
    }, cand && roles.length === 1 ? `Quiz link sent to ${v.email.trim()}`
      : `Invite sent to ${v.email.trim()} as ${andList(roles.map((r) => ROLE_OPTS.find((o) => o.value === r)!.label))}`);
    close();
  };
  return (
    <Slider title="Invite user" open onClose={close} footer={<Foot ok="Send Invite" disabled={!ready} close={close} onOk={send} />}>
      {/* The person first, then their roles (Maryam 26 Oct 2026): name and email, the Roles
          pick under them, and each picked role's fields in a block of their own. */}
      <Stack gap={6}>
        <Field label="First name" required><Input value={v.first} onChange={set("first")} placeholder="First name" /></Field>
        <Field label="Last name" required><Input value={v.last} onChange={set("last")} placeholder="Last name" /></Field>
        <Field label="Email address" required><Input value={v.email} onChange={set("email")} type="email" placeholder="name@company.com" /></Field>
        <Field label="Roles" required>
          <MultiDropdown value={roles} onChange={setRoles} options={ROLE_OPTS} placeholder="Select roles" />
        </Field>
        {agent && (
          <RoleBlock title="Talent agent" onRemove={() => setRoles((r) => r.filter((k) => k !== "agent"))}>
            <FeeFields fees={fees} com={v.com} setFees={setFees} onCom={(x) => setV((y) => ({ ...y, com: x }))} />
            <AgentProfileFields p={prof} onChange={setProf} />
          </RoleBlock>
        )}
        {staff.length > 0 && (
          /* The internal roles share one block (phone, job title, department are the person's), so its delete removes all of them. */
          <RoleBlock title={andList(staffNames)} onRemove={() => setRoles((r) => r.filter((k) => NOT_STAFF.includes(k)))}>
            <Field label="Job title" required><Input value={v.job} onChange={set("job")} placeholder="e.g., Level Reviewer" /></Field>
            <Field label="Department" required help={depts().length ? undefined : NO_DEPTS}><Dropdown variant="form" disabled={!depts().length} placeholder="Select a department" value={v.dept || undefined} onChange={(d) => setV((x) => ({ ...x, dept: d }))} options={depts().map((d) => ({ value: d, label: d }))} /></Field>
            {/* Last in the block and required (Maryam 26 Oct 2026). */}
            <Field label="Phone number" required group><PhoneInput value={v.phone} onChange={set("phone")} /></Field>
          </RoleBlock>
        )}
      </Stack>
    </Slider>
  );
}

const split = (n: string) => { const [first, ...rest] = String(n).split(" "); return { first, last: rest.join(" ") }; };

/* Edit talent agent is the Add a user slider's Talent agent fields (Maryam 22 Dec 2026): name and
   email, then the "Talent agent" block with the interview tracks and their fees, the candidate
   types and the years of experience. No assessment range, no commission, no "Candidates pay"
   line. The block has no delete: the role is not changed here. */
function EditAgent({ u, close }: { u: U; close: () => void }) {
  const [v, setV] = useState(split(u.name));
  const [fees, setFees] = useState<FeeStr>(() => feeStr(u));
  const [prof, setProf] = useState<Prof>(() => ({ types: [...((u as any).types ?? [])], years: (u as any).years != null ? String((u as any).years) : "" }));
  /* Save stays disabled until something changes (Maryam 18 Dec 2026). */
  const [init] = useState(() => JSON.stringify([v, fees, prof]));
  const changed = JSON.stringify([v, fees, prof]) !== init;
  return (
    <Slider title={`Edit talent agent: ${u.name}`} open onClose={close}
      footer={<Foot ok="Save Changes" disabled={!changed || !v.first.trim() || !v.last.trim() || !feesReady(fees) || !profOk(prof)} close={close}
        onOk={() => { commit(() => { u.name = `${v.first.trim()} ${v.last.trim()}`; Object.assign(u, feeSave(fees, String(commissionPct(u)))); Object.assign(u, profSave(prof)); }, `${u.name} updated`); close(); }} />}>
      <Stack gap={6}>
        <Field label="First name" required><Input value={v.first} onChange={(e) => setV({ ...v, first: e.target.value })} placeholder="First name" /></Field>
        <Field label="Last name" required><Input value={v.last} onChange={(e) => setV({ ...v, last: e.target.value })} placeholder="Last name" /></Field>
        <Field label="Email address"><Input value={u.email} readOnly /></Field>
        <RoleBlock title="Talent agent">
          <FeeFields fees={fees} setFees={setFees} />
          <AgentProfileFields p={prof} onChange={setProf} />
        </RoleBlock>
      </Stack>
    </Slider>
  );
}

/* CUT (G8): the Cohort field. The course is read-only (it follows enrollment). */
function EditCand({ u, close }: { u: U; close: () => void }) {
  const c = userCand(u);
  /* First and last name only: level, course and status are not editable here (Maryam 18 Dec 2026). */
  const [v, setV] = useState(split(u.name));
  /* Save stays disabled until something changes (Maryam 18 Dec 2026). */
  const changed = `${v.first.trim()} ${v.last.trim()}` !== u.name;
  return (
    <Slider title={`Edit candidate: ${u.name}`} open onClose={close}
      footer={<Foot ok="Save Changes" disabled={!changed || !v.first.trim() || !v.last.trim()} close={close} onOk={() => { commit(() => { u.name = `${v.first.trim()} ${v.last.trim()}`; if (c) c.name = u.name; }, `${u.name} updated`); close(); }} />}>
      <Stack gap={6}>
        <Field label="First name" required><Input value={v.first} onChange={(e) => setV({ ...v, first: e.target.value })} placeholder="e.g., Ava" /></Field>
        <Field label="Last name" required><Input value={v.last} onChange={(e) => setV({ ...v, last: e.target.value })} placeholder="e.g., Stone" /></Field>
      </Stack>
    </Slider>
  );
}

function EditStaff({ u, close }: { u: U; close: () => void }) {
  const [v, setV] = useState({ ...split(u.name), phone: u.phone || "", job: u.job || "", dept: u.dept || "" });
  /* Roles are edited here (Maryam 22 Dec 2026), and adding or removing one asks a mandatory reason. */
  const held = staffRoles(u).filter((k) => k !== "admin");
  const [roles, setRoles] = useState<string[]>(held);
  const [why, setWhy] = useState("");
  const rolesChanged = [...roles].sort().join() !== [...held].sort().join();
  /* Save stays disabled until something changes (Maryam 18 Dec 2026). */
  const [init] = useState(() => JSON.stringify(v));
  const changed = JSON.stringify(v) !== init || rolesChanged;
  return (
    <Slider title={`Edit ${u.name}`} open onClose={close}
      footer={<Foot ok="Save Changes" disabled={!changed || !v.first.trim() || !v.last.trim() || !v.job.trim() || !v.dept || !v.phone.trim() || !roles.length || (rolesChanged && !why.trim())} close={close}
        onOk={() => { commit(() => { u.name = `${v.first.trim()} ${v.last.trim()}`; u.phone = v.phone; u.job = v.job; u.dept = v.dept;
          if (rolesChanged) u.roles = [...u.roles.filter((r: string) => !STAFF_ROLE_KEYS.includes(r) || r === "admin"), ...roles]; }, `${u.name} updated`); close(); }} />}>
      <Stack gap={6}>
        <Field label="First name" required><Input value={v.first} onChange={(e) => setV({ ...v, first: e.target.value })} /></Field>
        <Field label="Last name" required><Input value={v.last} onChange={(e) => setV({ ...v, last: e.target.value })} /></Field>
        <Field label="Email address"><Input value={u.email} readOnly /></Field>
        <Field label="Roles" required><MultiDropdown value={roles} onChange={setRoles} options={INTERNAL_ROLES.map(opt)} placeholder="Select roles" /></Field>
        {rolesChanged && <Field label="Reason for the role change" required><TextArea rows={3} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Explain why this role is changing. Required. Recorded in the audit log." /></Field>}
        <Field label="Job title" required><Input value={v.job} onChange={(e) => setV({ ...v, job: e.target.value })} /></Field>
        <Field label="Department" required><Dropdown variant="form" value={v.dept} onChange={(x) => setV({ ...v, dept: x })} options={depts().map((d) => ({ value: d, label: d }))} /></Field>
        {/* Below Department and required, as on the invite (Maryam 26 Oct 2026). */}
        <Field label="Phone number" required group><PhoneInput value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} /></Field>
      </Stack>
    </Slider>
  );
}
