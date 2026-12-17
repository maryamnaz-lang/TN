"use client";
import s from "./tabs.module.css";

export type TabItem = { key: string; label: string; count?: number | string };

/* <Tabs> — the tab strip. Put it in its own <Section kind="tabs">. */
export function Tabs({ items, value, onChange, fill }: { items: TabItem[]; value: string; onChange: (k: string) => void; fill?: boolean }) {
  /* `fill`: the tabs share the width equally, labels centred (Phase 1 .photo-cs). */
  return (
    <div className={`${s.cs} ${fill ? s.fill : ""}`} role="tablist">
      {items.map((t) => (
        <button key={t.key} role="tab" aria-selected={t.key === value}
          className={`${s.tab} ${t.key === value ? s.on : ""}`} onClick={() => onChange(t.key)}>
          {t.label}
          {t.count !== undefined && <span className={`${s.n} t-caption`}>{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
