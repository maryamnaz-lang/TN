# TalentNext Phase 0 — DESIGN.md

**The rulebook for all three Phase 0 portals: Candidate, Talent Agent and Super Admin.** Read it
before any UI change. It is the only design spec for Phase 0. Phase 1's `DESIGN.md` does not apply
here: it was copied from, and then left behind.

**How a rule works in Phase 0:**
- A rule is stated **once** in one of three places: a token (`styles/tokens.css`), a type role
  (`styles/base.css`) or a primitive/component (`components/`).
- Pages only compose those. They cannot hold a size, a colour, a margin or a padding, and the build
  fails if they try (§7).
- So **a universal ask is one edit and lands on every screen of every portal.** A per-screen
  exception happens only when Maryam names the screen, and it is logged in §8.

**A new rule Maryam gives is written HERE first, as one line, in the same session, then implemented.**

---

## 1. The three portals

| Portal | Routes | Widths checked | Rail (in order) |
|---|---|---|---|
| Candidate | `/candidate/…` | 390 · 744 · 1024 · 1280 | Dashboard, My Level, Course Enrollment*, Course Progress*, Interviews, Payments · foot: Profile, Log out |
| Talent Agent | `/agent/…` | 390 · 744 · 1024 · 1280 | Home, Interviews, Earnings, Standing · foot: Profile, Log out |
| Super Admin | `/admin/…` | 1024 · 1280 (desktop only) | Dashboard, Users & Roles›, Course Catalogue, Interviews›, Levelling›, Onboarding Questions, Discount Codes · foot: Settings, Logout |

\* Course Enrollment shows from the `assessed` stage onwards; Course Progress shows once the candidate
is enrolled. Rails, routes and stage gating all live in `lib/portals.ts`.

**One shell for all three portals** (`components/shell/AppShell.tsx`):
- **App bar:** 68px. Nav toggle, page title, bell, account trigger (face + name/role + chevron).
  - **The nav toggle (Phase 1 nav-t):** with the rail shut (900px and up) the cell shows the 21px
    TN mark, which turns into the menu glyph on hover. With the drawer open, the cell is the
    drawer's width: the TALENTnext wordmark (26px tall, 24px in) and the close X (56px) at its end.
    Below 900px it is the menu glyph / X only, in a 40px square with the glyph on the page margin
    and the page name 8px after it (Maryam 24 Dec 2026).
