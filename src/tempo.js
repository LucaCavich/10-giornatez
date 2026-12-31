// Passeggiata nel tempo: la stessa Brescia in cinque anni diversi, senza nemici. Qui i dati e la vita della gente, in src/epoche.js l'aspetto.
import { Sim, DT } from './sim.js?myau3f4y';
import { hash } from './mondo.js?myau3f4y';
import { METRO_VITTORIA, RAMPA } from './piazze-dati.js?myau3f4y';

import { CENTRO, FOTO, SUOLO } from './luoghi.js?myau3f4y';
import { EPOCHE_ZONA } from './zone.js?myau3f4y';
// n = com'era il posto in quell'anno. "libera" = ricostruzione nostra, senza una foto a cui appoggiarsi
export const EPOCHE = [
  { anno: 1849, titolo: 'Vigilia delle Dieci Giornate', filtro: 'sepia(.25) saturate(.9) brightness(.94)', luce: .3, n: {
    capitolium: 'Il tempio di Vespasiano, del 73 d.C., è riemerso con gli scavi del 1823. Le colonne sono tronconi: una sola è rimasta intera.',
    vittoria: 'La piazza non c\'è: al suo posto le case strette del quartiere delle Pescherie. Vicoli e case sono immaginati da noi.', loggia: 'In cima al palazzo c\'è l\'attico del Vanvitelli, messo dopo l\'incendio che nel 1575 distrusse la prima cupola.', duomo: 'La cupola del Duomo nuovo è finita da poco: 1825, dopo più di due secoli di cantiere.' } },
  { anno: 1910, titolo: 'Arriva il tram elettrico', filtro: 'sepia(.6) saturate(.75) brightness(.86) contrast(1.06)', luce: .25, n: {
    capitolium: 'I turisti vengono per la Vittoria alata, trovata qui nel 1826. Le colonne sono ancora spezzate.',
    vittoria: 'Piazzetta delle Pescherie: la fontana, gli alberi e il tram ci sono nelle lastre dell\'Archivio Negri. I vicoli dietro sono immaginati da noi.', loggia: 'Il tram passa davanti al palazzo, come nella cartolina. L\'attico verrà tolto nel 1914.', duomo: 'Come nella guida stampata intorno al 1910: la piazza è quasi quella di oggi.' } },
  { anno: 1932, titolo: 'La piazza nuova', filtro: 'grayscale(.72) sepia(.18) contrast(1.08)', luce: .55, n: {
    capitolium: 'Ancora pochi anni e le colonne saranno rialzate con il mattone, tra il 1935 e il 1938.',
    vittoria: 'Inaugurata il 1° novembre 1932 su progetto di Marcello Piacentini. Per farle posto è stato abbattuto il quartiere. La statua chiara è il «Bigio» di Arturo Dazzi.', loggia: 'L\'attico non c\'è più: al suo posto la cupola di piombo che vedi ancora oggi.', duomo: 'Tram, biciclette e le prime automobili.' } },
  { anno: 1955, titolo: 'La Mille Miglia', filtro: 'saturate(1.28) contrast(1.04) sepia(.1)', luce: .5, n: {
    capitolium: 'Il pronao è stato rialzato tra il 1935 e il 1938: il marmo è romano, il mattone è moderno.',
    vittoria: '30 aprile 1955: le auto della Mille Miglia in piazza, tra due ali di folla. Il Bigio è stato rimosso nell\'ottobre 1945.', loggia: 'La cupola è al suo posto, in piazza girano le utilitarie.', duomo: 'Ci si dà appuntamento qui, sotto la cupola.' } },
  { anno: 2026, titolo: 'Oggi', filtro: '', luce: .4, n: {
    capitolium: 'Marmo romano e mattone moderno. Sotto c\'è un tempio più antico: la porta è accanto ai gradini, a sinistra.',
    vittoria: 'Sotto i piedi hai il parcheggio e accanto la fermata della metro, aperta nel 2013.', loggia: 'Il palazzo è il municipio della città.', duomo: 'Oggi si chiama piazza Paolo VI, dal papa bresciano.' } },
];
export const FRASI = {
  1849: ['Hai sentito? Il Piemonte ha rotto l\'armistizio.', 'Parla piano, che quelli in divisa bianca capiscono più di quel che sembra.', 'In Castello contano i cannoni. Noi contiamo le barricate.', 'C\'è un giovane, lo Speri, che parla a tutti in piazza.', 'Pesce fresco del lago! Di oggi, massimo di ieri.', 'Se suonano le campane a martello, tu corri in Loggia.', 'Io ho nascosto due schioppi sotto la legna. Tu non hai sentito niente.', 'Dieci giorni? Ma no, durerà un pomeriggio.'],
  divisa: ['Circolare! In piazza non si sta fermi in tre.', 'Bella città. Troppe campane.', 'Il generale dice che qui sono tranquilli. Il generale non esce mai.'],
  1910: ['Va da solo, senza cavalli! Mia nonna si fa il segno della croce ogni volta.', 'Quell\'attico sulla Loggia sembra un cappello di un altro.', 'Alle Pescherie si trova tutto, anche quello che non cercavi.', 'In stazione arrivano i forestieri col libretto rosso e chiedono della Vittoria alata.', 'Mio fratello lavora il ferro in Valtrompia. Torna la domenica, nero come il tram.', 'Un bianco e una fetta di formaggella, poi si ragiona.', 'Attento alle rotaie, che ci si incastra il tacco.'],
  1932: ['Fino a poco fa qui c\'erano le Pescherie. Mia zia ci abitava, adesso sta fuori porta.', 'La statua? Noi la chiamiamo il Bigio.', 'Un grattacielo a Brescia. Mio papà non ci vuole salire.', 'Bella è bella. Ma il vicolo dove sono nato non c\'è più.', 'Hanno messo l\'orologio sulla torre: adesso arrivo in ritardo e lo so.', 'Tutto questo marmo d\'estate scotta e d\'inverno si scivola.'],
  1955: ['Quella con il numero sul muso è una Ferrari. Senti che voce.', 'C\'è un inglese, un certo Moss, con la Mercedes. Mah.', 'Brescia, Roma, Brescia. In un giorno. Io a Roma ci ho messo due giorni in treno.', 'Mio figlio ha saltato la scuola. Anche il maestro.', 'Il Bigio? È in un magazzino del Comune, da dieci anni.', 'Stanotte non dorme nessuno, tanto vale stare in piazza.', 'Ho messo via i soldi per la Seicento.'],
  1954: ['Qui si va in bicicletta, e si torna quando fa buio.', 'Mio cugino è entrato in fabbrica. Il campo lo guarda mio padre.', 'La mattina il latte arriva ancora con il carretto.', 'Dicono che costruiranno anche da queste parti. Dicono.', 'La domenica si va in centro col vestito buono.', 'La televisione? Ce l\'hanno al bar. La guardiamo in quaranta.', 'I gelsi? Una volta c\'erano i bachi da seta in ogni cascina.'],
  1975: ['Qui è tutto un cantiere: ogni mese spunta un tetto nuovo.', 'Ho preso la casa a rate. Quando finisco, mio figlio si sposa.', 'Dove adesso c\'è il palazzo andavo a rane.', 'La domenica senza macchine non era mica male.', 'I bambini stanno in strada finché li chiamano dal balcone.', 'La fabbrica fa tre turni. Il quarto lo fa mia moglie, a casa.', 'Il bar ha messo il biliardino. Addio compiti.'],
  2026: ['Un pirlo in piazza e passa tutto.', 'Pota, il parcheggio è pieno anche oggi.', 'La metro è comoda, ma alle otto siamo in troppi.', 'Mia nonna è nata dove adesso c\'è la piazza.', 'Il Bigio? Non parliamone, che facciamo sera.', 'Prima lo spiedo, poi le discussioni.', 'Ma sei un turista? Vai in Castello, si vede tutto.'],
};
// Edifici della mappa nati con la piazza, tra il 1929 e il 1932
export const NUOVI = [56, 62, 68, 642, 643, 644, 645, 1040, 1042, 1043, 1430];
const dentro = (P, x, z) => { let s = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) s = !s; return s; };
const celle = (w, P, f, m = 0) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of P) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); } for (let z = c - m; z <= d + m; z += .75) for (let x = a - m; x <= b + m; x += .75) { const i = w.i(x, z); if (i >= 0 && (m || dentro(P, w.cx(i), w.cz(i)))) f(i); } };
export const nuovi = w => { const n = w.m.edifici.length; return [...NUOVI, n - 2, n - 1]; }; // gli ultimi due sono i pezzi del palazzo 56 (piazze-dati.js)

