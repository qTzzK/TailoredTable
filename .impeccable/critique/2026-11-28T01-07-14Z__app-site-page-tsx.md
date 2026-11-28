---
target: landing page and its content/navigation
total_score: 27
max_score: 36
na_heuristics: 7
p0_count: 0
p1_count: 3
target_identity: "file:c:\\Users\\keano\\TailoredTable\\app\\(site)\\page.tsx"
target_fingerprint: "sha256:b1c65e3744038f300bee1df246e31814439951ed8195ec4750d20b40f01c7027"
target_path: "c:\\Users\\keano\\TailoredTable\\app\\(site)\\page.tsx"
timestamp: 2026-11-28T01-07-14Z
slug: app-site-page-tsx
---
Method: dual-agent (A: isolated design-review agent · B: isolated detector agent)

## Design health score

| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of system status | 3 | The stuck nav shows no current section; on a phone, the service a title link preselects lands off-screen |
| 2 | Match with the real world | 3 | Arrowed service titles read as "more about this" but open the form; phone nav order is not page order |
| 3 | User control and freedom | 3 | Typed answers are lost on reload; the sent state offers no next step |
| 4 | Consistency and standards | 3 | One action has three names: "Plan a menu with me", "Inquire", "Send inquiry" |
| 5 | Error prevention | 3 | Past dates accepted; the spam-trap field is named `company` (issue 3) |
| 6 | Recognition rather than recall | 3 | Service options in the form have no one-line description |
| 7 | Flexibility and efficiency | n/a | One-visit landing page |
| 8 | Aesthetic and minimalist design | 3 | "Lately, in my kitchen" is a heading with nothing under it |
| 9 | Error recovery | 4 | Specific messages in her voice, focus goes to the first error, input survives a failed send |
| 10 | Help and documentation | 2 | Nothing says what comes back, how pricing works, or lead time |
| **Total** | | **27/36 (75%)** | **Good** |

Heuristic 7 scored n/a (Persuade surface); applicable maximum 36.

## Design specificity verdict

**Design review:** the top half is authored for this business. The headline is an offer in the cook's voice beside a cake she made, and the menu sheet opens with the dish named in the intro and shown in the photo beside it. The bottom half is much less specific: from the photo row down there is no photograph and nothing of the cookbook idea except the serif. A florist could use the services, Instagram and form sections unchanged.

**Detector:** the source scan of the eight markup files is clean (0 findings). The in-page scan found three things:

- **Cream background (warning, `cream-palette`):** accurate, but it is the warm white the client pinned, so not a defect.
- **Repeating stripes (advisory, `repeating-stripes-gradient`):** a false positive; it is the 7px woven stripe, used twice by design.
- **Orphaned word (advisory, `straggler`):** a true positive. At 390px, "guests." sits alone on the last line of the "Dinner parties & catering" paragraph (`dl.services-list > div.service:nth-of-type(4) > dd`), because `text-wrap: pretty` covers `.site p` but not `dd`.

**Overlays:** the in-page scan ran in headless Edge, so there is no user-visible overlay.

## Overall impression

The opening and the menu sheet make you want the food, and the form is easy. The page then stops asking: between the hero button and the submit button, a phone visitor scrolls about six screens with no clear route to the form. The biggest opportunity is to carry the ask and the "what happens next" answer through the lower half.

## The client's proposed opening text

The client proposed replacing the opening intro with a 102-word paragraph (against about 42 words now). Recommendation: keep the opening short and move her new sentences into "A note from Gaby".

Measured by injecting it into the live page:

| Screen | Now | With her text |
|---|---|---|
| Phone 390x844 | Button at y=534, visible | Button at y=862, below the first screen; page 327px longer |
| Desktop 1440x900 | Button well inside the first view | Button cut by the bottom edge; a gap opens above the photo |

- **What it adds:** "founder of Tailored Taste", dinner parties on the first screen, a better nutritionist line, and the weeknight sentence, the most concrete description of a visit on the page.
- **What it loses:** the arroz con pollo and cake sentence, which ties the headline to the photo and the first menu. It turns from "you" to "my clients".
- **What it repeats:** the credentials sentence is the note's second paragraph almost word for word; "private chef in Miami" would be said three times in a row.
- **Accuracy:** "across South Florida" is stated flatly where the services line makes it on request; "high-net-worth households" drops "who value discretion"; the weeknight sentence blurs "Private chef at home" against "Specialized meal prep".

Suggested opening (her words rearranged; needs her sign-off):

> I'm Gaby Mendez. For Sunday dinner, I'd put a pot of arroz con pollo in the middle of the table and bring out the cake when the coffee's ready. I cook weeknight dinners at home, dinner parties, and multi-day retreats, too.

Suggested note (her new sentences, keeping "who value discretion"; needs her sign-off):

> I'm a Cuban-American chef in Miami and the founder of Tailored Taste. Tell me about the dish you miss from home, or the lunch you'd happily eat three days in a row. Those are the things I like to know before I write a menu.
>
> I plan menus around what my clients love to eat, shop for groceries, and cook in their homes. On a typical weeknight, that means serving a hot dinner and packing breakfast and lunch for the next day.
>
> I've cooked for a professional athlete and for high-net-worth households who value discretion, created fully vegan menus, and prepared meals for families who keep kosher. I also work with clients' nutritionists to turn their plans into meals they look forward to eating.

