"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Chips, Chip } from "../ui/Chip";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Page, PageHeader, Section, SectionHeader, Stack, Text } from "../primitives";
import { Table, Status, RowMenu, BulkBar, type RowAction } from "../ui/Table";
import { Facts, Fact } from "../ui/Figures";
import { Tabs } from "../ui/Tabs";
import { Accordion } from "../ui/Accordion";
import { Button } from "../ui/Button";
import { Dropdown, MultiDropdown } from "../ui/Dropdown";
import { Search, Toolbar, Field, Input, TextArea } from "../ui/Field";
import { Slider } from "../ui/Slider";
import { Sheet } from "../ui/Sheet";
import { Confirm } from "../ui/Confirm";
import { Icon } from "../Icon";
import { commit, useStore, usePageTab } from "@/lib/store";
import { RAW, COURSES, money } from "@/data/admin";
import s from "./admin.module.css";
import l from "./levelling.module.css";
import c from "./catalogue.module.css";
import lv from "../candidate/level.module.css";

/* ============================================================
   COURSE CATALOGUE — Phase 1 cohortsCatalogue / cohortsCourseDetail /
   KINDS.course (Epic 7.1). Track, levels and intent are what Tal reads
   when it recommends a course; they never gate enrollment.
   CUT (G8): every cohort line — a course never makes a cohort.
   ============================================================ */
const INTENTS: [string, string][] = RAW.INTENTS;
const intentName = (k: string) => INTENTS.find(([v]) => v === k)?.[1] ?? "—";
const STATUS: Record<string, [ "green" | "warn" | "plain", string]> = { live: ["green", "Live"], draft: ["warn", "Draft"], archived: ["plain", "Archived"] };
const TRACK_LEVELS: Record<string, string[]> = { Explorer: ["E1", "E2", "E3", "E4", "E5"], Builder: ["B1", "B2", "B3", "B4", "B5"], Trailblazer: ["T1", "T2", "T3", "T4", "T5"] };
/* The three tracks, from the one map above, so the filter and the form can never drift
   apart again (Maryam 23 Dec 2026: Trailblazer shows wherever a track is offered). */
const TRACKS = Object.keys(TRACK_LEVELS);
const cover = (x: any) => { const k = String(x.levels?.[0] || "").toLowerCase(); return `/images/covers/cohort-art-${["e1", "e2", "e3"].includes(k) ? k : "e3"}.webp`; };
const CH: [string, number][] = RAW.COURSE_CH;
const SYL: { learn: string[]; skills: string[] }[] = RAW.COURSE_SYL;
type CSheet = null | { k: "new" } | { k: "edit"; id: string } | { k: "price"; id: string } | { k: "status"; id: string; to: string } | { k: "del"; ids: string[] } | { k: "bulkarch"; ids: string[] };

/* When the catalogue last synced with LightspeedVT (authored placeholder until a real sync). */
const LSVT = { at: new Date(2026, 11, 22, 9, 0) };
const syncStamp = (d: Date) => {
  const h = d.getHours(), m = String(d.getMinutes()).padStart(2, "0");
  return `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${d.getFullYear()} · ${h % 12 || 12}:${m} ${h < 12 ? "AM" : "PM"}`;
};

