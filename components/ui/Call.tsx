"use client";
import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../Icon";
import type { IconName } from "@/lib/icons";
import s from "./call.module.css";

/* ============================================================
   THE LIVE CALL — Phase 1 §60 + ai10.js, ported (Maryam 2 Dec 2026: "the call
   ui we have on the Candidate portal needs to be reused here"). Two people:
   the far side full bleed, you in a picture-in-picture inside it. Drawn into
   the frame's #p0-modal layer so it covers the whole frame, shell included,
   the way Phase 1 draws it instead of the shell.

   The clock runs the whole session over CALL_MS (Phase 1's budget) and is
   read off ELAPSED time on a setInterval, never rAF (Phase 1 trap 17).
   ============================================================ */
export type CallSpec = {
  title: string; sub: string; mins: number;
  feed: { img: string; name: string };
  self: { img: string; name: string };
  details: [string, [string, string][] | null, string | null][];
  phase: string[];
  leave: string;
};

const CALL_MS = 42000;
const clockText = (sp: CallSpec, fr: number) => {
  const secs = Math.round(fr * sp.mins * 60);
  return String(Math.floor(secs / 60)).padStart(2, "0") + ":" + String(secs % 60).padStart(2, "0");
};
const phaseText = (sp: CallSpec, fr: number) => {
  const n = sp.phase.length;
  return sp.phase[fr >= 1 ? n - 1 : Math.min(n - 2, Math.floor(fr * (n - 1)))];
};

type Ctl = "mic" | "cam" | "share" | "hand" | "cc";

export function CallScreen({ spec, onLeave }: { spec: CallSpec; onLeave: () => void }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => { setHost(document.getElementById("p0-modal")); }, []);
  const [t0] = useState(() => Date.now());
  const [now, setNow] = useState(t0);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  /* Captions on, the other four off: the state both Figma frames are drawn in. */
  const [st, setSt] = useState<Record<Ctl, boolean>>({ mic: true, cam: true, share: false, hand: false, cc: true });
  const [details, setDetails] = useState(false);
  const flip = (k: Ctl) => setSt((x) => ({ ...x, [k]: !x[k] }));
  const fr = Math.min(1, (now - t0) / CALL_MS);

  const ctl = (key: string, icon: IconName, label: string, state: "" | "on" | "off", onClick: () => void) => (
    <button type="button" className={`${s.ctl} ${state ? s[state] : ""}`} onClick={onClick}
      aria-label={label} title={label} aria-pressed={state ? true : undefined} key={key}>
      <Icon name={icon} />
    </button>
  );

  const selfMarks = (
    <>{!st.mic && <Icon name="micOff" />}{st.hand && <Icon name="raiseHand" />}</>
  );
  const selfBody: ReactNode = (
    <>
      {(!st.mic || st.hand) && <span className={s.selfMk}>{selfMarks}</span>}
      <span className={s.selfN}>{spec.self.name} (you)</span>
    </>
  );

  const node = (
    <div className={s.call} role="region" aria-label="Interview in progress">
      <div className={s.bar}>
        <span className={s.rec}><i />Rec</span>
        <span className={s.id}>
          <span className={s.ttl}>{spec.title}</span>
          <span className={s.sub}>{spec.sub}</span>
        </span>
        <span className={s.clock}>{clockText(spec, fr)}</span>
      </div>
      <div className={s.body}>
        <div className={s.main} style={{ "--call-img": `url(${spec.feed.img})` } as React.CSSProperties}>
          {st.share && <span className={s.flag}><Icon name="screenShare" />You are sharing your screen</span>}
          <div className={s.said}>
            {st.cc && <span className={s.cap}>{phaseText(spec, fr)}</span>}
            <span className={s.nm}>{spec.feed.name}</span>
          </div>
          {st.cam ? (
            <div className={`${s.self} ${s.selfOn}`} style={{ "--call-img": `url(${spec.self.img})` } as React.CSSProperties}>{selfBody}</div>
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <div className={s.self}><span className={s.selfAv}><img src={spec.self.img} alt="" /></span>{selfBody}</div>
          )}
        </div>
        {details && (
          <aside className={s.col} aria-label="Session details">
            {spec.details.map(([head, rows, legal]) => (
              <div className={s.panel} key={head}>
                <span className={s.eyebrow}>{head}</span>
                {rows?.map(([k, v]) => (
                  <div className={s.kv} key={k}><span className={s.k}>{k}</span><span className={s.v}>{v}</span></div>
                ))}
                {legal && <p className={rows ? s.legal : s.note}>{legal}</p>}
              </div>
            ))}
          </aside>
        )}
        <div className={s.foot} data-foot-bar>
          {ctl("mic", st.mic ? "microphone" : "micOff", st.mic ? "Mute" : "Unmute", st.mic ? "" : "off", () => flip("mic"))}
          {ctl("cam", st.cam ? "video" : "videoOff", st.cam ? "Turn the camera off" : "Turn the camera on", st.cam ? "" : "off", () => flip("cam"))}
          {ctl("share", "screenShare", st.share ? "Stop sharing your screen" : "Share your screen", st.share ? "on" : "", () => flip("share"))}
          {ctl("hand", "raiseHand", st.hand ? "Lower your hand" : "Raise your hand", st.hand ? "on" : "", () => flip("hand"))}
          {ctl("cc", "captions", st.cc ? "Turn captions off" : "Turn captions on", st.cc ? "on" : "", () => flip("cc"))}
          {ctl("details", "overflow", details ? "Close session details" : "Session details", details ? "on" : "", () => setDetails((d) => !d))}
          <button type="button" className={s.leave} onClick={onLeave}><Icon name="callEnd" /><span>{spec.leave}</span></button>
        </div>
      </div>
    </div>
  );
  return host ? createPortal(node, host) : null;
}
