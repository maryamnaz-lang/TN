"use client";
import { useEffect, useId, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import s from "./ui.module.css";
import { Overlay } from "./Overlay";
import { Icon } from "../Icon";
import { Text } from "../primitives/Text";
import { Button } from "./Button";
import type { IconName } from "@/lib/icons";

/* THE STEP-UP CODE'S RULES (TN-77 S-12 / S-28, design decision 14 Dec 2026). Re-authentication
   is the six-digit security code sent by email, never a password re-prompt. It is the same on
   every step-up action (fee and price changes, role delete, discount edits, early release):
   - the code is valid for CODE_TTL_MIN minutes;
   - a new code can be sent after RESEND_S seconds; sending one voids the last;
   - a wrong code says how many attempts are left; the MAX_TRIES-th wrong code signs the person
     out, and nothing is saved.
   PROTOTYPE: any six digits are accepted except 000000, which plays the wrong-code path. */
export const STEPUP = { CODE_TTL_MIN: 10, RESEND_S: 30, MAX_TRIES: 3 };
const WRONG_DEMO = "000000";

/* The .conf confirmation (Phase 1 §134): one solid accent disc with a white
   glyph, title, description, Cancel (secondary) + confirm. Every delete and
   every log-out goes through this. */
export function Confirm({
  icon, title, desc, ok, onOk, onCancel, danger, stepup,
}: {
  icon: IconName; title: string; desc?: ReactNode; ok: string;
  onOk: () => void; onCancel: () => void; danger?: boolean;
  /* Step-up (Phase 1 story 1.6): a fresh six-digit code before a
     high-severity action commits; OK stays shut until it is entered. */
  stepup?: boolean;
}) {
  const tid = useId();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [tries, setTries] = useState(0);
  const [wait, setWait] = useState(STEPUP.RESEND_S);
  const locked = tries >= STEPUP.MAX_TRIES;
  /* The resend countdown ticks on setTimeout (never rAF: a hidden tab never fires it). */
  useEffect(() => {
    if (!stepup || wait <= 0 || locked) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [stepup, wait, locked]);

  const submit = () => {
    if (!stepup) return onOk();
    if (code === WRONG_DEMO) { setTries((n) => n + 1); setCode(""); return; }
    onOk();
  };

  if (stepup && locked) {
    return (
      <Overlay>
        <div className={s.conf} role="alertdialog" aria-modal="true" aria-labelledby={tid} onClick={(e) => e.stopPropagation()}>
          <div className={s.confB}>
            <span className={s.confMk}><Icon name="logout" /></span>
            <Text role="h3" id={tid}>You’ve been logged out</Text>
            <Text role="desc">Too many incorrect codes. For your security, you’ve been logged out and no changes were saved.</Text>
          </div>
          <div className={s.confA}>
            <Button kind="primary" onClick={() => router.push("/auth/login/")}>Log in again</Button>
          </div>
        </div>
      </Overlay>
    );
  }

  const left = STEPUP.MAX_TRIES - tries;
  return (
    <Overlay onClose={onCancel}>
      <div className={s.conf} role="alertdialog" aria-modal="true" aria-labelledby={tid} onClick={(e) => e.stopPropagation()}>
        <div className={s.confB}>
          <span className={s.confMk}><Icon name={icon} /></span>
          <Text role="h3" id={tid}>{title}</Text>
          {desc && <Text role="desc">{desc}</Text>}
          {stepup && (
            <label className={s.confCode}>
              <Text role="label" as="span" strong ink="primary">Security code</Text>
              <input className={`${s.confCodeIn} ${tries ? s.confCodeBad : ""}`} inputMode="numeric" maxLength={6} value={code} placeholder="6-digit code"
                aria-invalid={tries > 0 || undefined}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} aria-label="Six-digit security code" />
              {tries > 0
                ? <Text role="caption" as="span" className={s.confCodeErr}>Incorrect code. {left} {left === 1 ? "attempt" : "attempts"} remaining.</Text>
                : <Text role="caption" as="span">Enter the 6-digit code sent to your email. It expires in {STEPUP.CODE_TTL_MIN} minutes.</Text>}
              <span className={s.confResend}>
                {wait > 0
                  ? <Text role="caption" as="span">Resend code in 0:{String(wait).padStart(2, "0")}</Text>
                  : <button type="button" className={`${s.confResendB} t-caption`} onClick={() => { setWait(STEPUP.RESEND_S); setCode(""); }}>Resend code</button>}
              </span>
            </label>
          )}
        </div>
        <div className={s.confA}>
          <Button kind="secondary" onClick={onCancel}>Cancel</Button>
          <Button kind={danger ? "danger" : "primary"} disabled={stepup && code.length < 6} onClick={submit}>{ok}</Button>
        </div>
      </div>
    </Overlay>
  );
}