Layout hardening whatever she chooses: set the plate to `align-self: start` in the two-column spread so longer copy cannot detach the photograph from the stripe.

## What's working

- **The opening is sized from the screen.** At 1440x900, 1280x720 and on a phone, the photo, headline and button all fit the first view.
- **The menu sheet.** It shows range without prices or a catalogue, and rewards the visitor who remembers "arroz con pollo" from the opening.
- **The inquiry form.** Three required fields, the timing question changes per service and keeps earlier answers, and success shows only after the server accepts.

## Priority issues

**1. [P1] The route to the inquiry goes quiet mid-page, and the service shortcut hides its result on a phone.**
- **Why it matters:** on a phone the hero button is at y=534 and the next button is the submit at y=6,896. After the menus and the note there is no ask. Tapping a service title scrolls to the form with the chosen radio at y=887 in an 844px viewport, so nothing shows the tap carried over.
- **Fix:** make "Inquire" in the masthead visibly the action (`components/Masthead.tsx`). Repeat "Plan a menu with me" as a link under the menu sheet and after the note. Give the Service fieldset an id and scroll margin and point `components/ServiceLink.tsx` at it. Add a visually hidden "Ask about" prefix to the four service links.
- **Suggested command:** /impeccable layout

**2. [P1] The page does not say what happens after you write.**
- **Why it matters:** a first-timer hesitates at "Send inquiry" without knowing what comes back, whether asking costs anything, how pricing works in outline, or who reads the message. `/terms` answers some of this but sits behind a footer link. The visitor gets no confirmation email (`app/api/contact/route.ts` mails only Gaby).
- **Fix:** one sentence at the form on what the reply contains, a "How booking and payment work" link to `/terms`, a next step in the success message, and hide the stale inquiry intro in the sent state. The facts need Gaby.
- **Suggested command:** /impeccable clarify

**3. [P1, not verified] The spam trap may discard real inquiries while showing success.**
- **Why it matters:** the hidden field is `name="company"` (`components/InquiryForm.tsx`). Browser autofill can fill a hidden company field; the server then returns ok and drops the message (`app/api/contact/route.ts`). Not testable in headless Edge.
- **Fix:** rename the field to something autofill won't match, and save trapped submissions flagged as suspect instead of discarding them.
- **Suggested command:** /impeccable harden

**4. [P2] "Lately, in my kitchen" without a feed.**
- **Why it matters:** a large heading over one outbound link, directly before the form, reads as unfinished and sends Instagram arrivals back to Instagram.
- **Fix:** do not render the section when there are no posts; the footer already links to Instagram.
- **Suggested command:** /impeccable distill

**5. [P2] Phone pacing, nav order and photos untied from the menus.**
- **Why it matters:** "Meet Gaby" lands on a screen that is almost all portrait. The phone nav reads Menus, Services, Meet Gaby, Inquire, but the page runs Meet Gaby first. Phones hide the third photo in the row, the dessert, the one that appears to match a menu line.
- **Fix:** cap `.note-portrait` at about 12rem below 48rem, put the nav in page order (client's labels, needs sign-off), add a current-section state, and reorder the photo row so a non-menu photo is the one hidden.
- **Suggested command:** /impeccable adapt

## Persona red flags

**Jordan (first-timer):** can't tell which of "Private chef at home" and "Specialized meal prep" covers weeknight dinners plus lunches. Taps an arrowed service title expecting detail and gets a form. Doesn't know whether sending is a booking.

**Casey (distracted mobile):** the page is 8.6 screens long and the form starts at screen 7. The only persistent route is "Inquire" at the top edge. A reload loses everything typed. "See sample menus" is 27px tall and service titles are 31px.

**Riley (stress tester):** a past party date is accepted, and a message over 5,000 characters is clipped with success shown. What held: the old routes redirect, end-before-start is caught, and double submit is blocked.

**Marisol (house manager vetting for an employer):** nothing at the form says who reads the message. She can't describe pricing or booking without finding "Terms" in the footer. There is no phone or email route.

## Minor observations

- Anchor links leave a 16-24px strip of the previous section under the stripe; set `scroll-padding-top` to the bar height exactly.
- Between 768 and 959px the opening is one column with a 960px-tall photo; the two-column spread could start at 48rem.
- The form legend "Service" is the one cold label in a warm form.
- Server-side error messages don't match the client-side voice.
- The inquiry intro promises "a date", but no date field shows until a service is chosen.
- The photo row is phone snapshots under kitchen light, a step below the cake photo and the typography.
- The submit button is 161px wide on a phone; full width would make the ending clearer.
- `role="radiogroup"` on the fieldset relies on the legend for its name; add `aria-labelledby`.
- Orphaned "guests." at 390px: extend `text-wrap: pretty` to `.site dd`.

## Questions to consider

- If someone reads only the first screen and the form, what do they know about process, price and privacy?
- Most visitors arrive from Instagram. Should the page send them back there just before the form?
- The cookbook idea stops at the menu sheet. What would the services look like with one photograph per arrangement?
