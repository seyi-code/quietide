/**
 * Quietide brand icons — crescent + tide mark on deep navy.
 * Run: node scripts/write-icons.mjs
 */
import { writeFileSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { deflateSync } from "zlib";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dir = join(__dirname, "..", "public", "icons");
mkdirSync(dir, { recursive: true });

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mix(c1, c2, t) {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t)),
    255,
  ];
}

/** Crescent moon + soft line mark (distinct from competitor S-wave logos) */
function makePng(size) {
  const rowSize = 1 + size * 4;
  const raw = Buffer.alloc(rowSize * size);
  const bg = [6, 8, 14, 255];
  const blue = [107, 140, 255];
  const violet = [167, 139, 250];
  const cyan = [103, 232, 249];
  const cx = (size - 1) / 2;
  const cy = (size - 1) / 2;

  for (let y = 0; y < size; y++) {
    const o = y * rowSize;
    raw[o] = 0;
    for (let x = 0; x < size; x++) {
      const nx = (x - cx) / size;
      const ny = (y - cy) / size;
      let c = bg;

      // soft radial glow
      const glow = Math.max(0, 1 - Math.sqrt(nx * nx + ny * ny) * 2.2);
      if (glow > 0.05) {
        c = mix(bg, [blue[0], blue[1], blue[2], 255], glow * 0.22);
      }

      // outer circle of crescent (offset)
      const ox = nx - 0.06;
      const oy = ny + 0.02;
      const rOuter = 0.32;
      const rCut = 0.26;
      const dOuter = Math.sqrt(ox * ox + oy * oy);
      const cutX = ox + 0.14;
      const dCut = Math.sqrt(cutX * cutX + oy * oy);

      if (dOuter < rOuter && dCut > rCut) {
        const edge = Math.min(1, (rOuter - dOuter) * 18);
        const t = 0.35 + (ny + 0.5) * 0.4;
        const col = mix(
          [blue[0], blue[1], blue[2], 255],
          [violet[0], violet[1], violet[2], 255],
          Math.max(0, Math.min(1, t))
        );
        c = mix(c, col, edge);
      }

      // tide wave band near bottom
      const waveY = 0.18 + 0.04 * Math.sin(nx * 12);
      if (Math.abs(ny - waveY) < 0.018 && Math.abs(nx) < 0.38) {
        const wt = 1 - Math.abs(ny - waveY) / 0.018;
        const wcol = mix(
          [blue[0], blue[1], blue[2], 255],
          [cyan[0], cyan[1], cyan[2], 255],
          (nx + 0.38) / 0.76
        );
        c = mix(c, wcol, wt * 0.95);
      }

      const p = o + 1 + x * 4;
      raw[p] = c[0];
      raw[p + 1] = c[1];
      raw[p + 2] = c[2];
      raw[p + 3] = c[3];
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

for (const [name, size] of [
  ["icon-192.png", 192],
  ["icon-512.png", 512],
  ["apple-touch-icon.png", 180],
  ["favicon-32.png", 32],
  ["favicon-16.png", 16],
]) {
  writeFileSync(join(dir, name), makePng(size));
  console.log("wrote", name);
}
console.log("Quietide brand icons ready.");
