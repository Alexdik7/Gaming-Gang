// App-Symbole aus dem Spiel erzeugen: node tools/icon.cjs  (Server auf 8060 muss laufen)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  await p.goto('http://localhost:8060/index.html'); await p.waitForFunction(() => window.MB && MB.app.menu && !document.getElementById('boot'), null, { timeout: 30000 });
  for (const n of [192, 512]) {
    const url = await p.evaluate(n => new Promise(res => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), gr = g.createRadialGradient(n / 2, n * 0.45, n * 0.05, n / 2, n / 2, n * 0.75); gr.addColorStop(0, '#24408a'); gr.addColorStop(1, '#070b1a'); g.fillStyle = gr; g.fillRect(0, 0, n, n);
      const im = new Image(); im.onload = () => { g.drawImage(im, n * 0.08, n * 0.0, n * 0.84, n * 0.84); g.font = `italic 800 ${n * 0.19}px "Arial Narrow", Arial, sans-serif`; g.textAlign = 'center'; g.lineWidth = n * 0.03; g.strokeStyle = '#5a2200'; g.strokeText('BLAST', n / 2, n * 0.93); const t = g.createLinearGradient(0, n * 0.78, 0, n * 0.94); t.addColorStop(0, '#fff3a8'); t.addColorStop(0.5, '#ffd23f'); t.addColorStop(1, '#ff7a1e'); g.fillStyle = t; g.fillText('BLAST', n / 2, n * 0.93); res(c.toDataURL('image/png')); }; im.src = MB.app.thumbs.robot.flitz; }), n);
    fs.writeFileSync(`icon-${n}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close(); console.log('icon-192.png, icon-512.png geschrieben');
})();