export function AdminCatalogue() {
  useStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [st, setSt] = usePageTab("all"), [track, setTrack] = useState("all"), [intent, setIntent] = useState("all");
  const [sel, setSel] = useState<string[]>([]);
  const [sheet, setSheet] = useState<CSheet>(null);
  const ql = q.toLowerCase();
  const base = COURSES.filter((x) => track === "all" || x.track === track).filter((x) => intent === "all" || x.intent === intent).filter((x) => !q || x.name.toLowerCase().includes(ql));
  const rows = base.filter((x) => st === "all" || x.status === st);
  /* The list's menu by state (Maryam 22 Dec 2026): Live = View, Edit, Make Draft, Archive;
     Draft = View, Edit, Make Live, Archive; Archived = View, Edit, Restore. */
  const acts = (x: any): RowAction[] => [
    { icon: "view", label: "View", onClick: () => router.push(`/admin/catalogue/${x.id}/`) },
    { icon: "edit", label: "Edit", onClick: () => setSheet({ k: "edit", id: x.id }) },
    ...(x.status === "live" ? [{ icon: "edit" as const, label: "Make Draft", onClick: () => setSheet({ k: "status", id: x.id, to: "draft" }) }]
      : x.status === "draft" ? [{ icon: "launch" as const, label: "Make Live", onClick: () => setSheet({ k: "status", id: x.id, to: "live" }) }]
      : [{ icon: "renew" as const, label: "Restore", onClick: () => setSheet({ k: "status", id: x.id, to: "live" }) }]),
    ...(x.status !== "archived" ? [{ icon: "locked" as const, label: "Archive", onClick: () => setSheet({ k: "status", id: x.id, to: "archived" }) }] : []),
  ];
  const bulk = sel.length === 1
    ? acts(COURSES.find((x) => x.id === sel[0])).filter((a) => a.label !== "View")
    : [{ icon: "locked" as const, label: "Archive All", onClick: () => setSheet({ k: "bulkarch", ids: sel }) }, { icon: "delete" as const, label: "Delete All", onClick: () => setSheet({ k: "del", ids: sel }) }];
  return (
    <Page>
      <PageHeader title="Course catalog" desc="The courses candidates can enroll in, with the track, levels, and intent Tal uses to recommend them."
        actions={
          /* Sync Now pulls the course catalogue from LightspeedVT; the line under the buttons says
             when it last ran, US date and 12-hour time (Maryam 22 Dec 2026). Prototype: no real sync. */
          <span className={s.syncHead}>
            <span className={s.syncBtns}>
              <Button kind="secondary" size="sm" icon="renew" onClick={() => commit(() => { LSVT.at = new Date(); }, "Course catalog synced with LightspeedVT")}>Sync Now</Button>
              <Button kind="primary" size="sm" icon="add" onClick={() => setSheet({ k: "new" })}>Add Course</Button>
            </span>
            <Text role="caption" as="span">LightspeedVT synced {syncStamp(LSVT.at)}</Text>
          </span>
        } />
      <Section kind="tabs">
        <Tabs value={st} onChange={setSt} items={[["all", "All"], ["live", "Live"], ["draft", "Draft"], ["archived", "Archived"]].map(([k, label]) => ({ key: k, label, count: base.filter((x) => k === "all" || x.status === k).length }))} />
      </Section>
      <Section kind="block">
        <Toolbar search={<Search value={q} onChange={setQ} placeholder="Search courses" />}
          filters={<>
            <Dropdown label="Track" value={track} onChange={setTrack} options={[{ value: "all", label: "All tracks" }, ...TRACKS.map((v) => ({ value: v, label: v }))]} />
            <Dropdown label="Intent" value={intent} onChange={setIntent} options={[{ value: "all", label: "All intents" }, ...INTENTS.map(([value, label]) => ({ value, label }))]} />
          </>} />
        {rows.length ? (
          <Table rows={rows} rowKey={(x) => x.id} href={(x) => `/admin/catalogue/${x.id}/`} actions={acts} selected={sel} onSelect={setSel} cols={[
            { key: "n", label: "Course", cell: (x) => x.name },
            { key: "t", label: "Track", cell: (x) => x.track },
            { key: "l", label: "Levels", cell: (x) => (x.levels || []).join(", ") },
            { key: "i", label: "Intent", cell: (x) => intentName(x.intent) },
            { key: "s", label: "Status", cell: (x) => <Status tone={STATUS[x.status][0]}>{STATUS[x.status][1]}</Status> },
            { key: "p", label: "Price", cell: (x) => money(x.price) },
          ]} />
        ) : <div className={`${s.empty} empty-fill`}><Icon name="book" /><Text role="h4" as="span">No courses match</Text><Text role="desc" as="span">Nothing matches the current filters.</Text></div>}
        <BulkBar count={sel.length} actions={bulk} onClear={() => setSel([])} />
      </Section>
      <CourseSheets sheet={sheet} close={() => setSheet(null)} after={() => setSel([])} />
    </Page>
  );
}

