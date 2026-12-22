"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Text } from "../primitives";
import { Icon } from "../Icon";
import { TN_MARK } from "@/lib/icons";
import { tzLabel } from "@/data/agent";
import c from "./bookingCalendar.module.css";

/* ============================================================
   THE BOOKING CALENDAR (Maryam 22 Dec 2026), drawn in our own components in place of the
   Calendly picture. It keeps the picture's composition: a brand panel on the left (the TN mark,
   "TALENTnext Agent", "Interview Booking") and "Select a Date & Time" on the right with the month
   grid beside a column of times. What changed, off her reference:
   - colours: an open day is the accent-soft disc with accent-text numerals, the chosen day a
     solid accent-text disc with white numerals, a closed day plain grey; a time is an
     accent-text outlined button that fills when picked;
   - the month row: a chevron at each END with the month and year centred between them;
   - the times column is headed by the chosen date (MM/DD/YYYY) over "Available times";
   - a time-zone banner sits above the card.
   Open days and their times are AUTHORED PLACEHOLDER (the agent's real availability is the
   agent portal's slots): weekdays in the next fortnight, a stable set of times per day.
   ============================================================ */
export const CAND_TZ = "America/New_York";

const DOW = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const TIMES = ["9:00 AM", "10:30 AM", "12:00 PM", "1:30 PM", "3:00 PM", "4:30 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM"];
const pad = (n: number) => String(n).padStart(2, "0");
const fmt = (d: Date) => `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${d.getFullYear()}`;
const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const same = (a: Date, b: Date) => a.getTime() === b.getTime();

function openDays(today: Date) {
  const out: Date[] = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    if (d.getDay() !== 0 && d.getDay() !== 6) out.push(d);
  }
  return out;
}
/* Four to six times per open day, stable for that date. */
function timesFor(d: Date) {
  const k = (d.getDate() * 7 + d.getMonth()) % 5;
  return TIMES.slice(k, k + 4 + (d.getDate() % 3));
}

export function BookingCalendar({ time, onTime }: { time: string | null; onTime: (t: string | null, day: Date) => void }) {
  const today = useMemo(() => dayStart(new Date()), []);
  const open = useMemo(() => openDays(today), [today]);
  const [day, setDay] = useState<Date>(open[0]);
  const [view, setView] = useState({ y: open[0].getFullYear(), m: open[0].getMonth() });
  const first = new Date(view.y, view.m, 1);
  const len = new Date(view.y, view.m + 1, 0).getDate();
  const cells: (Date | null)[] = [...Array(first.getDay()).fill(null), ...Array.from({ length: len }, (_, i) => new Date(view.y, view.m, i + 1))];
  const atStart = view.y === today.getFullYear() && view.m === today.getMonth();
  const move = (n: number) => setView((v) => { const d = new Date(v.y, v.m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const pick = (d: Date) => { setDay(d); onTime(null, d); };

  return (
    <div className={c.wrap}>
      <div className={c.tz}>
        <Icon name="time" />
        <Text role="body" as="p">Times are shown in your time zone, <b className="w-strong">{tzLabel(CAND_TZ)}</b>.<br />
          To see them in another time zone, update it in <Link href="/candidate/profile/" className={c.tzLink}>Profile</Link>.</Text>
      </div>
      <div className={c.card}>
        <div className={c.brand}>
          <span className={c.mark} dangerouslySetInnerHTML={{ __html: TN_MARK }} />
          <Text role="label" as="span">TALENTnext Agent</Text>
          <Text role="h3" as="h2">Interview Booking</Text>
        </div>
        <div className={c.pick}>
          <Text role="sec" as="h3">Select a Date &amp; Time</Text>
          <div className={c.body}>
            <div className={c.month}>
              <div className={c.nav}>
                <button type="button" className={c.arrow} aria-label="Previous month" disabled={atStart} onClick={() => move(-1)}><Icon name="chevLeft" /></button>
                <Text role="h4" as="span">{MONTHS[view.m]} {view.y}</Text>
                <button type="button" className={c.arrow} aria-label="Next month" onClick={() => move(1)}><Icon name="chevRight" /></button>
              </div>
              <div className={c.grid}>
                {DOW.map((d) => <Text key={d} role="caption" as="span" className={c.dow}>{d}</Text>)}
                {cells.map((d, i) => {
                  if (!d) return <span key={`e${i}`} />;
                  const isOpen = open.some((o) => same(o, d));
                  const on = same(d, day);
                  return (
                    <button key={i} type="button" disabled={!isOpen} onClick={() => pick(d)}
                      className={`${c.day} ${isOpen ? c.open : ""} ${on ? c.on : ""}`} aria-pressed={on} aria-label={fmt(d)}>
                      {d.getDate()}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className={c.times}>
              <div className={c.timesH}>
                <Text role="h4" as="span">{fmt(day)}</Text>
                <Text role="desc" as="span">Available times</Text>
              </div>
              <div className={c.slots}>
                {timesFor(day).map((t) => (
                  <button key={t} type="button" className={`${c.slot} ${time === t ? c.slotOn : ""}`} aria-pressed={time === t} onClick={() => onTime(t, day)}>{t}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
