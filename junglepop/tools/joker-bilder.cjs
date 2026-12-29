// Kartenbilder der Joker aus denselben Modellen wie auf der Karte: node tools/joker-bilder.cjs http://localhost:8098/ <leerer Ordner>, danach tools/joker-bilder.py <Ordner>
const { chromium } = require('playwright'), fs = require('fs'), [, , url, aus] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 844, height: 390 } }); await p.goto(url + '?nosw&net=local&intro=0'); await p.waitForFunction(() => window.JPD?.app.ready);
  const L = await p.evaluate(async () => {
    const at = f => new URL(f, location.href).href, THREE = await import('three'), { Kit } = await import(at('js/render/kit.js')), { JM } = await import(at('js/render/joker.js')), { JOKER_IDS } = await import(at('js/data/joker.js')), { lights } = await import(at('js/render/monkeys.js'));
    const N = 320, c = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }), src = JPD.app.view.st.r; r.setPixelRatio(1); r.setSize(N, N, false); r.toneMapping = src.toneMapping; r.toneMappingExposure = src.toneMappingExposure; r.outputColorSpace = src.outputColorSpace; const O = {};
    for (const k of JOKER_IDS) { const s = new THREE.Scene(); lights(s); const q = new Kit(0); JM[k](q); const g = q.build(false), m = new THREE.Mesh(g, JPD.app.view.st.mat.clone()), h = new THREE.Group(); h.add(m); m.rotation.y = k === 'guss' ? .5 : .28; h.rotation.x = .3; s.add(h); h.updateMatrixWorld(true); const B = new THREE.Box3().setFromObject(h, true), z = B.getCenter(new THREE.Vector3()), S = Math.max(B.max.x - B.min.x, B.max.y - B.min.y) * .53, cam = new THREE.OrthographicCamera(-S, S, S, -S, -200, 200); cam.position.set(z.x, z.y, 0); r.setClearColor(0, 0); r.render(s, cam); O[k] = c.toDataURL('image/png'); }
    return O;
  });
  for (const [k, u] of Object.entries(L)) fs.writeFileSync(`${aus}/${k}.png`, Buffer.from(u.split(',')[1], 'base64')); await b.close(); console.log(Object.keys(L).join(' '));
})().catch(e => { console.error(e); process.exit(1); });
