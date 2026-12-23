# Project-Wide Responsive UI Audit & Optimization Report

TalentNext prototypes, 23 December 2026

## 1. Executive Summary

All four portals now hold their layout at every required screen size, with no sideways page scroll, no clipped controls and no script errors in the final checks. 44 issues were found and corrected. 13 items remain, most of them design decisions or accepted behaviour; colour contrast is the important one.

| | |
|---|---|
| Project | TalentNext |
| Portals | Candidate, Cohort Leader, Talent Agent, Super Admin |
| Screens tested | 491 (Candidate 283, Cohort Leader 14, Talent Agent 49, Super Admin 145), counting each journey stage and record type |
| States tested | 1,201 menus, dialogs, forms, filters and tabs |
| Desktop | 1920×1080, 1440×900, 1366×768, 1280×800 |
| Tablet | 1024×768, 768×1024 |
| Mobile | 430×932, 390×844, 375×812, 360×800 |
| In-between widths | 1200, 1199, 900, 899, 700, 600, 599 (distinct screens) |
| Issues found | 57 |
| Corrected | 44 |
| Outstanding | 13 |

**How it was tested.** Every screen was drawn in Chrome at all ten sizes and measured for overflow, overlap, clipping, squeezed text, small touch areas and missing data. Each distinct screen was also looked at by eye at 1920, 1440, 768 and 390px; the other sizes relied on the measurements plus spot checks. States were measured at 1280, 768 and 390px.

**Not covered.** The older frozen prototypes, the Phase 0 copy, `tn-new-portal.html` and `tn-employer-report.html`.

## 2. UI Issues & Corrections

"Shared" means the fix was made once in the design system and applies to every portal that uses the component.

