"use client";
import { resetPasswordToast } from "@/lib/store";
import { Chips as ChipRow, Chip } from "../ui/Chip";
import { useState, type ReactNode } from "react";
import { Page, PageHeader, Section, SectionHeader, Stack, Text } from "../primitives";
import { Tabs } from "../ui/Tabs";
import { Button } from "../ui/Button";
import { Facts, Fact, Stats, Stat } from "../ui/Figures";
import { Field, Input, TextArea, Form, FormRow, FormGrid } from "../ui/Field";
import { ToggleRow } from "../ui/Toggle";
import { Icon } from "../Icon";
import { CalendarConnect } from "./Slots";
import { WorkWeekSection } from "./WorkWeek";
import { AGENT as A, PUB, SPECIALISMS, INDUSTRIES, INTENTS, AGENT_NOTIF_TOGGLES, FEE_SPAN, typeNames, AGENT_WORK, type WorkWeek } from "@/data/agent";
import { FEE_TRACKS } from "@/data/fees";
import { SettingRow, LockTip } from "../ui/SettingRow";
import p from "../candidate/profile.module.css";
import s from "./agent.module.css";

/* ============================================================
   /agent/profile/ — Phase 1 V.profile, four tabs: My Profile · Public
   Profile · Notifications · Privacy Settings. Edits are in place.
   CUT: the Training module status and certification copy (offline for V1).
   ============================================================ */
const TABS = [
  { key: "me", label: "My profile" }, { key: "public", label: "Public profile" },
  { key: "priv", label: "Privacy settings" }, /* Notifications tab removed (Maryam 16 Oct 2026) */
];

export function AgentProfile() {
  const [tab, setTab] = useState("me");
  const [ind, setInd] = useState(PUB.industries);
  const [int, setInt] = useState(PUB.intents);
  const [specs, setSpecs] = useState(SPECIALISMS);
  /* Held here so it survives a tab switch (Maryam 20 Nov 2026). */
  const [week, setWeek] = useState<WorkWeek>(AGENT_WORK);
  return (
    <Page>
      <PageHeader title="Profile" desc="Your details, the public profile candidates see, and privacy." />
      <Section kind="tabs"><Tabs value={tab} onChange={setTab} items={TABS} /></Section>
      {tab === "me" && <Mine ind={ind} setInd={setInd} int={int} setInt={setInt} specs={specs} setSpecs={setSpecs} week={week} setWeek={setWeek} />}
      {tab === "public" && <Public ind={ind} int={int} specs={specs} />}
      {tab === "priv" && <Privacy />}
    </Page>
  );
}

const Chips = ({ items }: { items: string[] }) => (
  <ChipRow>{items.map((k) => <Chip key={k}>{k}</Chip>)}</ChipRow>
);

/* `meta2` is an optional second line under the meta, the agent's time zone under their
   email (Maryam 10 Nov 2026). */
function Id({ meta, meta2, dot, act, name = A.name }: { meta: ReactNode; meta2?: ReactNode; dot?: boolean; act?: ReactNode; name?: string }) {
  return (
    /* `.fit`: the photo is as tall as the name + email beside it, on both tabs (Maryam 17 Dec 2026). */
    <div className={`${p.idhead} ${p.fit}`}>
      <span className={p.photo}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={A.img} alt="" />
        {dot && <i className={s.avOn} aria-label="Active" />}
      </span>
      <span className={p.idB}>
        <Text role="h3" as="span">{name}</Text>
        <Text role="desc" as="span">{meta}</Text>
        {meta2 && <Text role="desc" as="span">{meta2}</Text>}
      </span>
      {act && <span className={p.idAct}>{act}</span>}
    </div>
  );
}

