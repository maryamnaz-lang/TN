#!/usr/bin/env python3
"""Assemble the single self-contained v24 file."""
import base64, re, pathlib, re

here = pathlib.Path(__file__).parent
css = '\n'.join((here / f).read_text() for f in
                ['01-foundation.css', '02-components.css', '03-product.css', '04-fixes.css', '05-refine.css', '06-polish.css', '07-final.css', '08-last.css', '09-avatar.css', '10-lattice.css', '11-type.css', '12-tone.css', '13-motion.css', '14-desktop.css', '15-course.css', '16-ai.css', '17-auth.css', '18-contain.css', '19-accent.css', '20-group.css', '21-ask.css', '22-noedge.css', '23-ink.css', '24-dash.css', '25-modhead.css', '26-agent.css', '27-tal.css', '28-frame.css', '29-consistency.css',
                 # TEMPORARY — the Next in Leadership run-up. Last because it
                 # patches nothing: every rule in it is under `.nil`, which no
                 # earlier layer mentions, so its position in the cascade is
                 # the one place it cannot cause an argument. Delete this
                 # entry with 30-nil.css and nil.js.
                 '30-nil.css',
                 # The portal switch and the Cohort Leader's pages. After nil
                 # for the same reason nil is last: everything in it is either
                 # a new component (`.pswitch`) or scoped to
                 # `[data-portal="leader"]`, an attribute no earlier layer
                 # mentions — so its place in the cascade cannot be argued
                 # with, and the corrections it makes to shared components
                 # (`.tbl`, `.kv`) have to land after those components' own
                 # layers to be corrections at all.
                 '31-lead.css',
                 # The dashboard's "This week" card and the progress ring.
                 # Last, on the same argument as the two above: everything in
                 # it is a new class (`.wkc*`, `.ring*`) that no earlier layer
                 # mentions, and the one rule that IS a correction — §10's
                 # label column, at the foot of the file — has to land after
                 # the layer it corrects to be a correction at all.
                 '32-week.css',
                 # Tal's page summary at the head of every page. Last because
                 # it is the one layer that has to beat §25 — §25 states the
                 # band's Tal card as a named-area grid inside a container
                 # query, and a query is its own cascade tier, so the only way
                 # to restate that card's shape is from a later layer INSIDE
                 # the same query. Everything else in it is gated on
                 # `.talsum`, a class no earlier layer mentions.
                 '33-talsum.css',
                 # The rail: the count's red, the accent on the module you
                 # are on, and the mark-becomes-menu corner. After §33 and
                 # after §19 in particular — §19 paints every accent fill in
                 # the product from a GENERATED list, so a fill that must NOT
                 # be accent can only be corrected from later than it.
                 '34-rail.css',
                 # Booking an interview inside Tal's thread. LAST, and it has
                 # to be: every rule in it takes a page indent off a component
                 # that is being borrowed into a chat bubble, so it can only
                 # be a subtraction if it lands after the layer that stated
                 # the indent — §07 for the agent card, §10 for the slot grid,
                 # §15 for the fact rows. The one rule that is not a
                 # subtraction widens a Tal bubble that has a card in it, and
                 # that is §27's cap, so it too can only be answered from
                 # later. Everything else is `.bkw` / `.bk-*`, which nothing
                 # earlier mentions.
                 '35-book.css',
                 # The Cohort Leader's other seven modules — Cohorts, one
                 # cohort, one candidate, Course Reports, Sessions,
                 # Evaluations, one decision, one summary, Messages,
                 # Certifications and the leader's own profile. Last for §31's
                 # reason and only that one: every rule in it is either a new
                 # `.ldr-*` class no earlier layer mentions, or a correction
                 # to a shared component (`.tq`, `.cardrow`, `.steps`) that
                 # has to land after that component's own layer to be a
                 # correction at all. It does not compete with §35 — nothing
                 # in either file names a selector the other does.
                 #
                 # ELEVEN VIEWS AND NO ADDITIONS TO §10.15's OPT-OUT LIST,
                 # which is the test of whether a pass reused the design
                 # system or forked it: every section on those pages is built
                 # from `.stats`, `.facts`, `.tbl-wrap`, `.tile-stack`,
                 # `.cardrow` or `.gcard`, so the desktop label column comes
                 # out right without being argued with from inside a container
                 # query.
                 '36-lead2.css',
                 # Three corrections that can only be corrections from the
                 # end of the list: the card rail's own closing rule (§26
                 # takes the rule ABOVE the rail off and never gave it one
                 # below), Tal's chip without its fill (§12 states the fill
                 # and the sheen, §19 restates both — a variant has to be
                 # later than the later of the two), and the week card's
                 # promoted chapter button, which is a class no earlier layer
                 # mentions. Nothing in it competes with §35 or §36.
                 '37-refit.css',
                 # THE SCENES. A new component and the only layer in the file
                 # that patches nothing at all: every selector in it is
                 # `.scene*`, a prefix no earlier layer mentions, so it could
                 # sit anywhere and is put last because that is where a new
                 # thing goes. It DOES reach into two shared components — the
                 # interview row's kit strip and `.ivlist`'s label column —
                 # and both of those have to be later than §10.15 and §15 to
                 # be corrections, which the end of the list gives for free.
                 '38-scene.css',
                 # TAL'S WIDGETS, UNBOXED. `.tw` carried a background (§03)
                 # and a border (§10) from when these were read in the side
                 # panel, where the bubble had no frame. On the ask page the
                 # bubble has one, so every widget was a box inside a box with
                 # 31px of gutter. This takes the inner frame off and puts the
                 # spacing back — plus the action row's missing gap, the
                 # headline that was a bulleted list of one, and the figure
                 # rows set closer together than their own line leading.
                 #
                 # LAST, and load-bearing: it corrects §10 (the border and the
                 # ground), §27 (the bubble) and §03 (every gap), so it can
                 # only be a correction from after all three. It names no
                 # selector §36, §37 or §38 mentions.
                 '39-talwidget.css',
                 # THE EMPTY STATE WEARS §33's SPHERE. §33.6 replaced the
                 # head band's flat Tal mark with a CSS-only gradient sphere —
                 # chevron, specular highlight, breathing glow, a conic band
                 # of light turning across it — at 32px. The 132px mark at the
                 # head of an unstarted conversation was still the flat PNG
                 # blob, so Tal had two faces on two screens a person sees in
                 # the same minute. This puts the sphere on the larger one.
                 #
                 # The four backgrounds are all proportional and copy across
                 # untouched; the box-shadow glow is PIXEL lengths and is
                 # x4.125, which also means `tal-sphere-glow` cannot be reused
                 # (it animates those same 32px shadows) — hence a scaled
                 # `-lg` pair. `tal-sphere-spin` is a bare rotation and is.
                 #
                 # LAST: it takes §27.1's `.tal-mk` background OFF, CORRECTS
                 # §27.4's -6px bottom margin (that number is measured against
                 # the PNG's soft tail; a hard-edged disc has none, so it goes
                 # positive), and runs §33.6's spin. All three have to exist
                 # first. Nothing in §34-§39 names its selectors.
                 '40-talorb.css',
                 # THE MONTH CALENDAR AND ITS POPOVER. A new component rather
                 # than a correction, so its position in the order is almost
                 # free — it names `.cal*` and nothing else in the product does.
                 # It is LAST for the two places it does touch something older:
                 # it hands `.cal-slot.next` §19's `--on-brand-fill` flag so a
                 # control inside a gradient block inherits on-accent ink, and
                 # its phone block restates the grid from §10's own breakpoint.
                 # Both have to land after the layers that state them.
                 '41-cal.css',
                 # A ROW'S STATUS BESIDE ITS TITLE, its subject in its mark.
                 # `.row-st` and the `.rst-*` row classes are names no earlier
                 # layer mentions, so the position is nearly free — it is last
                 # for the one correction it makes, §02's `display:block` on
                 # `.cardrow-t` and `.gcard-b h3`, which it takes off ONLY for a
                 # title that contains a status (`:has()`). §11 restates those
                 # titles' type without touching display, so nothing between
                 # §02 and here is in the way.
                 '42-rowstatus.css',
                 # AN EMPTY STATE OWNS THE PAGE IT IS ON. Three things: §10.15's
                 # label-column opt-out list extended (restated inside the same
                 # container query, per trap 3 — it cannot be outranked from
                 # outside one), the page made a flex column so the section can
                 # take the height that is left, and the actions folded into the
                 # centred block. Scoped with `:has(> .sec > .empty)` throughout,
                 # so it reaches only a page that carries one. Nothing in §41 or
                 # §42 names `.empty`, and §02 is the only layer that lays it
                 # out, so this has to land after §02 and is otherwise free.
                 '43-empty.css',
                 # THE PEEK — the agent's "see how you appear" preview as a
                 # third column in `.shell-body`, in flow beside the page rather
                 # than over it (§27's notification panel is absolute and comes
                 # with a scrim, and a thing you are comparing against must not
                 # be dimmed). `.peek*` is a prefix no other layer mentions; the
                 # only thing it reaches outside itself is `--pad-x` on `.page`,
                 # a variable rather than a rule, so its position is free.
                 '44-peek.css',
                 # AN INFORMATION SECTION ON A QUIETER GROUND. `.sec.tint.info`
                 # redeclares `--surface-2` on the element so §12's whole tone
                 # system resolves against #fbfbfb with nothing restated — the
                 # same move §37.11c makes for `.tint-2`. `.info` is a name no
                 # earlier layer mentions and the one thing it touches is a
                 # token, so its position is free; it is last because that is
                 # where a new thing goes.
                 '45-info.css',
                 # A STATUS NOTE IS A CARD AGAIN. §12.510 takes the fill off
                 # every `.note` — right for the plain summary note it was
                 # written about, collateral for `.warn` / `.err` / `.succ`,
                 # which are statuses and were left as coloured text with a
                 # padding-left for a ground that was no longer there. LAST,
                 # because it corrects §12, which corrects §02.
                 '46-statusnote.css',
                 # A PLATE WITH NO FACE PACKS ITS TEXT TO THE TOP. §15 centres
                 # `.plate`'s columns against each other, which is right for a
                 # card carrying a `.plate-who` and wrong for the faceless ones
                 # the agent's enabling stages draw — there the text column is
                 # the shorter and centring pushed the heading 50px down. After
                 # §15, which is all it needs.
                 '47-plate.css',
                 # THE AGENT CARD'S STARS ARE 16px, on the candidate's three
                 # agent-card rating rows and nowhere else. It WAS a gradient
                 # too — pink #FBB2D4 to orange #E98B46, given as a spec — and
                 # that is reverted: it drew salmon on a card that already has
                 # an orange CTA, and it left the two portals rating on
                 # different-coloured stars. The colour is §15.949's
                 # `var(--star)` again, restored by DELETING the mask rather
                 # than by restating anything, which also retires the build's
                 # one duplicated icon path. Late because it restates §03.104's
                 # 13px; the layer's own note carries the whole argument.
                 '49-agentstar.css',
                 # TAL'S MARK IS THE IRIDESCENT SPHERE, EVERYWHERE. The asset
                 # swap is done above, at `__TALCIRCLE__`, so every one of the
                 # sixty-odd places that reads `--tal-mark` picks it up with no
                 # rule changed. What this layer is for is the two places that
                 # do NOT read the token: §33.6's 32px CSS sphere in the head
                 # band and §40's 132px port of it on the chat empty state,
                 # both of which draw a sphere out of gradients and keyframes
                 # and would otherwise sit next to the real one. It turns both
                 # off — pseudo-elements, animations and the reduced-motion
                 # blocks with them — and corrects the two MEASURED margins
                 # (§27.4's -6px, §40's +16px) that were derived from the old
                 # PNG's soft tail. LAST of the two sphere layers: it can only
                 # subtract §33 and §40 from after them.
                 '50-talsphere.css',
                 # THE TAL CHAT VIEW, from Figma 433:276 (empty) and 439:481
                 # (in conversation). A warm ivory ground with one blurred
                 # peach ellipse, an unframed Tal turn beside its mark, the
                 # user's turn as a black block, and a composer standing on the
                 # coral mesh with a white field on it. LAST, and every part of
                 # it needs to be: it subtracts §21.4's hairline and §24's
                 # ellipse from the foot, §27's frame from Tal's bubble and its
                 # black square from the send, §40's sphere sizing from the
                 # hero, and §13's lattice from behind the mark. All of those
                 # are plain declarations, so after is the only place they can
                 # be answered from. Scoped to `.ask-page` throughout.
                 '51-askview.css',
                 # THE PAGE SUMMARY TYPES ITSELF. The summary is the one line
                 # on a page that is written rather than stored — Tal's
                 # reading of `S` at the moment you arrive — so it is said to
                 # you rather than already sitting there. Three rules and a
                 # caret; the layer holds the layout half of the effect (a
                 # hidden ghost copy reserving the final box, the visible
                 # copy laid over it) and `typeSummary` in ai6.js holds the
                 # clock. LAST, and it only needs to be after §33: every
                 # selector is gated on `.talsum` and on the `.tsum` class
                 # ai6 stamps, so it adds to that block rather than
                 # correcting it, and a paragraph that is not being typed
                 # matches nothing here.
                 '52-talsumtype.css',
                 # THE CHAT IS ONE SURFACE. Figma 446:347 redraws 433:276 with
                 # the wash running across the FULL frame — under the margins
                 # and under the column alike — so the sheet-on-a-ground the
                 # rest of the product is built on has to come apart here:
                 # §18's panel-toned margin goes white, §51's ground comes off
                 # `.ask-page` entirely, and the one gradient is stated once
                 # and painted on the surface both of them share. Takes §51.7's
                 # coral mesh off the foot with it (446:347 has no picture
                 # there), turns the composer's stroke into a moving conic of
                 # the same four colours, and swaps §40's CSS sphere for the
                 # supplied footage, round-cropped. LAST: §18's rule and §51's
                 # ground are plain declarations, §40's sphere is five classes
                 # deep, and three of these live inside `@container app
                 # (min-width:900px)` because per trap 3 that tier can only be
                 # answered from inside itself.
                 '53-talground.css',
                 # A TINTED BLOCK IS ITS OWN TOP EDGE. One declaration, and it
                 # subtracts from §37.1: the agent rail's closing hairline is
                 # right where the next section is white and wrong where the
                 # next section is filled, because a change of ground is
                 # already a boundary and both together is two boundaries four
                 # pixels apart. §18 makes the same argument for the `.sec`
                 # case and answers it by giving that rule the full bleed;
                 # §37.1's rail hairline is inset by `--pad-x`, so it cannot be
                 # the fill's edge and comes off instead. Scoped to
                 # `+ .sec.tint`, so every rail followed by white keeps its
                 # rule. After §37 by necessity, last because that is where a
                 # new thing goes.
                 '54-tintedge.css',
                 # CELLS ON A PANEL CAN BE CARDS INSTEAD OF DIVISIONS.
                 # `.sec.tint.cards` takes the figure fills and the head action
                 # WHITE. §12 makes a tinted panel's `.stats` cells the panel's
                 # own colour and lets the grid's 1px gaps draw the hairlines —
                 # right for a band that should read as one divided block, wrong
                 # for the quiz results, which are four separate facts sitting
                 # under three bordered agent cards. A class the page applies,
                 # for §45's reason: whether a panel's cells are cards is an
                 # editorial call and `:has(> .stats)` would get it wrong on the
                 # first band that wanted the other reading. LAST because every
                 # declaration replaces one of §12's `.sec.tint` fills at equal
                 # weight.
                 '55-panelcards.css',
                 # THE HEAD OF A PAGE IS TWO COLUMNS, AND THE STEPS ARE OPEN.
                 # Maryam's arrangement of the band: title, the `·` fact row,
                 # every step of Where you are in a row, a divider, then what
                 # Tal says — and the black card beside all of it, content
                 # centred, as tall as the column it stands next to. Three
                 # removals ride with it: the greeting inside Tal's paragraph
                 # (the `.ph` is the title again, so §33.9's hide stops
                 # matching), the "All steps" toggle with its dropdown, and the
                 # meter and current-step block that only existed because the
                 # other four steps were hidden. Gated on the dark card being a
                 # `.plate`: `.lvl-hero`, `.cert` and `.score` are wide objects
                 # and a 320px column would break all three.
                 # LAST, and it has to be — it restates §25.11's named-area
                 # grid, §33.1/§33.8's talsum templates, §33.7's wing and §15's
                 # desktop plate, four of which live inside `@container app
                 # (min-width:900px)` and per trap 3 can only be answered from
                 # inside the same query.
                 '56-headband.css',
                 # THE FRONT DOOR, REDRAWN AS A SPLIT — Figma 483:976. Same
                 # screen §17 built, different composition: the artwork bleeds
                 # to the frame edge on the left (52.6%), the right half is
                 # white, and the form is a bordered 608px card centred in it.
                 # Takes §17's floating 1196px card, its two blurred ellipses
                 # and its `--surface-2` ground off; adds the orange identity
                 # panel and turns the primary action black, which is what
                 # `.btn-p` is everywhere else in the product.
                 #
                 # LAST, and every part of it needs to be. §17 states the card
                 # as a flex box with a width, a padding, a background and a
                 # shadow INSIDE `@container app (min-width:900px)`, so per
                 # trap 3 the only place those can be restated is a later
                 # layer inside the same query; the orange action is §17's
                 # plain declaration and can only be answered from after it.
                 # The identity panel is the one part that is a new component
                 # rather than a correction, and it is ungated for the reason
                 # §17 gives about the column's contents.
                 '57-authsplit.css',
                 # "STRENGTHS" AND "GROWTH AREAS" AS HEADINGS. Priya's two
                 # findings were 10.5px `--text-helper` with 16px above them —
                 # the lightest ink and the smallest size in the system, with a
                 # gap above only four pixels bigger than the one between two
                 # ordinary paragraphs — so the reader met four blocks of grey
                 # text and had to infer which two were titles. Full ink and
                 # 28px above; the 4px below is unchanged, because the grouping
                 # is the ratio between those two numbers. Also the layer that
                 # made an inline `style="color:…"` come out of views.js: trap
                 # 1, no rule could have won against it. After §10 (the margins
                 # and the helper ink) and §11 (the type).
                 '58-finding.css',
                 # TWO PRIORITIES FOR THE DARK CARD, AND TWO MORE THINGS FOR
                 # THE WING. Maryam's rule: the black wall plus the warm haze is
                 # the loudest object the product draws and it is spent on an
                 # action that is time-sensitive — a call today, something due
                 # now. Outside twenty-four hours the same card goes QUIET: no
                 # ground, no haze, the ink flipped by re-pointing the three
                 # `--on-dark*` tokens, and in the head band a vertical rule
                 # taking over the job the card's black edge was doing of saying
                 # where column one stops. `plateUrgent` (ai5.js) is what
                 # decides and the argument is written there. Riding with it:
                 # the wing's two new blocks — the course progress strip from
                 # week 1 and the ladder once promoted — which need a gutter and
                 # a track colour each, because both are page components
                 # borrowed into the band (trap 10) and one of them was drawn
                 # for a black card.
                 # LAST, and every part of it has to be: the quiet card
                 # contradicts §15's ground and on-dark ink, §21's haze and
                 # §56's asymmetric column padding, and three of §56's rules are
                 # inside `@container app (min-width:900px)` so per trap 3 they
                 # can only be answered from inside the same query.
                 '59-priority.css',
                 # THE LIVE CALL — the first surface in the build that is not a
                 # page: Join on an interview or on the weekly cohort call now
                 # opens it, and ai10.js holds its state, its copy and its
                 # clock. `call*` is a name no earlier layer mentions, so its
                 # position is nearly free; it is last because it is new, and
                 # because the two rules that reach outside the prefix — the
                 # leave button's height, correcting §02's 48px `.btn`, and the
                 # aside's `--pad-x`, correcting §10's page gutter — have to
                 # land after the layers they correct.
                 '60-call.css',
                 # THE QUIZ ROSE. "See full breakdown" went to My Level, which
                 # is the page about the ladder and holds none of the quiz;
                 # `V.result` is the breakdown itself — five bands as wedges
                 # from a hub, the score in the middle, and what the answers
                 # did well and badly under it. `qz*` is a name no earlier
                 # layer mentions; it is last because it is newest, and its one
                 # rule that needs the position is `.qz-vd`, a `.tag`, which
                 # §02 fills and §11 sizes.
                 '61-quizrose.css',
                 # A RANK GOES IN THE HEADER, NOT IN A BANNER — Figma 486:1084.
                 # The dashboard opens on the reader's own face at 75 with the
                 # rank medal on its corner, and at the far right of that same
                 # row "You have earned 1-star rank!" in the link blue with its
                 # last word underlined. The green `.ach` band no longer draws
                 # for a rank; `achBanner` in views.js is where the split is
                 # argued, and it is that a badge is news you dismiss while a
                 # rank is what you now ARE. The two halves have different
                 # lifetimes — the mark is on every dashboard that has a rank,
                 # the sentence only where the banner would have been — which
                 # is why they are two rules rather than one component.
                 # LAST, and two of its rules need to be: `align-items` on
                 # `.ph-has-act` is §15's, declared inside `@container app
                 # (min-width:672px)`, so per trap 3 it can only be answered
                 # from a later layer inside the same query; and the fact row's
                 # top margin is §56.1b's. Everything else is `.ph-you*` /
                 # `.ph-earned*`, names no earlier layer mentions.
                 '62-rankhead.css',
                 # TYPOGRAPHY — THE AUTHORITY, AND IT HAS TO BE LAST FOREVER.
                 # §11 was written to be this layer and lost, not by being
                 # wrong but by being in the middle: `.app .foo` in §15 beats
                 # `.app .foo` in §11 on order alone, so every later layer
                 # that wanted a size simply took one. A computed sweep of
                 # ten stages by 34 views found 26 rendered font sizes
                 # against §11's nine, 160 distinct type signatures, five
                 # weights in a face that ships two, 1283 elements set in
                 # uppercase and two greys doing one job.
                 # §63 states the scale as tokens, assigns every family in
                 # both portals to one of eleven roles over eight sizes,
                 # takes the case off all 66 uppercase rules across 18
                 # layers, snaps weight to the two Söhne actually loads, and
                 # brings SVG `<text>` inside — §11 neutralises HTML
                 # elements by name and `text` is not one, which is why the
                 # charts had 6px labels.
                 # LAST, and unconditionally: it supersedes §01-§62 by
                 # position exactly as §11 supersedes §01-§10, and three of
                 # its rules have to be inside `@container app` per trap 3 —
                 # §15's two uppercase heads and the h1's desktop step.
                 # ANYTHING ADDED AFTER THIS POINT MUST NOT SET A FONT SIZE.
                 # If a new layer needs one, it is either a role that belongs
                 # in §63 or an exception that belongs in §63's §7 list.
                 '63-typography.css',
                 # THE OUTLINED BUTTON LOSES ITS BOX AND GAINS AN ARROW.
                 # `.btn-s` / `.btn-t` / `.btn-g` — 88 of them — were drawn as
                 # a rectangle, which on a product made of hairlines is one
                 # more edge than the page has: "Read the full report" in a
                 # drawn box inside a `.sec-h` that is already ruled off reads
                 # as the box first and the words second. The border goes
                 # transparent (not away — §02's 1px is in the contained
                 # button's box model too, so `border:0` makes a `.btn-g` 2px
                 # shorter than the `.btn-p` beside it) and an arrow goes on,
                 # as a mask so it takes `currentColor` on white, on the black
                 # card and under §19's accent alike.
                 # AFTER §63 AND ALLOWED TO BE: it sets borders, padding and a
                 # pseudo-element and states no font-size, no font-weight, no
                 # text-transform and no colour, which are the four §63 owns.
                 # It has to be this late because §02 states the outlined
                 # colour and §10 re-points it to `--rule`, and both have a
                 # hover pair — five rules across two layers, all answered
                 # here.
                 '64-quietbtn.css',
                 # THE FOUND DISCLOSURE + THE FIGURE STRIP'S MARKS. Two small
                 # dashboard components that arrived together.
                 # "What the interview found" is the longest block on the two
                 # dashboards that carry it and it is a re-read, so it starts
                 # closed with the chevron on the LEFT of its heading — the
                 # row already ends in "Read the full report", and two
                 # controls at the same edge, one opening in place and one
                 # navigating away, is the ambiguity worth avoiding. State is
                 # `S.found` rather than a DOM class because this is a
                 # dashboard and a dashboard re-renders under it (trap 9).
                 # The strip's three figures get `.stat`'s chip — 28px, a 13%
                 # wash, a 16px glyph — with the hues NAMED rather than
                 # cycled, so chapters are blue here and blue in a `.stats`
                 # grid.
                 # After §63 and allowed to be, on the same test as §64: it
                 # states layout, a rotation and two SVG fills, and none of
                 # the four properties §63 owns.
                 '65-founddisc.css',
                 # THE CARD THAT SELLS SOMETHING IS DRAWN AS AN OFFER.
                 # Maryam's read of 486:1084's enrolment card against ours,
                 # which had the same four facts and none of the four things
                 # the file does with them: a sentence under the title, the
                 # price in the accent holding the row's right edge, a
                 # hairline under every fact row, and the date the course
                 # opens in a band of its own. The two dashboards that draw
                 # `enrolPlate` — `assessed` at E3 and `promoted` at E4 —
                 # are the two surfaces it lands on.
                 # EVERY GATE IS A CONDITION IN THE MARKUP, never a call
                 # site: a card with a `.plate-d` in it, a fact list with a
                 # `.plate-v` in it, a note wearing `.acc`. So the six plates
                 # that are appointments keep §56's card exactly as it was
                 # and the next card that is an offer is drawn as one for
                 # free. There is no `.plate-enrol`.
                 # It also gives `.note.acc` its ground back, which is §46's
                 # argument applied to the fourth variant §46 left out —
                 # nothing drew one until now. The ground is `--accent-tint`
                 # and not §02's `--brand-tint-2` for a measured reason; the
                 # note in the layer has the two ratios.
                 # AFTER §63 AND ALLOWED TO BE, on §64's and §65's test: it
                 # states grounds, borders, padding, `order` and one SVG
                 # fill. The two inks it needs are stated in §63 — the
                 # description's grey beside `.plate-b`'s, and the price's
                 # accent, which has to be conditional on the card being
                 # quiet because #b94a09 on #111 is 1.6:1.
                 '66-enrolcard.css',
                 # TEMPORARY — the red accent trial, on the `reddemo` stage
                 # ("Red Accent Demo") only. Delete this entry, the layer,
                 # `tmpaccent.js` and its entry below, and `'tmp'` in
                 # `build-ds.py`'s EXCLUDE_PREFIXES, and it is gone.
                 # LAST, and it has to be: it re-points accent tokens inside
                 # one scope class, so it must land after every layer that
                 # states one. It modifies no component and no existing
                 # token. Allowed after §63 on §64's and §65's test — it
                 # declares no size, weight, transform or text colour, only
                 # custom properties.
                 '67-tmpaccent.css',
                 # THE PLATE'S PERSON COMES FIRST. `.plate-who` was ordered
                 # under `.plate-b`, so the weekly-call card read title ->
                 # time, others, length -> who is running it, which puts the
                 # only person on the card below three lines of logistics.
                 # The two swap. LAST because the order is stated in three
                 # container-query tiers (§15 twice, §56 once) and per trap 3
                 # each can only be answered from inside its own query at its
                 # own specificity — §56's is 0,5,0.
                 # It deliberately does NOT touch `.note.acc`'s ground; §66.3
                 # argues that on contrast and owns it. Sets no font-size,
                 # weight, case or colour — §63 still owns all four.
                 '68-platestack.css',
                 # THE ENROLMENT FLOW. Two components from the Enroll page:
                 # the checkout card's invoice rows (a `.plate-b` whose rows
                 # ALL end in a figure — `splitPlateBody` stamps `.plate-tab`
                 # and drops the subject marks, since three wallets in a
                 # column say one word three times), and a disclosure with a
                 # lede visible while it is shut.
                 # AFTER §68 because the invoice's closing rule has to land
                 # after §68.2b's `border-bottom:0` on the same rows, and
                 # after §65 because it restates that layer's closed-panel
                 # padding at 0,5,0. Sets no font-size, weight, case or
                 # colour — the one ink decision the invoice needed (the
                 # accent is the total, not the working) is stated in §63
                 # beside the `.plate-v` rule it corrects.
                 '69-enrolflow.css',
                 # THE AI-NATIVE HEAD — Figma 578:5966. The `new` dashboard
                 # redrawn so the machine is the page rather than a card on
                 # it: Tal's sentence is the band's whole left column on its
                 # own wash, the four steps are the right one, and the page's
                 # next step is ONE agent Tal picked rather than a shortlist
                 # of three. Plus the gradient comet that runs the border of
                 # the summary panel and the ask dock (Maryam's ask, on the
                 # file's own parked 374x2 bar).
                 # LAST, and three reasons it has to be. It opens a second
                 # column on `.modhead` the way §56 does for `.sec-dark`, so
                 # it must land after §56 — and after §59, which re-points
                 # the tokens that column's tenant reads. It restates
                 # `.app .modhead .ai-aura.talsum > .ai-head > .ai-label`
                 # (0,6,0) against §33.2, and per trap 3 its own desktop
                 # rules are inside `@container app (min-width:900px)` where
                 # §10, §14 and §56 all state theirs. And its wash lands on
                 # the same `.sec` §33.4 pads, so it has to be the later of
                 # the two.
                 # AFTER §63 AND ALLOWED TO BE, on §64's and §65's test: it
                 # states grounds, gradients, borders, radii, spacing,
                 # `offset-path` and one keyframe set, and not one
                 # font-size, font-weight, text-transform or text colour.
                 # All of those are in §63 §10 — including the two that look
                 # like mechanism rather than type, the `color:transparent`
                 # under each clipped gradient and the three step-state inks,
                 # which are the two somebody reading §70 alone would
                 # otherwise go looking for in the wrong file.
                 '70-ainative.css',
                 # THE COURSE HEAD — Figma 599:7418. §70's reversal applied to
                 # the three stages with 90 days actually running: Tal's
                 # sentence is the band's whole left column, "Your 90 days so
                 # far" is the second one, and the weekly cohort call is a
                 # full-width white row under both instead of a black plate
                 # beside them. Everything below that row is the page as it
                 # was.
                 # AFTER §70, AND IT COULD NOT BE ANYWHERE ELSE. It is a second
                 # TENANT of §70.3's two-column grid rather than a second grid
                 # — §70's gate was re-keyed from `.sec-jrn` to `.head-col` for
                 # this, so both layers point at one set of nine rules — and it
                 # then adds the one thing that grid has no member for, a third
                 # band row spanning both columns. Its own desktop rules are
                 # inside `@container app (min-width:900px)` where §10, §14,
                 # §56 and §70 all state theirs (trap 3).
                 # AFTER §63 AND ALLOWED TO BE, on §64/§65/§70's test: grounds,
                 # gradients, borders, spacing and one grid placement, and not
                 # one font-size, font-weight, text-transform or text colour.
                 # Those are §63 §11 — including the figure strip's re-
                 # proportioned pair and the countdown's violet, which are the
                 # two somebody reading this layer alone would go looking for
                 # in the wrong file.
                 '71-coursehead.css',
                 # THE WEEK PULSE. §71 redrew the head of the three enrolled
                 # stages and left the page under it as three separate panels —
                 # "This week", "Time on the course", "Where you stand" — which
                 # are one question asked three times over 1230px. They are
                 # three COLUMNS of one section now: what I am on, whether that
                 # is enough, what it has earned. The thirteen-week stacked
                 # chart could not be a third of a column and moved to Course
                 # Progress, which is where `V.dashboard`'s promoted branch has
                 # claimed the week-by-week record lives since it dropped its
                 # own copy; the pace column carries that data as a week-
                 # progress read instead (Maryam, 31 Aug 2026).
                 # LAST, AND FOR ONE REASON THAT IS NOT NEGOTIABLE: §72.1a
                 # restates §10.15's label-column opt-out for a wrapper class
                 # §10 has never heard of, and per trap 3 a rule inside
                 # `@container app (min-width:900px)` can only be answered from
                 # inside the same tier. It also re-points four declarations
                 # §15 and §29 make on `.stand` — the three-across grid, the
                 # full bleed, the outer border and the end cells' gutter — so
                 # it has to land after both. Nothing about it interacts with
                 # §70 or §71; it could sit anywhere after §29 that is also
                 # after §63, and after §63 is what decides it.
                 # AFTER §63 AND ALLOWED TO BE, on §64/§65/§70/§71's test: it
                 # states grids, borders, grounds, spacing and one gradient,
                 # and not one font-size, font-weight, text-transform or text
                 # colour. Those are §63 §12 — including the two that read as
                 # mechanism, the display role on the pace figure and the
                 # tabular numerals on the three that are meant to be compared.
                 '72-weekpulse.css',
                 # THE ENROLMENT OFFER. The `assessed` dashboard's black
                 # enrolment plate becomes a full-width white offer — the head
                 # row carries the date and the CTA, the four figures become a
                 # `.facts` row — and its thirteen-chapter flat list becomes
                 # four cards plus the remainder, closed by one tinted row
                 # where the cohort is people. §71's plate-to-white-row move,
                 # applied to the one decision this page exists to ask
                 # (Maryam, 31 Aug 2026).
                 # LAST, and the reasons are §72's plus one. It restates the
                 # sparkle §70.2a and §72.1b both draw, so it must land after
                 # both; its head rows extend §24.13's `.sec-h`; and it leans
                 # on §10.15 having already opted `.facts` out of the label
                 # column and on §29.17 having already drawn that grid's cells,
                 # so it has to be after both of those too. Its own responsive
                 # rules are inside `@container app (max-width:899.98px)`.
                 # AFTER §63 AND ALLOWED TO BE, on §64/§65/§70/§71/§72's test:
                 # grounds, grids, borders, spacing, one mask and one negative
                 # margin, and not one font-size, font-weight, text-transform
                 # or text colour. Those are §63 §13 — including the two that
                 # read as mechanism, the h3 on both headings (which needs
                 # (0,3,1) to beat §63 §4's `.app .sec-h h2`) and the pill's
                 # violet.
                 '73-enroloffer.css',
                 # WHAT THE INTERVIEW FOUND. Priya's write-up was four
                 # paragraphs and two grey labels; it is three cards in three
                 # of §12's named hues now — green for the strengths, violet
                 # for the growth areas, blue for her note — with the pair
                 # abreast and the note under them. Maryam's call on 31 Aug
                 # 2026, explicitly NOT in the accent: "do not go for orange
                 # color only". The section goes white in views.js to make the
                 # tints readable, which is `quizResults`'s own swap.
                 # LAST, and only one reason is structural: it restates §55's
                 # white-cell assumption now that the panel is gone, and it
                 # reaches past §15's `.signed-h` and §02's `.note band`. It
                 # could sit anywhere after §55; after §63 is what decides it.
                 # AFTER §63 AND ALLOWED TO BE: grids, grounds, marks, spacing
                 # and two `color-mix` washes, and not one font-size,
                 # font-weight, text-transform or text colour. Those are §63
                 # §14 — including the one that reads as mechanism, the card
                 # title taking `--mk` where §72 §12 deliberately keeps its
                 # column labels in grey. The note there says why the two
                 # differ.
                 '74-signedcards.css',
                 # THE RECOMMENDATION IS THE BLACK CARD. Maryam, 31 Aug 2026 —
                 # `talRec` on the `new` dashboard takes `.plate`'s ground and
                 # §21.22's top-right haze, with the heading and the
                 # attribution split into two lines above it. `.rec-dark`
                 # rather than `.plate` or `.sec.on-dark` on purpose: both of
                 # those are in ai5's `DARK_CARD`, so `placeDark` would hoist
                 # the block into the head band's second column, which on this
                 # page is the journey list. The note over `recWrap` is the
                 # long version.
                 # LAST, and every reason is structural: it re-points §70.5's
                 # own ground, geometry and skeleton bars, it turns over §70's
                 # stated reversal of §64 on the quiet button, and it copies
                 # §15.1853 + §19's plate CTA onto a class neither could have
                 # named. Nothing before §70 can reach it.
                 # AFTER §63 AND ALLOWED TO BE: a ground, a radial, five
                 # geometry rules, two button fills, two borders and two
                 # skeleton gradients, and not one font-size, font-weight,
                 # text-transform or text colour. Those are §63's own
                 # recommendation group — including the 18px heading, which is
                 # a STATED §7 exception rather than a tenth role (the nearest
                 # is h3 at 17; the note says why it is not tokenised).
                 '75-recdark.css',
                 # THE BOOKING PAGE IS THREE PANELS. Maryam, 31 Aug 2026, with
                 # a reference screen — "the look and feel will be ours, but
                 # take the structuring inspo from the reference". Six loose
                 # blocks down one column become the profile beside its three
                 # purchase facts, the picker as two numbered steps, and a
                 # checkout row. The long argument, including what it refuses
                 # from the reference (the role chip, the month calendar) and
                 # why, is over `V.agent` in views.js.
                 # LAST, and the reasons are structural: it re-lays §10.29's
                 # `.daystrip` and `.slots` (including giving back §10.3's
                 # bleed, trap 10), it reaches past §15's `.agid-bio` margin,
                 # and it borrows §65's chip and §41's panel frame. Nothing
                 # before §15 can reach it.
                 # AFTER §63 AND ALLOWED TO BE: grids, flex, grounds, borders,
                 # spacing, three marks and one auto margin, and not one
                 # font-size, font-weight, text-transform or text colour.
                 # Those are §63 §16 — including the two that read as
                 # mechanism, the step numeral's `--accent-text` on the tint
                 # and the fee's tabular figures.
                 '76-bookpage.css',
                 # THE CALL IS A BLACK CARD. Maryam, 31 Aug 2026 — the `booked`
                 # dashboard's interview row takes §75's `.dark-card` under the
                 # same heading `talRec` carries one stage earlier, because the
                 # two are the same slot: "book an interview" then "join the one
                 # you booked". This layer is ONLY what is true of the row on a
                 # dark ground — §75 owns the card and states the recipe once,
                 # per Maryam's standing instruction that a conversion never
                 # asks about the ground, the inset or the hairlines again.
                 # LAST, and every reason is structural: it beats four
                 # `.sec-call` padding rules from §71 and §73 (two of them
                 # inside the 900 query, so it is restated there per trap 3),
                 # it answers §20's `+ .sec{padding-top:0}` from inside §20's
                 # own tier, and it re-points §71.1's countdown ground and
                 # §71.2's quiet-button border.
                 # AFTER §63 AND ALLOWED TO BE: paddings, one ground, one
                 # border colour and one custom-property reset, and not one
                 # font-size, font-weight, text-transform or text colour.
                 # Those are §63 §17 — including the one that reads as
                 # mechanism, the quiet button's `fill:currentColor`.
                 '77-crowdark.css',
                 # THE TOP BAR: the breadcrumb that took the portal switch's
                 # place beside the wordmark, the account menu the switch moved
                 # INTO, and the page heading the trail replaced.
                 # LAST, and two of the three reasons are structural. It
                 # re-shapes §01's `.shell-act` for the one control in that bar
                 # that holds two objects, and it restates §34's own
                 # `var(--s05)` inset inside its own copy of that container
                 # query (trap 3) now that the trail rather than the switch is
                 # what follows the wordmark. The third is §78.6: `.ph-bare`
                 # has to beat every `.ph` rule §25, §56, §62 and §70 write.
                 # AFTER §63 AND ALLOWED TO BE, on the same test §64/§65/
                 # §69-§77 each pass: geometry, grounds, borders, one
                 # transition and two fills, and not one font-size,
                 # font-weight, text-transform or text colour. Those four are
                 # §63 §18 — including the separator's ink, which reads as
                 # mechanism and is a type decision.
                 '78-topbar.css',
                 # THE PULSE IS A BLACK CARD: the enrolled dashboards take the
                 # `Just Joined` shape — the white call row and the pulse's own
                 # head row become one §75 card with a hairline between them,
                 # and the three pulse columns become three Quick Actions.
                 # AFTER §75 BECAUSE IT CONVERTS §75'S CARD, and after §77 for
                 # the same reason that layer is after §75: both are "what is
                 # true of THIS content on a dark ground" and neither restates
                 # the recipe. It needs less than §77 did — `.sec-pulse` is a
                 # new class with no padding history to beat, so the section
                 # rules are two lines against that layer's four-rule fight
                 # with `.sec-call`.
                 # AND AFTER §70, WHICH IS WHAT MAKES §79.4 POSSIBLE: the three
                 # Quick Action hues are named classes on §70's `.qa-ic`, per
                 # that layer's own rule against cycling.
                 # AFTER §63 AND ALLOWED TO BE, on the same test §64/§65/
                 # §69-§78 each pass: grids, flex, one border, three fills and
                 # spacing, and not one font-size, font-weight, text-transform
                 # or text colour. Those four are §63 §19.
                 '79-pulsedark.css',
                 # THE QUIZ RESULTS IN §44's RIGHT-HAND COLUMN. A Quick Action
                 # opens the peek beside the dashboard instead of navigating
                 # away; this is the five blocks INSIDE the panel, and §44 is
                 # still the panel. It is also the first thing in `hifi/` to
                 # write `.peek*` at all — that layer's only caller until now
                 # was tn-agent-portal.html, which is the mild form of the
                 # "gate nothing writes" tell.
                 # LAST, and one rule needs it: §44.164 turns off the closing
                 # hairline on `.peek-b > .sec:last-child`, and §80.1 replaces
                 # that whole approach with a flex stack on `.peek-b` — which
                 # has to land after the layer it is answering.
                 # AFTER §63 AND ALLOWED TO BE: grids, flex, grounds, borders,
                 # spacing, three marks, one radius and one float, and not one
                 # font-size, font-weight, text-transform or text colour.
                 # Those are §63 §19 — including the two that read as
                 # mechanism, the `<ol>` marker's inherited ink and the tag's.
                 '80-quizpeek.css',
                 # THE JOIN THAT IS NOT OPEN YET: the disabled state of the
                 # accent button on §75's black card. The cohort leader's next
                 # interview is the first caller (Maryam, 31 Aug 2026 — "disable
                 # the join call button and enable it at time of the call") and
                 # `joinLive` in views.js owns the window.
                 # AFTER §75 AND §71, WHICH IS THE WHOLE OF WHY IT IS A LAYER
                 # RATHER THAN A LINE IN ONE. Both of those paint this button the
                 # accent — a colour AND a gradient — and §02.108's disabled
                 # ground is (0,2,0) against their (0,4,0), so the default
                 # `disabled` treatment never landed: the button was the full
                 # accent fill and unpressable, which reads as a broken control
                 # rather than a closed door. It is stated on `.dark-card` rather
                 # than on `.crow-dark` so the next black card with a gated
                 # action gets it free.
                 # AFTER §63 AND ALLOWED TO BE, on the same test §64/§65/
                 # §69-§80 each pass: one ground, one image, one border colour,
                 # one fill and one flag, and not one font-size, font-weight,
                 # text-transform or text colour. Those four are §63 §20 — one
                 # declaration, because this layer points the arrow at
                 # `currentColor`.
                 '81-joingate.css',
                 # THE ENROLMENT OFFER BECOMES A BLACK CARD. §73 made it a
                 # full-width white section on the argument that `.plate` is
                 # §59's time-sensitive object and enrolling has no clock;
                 # `.dark-card` is a different object with a different rule —
                 # §75's "this is the one thing the page is about" — so this
                 # is not a reversal of that layer and its note says which
                 # half of §73's argument still stands.
                 # LATE, and it has to be after §73 and §79: it overrides
                 # §73.1a's `.facts.eo-facts` padding at equal weight, and it
                 # re-runs §79.1's answer to trap 13 for a second `aiHead`
                 # inside a `.dark-card`. §82 IS THE NUMBER BECAUSE §81 WAS
                 # TAKEN while this was being written — the two were authored
                 # in parallel and neither depends on the other.
                 # Allowed after §63 on §64/§75/§79's test: flex, one border,
                 # two backgrounds, two fills and spacing, and not one
                 # font-size, font-weight, text-transform or text colour.
                 # Those four are §63 §21.
                 '82-enroldark.css',
                 # TEMPORARY — the red accent trial, part two. Delete with §67
                 # and `tmpaccent.js`; that layer's head has the full removal
                 # note and this one's says why the trial needs two layers.
                 # DEAD LAST, and that is the entire reason it exists as a
                 # separate file: §70 states `--ai-1/2/3` on `.app`, which is
                 # the same (0,1,0) as §67's `.tmp-accent`, so a re-point
                 # written in §67 loses on ORDER and the AI ramp stays orange
                 # silently. Everything here either restates a rule that lands
                 # after §67 or needs a class more than the rule it answers.
                 # It DOES state `color` three times, against §63's rule, and
                 # §83.4 lists the three with their weights: each re-points a
                 # hardcoded `#f47113` that §63 itself wrote as a literal
                 # rather than a token, so there is nothing for §67 to move.
                 '83-tmpaccent2.css',
                 # A TINTED SECTION HAS NO HAIRLINE ABOVE OR BELOW IT. §54 and
                 # §55.2 each reached this conclusion for one neighbour; the
                 # layer's own head is the argument for applying it to every
                 # grey section, which is what was asked for.
                 # AFTER §83 ON THE NUMBERING AND THAT IS SAFE. §83's "dead
                 # last" claim is about the accent TOKENS — it has to land
                 # after §70 states `--ai-1/2/3` at equal weight. This layer
                 # states three `display:none`s and nothing else, so the two
                 # touch disjoint properties and neither can lose to the
                 # other. When §67/§83 are deleted with the red trial, this
                 # one is last on its own and nothing moves.
                 # THE OTHER HALF IS IN §14, NOT HERE, and that is trap 4: at
                 # desktop the closing hairlines are re-enabled by a (0,12,0)
                 # rule inside a container query, which cannot be answered
                 # from a later layer at all. The `:not()` list is where "which
                 # pairs are joined" is decided, so the desktop half is two
                 # entries added to it. This file is the phone tier.
                 # AFTER §63 AND ALLOWED TO BE on the usual test: three
                 # `display` declarations, and not one font-size, font-weight,
                 # text-transform or text colour.
                 '84-tintnorule.css',
                 # THE CERTIFICATE BANNER, AND TWO ALIGNMENTS ON THE PULSE CARD.
                 # Three corrections in one layer, and all three are late for
                 # the same reason: each answers a declaration an earlier layer
                 # already makes at a weight it cannot be outweighed from where
                 # that layer sits.
                 #   `.certban` is the certificate as a short tinted band on the
                 #   `promoted` dashboard. It reverses exactly one declaration —
                 #   §15.522's negative `--pad-x` margins, which bleed `.cert`
                 #   rail to rail — and takes §75's inset-as-a-margin instead.
                 #   `.sec-pulse`'s action goes top-aligned at 40px, against
                 #   §73.1's `align-self:center` at (0,6,0) inside `aiHead`.
                 #   That default is still right for the cover row; the pulse
                 #   and the offer are both two-line blocks now that §63 moved
                 #   `.aih-d` to `--t-body`, so both take the exception.
                 #   `.pnc-when` goes bottom-aligned, against §79's stated
                 #   `align-self:center` on the same element.
                 # AFTER §63 AND ALLOWED TO BE, on the usual test: layout,
                 # grounds, borders and a mark's `fill`. Not one font-size,
                 # font-weight, text-transform or text colour — the banner's
                 # two type roles and its two inks are stated in §63 §21.
                 # AFTER §84 AND DISJOINT FROM IT: that layer states three
                 # `display:none`s on tinted sections and this one touches no
                 # `.sec.tint`. Order between the two is free.
                 # AFTER §83 AND SAFE for §83's own stated reason — its "dead
                 # last" claim is about the `--accent*` and `--ai-*` TOKENS, and
                 # this layer states no token. The banner's ground is a
                 # `color-mix` off `var(--accent)`, so the red trial re-points
                 # it for free rather than needing an entry.
                 '85-certbanner.css',
                 # THE COHORT COVER. `.gcard-art` — the leader's cohort rows and
                 # her black call card take an image where they drew `I.group`
                 # (Maryam, 1 Sep 2026). Late for one reason and it is the usual
                 # one: §02.229 gives every list row in the build
                 # `align-items:center` and §04.12 restates it for `.tile.gcard`,
                 # so the `align-self:stretch` that makes the cover as tall as
                 # its own row has to land after both. It also reads `--t-*-lh`
                 # tokens in a `calc`, which only exist from §63 on.
                 # AFTER §63 AND ALLOWED TO BE: layout, a ground and an
                 # `object-fit`. The cover's fallback numeral is typed in §63 §21
                 # with the banner's roles, not here.
                 # NOTHING ELSE IN THE BUILD WRITES `.gcard-art`, so this layer
                 # is disjoint from §84 and §85 and the order between the three
                 # is free.
                 '86-cohortart.css',
                 # WHAT YOU'LL LEARN — the Course Enrollment page's tick list
                 # and chip row (§87), with the full list in §02.14's dialog.
                 # AFTER §63 AND ALLOWED TO BE, on the usual test: grid, flex,
                 # grounds, a pill radius and the tick's `fill`. Not one
                 # font-size, font-weight, text-transform or text colour — the
                 # three type roles are stated in §63 §22.
                 # LATE FOR NO CASCADE REASON, unlike most of this tail: every
                 # class in it is new, so nothing earlier can be reasoning about
                 # them. It is last because it was written last, and it could sit
                 # anywhere after §02 (whose `.modal` / `.sheet` it reuses) and
                 # §10 (whose `--layer-02` the chips take).
                 '87-learnsec.css',
                 # YOUR PERFORMANCE — Course Progress's assessment block (§88),
                 # replacing `lineChart`'s sparkline-and-table with a figure, a
                 # plot with a y axis, and a footer that states the conclusion.
                 # AFTER §63 AND ALLOWED TO BE: grid, flex, strokes, fills and a
                 # mask. Not one font-size, font-weight, text-transform or text
                 # colour — the seven type roles AND the SVG `<text>` are stated
                 # in §63 §23, which is §5's rule (a chart that sizes its own
                 # `<text>` is the one way type escapes the system).
                 # NEW CLASSES ONLY, so nothing earlier can be reasoning about
                 # them and the position is free. It is last because it was
                 # written last; it needs §02 (`.modal` / `.sheet` for the scores
                 # sheet), §10 (`--rule`) and §70 (`--ai-star` / `--ai-grad` for
                 # the insight's mark) to have landed, and all three are far
                 # above.
                 '88-perfsec.css',
                 # THE COHORT PAGE — the discussion as a comment thread, round
                 # avatars in its three lists, and the leader's message control
                 # as a disc (§89).
                 # AFTER §63 AND ALLOWED TO BE: grid, flex, a negative margin and
                 # three `border-radius`. Not one font-size, font-weight,
                 # text-transform or text colour — §63 §24 states the four roles.
                 # THE RADII ARE THE POINT AND THEY ARE LATE ON PURPOSE. §02
                 # resolves every corner through `--radius` (0px), and §09 gives
                 # `.av-ph` its `overflow:hidden`; both have to have landed before
                 # a rule can round one clip and leave the other thirty square.
                 '89-cohortui.css',
                 # THE AWAITING-EVALUATIONS ROW (§90) — the leader's two waiting
                 # 90-day summaries side by side inside §75's black card, with a
                 # §32 ring per candidate and an inset divider between them.
                 # AFTER §63 AND ALLOWED TO BE: grid, flex, a pseudo-element
                 # divider, two strokes and two border-colors. Not one font-size,
                 # font-weight, text-transform or text colour — and §63 needed no
                 # new section for it either: the name wears `.ttl`, both small
                 # lines wear `.sub` and the figure is `.ring-n`, three roles §63
                 # already owns and already re-inks inside a `.dark-card`.
                 # LATE FOR A CASCADE REASON, unlike §87 and §88. Two of its
                 # rules re-point rules that already exist: §32.81's ring track
                 # (`--layer-accent-01`, a white-paper tint that is the brightest
                 # object on a black card) and §75.5's borderless quiet button.
                 # Both are (0,3,0), so this layer wins on ORDER and only on
                 # order — written into §31 it would lose to §32 silently, which
                 # is the trap §83's head records for the AI ramp.
                 '90-evalrow.css',
                 # THE 90-DAY SUMMARY PAGE (§91) — the candidate's figures beside
                 # the decision, in two columns with a hairline between them,
                 # replacing four stacked sections.
                 # AFTER §63 AND ALLOWED TO BE: grid, flex, borders, one radius,
                 # two strokes, a ground and two fills. Not one font-size,
                 # font-weight, text-transform or text colour — §63 §28 states
                 # the page's four roles and §63 §8b learns its wrapped heading.
                 # LATE FOR A CASCADE REASON: it re-points `.av-ph`'s radius
                 # (§09 gives it the token's 0) and sizes a §32 ring, both of
                 # which are earlier layers, and it has to land after §90 so the
                 # two dividers' arguments read in the order they were made.
                 '91-sumpage.css',
                 # THE COHORT CARD (§92) — the leader's three cohorts as three
                 # cards with their own covers, replacing the seven-column table
                 # on `V.leadCohorts`. Cover, level pill, name, a derived line
                 # and four labelled rows on one grid.
                 # AFTER §63 AND ALLOWED TO BE: grid, flex, two grounds, one
                 # `aspect-ratio`, two radii and the marks' `fill` (which is
                 # §65's, reused rather than restated). Not one font-size,
                 # font-weight, text-transform or text colour — §63 §25 states
                 # the card's five roles and its fallback numeral.
                 # LATE FOR A CASCADE REASON, and it is trap 13 rather than a
                 # component: the section was opting out of §10.15's 184px label
                 # column through `.sec:has(> .tbl-wrap)`, which is a property of
                 # the TABLE this layer deletes. The opt-out is restated inside
                 # `@container app (min-width:900px)`, and per trap 3 that can
                 # only be answered from inside the tier — so it has to land
                 # after §10 and it may as well land last.
                 '92-cohortcards.css',
                 # A ROW WITH TWO ACTIONS STACKS ON A PHONE (§93) — the
                 # certificate row's Download / Share link pair takes 229px of
                 # a 356px content box at 390, and §02.282's `flex:none` means
                 # the text column is the only thing that can give (it measured
                 # 55px). Below 600 the action cell wraps to its own line,
                 # indented to the text column.
                 # AFTER §63 AND ALLOWED TO BE: flex and one padding. Not one
                 # font-size, font-weight, text-transform or text colour — §63
                 # §26 states the pair's two inks.
                 # LATE FOR A CASCADE REASON: it turns over §02.282's `flex:none`
                 # and `margin-left:auto` on a cell that layer states at (0,1,0),
                 # and it has to read after §24.302's `.ic-l` (which is what puts
                 # the marks in front of the labels in the first place) for the
                 # indent arithmetic to be checkable against one place.
                 '93-tworowact.css',
                 # THE POINTS LIST'S MARK (§94) — a Phosphor duotone glyph on a
                 # 36px disc of its own hue, replacing the one award WebP that
                 # every row of that list drew. One `--mk` per row paints the
                 # ground, the duotone's pale body and its figure; an unearned
                 # row re-points that one variable to grey.
                 # A SECOND ICON FAMILY, DELIBERATELY AND SCOPED — icons.js's
                 # own head carries the argument and trap 7 is not suspended:
                 # Material still draws every verb and every control.
                 # AFTER §63 AND ALLOWED TO BE: a grid, two sizes, a ground, one
                 # radius and the mark's `fill`. Not one font-size, font-weight,
                 # text-transform or text colour.
                 # LATE FOR A CASCADE REASON: it has to answer §06.10's
                 # `align-items:flex-start` on `.aw` and stay clear of §10.323's
                 # container-stepped `.aw-ic`, both of which are earlier layers.
                 '94-phmark.css',
                 # THE ATTENTION CARD AND THE NAMED ROW LINK (§95) — the one
                 # candidate who needs the leader, as a `.dark-card` under the
                 # Course Reports tab strip, and "View Progress" in place of the
                 # chevron at the end of every row in that table.
                 # AFTER §63 AND ALLOWED TO BE: grid, flex, two stroke re-points
                 # and one `fill`. Not one font-size, font-weight,
                 # text-transform or text colour — §63 §26 states the single ink
                 # this needs and records why the card itself needs none.
                 # LATE FOR A CASCADE REASON, twice: it re-points §32's ring
                 # strokes (both (0,3,0), and on a stroke that loss is silent)
                 # and §36.2's chevron cell, which states a 24px width that
                 # would set a two-word phrase on two lines.
                 # NUMBERED 95 AND NOT 93: 93 and 94 were taken while this was
                 # being written. The layer's own head says §95 throughout.
                 '95-attention.css',
                 # THE CERTIFICATES TAB (§96) — the Credly shape: the most
                 # recent certification as a `.dark-card` with the badge on the
                 # left and the two actions at the end of the row, then a grid
                 # of upright cards under "All certifications".
                 # THE CARD ITSELF IS §75 AND IS NOT RESTATED — this layer is
                 # the hero row, the badge slot and the grid, which is all a
                 # `.dark-card` caller should ever have to state.
                 # AFTER §63 AND ALLOWED TO BE: flex, a grid, one border, one
                 # ground and two sizes. Not one font-size, font-weight,
                 # text-transform or text colour — §63 §29 states the five roles.
                 # LATE FOR A CASCADE REASON: trap 13 again. `.crt-grid` is a new
                 # wrapper, so the section falls into §10.15's 184px label column
                 # and the opt-out can only be restated from inside
                 # `@container app (min-width:900px)` (trap 3).
                 '96-certgrid.css',
                 # THE LEVEL IS A BLACK CARD ON BOTH PAGES (§97) — the report's
                 # hero pays the page gutter instead of running rail to rail,
                 # and My Level's ladder wing becomes a `.dark-card`.
                 # AFTER §63 AND ALLOWED TO BE: two margins, one padding and
                 # four grounds. Not one font-size, font-weight, text-transform
                 # or text colour — §63 §30 states the wing's four inks on dark.
                 # LATE FOR A CASCADE REASON, twice: it re-points §25.591's
                 # `margin:0` on a band member and four §59 values that were
                 # chosen for a light ground, and both of those are earlier
                 # layers whose selectors it has to outweigh rather than precede.
                 '97-lvldark.css',
                 # A TAB STRIP HAS AIR UNDER IT (§98) — `--s06` after both tab
                 # strips, and the leaderboard's highlighted row loses the two
                 # hairlines that were reading as its frame.
                 # AFTER §63 AND ALLOWED TO BE: one padding, one margin and two
                 # borders. Not one font-size, font-weight, text-transform or
                 # text colour.
                 # LATE FOR A CASCADE REASON: both halves turn over an earlier
                 # layer on the same element — §14.401's tab spacing and
                 # §15.1543's row rule — and the second needs `:has()` weight to
                 # do it rather than order.
                 '98-tabgap.css',
                 # YOUR PRIVATE NOTES (§99) — one bordered panel with three
                 # states (empty, the list, the composer) on the leader's member
                 # page, all three live.
                 # AFTER §63 AND ALLOWED TO BE: grid, flex, borders, two grounds
                 # mixed from a custom property the markup states, and one
                 # `fill`. Not one font-size, font-weight, text-transform or
                 # text colour — §63 §28 states the six roles and why the empty
                 # state's bare `h3`/`p` had to be named.
                 # LATE FOR A CASCADE REASON: it re-points `.inp`'s width and
                 # padding (§02) for the search field and the two selects, and
                 # the panel's dashed edge has to beat §41's solid one.
                 # NUMBERED 99: 96, 97 and 98 were taken while this was written.
                 '99-notes.css',
                 # THE MESSAGE THREAD (§100) — a chat header (face, presence,
                 # name, what the thread is, four controls), the bubble's
                 # rounded corner with a square tail, the read tick, and a day
                 # marker with no rule through it.
                 # AFTER §63 AND ALLOWED TO BE: flex, four radii, two grounds
                 # and the marks' `fill`. Not one font-size, font-weight,
                 # text-transform or text colour — §63 §31 states the header's
                 # two roles.
                 # LATE FOR A CASCADE REASON: the radius is the one place the
                 # build does not resolve through `--radius`, so it has to land
                 # after §15 states the bubble and after §10 sets the token; the
                 # day marker turns over §15.1258's `::before`.
                 '100-msgui.css',
                 # THE BLOCK RHYTHM (§101) — two adjacent blocky rows sit
                 # `--pad-x` apart, so a card's gap from the block under it is
                 # the same as its gap from the page walls.
                 # LAST, AND IT HAS TO BE, for two reasons that point the same
                 # way: it reads `--pad-x`, which §14 re-points on `.page` at
                 # desktop, and it overrides the dark-card joins §75 and §97
                 # state. It also depends on an exclusion added to §20's two
                 # join rules — per trap 4 that list cannot be outweighed from
                 # here, so it was extended rather than fought.
                 # AFTER §63 AND CLEAN: margin and padding only. Not one
                 # font-size, font-weight, text-transform or text colour.
                 '101-blockgap.css',
                 # THE BADGES AND RANK TABS (§102) — the award row becomes an
                 # upright bordered card in a fixed-track grid, artwork centred
                 # and words left, with §02's meter under them.
                 # AFTER §63 AND CLEAN: grid, flex, padding, one ground, one
                 # border and two box sizes. Not one font-size, font-weight,
                 # text-transform or text colour — it reuses `.aw-n`, `.aw-d`,
                 # `.aw-v` and `.aw-s`, which §63 already states.
                 # LATE FOR A CASCADE REASON: the ground and the frame have to
                 # beat §12.146/§12.154, which are (0,4,0) because `:has()`
                 # carries its argument's specificity, and the card's `flex` and
                 # `align-self` have to land after §06 and §15 state the row.
                 '102-awardcards.css',
                 # A FACE IN A THREAD IS A DISC (§103) — `.m-av` on both sides
                 # of the message thread and the chat header's own face.
                 # AFTER §63 AND CLEAN: one `border-radius`, twice.
                 # LATE FOR A CASCADE REASON: it beats §09.7's square `.av-ph`
                 # and must not be re-pointed through `--radius`, which would
                 # curve the bubble and the file card with it (§89.2's rule).
                 '103-threadface.css',
                 # WHO IS LOGGING IN (§104) — the two role blocks on the Log in
                 # screen, and the hairline under the description removed.
                 # AFTER §63 AND CLEAN: grid, two grounds, one radius and one
                 # ring background. Not one font-size, font-weight,
                 # text-transform or text colour — §63 §32 states the two inks.
                 # LATE FOR A CASCADE REASON: it turns off §17.6's `border-top`
                 # and §17.395's phone `::before`, both of which are inside
                 # `@container` tiers, and it re-points §02.193's white ring
                 # ground for the unchosen block.
                 '104-loginrole.css',
                 # THE PROFILE PAGE (§105) — the identity band's marks, the
                 # Achievements / Recent activity pair, the switches as a row of
                 # three, and the invitation's chips reduced to marks.
                 # AFTER §63 AND CLEAN: grid, flex, padding, two grounds, one
                 # border and three `fill`s. Not one font-size, font-weight,
                 # text-transform or text colour — every text node on the page
                 # is a role §63 already states, which is the test that the
                 # components reused were the right ones.
                 # LATE FOR A CASCADE REASON: it re-points §16.598's tag gap and
                 # §28.79's chip border on the black card, §96's `--crt-art-w/h`
                 # for a half-column card, and §02.190's `.tg` alignment.
                 '105-profile.css',
                 # EVERY PHOTOGRAPH OF A PERSON IS A DISC (§106) — one
                 # `border-radius` on the avatar component and on the six
                 # portraits that are not it, and the corner tick on the photo
                 # picker moved to where a circle has room for it.
                 # AFTER §63 AND CLEAN: one property, one value, plus three
                 # position declarations. Not one font-size, font-weight,
                 # text-transform or text colour.
                 # LATE FOR A CASCADE REASON: it replaces five scoped
                 # restatements of the same value across §70.3e, §89.2, §89.5,
                 # §103 and §105, all of which are deleted with it — a layer
                 # that generalises has to land after every layer it retires,
                 # and §11.194/195's `border-radius:0` is answered at source
                 # rather than out-weighted because nothing at the component's
                 # weight could reach §27's (0,4,0) copy either.
                 '106-roundfaces.css',
                 # THE ONBOARDING GATE (§107) — the `onboard` stage's left
                 # panel, its option list, its read-back and its free field.
                 # ob.js is the flow; that file's head is the argument.
                 # ALMOST NOTHING IS NEW, WHICH IS THE LAYER'S POINT: the
                 # split, the card and the accent button are §57's
                 # `.auth-card`, an option is §104's `.role-c`, the heading
                 # and its sentence are `.sec-h` + `.all-desc`, and Tal's
                 # mark is §40's — `.ob-brand` was added to that layer's
                 # `:is()` host list rather than given a copy.
                 # LATE FOR ONE CASCADE REASON. It has to answer §17.28's
                 # unconditional `.auth-brand{display:none}` and §57's own
                 # 52.6% column INSIDE `@container app (min-width:900px)`,
                 # and per trap 3 the tier is only half of it — an
                 # equal-weight rule in the same tier wins on ORDER, so the
                 # layer has to sit after 57 as well as restate inside it.
                 # AFTER §63 AND CLEAN: not one font-size, font-weight,
                 # text-transform or text colour. §63 §42 is the type.
                 '107-onboard.css',
                 # WHAT THE COURSE IS (§108) — four rows on the enrolment
                 # offer's black card: the name at 20px, the description, the
                 # cohort leader and how many places are taken.
                 # `ENROL_COURSE` in views.js is the record.
                 # NOTHING NEW EXCEPT SPACING, which is the layer's own point:
                 # every row wears a §63 role class (`.t-h2`, `.t-desc`) so
                 # the sizes and the on-dark inks are §63 §6a's already, the
                 # face is §09's `.av-ph` rounded by §106, and the seat mark is
                 # the same `I.group` the "Cohort of 10" cell carries.
                 # LATE FOR TWO CORRECTIONS: §09's default `.av-ph` box, and
                 # the note that §82.2's rule placement still holds now that
                 # four rows sit above it rather than none.
                 # AFTER §63 AND CLEAN: not one font-size, font-weight,
                 # text-transform or text colour.
                 '108-enrolcourse.css',
                 # THE ENROLMENT RECEIPT (§109) — paying now lands on the week 1
                 # dashboard and `enrolSheet` arrives on top of it. §105.6's
                 # confirmation dialog is reused whole; the only thing that
                 # differs is the hue, so this is one selector re-pointing the
                 # mark's three colours to §02.440's success pair, plus the
                 # entrance the other sheets get from §13.
                 # LATE FOR TWO REASONS, both about weight rather than order.
                 # §105.6 states `.conf-mk` at (0,3,0), so the variant has to
                 # be (0,4,0) — §63 §7b's trap, answered by weight so a future
                 # layer landing after this one cannot silently take it back.
                 # And the fade is gated on `data-open`, which §13 owns: the
                 # rule is stated here rather than added to that layer's list
                 # because the class it draws does not exist until this one.
                 # AFTER §63 AND CLEAN: not one font-size, font-weight,
                 # text-transform or text colour. A mark's `fill` is not text
                 # (§85), and the title and the description wear §105.6's own
                 # roles, which §63 already sizes and inks.
                 '109-enroldone.css',
                 # THE COURSE OUTLINE (§110) — the Course Enrollment page's
                 # generic "What you'll learn" / "Skills you'll gain" pair
                 # becomes thirteen collapse rows, one per chapter, each with
                 # its own pair. `outlineSec` / `CH_SYL` (views.js) are the
                 # markup and the syllabus.
                 # ALMOST NOTHING IS NEW: §04.33's `.acc` is the collapse and
                 # §87's `.lrn` / `.skl` are the two blocks inside it,
                 # unchanged. This layer is five corrections — the row's
                 # two-line title, `.acc-b`'s prose measure coming off, the
                 # first subhead not drawing §87.1c's divider, the list
                 # hanging at `--sec-h-gap`, and §10.15's label column.
                 # LATE FOR FOUR OF THOSE FIVE, all of them rules it has to
                 # un-say: §04 states `.acc-b`, §05 the 68ch measure, §87 the
                 # divider and the list's margin. The label column is inside
                 # §10.15's container query and is restated per trap 3.
                 # AFTER §63 AND CLEAN: not one font-size, font-weight,
                 # text-transform or text colour. The row title takes `.ttl`'s
                 # h4 and the meta line wears `.t-desc` in the markup.
                 '110-outline.css',
                 # THE PROFILE IN SIX SECTIONS (§111) — a Quick Action whose
                 # mark is a progress circle of how much of the profile is
                 # done, and the Profile module redrawn as six sections in
                 # tabs, each one's Edit control turning that panel into its
                 # form in place. `PF` / `pfDone` / `pfPanel` (views.js) are
                 # the record and the markup.
                 # IT ARRIVED AS A WHOLE-SCREEN STEPPER AND WAS CUT BACK AN
                 # HOUR LATER on Maryam's second message; §111.2 keeps what
                 # that cost in words rather than in rules, including the two
                 # measurements worth having again (a page that wants its own
                 # `<h1>` cannot put it in the `.ph`, and §56's rail must not
                 # colour a set that is not a sequence).
                 # ALMOST EVERY RULE IS AN ADAPTER, which is why the layer is
                 # short: the chip row is §87's `.skl` with a x on each pill,
                 # the entry block is §41's bounded panel, the tab strip is
                 # §15's `.cs` and is stated by nothing here at all, the gap
                 # note is §02's `.note`, and the ring is §32's at a smaller
                 # box. What is new is a two-column form grid.
                 # LATE FOR THREE CORRECTIONS, all of them rules it has to
                 # un-say: §79's three-across Quick Action grid (it spans the
                 # ring card, and restates the phone tier per trap 3 because
                 # §79's is inside a container query), §02.136's stacked `.f`
                 # inside a grid, and §105's own top margin on `.idhead`.
                 # AFTER §63 AND CLEAN: not one font-size, font-weight,
                 # text-transform or text colour. Every family it introduces
                 # wears a §63 role class in the markup; the two that could not
                 # are §63 §46.
                 '111-pfedit.css',
                 # THE ARROW GETS A LABEL (§112) — `.row-cta`, the `<span>` that
                 # names what pressing a row does, beside the arrow that says it
                 # is pressable. Two callers, `gcard` and `faceRow`, each by an
                 # optional trailing argument, so every other row in both
                 # portals emits byte-identical markup.
                 # AFTER §63 AND CLEAN: `flex`, `white-space`, one negative
                 # `margin-left` and a phone tier. Not one font-size,
                 # font-weight, text-transform or text colour — §63 §47.
                 # LATE FOR A CASCADE REASON: `.row-cta + .tile-arrow` re-points
                 # the 16px gap §04.12 sets on `.tile.clk` / `.tile.gcard`, and
                 # the phone tier has to land after §14's own rules for a row.
                 '112-rowcta.css',
                 # THE UPCOMING CALLS ROW (§113) — `.lcal`, the cohort leader's
                 # dashboard drawing every call it holds instead of one, and the
                 # Cohort Calls list it merges with. One grid, one card, one
                 # black variant; the cover is §86's `.gcard-art` verbatim and
                 # the ink on the black cell is §63 §6a's, reached by wearing
                 # `.dark-card` WITHOUT `.sec` so §75's section geometry (the
                 # inset margin, the 32px frame) never applies and needs no
                 # un-saying.
                 # AFTER §63 AND CLEAN: not one font-size, font-weight,
                 # text-transform or text colour. Every string in the card wears
                 # a §63 role class in the markup, and the two that carry no
                 # colour of their own (`.t-h4`, `.t-compact`) are what let one
                 # markup sit on white and on black.
                 # LATE FOR TRAP 13: the label-column opt-out has to be restated
                 # inside `@container app (min-width:900px)`, and a rule that
                 # answers §10.4's tier cannot be written from outside it.
                 '113-leadcalls.css',
                 # THE AGENTS LIST IS A TABLE (§114) — six columns of one
                 # record where there were six cards two across. A directory of
                 # twenty-four is a thing you SCAN, one column at a time, and
                 # every column the reference adds is a comparison the card
                 # made impossible: rate against rate, next slot against next
                 # slot, years against years. Nothing but geometry is in here —
                 # §63 §48 owns all five of its type roles, including the
                 # decision NOT to set the column heads in capitals the way the
                 # reference does.
                 # AFTER §63 AND ALLOWED TO BE: it states grid tracks, areas,
                 # gaps, one border and two icon sizes, and no font-size, no
                 # font-weight, no text-transform and no colour.
                 '114-agenttable.css',
                 # TAL'S CHAT IS THE ONBOARDING'S CHAT (§115) — `.ask-page`'s
                 # thread and welcome restyled to §107's, which is the whole
                 # of Maryam's 4 Sep ask ("I am talking about the chat ui,
                 # copy the font, the message styling, the welcome message
                 # also should have the look of the one we are using on
                 # onboarding"). LAST, and it has to be: every rule in it
                 # subtracts from §27's stacked layout, §39's gradient border
                 # or §51's serif greeting, and each of those is four or five
                 # classes deep. Its TYPE half is §63 §49 rather than here,
                 # per the no-type-after-§63 rule, and the greeting's
                 # `font-family` is turned over inside §53 §13 where the
                 # Abhaya rule was stated.
                 '115-talchat.css',
                 # BECOME A COHORT LEADER (§116) — the Profile page's fourth
                 # tab, Maryam 4 Sep 2026 with the screen attached. Two
                 # arrangements and nothing else: a four-across card grid and
                 # a pair of bordered lists, both on §41's panel, with §73's
                 # `aiHead` over them and §02's `.note` under. It lands after
                 # §115 for no reason stronger than being the newest block —
                 # it states no selector any earlier layer also states, and
                 # its one restatement (`.lrn` to a single column inside a
                 # half-width panel) has to follow §87.
                 '116-cohortlead.css',
                 # THE TAL DOCK AS A PILL (§117) — Maryam, 4 Sep 2026. It has
                 # to un-say §70's border-image, §21/§70's send chip and §105's
                 # mic ring, so it lands after all three; it states no type.
                 '117-askpill.css',
                 # THE ASK PAGE FOLLOWS THE DOCK (§118) — the chips' star and the
                 # field as a pill with bare glyphs, no moving stroke. Un-says
                 # §12's star, §53's ring and §105's discs, so it lands after them.
                 '118-askpage.css',
                 # THE COUNTDOWN ON THE CALL ROW'S NAME LINE (§119) — `.crow-due`,
                 # and `.crow-a:empty` off. Layout only; §63 §17 states its type.
                 '119-crowdue.css',
                 # THE SUPER ADMIN'S RAIL TREE AND LIST TOOLS (§120) — `.sn-subs`
                 # / `.sn-sub`, `th[data-sort]`, `td.tbl-act`, `.cs.lst-filt`.
                 # Layout only; §63 §51 states the sub-row's type. New classes
                 # and one correction to §14's last-column alignment, so last.
                 '120-admin.css',
                 # THE TAL FIELD BECOMES A VOICE RECORDER (§121) — Maryam,
                 # 6 Sep 2026. Adds the `.askfield.rec` state and the `.askrec`
                 # row (cancel disc, waveform, stop, send); un-says nothing and
                 # states no type, so it lands last. Candidate/leader only —
                 # the behaviour is ai4.js, so it is declined from the DS.
                 '121-askvoice.css',
                 # THE INTERVIEW REQUEST CARD (§122) — Maryam, 6 Sep 2026.
                 # Agent-portal-only component (like §41-cal), three-zone card;
                 # layout/borders only, §63 owns its type. Crosses to the DS.
                 '122-reqcard.css',
                 # THE ADD-SLOT FORM (§123) — Maryam, 6 Sep 2026. The custom
                 # day/time dropdowns and the two-field time range that replace
                 # the native `<select>`s in the agent portal's "Add a slot"
                 # sheet. Agent-portal-only (like §41/§122), layout/grounds/fills
                 # only — §63 owns the type. Crosses to the DS.
                 '123-slotform.css',
                 # THE EVALUATION UI (§124) — Maryam, 6 Sep 2026. The agent's
                 # evaluation page: Tal's read stacked with the summary's
                 # highlight wash, the transcript link in a stat value, and the
                 # fifteen-rung level ladder the agent picks a level from with
                 # Tal's suggestion flagged. Agent-portal-only, layout/grounds
                 # only — §63 owns the type. Crosses to the DS.
                 '124-eval.css',
                 # THE ROW ACTION MENU (§125) — Maryam, 7 Sep 2026. The Super
                 # Admin list tables' per-row icon strip (§120.3) collapses into
                 # one `overflow` kebab that opens a menu of the same actions;
                 # the action column head reads "Actions". §123's `.dd-menu`
                 # re-cut for an icon trigger (right-anchored, icon+label rows);
                 # layout/grounds/fills only — §63 owns the type. Crosses to the
                 # DS (the admin portal is on the box).
                 '125-rowmenu.css',
                 # THE ADMIN'S STATUS-AS-TEXT + ROUND LABEL CHIPS (§126) —
                 # Maryam, 7 Sep 2026. `tag()` became plain `.statw` text (inks
                 # in §63 §53) and the remaining `.tag` label chips go round —
                 # both scoped to `[data-portal="admin"]`, so the platform's
                 # radius-0 holds on the other three portals. Crosses to the DS
                 # (the admin is on the box); geometry only, §63 owns the type.
                 '126-adminchip.css',
                 # TABLE PAGINATION (§127) — Maryam, 7 Sep 2026. The admin's
                 # `table()` shows one page at a time (5 rows default, resizable);
                 # this is the bar under it — controls are `.btn` (§63 owns their
                 # type), the prose is §63 §54, this is layout only. Crosses to
                 # the DS (the admin is on the box).
                 '127-pagination.css',
                 # THE SUPER ADMIN LIST PAGE (§128) — Maryam, 7 Sep 2026. The
                 # list-page reshape: leader-style table (light header divider,
                 # cells centred), tabs keep their top border, the heading row's
                 # equal air, and search-left/filters-right under the tabs
                 # (`.lst-tools`, `.fdd`). Admin-scoped where it re-decides a
                 # shared surface; layout/grounds only, §63 owns the type.
                 '128-adminlist.css',
                 # THE VIEW-AS BAR (§129) — the Super Admin journey's SA-11, 7 Sep
                 # 2026. The bar under the app bar while an admin views the
                 # platform as another account: ground, hairline, geometry and the
                 # 20px mark only — §63 §57 states its type. New class, nothing
                 # un-said, so last. Crosses to the DS (the admin is on the box).
                 '129-viewas.css',
                 # THE RATING + REVIEW CARD (§130) — 13 Sep 2026. Rate the talent
                 # agent on the report, the cohort leader once the 90 days are
                 # over, the course once it is finished. New classes only, type
                 # and ink left to §63, so it lands last. Crosses to the DS so a
                 # future portal can reuse the block.
                 '130-review.css',
                 # TEMPORARY — the UI trial (radius ladder + flat #fcfcfc ground
                 # + no content rails), scoped to `.tmp-accent` so it dresses the
                 # `reddemo` stage only, like the red-accent trial it rides on.
                 # A SEPARATE file from §67/§83: those are the colour trial, this
                 # is the shape/ground trial, judged and kept-or-dropped apart.
                 # DEAD LAST for §83's reason — every rule restates a base rule at
                 # higher weight or answers one inside a container query, and
                 # being the final layer makes the "later in the file" half of
                 # trap 3 free. Delete this entry with the file and `build-ds.py`'s
                 # LAYERS entry to revert; the accent trial is untouched either way.
                 '131-tmpui.css',
                 # The brand orb. Last, on the same argument every layer above
                 # makes for itself: every selector in it is under `.borb`, a
                 # class no earlier layer mentions, so its place in the cascade
                 # is the one thing about it that cannot be argued with.
                 '132-orb.css',
                 # The joint between §132's --borb-size and the per-context
                 # boxes §27.1 and five later layers give `.tal-mk`. After
                 # §132 because it corrects §132, and after §115/§119/§107
                 # because it corrects those too.
                 '133-orb-fit.css',
                 # THE SIGN-UP ARTWORK IS A SLIDER — three photographs cross-faded
                 # behind the welcome copy, position bars above the heading. Pure
                 # CSS (no timer, so it never repaints the password field),
                 # additive over §57's `.auth-brand`, so it sits last. NOT in the
                 # design system: the photos are the candidate portal's own
                 # onboarding art and only hifi emits the markup — `build-ds.py`
                 # names it in `NOT_IN_DS`. Restored 18 Sep 2026 after the
                 # `tn-loader` merge (28258cb) took Ibrahim's build.py wholesale
                 # and dropped this entry; the layer file, its assets and the
                 # `AUTH_ART` markup all survived the merge, only build.py's list
                 # and the slide-embedding below were lost. NOTE the filename
                 # collides with the orb's §132 above — a naming tidy to resolve
                 # (rename this to 134) is flagged, but the cascade is correct as
                 # listed: this is additive and lands last regardless of number.
                 '132-authslide.css',
                 # §134 — ONE `.conf` MODAL TREATMENT ON EVERY PORTAL (Maryam,
                 # 21 Sep 2026). The Super Admin's solid-accent disc + white glyph
                 # and 16px frame, brought onto the shared source so candidate /
                 # leader / agent match it. Lands last so it wins over §03/§105/
                 # §109's tinted-halo disc and their paddings. Crosses to the DS.
                 '134-confmodal.css',
                 # §135 — THE CHROME MARK IS THE FLAT BLOB (Maryam, 21 Sep 2026).
                 # The supplied tal-blob.html look for every small Tal mark that
                 # is chrome, not a live orb: `.borb:not([data-borb-live])`. Last,
                 # because every selector is under `.borb` and it corrects §132's
                 # own glass/motion for the idle case. Crosses to the DS.
                 '135-tblob.css',
                 # §136 — HIDE THE SCROLLBARS §12 MISSED (Maryam, 21 Sep 2026).
                 # `.ask-thread` (the chat scroller, §53) and `.sn-main` were
                 # never hidden the way §12 hides `.main`; this does. Crosses to
                 # the DS.
                 '136-scrollbar.css',
                 # §137 — THE MOBILE REPORT FLOW (Maryam, 24 Sep 2026). A batch
                 # of phone-only (max-width:599.98) corrections to the report page:
                 # the page name moves off the header and above the Tal summary
                 # (`.mob-ph`, placeMobTitle in ai11.js), a shorter Tal dock, the
                 # black card at 16px, and the ladder's ahead levels coloured. Last,
                 # so it wins over §97's card padding, §117/§70's dock height and
                 # §15's quiet-ahead ladder. States no type (that is §63). hifi-only
                 # — in build-ds.py's NOT_IN_DS (the candidate report's own flow).
                 '137-mobileflow.css',
                 # §138 — SECTION RHYTHM: a divider after every non-block section
                 # (Maryam, 28 Sep 2026). Owns the DIVIDER model only (§10/§75/§101
                 # carry the 32/20 spacing); an opt-in `:not()` re-enabler inside
                 # §14's container tier plus an all-widths block-suppress and
                 # last-child-off. Last, so it wins over §14's base-off and §10's
                 # ruled-paper base. States no type (that is §63). Crosses to the DS.
                 '138-secrhythm.css',
                 # §139 — THE INTERVIEW-SCENE SHARE CONTROL (Maryam, 30 Sep 2026).
                 # A share disc at the top-left of every scene thumbnail (the
                 # profile carousel `.scv` and the report row `.scene-cell`) that
                 # opens a dropdown of social platforms. hifi-only — the behaviour
                 # needs `S.shareOpen`, so it is in build-ds.py's NOT_IN_DS;
                 # `scenesCarousel` takes the control through an optional
                 # `opts.shareFor`, inert without it. Last, after §38/§111 (the two
                 # scene components) and §63 (states no type; the glyph white is an
                 # icon treatment, the §134/§135 precedent).
                 '139-sharescene.css',
                 # §140 — RESPONSIVE CORRECTIONS from the project-wide audit
                 # (23 Dec 2026): figure-cell columns, app-bar wordmark, the call
                 # on a phone, the agents table, the phone ledger, 24px targets.
                 # Last because every rule corrects a component an earlier layer
                 # owns. States no type (that is §63). Crosses to the DS.
                 '140-responsive.css',])