| Portal | Screen / Module | UI Element | Identified Issue | Implemented Correction | Status |
|---|---|---|---|---|---|
| Shared | All portals, any page with figure cells | Four-figure row (`.stats`) | Column count followed the page width, so narrow columns squeezed titles or left a 3 + 1 row | Row picks 4, 2 or 1 columns from its own width; figure stays centred on the right | Fixed and Verified |
| Shared | All portals, profile and detail pages | Fact grid (`.facts`) | On tablets eight facts ran 5 + 3 and left a grey block two cells wide | Two across on phones, four from 600px, last fact fills its row | Fixed and Verified |
| Shared | All portals | App bar | Wordmark and account controls shrank when the page name was long | Only the page name gives way, with an ellipsis | Fixed and Verified |
| Shared | Dashboards, Cohort, Interviews | Date or timer in a black card heading | Wrapped to a second line but stayed right-aligned | Starts at the left when it wraps | Fixed and Verified |
| Shared | Cohort, Course Progress, Interviews | Floating rating pill | Covered the last content on the page | Page bottom padding clears it | Fixed and Verified |
| Shared | Interview transcript | Marked-scene row | Collided with another component's class and lost its columns and padding | Row layout restored | Fixed and Verified |
| Shared | Live calls | Call screen on phones | Did not fill the phone, controls sat mid-screen, odd participant tile left a gap | Fills the frame, controls last, odd tile spans the row | Fixed and Verified |
| Shared | Forms in dialogs | Dropdown and date popups | Opened past the dialog edge or over the footer buttons | Lie in the form's flow on phones and in long forms | Fixed and Verified |
| Shared | Forms in dialogs | Footer buttons | Labels wrapped to two lines in narrow dialogs | Buttons size to their label on one line | Fixed and Verified |
| Shared | Profile pages in edit mode | Discard / Save beside a section heading | Crushed the heading on phones | Actions take their own line | Fixed and Verified |
| Shared | All portals | Quiet heading actions | Sat adrift from the heading below 900px | Left-aligned in a row on phones, right of the heading on tablets | Fixed and Verified |
| Shared | All portals | Small icon and text controls | Touch areas under 24px: disclosure rows, password eye, back arrow, links in lists, Mark all read | Touch area raised to at least 24px without changing the drawing | Fixed and Verified |
| Shared | Interviews, Earnings | Booking row (`.bk-row`) | Day column squeezed the booking on phones | Day sits above the booking | Fixed and Verified |
| Shared | Empty states, cards, chapters | Icon and chip spacing | Icon touched its text; Default chip and growth-area flag had no gap | Spacing restored from the scale | Fixed and Verified |
| Candidate | Choose an agent, Interviews | Agents table, 900 to 1199px | Name, chips and price crushed into narrow columns | Skill chips take a line under the person | Fixed and Verified |
| Candidate | Choose an agent, Interviews | Agent card on phones | Experience, price and Book on two loose rows | One row | Fixed and Verified |
| Candidate | My Level, Report | Level position in the black card | Pushed the level name on phones | Sits under the level | Fixed and Verified |
| Candidate | Dashboard | Three progress figures | Icon and text collided at narrow and mid widths | Icon stacks above the text | Fixed and Verified |
| Candidate | Payment, Course Enrollment | Course facts in the black card | Cells three lines deep at 900 to 1099px; label over its chip at 360px | Two by two there, one column under 400px | Fixed and Verified |
| Candidate | Payments | Transaction row on phones | Amount and receipt out of place, divider short | Row re-placed, divider full width | Fixed and Verified |
| Talent Agent | Interview | Page summary and heading | Printed "undefined" for a booking request | Request records read as upcoming | Fixed and Verified |
| Talent Agent | Availability, Daily view | Day name | Printed "undefined" after changing day | Day name derived from the date | Fixed and Verified |
| Talent Agent | Availability, Add a slot | Time menus | Opened outside the frame on phones | Open in the form's flow, fields stay top-aligned | Fixed and Verified |
| Talent Agent | Earnings, Interviews | Text-link action in a row | Squeezed the row's text on phones | Moves under the text | Fixed and Verified |
| Talent Agent | Past interview | The recording section | Heading and content squeezed side by side | Stacked at every width | Fixed and Verified |
| Super Admin | Candidate detail | Industry and Aspiration | Printed "undefined" for some candidates | Falls back to the stored value correctly | Fixed and Verified |
| Super Admin | Agents table | Interviews count | Printed "undefined" for newly invited agents | Shows 0 | Fixed and Verified |
| Super Admin | Notifications | List row | Icon in a box and a stray unread dot, unlike the other portals | Uses the shared bare-icon treatment | Fixed and Verified |
| Super Admin | Cohort Leader detail | Cohorts led table | Still showed the retired Track column | Column removed | Fixed and Verified |
| Super Admin | Dashboard | Charts on phones | Axis text unreadable when scaled down | Chart keeps its size and scrolls sideways in its own box | Fixed and Verified |
| Super Admin | Dashboard | Earnings and Payouts cards | Side by side too early, figures cramped | Stacked up to 1199px | Fixed and Verified |
| Super Admin | Dashboard | Interviews figures | Three columns too narrow below 900px | One column | Fixed and Verified |
| Super Admin | All list pages | Heading actions | Buttons broke across rows on phones and tablets | Kept in one row | Fixed and Verified |
| Super Admin | All list pages | Filter row on phones | Filters different widths; calendars opened off-screen | Two equal columns, calendars stay in the frame | Fixed and Verified |
| Super Admin | Recordings | Long filter value on phones | Text ran under the next filter and hid the arrow | Truncates with an ellipsis, arrow always visible | Fixed and Verified |
| Super Admin | All list pages | Long filter menus | Ran past the bottom of the screen | Capped height with its own scroll | Fixed and Verified |
| Super Admin | All list pages | Active tab on phones | Could be scrolled out of view | Scrolls into view when the page draws | Fixed and Verified |
| Super Admin | Create and edit forms | Right-hand form panel | Too narrow to use between 600 and 859px | Uses the full frame below 860px | Fixed and Verified |
| Super Admin | Candidate, agent and leader detail | Name row with role switcher | Name crushed on phones | Role switcher takes its own line | Fixed and Verified |
| Super Admin | Compliance, Vetting, Refunds | Rows with action buttons | Text column three to six lines deep on phones | Actions move under the text | Fixed and Verified |
| Super Admin | Roles and Permissions | Edit row | Cancel and Update overlapped the role name on phones | Actions wrap | Fixed and Verified |
| Super Admin | Leads | Stage chip | Ran over the Score column | Chip wraps inside its own column | Fixed and Verified |
| Super Admin | Dashboard, list pages | Date filter | No visible keyboard focus | Border darkens on focus | Fixed and Verified |
| Super Admin | Sign in | Error message | Ran wall to wall on phones and touched the text above | Keeps the page margins and a gap above | Fixed and Verified |

## 3. Responsive Testing Results

"Fixed and Verified" means the screen's layout at that size changed because of a correction and was tested again. "Passed" means it needed no change. Super Admin screens include hidden modules that still open by link.

