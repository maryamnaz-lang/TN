"use client";
import { useEffect, useRef, useState } from "react";
import { Text } from "../primitives";
import s from "./charts.module.css";

/* ============================================================
   DASHBOARD CHARTS — Phase 1's own SVG builders (lineChart, barChart, the
   payout rings, the sparklines), same geometry: a 1000-wide viewBox,
   32 between tick rows, 6-unit axis text. The monthly / weekly / yearly
   series are Phase 1's authored placeholder (no dated history, SA-03 E1).
   ============================================================ */
export type Series = { name: string; color: string; pts: number[]; fillOpacity?: number };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEK7 = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/* THE CHART FILTER (Maryam 14 Dec 2026, as agreed with the developer). Each chart has its own
   Weekly / Monthly / Yearly filter, independent of the page's date range:
   - Weekly  : the seven days of the current week, Mon to Sun;
   - Monthly : the twelve months of the current year, Jan to Dec (a month still ahead is blank);
   - Yearly  : the last ten years. TalentNext went live in 2026, so only 2026 carries data and
               the earlier years are BLANK (no bar, no line), never a zero.
   Blank is `null` in a series; zero is a real 0. */
type Per = "weekly" | "monthly" | "yearly";
const PERS: Per[] = ["weekly", "monthly", "yearly"];
const LAUNCH_YEAR = 2026;
type Pts = (number | null)[];

function reshape(pts: number[], count: number) {
  if (pts.every((v) => !v)) return Array(count).fill(0); // no data: a flat zero line (D-28)
  const mean = pts.reduce((a, b) => a + b, 0) / pts.length, out: number[] = [];
  for (let i = 0; i < count; i++) {
    const t = count > 1 ? i / (count - 1) : 0;
    out.push(Math.max(1, Math.round(mean * (0.65 + 0.7 * t) + Math.sin(i * 0.8 + 1) * mean * 0.16 + Math.cos(i * 0.45) * mean * 0.08)));
  }
  return out;
}
/* The authored base series is one value per month of the current year (12 points). */
function perData(base: Series[], per: Per): { labels: string[]; series: (Omit<Series, "pts"> & { pts: Pts })[] } {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth();
  if (per === "weekly") {
    return { labels: WEEK7, series: base.map((x) => ({ ...x, pts: reshape(x.pts, 7).map((v) => (v ? Math.max(1, Math.round(v * 0.3)) : 0)) })) };
  }
  if (per === "monthly") {
    return { labels: MONTHS, series: base.map((x) => ({ ...x, pts: MONTHS.map((_, i) => (i > m ? null : (x.pts[i] ?? 0))) })) };
  }
  const years = Array.from({ length: 10 }, (_, i) => y - 9 + i);
  return {
    labels: years.map(String),
    series: base.map((x) => ({ ...x, pts: years.map((yr) => (yr < LAUNCH_YEAR ? null : yr === y ? x.pts.slice(0, m + 1).reduce((a, b) => a + b, 0) : 0)) })),
  };
}

function Head({ series, per, setPer, counts }: { series: { name: string; color: string; pts: (number | null)[] }[]; per: Per; setPer: (p: Per) => void; counts?: boolean }) {
  return (
    <div className={s.leg}>
      <span className={s.chips}>
        {series.map((x) => {
          /* counts: the legend carries each series' total for the view ("12 First interviews"). */
          const n = x.pts.reduce<number>((b, c) => b + (c ?? 0), 0);
          return <span key={x.name} className={`${s.chip} t-compact`}><i style={{ "--c": x.color } as React.CSSProperties} />{counts ? `${n} ${x.name}${n === 1 ? "" : "s"}` : x.name}</span>;
        })}
      </span>
      <div className={s.gfilt} role="group" aria-label="Chart period">
        {PERS.map((p) => (
          <button key={p} type="button" aria-pressed={per === p} className={per === p ? s.on : ""} onClick={() => setPer(p)}>{p[0].toUpperCase() + p.slice(1)}</button>
        ))}
      </div>
    </div>
  );
}

const W = 1000;

