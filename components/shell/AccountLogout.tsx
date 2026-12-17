"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import s from "./shell.module.css";
import { Icon } from "../Icon";
import { Text } from "../primitives/Text";
import { Confirm } from "../ui/Confirm";
import { PORTALS, type PortalKey } from "@/lib/portals";

/* <AccountLogout> — the app bar's account control (face + name/role + chevron) for a full-bleed
   scene with no app bar, holding ONE item: Log Out (Maryam 17 Dec 2026, off the dev build's
   onboarding). Same classes, the same outside-click / Escape close and the same logout confirm as
   AppShell, so the two never drift apart in look. */
export function AccountLogout({ portal = "candidate" }: { portal?: PortalKey }) {
  const router = useRouter();
  const P = PORTALS[portal];
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <>
      <div className={s.acct} ref={ref}>
        <button className={s.acctT} onClick={() => setOpen((a) => !a)} aria-expanded={open} aria-haspopup="menu">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={P.person.img} alt="" />
          <span className={s.acctId}>
            <Text role="desc" as="span" strong ink="primary" className={s.acctN}>{P.person.name}</Text>
            <Text role="label" as="span" ink="secondary" className={s.acctR}>{P.person.role}</Text>
          </span>
          <Icon name="chevDown" />
        </button>
        {open && (
          <div className={s.menu} role="menu">
            <button className={`${s.menuI} t-body`} role="menuitem" onClick={() => { setOpen(false); setConfirm(true); }}>
              <Icon name="logout" />Log Out
            </button>
          </div>
        )}
      </div>
      {confirm && (
        <Confirm
          icon="logout"
          title="Are you sure you want to log out?"
          desc="If you want to log out please confirm your action below"
          ok="Log Out"
          onCancel={() => setConfirm(false)}
          onOk={() => { setConfirm(false); router.push("/auth/login/"); }}
        />
      )}
    </>
  );
}
