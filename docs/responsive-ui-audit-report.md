# Project-Wide Responsive UI Audit & Optimization Report

TALENTnext Phase 0. Audit completed 12/24/2026. 27 issues were found and corrected; 8 remain, listed in section 5.

## 1. Executive Summary

|  |  |
|---|---|
| Project | TALENTnext Phase 0 (Next.js) |
| Portals | Candidate, Talent Agent, Super Admin, plus sign-in, onboarding and the Next in Leadership quiz |
| Screens | 242 pages and journey stages measured, 81 distinct layouts viewed |
| Screen sizes | 1920×1080, 1440×900, 1366×768, 1280×800, 1024×768, 768×1024, 430×932, 390×844, 375×812, 360×800, plus 599, 601, 759, 761, 899, 901, 1199 and 1201px wide |
| Issues found | 35 |
| Corrected | 27 |
| Outstanding | 8 |

**How it was tested.** Every page was opened in Chrome at all ten sizes and measured for overflow, cut or overlapping text, squeezed columns, broken images, small touch areas and errors. The 81 distinct layouts were viewed by eye at 1440, 768 and 390px. Menus, filters, calendars, forms, dialogs, tabs, selections, empty, loading and error states were opened at 390, 768 and 1280px. The other sizes were measured, not all viewed by eye.

## 2. UI Issues & Corrections

| Portal | Screen / Module | UI Element | Identified Issue | Implemented Correction | Status |
|---|---|---|---|---|---|
| Shared | Every portal, below 900px | Side menu | Stayed open after choosing a module | Closes as soon as a module is chosen | Fixed and Verified |
| Shared | Every portal, below 900px | Menu and close icon | Wide icon box pushed the page name far from the icon | 40px box, icon on the page margin, name beside it | Fixed and Verified |
| Shared | Candidate and agent black cards | Long email under a name | Ran past the card's right padding | Shorter sample emails, and any long address now wraps inside the card | Fixed and Verified |
| Shared | Forms that open from the side | Form panel below 900px | Ran 68px past the bottom of the screen, hiding Cancel and Save | Ends at the bottom of the screen, buttons always visible | Fixed and Verified |
| Shared | List pages on phones | Page heading with buttons | Buttons squeezed the description to 52px, fifteen lines on Course catalog | Buttons take their own row under the words | Fixed and Verified |
| Shared | List pages on phones | Search and filters | Sat left on some lists and right on others | Search spans the column, filters share the next row | Fixed and Verified |
| Shared | List pages on phones | Date range calendar | Opened past the left edge of the screen | Opens from the left margin | Fixed and Verified |
| Shared | Tables on phones | First row's action menu | Sat on the left and its menu opened off the screen | Sits on the right like every other row | Fixed and Verified |
| Shared | Tables on phones | Select box and row title | Box stood alone above a labelled title | Box and title share one line | Fixed and Verified |
| Shared | Tables on phones | Bulk action bar | Wider than the screen, labels wrapped | Icon over label, fits inside the margins | Fixed and Verified |
| Shared | Tables on phones | Page numbers | Five pages ran past the right edge | Drop to a second line when they do not fit | Fixed and Verified |
| Shared | Tables on phones | Empty Actions cell | Label printed with nothing beside it | Hidden when empty | Fixed and Verified |
| Shared | Live call, phone and tablet | Call screen | Video filled only the top, controls floated mid-screen over white | Video fills the screen, controls at the foot; details scroll under the video | Fixed and Verified |
| Shared | Interview recording card | File name | Cut off at 360px | Wraps to a second line | Fixed and Verified |
| Shared | How it works, fact grids | Three facts, two across | Empty cell in the last row | Last fact fills its row | Fixed and Verified |
| Shared | All portals | Small controls | Touch areas under 24px: sort headings, select boxes, text links, breadcrumbs, chip remove, chart periods | Raised to at least 24px without changing how they look | Fixed and Verified |
| Shared | Pay, bulk and form footers below 900px | Prototype button | Covered Pay, End call and Save | Lifts above any bar at the foot | Fixed and Verified |
| Super Admin | Discount codes | Applies to filter | "All" and "Platform-wide" shared one value: both looked selected, Platform-wide could not be filtered, and the page logged an error | Each has its own value and filters correctly | Fixed and Verified |
| Super Admin | Level approval | Three decision buttons on phones | Reviewer override ran off the screen | Stacked, full width | Fixed and Verified |
| Super Admin | Level approval | Reviewer override form on phones | Form slid sideways by 147px | Letter hints stay inside the form | Fixed and Verified |
| Super Admin | Dashboard | Needs your attention, evaluation cards | Two or three across squeezed the text | One column on phones, more as width allows | Fixed and Verified |
| Super Admin | Dashboard | Charts on phones | Month names ran together, axis numbers touched, marker value unreadable | First letters for months, taller rows, marker scales with the text | Fixed and Verified |
| Super Admin | Roles & permissions | Editing a role on phones | Cancel and Update squeezed the role name | Buttons take their own row | Fixed and Verified |
| Super Admin | Bulk import | Three steps on phones | Third step dropped to a new line | One line | Fixed and Verified |
| Candidate | All agents on phones | Search field | Hint cut to "Search age" | Search takes its own row | Fixed and Verified |
| Next in Leadership | Verify your number, 360px | Six code boxes | Sixth box dropped to a second line | Six boxes share one line | Fixed and Verified |
| Next in Leadership | Quiz result on phones | Continue your journey on TALENTnext | Label cut off | Wraps in full | Fixed and Verified |