| Portal | Screen | Desktop | Tablet | Mobile | Notes |
|---|---|---|---|---|---|
| Candidate | Profile | Fixed and Verified | Fixed and Verified | Fixed and Verified | 14 journey stages |
| Candidate | Book an agent | Fixed and Verified | Fixed and Verified | Fixed and Verified | 14 journey stages |
| Candidate | Choose an agent | Fixed and Verified | Fixed and Verified | Fixed and Verified | 14 journey stages |
| Candidate | Payments | Fixed and Verified | Fixed and Verified | Fixed and Verified | 16 journey stages |
| Candidate | Chapter player | Fixed and Verified | Fixed and Verified | Fixed and Verified | 14 journey stages |
| Candidate | Booking checkout | Fixed and Verified | Fixed and Verified | Passed | 14 journey stages |
| Candidate | Cohort | Fixed and Verified | Fixed and Verified | Fixed and Verified | 4 journey stages |
| Candidate | Coursework | Passed | Passed | Passed | 5 journey stages |
| Candidate | Set your password | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Candidate | Account created | Needs Review | Needs Review | Needs Review | Old screen, not linked from anywhere |
| Candidate | Dashboard | Fixed and Verified | Fixed and Verified | Fixed and Verified | 16 journey stages |
| Candidate | Course Enrollment | Passed | Fixed and Verified | Fixed and Verified | 2 journey stages |
| Candidate | Enter code | Passed | Passed | Passed |  |
| Candidate | Forgot password | Passed | Passed | Passed |  |
| Candidate | Interviews | Fixed and Verified | Fixed and Verified | Fixed and Verified | 16 journey stages |
| Candidate | Interview transcript | Fixed and Verified | Fixed and Verified | Fixed and Verified | 14 journey stages |
| Candidate | My Level | Fixed and Verified | Fixed and Verified | Fixed and Verified | 16 journey stages |
| Candidate | Log in | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Candidate | What Tal knows about you | Fixed and Verified | Fixed and Verified | Fixed and Verified | 14 journey stages |
| Candidate | Messages | Passed | Passed | Passed | 7 journey stages |
| Candidate | Course payment | Fixed and Verified | Fixed and Verified | Fixed and Verified | 14 journey stages |
| Candidate | Interview report | Fixed and Verified | Fixed and Verified | Fixed and Verified | 14 journey stages |
| Candidate | Set new password | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Candidate | Quiz result | Passed | Passed | Passed | 14 journey stages |
| Candidate | Achievements | Passed | Passed | Passed | 14 journey stages |
| Candidate | Check your email | Passed | Passed | Passed |  |
| Candidate | Legal notices | Passed | Passed | Passed | 15 journey stages |
| Candidate | Course Progress | Needs Review | Needs Review | Needs Review | Fixes verified; at day 90 the score callout covers the last chart point |
| Candidate | Verify email | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Candidate | Welcome to the cohort | Fixed and Verified | Fixed and Verified | Fixed and Verified | 14 journey stages |
| Cohort Leader | Upcoming sessions | Passed | Passed | Fixed and Verified |  |
| Cohort Leader | Certifications | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Cohort Leader | Cohort detail | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Cohort Leader | Cohorts | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Cohort Leader | My Cohort | Passed | Passed | Passed |  |
| Cohort Leader | Discussion | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Cohort Leader | Evaluations | Passed | Passed | Passed |  |
| Cohort Leader | Candidate detail | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Cohort Leader | Messages | Passed | Passed | Passed |  |
| Cohort Leader | Profile | Passed | Passed | Passed |  |
| Cohort Leader | Course Reports | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Cohort Leader | Session detail | Passed | Passed | Passed |  |
| Cohort Leader | Sessions | Passed | Passed | Fixed and Verified |  |
| Cohort Leader | 90-day summary | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Talent Agent | Availability | Passed | Passed | Passed | 2 journey stages |
| Talent Agent | Dashboard | Fixed and Verified | Fixed and Verified | Fixed and Verified | 3 journey stages |
| Talent Agent | Earnings | Fixed and Verified | Fixed and Verified | Fixed and Verified | 3 journey stages |
| Talent Agent | Interview detail | Fixed and Verified | Fixed and Verified | Fixed and Verified | 2 journey stages |
| Talent Agent | Interviews | Passed | Fixed and Verified | Fixed and Verified | 2 journey stages |
| Talent Agent | Profile | Fixed and Verified | Fixed and Verified | Fixed and Verified | 3 journey stages |
| Talent Agent | Standing | Passed | Fixed and Verified | Passed | 2 journey stages |
| Talent Agent | Interview transcript | Passed | Passed | Passed | 2 journey stages |
| Super Admin | All Agents | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Agent detail | Fixed and Verified | Fixed and Verified | Fixed and Verified | 5 records |
| Super Admin | Agent interview detail | Fixed and Verified | Fixed and Verified | Fixed and Verified | 5 records |
| Super Admin | Marketplace | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Audit Log | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Candidates | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Candidate detail | Passed | Fixed and Verified | Fixed and Verified | 5 records |
| Super Admin | Course Catalogue | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Course detail | Passed | Fixed and Verified | Fixed and Verified | 5 records |
| Super Admin | Cohort Leaders | Needs Review | Needs Review | Needs Review | Hidden route; heading close to the app bar |
| Super Admin | Cohorts | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Cohort detail | Passed | Fixed and Verified | Fixed and Verified | 5 records |
| Super Admin | Cohort Leader detail | Fixed and Verified | Fixed and Verified | Fixed and Verified | 2 records |
| Super Admin | CRM: Attribution | Passed | Passed | Passed |  |
| Super Admin | CRM: Campaign detail | Fixed and Verified | Fixed and Verified | Fixed and Verified | 5 records |
| Super Admin | CRM: Campaigns | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | CRM: Lead detail | Passed | Fixed and Verified | Fixed and Verified | 5 records |
| Super Admin | CRM: Leads | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | CRM: Overview | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | CRM: Referrals | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Employer detail | Passed | Fixed and Verified | Fixed and Verified | 5 records |
| Super Admin | Employers | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Placements | Needs Review | Fixed and Verified | Fixed and Verified | Caption three lines at 1366 and 1440px |
| Super Admin | Unlocks | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Settlement batch | Passed | Fixed and Verified | Fixed and Verified | 5 records |
| Super Admin | Discount code detail | Passed | Passed | Passed | 5 records |
| Super Admin | Discount Codes | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Fee Configuration | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Fee Settings | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Invoices | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Finance Overview | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Payouts | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Reconciliation | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Refunds | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Transaction detail | Passed | Passed | Passed | 5 records |
| Super Admin | Transactions | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | General Settings | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Dashboard | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Notifications | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Rulings Register | Fixed and Verified | Fixed and Verified | Needs Review | Two titles run four lines at 360 and 375px |
| Super Admin | Level approval | Passed | Fixed and Verified | Passed | 3 records |
| Super Admin | Level change detail | Passed | Fixed and Verified | Fixed and Verified | 5 records |
| Super Admin | Levels | Passed | Needs Review | Passed | Placeholder copy squeezed at 1024px |
| Super Admin | Levelling Log | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Level Approvals | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Interview booking | Fixed and Verified | Fixed and Verified | Fixed and Verified | 5 records |
| Super Admin | Interview register | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Recording detail | Passed | Fixed and Verified | Fixed and Verified | 5 records |
| Super Admin | Recordings | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Onboarding Questions | Passed | Passed | Passed |  |
| Super Admin | My Profile | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Reports: Agents | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Reports: Candidates | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Reports: Cohorts | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Reports: Employers | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Reports: Finance | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Reports: Market | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Reports: System | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Reports: Users | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Settings: Notifications | Passed | Passed | Fixed and Verified |  |
| Super Admin | Settings: Platform | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Settings: Login and Security | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Settings: Notification Templates | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | System: Audit Log | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Compliance | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Integrations | Passed | Fixed and Verified | Fixed and Verified |  |
| Super Admin | System Health | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Bulk Import | Passed | Passed | Passed |  |
| Super Admin | Roles and Permissions | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Staff Members | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Staff detail | Passed | Fixed and Verified | Fixed and Verified | 5 records |
| Super Admin | All Users | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Agent application detail | Passed | Fixed and Verified | Fixed and Verified | 4 records |
| Super Admin | Agent Applications | Passed | Passed | Passed |  |
| Super Admin | Employer Verification | Fixed and Verified | Fixed and Verified | Fixed and Verified |  |
| Super Admin | Employer verification detail | Passed | Fixed and Verified | Fixed and Verified | 4 records |

