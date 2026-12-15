# Design response: TN-22 (Dashboard) and TN-77 (Platform Settings) gap analysis

Response to the gap analysis of 14 Dec 2026. Owner: Maryam Naz (design). Answered 14 Dec 2026.

**How to read this**

- **Decision** filled in = design has decided, and the Phase 0 design now shows it.
- **Recommendation only** = the row is BA or Product's to decide. Design's view is given; the
  Decision is theirs.
- "Already in Phase 0" = the design already matched before this round; no change.
- Every change is on the `phase-0` branch. Where a state needs the prototype menu (⋮, bottom
  right, Super Admin portal), the row says so.

**What the prototype menu now does on the Super Admin portal**

| Control | Use it to see |
|---|---|
| Preview permissions as | Super Admin / Admin (no Finance, no Change fee) / Reviewer (Settings view only) / Dashboard: View only. Panels and Settings controls follow (D-25, D-26, S-24, S-25). |
| Dashboard panels | With figures / Loading / Unavailable / No data yet (D-23, D-24, D-28). |
| Simulate a concurrent Settings edit | The next Settings save is refused as if someone else saved first (S-27). |
| Security code | Enter **000000** to play a wrong code; any other six digits pass (S-28). |

---

# Part 1: TN-22 Dashboard

## 1.1 Panels

