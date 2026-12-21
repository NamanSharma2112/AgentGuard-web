// usage: node render.cjs <wide|tall> <out.mp4|stills> [audio.wav] [frame,frame,...]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const [fmt, out, audio, only] = process.argv.slice(2);
const TL = JSON.parse(fs.readFileSync(path.join(__dirname, 'timeline.json'), 'utf8'));
const W = fmt === 'tall' ? 1080 : 1920, H = fmt === 'tall' ? 1350 : 1080;
const N = Math.round(TL.seconds * TL.fps); // 600 frames, last index 599

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.addInitScript(`window.TL=${JSON.stringify(TL)}`);
  await page.goto('file://' + path.join(__dirname, 'scene.html') + '?f=' + fmt);
  await page.evaluate(() => Promise.all([
    document.fonts.load("600 40px 'Inter Tight'"), document.fonts.load("700 40px 'Inter Tight'"),
    document.fonts.load("500 40px 'Inter Tight'"), document.fonts.load("400 28px 'JetBrains Mono'"),
    document.fonts.load("600 28px 'JetBrains Mono'"),
  ]));
  await page.waitForFunction(() => window.__ready === true);
  if (out === 'stills') {
    const dir = audio; fs.mkdirSync(dir, { recursive: true });
    for (const f of only.split(',').map(Number)) {
      await page.evaluate((t) => window.render(t), f / TL.fps);
      await page.screenshot({ path: path.join(dir, `${fmt}-${String(f).padStart(3, '0')}.png`) });
    }
    await browser.close(); return;
  }
  const args = ['-y', '-f', 'image2pipe', '-framerate', String(TL.fps), '-c:v', 'png', '-i', '-'];
  if (audio) args.push('-i', audio);
  args.push('-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-r', String(TL.fps), '-fps_mode', 'cfr',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-movflags', '+faststart');
  if (audio) args.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2');
  args.push('-frames:v', String(N), out);
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'inherit'] });
  for (let i = 0; i < N; i++) {
    await page.evaluate((t) => window.render(t), i / TL.fps);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await browser.close();
})();
