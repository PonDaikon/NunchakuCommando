// 録画（MediaRecorder の 断片化 mp4）を、再エンコードせずに 普通の mp4（先頭に索引・シークが速い）へ 詰め直す。
//   node tools/remux-mp4.mjs <in.mp4> <out.mp4>
import fs from 'node:fs';
import MP4Box from 'mp4box';
import { Muxer, FileSystemWritableFileStreamTarget, ArrayBufferTarget } from 'mp4-muxer';

const [src, dst] = process.argv.slice(2);
const buf = fs.readFileSync(src);
const file = MP4Box.createFile();
let info;
const samples = new Map();
file.onReady = (i) => {
  info = i;
  for (const t of i.tracks) { samples.set(t.id, []); file.setExtractionOptions(t.id, null, { nbSamples: 1e9 }); }
  file.start();
};
file.onSamples = (id, _u, s) => { for (const x of s) samples.get(id).push({ data: x.data, cts: x.cts, dts: x.dts, dur: x.duration, sync: x.is_sync, ts: x.timescale }); };
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
ab.fileStart = 0;
file.appendBuffer(ab);
file.flush();

// 断片ごとの 開始時刻（tfdt）を 正とする: MediaRecorder は 画面が 止まっている 間 コマを 出さず、
// 断片の中の 長さ（trun）は その すき間を 含まない。mp4box の cts は 長さの 積み上げなので ずれる → tfdt で 置きなおし、
// 断片の 最後の コマを 次の 断片の 開始まで のばす。
function retime(id, list) {
  const frags = [];
  for (const m of file.moofs) for (const t of m.trafs) if (t.tfhd.track_id === id) frags.push({ base: t.tfdt.baseMediaDecodeTime, n: t.truns.reduce((a, r) => a + r.sample_count, 0) });
  let k = 0;
  frags.forEach((fr, fi) => {
    const start = k; let t = fr.base;
    for (let j = 0; j < fr.n && k < list.length; j++, k++) { const x = list[k]; const off = x.cts - x.dts; x.dts = t; x.cts = t + off; t += x.dur; }
    const next = frags[fi + 1]?.base;
    if (next !== undefined && k > start) { const last = list[k - 1]; last.dur = Math.max(1, next - last.dts); }
  });
}
const desc = (trak, kind) => {
  const e = trak.mdia.minf.stbl.stsd.entries[0];
  const box = kind === 'video' ? (e.avcC ?? e.hvcC) : e.esds;
  const ds = new MP4Box.DataStream(undefined, 0, MP4Box.DataStream.BIG_ENDIAN);
  if (kind === 'video') { box.write(ds); return new Uint8Array(ds.buffer, 8); } // ボックスの頭（8 バイト）を除く
  // AAC: esds の DecoderSpecificInfo
  const dsi = box.esd.descs[0]?.descs[0];
  return dsi ? new Uint8Array(dsi.data) : undefined;
};
const vt = info.videoTracks[0], at = info.audioTracks[0];
retime(vt.id, samples.get(vt.id));
if (at) retime(at.id, samples.get(at.id));
const vtrak = file.getTrackById(vt.id), atrak = at ? file.getTrackById(at.id) : null;
const target = new ArrayBufferTarget();
const muxer = new Muxer({
  target,
  video: { codec: 'avc', width: vt.video.width, height: vt.video.height },
  ...(at ? { audio: { codec: 'aac', sampleRate: at.audio.sample_rate, numberOfChannels: at.audio.channel_count } } : {}),
  fastStart: 'in-memory',
  firstTimestampBehavior: 'offset',
});
const vd = desc(vtrak, 'video');
const vs = samples.get(vt.id);
vs.forEach((x, i) => muxer.addVideoChunkRaw(x.data, x.sync ? 'key' : 'delta', Math.round((x.cts / x.ts) * 1e6), Math.round((x.dur / x.ts) * 1e6), i === 0 ? { decoderConfig: { codec: vt.codec, codedWidth: vt.video.width, codedHeight: vt.video.height, description: vd } } : undefined));
if (at) {
  const ad = desc(atrak, 'audio');
  samples.get(at.id).forEach((x, i) => muxer.addAudioChunkRaw(x.data, 'key', Math.round((x.cts / x.ts) * 1e6), Math.round((x.dur / x.ts) * 1e6), i === 0 ? { decoderConfig: { codec: at.codec, sampleRate: at.audio.sample_rate, numberOfChannels: at.audio.channel_count, description: ad } } : undefined));
}
muxer.finalize();
fs.writeFileSync(dst, Buffer.from(target.buffer));
const keys = vs.filter((x) => x.sync).length;
console.log(`${dst}: video ${vs.length} frames (${keys} key), ${(vs.at(-1).cts / vs.at(-1).ts).toFixed(1)}s${at ? `, audio ${samples.get(at.id).length}` : ''}`);