# ==========================================================================
# NO HOVER
# The state layer was fighting the layout everywhere it appeared: a wash on a
# borderless row reads as a box that was not there a moment ago, and on a
# page made of rules that is one more edge than the page has.
#
# Rather than hunt forty rules across fourteen files and hope none comes
# back, the build disarms them — and it does it TEXTUALLY, not by parsing.
# An earlier version of this walked the stylesheet rule by rule and deleted
# the hover ones; a comment sitting in front of an @container was enough to
# make it mistake the at-rule for a prelude, and it quietly re-flowed blocks
# that had nothing to do with hover. Rewriting `:hover` to `:hover:where(.__nh)`
# has no such failure mode: `:where()` contributes no specificity, `.__nh` is
# a class that never appears in the DOM, so the rule simply never matches and
# every other rule keeps its exact place in the cascade.
#
# Two are left armed, by name:
#   .sn-item:hover   — the navigation rail. Icon-only at desktop, so the
#                      pointer needs to know which target it is on.
#   .btn-p / .tal-fab — the primary action going black to purple. The one
#                      place hover carries the brand rather than a grey plate.
#
# :focus-visible is untouched: it is how the keyboard sees the page.
# ==========================================================================
#   .tal-star:hover — the ask control on an agent card. It is collapsed to a
#                     mark until you point at it; disarmed, it never opens.
#   .nil-btn / .nil-fbtn / .nil-step.live — the run-up's buttons. The
#                     argument above is about THIS product's surfaces: a wash
#                     on a borderless row, on a page made of hairlines. The
#                     Next in Leadership screens are neither — they are boxed
#                     cards and filled navy buttons on white, where a pointer
#                     state is what the page already looks like. And they are
#                     the screens whose entire brief is "the buttons should
#                     work", which is worth being able to feel.
#   .psw-t:hover  — the portal switch. It is the one control in the app bar
#                     that changes who is signed in, and the two halves are
#                     plain text until one of them is live, so without a
#                     pointer state the inactive half gives no sign that it is
#                     a target at all.
#   .nav-t          — the rail's corner. The mark becomes the hamburger
#                     under the pointer, which is the control saying what it
#                     does rather than a state layer decorating one. Disarmed,
#                     the mark simply never becomes a menu. See §34.
#   .stat-jump    — the leader dashboard's four figure cells. They look exactly
#                     like the read-only figure cells everywhere else in the
#                     product, and unlike those they scroll the page. The
#                     pointer state is the only thing on the card that says so.
#   .ol-row       — the Course Outline's chapter row. §110.1b reveals a
#                     "Chapter details" label under the pointer, which is the
#                     reference's own affordance and the one thing on that row
#                     that says the whole row is a control (Maryam, 3 Sep
#                     2026). Disarmed, the label can never appear — the state
#                     rule on `.acc-i.on` is what carries it on a touch screen.
#                     It is `.ol-row` and NOT `.acc-h` precisely because this
#                     list matches by `endswith`: `'acc-h'` would arm §04.53's
#                     row wash and §10.711's for every accordion in the
#                     product, which is a state layer nobody asked for.
HOVER_KEEP = ('sn-item', 'btn-p', 'tal-fab', 'tal-star',
              'nil-btn', 'nil-fbtn', 'nil-step.live', 'nil-btn.ghost',
              'psw-t', 'nav-t', 'stat-jump', 'ol-row',
              # §107 §0h — the onboarding question panel's option rows. The
              # row IS the control (the numeral is deliberately neutral, so
              # nothing else on it says pressable) and a list of four with no
              # hover reads as a table. `ob-qp-o` is minted for this and is
              # written nowhere else, which is what the `endswith` match
              # needs: `ob-qp` would arm the panel itself as well.
              'ob-qp-o',
              # §123 — the add-slot form's dropdown option row. Same argument as
              # `ob-qp-o`: the row IS the control, and a list of options with no
              # hover reads as a table, not a menu. `dd-opt` is minted for this
              # and written nowhere else — what the `endswith` match needs.
              'dd-opt',
              # §125 — the row action menu's item row. Same argument again: the
              # row IS the control and a list with no hover reads as a table.
              # `rowmenu-i` is minted for this and written nowhere else.
              'rowmenu-i',
              # §127 — the rows-per-page dropdown's option row. Same argument;
              # `pgn-dd-opt` is minted for this and written nowhere else.
              'pgn-dd-opt',
              # §128 — the list-page filter dropdown's option row. Same argument;
              # `fdd-opt` is minted for this and written nowhere else.
              'fdd-opt',
              # §128 — the list-page search field's clear (X) button darkens on
              # hover; `srch-x` is minted for this and written nowhere else.
              'srch-x',
              # §15 — the notification row's dismiss cross (story 15.6). The glyph
              # lifts from the floor grey to primary on hover; `nrow-x` is minted
              # for this and written nowhere else, which the `endswith` match needs.
              'nrow-x',
              # §120.1c — the collapsed admin rail's sub-module flyout. The hover
              # is on the parent wrapper so the panel stays open as the pointer
              # crosses from the icon to it; `sn-node` is minted for this and
              # written nowhere else, which is what the `endswith` match needs.
              'sn-node',
              # Maryam, 9 Sep 2026 — a clickable block lights its now-ink
              # decorative mark `--accent` on hover, and NOTHING ELSE moves ("do
              # not make the border black on hover"). The hover is on the CARD, so
              # the trigger class is the card's, and each is the whole control:
              # `qa-c` the quick-action button, `cco` the cohort card, `qzp-r`
              # the quiz-peek row. Each card's own pre-existing (disarmed)
              # border/background hover was deleted at its source so arming these
              # classes revives only the mark's colour, not a card-chrome hover.
              # None end another selector's pre-hover compound (`.qa-c-mk`,
              # `.cco-ic`, `.qzp-r-ic` all end differently), so the `endswith`
              # match arms only these three cards.
              'qa-c', 'cco', 'qzp-r',
              # Maryam, 30 Sep 2026 — the leader dashboard's Past-cohort row lights
              # its name and trailing arrow accent on hover. `lead-past-row` is
              # minted for this and written nowhere else, which the `endswith`
              # match needs (`.cardrow`/`.clk` would arm every card row).
              'lead-past-row',
              # Maryam, 30 Sep 2026 — a clickable (past) Sessions row lights its
              # session name and trailing arrow accent on hover. `bk-row` is minted
              # for this and written nowhere else.
              'bk-row')
