"use client";
import Link from "next/link";
import { Icon } from "../Icon";
import { Text } from "../primitives/Text";
import s from "./reccard.module.css";
import { toast } from "@/lib/store";

/* <RecCard> — THE interview-recording card (Phase 1 .iv-rec), every portal (Maryam 17 Dec 2026).
   There is no captured frame yet, so the thumb is a black tile with a white video mark, and the
   trailing control DOWNLOADS the recording (it was a play mark). With `href`, the file name opens
   the recording's page; the card itself is not a link, so the download button is never nested in one.
   The download is a prototype: no file leaves the browser. */
/* The sub-line is the FILE SIZE in MiB, not the length (Maryam 17 Dec 2026). No real file yet, so the
   size is derived from the recording length at ~7.6 MiB a minute (authored placeholder). */
const sizeOf = (len: string) => {
  const [m, sec = "0"] = len.split(":");
  return `${((Number(m) + Number(sec) / 60) * 7.6).toFixed(1)} MiB`;
};

/* A recording is DOWNLOADED, never opened or played, on every portal (Maryam 22 Dec 2026). One
   message for every download control; prototype, no file leaves the browser. */
/* No toast on download (Maryam, 23 Dec 2026): the control stays clickable and shows nothing. */
export const downloadRecording = (_cand: string) => {};

/* The transcript downloads the same way: clickable, no toast. */
export const downloadTranscript = (_cand: string) => {};

/* `onTranscript` (optional): an underlined "View transcript" link left of the download mark,
   so the recording and its transcript are one asset (Maryam 22 Dec 2026, level approval). */
export function RecCard({ cand, len = "48:00", href, onTranscript }: { cand: string; len?: string; href?: string; onTranscript?: () => void }) {
  const name = `Interview with ${cand}.mp4`;
  return (
    <div className={s.rec}>
      <span className={s.thumb} aria-hidden><Icon name="video" /></span>
      <span className={s.b}>
        {href
          ? <Link href={href} className={s.name}><Text role="body" as="span">{name}</Text></Link>
          : <Text role="body" as="span">{name}</Text>}
        <Text role="desc" as="span">Size · {sizeOf(len)}</Text>
      </span>
      {onTranscript && <button type="button" className={`${s.tx} t-body`} onClick={onTranscript}>View transcript</button>}
      <button type="button" className={s.dl} aria-label={`Download ${name}`} onClick={() => downloadRecording(cand)}><Icon name="download" /></button>
    </div>
  );
}