/* Axis text is set in viewBox units, so a 6-unit label on a 1000-wide canvas shrank to ~4px on
   screen (Maryam 15 Dec 2026: "too small"). This measures the rendered width and returns the
   viewBox size that lands at the caption size (11.5px) whatever the chart's width. */
const AX_PX = 11.5;
function useAxisSize() {
  const ref = useRef<SVGSVGElement>(null);
  const [fs, setFs] = useState(AX_PX * 1.4);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const fit = () => { const w = el.getBoundingClientRect().width; if (w > 0) setFs(AX_PX * (W / w)); };
    fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect();
  }, []);
  return [ref, fs] as const;
}
/* A wider bucket can outgrow the authored axis: scale the axis (and its step) up by a whole factor. */
function fit(series: { pts: Pts }[], vmax: number, step: number) {
  const top = Math.max(0, ...series.flatMap((x) => x.pts.map((v) => v ?? 0))), f = top > vmax ? Math.ceil(top / vmax) : 1;
  return { vmax: vmax * f, step: step * f };
}
/* The canvas shrinks with the screen but the axis text does not, so on a phone the rows grow to keep
   the numbers apart and a month reads as its first letter when its band is narrower than the word
   (24 Dec 2026: JANFEBMAR ran together). Desktop is unchanged. */
const rowH = (fs: number) => Math.max(32, fs * 1.5);
const tick = (l: string, per: Per, band: number, fs: number) => (per === "monthly" && band < fs * 2.9 ? l[0] : l).toUpperCase();
function axis(vmax: number, step: number) { const t: number[] = []; for (let v = 0; v <= vmax + 1e-6; v += step) t.push(v); return t; }

