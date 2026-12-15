"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Page, PageHeader, Section, SectionHeader, Text } from "../primitives";
import { Stats, Stat } from "../ui/Figures";
import { Table, PersonCell } from "../ui/Table";
import { Button } from "../ui/Button";
import { Icon } from "../Icon";
import { BarChart, LineChart } from "./Charts";
import { PanelLoading, PanelUnavailable, DashboardEmpty, type PanelMode } from "./PanelState";
import {
  RAW, USERS, CANDS, COURSES, BOOKINGS, PAYOUTS, LEVEL_LOG, ME, AGENTS, PLATFORM, people, money, face, agScore, agState, bkStage,
} from "@/data/admin";
import { useDemo } from "@/lib/demo";
import { can, type Perm } from "@/lib/preview-role";
import s from "./admin.module.css";

/* ============================================================
   SUPER ADMIN DASHBOARD — Phase 1 homeOverview (30 Sep 2026 shape), figures read off the
   same seed. CUT (G8): every cohort figure and panel.

   TN-22 GAP ANALYSIS, DESIGN RESPONSE (Maryam, 14 Dec 2026):
   - Money: Phase 0 shows ONLY what TalentNext earns from talent agents, the monthly
     PLATFORM FEE each agent pays and the COMMISSION on each interview fee. Money at a
     glance, the Payouts rings, course payments and the Earnings tile are gone (there is no
     course purchase or payout record to show yet: D-31 to D-36).
   - Agent standing is HIDDEN until the Agent Score is defined (D-37): STANDING_ON.
   - Needs your attention is back (D-15), Level changes this period is new (D-14).
   - Every panel is gated on its permission (D-26) and draws its own loading / unavailable
     state (D-23, D-24); a role with no panels gets the page empty state (D-25).
   ============================================================ */
const ATTN_ON = true;
const STANDING_ON = false;
/* Platform earnings is hidden (Maryam 15 Dec 2026); flip to bring it back. */
const EARNINGS_ON = false;

const TRACK_IC: Record<string, "location" | "work" | "flag"> = { Explorer: "location", Builder: "work", Trailblazer: "flag" };
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

/* One dashboard panel: heading always live, body swapped for its loading or unavailable
   state. Retry is per panel, so one failed panel never reloads the others. */
function Panel({ title, desc, actions, block, mode, rows, children }: {
  title: string; desc?: string; actions?: ReactNode; block?: boolean; mode: PanelMode; rows?: number; children: ReactNode;
}) {
  const [retried, setRetried] = useState(false);
  const m = mode === "error" && retried ? "ready" : mode;
  useEffect(() => setRetried(false), [mode]);
  return (
    <Section kind={block ? "block" : "text"}>
      <SectionHeader title={title} desc={desc} actions={actions} />
      {m === "loading" ? <PanelLoading rows={rows} /> : m === "error" ? <PanelUnavailable onRetry={() => setRetried(true)} /> : children}
    </Section>
  );
}

