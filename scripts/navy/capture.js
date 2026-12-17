// usage: node capture.js page.html total_seconds out.mp4 [workers]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const [,, html, total, out, W='3'] = process.argv;
const FPS = 30, N = Math.round(+total * FPS), workers = +W;
async function part(k, a, b, browser) {
  const seg = `${out}.part${k}.mp4`;
  const enc = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate',`${FPS}`,'-c:v','mjpeg','-i','-',
    '-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-r',`${FPS}`, seg], {stdio:['pipe','inherit','inherit']});
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.goto('file://' + html, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  for (let i = a; i < b; i++) {
    await pg.evaluate(t => render(t), i / FPS);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 93 });
    if (!enc.stdin.write(buf)) await new Promise(r => enc.stdin.once('drain', r));
  }
  enc.stdin.end(); await new Promise(r => enc.on('close', r));
  return seg;
}
(async () => {
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const step = Math.ceil(N / workers), jobs = [];
  for (let k = 0; k < workers; k++) jobs.push(part(k, k * step, Math.min(N, (k + 1) * step), browser));
  const segs = await Promise.all(jobs);
  await browser.close();
  fs.writeFileSync(out + '.list', segs.map(s => `file '${s}'`).join('\n'));
  await new Promise(r => spawn('ffmpeg', ['-y','-loglevel','error','-f','concat','-safe','0','-i', out + '.list','-c','copy', out], {stdio:'inherit'}).on('close', r));
  segs.forEach(s => fs.unlinkSync(s)); fs.unlinkSync(out + '.list');
})();
