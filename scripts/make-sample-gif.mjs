// Writes the self-made sample GIF data/sample/sample-cable-bayesian-curl.gif (no dependencies).
// Run: node scripts/make-sample-gif.mjs data/sample/sample-cable-bayesian-curl.gif
import { writeFileSync } from 'node:fs';

const W = 96, H = 96, FRAMES = 10;
const PALETTE = [[255, 255, 255], [150, 150, 150], [220, 40, 40], [60, 60, 60]]; // white, grey, red, dark

function line(px, x0, y0, x1, y1, c, t = 3) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 1;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
    for (let dx = -t; dx <= t; dx++) for (let dy = -t; dy <= t; dy++) {
      if (dx * dx + dy * dy > t * t) continue;
      const X = Math.round(x + dx), Y = Math.round(y + dy);
      if (X >= 0 && X < W && Y >= 0 && Y < H) px[Y * W + X] = c;
    }
  }
}

function frame(k) {
  const px = new Uint8Array(W * H); // white
  const a = (Math.sin((k / FRAMES) * Math.PI * 2) + 1) / 2; // 0..1
  line(px, 48, 16, 48, 16, 1, 9); // head
  line(px, 48, 26, 48, 58, 1, 4); // torso
  line(px, 48, 58, 38, 88, 1, 4); line(px, 48, 58, 58, 88, 1, 4); // legs
  line(px, 48, 30, 52, 50, 1, 3); // upper arm
  const ang = Math.PI / 2 - a * (Math.PI * 0.75); // forearm from down to up
  const ex = 52 + Math.cos(ang) * 20, ey = 50 + Math.sin(ang) * 20;
  line(px, 52, 50, ex, ey, 2, 3); // forearm (red)
  line(px, 50, 30, 50, 46, 2, 3); // biceps (red)
  line(px, ex - 5, ey, ex + 5, ey, 3, 2); // handle
  return px;
}

// Uncompressed LZW: 3-bit codes, clear code every 2 pixels keeps the code size fixed.
function lzw(px) {
  const bytes = []; let acc = 0, bits = 0;
  const put = (code) => { acc |= code << bits; bits += 3; while (bits >= 8) { bytes.push(acc & 255); acc >>= 8; bits -= 8; } };
  for (let i = 0; i < px.length; i++) { if (i % 2 === 0) put(4); put(px[i]); }
  put(5); if (bits) bytes.push(acc & 255);
  const out = [2];
  for (let i = 0; i < bytes.length; i += 255) { const chunk = bytes.slice(i, i + 255); out.push(chunk.length, ...chunk); }
  out.push(0);
  return out;
}

const u16 = (n) => [n & 255, n >> 8];
const out = [...Buffer.from('GIF89a'), ...u16(W), ...u16(H), 0xf1, 0, 0, ...PALETTE.flat(),
  0x21, 0xff, 11, ...Buffer.from('NETSCAPE2.0'), 3, 1, 0, 0, 0];
for (let k = 0; k < FRAMES; k++) {
  out.push(0x21, 0xf9, 4, 0, ...u16(8), 0, 0); // 80 ms per frame
  out.push(0x2c, 0, 0, 0, 0, ...u16(W), ...u16(H), 0, ...lzw(frame(k)));
}
out.push(0x3b);
writeFileSync(process.argv[2], Buffer.from(out));
console.log(process.argv[2], out.length, 'bytes');
