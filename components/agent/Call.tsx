"use client";
import { useRouter, usePathname } from "next/navigation";
import { CallScreen, type CallSpec } from "../ui/Call";
import { useDemo } from "@/lib/demo";
import { AGENT as A, IVS, levelLine, kindLabel, dayDate, type Iv } from "@/data/agent";

/* ============================================================
   THE AGENT'S LIVE CALL FLOW (Maryam 2 Dec 2026), Phase 1 tn-agent-portal.html:
     Join          → the call screen (the candidate portal's, reused).
     End call      → back to the dashboard; the black card offers Rejoin Call
                     (stroked secondary) + End Interview (accent).
     End Interview → a confirmation (it cannot be rejoined) → the card moves to
                     the next upcoming interview.
   All of it lives in the demo `ui` state, which survives a page change and NOT a
   reload, so a reload returns the prototype to its first interaction.
   ============================================================ */
/* The agent's prototype stage (Maryam 17 Dec 2026): "booked" (the default, interviews on the diary)
   or "none" (NO upcoming interview: no black card, Upcoming reads 0 and its tab is empty). */
export function useAgentUpcoming() {
  const { ui } = useDemo();
  return ui.agStage === "none" ? [] : IVS.filter((x) => x.st === "next");
}

export function useAgentCall() {
  const { ui, setUi } = useDemo();
  const ended = (ui.agEnded as string[] | undefined) ?? [];
  const live = (ui.agCall as string | null | undefined) ?? null;
  const left = (ui.agLeft as string | null | undefined) ?? null;
  /* the next interview is the first booked one not yet ended (IVS is in date order) */
  const next = useAgentUpcoming().find((x) => !ended.includes(x.id)) ?? null;
  return {
    next, live, left, ended,
    join: (id: string) => setUi({ agCall: id }),
    leave: () => setUi({ agCall: null, agLeft: live }),
    end: () => setUi({ agEnded: left && !ended.includes(left) ? [...ended, left] : ended, agLeft: null }),
  };
}

const first = (n: string) => n.split(" ")[0];
function spec(x: Iv): CallSpec {
  const f = first(x.n);
  return {
    title: `${kindLabel(x)} · ${x.n}`,
    sub: `${levelLine(x)} · 45 minutes, recorded`,
    mins: 45,
    feed: { img: "/images/art/call-art-feed.webp", name: x.n },
    self: { img: A.img, name: A.name },
    details: [
      ["Session details", [
        ["Candidate", x.n],
        ["Type", kindLabel(x)],
        ["Scheduled", `${dayDate(x.day)} · ${x.time}`],
        ["Recording", "On, both sides"],
        ["Transcript", "Generating live"],
      ], "The level is determined from the recording and transcript. Nothing here is shared with an employer."],
      [`What ${f} wants to talk about`, null, x.asked ?? ""],
    ],
    phase: [
      "Connecting…",
      `${f} describes what they have been leading recently`,
      "Working through one real situation from start to finish",
      x.summary ? "Exploring what has changed since the last interview" : "Exploring delegation and a decision they regret",
      "Wrapping up: what happens next and when",
      "Session complete. The recording and transcript are on their way to Pending evaluations.",
    ],
    leave: "End call",
  };
}

/* Mounted on every page that has a Join. Draws the call over the frame while one is
   live; End call lands on the dashboard. */
export function AgentCall() {
  const { live, leave } = useAgentCall();
  const router = useRouter();
  const path = usePathname();
  const x = live ? IVS.find((i) => i.id === live) : null;
  if (!x) return null;
  return <CallScreen key={x.id} spec={spec(x)} onLeave={() => { leave(); if (path !== "/agent/" && path !== "/agent") router.push("/agent/"); }} />;
}
