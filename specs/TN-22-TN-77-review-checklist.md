# TN-22 / TN-77: review checklist (Phase 0)

For Maryam to confirm each change against the developer's gap analysis. 14 Dec 2026.

Preview: `http://localhost:3100`. The ⋮ prototype menu is at the bottom right of the Super Admin
portal. When you're done, set "Preview permissions as" back to **Super Admin**.

**Columns:** *Gap* = the ID in the developer's document. *What needed to change* = the problem
the developer raised. *What changed* = what the design now does. *See it* = where to look.

---

## Part A. Dashboard: `localhost:3100/admin/`

| # | Gap | What needed to change | What changed | See it | Code | ✓ |
|---|---|---|---|---|---|---|
| 1 | D-22 | The ticket says the time the figures were taken is shown; the design didn't show it | Removed (Maryam, 15 Dec 2026): no "last updated" time on the dashboard; ticket to drop it | — | — | ☐ |
| 2 | D-19, D-29e | From/To had a clear (×) giving "Any", and a From later than To was accepted with no message | **One date range field** with one calendar: pick the start, then the end; can't run backwards. On the dashboard the date range and the period dropdown are both removed; list pages keep the single range field | Click the date field | `Dashboard.tsx:145`, `DateFilter.tsx:25` | ☐ |
| 3 | D-15, D-39 | "Needs your attention" is required by the ticket but was missing; the directory had no filter to link to | Panel is back with three cards: Overdue recommendations, Pending invitations, Agents not yet bookable. Only cards with a count show. Each opens All Users or Interviews already filtered | First panel; click a row | `Dashboard.tsx:156`, `Users.tsx:53` | ☐ |
| 4 | D-01 | Ticket counts cohort leaders; the design has no tile | Nothing to change: cohorts aren't in Phase 0. The ticket should drop it | — | — | ☐ |
| 5 | D-02 | Courses tile in the design, not in the ticket | Kept, split into **Live courses** and **Draft courses** | Platform at a glance | `Dashboard.tsx:170` | ☐ |
| 6 | D-03 | Earnings tile is money data inside a population panel | Earnings tile **removed** | Platform at a glance | `Dashboard.tsx:170` | ☐ |
| 7 | D-04 | Sublabels undefined ("of 26 accounts" vs 25, "listed & bookable") | One pattern: figure = total, sub-line = the part that matters: 47 · "39 active", 26 · "25 active", 9 · "5 bookable", 11 · "All admins in the platform" | Platform at a glance | `Dashboard.tsx:170` | ☐ |
| 8 | D-05 | Platform Users chart: in scope? what does it count? | Kept. It counts **new sign-ups**; the panel description says so | Platform Users | `Dashboard.tsx` | ☐ |
| 9 | D-20 | Chart chips (Weekly / Monthly / Yearly) contradict the page period | Each chart has its own **Weekly / Monthly / Yearly**: 7 days of this week / Jan–Dec 2026 / last 10 years (only 2026 has data, earlier years blank) | Platform Users and Interviews charts | `Charts.tsx:22` | ☐ |
| 10 | D-06 | Design said **Inactive**; the app has no such status | Legend reads **Invited** | Users by status | `Dashboard.tsx:193` | ☐ |
| 11 | D-07, D-08, D-31–D-36 | Money panels showed figures the app doesn't have (course payments, paid, payouts due, funds held, refunded); Funds held differed between two panels; 12% undefined | **Your call:** only **Platform earnings** = Platform fees (monthly fee per talent agent) + Commission (TalentNext's share of each interview fee). Money at a glance, Payouts rings, Course payments and the 12% chip are gone | Platform earnings | `Dashboard.tsx:204` | ☐ |
| 12 | D-09 | % chip and sparkline undefined | % is the **share of all candidates**, "54% of candidates" under the number (no green growth chip). Sparkline stays as artwork, flagged | Candidates by Track | `Dashboard.tsx` | ☐ |
| 13 | D-11 | "This week" vs the selector; "reports" vs "recommendations"; fixed "24h" | Word is **Recommendation**; tile reads "Submitted on time · Recommendations within {deadline} hours", using the Settings value | Interviews panel | `Dashboard.tsx:256` | ☐ |
| 14 | D-12 | "362 interviews this month" vs "7 booked" looks wrong | Tiles are the **pipeline now** ("Upcoming interviews", "Awaiting recommendation", "Submitted on time"); the chart is the **volume over time** | Interviews panel | `Dashboard.tsx:250` | ☐ |
| 15 | D-13 | Cohort health required by the ticket, absent in design | Nothing to change: cohorts aren't in Phase 0 | — | — | ☐ |
| 16 | D-14 | "Level changes this period" required; not designed | New panel: Promoted · Moved down · Reviewer overrides · Admin overrides, with a link to the Levelling Log | Last panel | `Dashboard.tsx:266` | ☐ |
| 17 | D-16, D-17, D-18, D-37, D-38 | Agent standing: list rules, no "Starting score" marker, name not a link, Agent Score undefined | **Your call:** Agent standing **hidden** until the Agent Score is defined. Marker and link are prepared for when it returns | No longer on the page | `Dashboard.tsx:35` | ☐ |
| 18 | D-27 | Greeting not in the ticket | Already built; rule written down for BA (morning before 12, afternoon until 17, evening after) | Page heading | — | ☐ |