// Il quartiere delle Pescherie: isolati stretti, due file di case schiena contro schiena, uno slargo in mezzo
// La piazzetta stava su via Dieci Giornate, con fontana, alberi e tram: così si vede nelle lastre dell'Archivio Negri (1911-1914). Il punto esatto è una stima.
export const SLARGO = [-105, 56];
export function pescherie(w) {
  const C = Math.cos(.124), S = Math.sin(.124), M = (u, v, k) => { u += 2.6 * Math.sin(v * .055 + k * 1.7); return [-165 + u * C - v * S, 80 + u * S + v * C]; }, o = [], occ = new Set(); let n = 0;
  for (let k = -3; k <= 3; k++) for (let v = -98 + hash(k + 40) * 12; v < 92;) {
    const lungo = 24 + hash(++n * 7) * 14, u0 = k * 20.6 - 8.1; for (const lato of [-1, 1]) for (let q = v; q < v + lungo - 4;) {
      const l = Math.min(5.4 + hash(++n * 13) * 3.8, v + lungo - q), um = u0 + 8.1, uf = um + lato * (7.6 + hash(n * 3) * .8), P = [M(um, q, k), M(uf, q, k), M(uf, q + l, k), M(um, q + l, k)], cx = (P[0][0] + P[2][0]) / 2, cz = (P[0][1] + P[2][1]) / 2; q += l;
      if (Math.hypot(cx - SLARGO[0], cz - SLARGO[1]) < 18 || P.some(p => p[0] > -99)) continue; let ok = true; celle(w, P, i => { if (w.g[i] || occ.has(i)) ok = false; }, 2.4); if (!ok) continue;
      o.push({ p: P, lato, h: hash(n * 23) < .05 ? 22 + hash(n) * 3 : 10 + hash(n * 17) * 8.5, n, capo: [q - l === v, q >= v + lungo - 4.01] });
    }
    v += lungo + 4.2;
  }
  const pieno = (x, z) => occ.has(w.i(x, z)); for (const h of o) celle(w, h.p, i => occ.add(i)); // lati scoperti: dietro, inizio, fine
  for (const h of o) { const [A, B, C, D] = h.p, cx = (A[0] + C[0]) / 2, cz = (A[1] + C[1]) / 2; h.nudi = [[D, A], [A, B], [C, D]].map(([a, b]) => { const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, L = Math.hypot(x - cx, z - cz); return !pieno(x + (x - cx) / L * 1.7, z + (z - cz) / L * 1.7); }); }
  return o;
}

