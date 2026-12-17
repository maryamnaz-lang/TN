import type { ReactNode } from "react";
import { Text } from "../primitives/Text";
import s from "./badge.module.css";

/* <Badge> — THE small red pill beside a name (Maryam 17 Dec 2026): the candidate's "Recommended"
   agent and course, and the agent's "Report N days overdue". Caption type at strong weight,
   accent ink on the light accent tint, round. One component, so the two can never drift. */
export function Badge({ children }: { children: ReactNode }) {
  return <Text role="caption" as="span" className={s.badge}>{children}</Text>;
}