_hover_n = 0

def _disarm(m):
    global _hover_n
    compound = m.group(1)
    if any(compound.endswith(k) for k in HOVER_KEEP):
        return m.group(0)
    _hover_n += 1
    return compound + ':hover:where(.__nh)'

css = re.sub(r'([A-Za-z0-9_.#\[\]="\'-]*):hover(?!:where)', _disarm, css)
print(f'hover selectors disarmed: {_hover_n}')

# ==========================================================================
# THE COMMENTS STAY IN THE SOURCE
# Every rule in this stylesheet carries the reasoning for it, and that is the
# point: the next person to touch it needs to know why a thing is the way it
# is. But the reasoning belongs in build/*.css, which is where it is written
# and where it survives. Shipping 110 KB of prose inside a single-file
# prototype only makes the file harder to move around — and this one has to
# be openable by double-click and small enough to share.
# ==========================================================================
_css_before = len(css)
css = re.sub(r'/\*[\s\S]*?\*/', '', css)
css = re.sub(r'\n[ \t]*\n+', '\n', css)
print(f'css comments stripped: {(_css_before - len(css))/1024:.0f} KB')

# ==========================================================================
# AND A STRAY `*/` IS THE ONE TYPO THIS BUILD USED TO SWALLOW
# Layers here open with a long comment and the rules follow it, so the common
# edit is "add a paragraph to the note above the rule" — and if the paragraph
# lands after the `*/` instead of before it, CSS reads the prose as the start
# of a selector and eats the rule underneath it. Nothing throws: the file
# builds, the page renders, and one declaration is silently absent. It has
# happened twice — §39.3's `.tw-lede` sizing (the widget's headline shipped at
# the body size for as long as that layer has existed) and §33.7's panel
# padding, found the same afternoon while fixing the first.
#
# After the strip above, an unmatched delimiter is all that is left of it, and
# it costs one regex to refuse. The check runs on the CONCATENATION rather than
# per file, and reports the layer by counting newlines, because a comment could
# in principle be opened in one layer and closed in the next — it never is, and
# saying so here is cheaper than a rule that assumes it.
# ==========================================================================
_stray = [m.start() for m in re.finditer(r'/\*|\*/', css)]
if _stray:
    _at = _stray[0]
    raise SystemExit(
        'STRAY COMMENT DELIMITER — nothing written.\n'
        f'  {len(_stray)} unmatched `/*` or `*/` survived the comment strip, '
        f'the first around line {css.count(chr(10), 0, _at) + 1} of the '
        'concatenated CSS:\n'
        f'    …{css[max(0, _at - 120):_at + 60]}…\n'
        '  Almost always a paragraph written AFTER the closing `*/` of the note '
        'above a rule.\n'
        '  The rule that follows it is being eaten. Move the prose inside the '
        'comment.')

