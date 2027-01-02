// Das Aufgabenbuch: Kapitel, Aufgaben und die Seiten aus den Ruinen.
// Aufgabe: k = Kennung (nie ändern, steht im Spielstand), t = Titel, h = Hilfe, f(s) = erledigt?, z(s) = [Stand, Ziel] für die Anzeige, l = Lohn
import { ID } from './blocks.js'; import { GR } from './dinge.js'; 
const hat = (...k) => s => k.some(q => s.p.tat[ID[q]]), st = n => s => [1, 2, 3, 4, 5, 6].slice(n - 1).some(i => s.p.tat[ID['hacke' + i]]), tat = k => s => !!s.p.tat[k], bau = k => s => !!s.p.tat['bau' + ID[k]];
const leute = (s, n = 1) => (s.w.dorf?.b.length || 0) >= n, beruf = (s, k) => !!s.w.dorf?.b.some(r => k ? r.beruf === k : r.beruf), ruinen = s => Object.keys(s.p.buch.r).length, zahl = (f, n) => ({ f: s => f(s) >= n, z: s => [Math.min(n, f(s)), n] });
export const KAPITEL = [
  { n: 'Auf festem Boden', t: 'Du bist auf einer Wiese aufgewacht, und der Himmel ist voller Bruchstücke. Niemand ist da, der dir etwas erklärt. Also fängst du mit dem an, was vor dir steht: einem Baum.', a: [
    { k: 'baum', t: 'Fälle einen Baum', h: 'Geh zu einem Baum und halte „Abbauen“ auf den Stamm. Das geht auch mit der leeren Hand.', f: hat(...GR['#st']) },
    { k: 'bretter', t: 'Mach Bretter', h: 'Öffne unten den Beutel und wechsle oben zu „Werken“.', f: hat(...GR['#br']) },
    { k: 'tisch', t: 'Baue einen Werktisch', h: 'Werken → Werktisch, kostet 4 Bretter. Dann unten auswählen und hinstellen.', f: bau('werktisch') },
    { k: 'hacke1', t: 'Werke eine Hacke', h: 'Tippe den Werktisch an. Du brauchst 3 Bretter und 2 Stöcke.', f: st(1) },
    { k: 'stein', t: 'Sammle Stein', h: 'Mit der Hacke bekommst du Stein. Sie kommt beim Abbauen von selbst in die Hand.', f: hat('stein', 'tief') },
    { k: 'hacke2', t: 'Werke eine Steinhacke', h: 'Mit ihr kannst du Kupfer und Eisen abbauen.', f: st(2), l: [['apfel', 3]] },
    { k: 'ofen', t: 'Stell einen Ofen auf', h: 'Acht Steine am Werktisch. Er schmilzt Erz und brät Essen.', f: bau('ofen') },
    { k: 'licht', t: 'Mach Licht', h: 'Kohle und Stöcke ergeben Fackeln. Wo es hell ist, tauchen keine Nachtwesen auf.', f: hat('fackel') },
    { k: 'braten', t: 'Brate etwas', h: 'Fleisch oder Äpfel in den Ofen, dazu Holz oder Kohle.', f: hat('braten', 'bratapfel', 'pilz') },
    { k: 'lager', t: 'Bau dir ein Nachtlager', h: 'Eine Schlafmatte überspringt die Nacht. Dort wachst du auch wieder auf.', f: bau('matte'), l: [['glas', 6], ['fackel', 4]] }] },
  { n: 'Was die Erde gibt', t: 'Die Erde trägt noch, obwohl ihr so viel fehlt. Wer sät, bleibt an einem Ort. Und wer bleibt, fängt an, sich zu Hause zu fühlen.', a: [
    { k: 'acker', t: 'Mach einen Acker', h: 'Werke am Werktisch eine Feldhacke. Nimm sie in die Hand und tippe auf Wiese oder Erde, am besten nah am Wasser.', f: tat('acker'), l: [['saat_korn', 3]] },
    { k: 'saat', t: 'Säe etwas aus', h: 'Hohes Gras lässt oft Kornsaat fallen. Nimm sie in die Hand und tippe auf den Acker.', f: tat('saat') },
    { k: 'ernte', t: 'Ernte deinen Acker ab', h: 'Reife Pflanzen antippen. Sie wachsen danach von selbst wieder.', f: s => !!(s.p.tat.ernte && s.p.tat.acker), l: [['ruebe', 2], ['saat_kohl', 2]] },
    { k: 'zahm', t: 'Zähme ein Tier', h: 'Nimm Goldkorn oder Glutrüben in die Hand und füttere ein friedliches Tier mehrmals. Zahme Tiere geben Wolle, Milch und Eier.', f: tat('zahm') },
    { k: 'gericht', t: 'Koche ein Gericht', h: 'Die Kochstelle entsteht am Werktisch. Gute Gerichte machen dich eine Weile stärker, schneller oder zäher.', f: tat('gekocht'), l: [['mehl', 3], ['ei', 1]] },
    { k: 'reiten', t: 'Reite auf einem Tier', h: 'Zähme einen Windläufer oder Steinkeiler und lege ihm einen Sattel vom Werktisch an.', f: tat('reiten'), l: [['apfel', 6]] }] },
  { n: 'Nicht mehr allein', t: 'Andere laufen auch umher zwischen den Bruchstücken. Sie suchen kein Gold. Sie suchen eine Tür, die zugeht, und ein Licht im Fenster.', a: [
    { k: 'zimmer', t: 'Richte ein Haus für jemanden ein', h: 'Ein dichtes Haus mit Tür, Licht und einem eigenen Bett darin. Tippe tagsüber auf dieses zweite Bett und gib es frei. Den Bauplan „Bewohnerhaus“ findest du im Zirkel oben.', f: s => leute(s) || !!s.w.dorf?.p.length },
    { k: 'einzug', t: 'Jemand zieht ein', h: 'Ist das Haus dicht und hell, kommt am Tag bald jemand vorbei und bleibt.', f: s => leute(s), l: [['brot', 4], ['kiste', 1]] },
    { k: 'arbeit', t: 'Gib jemandem Arbeit', h: 'Tippe einen Bewohner an und such ihm einen Beruf aus. Wechseln darf er jederzeit.', f: s => beruf(s), l: [['korn', 8]] },
    { k: 'handel', t: 'Tausche beim Händler', h: 'Gib einem Bewohner den Beruf Händler. Seine Waren wechseln jeden Morgen.', f: tat('handel'), l: [['kupfer_b', 3]] },
    { k: 'mitarbeit', t: 'Lass für dich arbeiten', h: 'Bauer, Hirte oder Koch brauchen eine Kiste beim Haus. Warte, bis das Erste darin liegt.', f: s => !!s.w.dorf?.tat, l: [['saat_tomate', 3], ['saat_schote', 2]] },
    { k: 'wache', t: 'Stell eine Wache auf', h: 'Sie geht nachts ums Dorf. Die anderen verstecken sich bei Gefahr im Haus, sterben kann niemand.', f: s => beruf(s, 'wache'), l: [['fackel', 12]] },
    { k: 'dorf3', t: 'Ein kleines Dorf', h: 'Drei Bewohner brauchen drei Betten. Zwei dürfen sich ein Haus teilen.', ...zahl(s => s.w.dorf?.b.length || 0, 3), l: [['gold_b', 2], ['laterne', 4]] }] },
  { n: 'Spuren im Stein', t: 'Die Bewohner erzählen von alten Mauern draußen im Land. In manchen steht ein Lesestein, auf dem noch eine Seite liegt. Jemand hat sie dort gelassen, damit man sie findet.', a: [
    { k: 'ruine', t: 'Finde eine Ruine', h: 'Der Pfeil am Bildrand zeigt zur nächsten. Nimm Essen und Fackeln mit.', f: s => ruinen(s) > 0, weg: 1, l: [['brot', 2]] },
    { k: 'seite3', t: 'Lies drei Seiten', h: 'Jede Ruine birgt eine Seite auf einem Lesestein und eine alte Truhe. Deine Seiten stehen hier im Buch.', ...zahl(s => s.p.buch.n, 3), weg: 1, l: [['quarz_d', 3]] },
    { k: 'seite6', t: 'Lies sechs Seiten', h: 'Reiten spart viel Zeit. Ein Windläufer ist doppelt so schnell wie du.', ...zahl(s => s.p.buch.n, 6), weg: 1, l: [['gold_b', 2]] },
    { k: 'seite9', t: 'Lies neun Seiten', h: 'Folge dem Pfeil zur nächsten Ruine, die du noch nicht kennst.', ...zahl(s => s.p.buch.n, 9), weg: 1, l: [['splitter_d', 1]] }] },
  { n: 'In die Tiefe', t: 'Was zerbrochen ist, ist nicht verschwunden. Das meiste ist nach unten gefallen. Wer wissen will, woraus die Welt gemacht war, muss graben.', a: [
    { k: 'hacke3', t: 'Werke eine Kupferhacke', h: 'Rohkupfer im Ofen zu Barren schmelzen. Damit kommst du an Gold und Sonnenquarz.', f: st(3) },
    { k: 'hacke4', t: 'Werke eine Eisenhacke', h: 'Eisen liegt tiefer. Nimm Fackeln und Essen mit.', f: st(4), l: [['eisen_b', 2]] },
    { k: 'splitter', t: 'Finde einen Weltensplitter', h: 'Ganz unten im Tiefenstein leuchten Splitterkristalle. Nur eine Eisenhacke löst sie.', f: hat('splitter_d') },
    { k: 'hacke5', t: 'Werke eine Splitterhacke', h: 'Drei Weltensplitter und zwei Stöcke.', f: st(5), l: [['splitter_d', 1]] }] },
  { n: 'Räder und Riemen', t: 'In den alten Mauern stehen noch Achsen, an denen längst kein Rad mehr hängt. Die Leute damals ließen Wasser und Wind für sich arbeiten. Das Wasser fließt noch. Der Wind weht auch noch.', a: [
    { k: 'kraftquelle', t: 'Stell ein Rad auf', h: 'Ein Wasserrad muss Wasser berühren, ein Windrad steht am besten hoch oben. Beide entstehen am Werktisch unter „Technik“.', f: s => bau('wasserrad')(s) || bau('windrad')(s) || bau('dampf')(s), l: [['welle', 4], ['zahnrad', 1]] },
    { k: 'maschine', t: 'Bring eine Maschine zum Laufen', h: 'Die Kraft kommt hinten aus dem Rad. Eine Welle trägt sie geradeaus, ein Getriebe um die Ecke. Das Sägewerk ist ein guter Anfang.', f: tat('kraft'), l: [['band', 8]] },
    { k: 'spalten', t: 'Spalte Erz', h: 'Der Erzspalter macht aus einem Erz zwei Grieß. Aus jedem Grieß schmilzt der Ofen einen Barren.', f: tat('mach_spalter'), l: [['eisen_b', 3]] },
    { k: 'foerdern', t: 'Leg ein Förderband', h: 'Es läuft in die Richtung, in die du beim Bauen schaust. Kisten, Öfen und Maschinen am Ende füllt es von selbst.', f: bau('band'), l: [['greifer', 2]] },
    { k: 'schalter', t: 'Schalte etwas', h: 'Ein Hebel schaltet alles im Umkreis von zwei Blöcken: Türen, Lampen, Maschinen. Mit Kupferdraht reicht er viel weiter.', f: tat('geschaltet'), l: [['draht', 1], ['geheim_ziegel', 2]] },
    { k: 'lore', t: 'Fahr mit einer Lore', h: 'Leg Schienen, stell eine Lore darauf und steig ein.', f: tat('gefahren'), l: [['schiene', 24], ['schiene_s', 4]] },
    { k: 'bohren', t: 'Lass für dich graben', h: 'Der Tiefenbohrer braucht 6 Kraft und einen Weltensplitter. Ein Windrad direkt daneben reicht auf einem Hügel aus.', f: tat('mach_bohrer'), l: [['gold_b', 3]] }] },
  { n: 'Lied der Splitter', t: 'Halte dir einen Splitter ans Ohr, schreibt Brandur, und du hörst ihn summen. Die Alten haben aus diesem Summen Zeichen gemacht. Wer das Zeichen in einen Stab setzt, kann den Ton zurückgeben.', a: [
    { k: 'mstab', t: 'Werke einen Wanderstab', h: 'Drei Stöcke und drei Splitterstaub am Werktisch. Splitterstaub lassen die Splitterlinge fallen, oder du zerreibst einen Weltensplitter.', f: hat('stab1', 'stab3', 'stab5'), l: [['staub', 6]] },
    { k: 'mtisch', t: 'Stell einen Runentisch auf', h: 'Du findest ihn am Werktisch unter „Magie“. Er braucht Glatten Stein, Kupfer und Splitterstaub.', f: bau('runentisch'), l: [['rune', 2]] },
    { k: 'mrune', t: 'Setz eine Rune in den Stab', h: 'Werke am Runentisch zuerst eine Leere Rune und mach daraus einen Zauber. Unter „Stab“ setzt du sie ein.', f: tat('runeRein'), l: [['staub', 4]] },
    { k: 'mzauber', t: 'Sprich deinen ersten Zauber', h: 'Nimm den Stab in die Hand und tippe auf den Bau-Knopf. Links neben dem Gürtel wählst du die Rune.', f: tat('zauber'), l: [['quarz_d', 2]] },
    { k: 'mwerk', t: 'Verzaubere ein Werkzeug', h: 'Runentisch → Verzaubern. Der Preis steht dabei, nichts ist Zufall.', f: tat('verzaubert'), l: [['splitter_d', 1]] },
    { k: 'mtor', t: 'Reise zwischen zwei Torsteinen', h: 'Stell einen Torstein zu Hause auf und einen dort, wo du oft hinwillst. Tippe einen an, um zum anderen zu reisen.', f: tat('reise'), l: [['splitter_d', 2]] }] },
  { n: 'Was zusammenhält', t: 'Ysa, Brandur und Olm haben aufgeschrieben, was sie wussten. Jetzt weißt du es auch. Vielleicht lässt sich die Welt nicht heilen. Aber ein Stück von ihr schon.', a: [
    { k: 'seite12', t: 'Lies alle zwölf Seiten', h: 'Die letzten drei Seiten gehören zusammen.', ...zahl(s => s.p.buch.n, 12), weg: 1, l: [['splitter_d', 2]] },
    { k: 'dorf5', t: 'Fünf Bewohner', h: 'Ein Gasthof hat Platz für mehrere. Den Bauplan gibt es beim Händler.', ...zahl(s => s.w.dorf?.b.length || 0, 5), l: [['festmahl', 1]] },
    { k: 'herz', t: 'Stell einen Herzstein auf', h: 'Vier Weltensplitter, zwei Goldbarren, zwei Sonnenquarz und vier glatte Steine am Werktisch. In seinem Umkreis tauchen keine Nachtwesen mehr auf.', f: bau('herzstein'), l: [['harfe', 1]] }] },
  { n: 'Wo der Stein brennt', t: 'Eines der vier großen Stücke fiel dorthin, wo der Stein brennt. Olm hat nie herausgefunden, wie man dort hinkommt. Aber auf dem letzten Blatt ist etwas gezeichnet: vier Säulen, vier Lichter, und in der Mitte ein Anker.', a: [
    { k: 'ganker', t: 'Werke einen Weltenanker', h: 'Acht glatte Steine, vier Goldbarren, zwei Weltensplitter und vier Sonnenquarz am Werktisch unter „Magie“.', f: s => !!(s.p.tat[ID.anker] || s.p.tat['bau' + ID.anker]), l: [['quarz_d', 2]] },
    { k: 'gtor', t: 'Öffne den Weg in die Glutwelt', h: 'Stell den Anker auf, baue ringsum vier Säulen und setz auf jede ein Licht. Aus welchen Steinen, entscheidest du. Dann brauchst du noch den Glutschlüssel.', f: s => !!s.w.welten?.glut, l: [['feuertee', 2]] },
    { k: 'greise', t: 'Tritt durch dein Tor', h: 'Eisenwerkzeug und warmes Essen solltest du dabeihaben. Der alte Anker drüben bringt dich jederzeit nach Hause.', f: tat('glut'), l: [['fackel', 16]] },
    { k: 'gwaran', t: 'Reite über einen Lavasee', h: 'Schlackenwarane mögen Schwefel und Feuerblumen. Ist einer zahm, leg ihm einen Sattel an. Lava macht ihm nichts aus.', f: tat('lavaritt'), l: [['glutkristall_d', 1]] },
    { k: 'gwerk', t: 'Schmiede ein Glutwerkzeug', h: 'Gluteisen liegt im Glutstein. Schmilz es ein und verbinde es am Werktisch mit einem Splitterwerkzeug.', f: hat('hacke6', 'axt6', 'schaufel6', 'klinge6'), l: [['glut_b', 1]] },
    { k: 'gseite', t: 'Lies vier Glutseiten', h: 'In den alten Schmieden stehen Lesesteine. Die erste Seite liegt gleich am alten Tor.', ...zahl(s => s.p.buch.g || 0, 4), weg: 1, l: [['glutkristall_d', 2]] },
    { k: 'gboss', t: 'Weck den letzten Schmied', h: 'Folge der beleuchteten Straße vom alten Tor bis zum Krater. Der Amboss am Rand nimmt drei Glutkristalle. Komm ausgeruht und mit vollem Bauch.', f: tat('vulkor'), l: [['festmahl', 2]] }] },
  { n: 'Milas Stück', t: 'Olm hat Mila gewunken, und dann ist ihr Stück Land nach oben geflogen, mit der ganzen Schule darauf. Er hat nie erfahren, wie es ausging.', a: [
    { k: 'hgleit', t: 'Werke einen Gleiter', h: 'Sechs Stöcke, vier Fasern und sechs Wolle oder Fell am Werktisch unter „Werkzeug“. Spring von einem Hügel und tippe in der Luft noch einmal auf Springen.', f: tat('gleiter'), l: [['faser', 6]] },
    { k: 'htor', t: 'Öffne den Weg zu den Himmelsinseln', h: 'Den Himmelsschlüssel machst du am Werktisch unter „Magie“ aus Gold, Azur, Glas und zwei Weltensplittern. Setz ihn an deinem Weltenanker ein.', f: tat('himmel'), l: [['gleiter', 1], ['schilftee', 1]] },
    { k: 'hwind', t: 'Lass dich vom Aufwind tragen', h: 'Auf manchen Inseln bläst eine Windquelle nach oben. Stell dich darauf, oben öffnest du den Gleiter.', f: tat('aufwind'), l: [['daune', 3]] },
    { k: 'hrochen', t: 'Flieg auf einem Wolkenrochen', h: 'Die Rochen kreisen tief über den Wiesen. Halte ihnen Silbersterne hin, fünf Mal, dann gib ihnen einen Sattel. Sie tragen dich auch zu Hause.', f: tat('flugritt'), l: [['windkristall_d', 2]] },
    { k: 'hsturm', t: 'Werke einen Sturmgleiter', h: 'Himmelssilber liegt im Wolkenstein, Windkristall wächst an Graten und Unterseiten. Dazu kommen Wolkendaunen und dein alter Gleiter.', f: hat('gleiter2'), l: [['sternentee', 2]] },
    { k: 'hseite', t: 'Lies vier Seiten von Mila', h: 'In den Ruinen auf den Inseln stehen Lesesteine. Die erste Seite liegt am alten Tor.', ...zahl(s => s.p.buch.h || 0, 4), weg: 1, l: [['sturmperle_d', 1]] },
    { k: 'haurun', t: 'Läute die Sturmglocke', h: 'Folge den Wolkenbrücken vom alten Tor bis zum Sturmhorst. Die Glocke nimmt drei Sturmperlen. Komm ausgeruht und mit vollem Bauch.', f: tat('aurun'), l: [['wolkenkuchen', 2]] }] },
  { n: 'Eigene Sterne', t: 'Ein Stück des Herzens liegt so tief, dass dort eigene Sterne leuchten. In der letzten Nacht trugen sie die Lichter hinunter, schreibt Brandur. Er schreibt nicht, wer als Letzte auf der Treppe war.', a: [
    { k: 'khaken', t: 'Werke einen Kletterhaken', h: 'Drei Eisenbarren, acht Pflanzenfasern und ein Stock am Werktisch. Nimm ihn in die Hand, ziel auf eine Wand oder Decke und tippe auf „Haken“.', f: tat('haken'), l: [['faser', 6]] },
    { k: 'kschluessel', t: 'Werke den Kristallschlüssel', h: 'Am Werktisch unter „Magie“: zwei Goldbarren, sechs Sonnenquarz, zwei Weltensplitter und sechzehn Steine.', f: hat('kristallschluessel'), l: [['schleim', 2]] },
    { k: 'ktor', t: 'Öffne den Weg in die Kristalltiefe', h: 'Setz den Kristallschlüssel an deinem Weltenanker ein. Es ist schummrig dort unten, aber du wirst genug sehen.', f: tat('kristall'), l: [['glimmsuppe', 2]] },
    { k: 'kklang', t: 'Öffne eine Klangkammer', h: 'Vor jeder Kammer steht ein singender Stein. Tippe ihn an, hör zu und schlag die Kristalle in derselben Reihenfolge an. Die Farben leuchten mit, es geht also auch ohne Ton.', f: tat('klangkammer'), l: [['tsplitter_d', 6]] },
    { k: 'kgrab', t: 'Grab dich auf einem Wühlbären durch den Fels', h: 'Wühlbären mögen Glimmpilze. Zähm einen, sattle ihn, steig auf und halte „Graben“ gedrückt.', f: tat('wuehlritt'), l: [['glimmpilz', 8]] },
    { k: 'kseiten', t: 'Lies vier Seiten von Jette', h: 'Sie liegen in den Steigerlagern und in den Klangkammern. Der Wegweiser zeigt dir die nächste.', ...zahl(s => s.p.buch.k || 0, 4), weg: 1, l: [['splitter_d', 2]] },
    { k: 'kmornak', t: 'Weck Mornak und hol das Weltenherz der Tiefe', h: 'Drei Echosteine bringen die große Stimmgabel im Echodom zum Klingen. Wenn sein Rücken leuchtet, schlag den Klangkristall in derselben Farbe an: Das bringt ihn aus dem Takt.', f: tat('mornak'), l: [['splitter_d', 3]] },
  ] },
];
export const AUFGABEN = KAPITEL.flatMap((k, i) => k.a.map(a => ({ ...a, kap: i }))), AUFGABE = Object.fromEntries(AUFGABEN.map(a => [a.k, a]));
// ---- Die Seiten: [wer, Text]. Gefunden werden sie immer in dieser Reihenfolge, egal in welcher Ruine ----
// Aus der Glutwelt. Sie zählen getrennt (p.buch.g)
export const GLUTSEITEN = [
  ['Marte, Lehrling', 'Als das Stück vom Himmel fiel, dachten wir, es sei eine zweite Sonne. Es schlug einen Krater, und seitdem ist hier kein Feuer mehr ausgegangen. Dreißig Schmiede kamen, um es zu sehen. Meister Vulkor war der Erste unten.'],
  ['Marte, Lehrling', 'Er sagt, man kann es wieder ganz machen. Ein Stück Herz ist auch nur ein Werkstück, sagt er, und jedes Werkstück wird fertig, wenn man nicht aufhört. Also hören wir nicht auf. Wir schlafen in Schichten.'],
  ['Hauer Tjelk', 'Die Tiere haben sich schneller daran gewöhnt als wir. Die Warane laufen über die Lava, als wäre es ein Bach. Gib ihnen Schwefel, dann tragen sie dich hinüber. Ich habe so meine Familie ans andere Ufer gebracht. Wir kommen nicht zurück.'],
  ['Marte, Lehrling', 'Heute sind die Letzten gegangen. Ich habe ihn gebeten mitzukommen. Er hat mich gar nicht gesehen. In seiner Brust ist eine Tür, die er selbst geschmiedet hat, und dahinter liegt das Herzstück. Dort ist es am wärmsten, sagt er. Dort wird es nicht kalt.'],
  ['Marte, Lehrling', 'Er ist nicht böse. Er lässt nur nichts los, was noch nicht fertig ist. Nach jedem schweren Schlag muss er die Tür öffnen, sonst verbrennt er von innen. Wer ihm helfen will, muss genau dann da sein.'],
  ['Marte, Lehrling', 'Ich lege diese Seiten in die alten Schmieden. Wer sie findet: Bring drei Kristalle zum Amboss. Er kommt immer, wenn ihm jemand Arbeit bringt. Und wenn es vorbei ist, sag ihm, dass es fertig ist. Das wollte er immer hören.'],
];
// Von den Himmelsinseln, von Mila. Sie zählen getrennt (p.buch.h)
export const HIMMELSEITEN = [
  ['Mila, neun Jahre', 'Wir sind nach oben geflogen. Die ganze Schule und der Hof und der Apfelbaum. Ich habe Olm gewunken bis er ein Punkt war. Frau Edda sagt wir kommen bald wieder runter. Sie hat das Wort bald dreimal gesagt.'],
  ['Mila, zehn Jahre', 'Auf dem Dach war ein Ei, blau mit weißen Wolken drauf. Keiner wollte es haben weil es brummt, genau wie Olms Licht. Ich habe es in meine Mütze gelegt. Heute ist er geschlüpft. Er heißt Aurun und er denkt ich bin seine Mama.'],
  ['Mila, dreizehn', 'Er ist jetzt größer als die Schule. Wenn jemand von der Kante fällt, ist er schneller unten als der Wind und bringt ihn zurück. Seitdem spielen wir wieder Fangen. Frau Edda sagt, sie hat aufgehört, bald zu sagen.'],
  ['Mila, zweiundzwanzig', 'In der Schulglocke steckt ein Stück vom Herzen. Darum fliegen wir. Ich habe sie Aurun um den Hals gehängt, damit sie niemand herausbricht. Gib auf sie acht, habe ich gesagt. Ich hätte sagen sollen, wie lange.'],
  ['Mila, einundsechzig', 'Die anderen sind nach und nach hinuntergesprungen, mit Tüchern und viel Mut. Ich bin geblieben, wegen ihm. Er lässt jetzt niemanden mehr an die Glocke, auch mich nicht. Er ist nicht wild. Er hat nur ein Versprechen gegeben und keiner hat ihm gesagt, dass es vorbei ist.'],
  ['Mila, neunundsechzig, an Olm', 'Falls du noch lebst: Ich habe dich gesehen, damals. Du hast mit beiden Armen gewunken. Morgen gleite ich hinunter und suche dich. Wer das hier findet, läute die Glocke am Sturmhorst und nimm sie ihm ab. Er wird kämpfen. Aber danach, glaube ich, wird er zum ersten Mal einfach nur fliegen.'],
];
// Aus der Kristalltiefe, von Brandurs Tochter. Sie zählen getrennt (p.buch.k)
export const TIEFENSEITEN = [
  ['Jette, neunzehn', 'Ich war die Letzte auf der Treppe, als alles auseinanderging. Ich hatte einen Korb voller Lichter im Arm. Ich bin sehr lange gefallen, und die ganze Zeit war es hell um mich. Komisch, dass ich ausgerechnet das noch weiß.'],
  ['Jette, neunzehn', 'Wir sind elf. Wir haben Lampen, Seile und Streit. Über uns ist Fels, so weit man hört. Man hört hier unten nämlich weit. Gestern hat Harm geniest, und heute kam es aus dem Nachbarstollen zurück, ganz freundlich, wie ein Gruß.'],
  ['Jette, zwanzig', 'Die Kristalle behalten jeden Ton. Wenn man sie anschlägt, geben sie ihn wieder her. Wir verschließen unsere Vorräte jetzt mit Liedern statt mit Schlössern. Ein Schloss kann jeder aufbrechen. Ein Lied muss man sich anhören.'],
  ['Jette, zweiundzwanzig', 'Beim Graben haben wir ein Junges gefunden, blind, kaum größer als ein Brot. Es legt den Kopf schief, wenn ich singe. Ich nenne es Mornak. Es hat alles nachgesummt, bis der ganze Stollen gesungen hat. Zum ersten Mal hat niemand gestritten.'],
  ['Jette, dreißig', 'Der Gang nach oben ist fertig. Mornak passt längst nicht mehr hinein. Ich habe ihm gesagt: Bleib hier und hör zu, bis du mich wieder singen hörst. Er hat die Stirn an meine gelegt. Auf seinem Rücken wachsen Kristalle, und in jedem steckt eines meiner Lieder.'],
  ['Jette, an Vater und Olm', 'Ich habe euch gesucht und nur Wiese gefunden. Jetzt bin ich alt und gehe noch einmal hinunter, so weit ich komme. Falls ich es nicht schaffe: Er greift an, was fremd klingt. Schlagt seine Töne an, dann erinnert er sich. Und Vater, falls du das liest: Ich hatte im Dunkeln nie wieder Angst.'],
];
export const SEITEN = [
  ['Ysa, Glöcknerin', 'Falls jemand das liest: Hier stand eine Stadt. Ich habe ihre Glocke geläutet, morgens und abends, dreißig Jahre lang. Ich schreibe auf, was geschehen ist, und lege jede Seite an einen anderen Ort. Sie sollen nicht alle auf einmal verloren gehen.'],
  ['Ysa, Glöcknerin', 'Unter uns lag das Herz. So nannten wir es, weil es schlug, langsam, einmal am Tag. Es war ein Kristall, groß wie ein Berg, und er hielt das Land zusammen wie eine Hand voller Sand. Niemand hat das damals so gesagt. Wir fanden ihn nur schön.'],
  ['Brandur, Steiger', 'Im Winter, als das Öl ausging, schlug ich das erste Stück heraus. Es war nicht größer als mein Daumen. Es leuchtete die ganze Nacht, und meine Tochter hatte keine Angst mehr im Dunkeln. Ich würde es wieder tun. Das ist das Schlimme daran.'],
  ['Brandur, Steiger', 'Dann wollten die Nachbarn eines. Dann die ganze Straße. Wir waren keine gierigen Leute. Jedes Haus bekam ein Licht, keines mehr. Aber es gab sehr viele Häuser.'],
  ['Olm, neun Jahre', 'Papa sagt ich soll schreiben üben. Heute hat die Glocke von alleine geläutet. Ysa war gar nicht oben. Sie hat gesagt der Turm wackelt. Ich habe ein Licht in meinem Zimmer. Es brummt wenn ich das Ohr dranhalte. Es klingt traurig finde ich.'],
  ['Ysa, Glöcknerin', 'Das Herz schlug nur noch jeden dritten Tag. Ich ging mit der Nachricht von Tür zu Tür. Alle hörten zu, alle nickten. Und alle sagten: Ein einzelnes Licht macht doch keinen Unterschied. Sie hatten recht. Jeder für sich hatte recht.'],
  ['Brandur, Steiger', 'Wir wollten sie zurückbringen. In der letzten Nacht trugen wir die Lichter hinunter, hunderte, in Körben und Schürzen. Aber ein Stein wächst nicht wieder an, nur weil es einem leidtut.'],
  ['Olm, neun Jahre', 'Es war gar nicht laut. Das Land ist einfach auseinander gegangen wie Brot. Unser Haus ist auf einem Stück geblieben und die Schule auf einem anderen. Ich habe Mila gewunken. Ihr Stück ist nach oben geflogen.'],
  ['Brandur, Steiger', 'Nachts kommen kleine Wesen mit Kristallen auf dem Rücken. Ich habe sie lange beobachtet. Sie laufen im Kreis, immer im Kreis. Ich glaube, es sind Splitter, die sich suchen. Sie springen uns an, weil sie in uns etwas Warmes spüren. Die Hohlen aber, das waren unsere Laternenträger.'],
  ['Ysa, Glöcknerin', 'Vier große Stücke des Herzens sind weit fortgeflogen. Eines fiel dorthin, wo der Stein brennt. Eines stieg zu den Inseln am Himmel. Eines liegt so tief, dass dort eigene Sterne leuchten. Und eines versank mit der Hafenstadt im Meer. Ich bin zu alt, um sie zu holen.'],
  ['Olm, jetzt siebzig', 'Ich habe Ysas Seiten gefunden und meine eigenen dazugelegt. Mein Leben lang dachte ich, man müsste das Herz wieder zusammensetzen. Dann zog eine Familie neben mir ein, und dann noch eine. An dem Abend hörte mein altes Licht auf zu brummen. Zum ersten Mal.'],
  ['Olm, jetzt siebzig', 'Ein Herz ist kein Stein. Es ist das, was die Dinge beieinanderhält. Bau ein Dorf. Stell ein Licht in seine Mitte, eines für alle, nicht eines für jeden. Und wenn du so weit bist, dann geh und such die vier. Ich glaube, sie warten darauf, dass jemand sie nach Hause bringt.'],
];
