---
target: menu section
total_score: 22
max_score: 32
na_heuristics: 7,10
p0_count: 0
p1_count: 3
target_identity: "file:c:\\Users\\keano\\TailoredTable\\app\\(site)\\page.tsx"
target_fingerprint: "sha256:2775515576e9355fd08d97676a9d455495078ecaff32edbe256c11cceed82c2b"
target_path: "c:\\Users\\keano\\TailoredTable\\app\\(site)\\page.tsx"
timestamp: 2026-11-28T15-02-24Z
slug: app-site-page-tsx
---
# Critique: menus section (`#menus`) of app/(site)/page.tsx

Method: dual-agent (A: design review · B: detector + browser evidence). Dev server :3000 was returning 500 for `/` during the run (a `next build` wrote into `.next` under `next dev`); both assessments used isolated scratch builds. The menus code (page.tsx 152–185, site.css 396–480) was unchanged during the run; the post-menus photo row had become `<PhotoCarousel>`.

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|---|---|---|
| 1 | Visibility of System Status | 3 | Anchor lands cleanly; masthead "Menus" has no current-section state |
| 2 | Match System / Real World | 3 | Printed-menu metaphor reads instantly; no dinner-party menu though it's a headline service |
| 3 | User Control and Freedom | 3 | Nothing traps; sticky Inquire always reachable |
| 4 | Consistency and Standards | 3 | Three alignment axes on desktop; ask repeats the note's link verbatim |
| 5 | Error Prevention | 2 | Hard-coded "Three sample menus"; empty list renders empty box; `key={dish}` collisions |
| 6 | Recognition Rather Than Recall | 3 | Plate not tied to its dish; on phones it arrives ~800px after the dish, below the ask |
| 7 | Flexibility and Efficiency | n/a | Single-path Persuade section |
| 8 | Aesthetic and Minimalist Design | 3 | Restrained; subhead echoes heading; desktop right column half empty at rest |
| 9 | Error Recovery | 2 | Missing photo shows `public/photos/dish.jpg` to the public (Photo.tsx:24–27) |
| 10 | Help and Documentation | n/a | Persuade surface |
| **Total** | | **22/32** | **Acceptable (69%)** |

## Design Specificity Verdict

LLM: content specific (her dishes, her occasions), composition semi-generic (left heading, framed menu, plate beside it). The ruled printed sheet is the on-thesis signature and well executed. The photo is not tied to the dish it shows.

Deterministic: CLI scan of page.tsx clean (exit 0). CDP scans at 390 and 1440 found two body-level items, both false positives against the pinned brief: `cream-palette` (#FCFAF5 is the client's ground) and `repeating-stripes-gradient` (the masthead woven stripe). Nothing inside #menus. Contrast: ink 10.9:1, muted subhead 5.6:1, accent link 5.7:1. No overlay (headless only).

## Overall Impression

The sheet is the best-crafted thing on the page; the section around it fumbles the moment after reading. Phones get sheet → small link → photo → carousel; desktop ends on a small link and an empty column. Biggest opportunity: make the end of the section as strong as the sheet.

## What's Working

- Sheet typography: 34/22px (26/19 on phones), balanced dishes, 0.8em dish gap, 3rem ink rule between menus; no fill or shadow, reads as paper.
- Robust under stress: 4-line dish, 2-line title, fourth menu, empty frame all hold.
- Desktop sticky plate holds beside the sheet and stops level with its bottom edge.

## Priority Issues

- **[P1] Phone order: dish photo after the ask, colliding with the carousel.** `.menus-plate` follows the sheet column (page.tsx:176–183). Fix: below 60rem place the plate between header and sheet so the section ends sheet → ask; or drop it on phones and lead the carousel with the arroz con pollo. Command: /impeccable adapt
- **[P1] The ask under the sheet is underpowered and a verbatim repeat.** `.section-ask` 17px sans link, 24px tall (site.css:344–354), same string as the note's ask. Fix: outline button (masthead Inquire treatment) centred on the sheet axis, linking to `#inquiry-form`; copy unchanged. Command: /impeccable bolder
- **[P1] Menus don't prove the note's dietary claims.** Note claims vegan, kosher, nutritionist work; all three menus are chicken or fish (lib/site-content.ts:70–87). Fix: content request to Gaby for one restriction-led menu (e.g. a vegan dinner party), which also covers the missing dinner-party occasion. Command: /impeccable clarify
- **[P2] Data and fallback fragility.** Literal count (page.tsx:157); empty list → empty box; colliding keys; public file path on missing photo; `.menus-plate` margin-bottom hard-codes the link's line box (site.css:473). Fix: count-agnostic copy (Gaby-approved), omit section when empty, index keys, dev-only path, derive the plate stop from the ask. Command: /impeccable harden
- **[P2] Desktop composition: three axes, plate faces the heading not the sheet.** Plate top aligns with the H2, sheet ~190px lower; 7fr/5fr cramped at 1024 (481px sheet). Fix: span the header across both columns so plate and sheet start on one line; consider the two-column switch at ~68rem. Command: /impeccable layout

## Persona Red Flags

- Jordan: "sample menus" doesn't say fixed vs. bespoke or priced; nothing near the ask says what happens next; photo unlabeled.
- Casey: section is 1,619px (~2 screens) at 390; only action is a 24px-tall text link, easy to scroll past under the photo; sticky Inquire rescues.
- Riley: count copy wrong when menus change; zero menus → empty box; missing photo leaks a path; "Lunches for the / week" widow at 320px (`.menu h3` lacks `text-wrap: balance`).
- Miami client with a dietary need: reads vegan/kosher/nutritionist, then sees only chicken, salmon, mahi; concludes it isn't her thing.

## Minor Observations

- Add `role="list"` to the dish `ul` (page.tsx:163) for Safari/VoiceOver.
- Dish photo alt could name the dish.
- `sizes` 38vw over-fetches (547px requested, 405px column).
- Subhead is prose in sans, a big jump from the 48px serif heading.
- At 1440 only the pistachio pesto line wraps.

## Questions to Consider

- If the note promises vegan and kosher, should one of the three menus prove it?
- On a phone, does the separate dish plate earn 438px when her photo strip starts 72px later?
- Should the sheet end in its own voice, with the invitation as its last line inside the frame?
- Is "Three sample menus, to give you an idea." doing work the heading doesn't?