## Part B. Dashboard states (⋮ prototype menu)

| # | Gap | What needed to change | What changed | See it | Code | ✓ |
|---|---|---|---|---|---|---|
| 19 | D-24 | No loading state designed | Skeleton per panel; heading stays | ⋮ → Dashboard panels → **Loading** | `PanelState.tsx:20` | ☐ |
| 20 | D-23 | "Figures unavailable" state not designed | Panel body becomes "This section couldn't load." + Try Again (that panel only) | ⋮ → Dashboard panels → **Unavailable** | `PanelState.tsx:28` | ☐ |
| 21 | D-28 | Zero data not designed | Zeros, flat charts, empty status bar, flat line instead of sparkline | ⋮ → Dashboard panels → **No data yet** | `Dashboard.tsx` | ☐ |
| 22 | D-26 | Only the Super Admin view existed | A panel without its permission isn't drawn; the rest reflows | ⋮ → Preview permissions as → **Reviewer** or **Admin** | `lib/preview-role.ts:13` | ☐ |
| 23 | D-25 | Empty dashboard (no panels) needs copy and design | "No dashboard sections available" + one line | ⋮ → Preview permissions as → **Dashboard: View only** | `PanelState.tsx:38` | ☐ |

## Part C. Settings: `localhost:3100/admin/settings/platform/`

| # | Gap | What needed to change | What changed | See it | Code | ✓ |
|---|---|---|---|---|---|---|
| 24 | S-05 | Minimum payout in the ticket, missing in the design | Removed (15 Dec 2026): the group is now Finance Settings, platform fee only | Finance Settings group | `System.tsx:351` | ☐ |
| 25 | S-07 | "Report" vs "Recommendation" deadline; group text mentioned rebooking (cut in Phase 0) | Label is "Recommendation deadline"; description now only covers the recommendation clock | Interviews group | `System.tsx:239` | ☐ |
| 26 | S-11 | Holiday delete had no confirmation | "Delete {holiday}?" dialog | Working days → row ⋮ → Delete | `System.tsx:464` | ☐ |
| 27 | S-22 | 101-character holiday names accepted and push the table columns out | Limit 100, count shows from 80, long names wrap inside the row | Add Holiday → type a long name | `System.tsx:481`, `System.tsx:457` | ☐ |
| 28 | S-14 | No success feedback after save, add, rename or delete | A success message after every one ("Sessions settings updated", "Department renamed", "Holiday deleted") | Edit any group or department | `System.tsx:425` | ☐ |
| 29 | S-26 | Empty departments state not designed | Bordered block: "No departments yet. Add one before inviting internal users." + Add Department | Shows when every department is deleted | `System.tsx:407` | ☐ |
| 30 | S-12, S-28 | Password or email code? No attempt limit, expiry, resend or failure messages | Email code only. Valid 10 min, resend after 30 s, "Incorrect code. 2 attempts remaining.", third wrong code → "You've been signed out" + Log In Again | Money → Edit → change → Save → reason → Continue → enter **000000** three times | `Confirm.tsx:19`, `:85`, `:59` | ☐ |
| 31 | S-24 | Read-only view (Settings: View only) not designed | No Edit, Add, row menu or bulk bar; "You have view-only access to these settings." | ⋮ → Preview permissions as → **Reviewer** | `System.tsx:247` | ☐ |
| 32 | S-25 | Money read-only (no Change fee) not designed | Money alone has no Edit; other groups still editable | ⋮ → Preview permissions as → **Admin** | `System.tsx:247` | ☐ |
| 33 | S-27 | Concurrent edit needs a message | Second save refused: "{Group} was updated by someone else while you were editing. Review the latest values and try again." | ⋮ → **Simulate a concurrent Settings edit**, then save a group | `System.tsx:250` | ☐ |