- **Nothing crosses its card's padding** (Maryam 24 Dec 2026): an email breaks after its "@" when it does not fit, side-by-side cards stack below 600px (the admin's three attention cards below 760px), and three or more buttons in a row stack full width on a phone.
- **Rail:** 72px collapsed or a 260px drawer (310px on Super Admin). Below 900px it becomes an
  overlay drawer, and picking any module or sub-module closes it (Maryam 24 Dec 2026). From
  900px an open drawer stays open.
  - Every row (Log out too) is the full rail width, so a collapsed icon sits centred.
  - Hover is a grey wash (`--overlay-hover`) across the row; the ink does not change.
  - The selected row's accent bar is 2px, the full row height.
  - The foot is Profile, then **Log out** (Phase 1's words), over a hairline.
- **The content sheet (Phase 1 §10.1 / §14.3b):** the page column is white on the `--surface-2`
  ground. From 760px it has a 1px `--rule` stroke down each side. From 900px it is set in from the
  rail and the right wall by `--content-gutter` (12% of the frame, 24 to 200px) and has no max
  width; while the drawer is open that margin is 0. Maryam, 15 Oct 2026.
- **Account menu:** My Profile (plus General Settings on Super Admin), "Switch to {portal}" for the
  other two portals, then Sign Out. **There is no Cohort Leader portal.**

## 2. Tokens

All in `styles/tokens.css`, which is the only file allowed to hold a raw value.

**Colour**

| Token | Value | Role |
|---|---|---|
| `--accent` | `#f9423a` | Brand red, for fills and marks. The selected rail row. |
| `--accent-text` | `#c2332d` | The accent as ink. Words are never `--accent`. |
| `--text-primary` | `#111111` | Body text, headings, figure-card titles. |
| `--text-secondary` | `#828282` | **Every** description, supporting line and eyebrow. |
| `--text-helper` | `#666563` | Floor tier only: timestamps, legal text, chart axes, captions. |
| `--rule` | `#efefef` | **The** hairline. Every stroke, border, divider and card edge. |
| `--border-subtle-02` | `#c7c6c3` | Control edges (input, select, checkbox), so a field stays findable. |
| `--surface-2` | `#fcfcfc` | The one grey ground: tinted panels and the page margin. |
| `--layer-01` | `#ffffff` | Cards and panels are always white. |
| `--surface-dark` | `#111111` | The black card. On it, inks are `--on-dark` / `--on-dark-2`. |
| `--star` | `#ffcb05` | Rating star, always. Never the accent. |

- The state colours are a set and do not follow the accent:
  - `--support-success-ink` (green)
  - `--support-attention` (amber)
  - `--support-error` (red)
  - `--in-progress` (orange)
- Charts use the `--dv-*` ramp and never the brand red.

**Page wash.**
- **HIDDEN on all three portals** (Maryam 16 Oct 2026): `--page-wash` is `none`. The gradient is kept as `--page-wash-on` in `styles/tokens.css`; swap it back to restore. **Exception:** the dashboard top band (`<HeadBand>`, candidate + agent dashboards only) keeps it through `--band-wash` (Maryam 16 Oct 2026). The lines below describe where it paints when on.
- `--page-wash` is Phase 1's "Summary by Tal" ground (Figma 871:6425).
- `<Page>` paints it across the top of **every page on all three portals** (`--page-wash-h`, 360px).
- It belongs to the page, not to any container. There is no summary band in Phase 0.

**Space.**
- `--s01..--s12` = 2 / 4 / 8 / 12 / 16 / 24 / 32 / 40 / 48 / 64 / 80 / 96.
- `--pad-x` is the page side gutter: **24** below 1200px, **32** at 1200px and up.
- The rhythm tokens below are read only by the primitives:

| Token | Value | Meaning |
|---|---|---|
| `--sec-gap` | 28 | **THE section gap**: between any two sections, and on each side of a divider |
| `--sec-pad-y` | 14 | half the gap: section top and bottom (14 + 14 = 28) |
| `--sec-block-gap` | 20 | two bare block rows (no heading) in a row |
| `--sec-h-gap` | 16 | section heading → its content |
| `--sec-desc-gap` | 8 | heading → its own description |
| `--ph-pad-top` / `--ph-pad-bottom` | 32 / 28 | page header; its bottom is the gap above its divider |
| `--page-pad-bottom` | 96 | air under the last section |
| `--content-max` | 1040 | the content column |

**Shape.**
- `--radius` is **0**.
- Round things are a stated set and read `--radius-pill`:
  - avatars and discs
  - status pills
  - page-number buttons
  - `--radius-card-tal` (16) for Tal's stat card
  - `--radius-cbx` (4) for the auth consent boxes

## 3. Type: eight sizes, eleven roles, two weights

The face is **Plus Jakarta Sans** at **400** (book) and **500** (strong). "No bold" means 500.
**600 (`--t-w-semibold`) appears only where Phase 1 renders it, measured 15 Oct 2026:** the auth
welcome heading, a past-interview row's name and outcome (`.ivrow`), a scene title, the ladder's
rung codes, and the chapter row's "Restart" / "Resume". Nothing else takes it.

| Role | Size / line height | Use |
|---|---|---|
| `display` | 34 / 40 | hero **numerals only** |
| `page` | 22 / 28, every width | **the page heading** (PageHeader title or greeting). Maryam, 15 Oct 2026: "make it a little smaller, like 22px" |
| `h1` | 24 / 30 (28 / 34 at 900px and up) | a full-frame scene's heading (auth, onboarding) |
| `h2` | 20 / 26 | a level name, a dialog title on a large card |
| `h3` | 17 / 23 | dialog title, card title |
| `h4` | 14 / 19 | figure-card title, row title |
| `sec` | **16 / 22** | **every section heading, every width, every ground** |
| `body` / `compact` | 13.5 / 22 · 13.5 / 19 | paragraphs · dense rows, buttons, table cells |
| `desc` | 13.5 / auto, `--text-secondary` | every description |
| `label` | 12.5 / 17 | field labels, chips |
| `eyebrow` / `caption` | 11.5 / 16 | small grey label · floor-tier text |

**Rules:**
- **Type is set only through `<Text role="…">`** (or a component that uses a role class). Never a
  `font-size`.
- **Nothing is set in capitals.** Copy is written in sentence case in the markup.
- **Buttons are Title Case**, applied by CSS (`text-transform: capitalize`), not by editing strings.
- **EVERYTHING ELSE IS SENTENCE CASE** (Maryam 17 Dec 2026): page titles, section headings, card and figure titles, tabs, rail items, table headers, labels and every `·` fact segment capitalise only their first word ("Where you are on the ladder", "Explorer track · Interview 20 August · No level yet"). Only buttons are Title Case, and they get it from CSS, so a button's source string may be sentence case too. Proper nouns keep their capitals: people, Tal, TALENTnext, LightSpeedVT, Explorer/Builder/Trailblazer, the Leadership Quiz, Agent Score, course/chapter/skill/company names, document names. A lowercase-led line or segment is a bug.
- **A figure-card title is black** (`h4`, `--text-primary`). Its sub-line is `desc`.
- **A description is one grey, `--text-secondary`, everywhere.** No component picks its own grey.
- On a dark card there are two inks, not three: `--on-dark` and `--on-dark-2` (`.on-dark` flips
  them by token).

- A TALENT AGENT INVITED AS A CANDIDATE (Maryam 16 Dec 2026, Phase 0). The Super Admin's "Invite as Candidate" on an existing agent's menu (then "Resend Candidate Invite") emails the invite and puts the candidate role on the account at once, so the agent's switcher offers "Switch to Candidate" (their own photo). Until they take the quiz the switch opens a GATE, not the candidate portal: the standard dialog over the agent's current page, "Let's Get to Know You Better" (copy supplied by Maryam, kept exactly), "Back to Talent Agent" + "Take the TALENTnext Quiz". The button goes to the TalentNext website quiz page (`TN_QUIZ_URL` in lib/portals.ts = https://web-puce-six-27.vercel.app/new/get-started, same tab). It is NOT a candidate journey stage: the agent's prototype menu has a "Candidate role" toggle that arms it. This reverses Epic 3's "agents are their own accounts, multi-role out" and the 8 Oct "candidates join on their own" for this one case.

## 4. The primitives: how every page is built

Every screen is `<Page>` → `<PageHeader>` → `<Section>`s. These own all spacing, alignment and type.

| Primitive | It owns |
|---|---|
| `<Page>` | the white column, the page wash, the 96px bottom air |
| `<PageHeader title desc actions back greeting>` | the page heading (h1), its description, actions **right-aligned and vertically centred on the title/desc pair**, the back arrow. `greeting="Maryam"` renders "Good morning / afternoon / evening, Maryam". |
| `<Section kind bare tint noline>` | 14/14 padding (28 between), `--pad-x` sides, and the divider rules (§5) |
| `<SectionHeader title desc actions>` | section heading (`sec`), description 8px under it, actions right, 12px to the content |
| `<Stack gap row>` | vertical or row spacing on the scale: gap 1–6 = 4/8/12/16/24/32 |
| `<Grid cols>` | 1 column on a phone, 2 from 600px, `cols` (2/3/4) from 900px |
| `<Text role strong ink>` | all type |

**Rules that follow from these:**
- **Every page has a heading** (`<PageHeader>`). There is no "Summary by Tal" band anywhere.
- **Dashboards open with the greeting**, the time-of-day line with the person's first name.
- **One left edge.**
  - Headings, descriptions, content and dividers all sit on `--pad-x`.
  - The back arrow hangs 12px into the gutter, the one optical exception.
  - The table and tab strip bleeds are inside their components.
- **Actions in a heading row are right-aligned and centred on the heading block.** In a detail
  page's header, options go in a kebab menu, never a strip of inline buttons.
- **Headings are short.** About three words for a section heading.

## 5. Section rhythm and dividers

Maryam, 16 Oct 2026. One token, `--sec-gap`, sets all of it.

- **Sections are 28 apart.** Heading → its content 16. Heading → its own description 8.
- **Two bare block rows** (`kind="block" bare`, no heading of their own) in a row sit **20** apart.
- **A module's first page carries a description** under its heading (Maryam 16 Oct 2026): one plain
  sentence saying what the page is for; dashboards keep their stage line. **A detail page (any
  `PageHeader` with `back`) shows its title alone**, no description; `PageHeader` enforces it.
- **No divider under a page heading that has a tab strip right below it**: the strip's hairline
  is the boundary, 28 between them (Maryam 16 Oct 2026).
- **The page heading closes with a divider** (`PageHeader`, the greeting too). Only the page
  heading. Section headings inside the page do not get one.
- **A dashboard with the journey stepper opens with a head band** (`<HeadBand>`): the greeting and
  the stepper are ONE section, with no divider between them. The band closes with its own
  full-width bottom stroke (like Phase 1's band under "Summary by Tal"), and the page wash moves
  off the page into the band. The greeting's own divider is off inside it. The dashboards that show
  the course progress use the same band: greeting + "Your Course Progress" (full width, no 784 cap),
  then, still inside the band, the three insights (Learning Time / Chapter Retakes / Session
  Attendance) as their own block section of three joint stat cells, one section gap below the bar.
- **A divider is an entity of its own.** It takes the full section gap on each side: 28 above the
  line, 28 below.
- **A divider is drawn only between two text sections.** There is never one above or below a block
  (figures, cards, a table, a black card, a facts grid, a tab strip), even when a new section
  starts. Use `kind="block"` for any section whose content is a block. There is none after the
  last section, and none after a `noline` section.
- **The agent's Earnings page closes every section with a divider** (Maryam 16 Oct 2026), so its
  figure, list and table sections are text sections there. Its Payments list is the admin `Table`.
- **Payouts are released outside the platform, through QuickBooks / FAS** (Maryam's senior, 19 Oct 2026). Nothing in the admin releases a payout: the talent-agent detail has no "Payouts to release" section or Release Now, Finance › Payouts is read-only (no Release early, no Run Weekly Run; it shows each payout's state and release date), and the dashboard's attention list has no "Payouts to release" item. Earnings figures stay as read-only facts.
- **The Super Admin talent-agent detail closes every section with a divider** (Maryam 19 Oct 2026): Upcoming / Past interviews, Recommendations sent (none after the last, Earnings). Its table sections are text sections; the identity head and the four figure blocks stay blocks, with no line after the blocks row.
- **One stroke where two panels meet** (Maryam 19 Oct 2026). When the page sheet touches the rail or an open slider, the sheet's own edge line is switched off on that side, so a join is never a double line.
- **The right slider opens and closes smoothly** (Maryam 19 Oct 2026): it grows from zero to its width over `--mo-base` while the page margin eases away (and the reverse on close), its content anchored right so it slides rather than squashes; full-frame below 900 it slides in from the right. No motion under reduced-motion.
- **An open right slider takes the page margin** (Maryam 19 Oct 2026, as Phase 1): from 900px the page drops its side margin and fills the space from the rail to the slider, the same as when the rail is open.
- **Super Admin form labels are black** (`--text-primary`, book weight; Maryam 19 Oct 2026, was the grey).
- **Invite User (Add a user slider) asks for the person first, then the roles, and each picked role gets a BLOCK** (Maryam 26 Oct 2026). Order: First name, Last name, Email address, then Roles (the multi-select). Each picked role kind's fields sit in their own `RoleBlock`: a white `--layer-01` panel inside a `--rule` hairline, `--s06` (24) inset on every wall, its heading at the top 16 above the first field, fields 32 apart, blocks 32 apart. This replaces the hairline-above-a-heading section, which read as one jumbled form. The internal roles still share one block headed with their names ("Supervisor and Manager of Agents"). (`components/admin/Users.tsx`, `admin.module.css`)
  - **Each role block carries a RED DELETE ICON at its top-right** (Maryam 26 Oct 2026) that takes that role back out of the Roles pick, for one added by mistake (`RoleBlock onRemove`, `.roleBlockX`, ink `--danger-ink`). The shared internal-roles block's icon removes every internal role it names. No help line under Roles.
  - **The internal-role block reads Job title → Department → Phone number, all three REQUIRED** (Maryam 26 Oct 2026). Edit staff follows the same order and requirement.
- **SUPER ADMIN HEADING ACTIONS SIT 24 APART** (Maryam 26 Oct 2026: "Bulk Import, Export and Invite User are very close … apply on the other pages too"). An admin ghost button has no side padding, so the row gap is the whole space between labels. `--s06` on every page-heading and section-heading actions row in the admin (`.phActs` / `.shActs`, and the `<Stack row>` most pages wrap their buttons in). Measured 24/24 on All Users and 24 on Discount Codes. (`components/primitives/primitives.module.css`)
- **THE INTERVIEW PRICE: A FEE PER TRACK, PAID TO THE AGENT IN FULL, PLUS ONE COMMISSION** (Maryam 26 Oct 2026; replaces the 19 Oct "two fixed fees" rule and its $25 Platform fee). ONE rule for all three portals, stated once in `data/fees.ts`:
  - **The agent's fee is set per track**: an Explorer, a Builder and a Trailblazer fee. The fee for an interview is the one for the candidate's track (their set level, else their quiz band; `trackOf`), paid to the agent **in full**.
  - **The commission is ONE percentage, separate from the three fees**, default **20%** (`COMMISSION_PCT`, authored placeholder). It is a share of what the CANDIDATE PAYS, so the price is `fee / (1 − commission)`: an $80 fee is a $100 price, $80 to the agent and $20 commission (`priceFor` / `commissionFor`). This is the split the Finance ledger already stored ($180 + $45 = $225), so no transaction was re-seeded.
  - **Admin** (the shared `FeeFields`: Add a user → Talent Agent, Invite as talent agent, Edit talent agent): three required fields, **Explorer fee / Builder fee / Trailblazer fee** (no "(USD)", placeholder "$100", Maryam 26 Oct 2026), then **Commission (%)**, prefilled 20, then the live line "Candidates pay $100 (Explorer), $125 (Builder) and $150 (Trailblazer) per interview." No help line under any of the four (Maryam 26 Oct 2026). The word "track" is not shown. Data: `u.fees`, `u.commission`, and `u.fee` still written as the Explorer fee for single-fee reads (an agent saved before this has only `u.fee`, which stands for all three). The agents table and the agent detail stat show the range (`feeRange` / `priceRange`). The booking detail's Payment reads Total / Candidate paid = `priceFor(b.fee)`, "Agent fee (paid in full)" = `b.fee`, "Commission" = the difference with its %; the Finance split reads "Candidate paid / Agent fee (paid in full) / Commission (20%)".
  - **Talent Agent portal**: Profile shows the three fees read-only ("Set by TalentNext and paid to you in full.") and the range ("$88–$120") on Your fee, the Public profile and the dashboard/Earnings "Fee per Interview"/"Each" figures; every interview line, the Candidate Brief, the past interview's fee KV ("Candidate paid / Commission (20%) / Your fee") and the Earnings table read the fee for THAT candidate's track (`ivFee`, `ivPrice`, `payFee`). Held figures are summed from the interviews still to confirm (`HELD_FOR_YOU`, `HELD_TOTAL`), not typed.
  - **Candidate portal**: each marketplace agent carries `fees`; `price` (what the candidate sees and pays) is their fee for the candidate's track, `CAND_TRACK` = Explorer for every Phase 0 stage, with the commission in (`candPrice`). Explorer prices kept their old figures except Owen, $85 → $110, now matching his own portal. The re-interview payment row reads Priya's price, not a typed "$95".
- **SUPER ADMIN: the collapsed rail's submodule flyout is back** (Maryam 26 Oct 2026, reversing 19 Oct for the admin). At ≥900 with the rail shut, hovering (or focusing) a module that has submodules opens Phase 1's §120.1c flyout: a white `--layer-01` panel, `--rule` hairline, `--shadow-menu`, 8px clear of the rail, `--rail-flyout-w` 212 min, rows `--rail-flyout-row-h` 36 at `--s05` side padding, plus an invisible bridge across the gap. That parent carries no `title` tooltip; a leaf module keeps its name tooltip. The 19 Oct clipping is fixed the Phase 1 way: the shut admin rail is `overflow:visible` and sits above the content. The open rail and the phone drawer still show submodules inline under the current module. The candidate and agent rails are unchanged (no flyout). (`shell.module.css`, `AppShell.tsx`)
- **No "Legal & Data Use" section on the candidate Profile in Phase 0** (Maryam 19 Oct 2026). Privacy Settings is Sign-In & Security and ends there: NO "Closing your account" / Delete account section on the candidate or talent agent profile (Maryam 17 Dec 2026). The notices stay at `/auth/terms/`, linked from the sign-up consent.
- **No Availability module for the talent agent** (Maryam 19 Oct 2026). The agent sets their weekly times in **My Profile › Available slots**, right after About: one row per weekday (Monday first, days with no times hidden), each time a removable chip ("3:00 PM – 3:45 PM"), and an accent "Add Slot" link in the heading that opens the add-slot dialog (a weekday, then start "to" end; Save is off until the end is after the start). Removing a time leaves booked interviews alone. The Interviews tab's schedule button reads "Available Slots" and opens the Profile.
- **Availability is set as SHIFTS, not single times** (Maryam 19 Oct 2026, superseding the "Available slots" day-card rule above and the chip rule before it). The section on the agent's My Profile is titled **"Availability"** (the Interviews schedule button reads the same). A day carries one or two shifts (`SHIFT_MAX`), each a start-to-end window ("9:00 AM – 5:00 PM"); candidates book 45-minute interviews inside them. Single start times are wrong: 10:00 and 10:30 on one day overlap a 45-minute call. Layout: one white card per day with a shift (`--rule` hairline, radius 0), three across from a 760px page content box, two from 560, one on a phone; a card heads with the day (h4 strong) and its count ("2 shifts", desc grey), then each shift on its own row as a `--layer-02` grey block with a grey remove cross. No per-card "+" and no foot line; the heading's accent "Add Shift" opens the dialog (weekday, then start "to" end). Save Shift stays off, with the reason in `--support-error` under the fields, while the end is not after the start, the shift is shorter than 45 minutes, it overlaps a shift already on that day, or the day already has two. Removing a shift leaves booked interviews alone. Shift data is `WEEK_SHIFTS`, authored placeholder (§74).
- **The Tal onboarding is BACK** (Maryam 26 Oct 2026, reversing the 19 Oct hide). Log In plays the 2s loader and lands on `/onboarding/` (Tal's welcome → "Let's Get Started" → the five questions → "You're all set" → "Find an Agent" → loader → the "Just joined" dashboard), and the stage menu has its **Onboarding** stage again, listed AFTER Account creation and before Just joined, matching the flow (Maryam 26 Oct 2026: a brief swap to before Account creation was reversed the same day). `/onboarding/` renders `components/auth/Onboarding.tsx` instead of redirecting. Its option radios are the platform's radio (`cards.module.css .rad`): a 20px ring on `--border-strong-01`; picked, an accent fill with a white 8px centre dot, never a flat solid disc (the "broken" radio, fixed 26 Oct 2026).
- **An open dropdown floats over its modal, never clipped by it** (Maryam 19 Oct 2026). The shared `.sheet` stops clipping while a dropdown inside it is open (`:has([aria-expanded="true"])`), so the menu spills over the footer and the sheet's edge. The menu still opens downward and caps its height to the room left on screen (`--menu-room`), scrolling inside, so no option runs off the bottom. Shared `Dropdown` + `Modal`, every portal.
- **Agent Standing (Phase 0 MVP)** (Maryam + her senior, 19 Oct 2026): a `<Stats>` band of four figure cards, each with a sub-line: Agent Score (stars, "Out of 5"), Your rank ("#12 of 38", "Top 32%"), Interviews held ("This quarter"), Cancellations ("1 late cancellation"); then a text section "How your score works" (interview score + candidates' ratings; browse is in score order; rank refreshed weekly; cancellations do not change the score). Nothing else. A score-by-quarter chart, reliability bars and a recent-activity list were tried the same day and removed at Maryam's request; the score components and the quarterly review are post-MVP.
- **The agent sends a RECOMMENDATION, never a "report"** (Maryam 19 Oct 2026). On the admin and agent portals the agent's submission is a recommendation: "Recommendations sent", "Recommendation due / overdue / outstanding", "Sent <date>", the interview stage "Recommended". The candidate's own level report keeps its name.
- **An action row (a section holding only buttons) is a block**: `kind="block"`, so no divider
  is drawn above it (Maryam 16 Oct 2026).
- **Never two lines stacked.** A list's last row draws no bottom line of its own; the section's
  divider, or the air after it, closes the list.
- **Tab strips** sit one section gap above and below, on list pages and detail pages alike.

## 6. Components (ported from Phase 1, measured as it renders)

Every component is live at **`/candidate/gallery/`**. Look there before inventing a class. Each one
was copied from Phase 1's computed styles (15 Oct 2026), not from its CSS source, which is restated
across about 40 layers.

| Component | File | What it is |
|---|---|---|
| `Button` | `ui/Button.tsx` | 40px (sm 32), radius 0, 13.5/18/500 at .05 tracking, Title Case by CSS. Kinds: `primary` black, `accent`, `secondary` filled `--rule` grey, `ghost` (transparent, no edge), `link` (accent ink, no box; hugs its line on the agent portal), `danger`, `dangerText` (a quiet red word in a row, the session "Sign Out"), `onDark`. A disabled `accent` keeps the accent look. `asIs` turns off the CSS Title Case for a label Phase 1 prints as written ("Add a Card", "Book a Call with Priya", "Add to Calendar"). Heading actions are 40 tall on the admin and 36 on the candidate. |
| `Confirm` | `ui/Confirm.tsx` | The `.conf` dialog: a solid accent disc with a white glyph, title, description, then Cancel + confirm. **Every delete and log-out.** `stepup` adds the six-digit security code (Phase 1 story 1.6); confirm stays shut until it is entered. Used on: a role delete, a course price change, an early payout release, a discount edit, the Money settings. |
| `Sheet` | `ui/Sheet.tsx` | A centred form sheet (title + X, body, footer of actions). A reason sheet before a confirmation, a small form (rename, holiday). |
| `Toasts` + `lib/store.ts` | `ui/Toasts.tsx` | The prototype store: admin seed records are mutable; `commit(fn, msg)` changes them, re-renders every page reading them (`useStore()`). `toast()` is a no-op behind `TOASTS_ON = false` (Maryam 16 Oct 2026) except a forced message. **ONE toast interaction** (Maryam 17 Dec 2026): slides up into the bottom-right, holds 5s (`TOAST_MS`), × closes it early; ok/warn differ only in the mark. Never hand-draw a toast-like card. |
| `DateFilter` | `ui/DateFilter.tsx` | Our month-grid date picker as a bordered "From: Any" pill (× clears). A list's date range, and a date field in a form. Never a native date input. |
| `BulkBar` | `ui/Table.tsx` | While table rows are selected, the actions for them, floats bottom-centre of the content column, `--dock-gap` 20px above the frame floor (portalled into the shell's `#p0-dock` layer, so it stays put while the page scrolls). One row = its own actions; several = what applies to many. |
| `Stats` / `Stat` | `ui/Figures.tsx` | Figure grid with hairlines drawn as a 1px gap. **2 or 4 cells.** Each cell: mark, black h4 title, grey description, h3 value right. Four across from 900px (frame width); on a phone the value drops under the title, and so does any cell whose content box is under 190px (each cell is its own container), so a title is never cut off beside its value (Maryam 19 Oct 2026). `cols={3}` for a band of 3 or 6. |
| `Facts` / `Fact` | `ui/Figures.tsx` | Facts band: mark, label over value. `cols` 4 (two rows of four) or 3. |
| `DarkCard` | `ui/DarkCard.tsx` | **The black card, whole recipe.** Inset by `--pad-x`, 32 inside, accent haze, head row over a light rule. `slot` holds ONE control or ONE time. `tal` adds "Tal recommends". |
| `QuickActions` | `ui/QuickActions.tsx` | Dashboard action cards, 2 up (3 up from 900px), capped at 784px. The descriptor is static, never queue data. |
| `Table` | `ui/Table.tsx` | Equal-width columns, all left-aligned (every table). Header 13.5 strong over the one rule. No row lines. First row 24px off the header. Cells grey, first column black strong. One page at a time (5/10/25/50) with round page buttons; the active page is an accent disc. |
| Candidate list tables (`.agt`) | `candidate/interviews.module.css` | All Agents and Course Enrollment, laid out like the admin `Table` (Maryam 16 Oct 2026): rows are a subgrid of one shared grid, so a column is as wide as its widest cell and spare width is shared out; header 13.5 Medium black over one rule, no row lines, first row 24 off the header, 24 between columns. Chips show two plus a count. A course's length and cadence share one cell. It is a table once the page column is 820px+ (desktop at 1280); narrower, each row is a stacked card. |
| `Ledger` (restyled) | `ui/Ledger.tsx` | Since 16 Oct 2026 drawn as the admin `Table`: 13.5 Medium black header over one rule, no row lines, first row 24 off the header, grey 13.5 cells, columns sized to their widest cell; cells wrap on a phone instead of scrolling. |
| Profile scenes carousel | `candidate/Profile.tsx` | Phase 1 `.scv-row`: 240px cards with a 3:4 still, play disc, time and a share disc (LinkedIn / Instagram / X); 32px bordered prev/next arrows on the heading scroll the row. CV section headings carry icon-only 32px Add + Edit buttons (`Button` with `label`, no children). |
| `RowMenu` | `ui/Table.tsx` | One kebab per row. The list is portalled above the page because the table wrapper clips it. Phase 1's menu exactly (Maryam 19 Oct 2026): 6px under the kebab with right edges aligned, no inner padding, a 1px `--rule` edge, 46px rows (12 / 16, body 13.5 / 22) with an 18px `--icon-secondary` mark 8px from the label; the lift is `--shadow-menu-soft`, Phase 0's shadow toned down. |
| `PersonCell` / `Status` | `ui/Table.tsx` | A round 28px face + name (+ sub-line). Status is coloured text, never a chip. |
| `Tabs` | `ui/Tabs.tsx` | The `.cs` strip: a `--surface-2` band bleeding to the page edges. The selected tab is white with a 2px accent underline. Counts are captions. Put it in `<Section kind="tabs">`. |
| `Dropdown` | `ui/Dropdown.tsx` | **Never a native select.** `filter` is a 36px bordered "Label: Value"; `form` is a 40px underline. Opens downward and overlays. Options may carry a face (`img`) or right-aligned `meta`. `MultiDropdown` is the form variant that takes several picks: each option leads with the table's row-select box, the menu stays open while picking, the trigger reads "N selected", and the picks show below as chips with a remove cross (Invite User, Change roles; 23 Oct 2026). |
| `Field`, `Input`, `TextArea`, `Form`, `FormRow` | `ui/Field.tsx` | Label 12.5 strong, 8px over an underlined 40px control. Focus is a 2px `--focus` line by inset shadow, so the height never changes. Fields sit 32 apart. A field holding several controls (a chip picker, an option list) takes `group`: a plain group, not a `<label>`, which would forward a click on its words to the first chip. |
| `Search`, `Toolbar` | `ui/Field.tsx` | List toolbar: search on the left (with a clear X), filters on the right. Stands `--sec-h-gap` (16) off the table below it. |
| `Slider` | `ui/Slider.tsx` | The right slider (532px). **In flow at 900px and up: the page column narrows beside it.** Full-frame below 900px. Header 68 with an inset rule, body 24 inset, footer two equal buttons over a hairline. |
| `Dialog` | `ui/Dialog.tsx` | The `.conf` dialog with any action row and an optional fee row (label over amount). Success, upsell, payment. |
| `Overlay` | `ui/Overlay.tsx` | **Every modal renders through it.** It portals into the shell's `#p0-modal` layer, which covers the whole frame, app bar included. Escape and a backdrop click close it. |
| `Disclosure`, `HowItWorks` | `ui/Disclosure.tsx` | The `.found` chevron heading that opens in place; the facts + numbered steps body. |
| `CardPicker`, `PayModal` | `ui/CardPicker.tsx` | Pay from a saved card (radio rows, Default pill). Stripe's "Add Payment Method" is **embedded as a picture** with Phase 1's exact hotspots. Optional `value`/`onChange` (an index) when a page must name the picked card (the receipt). |
| `Receipt` | `ui/Receipt.tsx` | ONE receipt for both portals: title (+ optional line), label/value rows over a hairline, Status as the last row, the total on its own hairline, Close (or a given footer). |
| `ReceiptModal` | `ui/Receipt.tsx` | The candidate's payment receipt, built on `Receipt`. `review`: shown before the charge, "Review your payment", Paying for / Date / Card / Status "Not yet charged", Total to pay, Cancel + "Confirm and Pay $X". Without `review`: "TalentNext Receipt", Status "Paid", Total paid, Close (Payments → View Receipt). |
| `Ladder` | `ui/Ladder.tsx` | The 15-rung level ladder on a black card. Passed rungs accent, current rung deep accent, rungs ahead faint. |
| `Accordion` | `ui/Accordion.tsx` | Rows between hairlines that open in place, one at a time; an optional caption sub-line (the course outline's "Chapter N · X min"). |
| `Modal` | `ui/Modal.tsx` | A plain sheet (no disc): content, then a footer of actions. Through `Overlay`. |
| `PerfChart` | `ui/PerfChart.tsx` | Assessment score by chapter against a dashed average line. Lowest point red with a halo; an "Average score" callout beside the latest point that flips left near the edge; key insight + "View Scores" sheet. |
| `ReviewCapsule` | `ui/Review.tsx` | "How would you rate this course?" pill at the page foot. Opens in place to stars + note, thanks, then disappears. |
| Journey stepper | `candidate/Dashboard.tsx` | "Your journey so far" (Maryam 16 Oct 2026, the form of a reference stepper in our icons and type). Each step is Phase 1's bare 24px state mark (`--jrn-mark`: done `checkFilled` green, current `hourglass` orange, ahead `time` grey), a hairline running on to the next step, then the step's name (`h4`, black) over its state word (`label`, book): **Completed** green, **In Progress** orange, **Upcoming** grey. A line takes the state of the step it leads INTO (orange into the current step, grey into one ahead) and stops 24px short of the next mark. On a wide column (desktop) the row takes 78% of it (`--jrn-max`), so the last step stops well short of the right edge; narrower, it uses the whole column to keep labels on one line. The "Step N of 4" chip sits 8 after the heading: an 8% accent ground, accent ink, no stroke. Four columns from a 600px page column; narrower, it stacks with the mark on the left and the line dropping to the next step. The block takes 8 extra above and below on top of the section gap (36 each side). |
| `ProgressWing` | `ui/ProgressWing.tsx` | The head figure (Phase 1 `.prog`): a big number, a second figure right in link blue, a segmented bar (done / now at 40% / empty), small figures below. The candidate's 90-day progress and the agent's earnings. |
| `CallRow`, `When` | `ui/CallRow.tsx` | The black card's call row: a 78px face, name (+ verified seal), grey lines, the actions at the right end, each 40 tall with a 16px mark (Phase 1 `.crow-a`). `When` is the head row's clock + time in the h4 role. Candidate and agent. |
| `TalOrb`, `TnLoader` | `ui/TalOrb.tsx` | Phase 1's orb markup (`borbMark`), drawn by `styles/orb.css`. `live` animates it (the onboarding hero and survey); without it, it is the flat chrome blob (the admin "Approve Tal proposal" button). `TnLoader` is the three-blade loader. |
| `Chips` / `Chip` | `ui/Chip.tsx` | Phase 1 `.skl`: grey pills, 13.5 book, 12 apart. Skills, permissions, course topics. |
| `Ledger` | `ui/Ledger.tsx` | Phase 1 `.paytbl`: the payments ledger (eyebrow header, hairline rows). Candidate Payments and agent Earnings. |
| `StatusChip` | `ui/Table.tsx` | A 24px round pill with a rule edge, for an integration's or session's state. |
| `KV` | `ui/KV.tsx` | Phase 1 `.kv`: a 184px label column (from 600px; stacked below), the value strong, one hairline per row. `ends` right-aligns values. |
| `PersonRow`, `PersonList` | `ui/PersonRow.tsx` | A list row about a person (Phase 1 `.bk-row` / `.gcard`): optional day/time block against a hairline, a 36px face, name over grey lines, a trailing arrow or an action. At `--pad-x`, no hairlines. `roomy` = 24px rows. |
| `DarkHeadCard` | `ui/DarkCard.tsx` | The black card as one heading row: sparkle + title, the sentence, one action right ("Your Learning Pulse"). |
| Agent calendar | `agent/Availability.tsx` | Daily / Weekly / Monthly. Week + day are a time grid (12–8 PM, 88px an hour, blocks filled by type, the now-line); month is a grid of one-line rows (+N more opens the day). A block opens its card (264px). |
| Admin charts | `admin/Charts.tsx` | The dashboard's Platform Users bars, Interviews line, payout rings and sparklines. Chart text is SVG user units (`--svg-*` tokens), scaling with the chart. |
| `Icon` | `Icon.tsx` | HugeIcons Stroke Rounded (100 glyphs, `lib/icons.ts`); four filled state marks on the 960 box. Sizes: 20 rail · 18 page · 22 row lead. |

**Two containers, two jobs.** The desktop tier — every `min-width: 900px` / `max-width: 899.98px`
rule — queries the FRAME (`@container app`), exactly like Phase 1's one real breakpoint: four
figures across, the three-up quick actions, the course offer's figure row. The smaller component
reflows (600 / 700) query the PAGE column (`@container page`), so a page narrowed by the slider
re-flows its forms and lists. **Why (15 Oct 2026):** once the content gutter (12cqw) landed, the
page column at 1280 is about 835px, so a 900 rule on `page` never fired at desktop and every
four-across grid fell to two. Keep the 900 tier on `app`.

No notification panel or bell: Phase 0 has no notifications (16 Oct 2026).

**How the components were checked (15 Oct 2026):** every screen in all three portals was
captured from the browser (each text element's computed size, line height, weight, tracking,
colour and case; each button's height, padding, fill, edge and icon size) at a 1024 frame and
diffed against Phase 1 at the same stage. What remains is Phase 1 markup that is in the DOM but
not on screen (the collapsed rail's flyout, closed menus), the page headings Phase 0 adds (G5),
and a 4px icon-side padding Phase 1 gives some black-card buttons.

**Component rules carried from Phase 1 (they still hold):**
- **In-page blocks have NO fill** (Maryam 16 Oct 2026, superseding Phase 1's white-fill rule): figure
  and fact cells, filters (dropdown, date), insight blocks, card rows, chips and the calendar are
  transparent so the page gradient shows through. Figure grids draw their hairlines as real
  borders (grid top/left, each cell right/bottom). Floating surfaces keep white: menus, pop-overs,
  modals, sheets, toasts, the selected tab. Grey stays for tracks, hover and the secondary button.
- **A field's line is `--rule` at rest.** On focus it is 2px `--focus`, colour only, with no height
  change.
- **No native `<select>` or date input anywhere.** Use our dropdown and our month-grid picker.
- **Status is plain coloured text, never a chip.** Labels (roles, levels, tracks) are round chips.
- **A cross-reference is the platform link blue `--link`,** underlined where it sits in running
  text or a table: a count that opens a filtered list, a reference that opens its record, a
  "Ready" transcript. An action (Add, Release, Send) stays the accent.
- **A row's actions are one kebab** opening a labelled menu.
- **A table shows one page at a time** (5 rows by default).
- **A disabled Join keeps the accent look** and cannot be pressed. It goes live inside the final
  minute.
- **The agent's Join opens the live call** (`components/ui/Call.tsx`, Phase 1 §60 ported; Maryam
  2 Dec 2026). End call returns to the dashboard, where the black card offers **Rejoin Call**
  (`onDarkStroke`: no fill, white ink, the `--on-dark-border` stroke) and **End Interview** (accent),
  each mark on the left. End Interview confirms ("can't be rejoined"), then the card moves to the next
  upcoming interview. The flow is demo `ui` state only, so a reload starts it over.
- **A dialog sizes to its content.** Header, body and footer all have a 24px inset, and the footer
  has no top divider.
- **A modal overlay covers the whole frame,** app bar included.
- **Every photograph of a person is a disc.** Artwork (covers, badges) stays square.
- **No toasts, and exports make no browser download** (Maryam 16 Oct 2026). An action's outcome shows on the page itself. The ONE exception is **Reset password**, on every portal: no inline password form; the button raises `resetPasswordToast(email)` ("A password reset link has been sent to {email}. Follow the link in the email to set a new password.") through the one shared toast (Maryam 17 Dec 2026).
- **Modal footer buttons fill the width, split equally** (`.sheetF` and `.confA`, Maryam 16 Oct 2026): Cancel and the primary each take half.
- **Dates are `MM-DD-YYYY`.**
- **Courses are self-paced** (Maryam 16 Oct 2026): no "90 days", no weeks, no weekly cadence anywhere. Every chapter is open from the start (no padlock, no "Opens <date>"); progress is chapters done ("Your Course Progress", "N of 13 chapters"); the fourth journey step is "Course Journey" ("13 chapters, at your own pace"); a course is defined by its chapter count (no Length in the admin catalogue); the third dashboard insight is Assessment Average (Session Attendance counted cohort calls). Demo stage names: Course started / Course in progress / Course completed (keys `week1` / `day34` / `day90` unchanged).
- **No scrollbars** (the platform is scrollbar-less), except deliberate carousels.

### TN-22 / TN-77 rules (14 Dec 2026)
- **A date range is ONE field** (`<DateRangeFilter>`, Maryam 14 Dec 2026): one calendar, start then end, can't run backwards. Never two From / To fields on a toolbar. Every picker closes on Escape.
- **Chart filter = Weekly / Monthly / Yearly**, the chart's own view (7 days / Jan–Dec / last 10 years). A year or month with no data is blank (`null`), not zero.
- **Write the copy, don't copy the ticket** (Maryam 14 Dec 2026): a ticket's wording is the requirement, not the UI text. Write short, plain, professional labels ("Last updated at 3:42 PM", not "Figures as of").
- **Every dialog is named by its title and takes focus.** `<Overlay>` moves focus to the first field (else the first button) and gives it back on close; `Confirm` / `Dialog` set `aria-labelledby` on their title.
- **The step-up code has one set of rules** (`STEPUP` in `components/ui/Confirm.tsx`): 10-minute code, resend after 30 s, three attempts then signed out. Prototype: 000000 plays the wrong code.
- **A control the role cannot use is not drawn, never greyed** (Settings read-only, dashboard panels). The permission preview is `lib/preview-role.ts`, prototype chrome only.
- **A dashboard panel owns its states:** `components/admin/PanelState.tsx` (loading skeleton, unavailable + Retry, page empty state). No data is zeros, never a hidden panel.
- **One word for the agent's write-up: Recommendation** (not "report"), and a deadline in copy reads the setting, never a literal "24h".
- **The password eye shows the field's STATE** (Maryam 17 Dec 2026): hidden password = the struck `viewOff` eye, visible = the open `view` eye. One `Pw` in `components/auth/Auth.tsx` serves every sign-in / sign-up screen.
- **A field in error** (Maryam 17 Dec 2026): `<Field error>` turns the underline `--support-error` red (2px on focus) and puts an `info` mark + the message under it in the same red. One standard for every form. Reset Password refuses an empty or malformed email with "Please enter a valid email address."
- **No autofill tint** (Maryam 17 Dec 2026): a value picked from the browser's suggestions just fills the field, no blue ground, on every field. One rule in `styles/base.css`.
- **Log Out, never Sign Out** (Maryam 17 Dec 2026): every menu item, button, confirm and message says log out / logged out. Onboarding carries the account control top-right (`<AccountLogout>`, the app bar's trigger with Log Out as its only item) on every screen.
- **No courses, no quiz score** (Maryam 17 Dec 2026): the candidate journey is two steps, Leadership Quiz then Interview & Levelling (onboarding and dashboard). It stays BELOW the greeting, and each step keeps its four-step width (a quarter of the row) so the line never stretches across the page. A candidate never sees a quiz score, only the track.
- **No agent rating for a candidate** (Maryam 17 Dec 2026): no stars, score or interview count on any candidate screen. Where the rating line was (Tal recommends card, booking head, agent profile) the agent's email shows as plain secondary text, no icon, breaking after the "@" when it wraps. Course ratings are separate and stay.
- **A black button hovers to the brand red** (Maryam 17 Dec 2026): `.primary:hover` is `--accent`, every portal. The call screen's black on/off toggles are state controls and keep their own hover.
- **An agent may list no expertise** (Maryam 17 Dec 2026): the agents list and profile then show a hyphen. In the agents table the email never sets the column width (`.emailFit`), so the Book column stays inside the page.
- **A list with nothing to show uses `<EmptyResult>`** (Maryam 17 Dec 2026, `components/ui/EmptyResult.tsx`): a quiet mark, a heading and one line, centred where the rows would be, and the table header hides with it. One component for every portal (admin Interviews, Finance and the candidate's All Agents search use it now). Never a bare line of text.
- **Back arrow to page title is ~16px, not ~30** (Maryam 17 Dec 2026): `.phBack` pulls the title in by 14 (`margin-right`), every portal's `<PageHeader>`; its 40px tap box is unchanged.
- **The candidate's agent cards read the agent record** (Maryam 17 Dec 2026): name, email (not "Talent agent") and the agent's real expertise tags, never an assessed level range, on the call card and every candidate surface. The range stays where staff set it (admin) and on the agent's own profile.
- **A quick-action card is ONE width whatever the count** (Maryam 17 Dec 2026): ≥900 every card is the two-up width (386); a third or fourth card wraps to the next row, never squeezes the row to 3 or 4 up. Every candidate stage leads with View Your Profile + Open Quiz Results (`QA_ALWAYS`). The rail's Dashboard mark is HugeIcons Dashboard Square 02.
- **The candidate's report promise is 48 hours** (Maryam 17 Dec 2026, was 24): How it works, the agent profile figure, the held stage line and countdown. Internal agent/admin deadlines are separate and unchanged. **How it works opens expanded** on first view; the candidate may close it. Accordion text tucks 8px under its title. My level's ladder accordion has no "Moving up" row and no row mentions a course.
- **Join opens 10 minutes before the start, and then Reschedule is gone** (Maryam 17 Dec 2026, was 5): the booked stage reads "In 10 minutes" with a live Join only, on the dashboard, Interviews, the agents list and the agent profile. Two days out (`resched`) shows Reschedule and a disabled Join.
- **No Payments module for the candidate in Phase 0** (Maryam 17 Dec 2026): off the rail and unrouted (`/candidate/payments/` is not found); `components/candidate/Payments.tsx` is kept for a later phase.
- **The candidate Profile has two tabs, no counts** (Maryam 17 Dec 2026): My profile · Privacy settings. No completeness count, no Linked accounts tab, no My courses tab and no "Total courses taken" fact (`<Linked>`/`<Courses>` kept, unreached). Description: "Maintain your profile information and manage your privacy preferences."
- **ONE ROW COMPONENT, `<SettingRow>`** (Maryam 17 Dec 2026, `components/ui/SettingRow.tsx`): every "title, a grey line under it, an action at the end" row on all three portals (privacy and sign-in settings, account deletion, admin Login & security, integrations, sessions, every `<ToggleRow>`). Gaps stated once: 16 above and below, **6 title to line**, 24 text to action, 16 mark to text; a hairline between rows, none after the last. Never hand-roll a row: the old `.srow`, `.closeB`, `.row`/`.tg` styles are deleted. A fixed value ends in `<LockTip>`.
- **ONE TOOLTIP, `<Tooltip>`** (Maryam 17 Dec 2026, `components/ui/Tooltip.tsx`): a white chip, `--rule` hairline, the menu shadow, label type in primary ink, on hover and keyboard focus. Never a native `title=` (the browser's grey tooltip) and never a dark pill. The disabled-switch hint, the email lock, the collapsed side menu's names and the admin hints all use it.
- **The interview-recording card is ONE shared `<RecCard>`** (ui/RecCard; agent interview page and every Super Admin page; Maryam 17 Dec 2026): a SQUARE black `--surface-dark` tile (44×44) with a white video mark (no captured frame yet), the file name and "Size · N MiB" (the file size, not the length; derived from the length as a placeholder), and a trailing **download** icon button (was a play mark). With `href` the file name links to the recording's page; the card itself is not a link.
- **"Intent", never "Aspiration"** (Maryam 18 Dec 2026): the onboarding answer is labelled Intent everywhere — the candidate profile fact and its edit field (was "Intent aspiration"), the Super Admin candidate detail fact, the gallery. Data keys are unchanged.
- **Every date is US format, MM/DD/YYYY** (Maryam 18 Dec 2026), on all portals; a time, where one is shown, follows as "· 6:30 PM". A table's When/Date column shows the date ONLY (the admin candidate-detail interviews read `dpFmt(b.date)`, not the weekday slot). The agent schedule's day block is the date too (was "Thursday, 27th"). Seed strings were moved to the format (agent slots, level "Confirmed 08/21/2026", audit, TXNS); stored ISO stays internal and is formatted with `dpFmt` / `dayDate`. Month-and-year CV spans ("Jan 2024") are not dates and stay.
- **Save / Update is disabled until something changes, on every edit modal and screen, every portal** (Maryam 18 Dec 2026). A form compares its draft to the values it opened with (`JSON.stringify` snapshot, or the record's own fields) and enables only on a real change: admin Edit candidate / agent / staff, Assessment range, Change roles, Edit course, Edit role, Edit onboarding question, Rename department, Edit holiday, Edit notification template, Edit discount, candidate Update Logo; the profile sections, settings groups, permissions, time zone, working week, My Profile and price change already did. Create/Add forms are not gated this way.
- **No Quiz results anywhere** (Maryam 18 Dec 2026): removed from the Super Admin interview detail (the "What {name} wants to talk about" note stays) and from the candidate dashboard's quick actions; `Quiz` / `QuizModal` / the result page stay defined, unreached. The NIL microsite's own quiz flow is untouched.
- **Super Admin talent agent detail** (Maryam 18 Dec 2026): head = name, verified, ★ rating to one decimal "· N candidates" (how many rated), the email alone beneath, the status beside the menu; six blocks three to a row — Total earnings (Fees paid in full), Interviewed (Sessions conducted), Member since (Account created), Explorer / Builder / Trailblazer fee (Per interview) — on our own icons; every candidate cell in its tables carries the email beneath; Upcoming interviews has no Status column; ratings always read to one decimal (5.0); section descriptions are one plain line each ("Interviews scheduled with this talent agent.", "Interviews this talent agent has conducted.", "Evaluations this talent agent has submitted, with the proposed level."); Earnings is a table, one row per interview off the payout record — Candidate (email beneath) · Interview date · Amount (the agent's share) · Funded by (always "Platform" for now: candidates pay nothing yet) — no Recorded column, no figure blocks ("What this talent agent has earned per interview, and who funded it.").
- **Talent agent menu** (Maryam 18 Dec 2026): a talent agent's menu is View · Edit · Deactivate on the All Users row, and Edit · Deactivate on the detail page (Reactivate replaces Deactivate once deactivated; an invite keeps Resend / Cancel). Pause / Restore listing, Set assessment range, Override training gate and Invite as candidate are not drawn: out of scope.
- **Super Admin internal user (admin) detail** (Maryam 18 Dec 2026): the same shape as the candidate and agent pages — the photo head (name, verified, email beneath) with a menu of Edit only (an internal account cannot be deactivated for now), then eight fact blocks four to a row: Role · Status · Job title · Department · Phone · Added · Invited by (the inviter's name, no photo, never a raw id) · Last signed in. No permissions chips, no recent activity.
- **Detail-page photo head** (Maryam 18 Dec 2026): every person detail head (candidate, talent agent, admin, level change) is `.idhead.fit` — the photo exactly as tall as the name + email beside it (h3 name + 4 + desc = 44, `--avatar-id-fit`), 12px (`--s04`) from the text. A fit head names the person in the h3 role so the sum holds.
- **No sideways scroll where the table fits** (Maryam 18 Dec 2026): the shared table's actions column is `min-width` 48 and grows to its "Actions" header; a fixed 48 let the 50px header spill 2px past every table and made All Users scroll sideways with room to spare.
- **All Users table: one fixed column set for every role filter** (Maryam 18 Dec 2026): User · Roles (was "Type") · Status · Last active · Joined · Actions. Role-specific figures (level, track, rank, score, department…) are on the person's detail page, not the list.
- **Edit candidate slider (Super Admin)** holds First name and Last name only — no Level, Course or Status (Maryam 18 Dec 2026).
- **Deactivate modal (Super Admin)** (Maryam 18 Dec 2026): Deactivate stays disabled and GREY until a reason is picked (`.danger[disabled]` greys like the primary, all portals); under the Reason, one line: "They are signed out immediately and can’t sign in again. The record, role and history stay intact so the account can be reactivated."
- **Super Admin: no Integrations module** (Maryam 18 Dec 2026). **Candidate detail** (Maryam 18 Dec 2026): the email alone under the name; beside the kebab the account state at 13.5px strong, Active green / Deactivated red; nine facts three to a row (three rows) (Track, Current level, Member since, Current role, Industry, Years of experience, Aspiration, Phone number, Postal code — phone and postal code authored placeholder); Interviews is a table (Type, Talent agent, Price, When, View Transcript, "View Transcript" and "Download" (download icon on its LEFT) as black underlined links, toast-only; the section closes with a divider) with no scenes or video banner; Courses, Payments, Linked accounts and Quiz results are removed.
- **Agent My profile follows the candidate profile** (Maryam 17 Dec 2026): six facts (three fees, Experience with Calendar 03, Who you can interview, Interviews; Assesses removed) in two rows of three; About is its own edit out of Edit Details (empty: a plus at the heading's right over "No introduction added.", 16px heading → line); Edit Details is a FormGrid; Discard red, Save disabled until changed. Both My profile and Public profile heads use `.idhead.fit` (photo as tall as the name + email, 44px) and the Public profile sub-line is the email, not "Assesses". The candidate's heading-action sizing rules in `primitives.module.css` now cover the agent portal too.
- **"Evaluation", never "recommendation", for the agent's post-interview report** (Maryam 17 Dec 2026), on the agent AND Super Admin portals: Pending evaluations, Send Evaluation, Your evaluation, Evaluation due/outstanding/overdue, the Levelling Evaluation tab, notification templates and Settings copy. The agent's proposed level reads "Proposed level". "Tal recommends" a COURSE (catalogue, candidate portal) is a different thing and keeps its word.
- **Agent interview page: "Tal's evaluation"** (was "Tal's recommendation"; Maryam 17 Dec 2026): the summary paragraph with accent phrases, then "Tal identifies the candidate as **{type}**.", then three labelled parts, each an h4 over a description: **What earns {track}** · **What holds it below the next level** · **Ask in the room** (`Iv.talParts`, authored placeholder).
- **Agent Pending evaluations rows** (Maryam 17 Dec 2026): name, then the candidate's email, then "First interview · date". A row past its 24-hour report deadline carries a **"Report N days overdue"** chip to the right of the name: the shared **`<Badge>`** (ui/Badge: caption type, strong, `--accent-text` on `--accent-tint`, round), the same pill as the candidate's "Recommended" chip, via `PersonRow`'s `badge`. On that interview's page the fourth "The interview" figure is **"Due"** with the same words in `--accent-text`, in place of "Recording". Seed: Farah 2 days, Petra 4 days (authored placeholder).
- **A talent agent cannot cancel an interview, and never adds one to a calendar** (Maryam 17 Dec 2026): a booking lands in their calendar on its own. The upcoming interview's black card carries Join Call only; the cancel-with-reason sheet is removed.
- **Agent interview page** (Maryam 17 Dec 2026): "Candidate brief" is now **"Candidate intent"**, its line the intent the candidate picked at onboarding (one of INTENTS; `ivIntent`, authored placeholder), closed by a divider. Then "What {first} wants to focus on" as its own section, with **"Booked on"** = the booking date alone (MM/DD/YYYY, no "Paid at booking"). **Before the interview opens by default and sits on the page ground** (no tint).
- **Talent agent: first interviews only in Phase 0** (Maryam 17 Dec 2026): the seed's re-interviews are first interviews (track predicted by the quiz). **Every agent black card and every Your schedule row names the candidate's email** under the name (`ivEmail`, authored placeholder first.last@gmail.com).
- **The talent agent portal has no Earnings and no Standing module in Phase 0** (Maryam 17 Dec 2026): the rail is Dashboard, Interviews | Profile, Log out; `/agent/earnings/` and `/agent/standing/` are not routed.
- **The talent agent's first module is "Dashboard"**, not Home (rail, top bar and trail; Maryam 17 Dec 2026), the same word the candidate portal uses.
- **No agent rating anywhere on the talent agent portal** (Maryam 17 Dec 2026): not on the dashboard (its third figure is now **Pending recommendations**, the live count of interviews still to evaluate, "Waiting for your evaluation"), not in My profile's facts, not on the Public profile's identity line, not on Standing (rank, interviews held, cancellations; "How your standing works"). The Super Admin portal is unchanged.
- **Talent agent prototype STAGE** (Maryam 17 Dec 2026): the prototype menu carries a Stage picker on the agent portal, **Interviews booked** (default) and **No upcoming interviews**. The second draws the dashboard with NO black card, Upcoming interviews at 0 and the subline "What needs your attention today."; the Interviews page's Upcoming tab shows the shared `EmptyResult` ("No upcoming interviews"). One source: `useAgentUpcoming()` (agent/Call.tsx).
- **My profile's edit forms are ONE fixed three-column grid** (`<FormGrid>`, ui/Field; Maryam 17 Dec 2026): every field takes one column, a 4th/5th field wraps to the next line at the same width, never stretched. Details (7 fields → 3/3/1), Experience, Education, Licenses & certifications, Time zone (1 field, one column). A textarea (About me) and a checkbox row sit outside the grid, full width. About me's textarea carries NO field label: the section heading already says "About me". One column below a 700px page column.
- **No Log Out button on a profile page** (Maryam 17 Dec 2026): log out lives in the rail and the account menu only.
- **No Interview scenes on the Phase 0 profile** (Maryam 17 Dec 2026). **An empty CV section reads one plain line**: "No experience added." / "No education added." / "No licenses or certifications added." / "No skills added.", desc grey, no "Use Add…" instruction (the section's Add sits right above it).
- **About me edits on its own** (client + Sarah, 17 Dec 2026): its own ghost pencil and Discard / Save, never inside Edit Details. **Empty, it follows the other empty sections**: a ghost plus at the heading's right opens the editor and one plain line reads "No introduction added." (Maryam 17 Dec 2026, replacing the hint + "Add About Me" link). **Heading → content is 16 on every profile section**, controls or not: a title-only heading's icon controls no longer add height.
- **A facts band fills its rows** (Maryam 17 Dec 2026): `<Facts>` lays a count that divides by three but not four (3, 6, 9) three-up, everything else four-up, so six facts are two rows of three; an even three-up band stays two-up on a phone. `cols` still overrides.
- **The Industry fact's mark is HugeIcons Factory** (`factory` in `lib/icons.ts`, stroke 1.5), wherever an Industry fact shows: candidate profile, admin person detail, gallery (Maryam 17 Dec 2026). **Aspiration's mark is HugeIcons Target 02** (`target`) so it no longer repeats My track's flag; **Track's mark is HugeIcons Stairs 01** (`stairs`) on every Track / My track fact: candidate profile, admin person detail, course catalogue (Maryam 17 Dec 2026). **Years of experience's mark is HugeIcons Calendar 03** (`calendar03`), candidate profile and admin person detail (Sarah, delivery lead, 17 Dec 2026; replaced Calendar 02).
- **A row or section action that is not the page's main action is the grey `secondary` button at `size="sm"`, the Edit Details size, with its mark LEADING the label** (Maryam 17 Dec 2026): Reset password, Disconnect, the in-place edit pair Discard Changes + Save Changes on every portal (both `sm`, icons leading; dialog footers keep full size). **Discard is `dangerSoft`**: `--accent` ink and mark on the light `--accent-soft` #feeceb wash, `--accent-tint` on hover. **Save is disabled until the draft differs from what was saved**, and Discard restores it (Maryam 17 Dec 2026), Edit, Edit Details, Send a test, Availability, Transcript, Save Draft, Upload. Icon-only pencils stay ghost. The photo picker copies LIVE Phase 1: "Your photo" header, the two tabs sharing the width (`<Tabs fill>`), one grey secondary upload button. With an image in the disc it reads "Upload New Photo" and the disc carries a RED delete badge (the profile pencil badge's format, `--accent` ground, `.pencilDel`); empty, it reads "Upload Photo" over a `--rule` #efefef placeholder disc (darker than `--surface-2`, so it reads on the white modal). No Remove button. The footer reads "Update Profile Image" and is disabled until a new image is in the disc (Maryam 17 Dec 2026).

### Mobile parity with Phase 1 (audit, 16 Dec 2026)
Phone (below 600px) rules ported from Phase 1, each stated once in its shared component:
- **A table becomes stacked rows** (`Table`, `Ledger`): no header; the first cell is the row's title, every other cell reads its column name left and its value right, one hairline between rows. The pager stays one line (the "1–5 of 7" count goes).
- **A list row stays one row** (`PersonRow`): words wrap inside their column, the arrow stays at the right end; beside a day/time block the face goes. Only a row with an action wraps.
- **Black-card actions:** the call row's actions (Join, Rejoin + End, Reschedule + Join) span the card below 900 (Phase 1 .crow-a); on a phone every black-card action spans the card (Open Chapter, Book a Call, View Course), and a quiet head link (View All Agents, View Other Courses) sits under the title at the left edge, never alone at the right (Maryam 17 Dec 2026).
- **The recommendation card on a phone:** a 64px face (`--avatar-rec-s`) beside the name and rating, the reason and call length full width below (Maryam 17 Dec 2026, reversing the 220px stacked photo that filled the first screen).
- **Auth forms:** the one action spans the column, words left and arrow right (below 900).
- **App bar:** the page name only, no parent crumb; the page's back arrow is the way up.
- **Section header:** when it has a description, the words keep 240px, so a button beside them drops below; a header with no description ("Pay with" + Add a Card) keeps its action on the same row, and an icon action stays on the right.
- **Profile scenes carousel** runs past the right margin to the wall.
- **The black card is 32 inside, 24 on a phone** (Maryam 17 Dec 2026: 32 left a 290px column on a 400 phone).
- **The course card's head button** (Continue to Payment) spans the card below 900; a quiet head link (View Other Courses) stays at the row's end. `Button` stamps `data-kind` so a card can tell them apart.
- **A page-end button on its own** (`Section kind="block"`: Enroll in Course, Book Your Interview) spans the column on a phone, words left and arrow right.

At every width (Phase 1 parity, same audit):
- **Scene stills:** a 44px play disc with a 20px glyph (`--scene-play`), the chooser's disc 32 / 16 at desktop (`--scene-play-sm`); the pick box is 20px, 8px in from the corner.
- **Strengths / Growth Areas tag** is a tinted pill (the card's hue at 12%) at the right end of its title row. On a phone the Interview Date drops its divider when it stacks under the agent.
- **Saved cards** are separated by a hairline inset to the gutter.

Tablet (audit 16 Dec 2026, compared at 744 in both phases' tablet frames):
- **Fact and figure grids run four across from a 600px page column** (was 900), so a tablet reads an 8-fact profile as two rows of four and a stat band in one row, as Phase 1 does.
- **The agents and course lists** keep Book / View Course compact at the end of the card's figures row at every stacked width, phone included (Maryam 17 Dec 2026: six full-width black bars down one list).
- **A pair of call-row buttons in a wrapper** (`<Stack row>`) shares the width like two bare buttons; the wrapper takes no height or padding of its own (it used to take the button's 40px and spill its second button out of the card).

Phone alignment pass (Maryam 17 Dec 2026, every candidate and agent screen reviewed at 390):
- **A figure grid (`Stats`) is one column on a phone**, value at the right; two across left titles wrapping and values at different heights.
- **A facts band (`Facts`) stays two across and its rows line up** through a subgrid, so a two-line label pushes its neighbour's value down with it.
- **A quiet header action ends on the right margin** (Add a Card, Availability, the pencil and plus), and beside a heading + description an icon action lines up with the heading. A button that drops under a description starts at the left edge (Save Scenes).
- **An identity's action takes its own row on a phone**, from the left edge; a primary (Book Priya) spans it.
- **A page-end action spans the column on a phone** (Confirm Booking); a pair (Save Draft + Send Recommendation) shares it.
- **Quick actions:** when one card carries the profile ring, every card's mark takes the ring's 40px slot so the titles line up; otherwise the mark is the bare 18px glyph.
- **No filler images:** profile scene cards are 180px on a phone (two show), the course card's Rating takes its own row, the chart drops its average callout on a phone (the grid above states it), and saved-card brand marks fill their box.

### Responsive audit (24 Dec 2026)
Stated once in the shared component named, all portals:
- **A page heading with a description or a search field puts its actions on their own row on a phone** (`PageHeader`), left edge, under the words. A kebab or a status stays beside the title.
- **The toolbar is two full rows on a phone** (`Toolbar`): the search spans the column, the filters share the next row equally, the date range takes a row of its own and its calendar opens from the left.
- **A stacked table row:** the kebab is at the right on EVERY row, the select box shares the title's line, an empty cell prints no label, and page numbers that do not fit drop to a second line.
- **The bulk bar on a phone** sets each action's icon over its label.
- **The slider below 900** ends at the bottom of the frame; its footer is always in view.
- **The live call below 900** fills the screen with the feed and keeps the controls at the foot; with Session details open the feed is 16:9 and the details fill the rest. (Replaces Phase 1's 16:9-only feed.)
- **An odd fact at two across fills its row.** Three-fact bands included.
- **A chart keeps its axis text at the caption size**: on a phone its rows grow taller and a month reads as its first letter.
- **Every control answers at least a 24px tap** (padding cancelled by a negative margin, or an `::after`), with no change to the drawing.
- **The prototype button lifts over any bar marked `data-foot-bar`** (Pay, bulk actions, slider footer, call controls) below 900.

## 7. The guard: why drift cannot ship

`npm run build` runs three checks before Next.js builds. Any finding stops the build.

1. **`scripts/guard.mjs`** checks `.tsx` files.
   - A page in `app/` may not carry `style={…}`, a hex colour or `rgb()`.
   - A component may only pass CSS custom properties inline.
2. **Stylelint, all CSS.** Outside `tokens.css` it refuses:
   - a hex, named colour or `rgb()`
   - a px/rem value in margin, padding, gap or font-size
   - a numeric font-weight
   - a raw radius
3. **Stylelint, `app/**/*.css` (page files).** These may not set margin, padding, gap, font,
   colour, background or border at all. That is the primitives' job.

## 8. Per-screen exceptions (Maryam-approved only)

Format: `screen · what differs · why · date`.

- `styles/orb.css` · the one CSS file outside the guard: a byte copy of Phase 1's orb and
  loader layers (132-orb, 135-tblob, the tn-loader rules), because the orb is artwork with its own
  gradients and motion · 15 Oct 2026.
- Agent calendar weekday heads · uppercase with .8 tracking (`--cal-dw-ls`) · Phase 1 draws the
  time-grid day abbreviation that way; it is the one place capitals survive besides card wordmarks
  · 15 Oct 2026.
- Onboarding "Let's Get Started" link · `--accent-text`, where Phase 1 hard-codes the retired
  accent `#bd2a2a` · following the token, not the stale hex · 15 Oct 2026.
- `/nil/*` (Next in Leadership run-up) · its own brand: navy + lime, a condensed display face,
  its own sizes and weights (700/800), all from the `--nil-*` token block and read only by
  `components/nil/` · it is another company's microsite, carried over from Phase 1's 30-nil.css,
  which made the same exception · 15 Oct 2026. Phase 1 §63's two rules still reach it: nothing
  is set in capitals, and its buttons take the body size at 500 in Title Case.

## 9. Responsive: part of done

- Candidate and Talent Agent are verified at **390, 744, 1024 and 1280** in the same task as the
  change.
- Super Admin is designed and checked at desktop only (1024, 1280).
- 900px is the one real breakpoint (the rail becomes a drawer below it).
- **A screen is done only when all of the following hold:**
  - no sideways scroll
  - nothing past the frame edge
  - no two-line button label
  - no unstacked two-column block on a phone
  - no console errors
- Measure with the browser pane **open** (`window.innerWidth === 0` means nothing is measurable).

## 10. Copy and voice

- **Tal appears in three places only:**
  - "Tal recommends" on the candidate dashboard
  - "Tal's read" on the agent's evaluation
  - Tal's proposal on the admin Level Approval page
- **No em dashes in anything Tal says.**
- **`GLOSSARY.md` is the source of truth for every term and for US English style** (content audit, 23 Dec 2026). Where a rule below quotes older wording (Levelling, catalogue, Specialities, Interview register, Preliminary quiz, Recommendation sent, Sign-in & security, "This cannot be undone"), the glossary's term is what the product now says.
- **Copy came from Phase 1 and was then edited by that audit; do not re-copy Phase 1 wording over it.** When porting, remove only words about a cut feature (cohorts, cohort
  leaders, points, ranks, achievements, certifications, Tal chat, Tal summaries).
- **Supplied copy is kept exactly** as Maryam gives it.
- **Admin dashboard: "Needs your attention" is HIDDEN** (Maryam 16 Oct 2026), behind `ATTN_ON = false` in `components/admin/Dashboard.tsx`; the dashboard opens on Platform at a glance.
- **No "escrow" in any visible copy** (Maryam 16 Oct 2026, matching Phase 1): Funds held / Gross held / Payout state, Returned reads Refunded. Code identifiers keep `escrow`.
- **Settings → Departments follows story 11.1** (Maryam 16 Oct 2026): columns Department / Users assigned; Add, Rename and Delete, no Retired state and no Restore. **No staged Discard / Save** (Maryam overrode the story's staging): Add and Rename apply from their sheet, and Delete asks in a confirmation modal first. Delete is refused while any user is assigned ("Move them to another department first"). Rows carry checkboxes; the bulk bar offers Rename + Delete for one row, Delete All for several. A rename carries onto user records. Names are letters, numbers, spaces and `&`, 1–100 characters, unique. The original Super Admin has no department. With no departments the group reads "No departments have been added yet. Users cannot be invited until at least one exists." and the invite's Department dropdown is disabled with the same line. The prototype keeps its five seeded departments rather than shipping empty.
- **The word is "users", never "staff"** in any visible copy (Maryam 16 Oct 2026): "internal user", "Users assigned", "User details". Code identifiers may keep `staff`.
- **Coursework** (candidate, week 1 and day 34 only — it goes at day 90 as in Phase 1): the module is the LightspeedVT iframe filling the content column, no page header. The mock is `public/lsvt/index.html`, copied from Phase 1's `LS_SCREEN` (chapter menu → chapter → completion), a third-party picture outside the design system.
- **Course Enrollment is in the rail only at `assessed` and `promoted`** (Phase 1: closed once enrolled, story 18.1).
- **Every table: EQUAL GAPS BETWEEN COLUMNS** (Maryam 19 Oct 2026, asked more than once; never opt-in). Each column is as wide as its widest cell and the spare width is shared out equally, so the space from the end of one column to the start of the next is the same everywhere; every cell is left-aligned, numbers and fees too. Built into `Table` (a CSS grid: data columns `auto`, the select box and the kebab `max-content`) and `Ledger`. A column never shrinks below its content; a table too wide for its column scrolls sideways. NOT equal-width columns (the first attempt left a short column with a wide gap after it).
- **An agent's pages show the agent's fee, never "Free"** (Maryam 19 Oct 2026). The first interview is free to the candidate only; the agent is still paid. The admin talent-agent detail and the interview pages opened from it show the fee.
- **Both payment pages' "Pay with" column runs the full content width** (Maryam 26 Oct 2026): the course Payment page and the re-interview Checkout (`.col.full`), so "Add a Card" sits at the right end of the row. Neither is capped at `--bk-col` any more; only the booking page keeps that centred column, around its Calendly picture.
- **DISCOUNT CODES ARE FUNDED BY NEXT IN LEADERSHIP** (Maryam 26 Oct 2026). One rule in `data/discounts.ts`, read by the admin module and every candidate price. A discount is a percentage or a fixed amount off, and ONE "Applies to" choice says what it covers, each with at most one follow-up: **Whole platform** (automatic, no code; while live it comes off every course and interview price, shown by `ui/Price.tsx` as the old price struck through beside the new one), **Tracks** (pick tracks: every course and interview on them), **Courses** (pick courses), **Interviews** (no follow-up: always off the whole price the candidate pays; there is no commission / platform-fee part to pick, a discount is the candidate's). The Tracks and Courses pickers carry an "All" row saved as `["*"]`, so tracks or courses added later are covered too. Candidates type a code under "Have a discount code?" (`ui/DiscountField.tsx`); a live whole-platform sale shows there as an applied chip; a typed code replaces it only if it takes off more (they never combine). The receipt adds "Price" and "Discount (CODE or sale name)" lines. There is no first-interview code. The create form carries no footnote. Every code is UNLIMITED: no usage limit and no per-candidate limit, so there is no "Exhausted" status; a code ends by its end date or by deactivation, and a live code can only have its end date changed.
- **EVERY CANDIDATE PAYMENT SHOWS ITS RECEIPT BEFORE THE CHARGE, AND KEEPS IT IN PAYMENTS** (Maryam 26 Oct 2026). On a re-interview checkout ("Pay $X") and a course payment ("Pay $X and start"), the button opens `ReceiptModal review`: what is being paid for, today's date, the card picked, the total (no status line, Maryam 26 Oct 2026). Cancel returns to the page with nothing charged; "Confirm and Pay $X" takes the payment and continues as before (re-interview → "Payment successful" → Pick a slot → calendar; course → enrol → "Enrollment Confirmed"). The confirmed payment is recorded (`purchase()` in `data/payments.ts`, held in the demo's `ui.purchases` for the visit) and appears at the top of Payments → Previous Transactions with the SAME receipt, Status "Paid". A recorded purchase replaces the stage seed row of the same id (buying E3 shows today's date and the chosen card, not the seed's). A first interview has no payment, so no receipt. Booking the slot after a paid re-interview keeps the candidate on their stage (day 90) rather than moving them to the first-interview "booked" stage.
  - **The Talent Agent's side** (Maryam 26 Oct 2026): every row of Earnings → Payments carries "View Receipt" (the candidate's blue link), opening an **Interview Receipt** on the same `Receipt`: Interview (kind · candidate), Held on, Candidate paid, Commission (20%), Paid to (the payout account), Status (the row's own, in its colour), total **Your fee**, all from the per-track fee for that candidate (`payFee`, `priceFor`), so it matches the interview's fee panel. An agent buys nothing, so there is no review-before-paying step.
- **THE CANDIDATE BOOKS A FIRST INTERVIEW WITH NO PRICE WORDING AT ALL** (Maryam 26 Oct 2026; supersedes the 16 Oct "Free" label and its `FreeFee` component, now deleted). Nowhere on the first-interview path does a candidate see "Free", "$0", "Complimentary" or a price: the dashboard Tal card shows only "45 mins call"; the agents list drops its Rate column (`.agt.noRate`, four columns); the booking page's agent head shows only "45 mins call"; "Interview Booked!" reads "You have booked an interview with {agent}."; How It Works drops its "Fee · First interview free" fact (three facts); Payments has no row for it (nothing was paid). The flow is Book → calendar → Confirm booking, no payment step. The day-90 RE-interview is unchanged: Rate column, "$X Interview Fee", checkout, "for $X". The Terms' clause 3 (`data/profile.ts`) drops "Your first interview is complimentary." too and now opens "Re-interviews and course enrollments are charged…" (was "Subsequent interviews…", which only read against the removed sentence).
- **Super Admin My Profile**: the photo is `--avatar-id-fit` (44px), as tall as the name + email beside it, not the 72px identity disc (`.idhead.fit`); the 8-cell facts grid is its own block section, one section gap (28) under the identity head (Maryam 16 Oct 2026).
- **Portalled layers find their host before the first paint and draw nothing until they do** (`Overlay`, `BulkBar`, `Slider` use `useLayoutEffect`). A modal first drawn inline in the page and then moved into `#p0-modal` flickers and jumps to the centre (Maryam 16 Oct 2026).
- **No notifications in Phase 0, on any portal** (Maryam 16 Oct 2026): no bell or notification panel in the top bar; no Notifications tab in the candidate or agent profile; Super Admin Settings is two tabs, Platform and Login & Security (Notification Templates and Notifications are gone). The old components stay defined, unrouted, for an easy restore.
- **Account menu "Switch to …" rows lead with that portal's person photo** (24px disc, `--avatar-menu`), as in Phase 1; glyph rows share the same leading width so every label starts on one line (Maryam 16 Oct 2026).
- **Finance is one module, Discount codes** (Maryam 18 Dec 2026): Transactions, Payouts, Fee settings and Reconciliation are removed from the Super Admin rail and unrouted (their views stay defined in `Finance.tsx`). Discount codes is a top-level module with no sub-menu, at `/admin/discounts/` (detail `/admin/discounts/<id>/`), with its own HugeIcons `discount` tag icon. Nothing links to the removed pages: the dashboard's "View Transactions" link and the redemption rows' link to a transaction are gone.

- **All users has no Bulk import or Export button** (Maryam 18 Dec 2026): the heading carries Invite User only. The `/admin/users/import/` page stays routed but nothing links to it.
- **Every interview detail reads like a person's detail page** (Maryam 22 Dec 2026, replacing the same day's block-only layout): heading "Interview details"; then the candidate head (round photo, name, email) with the stage, the evaluation status and the menu on the right; then ONE band of four blocks (Talent agent, Type, Scheduled, and Interview fee while booked or Reschedule history after); then "What {first} wants to talk about" as the quote; then, once held, **Recording** as a one-row table (Recording, Length, Transcript, SCENES consent, and a black underlined Download link with the download icon, toast-only, like the candidate and agent detail pages: recordings are downloaded, not viewed) and **Payment** as blocks. Payment: re-interview = Candidate paid, Agent fee, Commission (20%), Payout state; first interview = Paid by (TalentNext), Agent fee, Payout state. Evaluation is never a section: held "Evaluation due within 24h" amber / "N days overdue" red; awaiting approval "Evaluation awaiting approval" / "Approval N days overdue"; settled "Evaluation approved" green. Dropped from Payment: Total booking value, Funding source, transaction reference, the Finance footnote.
- **MVP scope on Interviews: no payouts, no recording length, no SCENES** (Sara, delivery lead, 22 Dec 2026; supersedes the Payment, Length and SCENES parts of the rule above). The interview detail's four blocks are Talent agent, Type, Scheduled and **Interview fee** at every stage (the agent's fee; no commission); there is NO Payment section. Reschedule history is not a block: it shows as a line under the band only when the interview was moved (placement is Maryam's design call). The Recording table is Recording, Transcript, Download. The register drops Payout state; the Recordings register drops Length, SCENES consent (column + filter) and the Withdraw SCENES consent action; the recording page's tab is "Recording" with no Interview scenes; the rail leaf reads "Recordings & transcripts". The `reported` stage reads **Evaluated** (was Recommended), matching the agent portal's "Pending Evaluations" wording.
- **The interview detail shows the candidate's rating and a not-held reason** (Sara, delivery lead, 22 Dec 2026, both shown before). Once the interview has happened (not booked, not Not held), a **"Candidate review"** section closes the page as label/value rows (Maryam 22 Dec 2026, off the old screen): **Rating** = five stars with the date under them, **Comment** = the candidate's words, read off `PAST_IVS` for that candidate and agent; "{first} has not rated this interview yet." when there is none. A Not held interview names its reason UNDER the stage, small (caption), both in the register's Stage column and at the top right of the detail page (Maryam 22 Dec 2026); `b.reason`, authored placeholder (bk4 "Nobody joined", bk9 "Agent did not join"). A Not held interview also shows "What {first} wants to talk about", like a booked one. **There is no Resolved stage or tab** (Maryam 22 Dec 2026, Resolve is out of Phase 0): `resolved` / `awaitcand` bookings read as Not held; seed bk7 (held, recorded, paid out) is Evaluated.
- **An evaluated interview links to its evaluation** (Maryam 22 Dec 2026): at the top right, after "Evaluated ·", a black underlined **View Evaluation** link (`txLink`) replaces the green "Evaluation approved" status; it opens the level approval for that candidate and agent (`/admin/levelling/approvals/<id>/`, else the candidate's Level change). Held and awaiting-approval interviews keep their status text. Seed piv5 (Emma Novak) and piv6 (Sofia Marin) are authored placeholder evaluations so every evaluated interview has one.
- **The Recordings & transcripts row menu is download-only** (Maryam 22 Dec 2026): Download Recording, plus Download Transcript once the transcript is Ready (`downloadTranscript`, toast-only like the recording). No Delete recording action. The table has no Status column and no Status filter (Maryam 22 Dec 2026); columns are Candidate · Agent · Interview · Transcript · Actions.
- **Override is off the Levelling log row menu** (Maryam 22 Dec 2026; see the correction below, detail pages keep it). The Levelling log row menu is View only, and a level approval offers **Approve Agent’s Evaluation** / **Approve Tal’s Evaluation** (renamed 22 Dec 2026 from "… proposal"; their confirmations are titled "Approve agent’s evaluation?" / "Approve Tal’s evaluation?") plus Reviewer override. The agent training-gate override is not levelling and stays.
- **No Direction in levelling** (Maryam 22 Dec 2026): the Levelling log has no Direction column or filter, and the level-change detail has no Direction block. The detail is two full rows of three blocks — Levelling (the move with its letters, "E1 (A, L) to E2 (A, L, E)", so no separate Acronyms block) · Talent agent · Approved by / Date · Source · Transcript — with candidate-portal icons (stairs, user, verified, calendar03, flag, captions). The name row shows the email only and stands a 32px section gap above the blocks.
- **Journey steps read mark · name + status · line** (Maryam 22 Dec 2026, candidate dashboard ≥600): each step's name and its status (Completed / In progress) sit to the RIGHT of its mark, the joining line runs after the words at the mark's centre. Below 600 the vertical list is unchanged. The steps row FILLS the column: the joining line stretches between the steps (Maryam 22 Dec 2026, last word, after an 80 then 160px fixed line); the heading row stands 24 above the steps.
- **"Open quiz results" is an ALWAYS quick action on the candidate dashboard** (Maryam 22 Dec 2026, reversing 18 Dec's removal): it rides `QA_ALWAYS` after View your profile on every stage, trophy mark, "View your quiz results.", and opens the quiz dialog.
- **The booking calendar is OUR component, not the Calendly picture** (Maryam 22 Dec 2026; `components/candidate/BookingCalendar.tsx`). It keeps the picture's composition (brand panel left: TN mark, "TALENTnext Agent", "Interview Booking"; then "Select a Date & Time" with the month grid beside a times column; the brand panel stacks on top below a 720px column) with her reference's colours: an open day is an `--accent-soft` disc with `--accent-text` numerals, the chosen day a solid `--accent-text` disc with white numerals, a closed day plain grey; a time is an `--accent-text` outlined button that fills when picked. The month row has a chevron at each END with "Month YYYY" centred (prev is disabled on the current month). The times column is headed by the chosen date (MM/DD/YYYY) over "Available times". A grey time-zone banner sits above the card: "Times are shown in your time zone, **<zone>**. To see them in another time zone, update it in Profile." (underlined link). Confirm stays disabled until a time is picked; changing the day clears it. Open days (weekdays in the next fortnight) and their times are authored placeholder.
- **Booking an agent who turned their availability off** (Maryam 22 Dec 2026): the book page keeps its trail ("Interviews › Book <agent>") and shows only the shared empty state, centred: the group mark, "This agent is not available any more.", "Choose another Talent Agent to book your interview." and a black **All Agents** button to the agents list. `EmptyResult` gained an optional `action`. Seed: Hana Kim has `available: false` (authored placeholder).
- **The candidate Interviews page carries no agent listing** (Maryam 22 Dec 2026): it is the candidate's own interviews (scheduled, held, past) and How it works. When the next step is an interview (`new`, or the re-interview at `day90`), a plain section (no card, no stroke) says so: heading ("Book your interview" / "Book your re-interview") + one line on the left, a **Choose Your Agent** button at the right end to the agents page, and a divider under it before How it works, which carries the listing. How it works step 4 reads "Your report stays in your account. Your confirmed level determines which course you can enroll in."
- **A track fee is a positive amount only** (Maryam 22 Dec 2026; `FeeFields`, used by Invite User, Mark as Talent Agent and Edit talent agent): the field takes digits and one decimal point (2 places), so a minus can't be typed; 0 shows "Enter an amount above $0."; Save / Send Invite stays disabled until every picked track holds an amount above 0.
- **Level approval blocks** (Maryam 22 Dec 2026, off her reference): Candidate · Agent · Interview ("First interview · MM/DD/YYYY") · Recommendation sent (date and time). No rating, no Source block.
- **Level approval is ONE view, no tabs** (Maryam 22 Dec 2026): the Evaluation / Transcript tabs are gone. The recording section is "Interview assets": the recording card carries an underlined **View transcript** link left of its download mark (`RecCard`'s optional `onTranscript`), which opens the transcript (search + topic filters) in the right slider. A Failed transcript shows no button and says so in the section line. `RecSection` passes `onTranscript` through (and takes an optional heading `action`).
- **Levelling detail pages show the interview as a one-row table, not a card** (Maryam 22 Dec 2026, off the candidate detail's Interviews table): section "Interview", columns When · Transcript (underlined **View Transcript**: the right slider on a level approval, the recording's Transcript tab on a level change) · Recording (underlined **Download** with its mark). `IvAssetsTable` in admin/People.tsx. Supersedes the "Interview assets" card.
- **Override is removed from the Levelling LOG's row menu only** (Maryam 22 Dec 2026, correcting the earlier "no override anywhere"): the level-change detail keeps its kebab **Override**, and a level approval keeps **Reviewer override** beside the two Approve buttons. The reviewer-override modal follows her reference: context is the agent's proposal only, "Set level to" starts on "Select", no letters are pre-picked, the reason placeholder reads "Required"; Set Level stays disabled until level, letters and reason are given.
- **Onboarding questions has no Add Question in Phase 0** (Maryam 22 Dec 2026): the question set and its order are fixed; each row's menu is **Edit** only (no Move up/down, Turn off or Delete).
- **Discount codes page has no Export and no "funded by" line** (Maryam 22 Dec 2026): the description reads "Every discount code, what it applies to, when it is valid and how much it has given away."; the only header action is Create Discount Code. The discount detail and a discounted transaction's discount panel drop their "Funded by" row too.
- **A discount code's Applies to is fixed once it exists** (Maryam 22 Dec 2026): editing a SCHEDULED code shows Applies to and its Tracks/Courses read-only (as a live code already did); the other scheduled fields stay editable. The edit note reads "The code and what it applies to are fixed for the life of the code." The discount detail's facts are a 3-across block grid with no "Summary" heading.
- **Admin Settings has no Sessions or Interviews group, and the account menu has no General settings** (Maryam 22 Dec 2026): Settings shows Departments and Finance settings; General settings is reached as a tab of My profile, so the account menu lists My profile, the switches and Log Out.
- **Back always returns to the previous screen** (Maryam 22 Dec 2026): every back arrow (`PageHeader`'s, the auth cards', the NIL phone step) goes through `BackLink`/`useGoBack` in lib/navHistory.tsx, which steps back in the browser's own history when the screen before was in the app, so the platform arrow and the browser back land on the same page; the arrow's href is only the fallback for a page opened directly. `NavTracker` in the root layout keeps the per-tab stack. The breadcrumb parent stays a hierarchy link.
- **The agent's name on a booked interview card opens their detail page** (Maryam 22 Dec 2026): the shared `CallRow` takes an `href`; the candidate's row links Priya to /candidate/interviews/agents/priya/ on every stage, like the Tal-recommended card.
- **Every table shows 10 rows per page by default, on every portal** (Maryam 22 Dec 2026): the shared `Table`'s default page size is 10 everywhere (was 5 outside the Super Admin).
- **A talent agent's Specialities are picked, not typed** (Maryam 22 Dec 2026): editing opens the shared multi-select dropdown (picks as removable chips in the field) over the fixed 16-item `SPECIALITY_OPTS` list in data/agent.ts; no free-text add.
- **The talent agent changes their photo the candidate's way, at the candidate's size** (Maryam 22 Dec 2026): the agent profile head drops `.fit` so the photo is the candidate profile's size; while Edit Details is open the photo carries the pencil badge, which opens the candidate's own `PhotoSheet` (upload / delete, Update Profile Image live only for a new image). The new photo shows on My profile and Public profile.
- **The talent agent's Past interviews table opens a read-only past interview** (Maryam 22 Dec 2026): columns Candidate (photo, name, email beneath, like the admin listings) · Interviewed · Level; no Follow-up or Depth. Each row and its menu's **View** open /agent/interviews/<id>/view/: the pending-evaluation page's sections (The interview, Interview recording, Tal's evaluation, Your evaluation) with the evaluation read back: the ladder shows the sent rung, TALENT letters show only the chosen chips, and Why this level / Strengths / Growth areas / Additional notes are each a label over the sent text (32 between fields). The interview figures end with Final level; an evaluation not yet sent says so with an Evaluate Now button.
- **Roles & permissions: leaving an unsaved edit asks first** (Maryam 22 Dec 2026). While a role's permissions are in edit mode with ticks changed and not yet updated, opening another role from its collapsed row shows a `Confirm` ("Discard your changes?", "Your changes to {role}'s permissions haven't been saved. They will be lost if you open another role.", Cancel / Discard Changes). Discard drops the draft, leaves edit mode and opens the clicked role; Cancel keeps editing. With no changes made, the other role just opens.
- **Candidate and Talent agent are default roles** (Maryam 22 Dec 2026): the Roles table lists Super Admin, Candidate, Talent agent first, each with the Default badge and no menu; Accounts counts every user holding the role. They hold no admin-module permissions, so they are not rows in the Permissions accordion.
- **Each permissions table has a "Select all" row while editing** (Maryam 22 Dec 2026): directly under the header, one box per column (View / Create / Edit / Delete) that ticks or clears every grantable permission in that column; it reads ticked when all of them are on; a column with none shows a dash. Same in the role edit accordion and the Create Role slider.
- **Course catalogue menus follow the tab** (Maryam 22 Dec 2026): Live = View · Edit · Make Draft · Archive; Draft = View · Edit · Make Live · Archive; Archived = View · Edit · Restore. Change price and Delete are off the list menu (the course detail keeps its own). Make Draft / Make Live confirm first.
- **Course catalogue: Sync Now** (Maryam 22 Dec 2026): a secondary "Sync Now" (renew icon) sits left of Add Course; under the two buttons, right-aligned, a caption "LightspeedVT synced MM/DD/YYYY · h:mm AM". Sync Now stamps the current time. Prototype: nothing is fetched.
- **Every empty state sits in the middle of the space left, both ways** (Maryam 22 Dec 2026): `EmptyResult` and the admin list empty states carry `.empty-fill`; `styles/base.css` stretches the scroll area's column, page and section to the height under the page head and centres the empty block in it. Pages with rows are unaffected.
- **A stacked KV value pulls its label to the top** (Maryam 22 Dec 2026): a value carrying `data-kv-top` (the interview's Rating: stars over the date) aligns its label with the first line, not the baseline.
- **The candidate profile has no avatars** (Maryam 22 Dec 2026): the photo modal ("Your photo") is the profile image only, upload or delete, with Update Profile Image; the Profile image / Avatar tabs and the ten avatar discs are gone. `AVATARS` stays in `data/profile.ts`, unused.
- **No commission anywhere on the Super Admin** (Maryam 22 Dec 2026). The agent fee fields (`FeeFields`: Add a user → Talent agent, Mark as Talent Agent, Edit talent agent) are Interview tracks + a fee per track only: no "Interview commission (%)" field and no "Candidates pay …" line. A saved agent keeps the default commission in data so the candidate-side price maths still reads; it is never shown or set by the admin. The interview detail shows no commission (Payment was already removed).
- **Edit talent agent is the invite slider's Talent agent fields** (Maryam 22 Dec 2026): First name, Last name, Email (read-only), then a "Talent agent" block (the invite's `RoleBlock`, without its delete) holding Interview tracks + per-track fees, Candidate types they interview, Years of experience. No assessment range fields. Sample agents carry authored-placeholder `types` / `years` so the form opens filled.
- **Adding or removing a role always takes a reason, and it is mandatory** (Maryam 22 Dec 2026): roles are changed inside **Edit** (an internal user's Edit carries a Roles multi-select); as soon as the roles differ from what they hold, a required "Reason for the role change" field appears and Save Changes stays disabled until it is written. The Change roles and Mark as Talent Agent sheets carry the same required Reason, though neither is in a menu any more.
- **Every user menu is View and Edit only; no user can be deactivated in Phase 0** (Maryam 22 Dec 2026, Deactivate removed the same day): the All Users kebab, for every role, is View · Edit; Deactivate, Reactivate and the bulk Deactivate All are gone, and with no bulk action left the list has no row-select boxes; Change Roles, Mark as Talent Agent and the separate "Edit Agent Details" are gone. A detail page's kebab is Edit alone. A **Super Admin is View only**: never edited, so its detail page has no kebab. An invited account still offers Resend Invite · Cancel Invite.
- **An admin tab strip remembers its tab for the visit** (Maryam 22 Dec 2026): open a row and come back (back arrow or trail) and the list is on the tab you left, not All. `usePageTab(def)` in `lib/store.ts`, keyed by the page path; used by every admin tab strip (Interviews, Catalogue, Finance registers, the interview and level-approval detail tabs). A reload resets it.
- **A recording is downloaded, never opened or played, everywhere** (Maryam 22 Dec 2026): one helper, `downloadRecording(cand)` in `ui/RecCard.tsx` (toast-only, "a download link will reach your notifications, valid 7 days"). The interview detail menu and the Recordings register row read **Download Recording** (download icon) where they said Open recording / Play; `RecCard`'s file name is no longer a link to the recording page and its download button now acts; the Download links in the interview and candidate detail tables use the same helper. Transcript links still open the transcript.
- The Super Admin dashboard description reads "See what needs your attention and follow users, candidates, interviews and level changes." It names only the panels shown; earnings is hidden in this version, so it is not mentioned (Maryam, 23 Dec 2026).
- The dashboard "Overdue evaluations" block reads "past the 48-hour deadline" (Maryam, 23 Dec 2026). The Platform Settings report deadline value is unchanged.
- All users filters (Maryam, 23 Dec 2026). Candidate role: Status + Track only, no Level filter. Talent agent role: Listing (All / Listed / Not listed / Invited / Deactivated, no Paused) + "Candidate types" (All / Top Performer / Athlete / Leader / Entrepreneur / Team Player), the types of candidate the agent interviews. The Training and Assesses filters are removed. Each agent's types are an AUTHORED PLACEHOLDER (§74, `agTypes`, a stable name-hash set) until the seed carries the field.
- All users Role filter ends with "Super Admin" (Maryam, 23 Dec 2026); All users now lists Super Admins too (`usersBase` drops only employers), and `roleMatch("admin")` reads the `admin` role directly.
- Super Admin My profile (Maryam, 23 Dec 2026): no Permissions section and no Phone fact on General settings; Login & security has the Password row only (no Phone number row). Subtitle "Your account details and sign-in."
- A setting-row action button (`SettingRow` `.a`, e.g. Reset Password) is the SHORT 32px secondary on every portal, the admin included; the admin's 40px `sm` override does not reach it (Maryam, 23 Dec 2026).
- Dashboard "Internal users" means every role other than candidate and talent agent; its line reads "Custom roles" (Maryam, 23 Dec 2026).
- Dashboard "Level changes" blocks are Talent agent approved · Tal approved · Admin overrides, counted off the levelling log's decided-on (agent proposal / Tal proposal), replacing Promoted / Moved down (Maryam, 23 Dec 2026). Internal users line reads "Custom roles".
- US spelling: "enrollment", "enroll in" everywhere in the product copy (Maryam, 23 Dec 2026).
- The dashboard "Tal approved" block uses the robot `bot` icon: Tal is a robot (Maryam, 23 Dec 2026).
- Roles & permissions accordion (Maryam, 23 Dec 2026): ONE row open at a time, opening a row closes the previous. While a role is in edit mode, opening any other row (or pressing another row's Edit) asks the "Discard your changes?" confirmation first, whether or not anything changed. Every other row keeps its Edit button during an edit.
- An Actions column never sorts, on every portal: the shared `Table` drops the sort control on any column labelled "Actions" (Maryam, 23 Dec 2026).
- No Export button anywhere on any portal: removed from Interview register, Recordings & transcripts, Levelling log, the Finance registers and the module page header (Maryam, 23 Dec 2026).
- MVP has ONE interview type, "First interview" (Maryam, 23 Dec 2026): every Type cell, fact, filter option, levelling source, agent interview line and the dashboard interviews chart read "First interview"; no "Re-interview" label is shown. The data keeps its `kind`; only the label is fixed (`bkType`, `kindLabel`, `srcLabel`).
- Date range filter (`DateRangeFilter`, every portal): placeholder "Select date range", and the empty field already holds its selected width (241px) so it does not grow when a range is picked (Maryam, 23 Dec 2026).
- Recording / transcript downloads show NO toast; the control stays clickable and does nothing visible (Maryam, 23 Dec 2026).
- Transcript pages (agent + admin) have the search only: no topic chips after it and no "Marked scene" label on a line (Maryam, 23 Dec 2026).
- Recordings & transcripts description: "Every interview recording and its transcript." (Maryam, 23 Dec 2026).
- Page descriptions audited against page content on all three portals (Maryam, 23 Dec 2026): candidate interview report "Your level, the scenes to keep and your interview details."; agent dashboard "Your earnings, your next interview and quick actions."; admin Settings "Departments and finance settings for the platform." The rest already matched.
- Onboarding questions (Maryam, 23 Dec 2026, off her reference): description "The questions a candidate answers when they create an account. Reword them here; what each answer feeds stays fixed."; columns # · Question · Answer type ("Single select" / "Free text") · Options · Feeds (the stored field key: cohort_intent, door_selected, current_role, industry, years_working) · Actions, no Status. Edit question slider: Answer type + Feeds as read-only facts, the Question with a 0/300 counter, the options as underline fields with a six-dot drag handle to reorder (arrow keys too); a dropdown keeps "Other" last, not editable.
- Discount scope reads "Platform-wide" (was "Platformwide") (Maryam, 23 Dec 2026).
- AN ICON NAMES ITS TERM, never a loose metaphor (Maryam, 23 Dec 2026: "how come the funnel is relevant to discount type"). Each fact's mark is the HugeIcons glyph whose subject IS the label. Discount detail: Code = Coupon 01 (`coupon`) · Status = Status (`status`) · Discount type = Percent Square (`percent`) · Discount = Discount Tag 02, the TILTED tag (`discountTilted`) · Applies to = Check List (`checkList`) · Tracks = **Stairs (`stairs`)** · Courses = book · Valid = calendar · Redemptions = Ticket Check (`ticketCheck`) · Value given away = **Wallet (`wallet`)**. (Tracks and Value given away were briefly Route 01 and Money Send 01; both reverted 23 Dec 2026 — the stairs mark is the track's own, see the rule below.) The Discount codes module (rail) uses the tilted tag too. All pasted from @hugeicons/core-free-icons, never drawn.
- NO COURSES OR SCENES ON THE CANDIDATE SIDE IN THE MVP (Maryam, 23 Dec 2026). The stage menu offers only Next in Leadership run-up, Account creation, Onboarding, Just joined, Interview booked, Interview reschedule, Interview held and "Levelled" (`MENU_STAGES`; the course stages stay in `STAGES` for order checks, default stage `assessed`). The rail is Dashboard · My level · Interviews · Profile: Course enrollment, Coursework and Course progress are gone. The levelled dashboard card is "Your level is set" (View My Level, View Interview Report), never a course offer; the interview report has no scenes and no "Enroll in Course"; the candidate copy (how-it-works, notification settings, terms, privacy) no longer promises a course. The admin course catalogue is untouched.
- The candidate profile shows the EMAIL under the name, not a username; the Nickname field is gone (Maryam, 23 Dec 2026).
- Deactivate always uses the `deactivate` icon, never the close cross (Maryam, 23 Dec 2026).
- Dashboard level blocks read "Agent's level, approved by an admin" / "Tal's level, approved by an admin"; the All users agent filter is labelled "Candidate types they interview" (Maryam, 23 Dec 2026).
- A TRACK READS THE STAIRS MARK, WHEREVER A TRACK IS SHOWN (Maryam, 23 Dec 2026: "use the stairs icon that we're using for the tracks everywhere ... wherever we are showing something relevant to track"). Candidate profile "My track", admin candidate/user Track, course detail Track, the discount detail Tracks fact and all three "Candidates by track" dashboard cards take `stairs`; the per-track marks those cards used (location / work / flag) are gone, so the three read as one family.
- TRAILBLAZER IS OFFERED WHEREVER A TRACK IS OFFERED (Maryam, 23 Dec 2026). The course catalogue Track filter and the course form's Track field list Explorer · Builder · Trailblazer, both from `TRACK_LEVELS` in `Catalogue.tsx` so they cannot drift apart, and the form's Levels field scopes to T1–T5 for a Trailblazer course. The two top-track courses (Executive Strategy & Vision, Leading Through Change) are back on Trailblazer, so the filter option is never empty. All Users already offered all three.
- A QUICK-ACTIONS ROW FILLS THE WIDTH IT IS GIVEN (Maryam, 23 Dec 2026: "a quick actions needs to come to a single line, but it is going to two lines because of the fixed width ... the widths are not filling in"). At >=900 the row is `repeat(auto-fit, minmax(280px, 1fr))`, so three cards sit on ONE line at 1440 and stretch to the content column. This REVERSES the 17 Dec "one card width, whatever the count" rule, whose fixed 384px track could never take a third card below a ~1200px column however much room was spare. 280px is the floor at which a card's title and its one-line descriptor still read; below it the row drops a column rather than squeezing.
- PAST INTERVIEWS ARE THE EVALUATED ONES ONLY (Maryam, 23 Dec 2026: "a past interview will always have something to show in your evaluation"). The agent's Past interviews tab lists `st === "done"` records; an interview still waiting on the agent stays in Pending evaluations instead of appearing in both, so a Past row can never read "Evaluation pending" or open on "Evaluate Now". The table's **Level column is removed** (Maryam, 23 Dec 2026) — Candidate · Interviewed · Actions.
- A MULTI-SELECT'S PICKS CAN SIT BELOW THE FIELD INSTEAD OF INSIDE IT (`MultiDropdown chipsBelow`, Maryam, 23 Dec 2026: "take the chips out of the field and have the field its own space"). The control is UNCHANGED — the same trigger, the same chevron, the same menu with its own check boxes — only the picks move out, so a long list no longer fills the field and leaves nowhere to click; the trigger keeps its placeholder. Below the field the picks are the platform's ordinary CHIP, the size the section's read view and the Industries and Intents rows use (not the small in-field pill, which was only small to fit the trigger), each keeping its × so one can be removed without opening the menu. On the agent profile's Specialities. There is NO separate Add button and no free-text entry: the section is already in its edit state, so clicking the field is the way in. (A pass that replaced the control with a text input plus a native `datalist` and an Add button was WRONG and is reverted — a dropdown is ours, never the browser's.)
- THE AGENT'S TIME ZONE SECTION IS ZONE ONLY, THE SAME ONE THE CANDIDATE HAS (Maryam, 23 Dec 2026, off her mock). "Time zone & working hours" becomes **Time zone**, description "Your availability and bookings are shown in this time zone.", one kv row and a pencil; the edit form is the single searchable zone dropdown. **Working days and Working hours are dropped** from both the read and the edit views, so the agent and candidate sections are one pattern. Nothing read them: an agent's bookable times are the SHIFTS under Availability (`Slots.tsx`, its own per-day start and end), which is what a candidate books against, and the working week was a second looser statement of the same thing. `WorkWeek` keeps `days` / `start` / `end` and the section leaves them untouched, so a form for them can return without a data change. The device-zone confirmation is unchanged.
