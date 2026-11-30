---
version: 1
slug: "app-site-page-tsx"
primary_target: "app/(site)/page.tsx"
related_targets: []
---

# Homepage

Scope: the public homepage at `/`, a single scrolling page. Mode: Persuade.

Audience and job: someone in Miami or South Florida deciding whether to ask Gaby to cook for them, mostly on a phone, arriving from Instagram or a referral. Action: send an inquiry. Proof: her own dishes set as menus, her own words, her photographs, her recent Instagram posts. Constraints: copy is supplied and final; menus are examples; no client names; 24–48 hour reply window; palette and faces pinned by the client.

## Direction contract

THESIS: A cookbook opened on the table. The page is a book spread followed by its pages: a photograph you could eat from, an invitation in the cook's voice, and menus set as a printed menu sheet. It refuses the private-chef template of a full-bleed dark hero, a row of three service cards, and a testimonial band.

OWN-WORLD: Warm white linen ground, deep ink text, one muted azure for anything you can press. Pale linen blue belongs to the chef's note; elsewhere it appears only as a quiet state surface (a chosen option, a confirmation). Baskervville upright for headings, menu titles, dishes and prose; Source Sans 3 for navigation, labels and controls. Near-square 2px corners. Detail is one fine ink-blue rule, plus a narrow woven azure stripe used exactly twice, under the masthead and above the footer, like the two hems of a tea towel. No cards, no icons beyond a drawn arrow, no shadows on content.

STORY: The visitor sees a dinner plated for guests, reads "Let me make you dinner", and understands a real person is offering to cook. The note tells them how she works and who she has cooked for. The menus let them taste the range. The services show which arrangement fits. Recent posts show the work is current. Then they tell her what they have in mind.

FIRST VIEWPORT: A slim masthead with the wordmark centred and two links either side. Below it a two-page spread on one gutter: left page the opening photograph (meatballs on polenta, three plates; it replaced the cake on 2026-11-28 because a plated dinner answers the headline) as a 4:5 portrait plate running from the stripe to the left edge, sized from the height of the screen, no caption; right page the headline at display size, the intro paragraph (which carries "private chef in Miami", so there is no separate location line), the azure "Plan a menu with me" button and a text link to the sample menus. On a phone: masthead, then headline, intro and button, then the photograph.

FORM: Cookbook spread. The client's brief pinned the palette, the faces, the opening composition and every line of copy, so no direction round was run and no roll was made. seed: none (direction pinned by the brief; the roll was skipped). Signature interaction: choosing a service anywhere on the page carries into the inquiry form, and the timing question rewrites itself for that service while keeping what was already typed. Motion: one settle-in on the opening spread from an already-visible state; nothing scroll-triggered.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- The three invented sample menus were replaced on 2026-11-30 by two real weeks from Gaby's client menu sheets (name and dates removed), shown one meal at a time with meal tabs and a week turn, so the sheet stays about one menu tall.

- Photographs are Gaby's own, cropped from the set she supplied (slots in `public/photos/README.md`). No photograph is captioned (captions removed 2026-11-28). The row of four became a carousel on 2026-11-28 (cake, tagliatelle, herb-crusted fish, passion-fruit dessert), so more of her photographs can join it from `public/photos/gallery/`. It moves only when the visitor moves it, so it adds no second authored animation.
- Instagram feed needs the account token before it shows posts. Until then the "Lately, in my kitchen" section is not rendered; the footer carries the profile link.
