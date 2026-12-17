import type { ReactNode } from "react";
import s from "./tooltip.module.css";
import { Text } from "../primitives/Text";

/* <Tooltip> — THE hint, every portal (Maryam 17 Dec 2026: "make your own tooltip that follows
   our design lingo"). A white chip on the rail flyout's recipe: --layer-01 ground, a --rule
   hairline, the menu shadow, label type in primary ink. It opens on hover AND keyboard focus
   of what it wraps. Never a native `title=` (that is the browser's grey tooltip) and never a
   dark pill.
   side: above (default) or below the trigger. align: end (default, right edges line up),
   start or center. */
export function Tooltip({ tip, children, side = "top", align = "end" }: {
  tip: ReactNode; children: ReactNode; side?: "top" | "bottom"; align?: "end" | "start" | "center";
}) {
  return (
    <span className={`${s.wrap} ${s[side]} ${s[align]}`}>
      {children}
      <Text role="label" as="span" className={s.tip} aria-hidden>{tip}</Text>
    </span>
  );
}
