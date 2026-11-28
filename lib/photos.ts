// Photograph slots on the public site. A slot is filled by dropping a file
// with the slot's name into public/photos/ (cake.jpg, gaby.jpg, ...). Until
// then the page shows a labelled empty frame in the same proportions.
//
// The list of files present is read once in next.config.ts and inlined as
// TT_PHOTOS at build time, so this never touches the filesystem at runtime
// (public/ is not available to serverless functions on Vercel). Restart the
// dev server after adding a photo.

export type PhotoSlot = 'cake' | 'gaby' | 'dish' | 'dish-2' | 'row-1' | 'row-2' | 'row-3' | 'row-4';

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
  cake: {
    brief: 'The white cake with pomegranate and thyme',
    focus: '50% 50%',
  },
  gaby: {
    brief: 'Gaby’s chef-coat headshot, natural colour',
    focus: '50% 25%',
  },
  dish: {
    brief: 'One plated dish from the menus, such as the arroz con pollo',
    focus: '50% 50%',
  },
  // Under the first one beside the menus, from 60rem up.
  'dish-2': {
    brief: 'A second dish from the menus',
    focus: '50% 50%',
  },
  // The row of four between the menus and the services; two by two on a phone.
  'row-1': {
    brief: 'Plates ready to serve, or a table set family-style',
    focus: '50% 50%',
  },
  'row-2': {
    brief: 'A main course on its platter',
    focus: '50% 50%',
  },
  'row-3': {
    brief: 'A fish or seafood dish',
    focus: '50% 50%',
  },
  'row-4': {
    brief: 'A dessert',
    focus: '50% 50%',
  },
};

const present = (process.env.TT_PHOTOS || '').split(',').filter(Boolean);

/** Public URL of the photo filling a slot, or null while it is still empty. */
export function photoSrc(slot: PhotoSlot): string | null {
  const file = present.find(name => name.replace(/\.[^.]+$/, '').toLowerCase() === slot);
  return file ? `/photos/${file}` : null;
}