# ==========================================================================
# THE PLATFORM FACE IS PLUS JAKARTA SANS, AND IT IS TWO FILES
# Maryam, 4 Sep 2026. §11's block is the whole argument; what matters here is
# that THREE embeds went with the swap and none of them was a judgement call:
# `stand-in.woff2` was the fallback under Söhne's 68-glyph trial file and Plus
# Jakarta Sans carries 721, so nothing reaches it; `soehne-mono-buch.woff2`'s
# @font-face had no rule naming the family (§11's numeral note retired it);
# and Söhne itself is gone. That is 47 KB of woff2 out for 59 KB in.
#
# `inter.woff2` STAYS and is NOT the platform face — it is §30's, the Next in
# Leadership microsite, which is a separate visual language, `nil*`-excluded
# from the design system and marked temporary in this file's own layer list.
# Grep before assuming a font file here is the product's.
# ==========================================================================
inter = base64.b64encode((here / 'inter.woff2').read_bytes()).decode()
css = css.replace('__INTER__', f'data:font/woff2;base64,{inter}')
jakarta = base64.b64encode((here / 'plus-jakarta-regular.woff2').read_bytes()).decode()
css = css.replace('__JAKARTA__', f'data:font/woff2;base64,{jakarta}')

# THE CHAT GREETING'S SERIF, AND IT IS THE ONE FACE HERE THAT IS NOT THE
# PLATFORM'S. It was the one face that was not Söhne, and it is a stated
# exception to Plus Jakarta Sans on exactly the same grounds — §11's note.
# Figma 446:402 sets "Hey, Derek! / What's going on?" in Abhaya Libre SemiBold
# at 40px — a serif, against a product that is otherwise two styles of one
# grotesque. That is the point of it: the greeting is the only line in the
# build that is Tal speaking as itself rather than the interface labelling
# something, and the file gives it a different voice to say so. §53.13 has the
# type spec and why the gradient span has to stay inline.
#
# Abhaya Libre is SIL OFL. This is Google Fonts' own latin subset, 12.6 KB, so
# the one embedded face covers the two sentences it is used for and nothing
# else — the sinhala and latin-ext cuts the family also ships are not fetched.
abhaya = base64.b64encode((here / 'abhaya-libre-semibold.woff2').read_bytes()).decode()
css = css.replace('__ABHAYA__', f'data:font/woff2;base64,{abhaya}')