function courseActs(x: any, open: (s: CSheet) => void, go: (h: string) => void, view: boolean): RowAction[] {
  return [
    ...(view ? [{ icon: "view" as const, label: "View", onClick: () => go(`/admin/catalogue/${x.id}/`) }] : []),
    { icon: "edit", label: "Edit", onClick: () => open({ k: "edit", id: x.id }) },
    { icon: "wallet", label: "Change price", onClick: () => open({ k: "price", id: x.id }) },
    x.status === "draft"
      ? { icon: "launch", label: "Publish", onClick: () => open({ k: "status", id: x.id, to: "live" }) }
      : x.status === "archived" ? { icon: "renew", label: "Restore", onClick: () => open({ k: "status", id: x.id, to: "live" }) }
      : { icon: "locked", label: "Archive", onClick: () => open({ k: "status", id: x.id, to: "archived" }) },
    { icon: "delete", label: view ? "Delete" : "Delete Course", danger: true, onClick: () => open({ k: "del", ids: [x.id] }) },
  ];
}

/* ---------------- One course ---------------- */
export function AdminCourse({ id }: { id: string }) {
  useStore();
  const router = useRouter();
  const [sheet, setSheet] = useState<CSheet>(null);
  const x = COURSES.find((v) => v.id === id);
  if (!x) return null;
  return (
    <Page>
      <PageHeader back="/admin/catalogue/" title="Course details" desc="Course details, price, status, and chapter outline." />
      <Section kind="block">
        <div className={c.head}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={c.cover} src={cover(x)} alt="" />
          <span className={c.headB}>
            <Text role="sec" as="span">{x.name}</Text>
            <Text role="desc" as="span">{x.track} · {(x.levels || []).join(", ")}</Text>
          </span>
          <span className={s.headAct}><Status tone={STATUS[x.status][0]}>{STATUS[x.status][1]}</Status><RowMenu items={courseActs(x, setSheet, router.push, false)} /></span>
        </div>
        <Facts>
          <Fact icon="stairs" label="Track" value={x.track} />
          <Fact icon="growth" label="Levels" value={(x.levels || []).join(", ")} />
          <Fact icon="idea" label="Intent" value={intentName(x.intent)} />
          <Fact icon="book" label="Chapters" value={x.chapters ? `${x.chapters} · From LightspeedVT` : "From LightspeedVT"} />
          <Fact icon="launch" label="Learning platform" value={x.lsvt || "—"} />
          <Fact icon="wallet" label="Price" value={money(x.price)} />
          <Fact icon="checkOutline" label="Status" value={<Status tone={STATUS[x.status][0]}>{STATUS[x.status][1]}</Status>} />
        </Facts>
      </Section>
      <Section>
        <SectionHeader title="Description" />
        <Text role="desc" as="p">{x.desc}</Text>
      </Section>
      <Section>
        <SectionHeader title="Course outline" />
        <Accordion items={CH.map(([title, min], i) => ({
          title, sub: `Chapter ${i + 1} · ${min} min`,
          body: <>
            <Text role="h4" as="p">What you’ll learn</Text>
            <ul className={lv.learn}>{SYL[i].learn.map((t) => <li key={t}><Icon name="checkOutline" /><Text role="body" as="span" ink="secondary">{t}</Text></li>)}</ul>
            <Text role="h4" as="p">Skills you’ll gain</Text>
            <div className={lv.skills}><Chips>{SYL[i].skills.map((t) => <Chip key={t}>{t}</Chip>)}</Chips></div>
          </>,
        }))} />
      </Section>
      <CourseSheets sheet={sheet} close={() => setSheet(null)} after={(gone) => gone && router.push("/admin/catalogue/")} />
    </Page>
  );
}

