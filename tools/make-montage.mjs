// 動画の切り貼り（ffmpeg なし）: Edge の WebCodecs（H.264）でつなぎ、mp4-muxer で mp4 にする。
// 素材の mp4 から区間を切り出して順につなぐ（カットは「切りかえ」だけ。凝ったトランジションは使わない）。
// loopBlend 秒を指定すると、終わりを はじめの場面へ なじませて、ループ再生の つなぎ目を 目立たなくする。
//   node tools/make-montage.mjs <spec.json>
// spec:
//   {
//     "fps": 30,
//     "loopBlend": 0.4,                      // 省略可（0 = ループ用の なじませ なし）
//     "segments": [ { "src": "G:/…/race.mp4", "from": 0.5, "to": 4.5, "crop": [x, y, w, h] } ],
//                                            // crop は 0〜1 の割合（省略 = 全体。出力の縦横比に合わせて中央を使う）
//     "outputs":  [ { "path": "…/loop.mp4", "width": 1280, "height": 720, "bitrate": 1800000 } ],
//     "posters":  [ { "path": "…/loop-poster.webp", "at": 1.2, "width": 1280, "quality": 0.8 } ]
//                                            // at = できあがりの動画の秒
//   }
// "audio": true で 素材の 音も つなぐ（AAC 128kbps。切れ目は 20ms で なじませる）。出力ごとに "audio": false で 無音にできる。
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const fps = spec.fps ?? 30;
const blend = spec.loopBlend ?? 0;
const MUXER = path.resolve('node_modules/mp4-muxer/build/mp4-muxer.mjs');
const srcs = [...new Set(spec.segments.map((s) => path.resolve(s.src)))];

