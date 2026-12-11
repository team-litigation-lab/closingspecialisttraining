// Builds the course's five day videos (one per day): videos/day<N>.mp4, with its captions (day<N>.vtt) and poster
// (day<N>.jpg), from the narration scripts in videos/src/day<N>.json.
//
// Each video is a narrated slide video in The Virtual Circle's look: a title card, then the scenes (a slide from
// decks/<deck>/NN.webp, or a card rendered here), then an end card with the day's takeaways. The narration is
// read by SVOX Pico (pico2wave, offline), slowed slightly for clarity; every sentence is a caption cue.
//
// Scripts: videos/src/day<N>.json
//   title, dayTitle, intro (spoken over the title card), outro + takeaways + next (the end card),
//   scenes: [{ img: "decks/<deck>/NN.webp" | card: { kicker, h, rows: [[label, text], …] }, say }]
//   In any spoken text, {shown|spoken} shows the first part in the captions and reads the second aloud
//   (e.g. {LV|L.V.}, {$6,400|sixty four hundred dollars}).
//
// Needs: ffmpeg, pico2wave (apt-get install -y libttspico-utils), curl, and Playwright's Chromium
// (NODE_PATH=$(npm root -g)). Usage, from the repository root:
//   NODE_PATH=$(npm root -g) node videos/build_videos.mjs [day …]
// Work files go to $TVC_VIDEO_WORK (default: the system temp folder), never into the repository.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'videos');
const WORK = process.env.TVC_VIDEO_WORK || path.join(os.tmpdir(), 'tvc-video-build');
const RATE = 24000, FPS = 15, SPF = RATE / FPS;          // audio samples per video frame (exact)
const TEMPO = 0.93;                                       // a little slower than Pico's default, for clarity
const GAP = 0.34, LEAD = 0.5, TAIL = 0.9;                 // seconds: between sentences, before and after a scene
const sh = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28 });
fs.mkdirSync(WORK, { recursive: true });

