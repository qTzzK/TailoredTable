// Makes the three images that are drawn from another file in this repository:
//
//   public/favicon.ico           32px, from public/favicon.svg
//   public/apple-touch-icon.png  180px, the same mark on a full square
//   public/link-preview.jpg      1200 by 630, cropped from public/photos/opening.*
//
// Run it again after changing favicon.svg or replacing the opening photograph:
//
//   node scripts/make-derived-images.mjs
//
// It uses sharp, which Next.js installs for its own image optimiser.

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const PUBLIC = join(process.cwd(), 'public');

// Where the landscape crop sits on the 4:5 opening photograph, measured from
// its top edge: 0 is the top band, 1 the bottom. 0.53 centres the front plate
// of the meatballs. Change it when the opening photograph changes.
const LINK_PREVIEW_FOCUS = 0.53;

// ---- icons ---------------------------------------------------------------

const mark = readFileSync(join(PUBLIC, 'favicon.svg'));

// An .ico file may hold a PNG as it is: a 6-byte header, one 16-byte entry,
// then the PNG's own bytes.
const png32 = await sharp(mark, { density: 300 }).resize(32, 32).png().toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(1, 4); // one image
header.writeUInt8(32, 6); // width
header.writeUInt8(32, 7); // height
header.writeUInt8(0, 8); // no palette
header.writeUInt8(0, 9); // reserved
header.writeUInt16LE(1, 10); // colour planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(png32.length, 14); // size of the PNG
header.writeUInt32LE(22, 18); // where it starts
writeFileSync(join(PUBLIC, 'favicon.ico'), Buffer.concat([header, png32]));
console.log('favicon.ico', png32.length + 22, 'bytes');

// iOS rounds the corners itself and fills anything transparent with black, so
// the touch icon is the same mark on a square that runs to the edges.
const square = Buffer.from(mark.toString('utf8').replace(/\srx="[^"]*"/, ''));
const touch = await sharp(square, { density: 600 }).resize(180, 180).flatten({ background: '#263D49' }).png().toBuffer();
writeFileSync(join(PUBLIC, 'apple-touch-icon.png'), touch);
console.log('apple-touch-icon.png', touch.length, 'bytes');

// ---- link preview --------------------------------------------------------

const photos = join(PUBLIC, 'photos');
const opening = existsSync(photos) && readdirSync(photos).find(name => /^opening\.(jpe?g|png|webp|avif)$/i.test(name));

if (!opening) {
  console.log('link-preview.jpg skipped: there is no opening photograph yet');
} else {
  const source = sharp(join(photos, opening)).rotate();
  const { width, height } = await source.metadata();
  const bandHeight = Math.round((width * 630) / 1200);
  const top = Math.max(0, Math.min(height - bandHeight, Math.round(height * LINK_PREVIEW_FOCUS - bandHeight / 2)));
  const preview = await source
    .extract({ left: 0, top, width, height: bandHeight })
    .resize(1200, 630)
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  writeFileSync(join(PUBLIC, 'link-preview.jpg'), preview);
  console.log('link-preview.jpg', preview.length, 'bytes, from', opening, 'rows', top, 'to', top + bandHeight);
}
