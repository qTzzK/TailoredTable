// Photograph slots on the public site. A slot is filled by dropping a file
// with the slot's name into public/photos/ (opening.jpg, gaby.jpg, ...). Until
// then the page shows a labelled empty frame in the same proportions.
//
// The list of files present is read once in next.config.ts and inlined as
// TT_PHOTOS (and TT_GALLERY for the carousel) at build time, so this never
// touches the filesystem at runtime (public/ is not available to serverless
// functions on Vercel). Restart the dev server after adding a photo.
//
// Each entry is "file:version", the version being a short hash of the file's
// bytes. It rides on the URL (?v=), because optimised photographs are cached
// for a month: a replaced file gets a new address and is fetched fresh.

export type PhotoSlot = 'opening' | 'gaby' | 'dish';

export interface PhotoSpec {
  /** What belongs in the frame; shown on the placeholder. */
  brief: string;
  /**
   * Which part of the photograph to keep when it is cropped to the frame, as
   * a CSS object-position. Nudge this once the real photograph is in.
   */
  focus: string;
}

export const PHOTO_SLOTS: Record<PhotoSlot, PhotoSpec> = {
  // The opening spread's left-hand page; also the link preview image.
  opening: {
    brief: 'A dinner she has plated for guests: the meatballs on polenta',
    focus: '50% 50%',
  },
  gaby: {
    brief: 'Gaby’s chef-coat headshot, natural colour',
    focus: '50% 25%',
  },
  dish: {
    brief: 'One plated dish: the pistachio-crusted fish on green purée',
    focus: '50% 50%',
  },
};

/** "a.jpg:1f3c,b.jpg:9d02" as file name to version. */
function versions(list: string | undefined): Map<string, string> {
  return new Map(
    (list || '')
      .split(',')
      .filter(Boolean)
      .map(entry => {
        const [file, version = ''] = entry.split(':');
        return [file, version] as const;
      })
  );
}

const versioned = (path: string, version: string | undefined) => (version ? `${path}?v=${version}` : path);

const present = versions(process.env.TT_PHOTOS);

/** Public URL of the photo filling a slot, or null while it is still empty. */
export function photoSrc(slot: PhotoSlot): string | null {
  for (const [file, version] of present) {
    if (file.replace(/\.[^.]+$/, '').toLowerCase() === slot) return versioned(`/photos/${file}`, version);
  }
  return null;
}

/**
 * The landscape crop of the opening photograph used for link previews, or
 * null if it has not been made (scripts/make-derived-images.mjs makes it).
 */
export const LINK_PREVIEW: string | null = process.env.TT_LINK_PREVIEW || null;

// The carousel between the menus and the services. Photographs live in
// public/photos/gallery/ and show in the order listed here. To add one, drop
// the file into that folder and add a line below describing what is in it
// (the alt text is read aloud in place of the photograph). An entry whose
// file is missing is skipped, and a file with no entry is not shown.

export interface GalleryPhoto {
  file: string;
  alt: string;
  /** Crop focus, as in PhotoSpec. Defaults to the centre. */
  focus?: string;
}

export const GALLERY: GalleryPhoto[] = [
  {
    file: 'burrata-tomatoes.jpg',
    alt: 'Burrata on sliced heirloom tomatoes with basil and olive oil, on a white plate',
  },
  {
    file: 'shrimp-ceviche-tostada.jpg',
    alt: 'A tostada piled with shrimp ceviche, cucumber and red onion, topped with sliced avocado, with two lime wedges',
  },
  {
    file: 'braised-beef-dinner.jpg',
    alt: 'Plates of braised beef with mashed potatoes, gravy and green beans, set out for dinner',
  },
  {
    file: 'cake.jpg',
    alt: 'A white frosted cake dotted with pomegranate seeds and sprigs of thyme, on a glass stand on a weathered wooden table outdoors',
  },
  {
    file: 'tacos.jpg',
    alt: 'Plates of tacos with sliced avocado, with rice, pico de gallo, lime and a salad on the side',
  },
  {
    file: 'tagliatelle.jpg',
    alt: 'Grey bowls of tagliatelle in a meat sauce, each topped with a basil leaf, around a small dish of grated cheese',
  },
  {
    file: 'french-onion-soup.jpg',
    alt: 'French onion soup under browned melted cheese and a sprig of thyme, in a small red cast-iron pot, with sliced bread',
  },
  {
    file: 'yellow-rice-spread.jpg',
    alt: 'Platters of yellow rice with pistachios, fish in a pale green sauce, and sautéed green beans',
  },
  {
    file: 'chicken-mushroom-sauce.jpg',
    alt: 'Chicken in a mushroom cream sauce with herbs, beside roasted rainbow carrots, in a grey bowl',
  },
  {
    file: 'herb-crusted-fish.jpg',
    alt: 'A whole fish roasted under a green herb crust on baking paper, with roasted cherry tomatoes on the vine',
  },
  {
    file: 'party-table.jpg',
    alt: 'A party table on a gold cloth, laid with charcuterie, cheese, pastries and a big bowl of berries',
  },
  {
    file: 'orange-upside-down-cake.jpg',
    alt: 'An orange upside-down cake topped with glossy orange slices, on a white platter',
  },
  {
    file: 'passion-fruit-dessert.jpg',
    alt: 'A terracotta dish of dessert covered in cream and streaked with passion fruit',
  },
];

const galleryPresent = versions(process.env.TT_GALLERY);

/** The carousel's photographs whose files are present, with their URLs. */
export function galleryPhotos(): (GalleryPhoto & { src: string })[] {
  return GALLERY.filter(photo => galleryPresent.has(photo.file)).map(photo => ({
    ...photo,
    src: versioned(`/photos/gallery/${photo.file}`, galleryPresent.get(photo.file)),
  }));
}
