"use client";
import { useEffect, useState } from "react";
import { Stats, Stat } from "../ui/Figures";
import { Page, PageHeader, Section, SectionHeader, Text, HeadBand } from "../primitives";
import { DarkCard, DarkCardActions, DarkHeadCard } from "../ui/DarkCard";
import { LSVT_URL, progressView } from "@/data/progress";
import { QuickActions } from "../ui/QuickActions";
import { ProgressWing } from "../ui/ProgressWing";
import { Button } from "../ui/Button";
import { Icon } from "../Icon";
import { useDemo } from "@/lib/demo";
import { AGENT_PRIYA as A, JOURNEY, stageView, type Card, type Progress } from "@/data/candidate";
import s from "./dashboard.module.css";
import { CallRow, When } from "./CallRow";
import { CourseOffer } from "./CourseOffer";
import { QuizModal, EnrolledDialog } from "./Level";
import { courseByKey } from "@/data/level";
import { BookedDialog, bookHref, profHref, reschedHref } from "./Interviews";
import iv from "./interviews.module.css";
import Link from "next/link";
import { Price } from "../ui/Price";

/* ============================================================
   CANDIDATE DASHBOARD — Phase 1's dashboard, stage by stage, minus the
   Tal summary band (G3). Order on every stage: greeting → journey (or
   course progress once enrolled) → the one black card → Quick Actions.
   ============================================================ */
export function CandidateDashboard() {
  const { stage } = useDemo();
  const v = stageView(stage);
  const [quiz, setQuiz] = useState(false);
  return (
    <Page>
      <HeadBand>
        <PageHeader greeting="Maryam" desc={v.desc} />
        <Section>{v.progress ? <ProgressBlock p={v.progress} /> : <Journey step={v.journeyStep ?? 0} of={v.journeyOf ?? JOURNEY.length} />}</Section>
        {/* The three insights: their OWN block section, inside the head band but not part of
            the progress row, so they take the section gap (Maryam 16 Oct 2026). */}
        {v.progress && (
          <Section kind="block" bare>
            <Stats cols={3}>{insights(stage).map((f) => <Stat key={f.v} icon={f.icon} label={f.v} desc={f.l} />)}</Stats>
          </Section>
        )}
      </HeadBand>
      <StageCard card={v.card} stage={stage} />
      <Section kind="block">
        <SectionHeader title="Quick actions" />
        <QuickActions items={v.qa} onPick={(q) => /^open quiz results$/i.test(q.title) ? (setQuiz(true), true) : false} />
      </Section>
      <BookedDialog />
      <EnrolledDialog />
      {quiz && <QuizModal onClose={() => setQuiz(false)} />}
    </Page>
  );
}

