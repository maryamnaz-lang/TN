"use client";
import { useMemo, useState } from "react";
import { Section, SectionHeader, Stack } from "../primitives";
import { Button } from "../ui/Button";
import { KV } from "../ui/KV";
import { Field, Form, FormGrid } from "../ui/Field";
import { SearchDropdown } from "../ui/Dropdown";
import { Confirm } from "../ui/Confirm";
import { zoneOptions, tzLabel, tzOffsetMin, deviceTz, type WorkWeek } from "@/data/agent";

/* ============================================================
   TIME ZONE on the agent's My Profile, above the Outlook connection.

   ZONE ONLY (Maryam 23 Dec 2026, off her mock): the section was "Time zone & working hours"
   and carried Working days and Working hours beside the zone, in the read view and the edit
   form. Both are gone, so this is now the SAME section the candidate has (TimeZoneSection) —
   one pattern, one behaviour, two portals.

   Nothing was lost by dropping them: an agent's bookable times are the SHIFTS they add under
   Availability (Slots.tsx, its own per-day start and end), which is what a candidate books
   against. The working week was a second, looser statement of the same thing that nothing
   read. `WorkWeek` keeps its `days`, `start` and `end` and this section leaves them untouched,
   so a form for them can come back without a data change.

   THE DEVICE CHECK stays. When the agent saves a zone that is not the one their device reports
   (compared by the offset NOW, so US Eastern and Canada Eastern count as the same), a
   confirmation names both and asks them to confirm. It never blocks: they can keep any zone,
   since an agent may be travelling or work to another region's hours.
   ============================================================ */
export function WorkWeekSection({ week, onChange }: { week: WorkWeek; onChange: (w: WorkWeek) => void }) {
  /* The zone being chosen while the section is open; null when it is shut. */
  const [draft, setDraft] = useState<string | null>(null);
  /* Every zone, built once: the named ones first, then the rest of the world (typed to find). */
  const zones = useMemo(() => zoneOptions(), []);
  const [ask, setAsk] = useState<{ device: string } | null>(null);

  const commit = (tz: string) => { onChange({ ...week, tz }); setDraft(null); setAsk(null); };
  const save = () => {
    if (draft === null) return;
    const device = deviceTz();
    const differs = !!device && tzOffsetMin(device) !== tzOffsetMin(draft);
    if (draft !== week.tz && differs) setAsk({ device });
    else commit(draft);
  };

  return (
    <Section>
      <SectionHeader title="Time zone" desc="Your availability and bookings are shown in this time zone."
        actions={draft !== null ? (
          <Stack row gap={3}>
            <Button kind="dangerSoft" size="sm" icon="delete" onClick={() => setDraft(null)}>Discard Changes</Button>
            <Button kind="primary" size="sm" icon="check" disabled={draft === week.tz} onClick={save}>Save Changes</Button>
          </Stack>
        ) : <Button kind="ghost" size="sm" icon="edit" label="Edit time zone" onClick={() => setDraft(week.tz)} />} />
      {draft !== null ? (
        <Form>
          <FormGrid>
            {/* Type to find a zone by name, city or offset, or scroll (Maryam 20 Nov 2026). */}
            <Field label="Time zone"><SearchDropdown label="Time zone" value={draft} onChange={setDraft} options={zones}
              placeholder="Type a city, region, or UTC offset" empty="No time zone matches. Try a city name." /></Field>
          </FormGrid>
        </Form>
      ) : (
        <KV rows={[["Time zone", tzLabel(week.tz)]]} />
      )}
      {ask && draft !== null && (
        <Confirm icon="time" title="Confirm your time zone"
          desc={<>Your device is set to <b>{tzLabel(ask.device)}</b>. Your availability and every booking will follow <b>{tzLabel(draft)}</b>. Continue if that is the time zone you work in.</>}
          ok="Keep This Time Zone" onCancel={() => setAsk(null)} onOk={() => commit(draft)} />
      )}
    </Section>
  );
}
