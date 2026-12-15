"use client";
import { Text } from "../primitives";
import { Button } from "../ui/Button";
import { Icon } from "../Icon";
import s from "./admin.module.css";

/* ============================================================
   DASHBOARD PANEL STATES (TN-22 D-23 / D-24 / D-25, 14 Dec 2026). Each panel loads on its own
   (a 5-second limit each), so a slow or failed panel never blanks the page:
   - loading     : a skeleton the shape of the panel's content, the heading stays live;
   - unavailable : the figures are replaced by one line and a Retry, the heading stays;
   - empty       : the whole page, for a role whose permissions open the dashboard but
                   none of its panels.
   A panel with NO DATA is not a state here: it draws its normal layout with zeros
   (D-28), never hidden. The ⋮ prototype menu (Super Admin) switches every panel between
   these so the build can see them.
   ============================================================ */
export type PanelMode = "ready" | "loading" | "error" | "zero";

export function PanelLoading({ rows = 2 }: { rows?: number }) {
  return (
    <div className={s.skel} aria-busy="true" aria-label="Loading figures">
      {Array.from({ length: rows }, (_, i) => <span key={i} className={s.skelRow} />)}
    </div>
  );
}

export function PanelUnavailable({ onRetry }: { onRetry: () => void }) {
  return (
    <div className={s.unavail} role="status">
      <Icon name="warning" className={s.unavailIc} />
      <Text role="body" as="span" ink="secondary">This section couldn’t load.</Text>
      <Button kind="link" size="sm" icon="renew" onClick={onRetry}>Try Again</Button>
    </div>
  );
}

export function DashboardEmpty() {
  return (
    <div className={s.dashEmpty}>
      <span className={s.dashEmptyMk}><Icon name="chart" /></span>
      <Text role="h3">No dashboard sections available</Text>
      <Text role="desc">Your role doesn’t include access to any dashboard data. Contact a Super Admin if you need it.</Text>
    </div>
  );
}