## 3. Responsive Testing Results

Desktop is 1280px and wider, tablet is 768 and 1024px, mobile is 360 to 430px.

| Portal | Screen | Desktop | Tablet | Mobile | Notes |
|---|---|---|---|---|---|
| Super Admin | Dashboard, including loading, error, zero and role previews | Fixed and Verified | Fixed and Verified | Fixed and Verified | Charts, cards |
| Super Admin | All users, person details, person interview | Passed | Passed | Fixed and Verified | Heading, filters, page numbers |
| Super Admin | Invite and edit user forms | Passed | Fixed and Verified | Fixed and Verified | Form footer |
| Super Admin | Roles & permissions, Create Role | Passed | Fixed and Verified | Fixed and Verified |   |
| Super Admin | Bulk import, upload and review | Passed | Passed | Fixed and Verified | The final Done step was not opened |
| Super Admin | Course catalog, course details, Add Course | Fixed and Verified | Fixed and Verified | Fixed and Verified | Wide table: see section 5 |
| Super Admin | Interviews, interview details | Passed | Passed | Fixed and Verified | Wide table: see section 5 |
| Super Admin | Recordings & transcripts, interview assets | Passed | Passed | Fixed and Verified |   |
| Super Admin | Leveling log, level change | Passed | Passed | Fixed and Verified | Wide table: see section 5 |
| Super Admin | Level approvals, approval, override, transcript | Passed | Fixed and Verified | Fixed and Verified |   |
| Super Admin | Onboarding questions, Edit question | Passed | Fixed and Verified | Fixed and Verified |   |
| Super Admin | Discount codes, code details, Create | Fixed and Verified | Fixed and Verified | Fixed and Verified | Filter fixed at every size |
| Super Admin | Settings, General settings, My profile | Passed | Passed | Fixed and Verified |   |
| Talent Agent | Dashboard, with and without upcoming interviews | Passed | Passed | Fixed and Verified |   |
| Talent Agent | Interviews: upcoming, pending, past | Passed | Passed | Fixed and Verified |   |
| Talent Agent | Interview details, transcript | Passed | Passed | Fixed and Verified |   |
| Talent Agent | Evaluation, Save Draft, Send Evaluation | Passed | Passed | Needs Review | Level picker: see section 5 |
| Talent Agent | Live call | Passed | Fixed and Verified | Fixed and Verified |   |
| Talent Agent | Profile, all tabs and edit forms | Passed | Passed | Fixed and Verified |   |
| Candidate | Dashboard, five journey stages | Passed | Passed | Fixed and Verified |   |
| Candidate | Interviews, five stages | Passed | Passed | Fixed and Verified |   |
| Candidate | Agents, agent profile, booking, checkout, add a card | Passed | Fixed and Verified | Fixed and Verified |   |
| Candidate | Interview report, My level, quiz result | Passed | Passed | Passed |   |
| Candidate | Profile and edit forms | Passed | Passed | Fixed and Verified |   |
| Candidate | Course page and payment (hidden from the menu) | Needs Review | Needs Review | Needs Review | Breadcrumb: see section 5 |
| Shared | Log in, create account, reset password, legal notices | Passed | Passed | Fixed and Verified |   |
| Shared | Onboarding questions, start to finish | Passed | Passed | Passed |   |
| Shared | Next in Leadership quiz | Passed | Passed | Fixed and Verified |   |
| Shared | Log out, account menu, side menu, error pages | Passed | Fixed and Verified | Fixed and Verified |   |
| Shared | Live call from the candidate side | Not Tested | Not Tested | Not Tested | Same component as the agent call, not opened from here |
| Shared | Real phones and tablets, Safari, Firefox | Not Tested | Not Tested | Not Tested | Tested in Chrome at each screen size |

## 4. Design System Consistency

- Corrections were made in the shared components wherever one existed, so all three portals follow the same rule. No page received its own layout override.
- Every value uses an existing token. No colour, type size or spacing value was added.
- The new phone rules are recorded in `DESIGN.md` under "Responsive audit, 24 Dec 2026".
- The live call previously held a 16:9 video on phones. It now fills the screen, which changes the earlier Phase 1 rule.
- The design guard, style check and type check pass.

## 5. Outstanding Issues

- **Level picker on phones** (Talent Agent, evaluation): fifteen steps share one row, so each is only 19 to 24px wide. A roomier version needs a different layout, which is a design choice.
- **Wide tables on tablet and small laptop** (All interviews, Leveling log, Level approvals, Discount codes, Course catalog): the last columns are reached by scrolling the table sideways, as the current table rule sets. Nothing signals that more columns exist.
- **Permissions grid on phones**: scrolls sideways inside its box to reach Delete.
- **Ladder step codes** (E1 to T5) are 10px text at every width, set by the design.
- **Course enrollment pages** (`/candidate/enrollment/…`): hidden from the menu in the MVP but still open by direct link, where the breadcrumb reads "Page not found".
- **An upcoming interview opened as a past one** (for example `/agent/interviews/amara/view/`) is blank. Nothing links there.
- **Bulk import** lists the accepted role as "admin2", an internal name.
- **Two course names at 360px** extend 3px past their column beside the cover. Nothing is cut or overlapped.

## 6. Final QA Summary

- After the corrections, all 242 pages were measured again at the ten sizes. No page scrolls sideways, no text overlaps, no button leaves the screen and no page reports an error.
- The level picker on phones and wide tables on tablets need a design decision.
- Not tested: real devices, Safari, Firefox, screen readers and a production build.