function Journey({ step, of }: { step: number; of: number }) {
  return (
    <div className={s.jrn}>
      <div className={s.jrnH}>
        <Text role="h4" as="h2">Your journey so far</Text>
        <Text role="label" as="span" className={s.pill}>{step >= of ? "All steps complete" : `Step ${step + 1} of ${of}`}</Text>
      </div>
      <ol className={s.steps}>
        {JOURNEY.slice(0, of).map((l, i) => {
          const st = i < step ? "done" : i === step ? "on" : "next";
          /* A line takes the state of the step it leads INTO: orange into the current step,
             green into a finished one, grey into one still ahead (reference, 16 Oct 2026). */
          const to = i + 1 < step ? s.toDone : i + 1 === step ? s.toOn : "";
          return (
            <li key={l} className={`${s.step} ${st === "done" ? s.done : st === "on" ? s.on : ""}`}>
              <span className={s.stepTop}>
                <span className={s.stepMk}><Icon name={st === "done" ? "checkFilled" : st === "on" ? "hourglass" : "time"} /></span>
                {i < of - 1 && <span className={`${s.stepLine} ${to}`} aria-hidden="true" />}
              </span>
              <span className={s.stepTx}>
                <Text role="h4" as="span">{l}</Text>
                <Text role="label" as="span" className={s.stepSt}>{st === "done" ? "Completed" : st === "on" ? "In progress" : "Upcoming"}</Text>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* The three insights under the bar. Learning Time and Chapter Retakes are Maryam's supplied
   copy (authored placeholder, Phase 1 §74). The third was Session Attendance, which counted
   cohort calls: Phase 0 has no cohorts, so it is the stage's Assessment Average, read off
   the Course Progress data so the two pages agree (Maryam 16 Oct 2026). */
const insights = (stage: string): { icon: "time" | "restart" | "chart"; v: string; l: string }[] => {
  const pv = progressView(stage), n = pv.scores.length;
  return [
    { icon: "time", v: "Learning time", l: "14h 31m · 73 minutes per chapter" },
    { icon: "restart", v: "Chapter retakes", l: "2 · 1 attempt per chapter on average" },
    { icon: "chart", v: "Assessment average", l: pv.avg ? `${pv.avg}% · across ${n} assessed chapter${n === 1 ? "" : "s"}` : "No chapters assessed yet" },
  ];
};

function ProgressBlock({ p }: { p: Progress }) {
  return (
    /* Self-paced (Maryam 16 Oct 2026): no days, no weeks; the course is its chapters. */
    <ProgressWing full title="Your course progress"
      big={<>{p.pct}<small>%</small></>} bigLabel="Course completed"
      right={<>{p.seg}<small> of 13 chapters</small></>} rightLabel="Chapters done"
      segs={Array.from({ length: 13 }, (_, i) => (i < p.seg ? "done" : ""))}
      /* The three insights under the bar (Maryam 16 Oct 2026, supplied copy, kept as written), as
         three JOINT stat blocks (the hairline grid): each a black title over its figure line; attempts are whole numbers, never a decimal. Authored placeholder (Phase 1 §74), the same on every
         enrolled stage until real course telemetry lands. */
 />
  );
}

function StageCard({ card, stage }: { card: Card; stage: string }) {
  switch (card.kind) {
    case "rec":
      return (
        <DarkCard title={card.title} tal slot={<Button kind="onDark" go href="/candidate/interviews/agents/">View All Agents</Button>}>
          <div className={s.rec}>
            <div className={s.recL}>
              {/* The photo and the name open Priya's profile (Maryam 10 Nov 2026). */}
              <Link href={profHref("priya")} aria-label={`${A.name} profile`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className={s.face} src={A.img} alt="" />
              </Link>
              <div className={s.recB}>
                <span className={s.nameRow}><Link href={profHref("priya")} className={iv.profLink}><Text role="h3" as="span">{A.name}</Text></Link><Icon name="verified" className={s.verified} /></span>
                {/* No agent rating or interview count for a candidate: the agent's email (Maryam 17 Dec 2026). */}
                <Text role="compact" as="span" className={s.email}>{A.email}</Text>
                <Text role="compact" as="p" strong>{A.why}</Text>
                <Text role="compact" as="p" className={s.meta}>
                  {/* A first interview shows no price, "Free" or "$0" (Maryam 26 Oct 2026). */}
                  {card.charged && <span><Icon name="wallet" /><Price amount={A.price} /> Interview Fee</span>}
                  <span><Icon name="video" />{A.call}</span>
                  {card.charged && <span><Icon name="calendar" />Next slot: {A.nextSlot}</span>}
                </Text>
              </div>
            </div>
            <DarkCardActions><Button kind="accent" go asIs href={bookHref(stage)}>Book a Call with Priya</Button></DarkCardActions>
          </div>
        </DarkCard>
      );
    case "call":
      return (
        <DarkCard title="Your next step: interview" slot={<When>{card.when}</When>}>
          <CallRow action={card.resched
            ? <Button kind="secondary" go href={reschedHref}>Reschedule</Button>
            : <Button kind="accent" go>Join call</Button>} />
        </DarkCard>
      );
    case "held":
      return (
        <DarkCard title="Your interview is complete" slot={<When>Results in <HeldTimer /></When>}>
          <CallRow />
        </DarkCard>
      );
    /* Levelled (Maryam, 23 Dec 2026): no course in the MVP, so the card is the level itself and
       the interview report, never a course offer or an "enroll" path. */
    case "levelled":
      return (
        <DarkCard title="Your level is set" slot={<Button kind="onDark" go href="/candidate/level/">View My Level</Button>}>
          <Text role="body" as="p" className={s.lvlLine}>You are <b>Explorer – E3</b>, level 3 of 15. Your interview report has your strengths, growth areas, and your agent’s note.</Text>
          <DarkCardActions><Button kind="accent" go href="/candidate/interviews/report/level/">View Interview Report</Button></DarkCardActions>
        </DarkCard>
      );
    case "enrol":
      return (
        <CourseOffer course={courseByKey(card.level)} recommended opens={card.opens}
          slot={<Button kind="onDark" go href="/candidate/enrollment/">View Other Courses</Button>}
          cta={<Button kind="accent" go href={`/candidate/enrollment/course/${card.level}/`}>View Course</Button>} />
      );
    case "pulse":
      return (
        <DarkHeadCard title="Your learning pulse" desc={<>You’ve spent <b>{card.spent} minutes</b> learning this week, with <b>{card.left} minutes</b> remaining in Chapter {card.ch}. Complete the chapter to stay on pace.</>}
          act={<Button kind="accent" size="sm" go href={LSVT_URL} external>{`Open chapter ${card.ch}`}</Button>} />
      );
  }
}


/* The held card's countdown: 48 hours from the moment the interview ended (Maryam 17 Dec
   2026, was 24): one 48h promise on every candidate surface. Elapsed-time based. */
function HeldTimer() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const till = Date.now() + 48 * 3600 * 1000 - 27_000;
    const tick = () => setLeft(Math.max(0, till - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  if (left === null) return <>24:00:00</>;
  const h = Math.floor(left / 3.6e6), m = Math.floor((left % 3.6e6) / 6e4), sec = Math.floor((left % 6e4) / 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return <>{p(h)}:{p(m)}:{p(sec)}</>;
}