# The second style of the platform face is embedded further up, beside the
# first — see the Plus Jakarta Sans block above. This used to be Söhne
# Kräftig and used to be embedded down here, away from Buch; keeping the pair
# together is what makes "two styles and only two" readable in one place.
# ==========================================================================
# TAL'S MARK IS A GRADIENT CIRCLE
# The four-pointed star was the product's own drawing of "AI". Maryam
# supplied the real mark: a soft orange sphere, blurred at the edge. It is a
# RASTER — the falloff is a gradient with noise in it and an SVG of it would
# either band or be larger than the PNG — so it is embedded as a data URI and
# placed with `background-size:contain`, which lets one file serve the 15px
# mark on a thread label and the 81px one on the panel's empty state.
#
# THE ONE THING IT DOES NOT CARRY IS THE LOGO, and that is now a rule rather
# than an accident of the artwork: Figma 433:318 puts the three chevrons on
# the sphere in exactly ONE place — the chat's empty state, before anything
# has been asked — and leaves every other mark in the platform a plain
# sphere. §50 is where that split is stated.
# ==========================================================================
#
# AND IT IS FOOTAGE NOW, NOT A STILL. Maryam supplied the blob as a 15s
# 1600x1200 clip and asked for it wherever the orange sphere was — this build,
# the leader's portal, and the agent's, which is built on the design system.
# That is one token, so it is one edit: `tal-blob.webp` is the clip as an
# ANIMATED WEBP and everything reading `--tal-mark` moves without a selector.
# `build-ds.py` maps the same token to the same file, which is what carries it
# across; §53.7 has the crop, the round-crop proof and the loop measurement,
# and §53.8 has the three CSS-drawn spheres that had to be turned back into
# the artwork by hand because they never painted this token at all.
#
# THE ALPHA IS A CIRCLE, cut into the asset rather than left to a
# `border-radius` on a dozen selectors and two hand-written portals. It costs
# nothing: no lit pixel in any frame reaches past 391.3 of the 400 the
# inscribed circle allows, so the round crop removes none of the animation.
#
# CROPPED, SCALED AND ENCODED OUT OF BUILD. `tal-blob.webp` is committed at
# its final size because ffmpeg is not a build dependency and re-deriving it
# every build would make it one. `tal-blob.mp4` beside it is the cropped
# master the WebP was encoded from — kept for the next size change, embedded
# by nothing. `tal-circle.png` is kept for the same reason: it is what the
# mark was, and §27.1's note about its falloff is written against it.
# ==========================================================================
# AND IT FALLS BACK TO THE STILL, LOUDLY, BECAUSE THE ENCODE IS NOT A BUILD
# STEP. `tal-blob.webp` is committed rather than derived — the note above says
# why: ffmpeg is not a build dependency. The consequence is that the file can
# be ABSENT on a machine that has the source (`tal-blob.mp4` is committed, the
# WebP was not), and this line read it unguarded: the whole build died on a
# FileNotFoundError, which means the portal cannot be regenerated at all — and
# `hifi/talentnext-candidate-portal-v24.html` has to stay buildable, because
# Vercel serves the committed output and there is no build step in front of it.
#
# `tal-circle.png` is the honest fallback and it is already kept: the note
# above says it is "what the mark was", and §27.1's falloff measurement is
# written against it. So a machine without the clip builds the portal it built
# before §53, and says so in one line rather than looking finished. Drop the
# WebP in and it takes over with nothing else changed.
#
# NOT SILENT, and that distinction is the whole of this block. `build-ds.py`
# had the same substitution with a silent skip, and it shipped the literal
# string `__TALCIRCLE__` into `talentnext-ds.css` as Tal's mark — a broken URL
# in the design system, in three hand-written pages, with a successful build
# log above it. A missing asset must either be replaced by a named predecessor
# or stop the build; it must never quietly become nothing.
_blob = here / 'tal-blob.webp'
_circ = _blob if _blob.exists() else (here / 'tal-circle.png')
_mime = 'image/webp' if _circ.suffix == '.webp' else 'image/png'
if not _circ.exists():
    raise SystemExit(f'MISSING TAL MARK — neither {_blob.name} nor tal-circle.png '
                     f'is in {here}. Nothing written.')
