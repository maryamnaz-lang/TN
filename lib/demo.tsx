"use client";
/* ============================================================
   DEMO STATE — the prototype's chrome, not the product.
   `stage`  : the candidate journey stage (?stage=day34, remembered)
   `frame`  : Mobile / Tablet / Desktop (this reader's preference)
   ============================================================ */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { DEFAULT_STAGE, STAGES, MENU_STAGES } from "./portals";
import { PREVIEW_ROLES, type PreviewRole } from "./preview-role";

export type Frame = "mobile" | "tablet" | "desktop";
/* `ui` holds prototype flow flags that must survive a page change but not a
   reload (e.g. "show the Interview booked dialog on the dashboard"). */
type UI = Record<string, unknown>;
/* `role` is the Super Admin portal's PERMISSION PREVIEW (TN-22 D-26, TN-77 S-24/S-25,
   14 Dec 2026): the prototype signs in as one person, so this picks which permission set the
   pages draw with, to show how the dashboard reflows and how Settings reads read-only.
   The sets are in lib/preview-role.ts. It is prototype chrome, never product UI. */
type Demo = { stage: string; setStage: (s: string) => void; frame: Frame; setFrame: (f: Frame) => void; ui: UI; setUi: (patch: UI) => void; role: PreviewRole; setRole: (r: PreviewRole) => void };

const Ctx = createContext<Demo>({ stage: DEFAULT_STAGE, setStage: () => {}, frame: "desktop", setFrame: () => {}, ui: {}, setUi: () => {}, role: "sa", setRole: () => {} });

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

export function DemoProvider({ children }: { children: ReactNode }) {
  const [stage, setStageS] = useState(DEFAULT_STAGE);
  const [frame, setFrameS] = useState<Frame>("desktop");
  const [ui, setUiS] = useState<UI>({});
  const [role, setRoleS] = useState<PreviewRole>("sa");
  const setUi = useCallback((patch: UI) => setUiS((u) => ({ ...u, ...patch })), []);

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("stage");
    const s = q ?? read("p0-stage");
    if (s && MENU_STAGES.some((x) => x.key === s)) setStageS(s);
    const f = read("p0-frame") as Frame | null;
    if (f) setFrameS(f);
    const r = read("p0-role") as PreviewRole | null;
    if (r && r in PREVIEW_ROLES) setRoleS(r);
  }, []);

  const setStage = useCallback((s: string) => {
    setStageS(s); write("p0-stage", s);
    const u = new URL(location.href); u.searchParams.set("stage", s); history.replaceState(null, "", u);
  }, []);
  const setFrame = useCallback((f: Frame) => { setFrameS(f); write("p0-frame", f); }, []);
  const setRole = useCallback((r: PreviewRole) => { setRoleS(r); write("p0-role", r); }, []);

  return <Ctx.Provider value={{ stage, setStage, frame, setFrame, ui, setUi, role, setRole }}>{children}</Ctx.Provider>;
}

export const useDemo = () => useContext(Ctx);
export const stageIndex = (k: string) => STAGES.findIndex((s) => s.key === k);
/* true when the current stage is at or after `k` in the journey */
export const atLeast = (cur: string, k: string) => stageIndex(cur) >= stageIndex(k);
