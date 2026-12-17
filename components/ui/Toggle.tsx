"use client";
import { useState } from "react";
import s from "./toggle.module.css";
import { SettingRow } from "./SettingRow";
import { Tooltip } from "./Tooltip";

/* <ToggleRow> — a setting that switches on and off. `disabled` holds it off and
   unpressable; `tip` is a short line shown on hover or focus explaining why (Maryam
   10 Nov 2026, the agent's marketplace visibility). aria-disabled rather than the
   disabled attribute, so the switch still takes focus and the tip can be read. */
export function ToggleRow({ title, desc, on: start = true, disabled, tip }: { title: string; desc: string; on?: boolean; disabled?: boolean; tip?: string }) {
  const [on, setOn] = useState(start);
  const sw = <button className={s.sw} role="switch" aria-checked={!disabled && on} aria-disabled={disabled || undefined} aria-label={title}
    onClick={() => { if (!disabled) setOn((o) => !o); }} />;
  /* The row itself is <SettingRow> (17 Dec 2026): one row, one set of gaps everywhere. */
  return (
    <SettingRow title={title} desc={desc} action={
      disabled && tip ? <Tooltip tip={tip}>{sw}</Tooltip> : sw} />
  );
}
