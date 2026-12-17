import type { ReactNode } from "react";
import s from "./settingrow.module.css";
import { Text } from "../primitives/Text";
import { Icon } from "../Icon";
import { Tooltip } from "./Tooltip";
import type { IconName } from "@/lib/icons";

/* <SettingRow> — THE row for every "title, a line under it, an action at the end" item on
   all three portals (Maryam 17 Dec 2026: one component, one set of gaps). Account, privacy,
   security, integrations, sessions and every toggle setting draw this; nothing hand-rolls it.
   - icon: an optional bare 18px leading mark; `lead` replaces it with any node (a chip).
   - badge: sits beside the title (a status chip).
   - desc: the grey line; a string or a node.
   - action: the control at the row's right end (button, switch, lock, menu).
   Gaps, stated once: 16 above and below the row, 6 title to line, 24 text to action, 16
   mark to text. A hairline separates rows; the last row draws none. The text takes what
   the action leaves, so the action only drops below it when both cannot fit (a phone). */
export function SettingRow({ icon, lead, title, badge, desc, action, children }: {
  icon?: IconName; lead?: ReactNode; title: ReactNode; badge?: ReactNode; desc?: ReactNode; action?: ReactNode; children?: ReactNode;
}) {
  return (
    <div className={s.row}>
      {lead ? <span className={s.ld}>{lead}</span> : icon && <span className={s.ic}><Icon name={icon} /></span>}
      <span className={s.b}>
        <span className={s.t}>{typeof title === "string" ? <Text role="h4" as="span">{title}</Text> : title}{badge}</span>
        {desc != null && (typeof desc === "string" ? <Text role="desc" as="span">{desc}</Text> : desc)}
        {children}
      </span>
      {action && <span className={s.a}>{action}</span>}
    </div>
  );
}

/* <LockTip> — a row action saying a value is fixed: a grey lock, its reason in the shared <Tooltip>
   on hover or focus (Maryam 17 Dec 2026, the sign-in email). */
export function LockTip({ tip }: { tip: string }) {
  return <Tooltip tip={tip}><span className={s.lock} tabIndex={0} role="img" aria-label={tip}><Icon name="locked" /></span></Tooltip>;
}
