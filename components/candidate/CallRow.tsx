import type { ReactNode } from "react";
import { CallRow as Row, When } from "../ui/CallRow";
import { AGENT_PRIYA as A } from "@/data/candidate";

/* The candidate's interview row: Priya, on the shared call row. Her name always opens her
   agent detail page, booked or not (Maryam 22 Dec 2026). */
export { When };
export function CallRow({ action }: { action?: ReactNode }) {
  return <Row img={A.img} name={A.name} href="/candidate/interviews/agents/priya/" verified lines={[A.email, <><b>Expertise:</b> {A.expertise}</>]} action={action} />;
}