css = css.replace('__TALCIRCLE__',
    f'data:{_mime};base64,' + base64.b64encode(_circ.read_bytes()).decode())
if _circ is _blob:
    print(f'Tal blob embedded: {_circ.stat().st_size/1024:.0f} KB')
else:
    print(f'!! tal-blob.webp NOT FOUND — fell back to {_circ.name} '
          f'({_circ.stat().st_size/1024:.0f} KB). Tal\'s mark is the STILL, not '
          f'the footage. Encode the WebP from tal-blob.mp4 to finish §53.')

# ==========================================================================
# THE COMPOSER'S GROUND
# `image 134` in Figma 433:276 / 439:481: a painterly coral gradient, 1672 x
# 941. The node shows it at h:424.86% top:-243.24% of the block, which is the
# band from 57.26% to 80.83% of its height — and that band is the SAME band
# whatever the block's height, because both numbers are percentages OF that
# block. So the crop is a constant, it is cut once here rather than at render
# time, and the CSS paints what is left at `100% 100%` with no crop of its
# own. 222 source rows instead of 941 is 9 KB instead of 1.5 MB.
# ==========================================================================
_mesh = here / 'ask-mesh.webp'
css = css.replace('__ASKMESH__',
    'data:image/webp;base64,' + base64.b64encode(_mesh.read_bytes()).decode())
print(f'ask mesh embedded: {_mesh.stat().st_size/1024:.0f} KB')

# THE SECOND STYLE, AND THE ONLY OTHER ONE. Kept conditional the way Söhne
# Kräftig was: a missing file drops the @font-face rather than pointing the
# browser at the literal string `__JAKARTASEMI__`. With no stand-in tier left
# the browser then synthesises 600 from Regular, which is a fake SemiBold of
# the right face rather than a real one of the wrong face — so the failure
# mode is better than it used to be, and it still says so on the console.
# The other two styles. Kept conditional the way Söhne Kräftig was: a missing
# file drops its @font-face rather than pointing the browser at the literal
# token. Medium is the strong ROLE; SemiBold is loaded so that a declared 600
# renders a real 600 rather than falling back to Medium.
_have = []
for token, fname, label in (('__JAKARTAMED__',  'plus-jakarta-medium.woff2',   'Medium (500)'),
                            ('__JAKARTASEMI__', 'plus-jakarta-semibold.woff2', 'SemiBold (600)')):
    _f = here / fname
    if _f.exists():
        css = css.replace(token, 'data:font/woff2;base64,' +
                          base64.b64encode(_f.read_bytes()).decode())
        _have.append(label)
    else:
        css = re.sub(r'@font-face\{[^}]*' + token + r'[^}]*\}', '', css)
        print(f'  ! {fname} missing — its @font-face is dropped')
print('Plus Jakarta Sans embedded: Regular (400), ' + ', '.join(_have))

# ==========================================================================
# THE SIGN-UP ARTWORK, AND IT IS A DIFFERENT FILE NOW — 11 KB INSTEAD OF 235.
# `auth-split.webp` is the full-bleed painterly panel from Figma 483:976 (node
# 484:1064), 1010 x 1200, the left half of the new front door. §57 paints it.
#
# WHAT IT REPLACES WAS DEAD, WHICH IS THE PART WORTH KNOWING. `auth-art.webp`
# is 235 KB and was read by exactly one rule — §14's `.app .auth-img` — and
# NOTHING IN THE BUILD EVER EMITS `.auth-img`: `AUTH_ART` (views.js) prints
# `.auth-brand` and `.auth-mark`, and §17 supersedes §14's composition
# entirely. So a quarter of a megabyte of base64 was being embedded into every
# copy of the portal for a selector that could not match. It went unnoticed
# because a missing background image looks like a design decision.
#
# LOSSY, DELIBERATELY, AND THE OLD NOTE'S ARGUMENT DOES NOT CARRY OVER. That
# note said lossless "because the graphic is the logo". This graphic is not a
# logo — it is a smooth painterly gradient with no text, no edges and no marks
# in it, which is the content type WebP is best at. Encoded at q80: 45.4 dB
# PSNR, max channel error 18, 11 KB against 902 KB of source PNG. The wordmark
# on top of it is `LOGO_K`, a separate asset, still exact.
#
# `auth-art.webp` STAYS ON DISK, unreferenced, for the reason `tal-circle.png`
# does: it is what the front door looked like, and §17's chevron-mark geometry
# is written against it.
# ==========================================================================
art = base64.b64encode((here / 'auth-split.webp').read_bytes()).decode()
css = css.replace('__AUTHART__', f'data:image/webp;base64,{art}')
print(f'auth split artwork embedded: {(here / "auth-split.webp").stat().st_size/1024:.0f} KB')

# the brand chevron that bleeds off the left edge of the sign-up card, as
# exported from the Figma file at its placed size (112 x 294). Lossless WebP,
# so the embedded copy is the export: the crop is part of the artwork and it
# is neither redrawn nor re-scaled.
mark = base64.b64encode((here / 'auth-mark.webp').read_bytes()).decode()
css = css.replace('__AUTHMARK__', f'data:image/webp;base64,{mark}')

# THE THREE SLIDER PHOTOGRAPHS — §132 (the auth slider). Maryam's supplied
# onboarding images, resized to 1080 wide and encoded WebP so three cost
# ~200 KB rather than ~6 MB of source PNG. §132 paints them as cross-fading
# `.auth-slide` layers; the base `__AUTHART__` gradient stays behind. Portal
# only — `build-ds.py` declines §132 in `NOT_IN_DS`, so these tokens never
# reach the design-system CSS. Restored 18 Sep 2026 with the LAYERS entry above
# (the `tn-loader` merge dropped both).
_slide_kb = 0
for _i in (1, 2, 3):
    _sl = here / f'welcome-slide-{_i}.webp'
    css = css.replace(f'__SLIDE{_i}__',
                      'data:image/webp;base64,' +
                      base64.b64encode(_sl.read_bytes()).decode())
    _slide_kb += _sl.stat().st_size / 1024
print(f'welcome slider embedded: 3 slides, {_slide_kb:.0f} KB')

# the client's award artwork — the coin stack, the four shields and the three
# star medallions — embedded as one table so nothing on this page reaches the
# network. Cropped to their own alpha bounds at build time so every mark fills
# its box the same way.
# ==========================================================================
# THE CALL'S PHOTOGRAPHS — Figma 499:1617 and 499:2022, Maryam's own exports.
#
# THE FEED NEEDED A LANDSCAPE PHOTOGRAPH AND THE PORTAL HAD NONE. `AV`'s five
# faces are 200px squares, cut for a 36px disc, and the first cut of the call
# surface stretched one of them across a 1200px 16:9 feed — a 6x upscale, which
# read as a video call with a very bad connection. `call-feed.webp` is 735x412
# at its native size, 1.78:1, and it is NOT resized up: a bigger blur is still
# a blur, and 735 across a 1200px feed is 1.6x rather than 6x.
#
# THE TWO FACES ARE 240px SQUARES, cropped on the face, because the cohort
# call draws its members as 72px discs and 240 covers that on a 2x screen with
# room to spare. They are two members' own photographs — `CALL_FACE` in ai10.js
# says which two and why — and they do NOT go into `AV`: an avatar table the
# whole product reads is the wrong place for a photograph two tiles on one
# surface use, and changing a face in `AV` changes it on nine other pages.
#
# `faceW` HAS A THIRD READER NOW AND THE RULE ABOVE STILL HOLDS. `AGENTS.camila`
# (data.js) is the sixth agent, added on 31 Aug 2026 so the All-agents grid stops
# repeating Priya in its sixth cell, and her portrait is `CALL_ART.faceW` read
# DIRECTLY rather than copied into `AV` — which is the distinction that note is
# making: one more named reader is fine, one more row in the table nine pages
# walk is not. It works because this block is concatenated ahead of data.js
# below, so the const is initialised before `AGENTS` is built; if that order ever
# changes, `AGENTS.camila.img` is the thing that breaks. 240px also covers her
# 72px `.agh` card and the 166px `.rec-ph` if she is ever recommended.
#
# WebP at q78/q80 for the reason the sign-up artwork's note gives: these are
# photographs, which is the content type WebP is best at, and 28 KB for all
# three against 99 KB of source JPEG.
# ==========================================================================
CALL_ART = {'feed': 'call-feed.webp', 'faceW': 'call-face-w.webp', 'faceM': 'call-face-m.webp'}
_ca = ',\n  '.join(
    "%s:'data:image/webp;base64,%s'" % (k, base64.b64encode((here / f).read_bytes()).decode())
    for k, f in CALL_ART.items())
call_js = 'const CALL_ART = {\n  ' + _ca + '\n};\n'
print(f'call photographs embedded: {len(CALL_ART)} files, '
      f'{sum((here / f).stat().st_size for f in CALL_ART.values())/1024:.0f} KB')

# ==========================================================================
# THE COHORT COVERS — Maryam's own three, 1 Sep 2026
#
# THE LEADER'S COHORT ROWS AND HER BLACK CALL CARD DREW A GLYPH, and a glyph is
# the wrong mark for a cohort: `I.group` is the same two figures on all three
# rows, which says "these are the same kind of thing" — the sentence the
# heading above them already says. §31's `faceRow` note makes exactly this
# argument for a queue of people ("a face is the one mark that distinguishes
# the rows from each other"); a cohort has no face, so it gets a cover.
#
# KEYED BY LEVEL, NOT BY COHORT ID, so a fourth cohort at E1 gets a cover for
# free rather than needing a fourth file — `cohortArt` in lead.js is the lookup
# and its note is the argument. Today:
#
#   e1   the compass, gears and lightbulb illustration
#   e2   "Business and Productivity Tools", four faces
#   e3   "Business Foundations", the orange one
#
# E3 IS THE ORANGE ONE BECAUSE THE BLACK CARD ASKED FOR IT (Maryam, 1 Sep 2026:
# "show the yellow one in the black call cards"). The card draws the NEXT cohort
# call and takes that cohort's own cover — a card showing artwork belonging to a
# different cohort would be the card lying about its subject — so the way to put
# the orange one on it is to give it to the level the next call is at, which is
# Cohort 41 at E3. The consequence is worth knowing: if the next call ever became
# Cohort 33 the card would follow it and show the E1 cover. That is the rule
# working; if the card must be orange whatever it is about, the fix is a fixed
# cover on `leadCall` rather than a fourth file here.
#
# THE FIRST THREE COVERS LASTED ONE BUILD (Business Exploration, Business Idea,
# Startup Course) and are replaced rather than kept — no caller, no file. The
# crop anchors moved with them, which is the point of cropping here: E1 and E2
# are centred compositions and E3's title sits hard left.
#
# 200px SQUARES, CROPPED OUT OF BUILD. The display size is the row's own content
# height — about 70 CSS px (§86) and 78 on the black card — so 200 is better
# than 2x on the densest screen anybody reads this on, and cropping here rather
# than with `object-position` is what lets each one keep its OWN focal point:
# the E1 art is a centred circle so it takes a centre crop, while E2's lightbulb
# and E3's blue title panel are both left of centre and a centre crop cut the
# words in half. That decision cannot be expressed in CSS per-image without
# three more rules, and it is a property of the picture rather than of the slot.
#
# WebP at q82 for the reason the call photographs' note gives. Two of the three
# are flat illustrations and one is four photographed faces, which is why the
# people cover is twice the size of the orange one at the same quality — 19 KB
# for all three.
# ==========================================================================
COHORT_ART = ['e1', 'e2', 'e3']
_co = ',\n  '.join(
    "%s:'data:image/webp;base64,%s'" % (k, base64.b64encode((here / 'cohorts' / ('cohort-' + k + '.webp')).read_bytes()).decode())
    for k in COHORT_ART)
