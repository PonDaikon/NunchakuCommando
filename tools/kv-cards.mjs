// キービジュアル（カードが写っている絵）の多言語版: 元の絵の、カードの文字の部分だけを、その言語のカードに置き換える。
// 絵・背景・影・カードの位置は元のまま。位置と傾きは日本語のカードとの照合で求めた値（kv-cards.json。元の絵を変えたときだけ --fit で求め直す）。
//   node tools/kv-cards.mjs --fit   … kv-cards.json を作り直す
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const M = path.join(ROOT, 'wordpress/content/media');
const FIT = path.join(ROOT, 'tools/kv-cards.json');
export const loadSharp = (from = 'G:/Hissatsuwaza') => createRequire(path.join(from, 'package.json'))('sharp');
const CW = 697, CH = 1016, R = 18;
// 手前から順（後ろのカードは手前のカードに隠れる）。cx, cy = カードの中心、deg = 傾き、s = 縮尺
const START = {
  'hissatsuwaza-kv-wide': { SK28: [1675, 597, 0, 0.674], SK10: [1387, 661, -11, 0.674], SK24: [1963, 661, 11, 0.674], SP1: [1114, 792, -21.8, 0.667], SP4: [2236, 792, 21.8, 0.667] },
  'hissatsuwaza-kv-tall': { SK28: [600, 470, 0, 0.4735], SK10: [237, 554, -16, 0.4735], SP4: [963, 554, 16, 0.4735] },
};
const raw = async (sharp, f, w) => {
  const s = sharp(f).removeAlpha().toColourspace('srgb');
  const { data, info } = await (w ? s.resize({ width: w, kernel: 'lanczos3' }) : s).raw().toBuffer({ resolveWithObject: true });
  return { d: data, w: info.width, h: info.height };
};
/** 絵の座標 → カードの座標（0..CW, 0..CH） */
const inv = ([cx, cy, deg, s]) => {
  const a = (-deg * Math.PI) / 180, c = Math.cos(a) / s, n = Math.sin(a) / s;
  return (x, y) => [(x - cx) * c - (y - cy) * n + CW / 2, (x - cx) * n + (y - cy) * c + CH / 2];
};
const inside = (u, v, m = 0) => {
  if (u < m || v < m || u > CW - m || v > CH - m) return false;
  const dx = Math.max(R - u, u - (CW - R), 0), dy = Math.max(R - v, v - (CH - R), 0);
  return dx * dx + dy * dy <= R * R;
};
const sample = (im, u, v, ch) => {
  const k = im.w / CW, x = Math.min(Math.max(u * k - 0.5, 0), im.w - 1.001), y = Math.min(Math.max(v * k - 0.5, 0), im.h - 1.001);
  const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = (y0 * im.w + x0) * 3 + ch, j = i + im.w * 3;
  return (im.d[i] * (1 - fx) + im.d[i + 3] * fx) * (1 - fy) + (im.d[j] * (1 - fx) + im.d[j + 3] * fx) * fy;
};
const bounds = (p, W, H) => {
  const r = (Math.hypot(CW, CH) / 2) * p[3] + 2;
  return [Math.max(0, Math.floor(p[0] - r)), Math.max(0, Math.floor(p[1] - r)), Math.min(W - 1, Math.ceil(p[0] + r)), Math.min(H - 1, Math.ceil(p[1] + r))];
};
const line = (pts) => { // y = g*x + o（最小二乗）と相関
  let n = 0, sx = 0, sy = 0, xx = 0, xy = 0, yy = 0;
  for (const [x, y] of pts) { n++; sx += x; sy += y; xx += x * x; xy += x * y; yy += y * y; }
  const vx = xx - (sx * sx) / n, cv = xy - (sx * sy) / n, vy = yy - (sy * sy) / n;
  return { g: cv / vx, o: (sy - (cv / vx) * sx) / n, r: cv / Math.sqrt(vx * vy) };
};
function matches(kv, im, p, front, step) {
  const f = inv(p), fr = front.map(inv), [x0, y0, x1, y1] = bounds(p, kv.w, kv.h), out = [];
  for (let y = y0; y <= y1; y += step) for (let x = x0; x <= x1; x += step) {
    const [u, v] = f(x + 0.5, y + 0.5);
    if (!inside(u, v, 12) || fr.some((g) => inside(...g(x + 0.5, y + 0.5), -60))) continue;
    out.push([sample(im, u, v, 1), kv.d[(y * kv.w + x) * 3 + 1]]);
  }
  return out;
}
/** 箱形のぼかし（縦横） */
function box(a, w, h, r) {
  const b = new Float32Array(a.length), c = new Float32Array(a.length);
  for (let y = 0; y < h; y++) { let t = 0; for (let x = -r; x < w; x++) { if (x + r < w) t += a[y * w + x + r]; if (x - r - 1 >= 0) t -= a[y * w + x - r - 1]; if (x >= 0) b[y * w + x] = t; } }
  for (let x = 0; x < w; x++) { let t = 0; for (let y = -r; y < h; y++) { if (y + r < h) t += b[(y + r) * w + x]; if (y - r - 1 >= 0) t -= b[(y - r - 1) * w + x]; if (y >= 0) c[y * w + x] = t / (2 * r + 1) ** 2; } }
  return c;
}
/** 違うところを r だけ広げて、ふちをなめらかにする（3チャンネルで返す） */
function soften(df, w, h, r) {
  const g = box(Float32Array.from(df), w, h, r).map((x) => (x > 255 * 1.5 / (2 * r + 1) ** 2 ? 255 : 0)), b = box(g, w, h, 1), o = new Uint8Array(w * h * 3);
  for (let i = 0; i < b.length; i++) o[i * 3] = o[i * 3 + 1] = o[i * 3 + 2] = b[i];
  return o;
}
export async function fit(sharp) {
  const all = {};
  for (const [name, cards] of Object.entries(START)) {
    const kv = await raw(sharp, path.join(M, `${name}.webp`)), front = [];
    all[name] = {};
    for (const [id, st] of Object.entries(cards)) {
      const im = await raw(sharp, path.join(M, `cards/${id}.webp`), Math.round(CW * st[3]));
      let p = [...st], best = line(matches(kv, im, p, front, 3)).r;
      for (let d = [12, 12, 2, 0.012]; d[0] > 0.04; d = d.map((x) => x / 2)) for (let moved = true, k = 0; moved && k < 12; k++) {
        moved = false;
        for (let i = 0; i < 4; i++) for (const sg of [-1, 1]) {
          const q = [...p]; q[i] += sg * d[i];
          const r = line(matches(kv, im, q, front, d[0] > 1 ? 3 : 2)).r;
          if (r > best + 1e-6) { best = r; p = q; moved = true; }
        }
      }
      front.push(p);
      all[name][id] = p.map((x) => +x.toFixed(4));
      console.log(name, id, all[name][id].join(', '), '一致', best.toFixed(4));
    }
  }
  fs.writeFileSync(FIT, JSON.stringify(all, null, 1) + '\n');
}
/** name の絵を、cardFile(id) のカードで作り直して sharp で返す */
export async function kvWithCards(sharp, name, cardFile) {
  const kv = await raw(sharp, path.join(M, `${name}.webp`)), out = Buffer.from(kv.d), front = [];
  for (const [id, p] of Object.entries(JSON.parse(fs.readFileSync(FIT, 'utf8'))[name])) {
    const w = Math.round(CW * p[3]);
    const ja = await raw(sharp, path.join(M, `cards/${id}.webp`), w), to = await raw(sharp, cardFile(id), w);
    // 文字が違うところ（とその周り）だけを置き換える
    const df = new Uint8Array(ja.w * ja.h);
    for (let i = 0; i < df.length; i++) { let m = 0; for (let c = 0; c < 3; c++) m = Math.max(m, Math.abs(ja.d[i * 3 + c] - to.d[i * 3 + c])); df[i] = m > 26 ? 255 : 0; }
    const mk = soften(df, ja.w, ja.h, Math.max(3, Math.round(ja.w / 95)));
    const f = inv(p), fr = front.map(inv), [x0, y0, x1, y1] = bounds(p, kv.w, kv.h);
    const tone = [0, 1, 2].map((c) => { const pts = []; for (let y = y0; y <= y1; y += 3) for (let x = x0; x <= x1; x += 3) { const [u, v] = f(x + 0.5, y + 0.5); if (inside(u, v, 12) && !fr.some((g) => inside(...g(x + 0.5, y + 0.5), -60))) pts.push([sample(ja, u, v, c), kv.d[(y * kv.w + x) * 3 + c]]); } return line(pts); });
    // 手前のカードの影: 元の絵と日本語のカードの差をぼかして、新しいカードにも足す
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, ok = new Float32Array(bw * bh), res = [0, 1, 2].map(() => new Float32Array(bw * bh));
    const vis = (x, y) => { const [u, v] = f(x + 0.5, y + 0.5); return inside(u, v, 3) && !fr.some((g) => inside(...g(x + 0.5, y + 0.5))) ? [u, v] : null; };
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const q = vis(x, y); if (!q) continue;
      const k = (y - y0) * bw + x - x0; ok[k] = 1;
      for (let c = 0; c < 3; c++) res[c][k] = kv.d[(y * kv.w + x) * 3 + c] - (tone[c].g * sample(ja, q[0], q[1], c) + tone[c].o);
    }
    const n = box(ok, bw, bh, 7), shade = res.map((r) => box(r, bw, bh, 7));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const q = vis(x, y); if (!q) continue;
      const [u, v] = q, a = sample({ d: mk, w: ja.w, h: ja.h }, u, v, 0) / 255;
      if (a < 0.01) continue;
      const i = (y * kv.w + x) * 3, k = (y - y0) * bw + x - x0;
      for (let c = 0; c < 3; c++) out[i + c] = Math.max(0, Math.min(255, Math.round(kv.d[i + c] * (1 - a) + (tone[c].g * sample(to, u, v, c) + tone[c].o + shade[c][k] / n[k]) * a)));
    }
    front.push(p);
  }
  return sharp(out, { raw: { width: kv.w, height: kv.h, channels: 3 } });
}
if (process.argv.includes('--fit')) await fit(loadSharp());