## Part D. Shared across the portal

| # | Gap | What needed to change | What changed | See it | Code | ✓ |
|---|---|---|---|---|---|---|
| 34 | D-19 | (Same rule as #2, on every list page) | The single date range field replaces From/To on Interviews, Recordings, Levelling Log and every Finance page ("All dates" when empty) | Any list with From/To | `Finance.tsx:82`, `Interviews.tsx:67`, `Levelling.tsx:84` | ☐ |
| 35 | D-29c | Calendars didn't close on Escape | Every date picker closes on Escape | Open a calendar, press Esc | `DateFilter.tsx:64` | ☐ |
| 36 | D-29d | Log-out dialog had no title for screen readers; focus didn't move into it | Every dialog is named by its title; focus moves in and back | Open Log out: focus lands on Cancel | `Overlay.tsx:21`, `Dialog.tsx:19` | ☐ |
| 37 | D-29b | Collapsed rail icons and Log out had no accessible label | Each has a name for screen readers (not visible on screen) | — | `AppShell.tsx:72` | ☐ |

---

## Part E. Still to change (not done in this round)

### E1. Waiting on BA (ticket edits; the design already shows the answer)

| Gap | What needs to change | Design's answer |
|---|---|---|
| D-01, D-13, D-30 | Remove cohort leaders and Cohort health from TN-22 | Not in Phase 0 |
| D-02, D-04, D-05, D-25, D-27 | Add Courses cells, sublabel definitions, Platform Users meaning, empty-state copy, greeting rule | See rows 5, 7, 8, 23, 18 |
| D-07, D-08 | Rewrite "Revenue by line" and "Payouts due" | Platform earnings only (row 11) |
| D-10 | Which track counts | Recommend: the current approved level's track |
| D-11, S-07 | Use "Recommendation"; drop "this week" | Row 13 |
| D-19, D-20 | Allow custom From/To; chip rule | Rows 2, 9 |
| D-21 | Define "This week" | Recommend: Monday–Sunday, admin's time zone |
| D-40 | Staff: View permission | Recommend: use Users: View |
| D-41 | Who counts as staff | Recommend: anyone with an internal role |
| S-01, S-02 | Settings group list; add Exports | Five groups; Exports hidden (15 Dec 2026) |
| S-06 | Platform fee vs TN-142 | Keep the monthly platform fee; list both in the ticket |
| S-08 | Which ticket owns Login & Security | Stays as Settings tab 2 |
| S-09, S-10, S-13 | Edit → Cancel/Save; departments and holidays apply at once; design copy | Design wins |
| S-12 | Re-authentication method | Email code (row 30) |
| S-15 | Remove the impossible run-day error | Remove |
| S-16–S-23 | Message copy | Design wins for all |

### E2. Waiting on Product (scope)

| Gap | Decision needed | Design's recommendation |
|---|---|---|
| D-37 | What the Agent Score is before quarterly reviews exist | The average of candidate ratings, one decimal. Agent standing stays hidden until decided |
| D-38 | Should invite set a starting score again, with one decimal? | Yes, 1.0–5.0 |
| S-04, S-33 | Tal question limit | Story 15.5, not TN-77 |
| S-31 | Staff idle sign-out | Its own story |
| S-32 | Recommendation deadline range | Align the app to 1–168 hours |
| S-34, S-35 | Payout settings and the holiday calendar have no effect yet | Store them now; they take effect with the payout story |
| S-36, S-38 | Shared audit log | Its own story |
| S-37 | Re-authentication build | Its own story |
| S-39 | Invitation validity: 7 days (ticket) vs 5 (app) | Correct the ticket to the app, unless Product wants 7 |

### E3. Design follow-ups still open

| What | Why it's open |
|---|---|
| Dashboard heading wraps to three lines at 1024px | The From, To and period controls take the room. This was already the case before this round; it needs a header layout decision |
| Candidates by Track sparklines | Artwork from Phase 1, plots nothing defined (D-09) |
| Platform fee is $0 in Settings | The Platform fees row reads "No platform fee set yet" until a value is set |

### E4. Phase 1 (`tn-admin-portal.html`), not touched

Rows 1–3, 5–10, 12–16 and 19–37 are to be ported to Phase 1 later. The exact Phase 1 function for
each is in `TN-22-TN-77-design-response.md`, Part 3. Rows 11 and 17 (money panels, Agent
standing) are **Phase 0 only**.