/* ---------------- Sheets ---------------- */
function CourseSheets({ sheet, close, after }: { sheet: CSheet; close: () => void; after?: (gone?: boolean) => void }) {
  if (!sheet) return null;
  if (sheet.k === "new" || sheet.k === "edit") return <CourseForm id={sheet.k === "edit" ? sheet.id : undefined} close={close} />;
  if (sheet.k === "price") return <PriceSheet id={sheet.id} close={close} />;
  if (sheet.k === "status") {
    const x = COURSES.find((v) => v.id === sheet.id)!;
    const verb = sheet.to === "archived" ? "Archive" : sheet.to === "draft" ? "Make Draft" : x.status === "draft" ? "Make Live" : "Restore";
    return <Confirm icon={sheet.to === "archived" ? "locked" : sheet.to === "draft" ? "edit" : "launch"} title={`${verb} ${x.name}?`} ok={verb}
      desc={sheet.to === "archived" ? "The course will close to new enrollments. Candidates already enrolled keep their access."
        : sheet.to === "draft" ? "Candidates won’t see the course in the catalog until it’s live again. Candidates already enrolled keep their access."
        : "Candidates will be able to enroll, and Tal can recommend the course."}
      onCancel={close} onOk={() => { commit(() => { x.status = sheet.to; }, `${x.name} ${sheet.to === "archived" ? "archived" : sheet.to === "draft" ? "is a draft" : "is live"}`); close(); }} />;
  }
  if (sheet.k === "bulkarch") {
    return <Confirm icon="locked" title={`Archive ${sheet.ids.length} courses?`} ok="Archive All" desc="These courses will close to new enrollments. Candidates already enrolled keep their access."
      onCancel={close} onOk={() => { commit(() => sheet.ids.forEach((i) => { const x = COURSES.find((v) => v.id === i); if (x) x.status = "archived"; }), `${sheet.ids.length} courses archived`); close(); after?.(); }} />;
  }
  const n = sheet.ids.length, one = n === 1 ? COURSES.find((v) => v.id === sheet.ids[0]) : null;
  return <Confirm icon="delete" danger title={one ? `Delete ${one.name}?` : `Delete ${n} courses?`} ok={n === 1 ? "Delete" : "Delete All"}
    desc="This permanently removes the course from the catalog. This can’t be undone."
    onCancel={close} onOk={() => { commit(() => sheet.ids.forEach((i) => { const k = COURSES.findIndex((v) => v.id === i); if (k >= 0) COURSES.splice(k, 1); }), n === 1 ? `${one?.name} deleted` : `${n} courses deleted`); close(); after?.(true); }} />;
}

/* Add / edit a course (Phase 1 KINDS.course). The course's name, description and chapter
   count all come from LightSpeedVT (Maryam 29 Oct 2026), so the form opens on the LightSpeedVT
   course and asks for none of them: a new course is named after it, an edit keeps the record's
   own name and description. Price is set on create; on
   edit it is read-only and changes through "Change price" (step-up). */
