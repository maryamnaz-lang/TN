"use client";
import { Icon } from "../Icon";
import { Text } from "../primitives/Text";
import { dismissToast, toasts, useStore } from "@/lib/store";
import s from "./toasts.module.css";

/* <Toasts> — THE one toast, every portal (Maryam 17 Dec 2026: "use one interaction for all
   kind of toast"). Phase 1's .note card: a mark and the message, bottom-right of the frame.
   It slides up in, holds 5 seconds (TOAST_MS in lib/store), and its × closes it early.
   Only the mark's hue differs between ok and warn; the motion, timing and shape never do.
   Raise one with toast(msg) from lib/store; never draw a toast-like card by hand. */
export function Toasts() {
  useStore();
  if (!toasts.length) return null;
  return (
    <div className={s.host} role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`${s.t} ${t.kind === "warn" ? s.warn : ""}`}>
          <Icon name={t.kind === "warn" ? "warning" : "checkOutline"} />
          <Text role="body" as="span" className={s.msg}>{t.msg}</Text>
          <button type="button" className={s.x} aria-label="Dismiss" onClick={() => dismissToast(t.id)}><Icon name="close" /></button>
        </div>
      ))}
    </div>
  );
}
