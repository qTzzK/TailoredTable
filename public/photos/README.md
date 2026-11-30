# Site photographs

Each frame on the site is filled by the file with its slot name in this
folder. Replace a file to change the photograph. JPG, PNG, WebP or AVIF all
work. Restart `npm run dev` (or redeploy) after adding or renaming files.

Every frame is a 4:5 portrait.

| File | Where it appears | What is in it now |
|---|---|---|
| `opening.jpg` | Opening, left-hand page | Three plates of meatballs on polenta with pesto and basil |
| `gaby.jpg` | "A note from Gaby" | The chef-coat headshot |
| `dish.jpg` | Beside the sample menus | Pistachio-crusted white fish on a green purée |

## Replacing a photograph

Save the new file over the old one, under the same name. The site notices the
change by itself: each photograph's address carries a fingerprint of the file,
so visitors get the new one straight away even though photographs are
otherwise kept for a month.

## The link preview

When the site's address is shared in a message, the picture shown is
`public/link-preview.jpg`: a wide crop (1200 by 630) of `opening.jpg`, centred
on the front plate. It is made from the opening photograph, so after replacing
`opening.jpg` run:

    node scripts/make-derived-images.mjs

and commit the new `link-preview.jpg`. To move the crop up or down, change
`LINK_PREVIEW_FOCUS` at the top of that script.

## The carousel

The carousel between the menus and the services shows the photographs in
`gallery/`, in the order they are listed in `GALLERY` in `lib/photos.ts`.

To add one:

1. Crop it to 4:5 (a portrait, 4 wide by 5 tall), or leave it and accept a
   centred crop.
2. Put the file in `gallery/`.
3. Add an entry to `GALLERY` with the file name and an `alt` line saying
   what is in the picture. Where the entry goes sets its place in the
   carousel.

A file with no entry is not shown. To remove a photograph, delete its entry
and its file.

| File in `gallery/` | What is in it now |
|---|---|
| `burrata-tomatoes.jpg` | Burrata on heirloom tomatoes with basil |
| `shrimp-ceviche-tostada.jpg` | Shrimp ceviche tostada with avocado and lime |
| `braised-beef-dinner.jpg` | Plates of braised beef, mashed potatoes and green beans |
| `cake.jpg` | The white cake with pomegranate and thyme on the garden table |
| `tacos.jpg` | Tacos with avocado, rice, pico de gallo and salad |
| `tagliatelle.jpg` | Bowls of tagliatelle in a meat sauce with basil and grated cheese |
| `french-onion-soup.jpg` | French onion soup in a red cast-iron pot, with bread |
| `yellow-rice-spread.jpg` | Yellow rice, fish in green sauce and green beans on platters |
| `chicken-mushroom-sauce.jpg` | Chicken in mushroom cream sauce with roasted carrots |
| `herb-crusted-fish.jpg` | Whole fish under a green herb crust with roasted tomatoes |
| `party-table.jpg` | A party spread: charcuterie, cheese, pastries, berries |
| `orange-upside-down-cake.jpg` | Orange upside-down cake |
| `passion-fruit-dessert.jpg` | Dessert with cream and passion fruit in a terracotta dish |

The nine new to the carousel on 2026-11-28 come from the supplied folder
`Website` (`IMG_0244`, `IMG_3370`, `IMG_0202`, `IMG_2048`, `IMG_1991`,
`IMG_8527`, `IMG_0839`, `IMG_1729`, `IMG_4201`, in table order), cropped to
4:5 from the centre. `dish.jpg` comes from the same folder (`IMG_2468`).

## Notes

The files here are crops of the originals with the camera metadata removed.
`gallery/cake.jpg` is also retouched: a ceramic tray that sat behind the cake was
painted out with the table's own planks. Nothing else in any photograph has
been altered.
Phone photographs carry the location they were taken at, so strip it before
adding a new one (any export or "save for web" does this).

A photo that is not already 4:5 is cropped to fit, centred by default: to
keep a different part of the picture, change that slot's `focus` in
`lib/photos.ts` (for example `'50% 30%'` keeps more of the top).

After changing a slot photograph, update its `alt` text in
`app/(site)/page.tsx` so it describes what is actually in the picture. For `opening.jpg` that is
`OPENING_ALT` in the same file, which is also the link preview's alt text.
Photographs carry no captions.