function Mine({ ind, setInd, int, setInt, specs, setSpecs, week, setWeek }: {
  ind: string[]; setInd: (v: string[]) => void; int: string[]; setInt: (v: string[]) => void;
  specs: string[]; setSpecs: (v: string[]) => void; week: WorkWeek; setWeek: (w: WorkWeek) => void;
}) {
  const [edit, setEditRaw] = useState<null | "details" | "about" | "specs" | "ind" | "int">(null);
  /* What the open section held when it opened: Save stays disabled until it differs, and Discard
     puts it back (Maryam 17 Dec 2026). */
  const [snap, setSnap] = useState<{ ind: string[]; int: string[]; specs: string[] } | null>(null);
  const setEdit = (k: typeof edit) => { setSnap(k ? { ind, int, specs } : null); setEditRaw(k); };
  const discard = () => { if (snap) { setInd(snap.ind); setInt(snap.int); setSpecs(snap.specs); } setEdit(null); };
  const acts = (onSave: () => void, changed: boolean) => (
    <Stack row gap={3}>
      <Button kind="dangerSoft" size="sm" icon="delete" onClick={discard}>Discard Changes</Button>
      <Button kind="primary" size="sm" icon="check" disabled={!changed} onClick={onSave}>Save Changes</Button>
    </Stack>
  );
  const listChanged = (k: "ind" | "int" | "specs") => !!snap && JSON.stringify(snap[k]) !== JSON.stringify({ ind, int, specs }[k]);
  const pen = (k: typeof edit, label?: string) => label
    ? <Button kind="link" icon="add" onClick={() => setEdit(k)}>{label}</Button>
    : <Button kind="ghost" size="sm" icon="edit" label="Edit Specialities" onClick={() => setEdit(k)} />;
  /* The saved name and the form's draft, so Visibility reads what was saved (Maryam 10 Nov 2026). */
  const split = () => ({ first: A.name.split(" ")[0], last: A.name.split(" ").slice(1).join(" ") });
  const [name, setName] = useState(split), [draft, setDraft] = useState(split);
  const [calOn, setCalOn] = useState(false);
  const saveDetails = () => { setName(draft); setEdit(null); };
  /* About is its own edit, out of Edit Details, as on the candidate profile (Maryam 17 Dec 2026). */
  const [about, setAbout] = useState(PUB.about), [dAbout, setDAbout] = useState(PUB.about);
  const saveAbout = () => { setAbout(dAbout.trim()); setEdit(null); };
  /* VISIBILITY GATE (Maryam 10 Nov 2026): the agent can list themselves only once their
     Outlook calendar is connected (it replaced the shift editor the same day). */
  const tip = calOn ? "" : "Connect your calendar to get listed.";
  return (
    <>
      <Section kind="block">
        <Id meta={A.email} name={`${name.first} ${name.last}`.trim()} dot act={edit === "details" ? acts(saveDetails, draft.first !== name.first || draft.last !== name.last) : <Button kind="secondary" size="sm" icon="edit" onClick={() => { setDraft(name); setEdit("details"); }}>Edit Details</Button>} />
      </Section>
      {edit === "details" ? (
        <Section kind="block">
          <Form>
            {/* First name, last name and email on one row (Maryam 10 Nov 2026): the candidate
                profile's three-up grid, stacking below 700px. */}
            <FormGrid>
              <Field label="First name"><Input value={draft.first} onChange={(e) => setDraft({ ...draft, first: e.target.value })} /></Field>
              <Field label="Last name"><Input value={draft.last} onChange={(e) => setDraft({ ...draft, last: e.target.value })} /></Field>
              <Field label="Email"><Input defaultValue={A.email} readOnly /></Field>
            </FormGrid>
            {/* No time zone field (Maryam 10 Nov 2026, removed from the read and edit views). */}
            {/* The three fees are set by TalentNext and cannot be edited, so the edit view
                leaves them out; they read on the facts band (Maryam 10 Nov 2026). */}
          </Form>
        </Section>
      ) : (
        <Section kind="block">
          {/* One cell per track fee (Maryam 10 Nov 2026). The years of experience and the candidate
              types the Super Admin set on the invite join the band (Maryam 17 Nov 2026), so it is
              eight cells, two rows of four. Both are set by TalentNext, so neither is editable here. */}
          {/* Six cells, two rows of three like the candidate's facts; Assesses is gone and Experience
              takes the candidate's Calendar 03 years mark (Maryam 17 Dec 2026). */}
          <Facts>
            {FEE_TRACKS.map((t) => <Fact key={t.key} icon="wallet" label={`${t.label} fee`} value={`$${A.fees[t.key]}`} />)}
            <Fact icon="calendar03" label="Experience" value={`${A.years} years`} />
            <Fact icon="user" label="Who you can interview" value={typeNames(A.types)} />
            <Fact icon="video" label="Interviews" value={String(A.ivs)} />
          </Facts>
        </Section>
      )}
      {/* About: its own edit; empty, a plus at the heading's right over one plain line (the candidate's pattern). */}
      <Section>
        <SectionHeader title="About" actions={edit === "about" ? acts(saveAbout, dAbout.trim() !== about)
          : about ? <Button kind="ghost" size="sm" icon="edit" label="Edit About" onClick={() => { setDAbout(about); setEdit("about"); }} />
          : <Button kind="ghost" size="sm" icon="add" label="Add About" onClick={() => { setDAbout(""); setEdit("about"); }} />} />
        {edit === "about"
          ? <Form><TextArea aria-label="About" value={dAbout} placeholder="Two or three sentences on how you interview and what you look for." onChange={(e) => setDAbout(e.target.value)} /></Form>
          : about ? <Text role="body" ink="secondary">{about}</Text> : <Text role="desc" as="p">No introduction added.</Text>}
      </Section>
      {/* The zone and the working week come before the calendar they shape (Maryam 20 Nov 2026). */}
      <WorkWeekSection week={week} onChange={setWeek} />
      <CalendarConnect connected={calOn} setConnected={setCalOn} email={A.email} />
      <Section>
        <SectionHeader title="Specialities" actions={edit === "specs" ? acts(() => setEdit(null), listChanged("specs")) : pen("specs")} />
        {edit === "specs" ? <Editable list={specs} onChange={setSpecs} placeholder="Add a speciality" /> : <Chips items={specs} />}
      </Section>
      <Section>
        <SectionHeader title="Industries you work with" actions={edit === "ind" ? acts(() => setEdit(null), listChanged("ind")) : pen("ind", "Add Industry")} />
        {edit === "ind" ? <Pick opts={INDUSTRIES} sel={ind} onChange={setInd} /> : <Chips items={ind} />}
      </Section>
      <Section>
        <SectionHeader title="Intents you work with" actions={edit === "int" ? acts(() => setEdit(null), listChanged("int")) : pen("int", "Add Intent")} />
        {edit === "int" ? <Pick opts={INTENTS} sel={int} onChange={setInt} /> : <Chips items={int} />}
      </Section>
      <Section>
        <SectionHeader title="Visibility" />
        <ToggleRow title="Listed in the marketplace" desc="Candidates on your track can find and book you" disabled={!!tip} tip={tip} />
      </Section>
    </>
  );
}