// 素材は同じオリジンから配る（file:// だと canvas が汚れて VideoFrame を作れない）
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'POST' && u.pathname === '/out') {
    const dest = spec.outputs.concat(spec.posters ?? [])[Number(u.searchParams.get('i'))]?.path;
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, Buffer.concat(chunks));
      console.log(`wrote ${dest} (${(Buffer.concat(chunks).length / 1e6).toFixed(2)} MB)`);
      res.end('ok');
    });
    return;
  }
  if (u.pathname === '/') return res.end('<!doctype html><body style="margin:0;background:#000">');
  if (u.pathname === '/muxer.mjs') return res.writeHead(200, { 'content-type': 'text/javascript' }).end(fs.readFileSync(MUXER));
  const m = /^\/src\/(\d+)\.mp4$/.exec(u.pathname);
  if (!m || !srcs[+m[1]]) return res.writeHead(404).end();
  const file = srcs[+m[1]];
  const size = fs.statSync(file).size;
  const r = /bytes=(\d+)-(\d*)/.exec(req.headers.range ?? '');
  if (r) {
    const a = +r[1], b = r[2] ? +r[2] : size - 1;
    res.writeHead(206, { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 });
    fs.createReadStream(file, { start: a, end: b }).pipe(res);
  } else {
    res.writeHead(200, { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': size });
    fs.createReadStream(file).pipe(res);
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;

const job = {
  fps,
  blend,
  segments: spec.segments.map((s) => ({ ...s, src: `/src/${srcs.indexOf(path.resolve(s.src))}.mp4` })),
  audio: !!spec.audio,
  outputs: spec.outputs.map(({ width, height, bitrate, audio }) => ({ width, height, bitrate, audio: audio !== false })),
  posters: (spec.posters ?? []).map(({ at, width, quality }) => ({ at, width, quality })),
};

const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const p = await b.newPage();
p.on('console', (m) => console.log('[page]', m.text()));
p.on('pageerror', (e) => console.error('[page error]', e.message));
await p.goto(base + '/');
const result = await p.evaluate(async (job) => {
  const { Muxer, ArrayBufferTarget } = await import('/muxer.mjs');
  const vids = new Map();
  const video = async (src, key) => {
    if (vids.has(key)) return vids.get(key);
    const v = document.createElement('video');
    v.muted = true; v.preload = 'auto'; v.src = src;
    await new Promise((ok, ng) => { v.onloadeddata = ok; v.onerror = () => ng(new Error('load ' + src)); });
    vids.set(key, v);
    return v;
  };
  const seek = (v, t) => new Promise((ok) => {
    const tt = Math.min(Math.max(0, t), v.duration - 0.001);
    if (Math.abs(v.currentTime - tt) < 1e-4) return ok();
    v.onseeked = () => ok(); v.currentTime = tt;
  });
  const W = Math.max(...job.outputs.map((o) => o.width)), H = Math.max(...job.outputs.map((o) => o.height));
  // 出力ごとの縦横比で切り出す（スマホ用の縦長などは中央を使う）
  const draw = (ctx, v, seg, w, h, alpha = 1) => {
    const [cx, cy, cw, ch] = seg.crop ?? [0, 0, 1, 1];
    let sw = v.videoWidth * cw, sh = v.videoHeight * ch, sx = v.videoWidth * cx, sy = v.videoHeight * cy;
    const want = w / h;
    if (sw / sh > want) { const n = sh * want; sx += (sw - n) / 2; sw = n; } else { const n = sw / want; sy += (sh - n) / 2; sh = n; }
    ctx.globalAlpha = alpha;
    ctx.drawImage(v, sx, sy, sw, sh, 0, 0, w, h);
    ctx.globalAlpha = 1;
  };
  // フレームの並び（[区間, 区間内の秒]）。ループ用: 最初の区間は blend 秒 あとから始め、最後の blend 秒に はじめの場面を重ねる
  const plan = [];
  job.segments.forEach((s, i) => {
    const from = i === 0 ? s.from + job.blend : s.from;
    const n = Math.round((s.to - from) * job.fps);
    for (let k = 0; k < n; k++) plan.push({ i, t: from + k / job.fps });
  });
  const nb = Math.round(job.blend * job.fps);
  // 音: 区間ごとに 切り出して つなぐ（映像の 並びと 同じ 長さ）
  const SR = 48000;
  let pcm = null;
  if (job.audio) {
    const actx = new OfflineAudioContext(2, SR, SR);
    const bufs = new Map();
    const total = Math.round((plan.length / job.fps) * SR);
    pcm = [new Float32Array(total), new Float32Array(total)];
    let pos = 0;
    const fade = Math.round(0.02 * SR);
    for (const [i, s] of job.segments.entries()) {
      if (!bufs.has(s.src)) bufs.set(s.src, await actx.decodeAudioData(await (await fetch(s.src)).arrayBuffer()).catch(() => null));
      const ab = bufs.get(s.src);
      const from = i === 0 ? s.from + job.blend : s.from;
      const n = Math.round(plan.filter((x) => x.i === i).length / job.fps * SR);
      if (ab) for (let ch = 0; ch < 2; ch++) {
        const src = ab.getChannelData(Math.min(ch, ab.numberOfChannels - 1));
        const a0 = Math.round(from * ab.sampleRate);
        for (let k = 0; k < n && pos + k < total; k++) {
          const v = src[a0 + Math.floor(k * ab.sampleRate / SR)] ?? 0;
          const g = Math.min(1, k / fade, (n - 1 - k) / fade);
          pcm[ch][pos + k] = v * g;
        }
      }
      pos += n;
    }
    if (!bufs.size || [...bufs.values()].every((x) => !x)) pcm = null;
  }
  const outs = job.outputs.map((o) => {
    const canvas = new OffscreenCanvas(o.width, o.height);
    const target = new ArrayBufferTarget();
    const withAudio = job.audio && o.audio && pcm;
    const muxer = new Muxer({ target, video: { codec: 'avc', width: o.width, height: o.height, frameRate: job.fps }, ...(withAudio ? { audio: { codec: 'aac', sampleRate: SR, numberOfChannels: 2 } } : {}), fastStart: 'in-memory' });
    const enc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => console.log('enc error ' + e.message) });
    const level = o.width * o.height > 1280 * 720 ? '640028' : '64001f';
    enc.configure({ codec: 'avc1.' + level, width: o.width, height: o.height, bitrate: o.bitrate, framerate: job.fps, avc: { format: 'avc' }, latencyMode: 'quality' });
    return { o, canvas, ctx: canvas.getContext('2d'), muxer, enc, target, withAudio };
  });
  const posters = job.posters.map((ps) => ({ ...ps, frame: Math.round(ps.at * job.fps) }));
  for (let f = 0; f < plan.length; f++) {
    const { i, t } = plan[f];
    const seg = job.segments[i];
    const v = await video(seg.src, 'seg' + i);
    if (f === 0 || plan[f - 1].i !== i) await seek(v, Math.max(0, t - 0.05)); // 区間の 最初は 2 回 シーク（1 回目は 古い コマが 残ることがある）
    await seek(v, t);
    let v0 = null, k = 0, s0 = job.segments[0];
    if (nb > 0 && f >= plan.length - nb) {
      k = f - (plan.length - nb) + 1;
      v0 = await video(s0.src, 'blend');
      await seek(v0, s0.from + k / job.fps);
    }
    for (const out of outs) {
      draw(out.ctx, v, seg, out.o.width, out.o.height);
      if (v0) draw(out.ctx, v0, s0, out.o.width, out.o.height, k / (nb + 1));
      const vf = new VideoFrame(out.canvas, { timestamp: Math.round((f * 1e6) / job.fps), duration: Math.round(1e6 / job.fps) });
      out.enc.encode(vf, { keyFrame: f % (job.fps * 2) === 0 });
      vf.close();
      while (out.enc.encodeQueueSize > 8) await new Promise((r) => setTimeout(r, 5));
    }
    for (const [pi, ps] of posters.entries()) {
      if (ps.frame !== f) continue;
      const big = outs.reduce((a, c) => (c.o.width > a.o.width ? c : a));
      const w = ps.width ?? big.o.width, h = Math.round((w * big.o.height) / big.o.width);
      const c = new OffscreenCanvas(w, h);
      c.getContext('2d').drawImage(big.canvas, 0, 0, w, h);
      const blob = await c.convertToBlob({ type: 'image/webp', quality: ps.quality ?? 0.8 });
      await fetch('/out?i=' + (job.outputs.length + pi), { method: 'POST', body: blob });
    }
    if (f % 60 === 0) console.log(`frame ${f}/${plan.length}`);
  }
  for (const [oi, out] of outs.entries()) {
    if (out.withAudio) {
      const aenc = new AudioEncoder({ output: (c, m) => out.muxer.addAudioChunk(c, m), error: (e) => console.log('audio error ' + e.message) });
      aenc.configure({ codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 2, bitrate: 128000 });
      const N = 1024 * 4;
      for (let k = 0; k < pcm[0].length; k += N) {
        const n = Math.min(N, pcm[0].length - k);
        const data = new Float32Array(n * 2);
        data.set(pcm[0].subarray(k, k + n), 0); data.set(pcm[1].subarray(k, k + n), n);
        const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(k / SR * 1e6), data });
        aenc.encode(ad); ad.close();
      }
      await aenc.flush();
    }
    await out.enc.flush();
    out.muxer.finalize();
    await fetch('/out?i=' + oi, { method: 'POST', body: out.target.buffer });
  }
  return { frames: plan.length, seconds: plan.length / job.fps, size: [W, H] };
}, job);
console.log(JSON.stringify(result));
await b.close();
server.close();
