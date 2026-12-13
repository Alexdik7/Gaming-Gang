// Browser-Test mit drei „Handys“ in einem Browser (BroadcastChannel statt Internet):
//   node tischrunde/tools/e2e.cjs [bildordner]      Vorher: cd tischrunde && python3 -m http.server 8058
const { chromium } = require('playwright');
const URL = process.env.TR_URL || 'http://localhost:8058/index.html';
const shots = process.argv[2];
const assert = (ok, msg) => { if (!ok) throw new Error('FEHLER: ' + msg); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: shots ? 2 : 1, isMobile: true, hasTouch: true });
  const errs = [];
  const open = async as => {
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(as + ': ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) errs.push(as + ': ' + m.text()); });
    await p.goto(URL + '?net=local&as=' + as); await p.waitForFunction(() => window.TR);
    return p;
  };
  const shot = async (p, n) => { if (shots) { await p.waitForTimeout(450); await p.screenshot({ path: `${shots}/${n}.png` }); } };
  const V = p => p.evaluate(() => TR.V);

  // ---- Raum eröffnen und beitreten
  const a = await open('Alex'), b = await open('Bea'), c = await open('Cem');
  await shot(a, '1_start');
  await a.click('[data-a=create]'); assert(await a.locator('.toast').count() === 1, 'Name ist Pflicht');
  await a.fill('#nm', 'Alex'); await a.click('[data-a=create]'); await a.waitForSelector('.code b');
  const code = await a.textContent('.code b'); assert(/^\d{4}$/.test(code), 'Raumcode');
  await b.fill('#nm', 'Bea'); await b.fill('#cd', '0000'); await b.click('[data-a=join]'); await b.waitForSelector('.toast'); assert(!(await V(b)), 'falscher Code wird abgelehnt');
  for (const [p, n] of [[b, 'Bea'], [c, 'Cem']]) { await p.fill('#nm', n); await p.fill('#cd', code); await p.click('[data-a=join]'); await p.waitForSelector('.pls'); }
  await a.waitForFunction(() => TR.V.players.length === 3);
  assert(await b.locator('[data-a=start]').count() === 0, 'nur der Gastgeber startet');
  await a.click('[data-a=cat][data-c=Essen]'); await a.click('[data-a=oset][data-v="3"]');
  await b.waitForFunction(() => TR.V.opts.slf && TR.V.opts.slf.cats.length === 7 && TR.V.opts.slf.rounds === 3);
  await shot(a, '2_lobby'); await shot(b, '2_lobby_gast');

  // ---- Stadt-Land-Fluss: eine Runde
  await a.click('[data-a=start]');
  for (const p of [a, b, c]) await p.waitForSelector('.fld.row input:not([disabled])', { timeout: 8000 });
  const L = (await V(a)).st.letter, cats = (await V(a)).st.cats.length;
  assert(await a.textContent('#lt') === L, 'Buchstabe sichtbar');
  const fill = async (p, words) => { for (let i = 0; i < words.length; i++) if (words[i]) await p.fill(`input[data-c="${i}"]`, words[i]); };
  await fill(b, [L + 'ebra', L + 'and']); await fill(c, [L + 'ebra', 'Unsinn', L + 'aa']);
  assert(await a.isDisabled('#sb'), 'Stopp erst mit allen Feldern');
  await fill(a, Array.from({ length: cats }, (_, i) => L + 'wort' + i));
  await a.waitForFunction(() => TR.V.st.fill[1] === 2 && TR.V.st.fill[2] === 3);
  assert((await V(a)).st.ans === undefined, 'fremde Antworten bleiben geheim');
  await shot(a, '3_slf_schreiben');
  await a.click('#sb'); await b.waitForSelector('#sm.on'); await shot(b, '3_slf_stopp');
  for (const p of [a, b, c]) await p.waitForSelector('.chk', { timeout: 9000 });
  let v = await V(b);
  assert(v.st.pts[0] === 10 + 10 + 10 + 20 * (cats - 3) && v.st.pts[1] === 5 + 10 && v.st.pts[2] === 5 + 10, 'Punkte ' + v.st.pts);
  await b.click('[data-a=veto][data-p="0"][data-c="1"]'); await a.waitForFunction(() => TR.V.st.res[0][1].s === 'weg');
  await shot(a, '4_slf_pruefen');
  await b.click('[data-a=ok]'); await a.waitForFunction(() => TR.V.st.ok[1] === 1);
  await a.click('[data-a=next]'); await b.waitForFunction(() => TR.V.st.round === 2 && TR.V.st.phase === 'write');
  assert((await V(a)).st.total[0] === 10 + 10 + 20 * (cats - 3), 'Zwischenstand nach Gegenstimme ' + (await V(a)).st.total);

  // ---- Verbindung weg und wieder da: Cem lädt neu und kommt in denselben Raum zurück
  await c.reload(); await c.waitForFunction(() => window.TR); await c.fill('#nm', 'Cem'); await c.click('[data-a=join]');
  await c.waitForFunction(() => TR.V && TR.V.gid === 'slf' && TR.V.mine.length === 1); assert((await V(a)).players.length === 3, 'kein doppelter Spieler');

  // ---- Würfelpoker mit einem vierten Spieler am Handy des Gastgebers
  await a.click('[data-a=exit]'); await a.click('[data-m=lobby]'); await b.waitForSelector('.pls');
  await a.click('[data-a=local]'); await a.fill('#modal input', 'Dana'); await a.click('#modal [data-m=ok]'); await b.waitForFunction(() => TR.V.players.length === 4);
  await a.click('[data-a=sel][data-g=wuerfel]'); await a.click('[data-a=start]');
  for (const p of [a, b, c]) await p.waitForSelector('.sheetT');
  assert((await V(a)).st.ps.length === 4, 'vier am Tisch');
  assert(await b.isDisabled('[data-a=roll]'), 'Bea ist nicht dran');
  await a.click('[data-a=roll]'); await a.waitForFunction(() => TR.V.st.rolls === 1);
  await a.click('.die[data-i="1"]'); await b.waitForFunction(() => TR.V.st.hold[1] === 1);
  const d1 = (await V(a)).st.dice[1]; await a.click('[data-a=roll]'); await a.waitForFunction(() => TR.V.st.rolls === 2);
  assert((await V(b)).st.dice[1] === d1, 'gehaltener Würfel bleibt');
  await a.click('td.o[data-k=ch]'); await shot(a, '5_wuerfel'); await shot(b, '5_wuerfel_gast');
  await a.click('[data-a=score]'); await b.waitForFunction(() => TR.V.st.turn === 1 && TR.V.st.sheet[0].ch > 0);
  await b.click('[data-a=roll]'); await b.waitForFunction(() => TR.V.st.rolls === 1); await b.click('td.o[data-k=n1]'); await b.click('[data-a=score]');
  await c.waitForFunction(() => TR.V.st.turn === 2); await c.click('[data-a=roll]'); await c.waitForFunction(() => TR.V.st.rolls === 1); await c.click('td.o[data-k=ch]'); await c.click('[data-a=score]');
  await a.waitForFunction(() => TR.V.st.turn === 3); assert(!(await a.isDisabled('[data-a=roll]')), 'Dana würfelt am Handy von Alex');
  // Rest der Partie über Befehle, dann Endstand
  await a.evaluate(() => { const h = TR.sess, R = h.room; let n = 0; while (!R.st.over && n++ < 500) { const pi = R.st.turn, dev = R.st.ps[pi].dev; h.handle(dev, { t: 'cmd', pi, c: { t: 'roll' } }); const k = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'd3', 'd4', 'fh', 'ks', 'gs', 'f5', 'ch'].find(k => R.st.sheet[pi][k] === undefined); h.handle(dev, { t: 'cmd', pi, c: { t: 'score', k } }); } });
  for (const p of [a, b, c]) await p.waitForSelector('.win');
  await shot(b, '6_ende');
  await a.click('[data-a=again]'); await b.waitForSelector('.sheetT'); assert((await V(b)).st.sheet.every(s => !Object.keys(s).length), 'Nochmal startet frisch');

  // ---- Mau-Mau: 7 stapeln, ziehen, Bube mit Wunschfarbe, Rundenende
  await a.click('[data-a=exit]'); await a.click('[data-m=lobby]'); await b.waitForSelector('.pls');
  await a.click('[data-a=sel][data-g=mau]'); await a.click('[data-a=oset][data-v="1"]'); await b.waitForFunction(() => TR.V.opts.mau && TR.V.opts.mau.rounds === 1);
  await shot(a, '7_lobby4'); await a.click('[data-a=start]');
  for (const p of [a, b, c]) await p.waitForSelector('.hand .cd');
  assert((await V(b)).st.ps.length === 3 && (await V(b)).st.hand.length === 5, 'Mau-Mau: 3 Spieler, 5 Karten');
  await a.evaluate(() => { const h = TR.sess, st = h.room.st; st.turn = 0; st.top = 18; st.suit = 2; st.disc = [18]; st.pend = 0; st.drew = false; st.hands = [[16, 2, 12, 31, 6], [24, 21, 5], [10, 11, 27, 29]]; st.pile = st.pile.filter(c => ![16, 2, 12, 31, 6, 24, 21, 5, 10, 11, 27, 29, 18].includes(c)); h.push(); });
  await b.waitForFunction(() => TR.V.st.hand.length === 3);
  assert(await b.isDisabled('.hand .cd[data-c="24"]'), 'Bea ist nicht dran'); assert(await a.isDisabled('.hand .cd[data-c="31"]'), 'Karo-Ass passt nicht auf Herz 9');
  await shot(a, '8_mau');
  await a.click('.hand .cd[data-c="16"]'); await b.waitForFunction(() => TR.V.st.pend === 2 && TR.V.st.turn === 1); await shot(b, '8_mau_sieben');
  await b.click('.hand .cd[data-c="24"]'); await c.waitForFunction(() => TR.V.st.pend === 4 && TR.V.st.turn === 2);
  await c.click('.pile'); await a.waitForFunction(() => TR.V.st.counts[2] === 8 && TR.V.st.turn === 0);
  await a.click('.hand .cd[data-c="12"]'); await a.click('#modal [data-m="0"]'); await b.waitForFunction(() => TR.V.st.suit === 0 && TR.V.st.top === 12 && TR.V.st.turn === 1);
  await shot(b, '8_mau_wunsch');
  await b.click('.hand .cd[data-c="5"]'); await c.waitForFunction(() => TR.V.st.turn === 2);
  assert(/Mau!/.test(await a.textContent('.cnt.mau')), 'Mau-Anzeige');
  await a.evaluate(() => { const h = TR.sess, st = h.room.st; st.turn = 1; h.push(); }); await b.click('.hand .cd'); 
  for (const p of [a, b, c]) await p.waitForSelector('.win'); assert(/Bea/.test(await c.textContent('.win')), 'Bea gewinnt Mau-Mau');

  // ---- Mäxchen: würfeln, ansagen, aufdecken
  await a.click('[data-a=tolobby]'); await b.waitForSelector('.pls'); await a.click('[data-a=sel][data-g=max]'); await a.click('[data-a=start]');
  for (const p of [a, b, c]) await p.waitForSelector('.cupW');
  await a.click('[data-a=roll]'); await a.waitForSelector('.vals');
  assert((await V(a)).st.dice.length === 2 && (await V(b)).st.dice === null, 'nur Alex sieht die Würfel');
  await shot(a, '9_max_ansagen');
  const real = await a.evaluate(() => { const d = TR.V.st.dice; return Math.max(...d) * 10 + Math.min(...d); });
  const lie = real === 65 ? 64 : 65; await a.click(`.vb[data-v="${lie}"]`);
  await b.waitForSelector('[data-a=doubt]'); await shot(b, '9_max_glauben');
  await b.click('[data-a=doubt]'); await c.waitForSelector('.bub.rev'); await shot(c, '9_max_aufgedeckt');
  let m = await V(c); assert(m.st.rev.dice && m.st.lives.reduce((x, y) => x + y, 0) === 8, 'ein Leben weg, Würfel offen');
  await a.waitForFunction(() => TR.V.st.phase === 'roll' && TR.V.st.round === 2, null, { timeout: 9000 });
  m = await V(a); assert(m.st.turn === m.st.rev_loser || m.st.said === 0, 'neue Runde');
  await a.evaluate(() => { const h = TR.sess, st = h.room.st; st.lives = [2, 0, 1]; st.out = [1]; st.turn = 0; h.push(); });
  await a.click('[data-a=roll]'); await a.click('.vb[data-v="21"]'); await c.click('[data-a=believe]');
  for (const p of [a, b, c]) await p.waitForSelector('.win', { timeout: 9000 }); assert(/Alex/.test(await b.textContent('.win')), 'Alex gewinnt Mäxchen');
  await shot(b, '9_max_ende');

  // ---- Montagsmaler: Wort wählen, zeichnen (Striche kommen bei den anderen an), raten
  await a.click('[data-a=tolobby]'); await b.waitForSelector('.pls'); await a.click('[data-a=sel][data-g=mm]'); await a.click('[data-a=oset][data-k=rounds][data-v="1"]'); await a.click('[data-a=start]');
  await a.waitForSelector('[data-a=pick]'); await b.waitForSelector('.bigIc'); await shot(a, 'a_mm_wahl');
  await a.click('[data-a=pick][data-i="0"]'); for (const p of [a, b, c]) await p.waitForSelector('#cv');
  const word = (await V(a)).st.word; assert(word && (await V(b)).st.word === '' && /_/.test((await V(b)).st.mask), 'Wort bleibt für Rater geheim');
  const box = await a.locator('#cv').boundingBox(), at = (x, y) => [box.x + box.width * x, box.y + box.height * y];
  const line = async pts => { await a.mouse.move(...at(...pts[0])); await a.mouse.down(); for (const q of pts.slice(1)) await a.mouse.move(...at(...q), { steps: 6 }); await a.mouse.up(); };
  await line([[.25, .8], [.25, .45], [.75, .45], [.75, .8], [.25, .8]]); await a.click('.ink[data-c="1"]'); await line([[.2, .45], [.5, .18], [.8, .45]]);
  await a.click('.ink[data-c="2"]'); await a.click('.wd[data-w="30"]'); await line([[.45, .8], [.45, .62], [.56, .62], [.56, .8]]);
  await a.click('.ink[data-c="4"]'); await line([[.1, .1], [.1, .1]]); await a.click('[data-a=undo]');
  await b.waitForFunction(() => TR.U.strokes.length === 3); await a.waitForTimeout(250);
  const cnt = p => p.evaluate(() => TR.U.strokes.reduce((n, s) => n + s.p.length, 0));
  assert(await cnt(b) === await cnt(a) && await cnt(c) === await cnt(a) && await cnt(a) > 40, 'Zeichnung kommt vollständig an: ' + await cnt(a) + '/' + await cnt(b));
  assert(await a.evaluate(() => TR.sess.room.st.strokes.reduce((n, s) => n + s.p.length, 0)) === await cnt(a), 'Gastgeber hat denselben Stand');
  await b.fill('#gi', 'Hochhaus'); await b.press('#gi', 'Enter'); await a.waitForSelector('.chat p'); await shot(a, 'a_mm_zeichner');
  await shot(b, 'a_mm_rater');
  await b.fill('#gi', word.toLowerCase()); await b.click('[data-a=guess]'); await b.waitForSelector('#mmF .wait'); assert((await V(b)).st.word === word && (await V(c)).st.word === '', 'nur wer es hat, sieht das Wort');
  assert(await cnt(b) === await cnt(a), 'Zeichnung bleibt nach dem Raten stehen');
  await c.fill('#gi', word); await c.press('#gi', 'Enter'); for (const p of [a, b, c]) await p.waitForSelector('.shw'); await shot(c, 'a_mm_aufloesung');
  m = await V(a); assert(m.st.total[0] === 10 && m.st.total[1] > 10 && m.st.total[2] > 10, 'Punkte ' + m.st.total);
  await a.evaluate(() => { const st = TR.sess.room.st; st.k = st.rounds * st.ps.length - 1; st.end = 0; });
  for (const p of [a, b, c]) await p.waitForSelector('.win', { timeout: 9000 });

  // ---- Spion: Rollen ansehen, abstimmen, letzte Chance
  await a.click('[data-a=tolobby]'); await b.waitForSelector('.pls'); await a.click('[data-a=sel][data-g=spion]'); await shot(a, 'b_lobby6'); await a.click('[data-a=start]');
  for (const p of [a, b, c]) { await p.waitForSelector('.role'); await p.click('.role'); await p.waitForSelector('.role.open'); }
  const sp = await a.evaluate(() => ({ spy: TR.sess.room.st.spy, word: TR.sess.room.st.word })), pages = [a, b, c], spyP = pages[sp.spy], inno = pages[(sp.spy + 1) % 3];
  assert(/Spion/.test(await spyP.textContent('.role')) && !(await spyP.content()).includes('>' + sp.word + '</b>'), 'Spion sieht den Ort nicht');
  assert((await inno.textContent('.role')).includes(sp.word), 'die anderen sehen den Ort');
  await shot(inno, 'b_spion_ort'); await shot(spyP, 'b_spion_spion');
  await a.click('[data-a=call]'); await a.click('#modal [data-m=ok]'); for (const p of pages) await p.waitForSelector('.votes');
  for (let i = 0; i < 3; i++) if (i !== sp.spy) await pages[i].click(`.vote[data-p="${sp.spy}"]`);
  await spyP.waitForFunction(() => TR.V.st.voted.filter(v => v).length === 2); await shot(spyP, 'b_spion_wahl');
  await spyP.click(`.vote[data-p="${(sp.spy + 1) % 3}"]`); await spyP.waitForSelector('.pc:not([disabled])'); await shot(inno, 'b_spion_enttarnt');
  const wrong = await spyP.evaluate(w => TR.V.st.list.find(x => x !== w), sp.word); await spyP.click(`.pc[data-w="${wrong}"]`);
  for (const p of pages) await p.waitForSelector('.win'); assert(/enttarnt/.test(await inno.textContent('.win')), 'Spion verliert');
  await shot(inno, 'b_spion_ende');

  // ---- Schwimmen: tauschen, klopfen, aufdecken
  await a.click('[data-a=tolobby]'); await b.waitForSelector('.pls'); await a.click('[data-a=sel][data-g=schwimmen]'); await a.click('[data-a=start]');
  for (const p of [a, b, c]) await p.waitForSelector('.mid3');
  await a.evaluate(() => { const h = TR.sess, st = h.room.st; st.phase = 'play'; st.res = null; st.turn = 0; st.knock = -1; st.passes = 0; st.hands = [[0, 9, 18], [24, 25, 2], [13, 14, 19]]; st.mid = [7, 6, 3]; st.n++; h.push(); });
  await b.waitForFunction(() => TR.V.st.val === 15); assert((await V(b)).st.res === null && (await V(b)).st.hand.length === 3, 'fremde Hände verdeckt');
  assert(await a.isDisabled('[data-a=swap]'), 'erst zwei Karten wählen');
  await a.click('.mine .cd[data-c="9"]'); await a.click('.mid3 .cd[data-c="7"]'); await shot(a, 'c_schwimmen'); await a.click('[data-a=swap]');
  await b.waitForFunction(() => TR.V.st.turn === 1 && TR.V.st.mid.includes(9)); await b.click('[data-a=knock]'); await b.click('#modal [data-m=ok]');
  await c.waitForFunction(() => TR.V.st.turn === 2 && TR.V.st.knock === 1); await shot(c, 'c_schwimmen_klopfen'); await c.click('[data-a=pass]');
  await a.waitForFunction(() => TR.V.st.turn === 0); await a.click('[data-a=pass]');
  for (const p of [a, b, c]) await p.waitForSelector('.over'); await shot(b, 'c_schwimmen_auf');
  m = await V(c); assert(m.st.res.vals.join() === '18,15,20' && m.st.lives.join() === '3,2,3', 'Bea verliert ein Leben: ' + m.st.res.vals + ' / ' + m.st.lives);
  await a.evaluate(() => { const st = TR.sess.room.st; st.lives = [3, -1, -1]; st.out = [1, 2]; st.until = 0; });
  for (const p of [a, b, c]) await p.waitForSelector('.win', { timeout: 9000 }); assert(/Alex/.test(await b.textContent('.win')), 'Alex gewinnt Schwimmen');

  // ---- Ludo zu viert (Dana am Handy von Alex): würfeln, Figur wählen, rauswerfen
  await a.click('[data-a=tolobby]'); await b.waitForSelector('.pls'); await a.click('[data-a=sel][data-g=ludo]'); await a.click('[data-a=start]');
  for (const p of [a, b, c]) await p.waitForSelector('.board svg');
  assert((await V(b)).st.ps.length === 4 && (await V(b)).st.L === 40, 'Ludo zu viert');
  assert(await b.locator('[data-a=roll]').count() === 0 && await a.locator('[data-a=roll]').count() === 1, 'nur Alex darf würfeln');
  await a.click('[data-a=roll]'); await b.waitForFunction(() => TR.V.st.die > 0);
  await a.evaluate(() => { const h = TR.sess, st = h.room.st; st.pos = [[12, 27, -1, 41], [5, 2, -1, -1], [33, 40, 41, -1], [-1, 18, 9, 3]]; st.turn = 0; st.die = 3; st.dieBy = 0; st.phase = 'move'; st.moves = [0, 1]; st.tries = 0; st.msg = 'Alex würfelt 3 – welche Figur?'; st.n++; h.push(); });
  await a.waitForSelector('.lp.can'); await a.waitForTimeout(600); await shot(a, 'd_ludo'); await shot(b, 'd_ludo_gast');
  assert(await a.locator('.lp.can').count() === 2 && await b.locator('.lp.can').count() === 0, 'nur der Spieler am Zug sieht wählbare Figuren');
  await a.click('#pc0_0 .ht', { force: true }); await b.waitForFunction(() => TR.V.st.turn === 1);
  m = await V(b); assert(m.st.pos[0][0] === 15 && m.st.pos[1][0] === -1, 'Alex wirft Bea raus: ' + JSON.stringify(m.st.pos)); await b.waitForTimeout(600); await shot(b, 'd_ludo_raus');
  await b.click('[data-a=roll]'); await a.waitForFunction(() => TR.V.st.dieBy === 1);
  await a.evaluate(() => { const h = TR.sess, st = h.room.st; st.pos[3] = [40, 41, 42, 43]; st.over = true; st.phase = 'end'; h.push(); });
  for (const p of [a, b, c]) await p.waitForSelector('.win'); assert(/Dana/.test(await c.textContent('.win')), 'Dana gewinnt Ludo');

  // ---- Quizrunde: Thema wählen, alle antworten, Punkte, Ende
  await a.click('[data-a=tolobby]'); await b.waitForSelector('.pls'); await a.click('[data-a=sel][data-g=quiz]'); await a.click('[data-a=oset][data-k=rounds][data-v="3"]'); await a.click('[data-a=start]');
  for (const p of [a, b, c]) await p.waitForSelector('.qtopics');
  assert(await b.locator('.qt:not([disabled])').count() === 0 && await a.locator('.qt:not([disabled])').count() === 3, 'nur Alex wählt das Thema');
  await a.waitForTimeout(500); await shot(a, 'e_quiz_thema'); await a.click('.qt'); for (const p of [a, b, c]) await p.waitForSelector('.qas');
  assert((await V(b)).st.q.c === -1, 'Lösung ist bei den Gästen nicht bekannt');
  const sol = await a.evaluate(() => TR.sess.room.st.q.c);
  await b.waitForTimeout(500); await shot(b, 'e_quiz_frage');
  await a.click(`.qa[data-k="${sol}"]`); await b.click(`.qa[data-k="${(sol + 1) % 4}"]`); await c.waitForSelector('.opp em'); await c.click(`.qa[data-k="${sol}"]`);
  for (const p of [a, b, c]) await p.waitForSelector('.qa.right');
  m = await V(b); assert(m.st.total[0] > 100 && m.st.total[1] === 0 && m.st.total[2] > 100, 'Punkte für richtige Antworten: ' + m.st.total);
  assert(await b.locator('.qa.wrong').count() === 1, 'Bea sieht ihre falsche Antwort'); await b.waitForTimeout(250); await shot(a, 'e_quiz_richtig'); await shot(b, 'e_quiz_falsch');
  await a.evaluate(() => { const h = TR.sess, st = h.room.st; st.k = st.rounds - 1; st.qi = 2; h.push(); });
  for (const p of [a, b, c]) await p.waitForSelector('.win', { timeout: 15000 }); assert(/Alex|Cem/.test(await c.textContent('.win')), 'Quiz-Sieger');

  // ---- Gastgeber schließt den Raum
  await a.click('[data-a=exit]'); await a.click('[data-m=ok]'); await b.waitForSelector('.home'); await a.waitForSelector('.home');
  assert(!errs.length, 'Konsolenfehler: ' + errs.join(' | '));
  console.log('e2e ok – Raum ' + code); await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
