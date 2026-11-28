---
target: website
total_score: 30
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 2
target_identity: "file:c:\\Users\\keano\\TailoredTable\\app\\(site)\\page.tsx"
target_fingerprint: "sha256:3281404de8ad2a840c75ac6ba8c7ed26b47b3ae3913e2a7d657b428b395457ca"
target_path: "c:\\Users\\keano\\TailoredTable\\app\\(site)\\page.tsx"
timestamp: 2026-11-28T03-06-32Z
slug: app-site-page-tsx
---
Method: dual-agent (A: isolated design-review agent · B: isolated detector agent)

## Design health score

| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of system status | 3 | After a service-title click, focus stays on BODY, so screen-reader users never hear which service was picked |
| 2 | Match with the real world | 4 | Her first-person voice holds all the way into the error messages |
| 3 | User control and freedom | 3 | Answers survive switching service; a refresh loses everything |
| 4 | Consistency and standards | 3 | One action has three names: "Inquire", "Plan a menu with me", "Send inquiry" |
| 5 | Error prevention | 3 | Date minimums and a double-submit guard; no fetch timeout |
| 6 | Recognition rather than recall | 3 | Five service radios with no descriptions; the hero button skips the services section |
| 7 | Flexibility and efficiency | 3 | Service deep link, service-title carry-over, sticky Inquire, autocomplete |
| 8 | Aesthetic and minimalist design | 3 | Disciplined; on a phone, services is about 1,300px of unbroken text |
| 9 | Error recovery | 3 | Specific messages in her voice, focus moves to the first error; not verified live (preview mode) |
| 10 | Help and documentation | 2 | Nothing on how pricing works, minimum notice, or whether groceries are included |
| **Total** | | **30/40 (75%)** | **Good** |

All ten heuristics scored; applicable maximum 40.

## Design specificity verdict

The structure is authored for Gaby; the photographs are not yet. Specific to her: the menu sheet, the first-person headline beside her cake, the signed sign-off, the two woven hems, and the service choice that carries into the form and rewrites the timing question. The split-hero composition is standard, saved by the type. "Cuban-American Miami kitchen" lives only in two dish names: the palette is cool, the photos are cool phone shots on grey counters, two of the four row plates are Italian, and dish-2 and row-4 show the black hob. About 70% authored.

Deterministic scan: the source scan of 8 markup files gave 0 findings, but it is regex-only for .tsx, so that undercounts. The URL scan at 1440 and 390 found 2: cream-palette (warning, body) and repeating-stripes-gradient (advisory; site.css:82-88, the woven stripe). Both are false positives: the ground is the client's pinned #FCFAF5 and the stripe is the brand's two-hem motif. No contrast, tiny-text or layout findings. The overlay injection was first blocked by the site's own CSP and succeeded only with the CSP bypassed in a headless browser, so there is no user-visible overlay.

## Priority issues

1. [P1] The inquiry intro promises a different form. page.tsx:269 asks for "a neighborhood, a date, and a little about who's coming". The form opens with Name, Email and five service radios. The date field appears only after a service is picked, and all three requested details are optional and come last. Fix: order the form like the conversation: service, when, where, how many, note, then name and email; ask the note's own question in the textarea label. Command: clarify (+ layout).
2. [P1] The service choice has no context at the moment of decision. The five radios (InquiryForm.tsx:236-249) are bare labels; the descriptions are about 1,300px above, and the hero button skips them. Fix: a one-line hint under each option, cut down from SERVICES.body. Command: clarify.
3. [P2] The photographs undercut the cookbook and the Cuban kitchen. On a phone, the first screen shows bench slats rather than the cake (focus 50% 50%). dish-2 and row-4 show the hob. Italian plates lead the row, and only the cake has a caption. Fix: move the cake's focus point down, recrop away from the hob, lead with the Cuban dishes, add dish-name captions in her words. Command: polish.
4. [P2] Little reassurance at send for discreet clients. The sender gets no confirmation email, nothing says who reads the inquiry, and Instagram is not offered beside the form. The fetch has no timeout, so the button can stay on "Sending…" indefinitely (InquiryForm.tsx:144). Command: harden.
5. [P2] Phone tap targets and focus after a service carry. Inquire 72x31, section text links 24px tall, "See sample menus" 27px, service links 31px; focus stays on BODY after a service-link click. Command: adapt.

## Persona red flags

- Jordan: the hero button lands on Name/Email, then five bare labels; the promised date is missing; no hint of price.
- Riley: a refresh wipes the form; a 5000-character limit with no counter; no fetch timeout.
- Casey: Inquire is 31px tall; after a service link, the new timing field is about 700px down, below the thumb.
- Discreet client: nothing says who sees the message, no acknowledgement email, email is the only channel.
- Retreat organizer: the date range works; no place for venue or itinerary.

## Minor observations

- The .menus-sample prose is set in Source Sans (site.css:420), which breaks the Two Voices Rule.
- .services-head p is muted while other section intros are full ink.
- On a phone, the menus section runs sheet, CTA, a large dish photo, then the 2x2 row: five photos in a row with the CTA wedged between them.
- The "Service" legend is the one clinical word in a warm voice.
- The page's CSP blocks the Impeccable live overlay (a tool note, not a user issue).

## Questions

- The note says "Tell me about the dish you miss from home." Why does the form ask something blander?
- If the positioning is a Cuban-American kitchen, why do Italian plates lead the photo row?
- Visitors come from Instagram. Should a DM link sit beside the form as the low-commitment route?
- Can one honest sentence on how pricing works (no number) remove the hesitation to write?
