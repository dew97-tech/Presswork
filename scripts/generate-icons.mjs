// Writes every site icon from the one drawing below.
//
//   npm run icons
//
// After changing the drawing, raise ICON_VERSION in src/app/layout.tsx so
// browsers fetch the new files.
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const FIELD = "#a8065a";

// A "D" for David, with a code prompt cut out of it.
const mark = (radius) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <title>David Dew Mallick</title>
  <rect width="512" height="512" rx="${radius}" fill="${FIELD}"/>
  <path d="M92 80H248C358 80 428 152 428 256S358 432 248 432H92Z" fill="#ffffff"/>
  <path d="M184 168L272 256L184 344" fill="none" stroke="${FIELD}" stroke-width="60"/>
</svg>
`;

const png = (svg, size) =>
  sharp(Buffer.from(svg), { density: 288 }).resize(size, size).png().toBuffer();

// An ICO file is a 6-byte header, one 16-byte entry per image, then the PNGs.
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, index) => {
    const entry = 6 + index * 16;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.data)]);
}

const rounded = mark(112);
// iOS rounds the corners itself and paints transparent ones black.
const square = mark(0);

const icoImages = await Promise.all(
  [16, 32, 48].map(async (size) => ({ size, data: await png(rounded, size) })),
);

const files = {
  "public/icon.svg": rounded,
  "public/favicon.svg": rounded,
  "public/favicon.ico": ico(icoImages),
  "public/apple-touch-icon.png": await png(square, 180),
  "public/android-chrome-192x192.png": await png(rounded, 192),
  "public/android-chrome-512x512.png": await png(rounded, 512),
};

for (const [path, data] of Object.entries(files)) {
  await writeFile(path, data);
  console.log(`Wrote ${path} (${data.length} bytes)`);
}
