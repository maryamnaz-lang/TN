"use client";
import { Page, PageHeader, Section, SectionHeader, HeadBand } from "../primitives";
import { DarkCard } from "../ui/DarkCard";
import { CallRow, When } from "../ui/CallRow";
import { QuickActions } from "../ui/QuickActions";
import { ProgressWing } from "../ui/ProgressWing";
import { Stats, Stat } from "../ui/Figures";
import { Button } from "../ui/Button";
import { Confirm } from "../ui/Confirm";
import { AgentCall, useAgentCall, useAgentUpcoming } from "./Call";
import { useState } from "react";
import { AGENT as A, IVS, PHOTO, dayDate, kindLabel, levelLine, ivFee, ivEmail } from "@/data/agent";

/* ============================================================
   AGENT HOME — Phase 1 V.dashboard on the working week, minus the Tal
   summary band (G3): greeting → "Your earnings" → the next interview's
   black card → Quick Actions.
   ============================================================ */
export function AgentDashboard() {
  /* The card is the next interview not yet ENDED (Maryam 2 Dec 2026): ending one moves it on. */
  const call = useAgentCall();
  const next = call.next;
  const upcoming = useAgentUpcoming();
  const [ending, setEnding] = useState(false);
  return (
    <Page>
      {/* The greeting and "Your earnings" are ONE head band, as on the candidate dashboard
          (Maryam 16 Oct 2026): no divider between them, the band's own bottom stroke, the
          page wash inside it, the earnings row at full width. */}
      <HeadBand>
      <PageHeader greeting={A.first} desc={next ? "Your next interview and what needs your attention today." : "What needs your attention today."} />
      <Section>
        <ProgressWing full title="Your earnings"
          big={`$${A.earned}`} bigLabel="Earned this month"
          right={String(A.month)} rightLabel="Interviews this month"
          segs={["done", "done", "done", "done", "done", "done", "done"]} />
      </Section>
      {/* The three figures: their own block section of three joint cards inside the band,
          one section gap under the bar, as on the candidate's Week 1 dashboard (Maryam 16 Oct 2026). */}
      <Section kind="block" bare>
        <Stats cols={3}>
          <Stat icon="video" label="Interviews completed" value={String(A.ivs)} desc="Since you joined" />
          {/* Maryam 10 Nov 2026: the fee range gave way to the upcoming count. */}
          <Stat icon="calendar" label="Upcoming interviews" value={String(upcoming.length)} desc="Booked with you" />
          {/* No agent rating anywhere on the agent portal (Maryam 17 Dec 2026): the third cell is the
              evaluations still to send, the live count. */}
          <Stat icon="document" label="Pending evaluations" value={String(IVS.filter((x) => x.st === "report").length)} desc="Waiting for you to send" />
        </Stats>
      </Section>
      </HeadBand>
      {next && (
        <DarkCard title="Upcoming interview" slot={<When>{dayDate(next.day)} · {next.time}</When>}>
          {/* Left the call, not ended it: Rejoin Call (stroked secondary) + End Interview
              (accent), each mark on the LEFT of its label (Maryam 2 Dec 2026). */}
          <NextCall id={next.id} actions={call.left === next.id ? (
            <>
              <Button key="rejoin" kind="onDarkStroke" icon="video" onClick={() => call.join(next.id)}>Rejoin Call</Button>
              <Button key="end" kind="accent" icon="callEnd" onClick={() => setEnding(true)}>End Interview</Button>
            </>
          ) : <Button key="join" kind="accent" iconEnd="video" onClick={() => call.join(next.id)}>Join Call</Button>} />
        </DarkCard>
      )}
      {ending && (
        <Confirm icon="callEnd" title="End this interview?"
          desc="The interview will be ended and you won’t be able to rejoin the call after this."
          ok="End Interview" onCancel={() => setEnding(false)}
          onOk={() => { call.end(); setEnding(false); }} />
      )}
      <AgentCall />
      <Section kind="block">
        <SectionHeader title="Quick actions" />
        <QuickActions items={[
          { icon: "video", title: "Pending evaluations", desc: "Send your evaluations.", href: "/agent/interviews/?tab=eval" },
          { icon: "calendar", title: "Upcoming interviews", desc: "View your scheduled interviews.", href: "/agent/interviews/?tab=next" },
        ]} />
      </Section>
    </Page>
  );
}

/* The call row for an upcoming interview. Join is the gated accent primary:
   disabled until a minute before the call (DESIGN §3, Phase 1 §81). */
export function NextCall({ id, actions }: { id: string; actions?: React.ReactNode }) {
  const x = IVS.find((i) => i.id === id)!;
  return (
    <CallRow img={PHOTO[x.id]} name={x.n}
      lines={[ivEmail(x), `${kindLabel(x)} · ${levelLine(x)}`, `45 minutes · Recorded · $${ivFee(x)} your fee`]}
      action={actions ?? <Button kind="accent" iconEnd="video" disabled>Join Call</Button>} />
  );
}