### States and flows

| Portal | Screen | Desktop | Tablet | Mobile | Notes |
|---|---|---|---|---|---|
| Candidate and Cohort Leader | Menus, dialogs, edit forms, tabs (313 states) | Fixed and Verified | Fixed and Verified | Fixed and Verified | At 1280, 768 and 390px |
| Talent Agent | Menus, dialogs, edit forms, calendar views (131 states) | Fixed and Verified | Fixed and Verified | Fixed and Verified | At 1280, 768 and 390px |
| Super Admin | Menus, dialogs, forms, filters, empty results (757 states) | Fixed and Verified | Fixed and Verified | Fixed and Verified | At 1280, 768 and 390px |
| Candidate | Onboarding questions and loader | Passed | Passed | Passed | 8 screens, all ten sizes |
| Super Admin | Sign-in, code, reset, new password | Passed | Passed | Passed | 6 screens, all ten sizes |
| Candidate | Live calls: interview, re-interview, cohort | Fixed and Verified | Fixed and Verified | Fixed and Verified | All ten sizes |
| Super Admin | Sign-in error messages | Fixed and Verified | Fixed and Verified | Fixed and Verified | All ten sizes; the wrong-code message was not triggered |
| Super Admin | Staff account activation | Passed | Passed | Passed | Code, password and expired steps, all ten sizes |
| Talent Agent | Live call and after the call | Passed | Passed | Passed | All ten sizes |
| All | Real phones and tablets, Safari, Firefox | Not Tested | Not Tested | Not Tested | Testing used Chrome at each screen size |

