"use client";
import type { ReactNode } from "react";
import s from "./ui.module.css";
import { Overlay } from "./Overlay";
import { Text } from "../primitives/Text";
import { Icon } from "../Icon";

/* <Modal> — a plain sheet: content, then a footer of actions. `title` adds Phase 1's header row
   (heading + close, no divider under it: the tabs below are the line), as the photo picker has. */
export function Modal({ children, footer, onClose, label, title }: { children: ReactNode; footer?: ReactNode; onClose: () => void; label: string; title?: string }) {
  return (
    <Overlay onClose={onClose}>
      <div className={s.sheet} role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}>
        {title && (
          <div className={`${s.sheetH} ${s.sheetHBare}`}>
            <Text role="h3" as="h2">{title}</Text>
            <button type="button" className={s.sheetX} aria-label="Close" onClick={onClose}><Icon name="close" /></button>
          </div>
        )}
        <div className={s.sheetB}>{children}</div>
        {footer && <div className={s.sheetF}>{footer}</div>}
      </div>
    </Overlay>
  );
}