cohort_js = 'const COHORT_ART = {\n  ' + _co + '\n};\n'
print(f'cohort covers embedded: {len(COHORT_ART)} files, '
      f'{sum((here / "cohorts" / ("cohort-" + k + ".webp")).stat().st_size for k in COHORT_ART)/1024:.0f} KB')

# ==========================================================================
# THE CERTIFICATION BADGES — Maryam's own six, 2 Sep 2026
#
# The Credly-shaped Certificates tab: one of these is the black card's mark and
# every card in the grid under it carries one. Supplied as `TN Certification
# Badges/*.png` and converted here to lossless WebP.
#
# LOSSLESS, WHICH IS NOT WHAT THE OTHER FOUR SETS USE. `AWARDS`, `COHORT_ART`
# and `CALL_ART` are all q82 lossy, and the note over the call photographs makes
# the case for that on photographs and flat illustration. These are 70px discs
# with a ring of 5px type around them — "TALENT NEXT CERTIFIED" — and q82 turns
# that ring into a grey smear. 45 KB for all six is the price of the words
# staying words.
#
# 70x76 IS THE SUPPLIED SIZE AND THE RENDER IS 1:1. §86's cohort covers are
# embedded at 200 for a ~78px slot precisely so a 2x screen has pixels to draw
# with; these have none to spare, so §96 sizes the slot to the asset instead of
# the asset to the slot. A 2x export (140x152) is a drop-in: same names, same
# folder, rebuild.
#
# THE KEYS ARE THE SUBJECT, NOT THE FILENAME. `pace` rather than `fast-tracker`
# and `top` rather than `top-performer`, because the record in data.js reads
# them and a key with a hyphen in it cannot be a bare property there.
# ==========================================================================
CERT_ART = ['explorer', 'course', 'assess', 'cohort', 'pace', 'top']
_ct = ',\n  '.join(
    "%s:'data:image/webp;base64,%s'" % (k, base64.b64encode((here / 'certs' / (k + '.webp')).read_bytes()).decode())
    for k in CERT_ART)
cert_js = 'const CERT_ART = {\n  ' + _ct + '\n};\n'
print(f'certification badges embedded: {len(CERT_ART)} files, '
      f'{sum((here / "certs" / (k + ".webp")).stat().st_size for k in CERT_ART)/1024:.0f} KB')

# ==========================================================================
# THE PROFILE'S THREE ISSUER MARKS — AND THIS BLOCK IS OPTIONAL BY DESIGN
#
# Maryam, 4 Sep 2026, twice: the certification rows should carry the two IBM
# badges instead of a 1 and a 2, and the Education row the COMSATS crest — each
# "equal to the height of the right side content". These are somebody else's
# marks, so they are FILES rather than anything this build draws: the Calendly
# round trip is the standing lesson (a third party's artwork is not a thing to
# translate, placeholder or trace, and the only correct answer is the real
# asset). Drop them in `logos/` under these stems, in any of the four
# extensions, and rebuild.
#
# EVERY FILE IS OPTIONAL AND A MISSING ONE IS NOT AN ERROR. `PF_ART` simply has
# no key for it, and `pfArt` (views.js) falls back to the glyph chip the row
# drew before — `crow`'s rule, which is that a portrait with no picture behind
# it must not be an `<img>` with a broken `src`, because a 404 on every render
# reads as a broken screen. So the page is correct with none of the three
# present, better with all three, and the build prints which it found.
#
# NOT RE-ENCODED, WHICH IS WHY THE EXTENSION IS READ RATHER THAN ASSUMED. The
# other four art blocks all embed WebP this repo converted itself; these arrive
# as whatever the issuer publishes (IBM's badges are PNG with transparency,
# a crest may be an SVG), and re-encoding somebody's mark to save a few KB is
# how a red ring becomes a grey smear — §96's own argument for lossless.
# ==========================================================================
PF_ART = ['ibmco', 'ibmpr', 'comsats']
_PF_MIME = {'.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg',
            '.jpeg':'image/jpeg', '.svg':'image/svg+xml'}
_pf_found, _pf_miss = [], []
for _k in PF_ART:
    _hit = next((p for e in ('.png', '.webp', '.jpg', '.jpeg', '.svg')
                 for p in [here / 'logos' / (_k + e)] if p.exists()), None)
    (_pf_found if _hit else _pf_miss).append((_k, _hit))
_pfa = ',\n  '.join(
    "%s:'data:%s;base64,%s'" % (k, _PF_MIME[p.suffix.lower()],
                                base64.b64encode(p.read_bytes()).decode())
    for k, p in _pf_found)
pfart_js = 'const PF_ART = {\n  ' + _pfa + '\n};\n'
print('profile issuer marks embedded: %d of %d%s' % (
    len(_pf_found), len(PF_ART),
    '' if not _pf_miss else '  (missing, drop into hifi/build/logos/: ' +
    ', '.join(k + '.png' for k, _ in _pf_miss) + ')'))

# AVATARS — anonymous character discs (Duolingo-style placeholders Maryam
# supplied), embedded as one dict keyed by file stem and used two ways:
#   av1        the profile photo's flip-card back (11 Sep 2026: the photo flips
#              to this avatar every 3s — `.pf-flip` in 09-avatar, `pfFlipAvatar`
#              in views.js).
#   b1..b4     boys, g1..g5 girls — the same-level Ranking on My Level (11 Sep
#              2026), where real names and faces are NEVER shown: other
#              candidates at your level, from any cohort, appear only as an
#              avatar + nickname. `RANK` (views.js) assigns one per nickname,
#              gender-matched.
# JPEG as supplied, not re-encoded; a real set is a drop-in — same names in
# hifi/build/avatars/, rebuild. Every .jpg in that folder is embedded, so adding
# one there and naming it in `RANK` is the whole of adding an avatar.
_AV_DIR = here / 'avatars'
AVATARS = sorted(p.stem for p in _AV_DIR.glob('*.jpg'))
_avj = ',\n  '.join(
    "%s:'data:image/jpeg;base64,%s'" % (k, base64.b64encode((_AV_DIR / (k + '.jpg')).read_bytes()).decode())
    for k in AVATARS)
avatars_js = 'const AVATARS = {\n  ' + _avj + '\n};\n'
print(f'avatars embedded: {len(AVATARS)} files, {len(avatars_js)/1024:.0f} KB')

AWARDS = ['points', 'bronze', 'silver', 'gold', 'involved', 'rank1', 'rank2', 'rank3']
_aw = ',\n  '.join(
    "%s:'data:image/webp;base64,%s'" % (k, base64.b64encode((here / 'awards' / (k + '.webp')).read_bytes()).decode())
    for k in AWARDS)
award_js = 'const AWARD = {\n  ' + _aw + '\n};\n'
print(f'award artwork embedded: {len(AWARDS)} marks, {len(award_js)/1024:.0f} KB')

# THE STRIPE "ADD PAYMENT METHOD" FORM, TWO STATES (Maryam, 6 Sep 2026). The
# Card and US-bank views of Stripe's hosted form, embedded as pictures because a
# third-party product is embedded rather than redrawn (DESIGN, the Calendly
# rule). `payForm(tab)` in views.js draws the shared modal over them; every
# portal opens the same one. WebP off the PNGs Maryam added (`image 183/184`),
# and `build-ds.py` re-embeds the same two files so the agent and admin portals
# see `PAY_ART` through `talentnext-ds.js`.
PAY_ART = {'card': 'pay-card.webp', 'bank': 'pay-bank.webp'}
_pa = ',\n  '.join(
    "%s:'data:image/webp;base64,%s'" % (k, base64.b64encode((here / f).read_bytes()).decode())
    for k, f in PAY_ART.items())
payart_js = 'const PAY_ART = {\n  ' + _pa + '\n};\n'
print(f'payment form artwork embedded: {len(PAY_ART)} states, {len(payart_js)/1024:.0f} KB')

# ==========================================================================
# THE CALENDLY SHOT IS EMBEDDED, NOT A PATH (Maryam, 1 Oct 2026 — broken on
# Vercel). `V.agent` drew it with `src="build/calendly-booking.png"`, a relative
# path that resolves on a local `file://` open (the built HTML sits in hifi/, so
# `build/…` is `hifi/build/…`) but 404s on the deploy, where the portal is served
# at /candidate and nothing maps `/build/`. Every other image here is a base64
# data URI for exactly this reason; this one was left a path. `CALENDLY_SHOT`
# carries it like `PAY_ART`, so it is host-independent — `V.agent` reads the const.
# The Calendly embed-as-a-picture rule (a third party is never redrawn) is unchanged.
calendly_js = ("const CALENDLY_SHOT = 'data:image/png;base64,"
    + base64.b64encode((here / 'calendly-booking.png').read_bytes()).decode()
    + "';\n")
print(f'calendly booking shot embedded: {(here / "calendly-booking.png").stat().st_size/1024:.0f} KB')

# ==========================================================================
# THE 120px MARK IS A VIDEO, AND THE OTHER SEVEN SIZES ARE NOT
#
# `tal-blob.webp` — the animated WebP `--tal-mark` resolves to — serves every
# mark in the platform at 96 square, and that is the right size for all but
# one of them: the largest live consumer is 32px (the head band, the ask
# dock), so 96 is 3x on the densest screen anybody reads this on.
#
# THE CHAT'S EMPTY STATE IS THE EXCEPTION AND IT IS WHY THIS BLOCK EXISTS.
# §51.4 draws that mark at 120 CSS px, which is 240 device pixels at 2x — so
# the same asset that is 3x oversampled everywhere else is upscaled 1.5x
# THERE, and a soft-edged blob upscaled is the one thing that reads as a
# mistake rather than as a texture. It shipped that way once; this is the fix.
#
# AND THE FIX CANNOT BE A BIGGER WEBP. Animated WebP has no real inter-frame
# prediction — every frame carries its own detail — so the file scales with
# area: 96 square is 242 KB, 160 was 421 KB, and the 320 this mark actually
# wants would be about 2 MB. H.264 does the same 15 seconds at 320 square, 30
# fps, for 189 KB, because it predicts. So the one place that needs the
# resolution gets the codec that can afford it.
#
# WHICH MEANS AN ELEMENT, AND THAT IS THE WHOLE COST. A video cannot be a
# `background-image`, so it can only reach a surface a view prints — which is
# exactly the one surface that needs it (`askView`, ai4.js), and no help at
# all to the seven pseudo-element marks. Hence two assets rather than one, and
# the token still carries the general case: `build-ds.py` embeds only the
# WebP, so a portal built on the design system gets moving marks everywhere
# without needing this half at all.
#
# THE POSTER IS NOT DECORATION. It is frame 0 at the video's own 320, with the
# same circular alpha, 7 KB — what the box shows before the clip has decoded,
# and the whole of what reduced motion gets, since `autoplay` is the only
# thing `askView` withholds there and a paused `<video>` with no poster paints
# nothing at all.
# ==========================================================================
# IT IS A VP9-ALPHA WEBM NOW, NOT H.264. Maryam supplied a new blob (the
# recolored red clip) and asked for it "cropped and no white background" — and
# the old asset got away with H.264 only because the pink bubble FILLED the
# frame, so `border-radius:50%` cut a clean disc with no ground to show. The
# new blob does NOT fill the frame; it floats with margin, so the white has to
# be a real alpha channel, which mp4 cannot carry. §53.10's `.tal-blobv` rule
# already anticipated this ("the alpha channel is doing the work the blend
# mode was doing") and killed the sphere `::before` under it, so the switch is
# just the asset + the mime. VP9 with `yuva420p` carries the alpha; the clip is
# a 384² seamless boomerang, 60 KB — smaller than the 189 KB H.264 it replaces,
# because the keyed frame is mostly transparent and VP9 spends nothing on it.
# `tal-blob.mp4` stays on disk as the white-ground master the WebP/WebM derive
# from, embedded by nothing — the same role tal-blob-source.mp4 had.
_blob = here / 'tal-blob.webm'
_blobp = here / 'tal-blob-poster.webp'
blob_js = (
    "const TAL_BLOB = 'data:video/webm;base64,"
    + base64.b64encode(_blob.read_bytes()).decode() + "';\n"
    "const TAL_BLOB_POSTER = 'data:image/webp;base64,"
    + base64.b64encode(_blobp.read_bytes()).decode() + "';\n")
print(f'Tal blob video embedded: {_blob.stat().st_size/1024:.0f} KB'
      f' + {_blobp.stat().st_size/1024:.0f} KB poster')

# ==========================================================================
# AND TAL SPEAKS ON THE ONBOARDING GATE — ONE CLIP, 16 SECONDS
#
# Maryam, 3 Sep 2026, with an ElevenLabs render of the greeting: "i want this
# screen to speak as well after it get's loaded". §107 §0c draws the voice
# bars and ob.js holds the element; this is the asset.
#
# IT IS RE-ENCODED, AND HALVING IT COST NOTHING AUDIBLE. The source is 16.38s
# of mono speech at 32 kHz, written out at 128 kbps — 256 KB, which is 341 KB
# once base64 has added its third. Mono speech at that sample rate is
# transparent well below 128: at 64 kbps the file is 128 KB and embeds at 171,
# so the bundle pays 170 KB rather than 341 for a clip nobody will A/B. 48
# kbps was measured too (96 KB / 128 embedded) and is where a voice starts to
# sound like a telephone, which is the wrong impression for the one thing on
# this screen that is meant to feel like a person.
#
#   ffmpeg -i <source>.mp3 -c:a libmp3lame -b:a 64k -ac 1 -ar 32000 \
#          tal-greeting.mp3
#
# THERE IS NO POSTER EQUIVALENT AND NOTHING TO FALL BACK TO, which is the one
# way this is not like the blob above. A `<video>` that cannot autoplay still
# paints its poster; audio that cannot autoplay is simply silent, and browsers
# BLOCK audio autoplay until the document has been interacted with. ob.js's
# `obSpeak` is where that is handled — it attempts playback and, if the
# promise rejects, arms the first gesture in the document to start it — and
# the voice bars are gated on the element's own `playing` state rather than on
# the attempt, so the screen never claims Tal is talking when it is not.
#
# IT IS NOT IN `build-ds.py`, deliberately. The design system ships CSS and
# markup recipes; a 170 KB voice clip of one person's greeting is content, and
# a second portal wanting a speaking gate wants its own words.
# ==========================================================================
_speech = here / 'tal-greeting.mp3'
speech_js = ("const TAL_SPEECH = 'data:audio/mpeg;base64,"
             + base64.b64encode(_speech.read_bytes()).decode() + "';\n")
print(f'Tal greeting audio embedded: {_speech.stat().st_size/1024:.0f} KB')