/* Grouped bars, one group per period label (Platform Users). */
export function BarChart({ base, vmax, step, aria }: { base: Series[]; vmax: number; step: number; aria: string }) {
  const [per, setPer] = useState<Per>("monthly");
  const [axRef, fs] = useAxisSize();
  const { labels, series } = perData(base, per);
  ({ vmax, step } = fit(series, vmax, step));
  const n = labels.length, padL = Math.ceil(fs * 2.6) + 10, padR = 14, padT = 16, padB = Math.ceil(fs) + 16, x0 = padL, x1 = W - padR, plotW = x1 - x0;
  const ticks = axis(vmax, step), plotH = (ticks.length - 1) * rowH(fs), y1 = padT + plotH, H = y1 + padB;
  const Y = (v: number) => y1 - (Math.min(v, vmax) / vmax) * plotH;
  const bandW = plotW / n, gw = Math.min(bandW * 0.8, 140), gap = n > 14 ? 2 : 6;
  const bw = (gw - gap * (series.length - 1)) / series.length / 2;
  const rx = Math.min(n <= 7 ? 4 : 999, bw / 2), gwEff = series.length * bw + gap * (series.length - 1);
  return (
    <div className={s.chart}>
      <Head series={base} per={per} setPer={setPer} />
      <svg ref={axRef} key={per} className={`${s.svg} ${s.grow}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} style={{ "--ax-fs": `${fs.toFixed(2)}px` } as React.CSSProperties}>
        {ticks.map((t) => <g key={t}><line x1={x0} x2={x1} y1={Y(t)} y2={Y(t)} className={s.grid} /><text x={x0 - 8} y={Y(t) + fs * 0.35} textAnchor="end" className={s.ax}>{t}</text></g>)}
        {labels.map((l, i) => {
          const gl = x0 + i * bandW + (bandW - gwEff) / 2;
          return (
            <g key={l}>
              {series.map((x, j) => { const v = x.pts[i] ?? 0, h = (Math.min(v, vmax) / vmax) * plotH; return h > 0 && <rect key={j} x={gl + j * (bw + gap)} y={Y(v)} width={bw} height={h} rx={rx} ry={rx} fill={x.color} className={s.bar} />; })}
              <text x={x0 + i * bandW + bandW / 2} y={H - 6} textAnchor="middle" className={s.ax}>{tick(l, per, bandW, fs)}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function smooth(p: { x: number; y: number }[]) {
  if (p.length < 2) return "";
  let d = `M${p[0].x.toFixed(1)},${p[0].y.toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
    d += ` C${(p1.x + (p2.x - p0.x) / 6).toFixed(1)},${(p1.y + (p2.y - p0.y) / 6).toFixed(1)} ${(p2.x - (p3.x - p1.x) / 6).toFixed(1)},${(p2.y - (p3.y - p1.y) / 6).toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

/* Smooth area lines with a marker pill (Interviews). */
export function LineChart({ base, vmax, step, aria }: { base: Series[]; vmax: number; step: number; aria: string }) {
  const [per, setPer] = useState<Per>("monthly");
  const [axRef, fs] = useAxisSize();
  const { labels, series } = perData(base, per);
  ({ vmax, step } = fit(series, vmax, step));
  const n = labels.length, padL = Math.ceil(fs * 2.6) + 10, padR = 14, padT = 14, padB = Math.ceil(fs) + 16, x0 = padL, x1 = W - padR, plotW = x1 - x0;
  const ticks = axis(vmax, step), plotH = (ticks.length - 1) * rowH(fs), y1 = padT + plotH, H = y1 + padB;
  const X = (i: number) => x0 + (n === 1 ? 0 : (i / (n - 1)) * plotW);
  const Y = (v: number) => y1 - (Math.min(v, vmax) / vmax) * plotH;
  /* The marker sits on a point that has data, 70% of the way along the filled points. */
  const has = series[0].pts.map((v, i) => (v == null ? -1 : i)).filter((i) => i >= 0);
  const mi = has[Math.round((has.length - 1) * 0.7)] ?? 0, mv = series[0].pts[mi] ?? 0, mx = X(mi), my = Y(mv), k = Math.max(1, fs / 13), pw = (String(mv).length * 4 + 14) * k;
  return (
    <>
      <div className={`${s.chart} ${s.chartBelow}`}>
        <Head series={series} per={per} setPer={setPer} counts />
        <svg ref={axRef} key={per} className={`${s.svg} ${s.grow}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} style={{ "--ax-fs": `${fs.toFixed(2)}px`, "--pill-fs": `calc(var(--svg-axis-size) * ${k.toFixed(2)})` } as React.CSSProperties}>
          {ticks.map((t) => <g key={t}><line x1={x0} x2={x1} y1={Y(t)} y2={Y(t)} className={s.grid} /><text x={x0 - 8} y={Y(t) + fs * 0.35} textAnchor="end" className={s.ax}>{t}</text></g>)}
          {series.map((x) => {
            /* Blank points (no data that year or month) are skipped, not drawn at zero. */
            const pt = x.pts.map((v, i) => (v == null ? null : { x: X(i), y: Y(v) })).filter(Boolean) as { x: number; y: number }[];
            if (!pt.length) return null;
            if (pt.length === 1) return <circle key={x.name} cx={pt[0].x} cy={pt[0].y} r={3} fill={x.color} />;
            return (
              <g key={x.name}>
                <path d={`${smooth(pt)} L${pt[pt.length - 1].x.toFixed(1)},${y1} L${pt[0].x.toFixed(1)},${y1} Z`} fill={x.color} opacity={x.fillOpacity ?? 0.08} />
                <path d={smooth(pt)} fill="none" stroke={x.color} strokeWidth={k} strokeLinecap="round" />
              </g>
            );
          })}
          <line x1={mx} y1={my} x2={mx} y2={y1} stroke={series[0].color} strokeWidth={0.5} strokeDasharray="2 2" />
          <circle cx={mx} cy={my} r={3 * k} fill={series[0].color} className={s.knob} />
          <rect x={mx - pw / 2} y={my - 22 * k} width={pw} height={14 * k} rx={3 * k} className={s.pill} />
          <text x={mx} y={my - 12.6 * k} textAnchor="middle" className={s.pillT}>{mv}</text>
          {labels.map((l, i) => <text key={l} x={X(i)} y={H - 6} textAnchor={i === 0 ? "start" : i === labels.length - 1 ? "end" : "middle"} className={s.ax}>{tick(l, per, plotW / n, fs)}</text>)}
        </svg>
      </div>
    </>
  );
}

/* Three concentric rings: each state's share of the total amount, from 12
   o'clock clockwise over a light track (Payouts). */
export function Rings({ rings, total, fmt }: { rings: { l: string; v: number; c: string }[]; total: number; fmt: (n: number) => string }) {
  const cx = 135.64, cy = 136.316, R = [129.583, 97.048, 63.765], sum = rings.reduce((a, r) => a + r.v, 0) || 1;
  return (
    <div className={s.ring}>
      <svg viewBox="-10 -10 292 292" role="img" aria-label="Payouts by settlement state">
        {rings.map((g, i) => {
          const C = 2 * Math.PI * R[i], len = (g.v / sum) * C;
          return (
            <g key={g.l}>
              <circle cx={cx} cy={cy} r={R[i]} fill="none" className={s.track} />
              {g.v > 0 && <circle cx={cx} cy={cy} r={R[i]} fill="none" stroke={g.c} className={s.arc} strokeDasharray={`${len.toFixed(2)} ${(C - len).toFixed(2)}`} transform={`rotate(-90 ${cx} ${cy})`} />}
            </g>
          );
        })}
        <text x={cx} y={128} textAnchor="middle" className={s.rl}>Total payouts</text>
        <text x={cx} y={160} textAnchor="middle" className={s.rv}>{fmt(total)}</text>
      </svg>
      <div className={s.ringLeg}>
        {rings.map((g) => (
          <div key={g.l} className={s.ringRow}><i style={{ "--c": g.c } as React.CSSProperties} /><Text role="body" as="span" ink="secondary">{g.l}</Text><b>{fmt(g.v)}</b></div>
        ))}
      </div>
    </div>
  );
}

/* Phase 1's supplied sparkline artwork (Candidates by Track, Platform earnings). */
export const SPARK: Record<string, { vb: string; d: string }> = {
  Explorer: { vb: "0 0 146 104", d: "M1.5 102.434L18.7432 85.6119L26.1028 66.6867L37.0373 93.3923L44.3971 80.7755L52.1775 1.5L72.154 79.0934L86.6634 53.2289L114.42 102.434L123.042 90.0279L128.299 69.4205L144.49 53.2289" },
  Builder: { vb: "0 0 148 120", d: "M1.50024 118.416L21.2668 107.271L27.5748 89.1868L36.6168 97.5979L63.3223 1.5L78.4625 73.2054L92.9718 40.8223L113.369 89.1868L123.462 74.4671L131.453 80.1447L146.383 46.9204" },
  Trailblazer: { vb: "0 0 147 107", d: "M1.5 104.591L18.7393 89.42L25.2905 61.8373L34.5996 72.8706L63.9063 47.3565L73.905 1.50012L89.7651 64.5957L113.21 1.50012L120.106 75.9735L129.415 44.5982L144.586 69.4227" },
};
/* the two earnings streams, Maryam's supplied green artwork */
export const EARN_SPARK: Record<string, { vb: string; d: string }> = {
  course: { vb: "0 0 95 25", d: "M1.5 23.5L12.5943 19.8334L17.3294 15.7083L24.3647 21.5292L29.1 18.7792L34.1059 1.5L46.9588 18.4126L56.2941 12.775L74.1529 23.5L79.7 20.7959L83.0824 16.3042L93.5 12.775" },
  iv: { vb: "0 0 92 26", d: "M1.5 18.5021L12.5943 14.8354L17.3294 10.7104L22.5 20.5L29.1 13.7813L33 3.5L46.9588 13.4146L57 24.5L65 11.3063L79.7 15.798L83.0824 11.3063L90 1.5" },
};
export const EarnSpark = ({ k }: { k: "course" | "iv" }) => (
  <svg className={s.earnSpark} viewBox={EARN_SPARK[k].vb} fill="none" aria-hidden="true"><path d={EARN_SPARK[k].d} /></svg>
);
export const Spark = ({ k, className }: { k: string; className?: string }) => (
  <svg className={className} viewBox={SPARK[k].vb} fill="none" aria-hidden="true"><path d={SPARK[k].d} className={s.spark} /></svg>
);