export function AdminDashboard() {
  const { role, ui } = useDemo();
  const has = (p: Perm) => can(role, p);
  const mode = (ui.panels as PanelMode) ?? "ready";
  const zero = mode === "zero";
  const z = (n: number) => (zero ? 0 : n);

  /* No page-level date filter (Maryam 15 Dec 2026). Period figures read the current month;
     each chart keeps its own Weekly / Monthly / Yearly. */
  const word = "this month";

  /* ---- people ---- */
  const ppl = people();
  const uActive = z(ppl.filter((u) => u.status === "active").length);
  const uInvited = z(ppl.filter((u) => u.status === "invited").length);
  const uDeact = z(ppl.filter((u) => u.status === "inactive").length);
  const candAll = z(CANDS.length), candActive = z(CANDS.filter((c) => c.status === "active").length);
  const agents = AGENTS();
  const agListed = z(agents.filter((a) => agState(a) === "listed").length);
  const agNotListed = z(agents.filter((a) => agState(a) === "notlisted").length);
  const staff = z(USERS.filter((u) => u.internal).length);
  const live = z(COURSES.filter((c) => c.status === "live").length), draft = z(COURSES.filter((c) => c.status === "draft").length);

  /* ---- interviews ---- */
  const ivBooked = z(BOOKINGS.filter((b) => bkStage(b) === "booked").length);
  const ivHeld = z(BOOKINGS.filter((b) => bkStage(b) === "held").length);
  const ivOnTime = z(BOOKINGS.filter((b) => bkStage(b) === "reported").length);
  const ivOverdue = z(BOOKINGS.filter((b) => bkStage(b) === "held" && b.overdue).length);
  const deadline = RAW.SETTINGS.reportDeadline as number;

  /* ---- what TalentNext earns from talent agents ---- */
  const billed = z(agents.filter((a) => a.status === "active").length);
  const feeTotal = PLATFORM.fee * billed;
  const earning = PAYOUTS.filter((p) => p.funder !== "Platform" && p.gross > p.agentShare);
  const commission = zero ? 0 : earning.reduce((n, p) => n + (p.gross - p.agentShare), 0);
  const ivBilled = z(earning.length);

  /* ---- level changes (D-14) ---- */
  const lv = LEVEL_LOG.filter((r) => r.direction || r.decidedOn);
  const up = z(lv.filter((r) => r.direction === "Up").length), down = z(lv.filter((r) => r.direction === "Down").length);
  const admOver = z(lv.filter((r) => /admin override/i.test(r.decidedOn) || (r.direction && !r.source)).length);

  const byTrack = ["Explorer", "Builder", "Trailblazer"].map((b) => [b, z(CANDS.filter((c) => c.bucket === b).length)] as const);
  const top = AGENTS().filter((a) => a.status !== "invited").sort((a, b) => (agScore(b) ?? 0) - (agScore(a) ?? 0) || b.interviewed - a.interviewed).slice(0, 3);
  const link = (label: string, href: string) => <Button kind="link" go href={href}>{label}</Button>;

  /* Needs your attention (D-15): only rows with something in them, each opening the filtered list. */
  const attn = [
    has("interviews.view") && ivOverdue > 0 && { icon: "video" as const, t: "Overdue recommendations", d: `${plural(ivOverdue, "interview")} past the ${deadline}-hour deadline`, href: "/admin/interviews/all/" },
    has("users.view") && uInvited > 0 && { icon: "email" as const, t: "Pending invitations", d: `${uInvited} ${uInvited === 1 ? "person hasn’t" : "people haven’t"} accepted yet`, href: "/admin/users/all/?status=invpending" },
    has("users.view") && agNotListed > 0 && { icon: "verified" as const, t: "Agents not yet bookable", d: `${plural(agNotListed, "talent agent")} with an incomplete listing`, href: "/admin/users/all/?role=agent&agstate=notlisted" },
  ].filter(Boolean) as { icon: "video" | "email" | "verified"; t: string; d: string; href: string }[];

  /* Platform at a glance: each cell carries its own permission; the grid reflows to what is left. */
  const glance = [
    has("users.view") && <Stat key="u" icon="group" label="Total users" value={String(z(ppl.length))} desc={`${uActive} active`} />,
    has("users.view") && <Stat key="c" icon="user" label="Candidates" value={String(candAll)} desc={`${candActive} active`} />,
    has("users.view") && <Stat key="a" icon="verified" label="Talent agents" value={String(z(agents.length))} desc={`${agListed} bookable`} />,
    has("users.view") && <Stat key="i" icon="shield" label="Internal users" value={String(staff)} desc="All admins in the platform" />,
    has("courses.view") && <Stat key="l" icon="book" label="Live courses" value={String(live)} desc="Open for enrolment" />,
    has("courses.view") && <Stat key="d" icon="document" label="Draft courses" value={String(draft)} desc="Not yet published" />,
  ].filter(Boolean) as ReactNode[];

  const panels = [
    ATTN_ON && attn.length > 0,
    glance.length > 0,
    has("users.view"), EARNINGS_ON && has("finance.view"), has("interviews.view"), has("levelling.view"),
  ];
  const nothing = !panels.some(Boolean);

  return (
    <Page roomy>
      <PageHeader greeting={ME.name.split(" ")[0]}
        desc="Monitor platform activity, users, interviews and earnings from one place." />

      {nothing && <Section><DashboardEmpty /></Section>}

      {ATTN_ON && attn.length > 0 && mode !== "loading" && mode !== "error" && (
        <Section kind="block">
          <SectionHeader title="Needs your attention" />
          <div className={s.attn}>
            {attn.map((a) => (
              <Link key={a.t} href={a.href} className={s.attnC}>
                <span className={s.attnIc}><Icon name={a.icon} /></span>
                <span className={s.attnB}><Text role="h4" as="span">{a.t}</Text><Text role="desc" as="span">{a.d}</Text></span>
                <Icon name="arrowRight" className={s.go} />
              </Link>
            ))}
          </div>
        </Section>
      )}

      {glance.length > 0 && (
        <Panel title="Platform at a glance" block mode={mode} rows={2}>
          <Stats cols={glance.length % 3 === 0 ? 3 : 4}>{glance}</Stats>
        </Panel>
      )}

      {has("users.view") && (
        <Panel title="Platform Users" desc="New candidate and talent agent sign-ups." actions={link("View Users", "/admin/users/all/")} mode={mode} rows={4}>
          <BarChart vmax={25} step={5} aria="New candidate and talent agent sign-ups" base={[
            { name: "Candidates", color: "var(--text-primary)", pts: zero ? [0] : [10, 12, 11, 14, 13, 15, 14, 16, 15, 17, 16, 18] },
            { name: "Talent agents", color: "var(--accent)", pts: zero ? [0] : [7, 9, 8, 11, 10, 12, 11, 13, 12, 14, 13, 15] },
          ]} />
        </Panel>
      )}

      {has("users.view") && (
        <Panel title="Candidates by Track" desc="Candidates grouped by their current track." block actions={link("View Candidates", "/admin/users/all/?role=candidate")} mode={mode} rows={1}>
          <div className={s.bcards}>
            {byTrack.map(([name, n]) => {
              const all = byTrack.reduce((a, [, x]) => a + x, 0);
              return (
                /* Reference structure (Maryam 15 Dec 2026): icon + track name over the share, the
                   figure on the right, centred on both lines. The sparkline is hidden (same day). */
                <div key={name} className={s.bcard}>
                  <span className={s.bcardT}><Icon name={TRACK_IC[name] ?? "group"} className={s.bcardIc} /><Text role="h4" as="span">{name}</Text></span>
                  <span className={s.bcardV}>{n}</span>
                  <Text role="desc" as="span" className={s.nowrap}>{all ? Math.round((n / all) * 100) : 0}% of candidates</Text>
                </div>
              );
            })}
          </div>
        </Panel>
      )}

      {EARNINGS_ON && has("finance.view") && (
        <Panel title="Platform earnings" desc={`Revenue from talent agents ${word}.`} actions={link("View Transactions", "/admin/finance/transactions/")} mode={mode} rows={2}>
          <div className={s.figRow}><span className={s.total}>{money(feeTotal + commission)}</span></div>
          <div className={s.earn}>
            <div className={s.earnRow}>
              <Icon name="wallet" className={s.earnIc} />
              <span className={s.earnTxt}>
                <Text role="h4" as="span">Platform fees</Text>
                <Text role="label" as="span" ink="secondary">
                  {PLATFORM.fee > 0 ? `${plural(billed, "talent agent")} × ${money(PLATFORM.fee)} a month` : <>Not set. <Link href="/admin/settings/platform/" className="ink-accent">Set a fee in Settings</Link></>}
                </Text>
              </span>
              <span className={s.earnV}>{money(feeTotal)}</span>
            </div>
            <div className={s.earnRow}>
              <Icon name="video" className={s.earnIc} />
              <span className={s.earnTxt}>
                <Text role="h4" as="span">Commission</Text>
                <Text role="label" as="span" ink="secondary">Earned on {plural(ivBilled, "paid interview")}</Text>
              </span>
              <span className={s.earnV}>{money(commission)}</span>
            </div>
          </div>
        </Panel>
      )}

      {has("users.view") && (
        <Panel title="Users by status" actions={link("View Users", "/admin/users/all/")} mode={mode} rows={1}>
          {/* D-06: the three account statuses are Active, Invited, Deactivated. */}
          <div className={s.sbar} data-empty={uActive + uInvited + uDeact === 0 || undefined}>
            {[[uActive, "var(--accent)"], [uInvited, "var(--text-primary)"], [uDeact, "var(--chart-grey)"]].map(([n, c], i) => (
              <span key={i} style={{ "--n": n, "--c": c } as React.CSSProperties} />
            ))}
          </div>
          <div className={s.sleg}>
            {([["Active", uActive, "var(--accent)"], ["Invited", uInvited, "var(--text-primary)"], ["Deactivated", uDeact, "var(--chart-grey)"]] as const).map(([l, n, c], i) => (
              <span key={l} className={s.slegI}>
                {i > 0 && <span className={s.sep}>|</span>}
                <i style={{ "--c": c } as React.CSSProperties} /><Text role="body" as="span" ink="secondary">{l}</Text><b>{n}</b>
              </span>
            ))}
          </div>
        </Panel>
      )}

      {has("interviews.view") && (
        <Panel title="Interviews" actions={link("View Interviews", "/admin/interviews/all/")} mode={mode} rows={3}>
          <Stats cols={3}>
            <Stat icon="calendar" label="Upcoming interviews" value={String(ivBooked)} desc="Booked and scheduled" />
            <Stat icon="video" label="Awaiting recommendation" value={String(ivHeld)} desc="Held, agent yet to submit" />
            {/* D-12: the three tiles are the PIPELINE right now (a booking's current stage); the chart
                below is the period's VOLUME. D-11: "Recommendation" is the one word; the deadline follows Settings → Interviews. */}
            <Stat icon="document" label="Submitted on time" value={String(ivOnTime)} desc={`Recommendations within ${deadline} hours`} />
          </Stats>
          <LineChart vmax={12} step={2} aria="First interviews and re-interviews" base={[
            { name: "First interview", color: "var(--accent)", pts: zero ? [0] : [4, 5, 6, 5, 7, 8, 7, 9, 8, 10, 9, 11] },
            { name: "Re-interview", color: "var(--text-primary)", fillOpacity: 0.04, pts: zero ? [0] : [2, 2, 3, 3, 4, 4, 5, 4, 6, 5, 7, 6] },
          ]} />
        </Panel>
      )}

      {has("levelling.view") && (
        <Panel title="Level changes" block actions={link("View Levelling Log", "/admin/levelling/log/")} mode={mode} rows={1}>
          <Stats cols={3}>
            <Stat icon="growth" label="Promoted" value={String(up)} desc="Moved to a higher level" />
            <Stat icon="decline" label="Moved down" value={String(down)} desc="Moved to a lower level" />
            <Stat icon="shield" label="Admin overrides" value={String(admOver)} desc="Changed directly by an admin" />
          </Stats>
        </Panel>
      )}

      {/* Hidden until the Agent Score is defined (D-37, Maryam 14 Dec 2026). Flip STANDING_ON. */}
      {STANDING_ON && (
        <Section kind="block">
          <SectionHeader title="Agent standing" />
          <Table rows={top} rowKey={(a) => a.id} href={(a) => `/admin/users/all/${a.id}/`} pageSize={10} cols={[
            { key: "a", label: "Agent", cell: (a) => <Link href={`/admin/users/all/${a.id}/`}><PersonCell name={a.name} img={face(a.name)} /></Link> },
            { key: "r", label: "Rank", cell: (a) => `#${top.indexOf(a) + 1}` },
            { key: "s", label: "Agent Score", cell: (a) => <span className={s.score}><Icon name="star" />{agScore(a)?.toFixed(1) ?? "—"}{a.scoreApproved === false && <Text role="caption" as="span"> Starting score</Text>}</span> },
            { key: "i", label: "Interviews conducted", cell: (a) => <>{a.interviewed} <Text role="caption" as="span">interviews</Text></> },
          ]} />
        </Section>
      )}
    </Page>
  );
}
