// Generates OranjeSprint launcher icons and splash images for the Capacitor Android project.
// Pure Node (no external deps): draws the same orange windmill mark as the PWA icons.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const RES = path.resolve('android/app/src/main/res');

const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePNG(w, h, rgba) {
  const stride = w * 4;
  const raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/** mode: 'rounded' | 'circle' | 'fullbleed' (maskable safe zone) */
function drawIcon(size, mode) {
  const buf = Buffer.alloc(size * size * 4);
  const maskable = mode === 'fullbleed';
  const cx = size * 0.5;
  const cy = size * (maskable ? 0.43 : 0.45);
  const s = size * (maskable ? 0.68 : 0.84);
  const corner = size * 0.22;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let r = 0, g = 0, b = 0, a = 0;

      let bgMask = 1;
      if (mode === 'rounded') {
        const qx = Math.max(Math.abs(px - size / 2) - (size / 2 - corner), 0);
        const qy = Math.max(Math.abs(py - size / 2) - (size / 2 - corner), 0);
        bgMask = 1 - smooth(corner - 1.2, corner + 0.8, Math.sqrt(qx * qx + qy * qy));
      } else if (mode === 'circle') {
        const d = Math.sqrt((px - size / 2) ** 2 + (py - size / 2) ** 2);
        bgMask = 1 - smooth(size / 2 - 1, size / 2 + 0.5, d);
      }

      if (bgMask > 0) {
        const t = clamp((px * 0.55 + py * 0.45) / size, 0, 1);
        r = 255 + (255 - 255) * 0;
        g = 170 + (120 - 170) * t;
        b = 20 + (0 - 20) * t;
        a = bgMask * 255;
        const hx = px - size * 0.28;
        const hy = py - size * 0.22;
        const hi = (1 - smooth(0, 0.8, Math.sqrt(hx * hx + hy * hy) / (size * 0.5))) * 0.22;
        r = r + (255 - r) * hi;
        g = g + (240 - g) * hi;
        b = b + (200 - b) * hi;
      }

      const rx = (px - cx) / s;
      const ry = (py - cy) / s;
      const rr = Math.sqrt(rx * rx + ry * ry);
      let white = Math.max(0, 1 - smooth(0.088, 0.098, rr));

      for (let k = 0; k < 4; k++) {
        const ang = Math.PI / 4 + (k * Math.PI) / 2;
        const ux = Math.cos(ang);
        const uy = Math.sin(ang);
        const along = rx * ux + ry * uy;
        const across = -rx * uy + ry * ux;
        if (along > 0.05 && along < 0.5) {
          const w = 0.104 - along * 0.085;
          const m = 1 - smooth(w - 0.006, w + 0.006, Math.abs(across));
          white = Math.max(white, m * (1 - smooth(0.49, 0.505, along)));
        }
      }
      if (ry > 0.08 && ry < 0.46) {
        const halfW = 0.115 + ((ry - 0.08) / 0.38) * 0.085;
        const m = 1 - smooth(halfW - 0.008, halfW + 0.008, Math.abs(rx));
        white = Math.max(white, m * (1 - smooth(0.455, 0.47, ry)));
      }
      if (ry > 0.31 && ry < 0.47) {
        const dm = 1 - smooth(0.042, 0.054, Math.abs(rx));
        white *= 1 - dm * 0.85;
      }

      if (white > 0) {
        const w = clamp(white, 0, 1);
        r = r + (255 - r) * w;
        g = g + (253 - g) * w;
        b = b + (246 - b) * w;
        if (bgMask <= 0) a = Math.max(a, w * 255);
      }

      const i = (y * size + x) * 4;
      buf[i] = Math.round(clamp(r, 0, 255));
      buf[i + 1] = Math.round(clamp(g, 0, 255));
      buf[i + 2] = Math.round(clamp(b, 0, 255));
      buf[i + 3] = Math.round(clamp(a, 0, 255));
    }
  }
  return buf;
}

/** Dark slate splash with the orange windmill mark centered. */
function drawSplash(w, h) {
  const buf = Buffer.alloc(w * h * 4);
  const iconSize = Math.round(Math.min(w, h) * 0.3);
  const icon = drawIcon(iconSize, 'rounded');
  const ox = Math.round((w - iconSize) / 2);
  const oy = Math.round((h - iconSize) / 2);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      // #131F24 background with a soft warm glow around the mark
      const dx = (x - w / 2) / (w * 0.55);
      const dy = (y - h / 2) / (h * 0.55);
      const glow = (1 - smooth(0.1, 1, Math.sqrt(dx * dx + dy * dy))) * 0.14;
      buf[i] = Math.round(19 + (255 - 19) * glow);
      buf[i + 1] = Math.round(31 + (150 - 31) * glow);
      buf[i + 2] = Math.round(36 + (0 - 36) * glow);
      buf[i + 3] = 255;
      if (x >= ox && x < ox + iconSize && y >= oy && y < oy + iconSize) {
        const si = ((y - oy) * iconSize + (x - ox)) * 4;
        const sa = icon[si + 3] / 255;
        if (sa > 0) {
          buf[i] = Math.round(buf[i] * (1 - sa) + icon[si] * sa);
          buf[i + 1] = Math.round(buf[i + 1] * (1 - sa) + icon[si + 1] * sa);
          buf[i + 2] = Math.round(buf[i + 2] * (1 - sa) + icon[si + 2] * sa);
        }
      }
    }
  }
  return buf;
}

const DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
const cache = new Map();
const icon = (size, mode) => {
  const key = `${size}:${mode}`;
  if (!cache.has(key)) cache.set(key, drawIcon(size, mode));
  return cache.get(key);
};

for (const [dens, scale] of Object.entries(DENSITIES)) {
  const dir = path.join(RES, `mipmap-${dens}`);
  fs.mkdirSync(dir, { recursive: true });
  const legacy = Math.round(48 * scale);
  const fg = Math.round(108 * scale);
  fs.writeFileSync(path.join(dir, 'ic_launcher.png'), encodePNG(legacy, legacy, icon(legacy, 'rounded')));
  fs.writeFileSync(path.join(dir, 'ic_launcher_round.png'), encodePNG(legacy, legacy, icon(legacy, 'circle')));
  fs.writeFileSync(path.join(dir, 'ic_launcher_foreground.png'), encodePNG(fg, fg, icon(fg, 'fullbleed')));
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
  );
}

let splashCount = 0;
for (const file of walk(RES).filter((f) => path.basename(f) === 'splash.png')) {
  const old = fs.readFileSync(file);
  const w = old.readUInt32BE(16);
  const h = old.readUInt32BE(20);
  fs.writeFileSync(file, encodePNG(w, h, drawSplash(w, h)));
  splashCount++;
}

console.log(`Android icons written for ${Object.keys(DENSITIES).length} densities; ${splashCount} splash images redrawn.`);