/* Removable chips + an add field (the candidate's Skills editor). */
function Editable({ list, onChange, placeholder }: { list: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [adding, setAdding] = useState("");
  return (
    <Stack gap={4}>
      <div className={p.chips}>
        {list.map((k) => (
          <Text key={k} role="label" as="span" className={p.chip}>
            {k}<button className={p.chipX} aria-label={`Remove ${k}`} onClick={() => onChange(list.filter((x) => x !== k))}><Icon name="close" /></button>
          </Text>
        ))}
      </div>
      <Stack row gap={3}>
        <Input value={adding} placeholder={placeholder} onChange={(e) => setAdding(e.target.value)} />
        <Button kind="link" icon="add" onClick={() => { if (adding.trim()) { onChange([...list, adding.trim()]); setAdding(""); } }}>Add</Button>
      </Stack>
    </Stack>
  );
}

/* Pick from a fixed list (at least one stays selected). */
function Pick({ opts, sel, onChange }: { opts: string[]; sel: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className={s.ltrs}>
      {opts.map((o) => {
        const on = sel.includes(o);
        return (
          <button key={o} type="button" aria-pressed={on} className={`${s.ltr} ${on ? s.on : ""}`}
            onClick={() => onChange(on ? (sel.length > 1 ? sel.filter((x) => x !== o) : sel) : [...sel, o])}>{o}</button>
        );
      })}
    </div>
  );
}

function Public({ ind, int, specs }: { ind: string[]; int: string[]; specs: string[] }) {
  return (
    <>
      <Section kind="block" noline>
        {/* The email under the name, not the assess range (Maryam 17 Dec 2026). */}
        <Id meta={A.email} />
      </Section>
      <Section kind="block" bare>
        <Stats>
          <Stat icon="wallet" label="Interview fee" value={FEE_SPAN} />
          <Stat icon="calendar" label="Availability" value={PUB.hoursFig} />
          <Stat icon="time" label="Evaluation time" value="24 hrs" />
          <Stat icon="work" label="Experience" value={PUB.yrs} />
        </Stats>
      </Section>
      <Section noline>
        <SectionHeader title="About me" />
        <Text role="body" ink="secondary">{PUB.about || "No introduction added."}</Text>
      </Section>
      <Section noline><SectionHeader title="Specialities" /><Chips items={specs} /></Section>
      <Section noline><SectionHeader title="Industries" /><Chips items={ind} /></Section>
      <Section><SectionHeader title="Intents I work with" /><Chips items={int} /></Section>
    </>
  );
}

function Privacy() {
  return (
    <>
      <Section>
        <SectionHeader title="Sign-in & security" />
        {/* The shared <SettingRow>, as on the candidate's Privacy settings (Maryam 17 Dec 2026). */}
        <SettingRow title="Email address" desc={A.email} action={<LockTip tip="You can't change your email address" />} />
        <SettingRow title="Password" desc="Last changed 12 June"
          action={<Button kind="secondary" size="sm" icon="renew" onClick={() => resetPasswordToast(A.email)}>Reset password</Button>} />
        {/* No inline password form: the reset link is emailed and a toast says so (Maryam 17 Dec 2026). */}
      </Section>
      {/* Closing your account removed: no account deletion in Phase 0 (Maryam 17 Dec 2026). */}
    </>
  );
}
