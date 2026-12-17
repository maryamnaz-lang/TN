import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import s from "./field.module.css";
import { Text } from "../primitives/Text";
import { Icon } from "../Icon";

/* <Field> — a label (12.5, strong) 8px over its control. */
export function Field({ label, required, help, error, children, group }: {
  label: string; required?: boolean; help?: ReactNode; error?: ReactNode; children: ReactNode;
  /* A field holding several controls (a chip picker, an option list) is a
     plain group, not a <label> — a label forwards a click on its words to
     its first control. */
  group?: boolean;
}) {
  const Tag = group ? "div" : "label";
  return (
    <Tag className={error ? `${s.f} ${s.hasErr}` : s.f} role={group ? "group" : undefined}>
      <Text role="label" as="span">{label}{required && <span className={s.req}>*</span>}</Text>
      {children}
      {/* THE ERROR STATE (Maryam 17 Dec 2026): the field's line turns red and an info mark +
          the message sit under it, in the error red. */}
      {error ? <span className={s.err} role="alert"><Icon name="info" className={s.errIc} /><Text role="caption" as="span" className={s.errT}>{error}</Text></span>
        : help && <Text role="caption" as="span" className={s.help}>{help}</Text>}
    </Tag>
  );
}

/* A read-only or disabled field is a LOCKED field (Maryam 17 Nov 2026: "use proper disable mode,
   that is being used in professional or premium systems"; was a dashed underline): a plain
   underline with no grey ground, the value in the secondary grey, a lock mark at the right end and a
   not-allowed cursor. It is rendered disabled, so it takes no click, caret or focus (Maryam 17 Nov 2026). */
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) =>
  p.readOnly || p.disabled
    ? <span className={s.lock} aria-disabled="true"><input {...p} readOnly={undefined} disabled className={s.inp} /><Icon name="locked" className={s.lockIc} /></span>
    : <input {...p} className={s.inp} />;
export const TextArea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={s.inp} />;

/* <PhoneInput> moved to its own client file with the country picker (Maryam 11 Nov 2026). */
export { PhoneInput, dialFlag } from "./PhoneInput";

/* <Form> stacks fields 32 apart; <FormRow> puts two side by side from 600px. */
export const Form = ({ children }: { children: ReactNode }) => <div className={s.form}>{children}</div>;
export const FormRow = ({ children }: { children: ReactNode }) => <div className={s.row2}>{children}</div>;
/* <FormGrid> — THE in-place edit grid (Maryam 17 Dec 2026): a fixed three columns, every field one
   column wide, so a fourth or fifth field wraps to the next line at the same width. One column on
   a phone. Long text (a TextArea) sits outside it, full width. */
export const FormGrid = ({ children }: { children: ReactNode }) => <div className={s.grid3}>{children}</div>;

/* <Search> — the toolbar search, with a clear (X) while it holds text. */
export function Search({ value, onChange, placeholder = "Search" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className={s.srch}>
      <Icon name="search" />
      <input className={s.inp} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {value && (
        <button type="button" className={s.srchX} aria-label="Clear search" onClick={() => onChange("")}>
          <Icon name="close" />
        </button>
      )}
    </div>
  );
}

/* <Toolbar> — a list page's toolbar: `search` on the left, `filters` on the right. */
export function Toolbar({ search, filters }: { search?: ReactNode; filters?: ReactNode }) {
  return (
    <div className={s.tools}>
      {search}
      {filters && <div className={s.filters}>{filters}</div>}
    </div>
  );
}
