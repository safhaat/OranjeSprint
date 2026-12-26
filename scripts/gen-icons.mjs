// Generates valid PNG + SVG PWA icons for OranjeSprint (no external deps).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const OUT = path.resolve('public/icons');
fs.mkdirSync(OUT, { recursive: true });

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

function encodePNG(size, rgba) {
  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function clamp(v, a = 0, b = 1) {
  return Math.max(a, Math.min(b, v));
}
function smooth(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Draws a white windmill (4 diagonal sails + hub + base) on an orange gradient.
 * maskable=true -> full-bleed background and a smaller safe-zone emblem.
 */
function drawIcon(size, maskable) {
  const buf = Buffer.alloc(size * size * 4);
  const cx = size * 0.5;
  const cy = size * (maskable ? 0.43 : 0.45);
  const s = size * (maskable ? 0.68 : 0.84);
  const corner = size * 0.22;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let r = 0, g = 0, b = 0, a = 0;

      // Background (rounded rect for "any", full-bleed for maskable)
      let bgMask = 1;
      if (!maskable) {
        const qx = Math.max(Math.abs(px - size / 2) - (size / 2 - corner), 0);
        const qy = Math.max(Math.abs(py - size / 2) - (size / 2 - corner), 0);
        const d = Math.sqrt(qx * qx + qy * qy);
        bgMask = 1 - smooth(corner - 1.2, corner + 0.8, d);
      }
      if (bgMask > 0) {
        const t = clamp((px * 0.55 + py * 0.45) / size, 0, 1);
        const top = [255, 170, 20];
        const bot = [255, 120, 0];
        r = top[0] + (bot[0] - top[0]) * t;
        g = top[1] + (bot[1] - top[1]) * t;
        b = top[2] + (bot[2] - top[2]) * t;
        a = bgMask * 255;
        // soft highlight orb
        const hx = px - size * 0.28;
        const hy = py - size * 0.22;
        const hd = Math.sqrt(hx * hx + hy * hy) / (size * 0.5);
        const hi = (1 - smooth(0.0, 0.8, hd)) * 0.22;
        r = r + (255 - r) * hi;
        g = g + (240 - g) * hi;
        b = b + (200 - b) * hi;
      }

      // Windmill emblem
      const rx = (px - cx) / s;
      const ry = (py - cy) / s;
      const rr = Math.sqrt(rx * rx + ry * ry);
      let white = 0;

      // Hub
      white = Math.max(white, 1 - smooth(0.088, 0.098, rr));

      // Four sails on diagonals
      for (let k = 0; k < 4; k++) {
        const ang = Math.PI / 4 + (k * Math.PI) / 2;
        const ux = Math.cos(ang);
        const uy = Math.sin(ang);
        const along = rx * ux + ry * uy;
        const across = -rx * uy + ry * ux;
        if (along > 0.05 && along < 0.5) {
          const w = 0.104 - along * 0.085;
          const m = 1 - smooth(w - 0.006, w + 0.006, Math.abs(across));
          const endM = 1 - smooth(0.49, 0.505, along);
          white = Math.max(white, m * endM);
        }
      }

      // Base tower (trapezoid)
      if (ry > 0.08 && ry < 0.46) {
        const halfW = 0.115 + ((ry - 0.08) / 0.38) * 0.085;
        const m = 1 - smooth(halfW - 0.008, halfW + 0.008, Math.abs(rx));
        const cap = 1 - smooth(0.455, 0.47, ry);
        white = Math.max(white, m * cap);
      }
      // Door (orange cut-out in the base)
      if (ry > 0.31 && ry < 0.47) {
        const dw = 0.048;
        const dm = 1 - smooth(dw - 0.006, dw + 0.006, Math.abs(rx));
        white *= 1 - dm * 0.85;
      }

      if (white > 0) {
        const w = clamp(white, 0, 1);
        const wr = 255, wg = 253, wb = 246;
        r = r + (wr - r) * w;
        g = g + (wg - g) * w;
        b = b + (wb - b) * w;
        if (bgMask <= 0) a = Math.max(a, w * 255);
      }

      const i = (y * size + x) * 4;
      buf[i] = Math.round(clamp(r, 0, 255));
      buf[i + 1] = Math.round(clamp(g, 0, 255));
      buf[i + 2] = Math.round(clamp(b, 0, 255));
      buf[i + 3] = Math.round(clamp(a, 0, 255));
    }
  }
  return encodePNG(size, buf);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFAA14"/>
      <stop offset="1" stop-color="#FF7800"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bg)"/>
  <g fill="#FFFDF6" transform="translate(256 230) scale(0.84)">
    <g>
      <rect x="14" y="-26" width="242" height="26" rx="10" transform="rotate(45)"/>
      <rect x="14" y="0" width="242" height="26" rx="10" transform="rotate(135)"/>
      <rect x="14" y="-26" width="242" height="26" rx="10" transform="rotate(225)"/>
      <rect x="14" y="0" width="242" height="26" rx="10" transform="rotate(315)"/>
    </g>
    <circle r="46"/>
    <path d="M-60 40 H60 L90 220 H-90 Z"/>
    <rect x="-22" y="140" width="44" height="82" rx="20" fill="#FF9600"/>
  </g>
</svg>
`;
fs.writeFileSync(path.join(OUT, 'icon.svg'), svg);
fs.writeFileSync(path.join(OUT, 'maskable.svg'), svg);
fs.writeFileSync(path.join(OUT, 'icon-192.png'), drawIcon(192, false));
fs.writeFileSync(path.join(OUT, 'icon-512.png'), drawIcon(512, false));
fs.writeFileSync(path.join(OUT, 'maskable-512.png'), drawIcon(512, true));
fs.writeFileSync(path.resolve('public/favicon.svg'), svg);
console.log('Icons written to public/icons');
