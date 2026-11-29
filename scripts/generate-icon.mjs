// Pure Node.js generator for crisp 256x256 Pixel Art Star Seal icon (.png + .ico)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const SIZE = 256;
const GRID = 16;
const CELL = SIZE / GRID;

// 16x16 Pixel Art Tinh Ấn (Golden Star Seal + Quaterine Cyan Aura)
const ART = [
  '................',
  '.......GG.......',
  '......GWWG......',
  '......GYYG......',
  '.....GYYYYG.....',
  '..GG.GYYYYG.GG..',
  '.GYYGGYWWYGGYYG.',
  '.GWYYYWWWWYYYWg.',
  '.GWYYYWWWWYYYWg.',
  '.GYYGGYWWYGGYYG.',
  '..GG.GYYYYG.GG..',
  '.....GYYYYG.....',
  '......GYYG......',
  '......GWWG......',
  '.......GG.......',
  '................',
];

const PALETTE = {
  '.': null,
  G: [234, 179, 8, 255],    // Gold border
  g: [202, 138, 4, 255],    // Deep gold
  Y: [250, 204, 21, 255],   // Bright star gold
  W: [254, 249, 195, 255],  // Radiant white-gold core
};

function makeRgba() {
  const buf = Buffer.alloc(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const idx = (y * SIZE + x) * 4;
      // Rounded dark celestial background with gold pixel border
      const margin = 8;
      const inBorder = x < margin || y < margin || x >= SIZE - margin || y >= SIZE - margin;
      const inGoldTrim =
        !inBorder &&
        (x < margin + 8 || y < margin + 8 || x >= SIZE - margin - 8 || y >= SIZE - margin - 8);

      let r = 13, g = 18, b = 42, a = 255;
      if (inBorder) {
        r = 6; g = 8; b = 20;
      } else if (inGoldTrim) {
        r = 234; g = 179; b = 8;
      } else {
        // Subtle radial astral glow
        const dx = (x - SIZE / 2) / (SIZE / 2);
        const dy = (y - SIZE / 2) / (SIZE / 2);
        const dist = Math.min(1, Math.hypot(dx, dy));
        r = Math.round(48 * (1 - dist) + 12 * dist);
        g = Math.round(32 * (1 - dist) + 18 * dist);
        b = Math.round(115 * (1 - dist) + 46 * dist);
      }

      const gx = Math.floor(x / CELL);
      const gy = Math.floor(y / CELL);
      const ch = ART[gy]?.[gx] ?? '.';
      const col = PALETTE[ch];
      if (col) {
        [r, g, b, a] = col;
      }

      buf[idx] = r;
      buf[idx + 1] = g;
      buf[idx + 2] = b;
      buf[idx + 3] = a;
    }
  }
  return buf;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const rawRows = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 4);
    rawRows[rowStart] = 0; // filter none
    rgba.copy(rawRows, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const compressed = zlib.deflateSync(rawRows);
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function encodeIcoFromPng(pngBuf) {
  // Vista+ ICO container holding a 256x256 PNG entry (supported by Windows & electron-builder!)
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // icon type
  header.writeUInt16LE(1, 4); // 1 image

  const entry = Buffer.alloc(16);
  entry[0] = 0; // 0 means 256px
  entry[1] = 0; // 0 means 256px
  entry[2] = 0;
  entry[3] = 0;
  entry.writeUInt16LE(1, 4); // planes
  entry.writeUInt16LE(32, 6); // bpp
  entry.writeUInt32LE(pngBuf.length, 8);
  entry.writeUInt32LE(22, 12); // offset = 6 + 16

  return Buffer.concat([header, entry, pngBuf]);
}

const outDir = path.resolve('build');
fs.mkdirSync(outDir, { recursive: true });
const png = encodePng(SIZE, SIZE, makeRgba());
const ico = encodeIcoFromPng(png);
fs.writeFileSync(path.join(outDir, 'icon.png'), png);
fs.writeFileSync(path.join(outDir, 'icon.ico'), ico);
console.log('Generated build/icon.png and build/icon.ico (256x256 pixel Star Seal)');

