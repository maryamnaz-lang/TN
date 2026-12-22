import s from "./emptyresult.module.css";
import { Text } from "../primitives/Text";
import { Icon } from "../Icon";
import type { IconName } from "@/lib/icons";
import type { ReactNode } from "react";

/* <EmptyResult> — the "nothing to show" block a list draws where its rows would be: a quiet mark,
   a heading and one line, centred in the list's space (Maryam 17 Dec 2026: "follow the super admin
   component"). It was two local copies in admin Interviews and Finance; this is the one now. */
/* `action` (optional): one button under the line, e.g. "All Agents" on an unavailable agent (22 Dec 2026). */
export function EmptyResult({ icon, title, desc, action }: { icon: IconName; title: string; desc: string; action?: ReactNode }) {
  return (
    <div className={`${s.empty} empty-fill`}>
      <Icon name={icon} />
      <Text role="h4" as="span">{title}</Text>
      <Text role="desc" as="span">{desc}</Text>
      {action && <div className={s.act}>{action}</div>}
    </div>
  );
}
