# Site photographs

Each frame on the site is filled by the file with its slot name in this
folder. Replace a file to change the photograph. JPG, PNG, WebP or AVIF all
work. Restart `npm run dev` (or redeploy) after adding or renaming files.

Every frame is a 4:5 portrait.

| File | Where it appears | What is in it now |
|---|---|---|
| `cake.jpg` | Opening, left-hand page; also the link preview image | The white cake with pomegranate and thyme on the garden table |
| `gaby.jpg` | "A note from Gaby" | The chef-coat headshot |
| `dish.jpg` | Beside the sample menus | Rice with chicken on a white plate, with lime |
| `dish-2.jpg` | Under `dish.jpg` beside the menus, on desktop only | Whole roasted fish with lime, zucchini and potatoes |
| `row-1.jpg` | Row of four between the menus and the services (two by two on phones), first | Three plates of meatballs on polenta with pesto and basil |
| `row-2.jpg` | Row of four, second | Bowls of tagliatelle in a meat sauce with basil and grated cheese |
| `row-3.jpg` | Row of four, third | Whole fish under a green herb crust with roasted tomatoes |
| `row-4.jpg` | Row of four, fourth | Dessert with cream and passion fruit in a terracotta dish |

The files here are crops of the originals with the camera metadata removed.
`cake.jpg` is also retouched: a ceramic tray that sat behind the cake was
painted out with the table's own planks. Nothing else in any photograph has
been altered.
Phone photographs carry the location they were taken at, so strip it before
adding a new one (any export or "save for web" does this).

A photo that is not already 4:5 is cropped to fit, centred by default: to
keep a different part of the picture, change that slot's `focus` in
`lib/photos.ts` (for example `'50% 30%'` keeps more of the top).

After changing one, update its `alt` text in `app/(site)/page.tsx` so it
describes what is actually in the picture. Changing `cake.jpg` also means
changing the caption under it. Only the cake has a caption; any others need
Gaby's words.
