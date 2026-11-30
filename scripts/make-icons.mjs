// Generates the app icons and iOS startup images (PNG) without dependencies. Run once: node scripts/make-icons.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const BG = [0x11, 0x12, 0x14];
const ACCENT = [0xff, 0x7a, 0x3d];

// Dumbbell made of rectangles, in a 100x100 design space.
const SHAPES = [
  [14, 32, 10, 36], [24, 24, 12, 52], // left plates
  [76, 32, 10, 36], [64, 24, 12, 52], // right plates
  [36, 45, 28, 10],                   // bar
];

// Maskable icons are cropped by Android launchers to a circle of 80 % diameter; shrink the logo to fit (design A4).
const MASKABLE_SCALE = 0.72;

function pixel(x, y, size, scale = 1) {
  const u = 50 + ((x / size) * 100 - 50) / scale;
  const v = 50 + ((y / size) * 100 - 50) / scale;
  return SHAPES.some(([sx, sy, w, h]) => u >= sx && u < sx + w && v >= sy && v < sy + h) ? ACCENT : BG;
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function png(size, scale = 1) {
  return image(size, size, (x, y) => pixel(x, y, size, scale));
}

// iOS startup image: app background with the logo centred at a quarter of the width (design F1).
function splash(width, height) {
  const logo = Math.round(width / 4);
  const left = Math.round((width - logo) / 2);
  const top = Math.round((height - logo) / 2);
  return image(width, height, (x, y) =>
    x >= left && x < left + logo && y >= top && y < top + logo ? pixel(x - left, y - top, logo) : BG,
  );
}

function image(width, height, colorAt) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 3 + 1)] = 0;
    for (let x = 0; x < width; x++) {
      const [r, g, b] = colorAt(x, y);
      const i = y * (width * 3 + 1) + 1 + x * 3;
      raw[i] = r; raw[i + 1] = g; raw[i + 2] = b;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

for (const [name, size, scale] of [
  ['apple-touch-icon.png', 180, 1],
  ['icon-192.png', 192, 1],
  ['icon-512.png', 512, 1],
  ['icon-maskable-512.png', 512, MASKABLE_SCALE],
]) {
  writeFileSync(new URL(`../public/${name}`, import.meta.url), png(size, scale));
  console.log(`public/${name}`);
}

// Portrait iPhone screens as CSS points @ pixel ratio (ios-resolution.com, retrieved 2026-11-30).
// Devices sharing CSS size and ratio share one image. Paste the printed <link> tags into index.html.
const SCREENS = [
  [375, 667, 2], [414, 896, 2], [375, 812, 3], [414, 896, 3], [390, 844, 3], [428, 926, 3],
  [393, 852, 3], [430, 932, 3], [402, 874, 3], [420, 912, 3], [440, 956, 3],
];
mkdirSync(new URL('../public/splash/', import.meta.url), { recursive: true });
for (const [w, h, r] of SCREENS) {
  const name = `splash-${w * r}x${h * r}.png`;
  writeFileSync(new URL(`../public/splash/${name}`, import.meta.url), splash(w * r, h * r));
  console.log(
    `    <link rel="apple-touch-startup-image" href="/liftbook/splash/${name}" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: portrait)" />`,
  );
}