| ID | Decision | Owner of next step |
|---|---|---|
| D-01 | Already in Phase 0: no cohort leaders tile (cohorts cut, G8). Remove from the ticket. | BA |
| D-02 | Courses stay, as two cells: **Live courses** ("open to candidates") and **Draft courses** ("not yet published"). Permission: Courses: View. | BA: add to ticket |
| D-03 | Earnings tile **removed** from Platform at a glance. Money lives only in the Platform earnings panel (Finance: View). | BA |
| D-04 | One pattern for every cell: the figure is the **total**, the sub-line the meaningful part of it. Total users 47 · "39 active". Candidates 26 · "25 active". Talent agents 9 · "5 bookable" (bookable = passes **every listing requirement**). Internal users 11 · "All admins in the platform". Live courses · "Open for enrolment". Draft courses · "Not yet published". | BA: copy into ticket |
| D-05 | In scope. It counts **new accounts created** per bucket (sign-ups), not totals. Description on the panel says so. | BA: add to ticket |
| D-06 | **Invited**, not "Inactive". Design changed. | Done |
| D-07 | **Replaced** (Maryam): Phase 0 shows only **Platform earnings** = what TalentNext earns from talent agents: the **platform fee** (the flat monthly fee each agent pays, Settings → Money) and the **commission** (TalentNext's share of each interview fee). No % change chip and no sparklines until there is a prior period to compare. Course payments are gone (D-31). | BA: rewrite "Revenue by line" |
| D-08 | **Removed** in Phase 0 (no payout record exists, D-32/D-33). The ticket's "Payouts due" waits for the payout story. | Product |
| D-09 | The % is **share of all candidates** (shown as "54% of candidates" under the number); the chip no longer looks like a trend. The sparkline is decoration from Phase 1 and plots nothing defined; it stays as artwork for now, flagged. | BA |
| D-10 | Recommendation only: the **current approved level's track** (from levelling), not the quiz track, because the quiz is preliminary. Panel description reads "Each candidate's current approved track." | BA to confirm |
| D-11 | One word: **Recommendation** (design and ticket). "This week" removed from the panel. The on-time tile reads "Submitted on time · Recommendations within {deadline} hours", where {deadline} is the Settings value, not a fixed 24. | BA: update ticket |
| D-12 | Gated **per part**: the three tiles and the chart are all Interviews: View (Booking mix is the chart's two series, not its own panel). The 362 vs 7 inconsistency is resolved by meaning: the tiles are the **pipeline now** ("Upcoming interviews", "Awaiting recommendation", "Submitted on time"), the chart is the **volume over time**. | BA: update ticket |
| D-13 | Already in Phase 0: removed. | BA |
| D-14 | **Designed:** "Level changes" panel, four cells: Moved up · Moved down · Reviewer overrides · Admin overrides, link to the Levelling Log. Levelling: View. | Dev |
| D-15 | **Designed:** "Needs your attention" is back, three cards: Overdue recommendations (→ All Interviews), Pending invitations (→ All Users filtered to Invitation pending), Agents not yet bookable (→ All Users, Talent Agent, Not listed). A card shows only when its count is above zero; with none, no panel. | Dev |
| D-16 | **Agent standing is hidden in Phase 0** (Maryam) until the Agent Score is defined (D-37). It returns by one flag (`STANDING_ON`). | Product (D-37) |
| D-17 | Hidden with D-16. When it returns the marker reads "Starting score" (already prepared). | — |
| D-18 | Hidden with D-16. When it returns the name is a real link (already prepared). | — |

## 1.2 Page behaviour

| ID | Decision | Owner of next step |
|---|---|---|
| D-19 | **Custom range allowed, in ONE field** (Maryam): click the field, pick the start, then the end, in one calendar. A range can't run backwards (a click before the start becomes the new start). On the DASHBOARD the date range and the period dropdown are both removed (Maryam 15 Dec 2026): figures read the current month, each chart keeps its own filter. Ticket should drop the dashboard date selector. No maximum range in Phase 0. The same single field replaces every From / To pair on the list pages. | BA: add to ticket |
| D-20 | **Each chart has its own Weekly / Monthly / Yearly filter**, independent of the page date range (Maryam, as agreed with the developer): Weekly = the 7 days of the current week; Monthly = Jan–Dec of the current year; Yearly = the last 10 years. Live since 2026, so only 2026 has data; earlier years are blank, not zero. | BA: add to ticket |
| D-21 | Recommendation only: Monday to Sunday, in the admin's time zone (the account's time zone, else the browser's). | BA to confirm |
| D-22 | **Not shown (Maryam, 15 Dec 2026):** the dashboard carries no "last updated" time. Ticket should drop the requirement. | BA: update ticket |
| D-23 | **Designed:** the panel keeps its heading; its body becomes "This section couldn't load." with a Try Again that reloads that panel only. See it: ⋮ → Dashboard panels → Unavailable. | Dev |
| D-24 | **Designed:** a skeleton per panel, shaped to its content, heading live. See it: ⋮ → Loading. | Dev |
| D-25 | **Designed, with copy:** "No dashboard sections available" / "Your role doesn't include access to any dashboard data. Contact a Super Admin if you need it." The date controls are hidden in this state. See it: ⋮ → Preview permissions as → Dashboard: View only. | BA: copy into ticket |
| D-26 | **Designed:** a panel or cell without its permission is not drawn; the figure grid reflows to the cells left. See it: ⋮ → Preview permissions as Admin / Reviewer. | Dev |
| D-27 | Already built. Rule: before 12:00 "Good morning", 12:00–16:59 "Good afternoon", from 17:00 "Good evening", by the browser's clock. | BA: add to ticket |
| D-28 | **Designed:** zeros everywhere, charts flat at zero, empty status bar, sparkline replaced by a flat line. See it: ⋮ → No data yet. | Dev |

## 1.3 Walkthrough issues

| ID | Decision |
|---|---|
| D-29a | Not a bug: the Super Admin portal is desktop-only (G10). |
| D-29b | Fixed: rail items and Log out carry an accessible name (and the hover label) when the rail is collapsed. |
| D-29c | Fixed: every date picker closes on Escape. The period dropdown already handled Escape and arrow keys in the current build. |
| D-29d | Fixed: every confirmation dialog is named by its title, focus moves into it on open and returns on close. |
| D-29e | Fixed: see D-19. |

## 1.4 Data the application does not have yet

| ID | Decision / recommendation |
|---|---|
| D-30 | Decision: removed (cohorts are not in Phase 0). |
| D-31 | Decision: removed from the Phase 0 dashboard. |
| D-32 | Decision: removed from the Phase 0 dashboard. |
| D-33 | Decision: removed from the Phase 0 dashboard. |
| D-34 | Decision: removed from the Phase 0 dashboard ("Funds held" is not shown). |
| D-35 | Decision: shown as **Commission** (calculated per interview from the agent's commission %), next to **Platform fees**. Labelled as earnings, never "moved to TalentNext". |
| D-36 | Decision: removed. |
| D-37 | Recommendation only: until the quarterly review exists, Agent Score = the average of candidates' 1–5 ratings, one decimal. Agent standing stays hidden until this is decided. **Product** |
| D-38 | Recommendation only: invite sets a starting score again (one decimal, 1.0–5.0), used until the first calculated score. **Product** |
| D-39 | Decision: done in design. All Users now opens pre-filtered from a link (`?role=agent&agstate=notlisted`, `?status=invpending`). |
| D-40 | Recommendation only: use **Users: View** for the staff count and invitations; don't add Staff: View. **BA** |
| D-41 | Recommendation only: staff = anyone holding an internal role (Reviewer, Supervisor, Manager of Agents, Admin, Super Admin). The design labels this "Internal users". **BA** |

---

# Part 2: TN-77 Platform Settings

Phase 0's Settings has **two tabs**: Platform and Login & Security.

## 2.1 Groups and values

| ID | Decision | Owner of next step |
|---|---|---|
| S-01 | Phase 0 list: **Departments, Sessions, Exports, Interviews, Money, Working days.** | BA |
| S-02 | **Exports is hidden in Phase 0** (Maryam, 15 Dec 2026). The row limit stays at its 50,000 default and is not editable; the ticket does not need the group. | BA: no change |
| S-03 | Already in Phase 0: no Cohorts group. | BA |
| S-04 | Not in Phase 0 (no Tal chat, G2). Move to story 15.5. | Product |
| S-05 | **Not shown (Maryam, 15 Dec 2026):** the group is now **Finance Settings** and holds the platform fee only. Payout release delay, payout run day and minimum payout are off the screen; ticket should drop them. | BA: update ticket |
| S-06 | **Keep** the platform fee (Maryam 11 Nov 2026): one flat **monthly** fee each talent agent pays, 0–500, not part of any interview price. It is a different thing from TN-142's per-agent interview fee; the ticket should list both. | BA: reconcile with TN-142 |
| S-07 | **Recommendation** deadline (one word product-wide, see D-11). | BA |
| S-08 | Login & Security stays as Settings' second tab in Phase 0. Which ticket owns it is BA's call. | BA |

## 2.2 How saving works

| ID | Decision | Owner of next step |
|---|---|---|
| S-09 | Design wins: values read-only with Edit → Cancel / Save. | BA: update ticket |
| S-10 | Design wins: departments and holidays apply **immediately** from their own dialog, each with a success message. No staged group Save. | BA: update ticket |
| S-11 | **Working days is hidden in Phase 0** (Maryam, 15 Dec 2026), so there is no holiday to delete. The "Delete {holiday}?" confirmation stays built for when it returns. | BA: update ticket |
| S-12 | **Email security code**, not a password. Rules: valid 10 minutes; resend after 30 seconds (a new code voids the old); a wrong code says "Incorrect code. {n} attempts remaining."; the third wrong code signs out with nothing saved ("Too many incorrect codes…", Log In Again). Same on every step-up action. | BA: update ticket |
| S-13 | Design copy wins. | BA |
| S-14 | **Designed:** a success toast after every save, add, rename and delete ("Sessions settings updated", "Department renamed", "Holiday deleted"). | Dev |
| S-15 | Remove the error from the ticket (a run day is always selected). | BA |

## 2.3 Messages

**Design wins for all, S-16 to S-23.** One change on S-22: the holiday name is limited to
**100 characters**, a count shows from 80, and a long name wraps inside its cell instead of pushing
the columns out.

## 2.4 States the design did not show

| ID | Decision |
|---|---|
| S-24 | **Designed:** with Settings: View only, every value shows with no Edit, Add, row menu or bulk bar (not drawn, never greyed), and one line under the tabs: "You have view-only access to these settings." |
| S-25 | **Designed:** without Change fee, Money alone has no Edit: "Money settings need the Change fee permission. You can edit everything else." |
| S-26 | **Designed:** empty Departments is a bordered block: "No departments yet. Add one before inviting internal users." + "Add Department". |
| S-27 | **Designed:** the second Save is refused, the group leaves edit mode with the current values, and a warning says: "{Group} was updated by someone else while you were editing. Review the latest values and try again." |
| S-28 | **Designed:** see S-12. The wrong-code state and the "You've been signed out" dialog (one button, Go To Log In). |
| S-29 | No change. |

## 2.5 Settings with nothing to use them yet

All recommendation only, for **Product**:

| ID | Recommendation |
|---|---|
| S-30 | Removed already. |
| S-31 | Its own story (idle sign-out is shared work for every portal). |
| S-32 | Align the app to the ticket: 1–168 hours. |
| S-33 | Story 15.5, not TN-77. |
| S-34 | Store them in TN-77; they take effect with the payout story. |
| S-35 | Same as S-34. |
| S-36 | The shared audit log is its own story; TN-77 writes to it once it exists. |
| S-37 | Its own story (step-up is used by Settings, Catalogue, Roles, Finance). |
| S-38 | Not needed: S-10 keeps departments immediate. Audit entries come with S-36. |
| S-39 | Correct the ticket to the app's link lifetime, unless Product wants 7 days; the design shows whatever the setting is. |

---

# Part 3: Phase 1 carry-over

Phase 1 (`tn-admin-portal.html` and `design-system/`) was **not changed** this round. When it is,
these are the ports; each Phase 0 file is the reference for the exact behaviour and copy.

| Item | Phase 0 reference | Phase 1 place to change |
|---|---|---|
| Users by status reads Invited (D-06) | `components/admin/Dashboard.tsx` | `homeOverview`, the `.ubs-leg` legend |
| "Recommendation" wording; deadline from the setting (D-11, S-07) | `Dashboard.tsx`, `System.tsx` | `homeOverview` Interviews stats; `SET_GROUPS.interviews` |
| Interview tiles = pipeline, chart = volume (D-12) | `Dashboard.tsx` | `homeOverview` `iv-stats` descriptions |
| Needs your attention rows (D-15) | `Dashboard.tsx` | `ATTN_EXTRA_ON = true` + the directory pre-filter (`users/users?status=` / `agstate=`) |
| Level changes panel (D-14) | `Dashboard.tsx` | `homeOverview`: un-hide the Level changes block |
| Agent standing: "Starting score" marker, real link (D-17, D-18) | `Dashboard.tsx` (inside `STANDING_ON`) | `homeOverview` Agent standing table |
| No "last updated" time (D-22) | `Dashboard.tsx` | nothing: `asAt` stays unprinted |
| Chart filter Weekly / Monthly / Yearly with blank years (D-20) | `components/admin/Charts.tsx` | `lineChart` / `barChart` + `gper:` handler |
| Panel loading / unavailable / empty (D-23–D-25, D-28) | `components/admin/PanelState.tsx` | new admin-local helper around each `homeOverview` band |
| Permission-gated panels reflow (D-26) | `lib/preview-role.ts`, `Dashboard.tsx` | `homeOverview` per-band permission check |
| One-field date range on every toolbar (D-19, D-29e) | `components/ui/DateFilter.tsx` `DateRangeFilter` | replace each `filterDate` From/To pair with one range field |
| Pickers close on Escape (D-29c) | `DateFilter.tsx` | `.fdate` / `.fdd` key handler |
| Dialog named by title, focus in and back (D-29d) | `components/ui/Overlay.tsx`, `Confirm.tsx`, `Dialog.tsx` | `askConfirm` / `.conf` render |
| Rail accessible names (D-29b) | `components/shell/AppShell.tsx` | `.sn-item` render (`aria-label`) |
| Step-up rules and failure states (S-12, S-28) | `components/ui/Confirm.tsx` (`STEPUP`) | `askConfirm({stepup})` + the router's six-digit check |
| Minimum payout (S-05) | `System.tsx` `Money` | `settingsPlatform` Money group + `SETTINGS.minPayout` |
| Holiday delete confirmation (S-11) | `System.tsx` `WorkingDays` | `holApply` delete path |
| Success toasts on department changes (S-14) | `System.tsx` `Departments` | `deptApply` |
| Read-only Settings, Money read-only (S-24, S-25) | `System.tsx` `useSettingsPerms` | `settingsPlatform` Edit / Add buttons |
| Empty departments block (S-26) | `System.tsx` | `settingsPlatform` Departments |
| Concurrent edit message (S-27) | `System.tsx` `useConcurrent` | `settingsPlatform` save path |
| Holiday name 100 characters, wraps (S-22) | `System.tsx` `HolidaySheet` | holiday sheet field + table cell |

**Phase 0 only, not for Phase 1:** the Platform earnings panel replacing the money panels, and
hiding Agent standing. Phase 1 keeps its payouts and course money; revisit when Phase 1's money
scope is set.
