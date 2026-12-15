// App-Symbol erzeugen: node tischrunde/tools/icon.cjs
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch();
  for (const n of [192, 512]) {
    const p = await b.newPage({ viewport: { width: n, height: n } });
    await p.setContent(`<body style="margin:0;width:${n}px;height:${n}px;background:radial-gradient(120% 90% at 50% 0%,#237a56,#14553b 45%,#0b2c20);display:grid;place-items:center;overflow:hidden">
      <div style="position:relative;width:62%;height:62%">
        <div style="position:absolute;left:-8%;top:16%;width:62%;height:78%;border-radius:12%;background:#fbf3df;transform:rotate(-14deg);box-shadow:0 ${n * .02}px 0 #d9cba6,0 ${n * .05}px ${n * .08}px rgba(0,0,0,.4)"></div>
        <div style="position:absolute;right:-6%;top:6%;width:74%;height:74%;border-radius:20%;background:linear-gradient(145deg,#ffd25e,#ffb020);transform:rotate(10deg);box-shadow:0 ${n * .025}px 0 #c47a00,0 ${n * .06}px ${n * .09}px rgba(0,0,0,.45);display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:13%;box-sizing:border-box">
          ${[1, 0, 1, 0, 1, 0, 1, 0, 1].map(o => `<i style="border-radius:50%;width:74%;height:74%;place-self:center;background:${o ? '#3a2500' : 'transparent'}"></i>`).join('')}
        </div></div></body>`);
    await p.screenshot({ path: path.join(__dirname, '..', `icon-${n}.png`) }); await p.close();
  }
  await b.close();
})();
