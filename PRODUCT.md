# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Prospective clients** in Miami and South Florida deciding whether to hire a private chef: households that want dinner cooked at home during busy weeks, people who need meal prep built around a nutritionist's plan, retreat organizers feeding a group over several days, and hosts planning a dinner party or brunch. Many are high-net-worth and value discretion. They arrive from Instagram or a referral, usually on a phone.
- **Existing clients** who receive an invoice link by email, accept the service terms, and pay a deposit or balance.
- **Gaby**, who uses the admin area to create and send invoices, record payments, and email clients.

## Product Purpose

Tailored Taste is the private chef business of Gabriela "Gaby" Mendez, a Cuban-American chef in Miami. The site exists to let a visitor picture her food at their own table and send an inquiry; behind it, the admin and invoice flow let her bill and get paid. Success on the public page is a sent inquiry with enough detail (neighborhood, date, who is coming) for Gaby to reply with a menu.

## Positioning

One named chef, cooking her own Cuban-American food, who writes each menu from what the client tells her they love and miss. Not an agency, not a staffing platform, not a fixed catalog.

## Operating Context

- Weekly cooking happens in Miami. Events and retreats are taken elsewhere in South Florida on request (dates and location first).
- Gaby replies to inquiries within 24–48 hours.
- Inquiries are saved to Supabase and emailed to Gaby through Resend. Invoices are paid through Stripe embedded checkout; Zelle is offered as an offline option.
- Instagram (@miaprivatechef) is where recent work is shown.

## Capabilities and Constraints

- Four services: Private chef at home; Specialized meal prep; Retreat chef; Dinner parties & catering.
- Menus shown on the site are examples, not a fixed offering.
- Experience that may be stated: she has cooked for a professional athlete (singular) and for high-net-worth clients who value discretion; prepared fully vegan menus; cooked for families who keep kosher; worked alongside clients' nutritionists on specialized meal prep. Client identities are never named. Do not claim kosher certification or nutrition credentials.
- Invoice numbers are internal only and never shown to customers.
- `/terms` must stay at its address; its text is shared with the invoice flow and is legal content.
- No prices are published on the public site.

## Brand Commitments

- Name: Tailored Taste. Signature line: "Flavors True to You".
- The public page is written in Gaby's first person, in her own words, and uses her name and her dishes.
- Palette and type are pinned by Gaby: warm white #FCFAF5, deep ink #263D49, muted azure #35698D for buttons and links, pale linen blue #E7EEF0; Baskervville for headings, Source Sans 3 for navigation and controls; upright titles, italics only for a photo caption or sign-off.
- Stated reference: the relaxed generosity of an Ina Garten cookbook, translated to a Cuban-American kitchen in Miami.
- Photography is real: her food, her tables, her own headshot in natural colour. No stock, no generated food.

## Evidence on Hand

- Supplied copy for every public section (opening, chef's note, four services, inquiry).
- Two real weekly menus Gaby wrote for a current private-chef client (household of two), from her PDF menu sheets; shown on the site with the client's name and the dates removed.
- Instagram account @miaprivatechef.
- Gaby's own photographs are in the repository: the three slots (opening, her portrait, the dish beside the menus) and the carousel set in `public/photos/gallery/`, all listed in `public/photos/README.md`. A slot without its file shows a labelled empty frame. Do not substitute stock or generated images.
- No testimonials, press, client names, or pricing exist to show. Do not invent them.

## Product Principles

1. The food and the person lead; the interface stays out of the way.
2. Say only what is true and specific: her dishes, her service area, her reply window.
3. Asking for dinner should take a minute: few required fields, the rest optional.
4. Discretion applies to the site too: no client names, no invoice numbers in front of customers.

## Accessibility & Inclusion

WCAG AA contrast, one H1 per page, visible labels and focus, full keyboard use, natural alt text, and reduced-motion support.