export class Passeggiata extends Sim {
  constructor(w, o) {
    super(w, o); this.passeggio = true; this.zona = !!w.m.zona; this.epoche = this.zona ? EPOCHE_ZONA : EPOCHE; this.casse = []; this.code = []; this.reliquie = []; this.sos = null; this.civ = []; this.nemici = []; for (const r of this.rioni) r.preso = true; this.g.turista = true; this.g.vite = 1; this.gente = []; this.mezzi = []; this.visti = new Set(); this.eventi.length = 0;
    const k = o.posto || 'loggia', p = o.punto, y = o.anno || 1910, ie = this.epoche.reduce((b, e, i) => Math.abs(e.anno - y) < Math.abs(this.epoche[b].anno - y) ? i : b, 0), va = q => p ? this.metti(...this.strada(p), q) : this.vai(k, q); va(false); this.epoca(ie); va(true);
  }
  // cambio d'anno: si rifà la griglia, poi la gente
  epoca(i) {
    i = Math.max(0, Math.min(this.epoche.length - 1, i)); if (i === this.ie) return; const w = this.w, E = this.epoche[i], a = E.anno; this.ie = i; this.E = E; w.ripristina(); w.tolti = null; w.case = [];
    if (this.zona) { this.epocaZona(a); return; }
    if (a < 2000) { for (const m of [METRO_VITTORIA, RAMPA]) { const dx = (m.b[0] - m.a[0]), dz = m.b[1] - m.a[1], L = Math.hypot(dx, dz); for (let t = -2; t <= L + 2; t += .7) for (let s = -m.l / 2 - 2; s <= m.l / 2 + 2; s += .7) { const c = w.i(m.a[0] + dx / L * t - dz / L * s, m.a[1] + dz / L * t + dx / L * s); if (c >= 0 && w.g[c] !== 1) w.cambia(c, 0); } }
      for (const q of w.auto) for (let z = -2.7; z <= 2.7; z += .9) for (let x = -2.7; x <= 2.7; x += .9) { const c = w.i(q.x + x, q.z + z); if (c >= 0 && w.g[c] === 3) w.cambia(c, 0); } }
    if (a < 1929) {
      w.tolti = new Set(nuovi(w)); for (const n of w.tolti) celle(w, w.m.edifici[n].p, c => { if (w.g[c]) w.cambia(c, 0); }); // via i palazzi del 1932
      for (let v = -40; v < 62; v += 1) for (let u = -40; u < 42; u += 1) { const c = w.i(-165 + u - v * .124, 95 + v + u * .124); if (c >= 0 && w.g[c] > 1) w.cambia(c, 0); }
      for (const h of w.case = pescherie(w)) celle(w, h.p, c => w.cambia(c, 1));
    }
    this.arredi = arredi(a, w); for (const q of this.arredi) if (q.r) for (let z = -q.r; z <= q.r; z += .7) for (let x = -(q.l || q.r); x <= (q.l || q.r); x += .7) { const C = Math.cos(q.a || 0), S = Math.sin(q.a || 0), c = w.i(q.x + x * C - z * S, q.z + x * S + z * C); if (c >= 0 && !w.g[c]) w.cambia(c, 3); }
    const g = this.g, c = w.vicino(g.x, g.z, 80); if (!w.libero(g.x, g.z) && c >= 0) { g.x = w.cx(c); g.z = w.cz(c); } this.popola(); this.ev('epoca', { i });
  }
  // Fuori dal centro: via le case che allora non c'erano, e le auto di oggi
  epocaZona(a) {
    const w = this.w; this.tolte = []; for (const s of w.m.fissi || []) if (a < s.dal) celle(w, s.p, c => { if (w.g[c] === 1) w.cambia(c, 0); }); for (const s of w.m.stadio?.solidi || []) if (a < w.m.stadio.anno || (s.nuovo && a < 2000)) celle(w, s.p, c => { if (w.g[c] === 1) w.cambia(c, 0); }); { w.m.edifici.forEach((e, n) => { if (a < 1960 ? !e.c54 : e.persa || (a < 2000 && !e.c75)) { this.tolte.push(n); celle(w, e.p, c => { if (w.g[c] === 1) w.cambia(c, 0); }); } });
      if (a < 2000) for (const q of w.auto) for (let z = -2.7; z <= 2.7; z += .9) for (let x = -2.7; x <= 2.7; x += .9) { const c = w.i(q.x + x, q.z + z); if (c >= 0 && w.g[c] === 3) w.cambia(c, 0); } }
    const R = ['#9fc4b8', '#e9e2cc', '#7d99b5', '#c9b68a', '#a3392f', '#d8d4c8', '#5f7f5a']; this.arredi = []; if (a < 2000) w.auto.forEach((q, n) => { if (hash(n * 17) < (a < 1960 ? .05 : .4) && this.arredi.length < 34 && w.libero(q.x, q.z)) this.arredi.push({ tipo: 'auto50', x: q.x, z: q.z, a: q.a - Math.PI / 2, r: 1, l: 1.8, col: R[n % 7] }); });
    for (const q of this.arredi) for (let z = -1; z <= 1; z += .7) for (let x = -1.8; x <= 1.8; x += .7) { const C = Math.cos(q.a), S = Math.sin(q.a), c = w.i(q.x + x * C - z * S, q.z + x * S + z * C); if (c >= 0 && !w.g[c]) w.cambia(c, 3); }
    const g = this.g, c = w.vicino(g.x, g.z, 80); if (!w.libero(g.x, g.z) && c >= 0) { g.x = w.cx(c); g.z = w.cz(c); } this.popola(); this.ev('epoca', { i: this.ie });
  }
  uso(x, z) { const u = this.w.m.usi?.find(u => { let s = false; for (const P of u.r) if (dentro(P, x, z)) s = !s; return s; }); return u ? u.c : null; }
  conta() { if (this.conto) return this.conto; const E = this.w.m.edifici.filter(e => e.h > 4 && !e.persa); return this.conto = { n: E.length, cascine: Math.round(this.w.m.edifici.filter(e => e.persa).length / 3), c54: E.filter(e => e.c54).length, c75: E.filter(e => e.c75).length }; }
  // Il punto di strada più vicino, con lo sguardo lungo la via: si arriva sempre in un posto da cui si vede qualcosa
  strada(p) {
    if (p.qui) return [p.x, p.z, p.a];
    let b = null, bd = 130; const T = p.via && this.w.m.strade.some(s => s.n === p.via); for (const s of this.w.m.strade) if (T ? s.n === p.via : !/service|footway|steps|motorway|trunk/.test(s.c)) for (let i = 0; i + 1 < s.p.length; i++) { const [x0, z0] = s.p[i], dx = s.p[i + 1][0] - x0, dz = s.p[i + 1][1] - z0, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p.x - x0) * dx + (p.z - z0) * dz) / L)), x = x0 + dx * t, z = z0 + dz * t, d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; b = [x, z, Math.atan2(dx, dz)]; } }
    return b ? [b[0], b[1], p.a || b[2]] : [p.x, p.z, p.a || 0];
  }
  metti(x, z, a, avvisa = true) { const c = this.w.vicino(x, z, 40), g = this.g; g.x = this.w.cx(c); g.z = this.w.cz(c); g.a = a; if (avvisa) { this.popola(); this.ev('posto', { a }); } }
  vai(k, avvisa = true) { const p = CENTRO[k], S = k === 'vittoria' && this.w.case?.length ? [SLARGO[0] + 13, SLARGO[1] + 7] : [p.sx, p.sz], c = this.w.vicino(...S, 40), g = this.g, A = S[0] === p.sx ? p.a : -1.9; g.x = this.w.cx(c); g.z = this.w.cz(c); g.a = A; if (avvisa) { this.popola(); this.ev('posto', { k, a: A }); } }
  foto(i) { const f = FOTO[i], e = this.epoche.findIndex(e => e.anno === f.anno); if (!f.p) { this.epoca(e); return; } const c = this.w.vicino(f.p[0], f.p[1], 20), g = this.g; g.x = this.w.cx(c); g.z = this.w.cz(c); this.epoca(e); this.popola(); this.ev('posto', { a: f.p[2] }); }
  qui() { if (this.zona) return this.w.m.k || null; const g = this.g; let k = null, d = 105; for (const [n, p] of Object.entries(CENTRO)) { const V = n === 'vittoria' && this.w.case?.length, D = V ? Math.min(Math.hypot(p.x + 20 - g.x, p.z - 15 - g.z), Math.hypot(SLARGO[0] - g.x, SLARGO[1] - g.z)) : Math.hypot(p.x - g.x, p.z - g.z); if (D < d) { d = D; k = n; } } return k; }

  // ---------- la gente ----------
  popola() {
    const w = this.w, a = this.E.anno; this.gente = []; this.mezzi = []; let n = 0; const metti = (x, z, st, x2 = {}) => { const e = { x, z, a: this.rnd() * 6.28, v: 0, st, t: this.rnd() * 5, k: Math.floor(this.rnd() * 100), s: .94 + this.rnd() * .12, f: this.rnd() * 6, n: n++, ...x2 }; this.gente.push(e); return e; };
    for (const q of this.arredi) for (const p of q.gente || []) { const C = Math.cos(q.a || 0), S = Math.sin(q.a || 0); metti(q.x + p[0] * C - p[1] * S, q.z + p[0] * S + p[1] * C, 'fermo', { a: p[2] + -(q.a || 0), ...p[3] }); }
    const M = this.zona ? (a < 1960 ? 16 : 30) : 74; for (let i = 0; i < M; i++) { const p = this.punto(6, 60); if (p) metti(p[0], p[1], 'cammina', { ragazzo: i % 9 === 0, divisa: a === 1849 && i % 8 === 1 }); }
    for (let i = 0; i < (this.zona ? 4 : 11); i++) { const p = this.punto(5, 45); if (!p) continue; const A = this.rnd() * 6.28, m = 2 + (this.rnd() < .4); for (let j = 0; j < m; j++) { const b = A + j * 6.2832 / m, x = p[0] + Math.sin(b) * .75, z = p[1] + Math.cos(b) * .75; if (w.libero(x, z)) metti(x, z, 'parla', { a: b + Math.PI }); } }
    const giro = !this.zona && PERCORSI[a]; if (giro) for (const [k, q] of giro.entries()) this.mezzi.push({ ...q, i: 0, x: q.p[0][0], z: q.p[0][1], a: Math.atan2(q.p[1][0] - q.p[0][0], q.p[1][1] - q.p[0][1]), v: 0, sosta: k, s: q.da || 0, verso: 1 });
  }
  punto(r0, r1) { const g = this.g, w = this.w; for (let k = 0; k < 14; k++) { const a = this.rnd() * 6.28, d = r0 + this.rnd() * (r1 - r0), x = g.x + Math.sin(a) * d, z = g.z + Math.cos(a) * d; if (w.libero(x, z) && w.libero(x + 1.5, z) && w.libero(x, z + 1.5)) return [x, z]; } return null; }
  prossima(e) { // un tratto dritto e libero, di preferenza davanti a sé
    const w = this.w; let best = null, bv = -9; for (let k = 0; k < 9; k++) { const a = e.a + (this.rnd() - .5) * (k < 6 ? 2 : 6.28); let d = 0; while (d < 26 && w.libero(e.x + Math.sin(a) * (d + 1.6), e.z + Math.cos(a) * (d + 1.6))) d += .8; const v = d - Math.abs(Math.sin((a - e.a) / 2)) * 9 + this.rnd() * 5; if (d > 1.5 && v > bv) { bv = v; best = [e.x + Math.sin(a) * d * (.5 + this.rnd() * .45), e.z + Math.cos(a) * d * (.5 + this.rnd() * .45)]; } } return best;
  }
  passoGente(dt) {
    const g = this.g; for (const e of this.gente) {
      const gx = g.x - e.x, gz = g.z - e.z, D = Math.hypot(gx, gz); if (e.st === 'cammina' && D > 68) { const p = this.punto(38, 58); if (p) { [e.x, e.z] = p; e.ox = undefined; e.m = null; } continue; }
      e.t -= dt; let va = 0, A = e.a; if (e.saluta > 0) { e.saluta -= dt; A = Math.atan2(gx, gz); }
      else if (e.st === 'cammina') { if (!e.m && e.t < 0) { e.m = this.prossima(e); e.t = 1; } if (e.m) { const x = e.m[0] - e.x, z = e.m[1] - e.z, d = Math.hypot(x, z); if (d < .6) { e.m = null; e.t = this.rnd() < .25 ? 2 + this.rnd() * 5 : .1; } else { A = Math.atan2(x, z); va = e.ragazzo ? 3.3 : 1 + (e.k % 7) * .09; } } }
      const da = Math.atan2(Math.sin(A - e.a), Math.cos(A - e.a)); e.a += da * Math.min(1, dt * 6); if (D < 1.1 && D > .01 && e.st === 'cammina') { e.x -= gx / D * dt * 1.5; e.z -= gz / D * dt * 1.5; }
      if (va) { const x = e.x, z = e.z; this.muovi(e, Math.sin(e.a) * va * dt, Math.cos(e.a) * va * dt); if (Math.hypot(e.x - x, e.z - z) < va * dt * .3) { e.m = null; e.t = .2; } } e.v = va; e.f += va * dt * 1.7;
    }
  }
  // Tram e automobili: avanti e indietro (o in tondo) su un percorso fisso, si fermano se c'è qualcuno davanti
  passoMezzi(dt) {
    for (const m of this.mezzi) {
      if ((m.sosta -= dt) > 0) { m.v = Math.max(0, m.v - dt * 4); continue; } const P = m.p, L = m.L ??= P.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0), fx = Math.sin(m.a) * m.verso, fz = Math.cos(m.a) * m.verso, avanti = [this.g, ...this.gente].some(e => { const x = e.x - m.x, z = e.z - m.z, d = x * fx + z * fz; return d > 0 && d < m.lungo / 2 + 3.2 && Math.abs(x * fz - z * fx) < 1.7; });
      m.v += ((avanti ? 0 : m.vmax) - m.v) * Math.min(1, dt * (avanti ? 5 : .9)); m.s += m.v * dt * m.verso; if (m.s >= L || m.s <= 0) { m.s = Math.max(0, Math.min(L, m.s)); m.verso *= -1; m.sosta = 7; m.v = 0; if (m.s === 0 || m.s === L) this.ev('campana', { x: m.x, z: m.z, tipo: m.tipo }); }
      let t = m.s; for (let i = 0; i + 1 < P.length; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (t <= l || i + 2 === P.length) { m.x = P[i][0] + (P[i + 1][0] - P[i][0]) * t / l; m.z = P[i][1] + (P[i + 1][1] - P[i][1]) * t / l; const A = Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); m.a += Math.atan2(Math.sin(A - m.a), Math.cos(A - m.a)) * Math.min(1, dt * 2.5); break; } t -= l; }
    }
  }
  vicino() { const g = this.g; let b = null, d = 2.9; for (const e of this.gente) { const x = e.x - g.x, z = e.z - g.z, D = Math.hypot(x, z); if (D < d && Math.cos(Math.atan2(x, z) - g.a) > .55) { d = D; b = e; } } return b; }
  parla() { const e = this.vicino(); if (!e) return null; const F = FRASI[e.divisa ? 'divisa' : this.E.anno]; e.q = ((e.q ?? e.k) + 1) % F.length; e.saluta = 5; this.ev('parla', { t: F[e.q], e }); return F[e.q]; }
  passo() {
    const dt = DT, g = this.g, I = g.inp; if (this.fase !== 'gioco') return; this.t += dt; let L = Math.hypot(I.mx, I.mz); const v = I.scatto ? 7.4 : 3.9; g.vx = L > .01 ? I.mx / L * v : 0; g.vz = L > .01 ? I.mz / L * v : 0; if (L > .01) { for (const e of this.gente) { const x = e.x - (g.x + g.vx * dt), z = e.z - (g.z + g.vz * dt); if (e.st !== 'cammina' && x * x + z * z < .3) { g.vx = g.vz = 0; break; } } this.muovi(g, g.vx * dt, g.vz * dt); }
    g.a = Math.atan2(I.ax - g.x, I.az - g.z); if (I.azione && !this.prem) this.parla(); this.prem = I.azione; this.passoGente(dt); this.passoMezzi(dt);
  }
  costruisci() {} progetto() { return null; } postoDifesa() { return { x: 0, z: 0 }; } partenza() { return null; } mete() { return []; } fermata() { return null; } evoca() {} usaDote() {} bomba() {} viaggia() { return false; } ordine() {} manda() {}
}
const PERCORSI = {
  1910: [{ tipo: 'tram', vmax: 5, lungo: 8, p: [[-88, 60], [-87, 40], [-83, 24], [-78, 9], [-75, -5], [-78, -22], [-80, -37], [-81, -54], [-88, -69], [-101, -76], [-120, -81.5], [-138, -86.5], [-149, -91.5]], da: 60 }],
  1932: [{ tipo: 'tram', vmax: 5, lungo: 8, p: [[-88, 60], [-87, 40], [-83, 24], [-78, 9], [-75, -5], [-78, -22], [-80, -37], [-81, -54], [-88, -69], [-101, -76], [-120, -81.5], [-138, -86.5], [-149, -91.5]], da: 90 }, { tipo: 'auto30', vmax: 6, lungo: 4, p: [[-153, 140], [-146, 82], [-149, 60], [-160, 50], [-190, 46]] }],
  1955: [{ tipo: 'auto50', vmax: 6, lungo: 3.4, p: [[-88, -45], [-90, -78], [-138, -87], [-150, -92]] }],
};
// Banchi, carretti, automobili ferme: r = ingombro, gente = [dx, dz, direzione, extra] attorno
function arredi(a, w) {
  const o = [], met = (tipo, x, z, A = 0, x2 = {}) => { if (w.libero(x, z)) o.push({ tipo, x, z, a: A, ...x2 }); }, v = (dx, dz, d, e) => [dx, dz, d, e];
  if (a < 1920) {
    const B = { r: .8, l: 1.5, gente: [v(0, -1.5, 0, { oste: 1 }), v(.5, 1.7, Math.PI)] };
    for (const [i, [x, z]] of [[-128, -60], [-121, -59], [-114, -58], [-126, -68], [-119, -67], [-112, -66]].entries()) met('banco', x, z, .15 + (i > 2 ? Math.PI : 0), { ...B, k: i });
    for (const [i, [x, z]] of [[-21, 30], [-22, 38], [-23, 46], [-24, 54]].entries()) met('banco', x, z, 1.45, { ...B, k: i + 3 }); for (const [i, [x, z]] of [[-115, 50], [-114, 57], [-113, 64], [-103, 46], [-99, 67]].entries()) met('pesce', x, z, i > 2 ? (i > 3 ? Math.PI : 0) : -1.57, { ...B, k: i });
    met('carretto', -140, -72, .6, { r: 1.1, l: 1.6 }); met('carretto', -14, 66, 2, { r: 1.1, l: 1.6 }); met('carretto', -97, 50, 1, { r: 1.1, l: 1.6 }); o.push({ tipo: 'fontana', x: SLARGO[0], z: SLARGO[1], a: .1, r: 2.6 }); for (const [x, z] of [[-110, 61], [-99, 60], [-110, 49], [-101, 50]]) o.push({ tipo: 'albero', x, z, a: 0, r: .5 }); if (a === 1910) for (const [x, z] of [[-138, -58], [-134, -57.5]]) met('carrozza', x, z, .15, { r: 1.1, l: 2 });
  } else if (a === 1932) { for (const [x, z, A] of [[-160, 74, 1.4], [-157, 90, 1.45], [-92, -58, .15], [-20, 22, 1.5]]) met('auto30', x, z, A, { r: 1.1, l: 2.2, col: '#1d1f22' }); for (const [i, [x, z]] of [[-126, -62], [-119, -61], [-24, 60]].entries()) met('banco', x, z, .15, { r: .8, l: 1.5, k: i, gente: [v(0, -1.5, 0, { oste: 1 }), v(.5, 1.7, Math.PI)] }); }
  else if (a === 1955) {
    const C = Math.cos(.124), S = Math.sin(.124), M = (u, q) => [-165 + u * C - q * S, 104 + u * S + q * C], R = ['#b3161a', '#b81c1c', '#a61418', '#7fa8c9', '#b3161a', '#c9ced2', '#b81c1c', '#a61418', '#2c5c3a', '#b3161a']; let k = 0;
    for (let i = 0; i < 5; i++) for (const u of [-2.6, 2.6]) { const [x, z] = M(u, -20 + i * 9); met('corsa', x, z, 1.571 + .124, { r: 1, l: 2.1, col: R[k++], num: 500 + k * 13, gente: k % 2 ? [v(-.2, 1.5, Math.PI, { tuta: 1 })] : [] }); }
    for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const [x, z] = M(s * 9, -22 + i * 11), G = []; for (let j = 0; j < 9; j++) for (let f = 0; f < 2; f++) if (hash(i * 97 + j * 13 + f * 7 + s) < .82) G.push(v(-4.8 + j * 1.15 + hash(j + f * 31 + i) * .3, .95 + f * .95 + hash(j * 5 + f) * .3, Math.PI)); met('transenna', x, z, s > 0 ? -1.571 + .124 : 1.571 + .124, { r: .3, l: 5.3, k: i, gente: G }); } }
    { const [x, z] = M(0, -30); met('arco', x, z, .124); } for (const [i, [x, z]] of [[-92, -60], [-97, -53], [-24, 26], [-26, 60]].entries()) met('auto50', x, z, i < 2 ? .15 : 1.45, { r: 1, l: 1.8, col: ['#9fc4b8', '#e9e2cc', '#7d99b5', '#c9b68a'][i] });
  }
  return o;
}
