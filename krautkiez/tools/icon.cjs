// Erzeugt die App-Icons: node krautkiez/tools/icon.cjs
const { chromium } = require('playwright');
const path = require('path');
const html = `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
<defs><radialGradient id="g" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#3fa35a"/><stop offset="1" stop-color="#14301f"/></radialGradient></defs>
<rect width="512" height="512" fill="url(#g)"/>
<path d="M176 330h160l-22 110H198z" fill="#b5623c" stroke="#14181c" stroke-width="14" stroke-linejoin="round"/>
<rect x="160" y="304" width="192" height="40" rx="12" fill="#cf7446" stroke="#14181c" stroke-width="14"/>
<path d="M256 310V150" stroke="#14181c" stroke-width="26" stroke-linecap="round"/><path d="M256 310V150" stroke="#4f8a34" stroke-width="12" stroke-linecap="round"/>
<g stroke="#14181c" stroke-width="12" stroke-linejoin="round" fill="#6fcf4a">
<path d="M256 250c-70-10-110-50-120-100 60 0 110 30 120 100z"/><path d="M256 250c70-10 110-50 120-100-60 0-110 30-120 100z"/>
<path d="M256 190c-50-20-70-60-66-104 46 14 72 50 66 104z" fill="#8fe05a"/><path d="M256 190c50-20 70-60 66-104-46 14-72 50-66 104z" fill="#8fe05a"/></g>
<circle cx="256" cy="92" r="30" fill="#ffd23f" stroke="#14181c" stroke-width="12"/>
</svg></body>`;
(async () => {
  const b = await chromium.launch(), dir = path.join(__dirname, '..');
  for (const [n, s] of [['icon-512.png', 512], ['icon-192.png', 192], ['apple-touch-icon.png', 180]]) {
    const p = await b.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: s / 512 });
    await p.setContent(html); await p.screenshot({ path: path.join(dir, n) }); await p.close();
  }
  await b.close();
})();