function CourseForm({ id, close }: { id?: string; close: () => void }) {
  const x = id ? COURSES.find((v) => v.id === id) : null;
  const [f, setF] = useState({ name: x?.name ?? "", desc: x?.desc ?? "", track: x?.track ?? "", levels: (x?.levels ?? []) as string[], intent: x?.intent ?? "",
    lsvt: x?.lsvt ?? "", price: String(x?.price ?? ""), status: x?.status === "live" ? "live" : "draft" });
  const set = (k: string, v: any) => setF((o) => ({ ...o, [k]: v }));
  /* Save stays disabled until something changes (Maryam 18 Dec 2026). */
  const [init] = useState(() => JSON.stringify(f));
  const ok = f.track && f.levels.length && f.intent && f.lsvt && (x || f.price !== "") && (!x || JSON.stringify(f) !== init);
  const save = () => {
    commit(() => {
      const name = x ? x.name : f.lsvt.replace(/ \(LSVT\)$/, "");
      const rec = { name, desc: x?.desc ?? "", track: f.track, levels: f.levels, intent: f.intent, lsvt: f.lsvt, status: f.status };
      if (x) Object.assign(x, rec);
      else COURSES.unshift({ id: `co${Date.now()}`, ...rec, price: Number(f.price) });
    }, x ? `${x.name} updated` : `${f.lsvt.replace(/ \(LSVT\)$/, "")} added`);
    close();
  };
  return (
    <Slider open title={x ? `Edit ${x.name}` : "Add a course"} onClose={close}
      footer={<><Button kind="secondary" onClick={close}>Cancel</Button><Button kind="primary" disabled={!ok} onClick={save}>{x ? "Save Changes" : "Add Course"}</Button></>}>
      <Stack gap={6}>
        {/* First, and the only source of the course's name, description and chapter count (Maryam 29 Oct 2026). */}
        <Field label="LightspeedVT courses" required>
          <Dropdown variant="form" placeholder="Choose a LightspeedVT course" value={f.lsvt || undefined} onChange={(v) => set("lsvt", v)} options={(RAW.LS_COURSES as string[]).map((n) => ({ value: `${n} (LSVT)`, label: n }))} />
        </Field>
        <Field label="Track" required>
          <Dropdown variant="form" placeholder="Choose a track" value={f.track || undefined} onChange={(v) => setF((o) => ({ ...o, track: v, levels: [] }))} options={TRACKS.map((v) => ({ value: v, label: v }))} />
        </Field>
        {/* A dropdown like every other field (Maryam 29 Oct 2026): before a track is picked it
            showed only a caption and looked empty. Now it is always there, disabled until then. */}
        <Field group label="Levels" required help={f.track ? "Choose the levels this course is suited to. They don’t have to be consecutive." : undefined}>
          <MultiDropdown value={f.levels} onChange={(v) => set("levels", v)} disabled={!f.track}
            placeholder={f.track ? "Choose levels" : "Choose a track first"} options={(TRACK_LEVELS[f.track] || []).map((k) => ({ value: k, label: k }))} />
        </Field>
        <Field label="Intent" required>
          <Dropdown variant="form" placeholder="Choose an intent" value={f.intent || undefined} onChange={(v) => set("intent", v)} options={INTENTS.map(([value, label]) => ({ value, label }))} />
        </Field>
        <Field label="Price ($)" required={!x} help={x ? "To change the price, use the course’s menu. A security code is required." : undefined}>
          <Input inputMode="numeric" value={x ? money(x.price) : f.price} readOnly={!!x} onChange={(e) => set("price", e.target.value.replace(/\D/g, ""))} placeholder="e.g., 690" />
        </Field>
        <Field group label="Status" required>
          <div className={l.pick}>
            {[["draft", "Draft"], ["live", "Live"]].map(([k, label]) => (
              <button key={k} type="button" aria-pressed={f.status === k} className={`${l.chip} ${f.status === k ? l.on : ""} t-label`} onClick={() => set("status", k)}>{label}</button>
            ))}
          </div>
        </Field>
      </Stack>
    </Slider>
  );
}

/* Change price: the new price and a reason, then a step-up confirmation. */
function PriceSheet({ id, close }: { id: string; close: () => void }) {
  const x = COURSES.find((v) => v.id === id)!;
  const [price, setPrice] = useState(String(x.price)), [why, setWhy] = useState(""), [ask, setAsk] = useState(false);
  if (ask) {
    return <Confirm icon="warning" stepup title={`Change the price of ${x.name}?`} ok="Change Price"
      desc={`New enrollments will be charged ${money(Number(price))}. ${money(x.price)} → ${money(Number(price))}.`}
      onCancel={close} onOk={() => { commit(() => { x.price = Number(price); }, `${x.name} price changed`); close(); }} />;
  }
  return (
    <Sheet title={`Change price: ${x.name}`} onClose={close}
      footer={<><Button kind="secondary" onClick={close}>Cancel</Button><Button kind="primary" disabled={!price || Number(price) === x.price || !why.trim()} onClick={() => setAsk(true)}>Continue</Button></>}>
      <Stack gap={6}>
        <Field label="New price ($)" required><Input inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} /></Field>
        <Field label="Reason" required><TextArea rows={3} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Explain why the price is changing" /></Field>
        <Text role="desc" as="p">Changing the price requires a security code and applies to new enrollments only.</Text>
      </Stack>
    </Sheet>
  );
}