const shown = (t) => t.replace(/\{([^|}]+)\|([^}]+)\}/g, '$1');
const spoken = (t) => t.replace(/\{([^|}]+)\|([^}]+)\}/g, '$2');
const sentences = (t) => t.split(/(?<=[.?!])\s+(?=[A-Z0-9{"])/).map((s) => s.trim()).filter(Boolean);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- 🔊 the voice: one sentence → 16-bit mono PCM at RATE ---------- */
function say(text, key) {
  const wav = path.join(WORK, `tts-${key}.wav`), raw = path.join(WORK, `tts-${key}.raw`);
  sh('pico2wave', ['-l', 'en-US', '-w', wav, text]);
  sh('ffmpeg', ['-y', '-v', 'error', '-i', wav, '-af', `atempo=${TEMPO},aresample=${RATE}`, '-ac', '1', '-f', 's16le', raw]);
  return fs.readFileSync(raw);
}
const silence = (sec) => Buffer.alloc(Math.round(sec * RATE) * 2);

/* ---------- 🎨 the cards, in The Virtual Circle's look ---------- */
function fonts() {
  const dir = path.join(WORK, 'fonts'), css = path.join(dir, 'fonts.css');
  if (fs.existsSync(css)) return css;
  fs.mkdirSync(dir, { recursive: true });
  const ua = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
  let text = '';
  try { text = sh('curl', ['-sfL', '-A', ua, 'https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap']).toString(); }
  catch (e) { console.warn('Google Fonts unreachable: the cards fall back to the system sans-serif.'); }
  let i = 0;
  text = text.replace(/url\((https:[^)]+)\)/g, (m, u) => { const f = path.join(dir, `f${i++}.woff2`); sh('curl', ['-sfL', '-o', f, u]); return `url(${pathToFileURL(f).href})`; });
  fs.writeFileSync(css, text);
  return css;
}
const LOGO = pathToFileURL(path.join(ROOT, 'img/brand/tvc-logo.png')).href;
const MARK = pathToFileURL(path.join(ROOT, 'img/brand/tvc-mark.png')).href;
const BASE = (css) => `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="${pathToFileURL(css).href}"><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1280px;height:720px;overflow:hidden}
body{font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:#0F1B4D;background:#FFFBF0}
h1,h2,.k,.brand{font-family:Outfit,system-ui,sans-serif}
.navy{background:radial-gradient(circle at 78% 18%,#2545D3 0,#14256e 38%,#0F1B4D 70%);color:#fff;width:100%;height:100%;position:relative}
.stripe{position:absolute;right:120px;top:-40px;width:26px;height:820px;background:#F5B915;transform:rotate(14deg);opacity:.9}
.stripe.b{right:70px;width:10px;opacity:.55}
.k{font-weight:700;letter-spacing:.16em;text-transform:uppercase;font-size:18px;color:#F5B915}
</style>`;
function titleHtml(css, v) {
  return `${BASE(css)}<div class="navy"><div class="stripe"></div><div class="stripe b"></div>
  <div style="position:absolute;left:90px;top:92px;display:flex;align-items:center;gap:18px">
    <img src="${MARK}" style="width:74px;height:74px;border-radius:50%;box-shadow:0 0 0 3px rgba(245,185,21,.55)">
    <div class="brand" style="font-weight:700;font-size:30px">The Virtual Circle</div></div>
  <div style="position:absolute;left:90px;top:250px;width:900px">
    <div class="k">The Virtual Circle · Day ${v.day} · ${esc(v.dayTitle)}</div>
    <h1 style="font-weight:800;font-size:66px;line-height:1.05;margin-top:20px">${esc(v.title)}</h1>
    <div style="width:120px;height:8px;background:#F5B915;border-radius:4px;margin:30px 0 26px"></div>
    <p style="font-size:24px;line-height:1.45;color:#ECE6FF;width:820px">${esc(v.about)}</p></div>
  <div style="position:absolute;left:90px;bottom:54px;font-size:18px;color:#c9c2ee;font-weight:600">Settlement and Liens Specialist Track</div>
  </div>`;
}
function cardHtml(css, v, c) {
  return `${BASE(css)}<div style="display:flex;height:720px">
  <div class="navy" style="width:364px;flex:none"><div style="position:absolute;left:28px;top:26px;display:flex;align-items:center;gap:14px">
    <img src="${MARK}" style="width:66px;height:66px;border-radius:50%"><div class="brand" style="font-weight:700;font-size:24px;line-height:1.1">The Virtual<br>Circle</div></div>
    <div style="position:absolute;left:28px;right:28px;bottom:60px"><div class="k" style="font-size:14px">Day ${v.day}</div>
    <div class="brand" style="font-weight:800;font-size:26px;line-height:1.2;margin-top:10px;text-transform:uppercase">${esc(v.dayTitle)}</div>
    <div style="width:70px;height:5px;background:#F5B915;margin-top:18px;border-radius:3px"></div></div></div>
  <div style="flex:1;padding:44px 60px 40px 56px;position:relative">
    <div class="k" style="color:#2545D3">${esc(c.kicker)}</div>
    <h2 style="font-weight:800;font-size:44px;text-transform:uppercase;line-height:1.08;margin-top:8px">${esc(c.h)}</h2>
    <div style="height:14px;background:#F5B915;opacity:.85;margin:18px 0 30px;border-radius:2px"></div>
    <div style="display:flex;flex-direction:column;gap:14px">${c.rows.map(([a, b]) => `
      <div style="display:flex;background:#fff;border:2px solid #ECE6FF;border-left:8px solid #2545D3;border-radius:10px;padding:16px 20px;gap:22px;align-items:center">
        <b style="font-family:Outfit;font-size:21px;width:200px;flex:none;color:#2545D3">${esc(a)}</b>
        <span style="font-size:21px;line-height:1.4;font-weight:600">${esc(b)}</span></div>`).join('')}</div>
  </div></div>`;
}
function endHtml(css, v) {
  return `${BASE(css)}<div class="navy"><div class="stripe"></div><div class="stripe b"></div>
  <div style="position:absolute;left:90px;top:70px;width:780px">
    <div class="k">Day ${v.day} · Key takeaways</div>
    <h1 style="font-weight:800;font-size:52px;margin:14px 0 30px">${esc(v.dayTitle)}</h1>
    ${v.takeaways.map((t) => `<div style="display:flex;gap:18px;align-items:flex-start;margin-bottom:18px">
      <span style="flex:none;width:34px;height:34px;border-radius:50%;background:#F5B915;color:#0F1B4D;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:20px">✓</span>
      <span style="font-size:25px;line-height:1.35;font-weight:600;color:#fff">${esc(t)}</span></div>`).join('')}
    <div style="margin-top:34px;font-size:20px;color:#ECE6FF;font-weight:600">Next: <span style="color:#F5B915">${esc(v.next)}</span></div></div>
  <img src="${LOGO}" style="position:absolute;right:150px;bottom:150px;width:250px;height:250px;border-radius:28px;box-shadow:0 20px 60px rgba(0,0,0,.45)">
  <div style="position:absolute;left:90px;bottom:44px;font-size:17px;color:#c9c2ee;font-weight:600">The Virtual Circle · Settlement and Liens Specialist Track</div>
  </div>`;
}
async function render(pages) {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  for (const { html, png } of pages) {
    const f = png.replace(/\.png$/, '.html'); fs.writeFileSync(f, html);
    await page.goto(pathToFileURL(f).href); await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: png });
  }
  await browser.close();
}

/* ---------- 🎬 one day ---------- */
const ts = (s) => { const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, x = (ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${x.toFixed(3).padStart(6, '0')}`; };
function chunks(text) {   // a caption cue holds about 84 characters at most (two short lines), split evenly
  const n = Math.ceil(text.length / 84), words = text.split(/\s+/), out = []; let cur = '', used = 0;
  for (const w of words) {
    if (cur && out.length < n - 1 && used + cur.length + w.length / 2 > (text.length / n) * (out.length + 1)) { out.push(cur); used += cur.length + 1; cur = w; }
    else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) out.push(cur);
  return out;
}
async function build(day) {
  const v = JSON.parse(fs.readFileSync(path.join(OUT, 'src', `day${day}.json`), 'utf8'));
  const dir = path.join(WORK, `day${day}`); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const css = fonts();
  const scenes = [{ png: path.join(dir, 's00.png'), html: titleHtml(css, v), say: v.intro },
    ...v.scenes.map((s, i) => {
      const png = path.join(dir, `s${String(i + 1).padStart(2, '0')}.png`);
      if (s.img) { const src = path.join(ROOT, s.img); if (!fs.existsSync(src)) throw new Error(`day${day}: ${s.img} doesn't exist`); sh('ffmpeg', ['-y', '-v', 'error', '-i', src, png]); return { png, say: s.say }; }
      return { png, html: cardHtml(css, v, s.card), say: s.say };
    }),
    { png: path.join(dir, 'end.png'), html: endHtml(css, v), say: v.outro }];
  await render(scenes.filter((s) => s.html));

  const pcm = [], cues = []; let at = 0, k = 0;   // at: samples so far
  const list = [];
  for (const s of scenes) {
    const start = at;
    const push = (b) => { pcm.push(b); at += b.length / 2; };
    push(silence(LEAD));
    sentences(s.say).forEach((sent, j) => {
      if (j) push(silence(GAP));
      const a = say(spoken(sent), `${day}-${k++}`), t0 = at / RATE, dur = a.length / 2 / RATE;
      const parts = chunks(shown(sent)), total = parts.reduce((n, p) => n + p.length, 0); let off = 0;
      for (const p of parts) { const a0 = t0 + dur * off / total; off += p.length; cues.push([a0, t0 + dur * off / total, p]); }
      push(a);
    });
    push(silence(TAIL));
    const frames = Math.ceil((at - start) / SPF); push(Buffer.alloc((start + frames * SPF - at) * 2));   // whole frames
    list.push(`file '${s.png}'`, `duration ${(frames / FPS).toFixed(6)}`);
  }
  list.push(`file '${scenes[scenes.length - 1].png}'`);
  const raw = path.join(dir, 'voice.raw'), lst = path.join(dir, 'list.txt');
  fs.writeFileSync(raw, Buffer.concat(pcm)); fs.writeFileSync(lst, list.join('\n') + '\n');
  const mp4 = path.join(OUT, `day${day}.mp4`);
  sh('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-f', 's16le', '-ar', String(RATE), '-ac', '1', '-i', raw,
    '-vf', `fps=${FPS},format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-tune', 'stillimage', '-g', String(FPS * 10),
    '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '64k', '-ar', '44100', '-ac', '1',
    '-metadata', `title=The Virtual Circle · Day ${day} · ${v.title}`, '-metadata', 'artist=The Virtual Circle',
    '-movflags', '+faststart', '-shortest', mp4]);
  fs.writeFileSync(path.join(OUT, `day${day}.vtt`), 'WEBVTT\n\n' + cues.map(([a, b, t], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${t}\n`).join('\n'));
  sh('ffmpeg', ['-y', '-v', 'error', '-i', scenes[0].png, '-q:v', '4', path.join(OUT, `day${day}.jpg`)]);
  const secs = at / RATE, mb = fs.statSync(mp4).size / 1048576;
  console.log(`day${day}.mp4  ${v.title}  ${Math.floor(secs / 60)}:${String(Math.round(secs % 60)).padStart(2, '0')}  ${mb.toFixed(1)} MB  ${cues.length} captions`);
  if (mb >= 20) throw new Error(`day${day}.mp4 is ${mb.toFixed(1)} MB: keep it under 20 MB`);
}

const days = process.argv.slice(2).map(Number).filter(Boolean);
for (const d of days.length ? days : [1, 2, 3, 4, 5]) await build(d);