# TEMPORARY — nil.js is LAST, and that is load-bearing. It declares `const
# NIL`, which render() reads inside the `S.stage==='nil'` branch; a const is
# in its temporal dead zone until its own statement runs, so the boot render
# at the foot of views.js and the five re-renders at the feet of ai.js .. ai5.js
# would all throw if any of them were on that stage. None is — they are on
# `new` — and by the time a stage change can reach the run-up, this file has
# run. Being last also means its own closing render() is the final paint, with
# every wrapper in the chain installed. Delete with 30-nil.css.
# lead.js is after nil.js so that its render() is the final paint and its
# wrapper is the outermost in the chain — the `data-portal` stamp has to run
# after ai5's view stamp, not before it. It reads `AV` and `V` from data.js and
# views.js, and calls nothing that nil.js declares, so nothing about its
# position is load-bearing beyond being last.
js = award_js + '\n\n' + payart_js + '\n\n' + calendly_js + '\n\n' + call_js + '\n\n' + cohort_js + '\n\n' + cert_js + '\n\n' + pfart_js + '\n\n' + avatars_js + '\n\n' + blob_js + '\n\n' + speech_js + '\n\n' + '\n\n'.join((here / f).read_text() for f in ['icons.js', 'data.js', 'views.js', 'ai.js', 'ai2.js', 'ai3.js', 'ai4.js', 'ai5.js', 'nil.js', 'lead.js',
                                                        # The leader's seven module pages, plus the four pages under
                                                        # them. After lead.js because they read its data
                                                        # (`LEAD_COHORTS`, `LEAD_EVALS`, `LEADER`, `lpace`, `lavg`)
                                                        # and because each one REPLACES a `LEAD_SOON` stub that file
                                                        # assigns into `V` — the later assignment is the whole
                                                        # mechanism, so being after it is load-bearing. Before ai6
                                                        # so the note above it stays true: it has to see these views
                                                        # to summarise them.
                                                        #
                                                        # Order among the three is not load-bearing except in one
                                                        # place: lead4 pushes onto lead2's `LDR_SHEETS` registry, so
                                                        # it cannot be parsed first.
                                                        'lead2.js', 'lead3.js', 'lead4.js',
                                                        # LAST, and that is load-bearing twice: `placeBand` (ai5)
                                                        # has to have assembled the head band before this pass can
                                                        # find it, and `enhanceTalCards` (views.js) has to have
                                                        # added its suggested questions before this can take them
                                                        # out again. It also has to see lead.js's views to
                                                        # summarise them.
                                                        'ai6.js',
                                                        # Booking an interview inside Tal's thread. AFTER ai6, and
                                                        # for two reasons that both point the same way. Its own pass
                                                        # fills the widget hosts that `placeAsk` (ai4) has just
                                                        # printed, so its render wrapper has to be the outermost in
                                                        # the chain — which means being parsed last. And it REPLACES
                                                        # two of ai6's page summaries and wraps `pageSummary` itself,
                                                        # so ai6 has to have declared them before this can.
                                                        # It reads `AGENTS`, `S.cards` and `BMK` from
                                                        # data.js and views.js, and reassigns `talReset` — all of
                                                        # them function declarations or consts that have long since
                                                        # run by the time this file is parsed.
                                                        'ai7.js',
                                                        # TAL'S SCOPE. Adds no capability and no view — it states the
                                                        # narrow routes that have to be tried BEFORE the broad ones in
                                                        # data.js, and it wraps `talReply` so an unmatched question
                                                        # gets a support handoff instead of a capability list.
                                                        #
                                                        # LAST, and that is load-bearing for the only reason that ever
                                                        # matters in this list: `talReply` walks TAL_ROUTES first match
                                                        # wins, every pass unshifts, so the file parsed last is tried
                                                        # first. A correction has to be in front of the thing it
                                                        # corrects, which means being parsed after it — including
                                                        # after ai7, whose booking route this deliberately sits in
                                                        # front of.
                                                        #
                                                        # It reads `NEVER` and `MEMO` from ai2.js, `ivtAnswer` and
                                                        # `ivtFind` from ai.js, `LEAD_TAL` from lead.js, and `tw` /
                                                        # `twBtn` / `twChips` / `cfg` / `avatar` from views.js — all
                                                        # of them declared long before this parses, and the two ai.js
                                                        # ones guarded by typeof because the leader portal never
                                                        # reaches that route.
                                                        'ai8.js',
                                                        # THE COHORT-LEADER CHAT ROUTER. AFTER ai8, and that is the
                                                        # whole reason it is here and not with lead1-4 (which parse
                                                        # before ai6): it wraps ai8's `talReply` so a leader gets
                                                        # LEAD_ROUTES first and defers to the candidate chain — which
                                                        # already owns the leader's refusals (cand()->leadNA, the
                                                        # off-topic route, the support catch-all) — only when nothing
                                                        # leader-specific matches. Reads the LEAD_* data/helpers from
                                                        # lead.js-lead4.js, `tw`/`twChips`/`twIc`/`avatar`/`I`/`CH`/`AV`
                                                        # from views.js, and `_w`/`_W`/`twTop` from ai6/ai8. Its file
                                                        # header is the argument.
                                                        'lead5.js',
                                                        # ONLY THE LAST ANSWER KEEPS ITS CHIPS. `twChips`
                                                        # puts follow-up questions at the foot of a reply
                                                        # and they stayed pressable forever — ten exchanges
                                                        # deep the thread was five sets of chips, four of
                                                        # them about questions already answered. This
                                                        # strips them from every Tal turn but the last.
                                                        # LAST, and it has to be: ai4's `placeAsk` builds
                                                        # the thread, ai7's `placeBook` fills the booking
                                                        # hosts and ai8's wrapper stamps `.tw-top`, so this
                                                        # reads what all three produced. It adds no view and
                                                        # no route, and per trap 9 it keeps nothing — which
                                                        # answer is last is recomputed after every render
                                                        # rather than remembered.
                                                        'ai9.js',
                                                        # THE LIVE CALL. Join did nothing on any of the four
                                                        # appointments the candidate can be in; this is the
                                                        # surface it opens — the interview, the re-interview
                                                        # and the weekly cohort call, drawn by §60.
                                                        # LAST, and three things in it need to be. It reads
                                                        # `bkAgent` / `bkShort` from ai7.js so a call names
                                                        # the agent Tal actually booked rather than keeping
                                                        # its own copy of the slot; it wraps `setStage` and
                                                        # `go`, both of which every earlier pass calls; and
                                                        # `callScreen` is what views.js's first render branch
                                                        # looks for, which is only reachable once a Join has
                                                        # been pressed. It reads `COHORT`, `CH`, `AV`, `cfg`
                                                        # and `who` from views.js and data.js.
                                                        'ai10.js',
                                                        # THE TOP BAR'S BREADCRUMB, and the page heading it
                                                        # replaces. The portal switch left the bar for the
                                                        # account menu and the trail took its place, so the
                                                        # header now names the page — which made the `<h1>`
                                                        # 40px below it the same words twice.
                                                        # IT IS A PASS BECAUSE `shell()` IS EVALUATED BEFORE
                                                        # `view()`: one string concatenation in `render()`,
                                                        # so the header cannot read a page that does not
                                                        # exist yet. It ships an empty `.crumb-trail` and
                                                        # this fills it — the same shape `placeBand` and
                                                        # `placePageSummary` take, and trap 11's family.
                                                        # LAST, and it is the tidy-up at the foot that needs
                                                        # it rather than the trail: `tidyPh` asks whether
                                                        # anything is LEFT in the `.ph` once the heading is
                                                        # out, and §62's face, `talFirst`'s hoist and
                                                        # `placeBand`'s lift all have to have finished
                                                        # before that question has a stable answer.
                                                        # It reads `CRUMB_HOME`, `crumbHome` and `crumbMod`
                                                        # from views.js and touches no other state.
                                                        'ai11.js',
                                                        # TEMPORARY — the red accent trial's page list.
                                                        # Delete with §67; that layer's head has the
                                                        # full removal note. LAST so its wrapper is the
                                                        # outermost one and the class is decided after
                                                        # every other pass has finished with `.app`. It
                                                        # reads only `S.stage`, `S.view` and `S.call`.
                                                        'tmpaccent.js',
                                                        # TAL TAKES THE READING THE CONSULTANT CALL USED TO
                                                        # TAKE — the `onboard` stage, five questions and a
                                                        # read-back between account creation and the
                                                        # dashboard. §107 draws it and ob.js's own head is
                                                        # the argument, including why the steps are a number
                                                        # in `S` rather than seven view keys.
                                                        # LAST, AND THE POSITION IS THE CHEAP HALF OF TWO
                                                        # DECISIONS. views.js's `onboard` render branch is
                                                        # `typeof`-guarded on `obScreen` exactly as its call
                                                        # branch is on `callScreen`, so this file may land
                                                        # anywhere after views.js; it goes last because its
                                                        # click listener is registered in the CAPTURE phase
                                                        # and returns immediately on any other stage, and a
                                                        # capture listener added last is the one furthest
                                                        # from the target — which is what lets it stop a
                                                        # `<label>`'s synthetic second click before views.js
                                                        # and §104's `[data-lrole]` branch ever see it.
                                                        # It reads `qzLow`, `SCORES`, `REC`, `REC_ORDER`,
                                                        # `AGENTS`, `avatar` and `setStage` from views.js and
                                                        # data.js, and declares `S.ob` / `S.obStep` — the
                                                        # second of which `setStage` resets on arrival.
                                                        'ob.js',
                                                        # THE BRAND ORB, and it is last because it is the one
                                                        # file in the bundle that declares nothing anything else
                                                        # reads. It is an IIFE whose only export is
                                                        # `window.BorbOrb`, it mounts itself on DOMContentLoaded,
                                                        # and every state but `speaking` is CSS in §132 — so a
                                                        # render that happens before this parses still draws the
                                                        # orb, it just does not vibrate the chevrons yet.
                                                        'orb.js',
                                                        # The orb's states, and the only file that decides which
                                                        # one is true. After orb.js because it reads
                                                        # `window.BorbOrb`, and last overall because it wraps
                                                        # `render`, `obBars` and the three askRec* functions —
                                                        # all of which have to be declared to be wrapped.
                                                        'orb-wire.js'])
# same argument as the stylesheet: the reasoning lives in build/*.js, which is
# where it is written and where it survives. Verified safe by scan — no `/*`
# or `*/` appears inside a string or a regex literal anywhere in the sources.
_js_before = len(js)
js = re.sub(r'^[ \t]*/\*[\s\S]*?\*/[ \t]*\n?', '', js, flags=re.M)
print(f'js comments stripped: {(_js_before - len(js))/1024:.0f} KB')

HTML = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>TalentNext — Candidate Portal · v24 · Material UI · Responsive</title>
<style>
{css}
</style>
</head>
<body>
<!-- prototype chrome — not part of the product -->
<!-- THE CHROME IS A FLOATING MENU, not the old top black bar (Maryam, 16 Sep
     2026). §01's `.pt-menu` recipe: a kebab FAB bottom-right whose panel opens
     upward and lists the stages and the device switcher INLINE — no logo row,
     no nested <select>, no back/reset. `#pick` is now the `.pt-stages` container
     (views.js fills it with `.pt-stage-opt` buttons); `#vp` / `#vpscale` are the
     viewport switcher the tail script drives. The IDs the JS reads are kept. -->
<div class="pt-stage">
  <div class="pt-fit" id="fit">
    <div class="device" id="device" data-vp="mobile"></div>
  </div>
</div>

<div class="pt-menu" id="ptMenu">
  <button class="pt-toggle" id="ptToggle" type="button" title="Prototype options" aria-label="Prototype options" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"/></svg></button>
  <div class="pt-panel">
    <span class="pt-lab">Stage</span>
    <div class="pt-stages" id="pick"></div>
    <span class="pt-lab">Device</span>
    <div class="pt-vp" id="vp" role="group" aria-label="Viewport">
      <button data-vp="mobile" class="on">Mobile</button>
      <button data-vp="tablet">Tablet</button>
      <button data-vp="fluid">Desktop</button>
      <span class="pt-scale" id="vpscale">100%</span>
    </div>
  </div>
</div>

<!-- ============================================================
     THE FRAME IS RESTORED BEFORE THE FIRST PAINT, NOT AFTER THE BUNDLE
     Maryam, 31 Aug 2026, with a screen recording: a reload showed a phone
     bezel on the dark stage, an empty white block inside it, and then the
     desktop frame sliding out from under it.

     ALL THREE ARE THE SAME CAUSE. `vpSet` is the LAST statement of the
     script below, so the stored preference could not be applied until two
     megabytes of bundle had parsed and rendered — until then the markup's
     own `data-vp="mobile"` stood, which is the bezel. §01 then gives
     `.device` a `transition` on `max-width` and `height`, so the correction
     was not a jump but a 240ms slide, which is what made it read as the page
     reloading twice.

     THIS SCRIPT IS TINY AND IT IS FIRST. It stamps the attribute and the
     switcher's `.on` before anything paints — and because the element has
     no previous computed style at that point, THE TRANSITION DOES NOT RUN.
     That is the whole fix for the slide; nothing had to be turned off, and
     the transition is still there for a real press of the switcher, which is
     the interaction it was written for.

     AND THE BOX IS HIDDEN UNTIL THE APP IS IN IT, which is the third part —
     a correctly sized empty white rectangle is still an empty white
     rectangle for as long as the bundle takes to parse. `visibility` rather
     than `display`, so the frame keeps its space and the stage does not
     reflow when it arrives; and it is set from JS onto the element's own
     style rather than stated in §01, DELIBERATELY: `.device` crosses into
     `design-system/`, `tn-agent-portal.html` hosts itself in one, and a rule
     hiding it until some class arrives would hide a hand-authored page for
     good. A prototype-chrome concern belongs in the prototype's chrome.

     IF THE BUNDLE NEVER PARSES the box stays hidden, and that is the right
     failure: the alternative was an empty frame that looked like a rendered
     product with nothing in it, which is the exact symptom the `node --check`
     below exists to prevent shipping.
     ============================================================ -->
<script>
(function(){{
  var SIZE = {{mobile:[390,844], tablet:[744,1133], fluid:[1440,900]}};
  var d = document.getElementById('device');
  d.style.visibility = 'hidden';
  var v = null;
  try {{ v = localStorage.getItem('tn-vp'); }} catch(e){{ /* storage denied */ }}
  if(!SIZE[v]) return;
  d.dataset.vp = v;
  var b = document.querySelectorAll('#vp button');
  for(var i = 0; i < b.length; i++) b[i].classList.toggle('on', b[i].dataset.vp === v);
  /* The inline size too, not just the attribute: `fitFrame` writes
     `style.width` / `style.height` and the attribute alone only moves
     §01's `max-width`, so the box would still be 844 tall on a desktop
     frame until the bundle got round to it. */
  if(v === 'fluid'){{
    d.style.width = '100%';
    d.style.height = Math.max(520, window.innerHeight - 160) + 'px';
  }} else {{
    d.style.width = SIZE[v][0] + 'px';
    d.style.height = Math.min(SIZE[v][1], Math.round(window.innerHeight * 0.82)) + 'px';
  }}
}})();
</script>

<script>
{js}

/* ============================================================
   VIEWPORT SWITCHER — prototype chrome.
   The app itself responds to its container, not to the window, so one
   document renders phone, tablet and desktop without a reload.
   ============================================================ */
/* Each frame keeps its true pixel size so the container queries inside it
   resolve honestly — a 1280px desktop frame must query as 1280 even when the
   preview pane is 700px wide. It is scaled down to fit instead of squashed,
   which is the only way the desktop layout is visible in a narrow panel. */
const VP_SIZE = {{mobile:[390,844], tablet:[744,1133], fluid:[1440,900]}};
const fitBox = document.getElementById('fit');

function fitFrame(){{
  const vp = device.dataset.vp;
  const stage = fitBox.parentElement;
  const pct = document.getElementById('vpscale');
  /* Desktop is not a device. It has no bezel and no fixed size: it takes the
     whole stage, which is also the honest preview, because a desktop browser
     is whatever width the person's window happens to be. */
  if(vp === 'fluid'){{
    device.style.transform = 'none';
    device.style.width = '100%';
    device.style.height = Math.max(520, window.innerHeight - stage.getBoundingClientRect().top) + 'px';
    fitBox.style.width = '100%';
    fitBox.style.height = device.style.height;
    if(pct) pct.textContent = Math.round(stage.clientWidth) + 'px';
    return;
  }}
  const [w, h] = VP_SIZE[vp] || VP_SIZE.mobile;
  device.style.width = w + 'px';
  device.style.height = Math.min(h, Math.round(window.innerHeight * 0.82)) + 'px';
  const avail = stage.clientWidth - 8;
  const scale = Math.min(1, avail / w);
  device.style.transform = scale < 1 ? `scale(${{scale}})` : 'none';
  fitBox.style.width = Math.round(w * scale) + 'px';
  fitBox.style.height = Math.round(parseFloat(device.style.height) * scale) + 'px';
  if(pct) pct.textContent = scale < 1 ? Math.round(scale * 100) + '%' : '100%';
}}

/* ============================================================
   AND THE FRAME YOU CHOSE SURVIVES A RELOAD.

   The hash already restores the app: `#day34/cohort`, `#leader/leadEvals`
   — portal, stage and view, written by the renderer and read by views.js at
   boot. The frame was the one thing it did not carry, so reloading while
   reading a desktop screen dropped you back into the 390px phone and you
   had to press Desktop again. Reviewing this prototype is mostly reload,
   look, edit, reload.

   `localStorage` AND NOT THE HASH, and the line is between the two kinds of
   state that are on this page. The hash is the APP: it is what you send
   somebody when you want them to see the screen you are looking at, and the
   renderer writes it on every render. The frame is not the app — it is
   prototype chrome, this reader's preference for how to look at it, and it
   has no business in a link or in a function that runs 200 times a sweep.
   Keeping it out also keeps `histWrite`'s contract intact: the URL stays
   three fields the boot reader already knows how to parse.

   IN A TRY/CATCH, for the reason `histWrite` is: `localStorage` THROWS
   rather than returning null when storage is denied — a sandboxed iframe or
   a browser set to block site data — and an unguarded read here is the last
   statement in the file, so it would take `fitFrame()` with it and leave the
   frame unsized. A refused write costs the preference and nothing else.

   NO `render()` ON THE RESTORE, though the click handler has one. Nothing in
   the JS reads `data-vp` — the app answers its CONTAINER, which is the whole
   design of this preview — so the attribute plus `fitFrame()` is the entire
   layout change. The click handler's render is there for `S.nav = false`,
   closing the drawer you may have left open on the phone, and at boot the
   drawer is already closed. Calling it anyway would mean a fourth boot
   render for nothing.
   ============================================================ */
const VP_KEY = 'tn-vp';

function vpSet(v, boot){{
  if(!VP_SIZE[v]) v = 'mobile';
  document.querySelectorAll('#vp button').forEach(x => x.classList.toggle('on', x.dataset.vp === v));
  device.dataset.vp = v;
  try {{ localStorage.setItem(VP_KEY, v); }} catch(e){{ /* storage denied: the
    choice stops surviving a reload, the switcher keeps working */ }}
  if(!boot){{ S.nav = false; render(); }}
  fitFrame();
}}

document.getElementById('vp').addEventListener('click', e => {{
  const b = e.target.closest('button[data-vp]');
  if(!b) return;
  vpSet(b.dataset.vp);
}});
window.addEventListener('resize', fitFrame);

let vpFirst = null;
try {{ vpFirst = localStorage.getItem(VP_KEY); }} catch(e){{}}
vpSet(vpFirst || 'mobile', true);
/* THE FRAME IS SHOWN ONLY NOW. The early script above hid it; this is the
   first moment the app is actually inside it — the bundle has parsed, every
   pass has run and `fitFrame` has just set the exact scale. Clearing the
   inline value rather than setting `visible` hands the property back to the
   stylesheet, so nothing here can outrank a rule §01 might want later. */
device.style.visibility = '';
</script>
</body>
</html>
"""

# ==========================================================================
# THE BUNDLE IS SYNTAX-CHECKED, BECAUSE ITS FAILURE MODE IS SILENT
# Nine files of template literals concatenate into one classic script. A
# single stray backtick — one inside a comment written into a template, which
# is how this check came to exist — closes the literal and the whole bundle
# stops parsing. The page then loads, styles, and renders an EMPTY frame:
# `<div id=device>` never gets its innerHTML because the script that would
# have set it was never run. Nothing appears in the console after the fact
# either, since the error is at parse time, so the symptom reads as "the app
# is blank" with no lead at all.
#
# `node --check` on the assembled script catches it in one second. Node is
# not a build dependency — it is here for verify.mjs and audit.mjs — so a
# machine without it gets a warning rather than a failed build, and a machine
# with it gets a hard stop before the broken file is written.
# ==========================================================================
import shutil, subprocess, tempfile
_node = shutil.which('node')
if _node:
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False) as fh:
        fh.write(js)
        _probe = fh.name
    _r = subprocess.run([_node, '--check', _probe], capture_output=True, text=True)
    pathlib.Path(_probe).unlink(missing_ok=True)
    if _r.returncode:
        # the temp path in node's message is meaningless to the reader; the
        # line number is not, and it maps onto the concatenation order above
        raise SystemExit('BUNDLE DOES NOT PARSE — nothing written.\n'
                         + _r.stderr.replace(_probe, '<bundle>'))
    print('bundle parses')
else:
    print('node not found — bundle NOT syntax-checked')

out = here.parent / 'talentnext-candidate-portal-v24.html'
out.write_text(HTML)
print(f'{out.name}  {len(HTML):,} chars  ({len(HTML)/1024:.0f} KB)')