Keyboard focus was checked on seven screens at two sizes: the date filter was the only control without a visible focus, and it is fixed. Hover was checked on ten screens and broke no layout. Ask Tal in the agents table opens to show its label, as designed; most hover effects are switched off in this design on purpose. Disabled and selected states were checked where they appear in the screens above.

## 4. Design System Consistency

- **Typography:** no new sizes or weights. The design-rule checker flags older exceptions, such as semibold labels in Candidate and Cohort Leader and small 9.5 to 13px text, mainly in Messages. These were left alone. The checker reads only the sign-in page of Super Admin, so that portal's type was reviewed by eye.
- **Spacing:** corrections use the existing spacing scale and the page side margins of 24px below 1200 and 32px above.
- **Colours:** no colours added or changed. See contrast in section 5.
- **Component dimensions:** buttons, fields and cards keep their sizes. Touch areas grew without changing how controls look.
- **Border radii and shadows:** unchanged.
- **Alignment:** headings, figures and actions now follow the same rules in all four portals at phone and tablet widths.
- **Breakpoints:** 900px stays the main one, with 600 and 1200 beside it. Figure rows now respond to their own width. A few narrow limits (400, 420, 860, 1100, 1320) handle single components.
- **Shared behaviour:** shared fixes live in one new layer, `hifi/build/140-responsive.css`, which feeds all four portals. The two hand-written portals carry a short block of their own for components only they use.

## 5. Outstanding Issues

| Item | Detail | Next step |
|---|---|---|
| Colour contrast below 4.5:1 | Set by brand tokens, so it needs a design decision: description grey #828282 on white 3.84:1; white on accent red 3.58:1; accent red as text 3.58:1; journey label #f47113 2.91:1; grey text on calendar blocks 2.4 to 2.9:1; placeholders; green chips 4.3:1; seats-left chip 4.0:1 | Maryam to decide |
| Rulings Register on phones | Two decision titles run four lines at 360 and 375px | Shorten the titles or accept |
| Levels page at 1024px | "Description awaiting client content" runs four lines in a narrow cell; real copy will decide the layout | Waiting for client content |
| Placements at 1366 and 1440px | One figure caption runs three lines. Hidden module | Fix if the module returns |
| Cohort Leaders list (hidden route) | Heading sits close to the app bar | Fix if the page returns |
| Course Progress at day 90 | Average-score callout covers the last point of the chart | Needs a design choice on callout position |
| Account created screen | Draws old content; nothing in the portal links to it | Remove or redesign |
| Coursework breadcrumb | Reads "Coursework > Coursework" | Copy decision |
| Wide admin tables on phones | Scroll sideways inside their own box; first columns visible | By design; a card layout would be new design work |
| Monthly calendar at 768px and below | Slot text is clipped; full text is in the day view and popover | By design; review if monthly view on phones matters |
| Full-width phone buttons | Most labels are left-aligned, some centred | Design decision |
| Inline text links under 24px | Links inside sentences, 15 to 20px high (Terms, Privacy, "Not you?", record links) | Exempt under WCAG 2.5.8; no action needed |
| Automatic layout hook | Runs only where Playwright is installed, so it skips silently on this Mac. The checker works when `TN_PLAYWRIGHT` points to an install | Install Playwright in the repo or set the variable |

## 6. Final QA Summary

- Final page check: 491 screens at ten sizes, no script errors, no sideways page scroll. After the last small edits, all Super Admin pages and the 67 Candidate and Cohort Leader screens most likely to be affected were checked again.
- The project's own layout check passed on 346 screens at seven widths, including both sides of the 900px breakpoint. Its shorter version passed again after the last edits.
- Desktop layouts were compared with the version from before this work, and the changes come from the corrections listed above.
- The new rules are written into `DESIGN.md`, so new screens follow them.
- **Recommendation:** ready for design review. Decide on contrast first, then test on a real iPhone and in Safari before release.
