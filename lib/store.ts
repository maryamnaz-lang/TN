"use client";
import { useSyncExternalStore, useState as useStateR } from "react";
import { usePathname } from "next/navigation";

/* ============================================================
   THE PROTOTYPE STORE — the seed records are mutable module data (as in
   Phase 1); an action changes them, then `commit()` re-renders every page
   reading them. Toasts ride the same store. A reload resets everything.
   ============================================================ */
let version = 0;
const subs = new Set<() => void>();
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const notify = () => { version++; subs.forEach((f) => f()); };
export function useStore() { return useSyncExternalStore(sub, () => version, () => version); }

/* Run a change against the records and re-render. */
export function commit(fn?: () => void, msg?: string, kind: "ok" | "warn" = "ok") {
  fn?.();
  if (msg) toast(msg, kind);
  notify();
}

export type ToastItem = { id: number; msg: string; kind: "ok" | "warn" };
export const toasts: ToastItem[] = [];
let tid = 0;
/* No toasts anywhere in the system (Maryam 16 Oct 2026). Callers keep their message
   so the wording survives, but nothing is queued or drawn. Delete the early return to restore. */
const TOASTS_ON = false;
/* `force` lets ONE message through while toasts stay off elsewhere: the password reset
   confirmation (Maryam 15 Dec 2026: "this will be managed in a toast message"). */
export function toast(msg: string, kind: "ok" | "warn" = "ok", force = false) {
  if (!TOASTS_ON && !force) return;
  const id = ++tid;
  toasts.push({ id, msg, kind });
  notify();
  setTimeout(() => dismissToast(id), TOAST_MS);
}
/* ONE toast interaction everywhere (Maryam 17 Dec 2026): it slides up into the bottom-right
   corner, holds for TOAST_MS, and can be closed early with its ×. No caller sets its own timing. */
const TOAST_MS = 5000;
export function dismissToast(id: number) {
  const i = toasts.findIndex((t) => t.id === id);
  if (i >= 0) { toasts.splice(i, 1); notify(); }
}
/* Reset password is the same on every portal: no inline form, one emailed link, this toast. */
export const resetPasswordToast = (email: string) =>
  toast(`A password reset link has been sent to ${email}. Follow the link in the email to set a new password.`, "ok", true);

/* A page's tab strip remembers its tab for the visit (Maryam 22 Dec 2026): open a row, come back
   by the back arrow or the trail, and the list is on the tab you left, not "All". Keyed by the
   page's path, so each list (and each record's own tabs) keeps its own. A reload resets it. */
const TAB_MEMO = new Map<string, string>();
export function usePageTab(def: string): [string, (v: string) => void] {
  const path = usePathname() || "";
  const [v, setV] = useStateR(() => TAB_MEMO.get(path) ?? def);
  return [v, (n: string) => { TAB_MEMO.set(path, n); setV(n); }];
}
