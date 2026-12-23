// Simulazione completa della partita. Non conosce la grafica: gira uguale nel browser e nei test.
import { Campo } from './mondo.js';
import { CIVILI, FURIA, PRESIDIO, REGISTA, SOS, BANDE, ARMI, BARRICATE, PREMI, DIFFICOLTA, PERSONAGGI, PIATTI, TEMPO_SCELTA, MAX_NEMICI } from './regole.js';
import { SCENARI } from './scenari.js';

export const DT = 1 / 30;
const H2 = 3; // lato (m) delle caselle usate per cercare i vicini

export class Sim {
  constructor(mondo, { difficolta = 'insorto', personaggio = 'juan', seme = 1, scenario = 'giornate' } = {}) {
    this.w = mondo; mondo.barr.fill(0);
    const sc = this.sc = SCENARI[scenario]; this.idS = scenario; this.diff = { ...DIFFICOLTA[difficolta], persi: Math.round(DIFFICOLTA[difficolta].persi * sc.persi) }; this.meta = sc.obiettivo?.[difficolta] || 0; this.idDiff = difficolta; this.idP = personaggio; this.p = PERSONAGGI[personaggio]; this.s = seme >>> 0 || 1;
    this.t = 0; this.tg = 0; this.giorno = 0; this.fase = 'gioco'; this.eventi = []; this.uid = 1;
    this.ris = { materiali: 130, munizioni: 110, memoria: 26 };
    const p = this.p;
    this.mod = { danno: p.danno, v: p.v, fiato: p.fiato, barr: 1, munizioni: p.rendita, materiali: p.rendita, memoria: p.rendita * (p.memoria || 1), alleati: 1, bande: 0, sciabola: 1, piatti: 0, cibo: p.cibo };
    this.stat = { uccisi: 0, barricate: 0, bande: 0, punti: 0, morti: 0, boss: 0, piatti: 0, salvi: 0, persi: 0, sos: 0, serie: 0, doni: 0, macchine: 0 };
    this.rioni = mondo.rioni.map(r => { const L = r.id === 'loggia' || (sc.modo === 'ritirata' && r.id !== 'castello'), M = r.id === 'loggia' ? 1500 : 850; return { ...r, preso: L, visto: L, hp: L ? M : 0, max: M, alzata: 0, colpito: -99, vic: r.v.split(' '), presidio: false, tPres: 0, ostili: 0 }; });
    // quanti rioni separano ognuno dalla Loggia: più lontano = presidio più forte
    this.rioni[0].d = 0; for (const q = [this.rioni[0]]; q.length;) { const r = q.shift(); for (const v of r.vic) { const o = this.rione(v); if (o.d === undefined) { o.d = r.d + 1; q.push(o); } } }
    this.uscite = mondo.uscite.map(u => ({ ...u, r: this.rione(u.rione), salvi: 0, campo: null })); this.cLog = new Campo(mondo); this.cLog.avvia([this.rioni[0].c]).passo();
    this.civ = []; this.sos = null; this.tSos = SOS.primo; this.finito = 0; this.calma = 0; this.casCiv = new Map();
    const L = this.rioni[0], c = mondo.vicino(L.x + 3, L.z + 3);
    this.g = { x: mondo.cx(c), z: mondo.cz(c), a: 0, hp: p.hp, max: p.hp, fiato: 6, arma: 0, cd: 0, cdS: 0, cdB: 0, cdV: 0, cdD: 0, dote: 0, brio: 0, forza: 0, vite: this.diff.vite, morto: 0, colpito: -99, inv: 0, vx: 0, vz: 0, serie: 0, tSerie: 0, furia: 0, cdP: 0 };
    this.inp = { mx: 0, mz: 0, ax: 0, az: 1, fuoco: false, sciabola: false, scatto: false, azione: false, smonta: false };
    this.nemici = []; this.alleati = []; this.bande = []; this.barricate = []; this.idBarr = 0; this.bombe = []; this.granate = []; this.casse = []; this.code = [];
    this.cNem = new Campo(mondo); this.cGio = new Campo(mondo); this.tGio = 0;
    this.rifaiNem(); this.cNem.passo(); this.aggiornaGio(); this.casella = new Map();
    for (let i = 0; i < sc.civili; i++) this.civile(L.x, L.z, 27, this.rioni[0]);
    if (sc.modo === 'ritirata') { for (const r of this.rioni) if (r.preso && r !== L) for (let i = 0; i < 8; i++) this.civile(r.x, r.z, 9, r); for (const u of this.uscite) { u.campo = new Campo(mondo); u.campo.avvia([u.c]); } }
    if (sc.modo === 'asino') this.asino = { x: this.g.x + 2, z: this.g.z + 2, a: 0, v: 0, hp: 420, max: 420, stato: 'cammina', t: 0, brio: 0, casa: null, campo: new Campo(mondo), verso: new Campo(mondo), tc: 0, colpito: -99 };
    this.iniziaGiorno();
  }
  rione(id) { return this.rioni.find(r => r.id === id); }
  inFronte(r) { return !r.preso && r.vic.some(v => this.rione(v).preso); }
  rnd() { this.s = (Math.imul(this.s, 1664525) + 1013904223) >>> 0; return this.s / 4294967296; }
  ev(t, d) { this.eventi.push({ t, ...d }); }
  no(msg) { this.ev('no', { msg }); return null; }
  get G() { return this.sc.giornate[this.giorno]; }
  presi() { return this.rioni.filter(r => r.preso); }
  maxBande() { return 2 + Math.floor(this.presi().length / 2) + this.mod.bande; }
  contaBande() { return this.bande.filter(b => b.tipo.id !== this.sc.eroe.id && !b.guardia).length; }
  cura(q) { this.g.hp = Math.min(this.g.max, this.g.hp + q); }
  rifaiNem() { this.sporco = false; this.cNem.avvia(this.presi().map(r => r.c), { costoBarr: 60 }); }
  aggiornaGio() { this.cGio.avvia([this.w.i(this.g.x, this.g.z)], { costoBarr: 25, max: 48 }).passo(); }

  // ---------- giornate ----------
  iniziaGiorno() {
    const G = this.G; this.tg = 0; this.code = [];
    let b = G.orda * this.diff.orda; const tipi = Object.entries(G.mix), tot = tipi.reduce((s, x) => s + x[1], 0), lista = [];
    while (b > 0) {
      let r = this.rnd() * tot, tipo = tipi[0][0];
      for (const [k, v] of tipi) if ((r -= v) <= 0) { tipo = k; break; }
      lista.push(tipo); b -= this.sc.nemici[tipo].budget;
    }
    // l'orda arriva in 6 ondate ravvicinate, le ultime più grosse
    for (const tipo of lista) {
      const o = Math.min(5, Math.floor(Math.pow(this.rnd(), .85) * 6)), p = G.porte[(o + Math.floor(this.rnd() * 2)) % G.porte.length];
      this.code.push({ t: 3 + o * 12.5 + this.rnd() * 8, tipo, porta: p });
    }
    if (G.boss) this.code.push({ t: 22, tipo: G.boss[0], porta: G.boss[1] });
    this.code.sort((a, b) => a.t - b.t);
    this.casse = this.casse.filter(c => c.sos); this.finito = 0;
    this.spargi(5, (k) => ({ tipo: ['materiali', 'munizioni', 'memoria'][k % 3], q: k % 3 === 2 ? 16 : 45 + this.giorno * 6 }), 60, 330);
    this.spargi(3 + this.mod.piatti, () => ({ tipo: 'piatto', piatto: Math.floor(this.rnd() * PIATTI.length) }), 35, 260);
    if (G.esca) {
      const p = this.w.porte.find(p => p.id === 'torrelunga');
      for (let k = 0; k < 4; k++) { const c = this.w.vicino(p.x - 30 + k * 7, p.z + (k % 2) * 8); this.casse.push({ x: this.w.cx(c), z: this.w.cz(c), tipo: k % 2 ? 'munizioni' : 'materiali', q: 130, esca: 1 }); }
    }
    if (G.speri) this.arrivaSperi();
    if (G.uscita) for (const u of this.uscite) { const oggi = u.rione === G.uscita; u.posti = oggi ? u.salvi + 24 : u.salvi; u.pieno = !oggi; u.oggi = oggi; }
    if (G.macchine) this.montaMacchine(G.macchine);
    if (this.asino) this.spargi(4, () => ({ tipo: 'fieno' }), 30, 210);
    this.tBomba = 5; this.ev('giorno', { n: this.giorno });
  }
  spargi(n, fab, da, a) {
    const cal = this.w.calpestabili, L = this.rioni[0];
    for (let k = 0, m = 0; k < 6000 && m < n; k++) {
      const c = cal[Math.floor(this.rnd() * cal.length)], x = this.w.cx(c), z = this.w.cz(c), d = Math.hypot(x - L.x, z - L.z);
      if (d < da || d > a || !this.w.via[c] || this.casse.some(q => Math.hypot(q.x - x, q.z - z) < 55)) continue;
      this.casse.push({ x, z, ...fab(m) }); m++;
    }
  }
  arrivaSperi() {
    const r = this.rioni.find(r => r.id === 'speri');
    const b = { id: this.uid++, tipo: { ...BANDE[0], id: this.sc.eroe.id, nome: this.sc.eroe.nome, n: 1, hp: 620, v: 7.5, danno: 55, cad: .5, portata: 2.4 }, x: r.x, z: r.z, segui: false, campo: null };
    this.bande.push(b); this.nasci(b, r); this.manda(b, r.x, r.z); this.ev('speri', { x: r.x, z: r.z, nome: this.sc.eroe.nome });
  }
  fineGiorno(prima) {
    if (prima) { const k = Math.ceil((this.sc.durata - this.tg) / 3); this.ris.materiali += k; this.ris.munizioni += k; this.stat.punti += k * 5; this.ev('ordine', { msg: `Orda respinta in anticipo: +${k} materiali e munizioni` }); }
    this.stat.punti += 250 + this.presi().length * 60; this.cura(40);
    if (this.giorno === this.sc.giornate.length - 1) { return this.epilogo(); }
    const p = [...PREMI], s = [];
    while (s.length < 3) s.push(p.splice(Math.floor(this.rnd() * p.length), 1)[0]);
    this.scelte = s; this.tScelta = TEMPO_SCELTA; this.fase = 'scelta'; this.ev('scelta', {});
  }
  // Fine dell'ultima giornata: si vince, a meno che lo scenario non chiedesse altro
  epilogo() {
    const fatti = this.sc.modo === 'asino' ? this.stat.doni : this.stat.salvi; if (this.meta && fatti < this.meta) return this.persa(this.sc.fallita(fatti)); this.vittoria();
  }
  vittoria() { if (this.fase === 'vittoria') return; this.fase = 'vittoria'; this.stat.punti += 3000 + this.civ.length * 20; this.ev('fine', { ok: true }); }
  // Mangani: fermi in strada con la loro scorta, tirano sulla città finché non li smonti
  montaMacchine(n) {
    const w = this.w, L = this.rioni[0], cal = w.calpestabili; let m = this.macchine().length;
    for (let k = 0; k < 9000 && m < n + 1 && n > 0; k++) {
      const c = cal[Math.floor(this.rnd() * cal.length)], x = w.cx(c), z = w.cz(c), d = Math.hypot(x - L.x, z - L.z), q = this.cLog.dist(c); if (d < 75 || d > 190 || q > 330 || !w.via[c]) continue;
      if (Math.hypot(x - this.g.x, z - this.g.z) < 45 || this.presi().some(r => Math.hypot(r.x - x, r.z - z) < 40) || this.nemici.some(o => o.tipo === 'mangano' && Math.hypot(o.x - x, o.z - z) < 80)) continue;
      const M = this.crea('mangano', x, z, this.sc.nemici.mangano.hp * (.7 + this.diff.orda * .5)); M.base = M; M.cd = 3 + this.rnd() * 5; m++; n--;
      for (let i = 0, t = Math.round(3 + this.giorno * .8); i < t; i++) { const a = i / t * 6.28, G = this.crea(i % 3 === 2 ? 'cacciatore' : 'fante', x + Math.cos(a) * 5, z + Math.sin(a) * 5, this.sc.nemici.fante.hp * (1 + this.giorno * .045)); G.base = M; }
    }
  }
  macchine() { return this.nemici.filter(n => n.tipo === 'mangano' && n.hp > 0); }
  tiraMangano(n, dt) {
    if ((n.cd -= dt) > 0) return; n.cd = 6.5 / Math.sqrt(this.diff.orda + .2); n.att = 1; const g = this.g, d = Math.hypot(g.x - n.x, g.z - n.z), r = this.rnd(), p = this.presi(), fol = this.civ.filter(c => c.stato !== 'assediati'), b = this.barricate;
    const q = d < 95 && d > 9 && !g.morto && r < .5 ? g : r < .7 && b.length ? b[Math.floor(this.rnd() * b.length)] : r < .85 && fol.length ? fol[Math.floor(this.rnd() * fol.length)] : p[Math.floor(this.rnd() * p.length)];
    this.bombe.push({ x: q.x + (this.rnd() - .5) * 8, z: q.z + (this.rnd() - .5) * 8, t: 2.4, r: 4.6, rione: p.includes(q) ? q : null }); this.ev('mangano', { x: n.x, z: n.z });
  }
  // ---------- l'asinello ----------
  nuovaCasa() {
    const A = this.asino, w = this.w, cal = w.calpestabili, L = this.rioni[0]; A.casa = null;
    for (let k = 0; k < 900; k++) {
      const c = cal[Math.floor(this.rnd() * cal.length)], x = w.cx(c), z = w.cz(c), d = Math.hypot(x - A.x, z - A.z); if (d < 70 || d > 150 || !w.via[c] || Math.hypot(x - L.x, z - L.z) > 230 || this.cLog.dist(c) > 330 || (A.fatte || []).some(q => Math.hypot(q.x - x, q.z - z) < 45)) continue;
      A.casa = { x, z, c }; A.campo.avvia([c], { costoBarr: 4 }); return;
    }
  }
  colpisciAsino(d) {
    const A = this.asino; if (A.stato === 'fuga') return; A.hp -= d * this.diff.danno; A.colpito = this.t; if (A.hp > 0) return;
    A.stato = 'fuga'; A.t = 9; A.casa = null; this.ev('asinoKo', { x: A.x, z: A.z });
  }
  passoAsino(dt) {
    const A = this.asino, g = this.g, w = this.w; if (!A) return; A.v = A.vx = A.vz = 0; A.brio = Math.max(0, A.brio - dt);
    if (A.stato === 'fuga') { if ((A.t -= dt) <= 0) { const c = this.rioni[0].c; A.x = w.cx(c); A.z = w.cz(c); A.hp = A.max; A.stato = 'cammina'; this.ev('ordine', { msg: "L'asinello è di nuovo in Loggia, pronto a partire" }); } return; }
    if ((A.tc -= dt) <= 0) { A.tc = .5; A.verso.avvia([w.i(A.x, A.z)], { costoBarr: 25, max: 150 }).passo(); } // l'odore del fieno: l'orda segue lui, non la Loggia
    if (!A.casa) this.nuovaCasa(); if (!A.casa) return; if (A.campo.lav) A.campo.passo(60000);
    if (Math.hypot(A.casa.x - A.x, A.casa.z - A.z) < 3.2) {
      A.stato = 'consegna'; if ((A.t += dt) < 2.4) return; A.t = 0; A.stato = 'cammina'; (A.fatte ??= []).push(A.casa); this.stat.doni++; this.stat.punti += 250; this.cura(25); A.hp = Math.min(A.max, A.hp + 70);
      this.ris.memoria += 10; this.ris.materiali += 25; this.ris.munizioni += 35; this.ev('dono', { x: A.casa.x, z: A.casa.z, n: this.stat.doni }); A.casa = null;
      if (this.stat.doni >= 13) { this.stat.punti += Math.round((this.sc.giornate.length - this.giorno) * this.sc.durata - this.tg) * 10; this.vittoria(); } return;
    }
    A.t = 0; const vic = !g.morto && Math.hypot(g.x - A.x, g.z - A.z) < 17; let min = false; this.attorno(A.x, A.z, n => { if (Math.hypot(n.x - A.x, n.z - A.z) < 3.4) min = true; });
    if (min) { A.stato = 'fermo'; return; } A.stato = 'cammina'; const v = (vic ? 5.6 : 2) * (A.brio ? 1.45 : 1), blocco = this.segui(A, A.campo, v), x = A.x, z = A.z;
    this.muovi(A, A.vx * dt * (blocco ? .5 : 1), A.vz * dt * (blocco ? .5 : 1)); A.v = Math.hypot(A.x - x, A.z - z) / dt; if (A.v > .3) A.a = Math.atan2(A.vx, A.vz);
  }
  scegli(i) { if (this.fase !== 'scelta' || !this.scelte[i]) return; this.scelte[i].f(this); this.fase = 'gioco'; this.giorno++; this.iniziaGiorno(); }

  // ---------- comandi ----------
  // Prova più orientamenti vicini a dove guardi e sceglie quello che chiude la via con meno materiale
  progetto(x = this.g.x + Math.sin(this.g.a) * 2.8, z = this.g.z + Math.cos(this.g.a) * 2.8, ang = this.g.a) {
    const w = this.w; let best = null;
    if (!w.libero(x, z)) return null;
    for (let k = -4; k <= 4; k++) {
      const a = ang + k * Math.PI / 16, dx = Math.cos(a), dz = -Math.sin(a), l = [0, 0];
      for (const [q, s] of [[0, 1], [1, -1]]) while (l[q] < 14 && w.libero(x + dx * s * l[q], z + dz * s * l[q])) l[q] += .5;
      const len = l[0] + l[1], chiusa = l[0] < 14 && l[1] < 14, v = len + Math.abs(k) * .5 + (chiusa ? 0 : 30);
      if (!best || v < best.v) best = { v, len, chiusa, x: x + dx * (l[0] - l[1]) / 2, z: z + dz * (l[0] - l[1]) / 2, dx, dz };
    }
    const celle = new Set();
    for (let s = -best.len / 2 - .6; s <= best.len / 2 + .6; s += .4) for (const o of [-.75, 0, .75]) {
      const c = w.i(best.x + best.dx * s - best.dz * o, best.z + best.dz * s + best.dx * o);
      if (c >= 0 && !w.g[c]) celle.add(c);
    }
    best.celle = [...celle]; best.costo = Math.ceil((4 + best.len * BARRICATE[1].costo) * this.p.costi);
    best.occupata = best.celle.some(c => w.barr[c]); best.lontana = !this.presi().some(r => Math.hypot(r.x - x, r.z - z) < 190);
    best.ok = best.chiusa && !best.occupata && !best.lontana && this.ris.materiali >= best.costo;
    return best;
  }
  costruisci(...a) {
    if (this.g.morto || this.fase !== 'gioco') return null;
    const p = this.progetto(...a);
    if (!p?.ok) return this.no(!p ? "Qui non c'è spazio" : !p.chiusa ? 'Troppo largo: serve una via' : p.occupata ? "C'è già una barricata" : p.lontana ? 'Troppo lontano dai tuoi rioni' : `Servono ${p.costo} materiali`);
    this.ris.materiali -= p.costo; const hp = BARRICATE[1].hp * this.mod.barr;
    const b = { id: ++this.idBarr, x: p.x, z: p.z, dx: p.dx, dz: p.dz, len: p.len, celle: p.celle, liv: 1, hp, max: hp, costo: p.costo, colpita: -99 };
    for (const c of b.celle) this.w.barr[c] = b.id;
    this.barricate.push(b); this.sporco = true; this.stat.barricate++; this.ev('barricata', { b }); return b;
  }
  togliBarr(b, rotta) {
    const i = this.barricate.indexOf(b); if (i < 0) return;
    for (const c of b.celle) this.w.barr[c] = 0;
    this.barricate.splice(i, 1); this.sporco = true; this.ev(rotta ? 'crollo' : 'smonta', { x: b.x, z: b.z, id: b.id });
  }
  distBarr(b, x, z) { const s = Math.max(-b.len / 2, Math.min(b.len / 2, (x - b.x) * b.dx + (z - b.z) * b.dz)); return Math.hypot(x - b.x - b.dx * s, z - b.z - b.dz * s); }
  barrVicina(x, z, r) { let best = null, bd = r; for (const b of this.barricate) { const d = this.distBarr(b, x, z); if (d < bd) { bd = d; best = b; } } return best; }
  rioneVicino(r = 7) { const { x, z } = this.g; let b = null, bd = r; for (const q of this.rioni) { const d = Math.hypot(q.x - x, q.z - z); if (d < bd) { bd = d; b = q; } } return b; }
  evoca(k) {
    const T = BANDE[k], g = this.g, moneta = T.paga || 'memoria';
    if (g.morto || this.fase !== 'gioco') return null;
    const r = this.rioni.find(r => r.preso && Math.hypot(r.x - g.x, r.z - g.z) < 22);
    if (!r) return this.no(T.civili ? 'I volontari si arruolano vicino a una tua bandiera' : 'I bresciani si svegliano solo vicino a una tua bandiera');
    if (this.contaBande() >= this.maxBande()) return this.no('Troppe bande: libera altri rioni');
    if (this.ris[moneta] < T.costo) return this.no(`Servono ${T.costo} ${moneta}`);
    if (T.civili) {
      const c = this.civ.filter(c => c.stato === 'attesa' && c.r === r).slice(0, T.civili); if (c.length < T.civili) return this.no('Qui non ci sono abbastanza civili da armare');
      this.civ = this.civ.filter(x => !c.includes(x));
    }
    this.ris[moneta] -= T.costo; const b = { id: this.uid++, tipo: T, x: g.x, z: g.z, segui: true, campo: null };
    this.bande.push(b); this.nasci(b, r); this.stat.bande++; this.ev('evoca', { x: r.x, z: r.z, nome: T.nome }); return b;
  }
  nasci(b, r) {
    for (let i = 0; i < b.tipo.n; i++) {
      const c = this.w.vicino(r.x + (this.rnd() - .5) * 6, r.z + (this.rnd() - .5) * 6), hp = b.tipo.hp * this.mod.alleati;
      this.alleati.push({ id: this.uid++, x: this.w.cx(c), z: this.w.cz(c), a: 0, hp, max: hp, b, i, cd: 0, v: 0, att: 0, sorge: 1, vx: 0, vz: 0 });
    }
  }
  // F: chi ti segue si ferma di guardia; altrimenti la banda più vicina si unisce a te
  ordina() {
    const g = this.g, seg = this.bande.filter(b => b.segui);
    if (seg.length) { seg.forEach(b => this.manda(b, g.x, g.z)); this.ev('ordine', { msg: 'Tenete qui!' }); return; }
    let best = null, bd = 26;
    for (const a of this.alleati) { const d = Math.hypot(a.x - g.x, a.z - g.z); if (d < bd) { bd = d; best = a.b; } }
    if (best) { best.segui = true; this.ev('ordine', { msg: `${best.tipo.nome}: con me!` }); } else this.no('Nessuna banda qui vicino');
  }
  manda(b, x, z) { b.segui = false; b.x = x; b.z = z; b.campo ??= new Campo(this.w); b.campo.avvia([this.w.vicino(x, z)], { costoBarr: 4 }); }
  bomba() {
    const g = this.g; if (g.morto || g.cdB > 0 || this.fase !== 'gioco') return; if (this.ris.munizioni < 14) { this.no('Servono 14 munizioni'); return; }
    this.ris.munizioni -= 14; g.cdB = 1.1; const d = Math.min(17, Math.hypot(this.inp.ax - g.x, this.inp.az - g.z));
    this.granate.push({ x0: g.x, z0: g.z, x: g.x + Math.sin(g.a) * d, z: g.z + Math.cos(g.a) * d, t: 0, T: .3 + d * .03 }); this.ev('lancio', {});
  }
  // La dote speciale del personaggio
  usaDote() {
    const g = this.g, D = this.p.dote; if (g.morto || this.fase !== 'gioco') return; if (g.cdD > 0) { this.no(`${D.nome}: ancora ${Math.ceil(g.cdD)} s`); return; }
    g.cdD = D.attesa; this.ev('dote', { nome: D.nome, id: this.idP, x: g.x, z: g.z });
    if (this.idP === 'juan') { g.dote = 4; g.inv = Math.max(g.inv, .8); }
    else if (this.idP === 'cidneo') { for (const b of this.barricate) b.hp = Math.min(b.max, b.hp + b.max * .5); for (const r of this.presi()) r.hp = Math.min(r.max, r.hp + r.max * .5); }
    else if (this.idP === 'faustino') { g.dote = 5; g.inv = 5; }
    else { g.dote = 7; this.cura(60); for (const a of this.alleati) if (Math.hypot(a.x - g.x, a.z - g.z) < 25) a.hp = a.max; }
  }
  // Brescia sotterranea: tra due rioni tuoi si viaggia nei canali coperti
  viaggia(id) {
    const g = this.g, qui = this.rioneVicino(9), la = this.rioni.find(r => r.id === id);
    if (g.morto || !la?.preso || !qui?.preso || qui === la) { this.no('Si scende nei canali solo da bandiera a bandiera'); return false; }
    if (g.cdV > 0) { this.no(`Canali allagati ancora per ${Math.ceil(g.cdV)} s`); return false; }
    g.cdV = 14; g.inv = 1.2; const c = this.w.vicino(la.x + 2, la.z + 2); g.x = this.w.cx(c); g.z = this.w.cz(c); this.tGio = 0;
    for (const a of this.alleati) if (a.b.segui && Math.hypot(a.x - qui.x, a.z - qui.z) < 25) { a.x = g.x; a.z = g.z; }
    this.ev('viaggio', { x: g.x, z: g.z }); return true;
  }

  // ---------- danni ----------
  esplodi(x, z, r, dn, dg, db) {
    this.ev('botto', { x, z, r });
    for (const n of this.nemici) { const d = Math.hypot(n.x - x, n.z - z); if (d < r + n.r) this.ferisci(n, dn * (1 - .5 * d / (r + n.r)), x, z, 3); }
    if (dg) { if (Math.hypot(this.g.x - x, this.g.z - z) < r) this.colpisci(dg); for (const c of this.civ) if (c.stato !== 'assediati' && Math.hypot(c.x - x, c.z - z) < r) this.ferisciCiv(c, dg * .8); for (const a of this.alleati) if (Math.hypot(a.x - x, a.z - z) < r) a.hp -= dg; }
    if (db) for (const b of [...this.barricate]) if (this.distBarr(b, x, z) < r) this.colpisciBarr(b, db);
  }
  ferisci(n, d, x, z, spinta = .5) {
    if (n.hp <= 0 || d <= 0) return; const T = this.sc.nemici[n.tipo]; if (n.tipo === 'mangano') spinta = 0; n.hp -= d; n.colpito = this.t; n.ira = 4;
    const k = Math.hypot(n.x - x, n.z - z) || 1, f = Math.min(1.2, spinta / (n.r * 2)) * (T.boss ? .1 : 1); this.muovi(n, (n.x - x) / k * f, (n.z - z) / k * f);
    if (n.base) for (const o of this.nemici) if (o.base === n.base && Math.hypot(o.x - n.x, o.z - n.z) < 18) o.ira = Math.max(o.ira, 5); // chi è di guardia dà l'allarme
    if (n.hp > 0) return;
    const g = this.g; if (!g.morto && Math.hypot(n.x - g.x, n.z - g.z) < 30) {
      g.serie++; g.tSerie = FURIA.finestra; this.stat.serie = Math.max(this.stat.serie, g.serie); this.stat.punti += Math.min(20, g.serie);
      if (g.serie % FURIA.serie === 0) { g.furia = FURIA.durata; this.ev('furia', { x: g.x, z: g.z }); }
    }
    this.stat.uccisi++; this.stat.punti += T.punti; this.ris.memoria += T.budget * .2 * this.mod.memoria;
    if (n.tipo === 'mangano') { this.stat.macchine++; this.ris.materiali += 45; this.ris.munizioni += 45; this.ev('manganoRotto', { x: n.x, z: n.z, n: this.macchine().length }); for (const o of this.nemici) if (o.base === n) o.base = null; }
    if (T.boss) { this.stat.boss++; this.ris.memoria += 40; this.ris.materiali += 150; }
    if (this.rnd() < .1) { const m = this.rnd() < .5; this.ris[m ? 'materiali' : 'munizioni'] += m ? 6 : 8; }
    this.ev('morte', { x: n.x, z: n.z, a: n.a, tipo: n.tipo }); if (T.scoppia) this.esplodi(n.x, n.z, T.scoppia * .8, 45, 0, 20);
  }
  colpisci(d) {
    const g = this.g; if (g.morto || g.inv > 0) return; g.hp -= d * this.diff.danno; g.colpito = this.t; this.ev('ferito', {});
    if (g.hp > 0) return;
    g.vite--; this.stat.morti++; g.morto = 5; g.hp = 0; g.dote = g.brio = g.forza = g.furia = g.serie = 0; for (const k in this.ris) this.ris[k] = Math.floor(this.ris[k] * .75);
    this.ev('caduto', { x: g.x, z: g.z }); if (g.vite <= 0) this.persa("Sei caduto per l'ultima volta.");
  }
  colpisciBarr(b, d) { b.hp -= d; b.colpita = this.t; if (b.hp <= 0) this.togliBarr(b, true); }
  colpisciRione(r, d) {
    if (!r.preso) return; r.hp -= d * this.diff.danno * (this.asino ? .3 : 1); r.colpito = this.t; if (r.hp > 0) return;
    r.hp = 0; if (r.id === 'loggia') { this.persa('La Loggia è caduta.'); return; }
    r.preso = false; r.alzata = 0; r.presidio = false; r.tPres = this.t + 14; this.sporco = true; this.ev('perso', { nome: r.nome, x: r.x, z: r.z });
  }
  persa(perche) { if (this.fase === 'sconfitta' || this.fase === 'vittoria') return; if (this.sc.modo === 'ritirata' && this.stat.salvi >= this.meta) return this.vittoria(); this.fase = 'sconfitta'; this.perche = perche; this.ev('fine', { ok: false }); }
  sparo(x, z, a, portata, danno, spinta) { // colpo istantaneo: si ferma sul primo nemico o muro
    let hit = null, L = portata; const sx = Math.sin(a), sz = Math.cos(a);
    for (let d = .4; d < portata; d += .6) {
      const X = x + sx * d, Z = z + sz * d, c = this.w.i(X, Z), q = c < 0 ? 1 : this.w.g[c];
      if (q === 1 || q === 2 || q === 5) { L = d; break; }
      this.attorno(X, Z, n => { if (!hit && n.hp > 0 && (n.x - X) ** 2 + (n.z - Z) ** 2 < (n.r + .38) ** 2) hit = n; });
      if (hit) { L = d; break; }
    }
    if (hit) this.ferisci(hit, danno, x, z, spinta);
    return [x + sx * L, z + sz * L, !!hit];
  }
  attorno(x, z, f, griglia = this.casella) { const a = Math.floor(x / H2), b = Math.floor(z / H2); for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) { const l = griglia.get(i * 4096 + j); if (l) for (const n of l) f(n); } }
  muovi(e, dx, dz) { const w = this.w; if (w.libero(e.x + dx, e.z)) e.x += dx; if (w.libero(e.x, e.z + dz)) e.z += dz; }
  segui(e, campo, v) { // direzione lungo il campo di flusso; ritorna la barricata che blocca, se c'è
    const c = this.w.i(e.x, e.z), n = campo.prossima(c); if (n < 0) return 0;
    const X = this.w.cx(n) - e.x, Z = this.w.cz(n) - e.z, L = Math.hypot(X, Z) || 1; e.vx = X / L * v; e.vz = Z / L * v;
    return this.w.barr[c] ? 0 : this.w.barr[n];
  }
  verso(e, x, z, v) { const d = Math.hypot(x - e.x, z - e.z) || 1; e.vx = (x - e.x) / d * v; e.vz = (z - e.z) / d * v; }

  // ---------- un passo di simulazione ----------
  passo() {
    const dt = DT;
    if (this.fase === 'scelta') { this.tScelta -= dt; if (this.tScelta <= 0) this.scegli(0); return; }
    if (this.fase !== 'gioco') return;
    this.t += dt; this.tg += dt;
    if (this.sporco && !this.cNem.lav) this.rifaiNem();
    this.cNem.passo(70000);
    if ((this.tGio -= dt) <= 0) { this.tGio = .3; this.aggiornaGio(); }
    while (this.code.length && this.code[0].t <= this.tg && this.nemici.length < MAX_NEMICI) this.arriva(this.code.shift());
    for (const [G, L] of [[this.casella, this.nemici], [this.casCiv, this.civ]]) { G.clear(); for (const n of L) { if (n.stato === 'assediati') continue; const k = Math.floor(n.x / H2) * 4096 + Math.floor(n.z / H2), l = G.get(k); l ? l.push(n) : G.set(k, [n]); } }
    this.passoGiocatore(dt); this.passoNemici(dt); this.passoAlleati(dt); this.passoCivili(dt); this.passoAsino(dt); if (this.fase !== 'gioco') return; this.passoSos(dt); this.regista(dt); this.passoBombe(dt); this.passoRioni(dt);
    this.nemici = this.nemici.filter(n => n.hp > 0);
    const vivi = this.alleati.filter(a => a.hp > 0);
    if (vivi.length < this.alleati.length) { for (const a of this.alleati) if (a.hp <= 0) this.ev('alleatoMorto', { x: a.x, z: a.z }); this.alleati = vivi; this.bande = this.bande.filter(b => vivi.some(a => a.b === b)); }
    if (this.fase !== 'gioco') return;
    // orda finita: niente attese, si passa al giorno dopo
    if (this.tg > this.sc.alba && !this.code.length && !this.nemici.some(n => !n.base) && (this.finito += dt) > 2.5) return this.fineGiorno(true);
    if (this.tg >= this.sc.durata) this.fineGiorno();
  }
  // Le colonne partono dal rione occupato più vicino alla porta storica: così il fronte è sempre a due passi
  puntoArrivo(porta) {
    const g = this.g, presi = this.presi(), P = this.w.porte, p = P.find(p => p.id === (porta === 'soccorso' && this.rione('castello').preso ? 'pusterla' : porta)), l = [...this.rioni.filter(r => this.inFronte(r)), p];
    let best = p, bv = 1e9;
    for (const q of l) { const casa = Math.min(...presi.map(r => Math.hypot(r.x - q.x, r.z - q.z))), v = Math.hypot(q.x - p.x, q.z - p.z) * .6 + casa + (Math.hypot(q.x - g.x, q.z - g.z) < 32 ? 400 : 0); if (v < bv) { bv = v; best = q; } }
    return best;
  }
  crea(tipo, x, z, hp, ira = 0) {
    const c = this.w.vicino(x, z);
    this.nemici.push({ id: this.uid++, tipo, x: this.w.cx(c), z: this.w.cz(c), a: 0, hp, max: hp, r: this.sc.nemici[tipo].r, cd: this.rnd(), vx: 0, vz: 0, v: 0, att: 0, colpito: -99, ira, mira: 0, k: this.rnd(), base: null }); return this.nemici.at(-1);
  }
  arriva({ tipo, porta }) {
    const T = this.sc.nemici[tipo], p = this.puntoArrivo(porta);
    this.crea(tipo, p.x + (this.rnd() - .5) * 14, p.z + (this.rnd() - .5) * 14, T.hp * (1 + this.giorno * .045) * (T.boss ? Math.sqrt(this.diff.orda) : 1));
    if (T.boss) this.ev('boss', { nome: T.nome, porta: p.nome });
  }
  passoGiocatore(dt) {
    const g = this.g, I = this.inp, w = this.w;
    for (const k of ['cd', 'cdS', 'cdB', 'cdV', 'cdD', 'cdP', 'inv', 'dote', 'brio', 'forza', 'furia', 'tSerie']) g[k] = Math.max(0, g[k] - dt); if (!g.tSerie) g.serie = 0;
    this.azione = null;
    if (g.morto > 0) {
      if ((g.morto -= dt) <= 0) { g.morto = 0; g.hp = g.max; g.inv = 3; const L = this.rioni[0], c = w.vicino(L.x + 3, L.z + 3); g.x = w.cx(c); g.z = w.cz(c); this.ev('rinasci', {}); }
      return;
    }
    g.a = Math.atan2(I.ax - g.x, I.az - g.z);
    const ole = this.idP === 'juan' && g.dote > 0, m = Math.hypot(I.mx, I.mz), corre = m > 0 && ((I.scatto && !g.senzaFiato) || ole);
    if (g.fiato <= 0) g.senzaFiato = true; if (g.fiato > 2) g.senzaFiato = false;
    g.fiato = Math.max(0, Math.min(8 + this.mod.fiato, g.fiato + (corre && !g.brio && !ole ? -dt : dt * 1.3)));
    const v = (ole ? 21 : corre ? 14.5 : 9) * this.mod.v * (g.furia ? 1.18 : 1) * (w.barr[w.i(g.x, g.z)] ? .4 : 1) * (I.azione ? .35 : 1);
    g.vx = m ? I.mx / m * v : 0; g.vz = m ? I.mz / m * v : 0;
    for (let k = 0; k < 2; k++) this.muovi(g, g.vx * dt / 2, g.vz * dt / 2);
    if (ole) this.attorno(g.x, g.z, n => { if (Math.hypot(n.x - g.x, n.z - g.z) < 1.9) this.ferisci(n, 240 * dt, g.x, g.z, 1.5); });
    if (this.idP === 'faustino' && g.dote > 0) for (const n of this.nemici) if (Math.hypot(n.x - g.x, n.z - g.z) < 11) this.ferisci(n, 62 * dt, g.x, g.z, .06);
    const A = ARMI[g.arma], dan = this.mod.danno * (g.forza ? 1.35 : 1) * (g.furia ? 1.5 : 1), prezzo = g.furia ? 0 : A.costo;
    if (I.fuoco && g.cd <= 0 && !I.azione) {
      if (this.ris.munizioni < prezzo) { g.arma = 0; this.no('Munizioni finite: pistola'); }
      else {
        this.ris.munizioni -= prezzo; g.cd = A.cad * (this.idP === 'golosone' && g.dote > 0 ? .5 : 1); const tr = [];
        for (let k = 0; k < A.colpi; k++) tr.push(this.sparo(g.x, g.z, g.a + (this.rnd() - .5) * 2 * A.disp, A.portata, A.danno * dan, A.colpi > 1 ? .5 : .3));
        this.ev('sparo', { x: g.x, z: g.z, a: g.a, arma: g.arma, tr });
      }
    }
    if (I.sciabola && g.cdS <= 0) {
      g.cdS = .42; const R = 2.7 * (this.mod.sciabola > 1 ? 1.25 : 1); this.ev('fendente', { x: g.x, z: g.z, a: g.a });
      this.attorno(g.x, g.z, n => { const d = Math.hypot(n.x - g.x, n.z - g.z), q = Math.atan2(n.x - g.x, n.z - g.z) - g.a; if (d < R + n.r && (Math.cos(q) > .4 || d < .9)) this.ferisci(n, 42 * this.mod.sciabola * dan, g.x, g.z, 1.3); });
    }
    const rv = this.rioneVicino(), bar = this.barrVicina(g.x, g.z, 3.2);
    if (rv && !rv.preso) this.azione = { tipo: this.inFronte(rv) ? 'libera' : 'lontano', r: rv, k: rv.alzata / 2 };
    else if (rv && rv.hp < rv.max - 5) this.azione = { tipo: 'ripara', b: rv };
    else if (bar && bar.hp < bar.max - 1) this.azione = { tipo: 'ripara', b: bar };
    else if (bar && bar.liv < 3) this.azione = { tipo: 'migliora', b: bar, costo: Math.ceil((4 + bar.len * BARRICATE[bar.liv + 1].costo) * this.p.costi), k: (bar.lavoro || 0) / 1.1 };
    const az = this.azione;
    if (I.azione && az) {
      if (az.costo > this.ris.materiali) { if (this.t > (this.tNo || 0)) { this.tNo = this.t + 1; this.no(`Servono ${az.costo} materiali`); } }
      else if (az.tipo === 'libera' || az.tipo === 'lontano') { /* si libera restando sul posto: vedi passoRioni */ }
      else if (az.tipo === 'migliora') { if ((bar.lavoro = (bar.lavoro || 0) + dt) >= 1.1) { this.ris.materiali -= az.costo; bar.costo += az.costo; bar.liv++; bar.max = bar.hp = BARRICATE[bar.liv].hp * this.mod.barr; bar.lavoro = 0; this.ev('barricata', { b: bar }); } }
      else { const q = Math.min(110 * dt, this.ris.materiali * 14 / this.p.costi); this.ris.materiali -= q / 14 * this.p.costi; az.b.hp = Math.min(az.b.max, az.b.hp + q); }
    } else if (bar) bar.lavoro = 0;
    if (I.smonta) {
      if (g.smonta >= 0 && (g.smonta += dt) > .9) {
        g.smonta = -1;
        if (bar) { this.ris.materiali += Math.floor(bar.costo * .6 * bar.hp / bar.max); this.togliBarr(bar); }
        else if (rv?.preso && rv.id !== 'loggia') { rv.preso = false; rv.hp = 0; rv.presidio = false; rv.tPres = this.t + 10; this.ris.materiali += 15; this.sporco = true; this.ev('ritirata', { nome: rv.nome }); }
      }
    } else g.smonta = 0;
    this.casse = this.casse.filter(c => {
      if (Math.hypot(c.x - g.x, c.z - g.z) > 2.4) return true;
      if (c.tipo === 'piatto') { const p = PIATTI[c.piatto]; p.f(this, this.mod.cibo); this.stat.piatti++; this.ev('piatto', { x: c.x, z: c.z, msg: `${p.nome}: ${p.desc}` }); }
      else if (c.tipo === 'fieno') { const A = this.asino; A.hp = Math.min(A.max, A.hp + 190); A.brio = 9; this.ev('cassa', { x: c.x, z: c.z, msg: "Fieno per l'asinello: più forte e più svelto" }); }
      else if (c.tipo === 'carro') { this.ris.materiali += c.q; this.ris.munizioni += c.q; this.stat.sos++; this.ev('cassa', { x: c.x, z: c.z, msg: `Carro preso: +${c.q} materiali e munizioni` }); }
      else { this.ris[c.tipo] += c.q; this.ev('cassa', { x: c.x, z: c.z, msg: `+${c.q} ${c.tipo}` }); }
      return false;
    });
    if (this.sos?.cassa && !this.casse.includes(this.sos.cassa)) this.sos = null;
    const casa = this.rioni.some(r => r.preso && Math.hypot(r.x - g.x, r.z - g.z) < 12), fermo = this.t - g.colpito;
    if (casa && fermo > 3) this.cura(7 * dt); else if (fermo > 7) this.cura(1.5 * dt);
  }
  passoNemici(dt) {
    const g = this.g, w = this.w, capi = this.nemici.filter(n => n.tipo === 'ufficiale' || n.tipo === 'haynau');
    const As = this.asino?.stato !== 'fuga' ? this.asino : null;
    for (const n of [...this.nemici]) {
      if (n.hp <= 0) continue; if (n.tipo === 'mangano') { n.v = 0; n.att = Math.max(0, n.att - dt * .8); this.tiraMangano(n, dt); continue; }
      const T = this.sc.nemici[n.tipo]; n.cd -= dt; n.att = Math.max(0, n.att - dt * 3); n.ira -= dt; n.vx = n.vz = 0;
      const dg = g.morto ? 1e9 : Math.hypot(g.x - n.x, g.z - n.z), c = w.i(n.x, n.z), dBand = this.cNem.dist(c);
      const mult = capi.some(u => u !== n && (u.x - n.x) ** 2 + (u.z - n.z) ** 2 < 150) ? 1.35 : 1;
      // lontano da tutto le colonne marciano più svelte, così l'orda arriva nella giornata giusta
      const v = T.v * mult * (dBand > 90 && dg > 45 ? 2.3 : 1) * (n.tipo === 'haynau' && n.hp < n.max * .5 ? 1.35 : 1);
      let al = null, da = 4.2;
      for (const a of this.alleati) { const X = a.x - n.x, Z = a.z - n.z; if (X * X + Z * Z < da * da && a.hp > 0) { da = Math.hypot(X, Z); al = a; } }
      let cv = null; if (!al) this.attorno(n.x, n.z, o => { const d = Math.hypot(o.x - n.x, o.z - n.z); if (d < da) { da = d; al = cv = o; } }, this.casCiv);
      if (As && !al) { const d = Math.hypot(As.x - n.x, As.z - n.z); if (d < 13 && d < dg + 5 && (d < 3 || w.vista(n.x, n.z, As.x, As.z))) { da = d; al = cv = As; } }
      if (n.base) { // di guardia: si muove solo se ti vede, se lo colpiscono o se passa qualcuno
        if (dg < 21 && (dg < 9 || w.vista(n.x, n.z, g.x, g.z))) n.ira = 6;
        if (n.ira <= 0 && !al) { n.v = 0; n.a += Math.sin(this.t * .7 + n.k * 9) * dt * .6; continue; }
        if (Math.hypot(n.x - n.base.x, n.z - n.base.z) > 50) n.base = null;
      }
      if (T.tiro && dg < T.tiro + 2 && (n.mira > 0 || (n.cd <= 0 && dg < T.tiro && w.vista(n.x, n.z, g.x, g.z)))) {
        if (!(n.mira > 0)) { n.mira = .75; n.mx = g.x; n.mz = g.z; this.ev('mira', { x: n.x, z: n.z, X: g.x, Z: g.z }); }
        n.a = Math.atan2(n.mx - n.x, n.mz - n.z); n.v = 0;
        if ((n.mira -= dt) <= 0) { n.mira = 0; n.cd = 2.3; n.att = 1; this.ev('schioppo', { x: n.x, z: n.z, X: n.mx, Z: n.mz }); if (Math.hypot(g.x - n.mx, g.z - n.mz) < 1.3) this.colpisci(T.danno); }
        continue;
      }
      let blocco = 0, colpo = null;
      if (al && da < n.r + 1.2) colpo = () => { if (cv && cv === As) this.colpisciAsino(T.danno * mult); else if (cv) this.ferisciCiv(cv, T.danno * mult); else al.hp -= T.danno * mult; };
      else if (dg < n.r + 1.15) colpo = () => this.colpisci(T.danno);
      else if (al && (da < dg || al === As)) { this.verso(n, al.x, al.z, v); blocco = this.barrDavanti(n); }
      else if (dg < 60 && this.cGio.dist(c) < (n.ira > 0 ? 45 : 15)) { if (dg < 3 && w.vista(n.x, n.z, g.x, g.z)) { this.verso(n, g.x, g.z, v); blocco = this.barrDavanti(n); } else blocco = this.segui(n, this.cGio, v); }
      else if (As && !n.base && As.verso.d && As.verso.dist(c) < 145) blocco = this.segui(n, As.verso, v);
      else {
        const r = dBand < 3.2 && this.rioni.find(r => r.preso && Math.hypot(r.x - n.x, r.z - n.z) < 5.5);
        if (r) { n.a = Math.atan2(r.x - n.x, r.z - n.z); colpo = () => this.colpisciRione(r, Math.min(45, T.barr)); } else blocco = this.segui(n, this.cNem, v);
      }
      if (blocco) { const b = this.barricate.find(b => b.id === blocco); if (b) { n.a = Math.atan2(n.vx, n.vz); n.vx = n.vz = 0; colpo = () => this.colpisciBarr(b, T.barr * mult); } }
      if (colpo && T.scoppia) {
        n.hp = 0; this.ev('morte', { x: n.x, z: n.z, a: n.a, tipo: n.tipo }); this.esplodi(n.x, n.z, T.scoppia, 0, T.danno, T.barr);
        const r = this.rioni.find(r => r.preso && Math.hypot(r.x - n.x, r.z - n.z) < 6); if (r) this.colpisciRione(r, T.barr * .7);
        continue;
      }
      if (colpo && n.cd <= 0) { n.cd = 1; n.att = 1; colpo(); }
      if (n.tipo === 'haynau' && (n.urlo = (n.urlo ?? 12) - dt) <= 0) { n.urlo = 16; this.ev('urlo', { x: n.x, z: n.z }); for (let k = 0; k < 6; k++) this.crea('grenzer', n.x + (this.rnd() - .5) * 8, n.z + (this.rnd() - .5) * 8, this.sc.nemici.grenzer.hp, 8); }
      // non accavallarsi
      let px = 0, pz = 0;
      this.attorno(n.x, n.z, o => { if (o === n) return; const X = n.x - o.x, Z = n.z - o.z, D = X * X + Z * Z, R = n.r + o.r; if (D < R * R && D > 1e-5) { const d = Math.sqrt(D), f = (R - d) / d * (o.r / R); px += X * f; pz += Z * f; } });
      const L = Math.hypot(px, pz); if (L > .25) { px *= .25 / L; pz *= .25 / L; }
      const X = n.x, Z = n.z; let mx = n.vx * dt + px * .5, mz = n.vz * dt + pz * .5; const q = w.i(X + mx, Z + mz);
      if (q >= 0 && w.barr[q] && !w.barr[c]) mx = mz = 0;
      this.muovi(n, mx, mz); n.v = Math.hypot(n.x - X, n.z - Z) / dt;
      if (n.vx || n.vz) { const a = Math.atan2(n.vx, n.vz) - n.a; n.a += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 9); }
    }
  }
  barrDavanti(n) { const L = Math.hypot(n.vx, n.vz) || 1, c = this.w.i(n.x, n.z), q = this.w.i(n.x + n.vx / L * .9, n.z + n.vz / L * .9); return q >= 0 && !this.w.barr[c] ? this.w.barr[q] : 0; }
  passoAlleati(dt) {
    const g = this.g, w = this.w;
    for (const b of this.bande) if (b.campo?.lav) b.campo.passo(30000);
    for (const a of this.alleati) {
      const b = a.b, T = b.tipo; a.cd -= dt; a.att = Math.max(0, a.att - dt * 3); a.sorge = Math.max(0, a.sorge - dt); a.vx = a.vz = 0; if (a.sorge > .3) continue;
      const tx = b.segui ? g.x : b.x, tz = b.segui ? g.z : b.z, ang = a.i / T.n * 6.28 + b.id, R = b.segui ? 2.6 : 1.5, casa = Math.hypot(tx - a.x, tz - a.z);
      let ne = null, dn = T.portata > 5 ? T.portata : 9;
      if (casa < 30) for (const n of this.nemici) { const d = Math.hypot(n.x - a.x, n.z - a.z); if (d < dn && n.hp > 0 && (T.portata < 5 ? Math.hypot(n.x - tx, n.z - tz) < 13 : w.vista(a.x, a.z, n.x, n.z))) { dn = d; ne = n; } }
      if (ne && dn < T.portata + ne.r) {
        a.a = Math.atan2(ne.x - a.x, ne.z - a.z); a.v = 0;
        if (a.cd <= 0) { a.cd = T.cad; a.att = 1; if (T.portata > 5) this.ev('schioppo', { x: a.x, z: a.z, X: ne.x, Z: ne.z, amico: 1 }); this.ferisci(ne, T.danno * this.mod.alleati, a.x, a.z, .4); }
        continue;
      }
      if (T.ripara) {
        const br = this.barrVicina(a.x, a.z, 13); if (br && br.hp < br.max) { br.hp = Math.min(br.max, br.hp + T.ripara * this.mod.alleati * dt); a.att = .5 + Math.sin(this.t * 9) * .5; }
        if (Math.hypot(g.x - a.x, g.z - a.z) < 8 && !g.morto) this.cura(T.cura * .5 * dt);
        for (const o of this.alleati) if (o !== a && Math.hypot(o.x - a.x, o.z - a.z) < 7) o.hp = Math.min(o.max, o.hp + T.cura * dt);
      }
      const v = T.v * (b.segui && casa > 6 ? 1.9 : casa > 25 ? 1.6 : 1);
      if (ne && T.portata < 5) this.verso(a, ne.x, ne.z, v);
      else if (casa > 4.5 && b.segui) {
        if (this.cGio.dist(w.i(a.x, a.z)) < 47) this.segui(a, this.cGio, v);
        else { b.campo ??= new Campo(w); if (!b.campo.lav && this.t - (b.tc || -9) > 2) { b.tc = this.t; b.campo.avvia([w.i(g.x, g.z)], { costoBarr: 4 }); } this.segui(a, b.campo, v * 1.2); }
      } else if (casa > 4.5 && b.campo) this.segui(a, b.campo, v);
      else { const X = tx + Math.sin(ang) * R, Z = tz + Math.cos(ang) * R, d = Math.hypot(X - a.x, Z - a.z); if (d > .5) this.verso(a, X, Z, Math.min(v, d * 4)); }
      const x0 = a.x, z0 = a.z; this.muovi(a, a.vx * dt, a.vz * dt); a.v = Math.hypot(a.x - x0, a.z - z0) / dt; if (a.v > .3) a.a = Math.atan2(a.vx, a.vz);
    }
  }
  passoBombe(dt) {
    const G = this.G, g = this.g;
    if (G.bombe && !this.rione('castello').preso && (this.tBomba -= dt) <= 0) {
      this.tBomba = G.bombe * (.5 + this.rnd() * .4) / Math.sqrt(this.diff.orda + .2);
      const r = this.rnd(), b = this.barricate, p = this.presi(), fol = this.civ.filter(c => c.stato !== 'assediati'), q = r < .3 && b.length ? b[Math.floor(this.rnd() * b.length)] : r < .5 && fol.length ? fol[Math.floor(this.rnd() * fol.length)] : r < .82 ? g : p[Math.floor(this.rnd() * p.length)];
      this.bombe.push({ x: q.x + (this.rnd() - .5) * 9, z: q.z + (this.rnd() - .5) * 9, t: 2.4, r: 4.2 }); this.ev('fischio', {});
    }
    this.bombe = this.bombe.filter(b => {
      if ((b.t -= dt) > 0) return true;
      if (this.idP === 'faustino' && g.dote > 0 && Math.hypot(b.x - g.x, b.z - g.z) < 14) { this.ev('parata', { x: b.x, z: b.z }); return false; } // presa al volo, come nel 1438
      this.esplodi(b.x, b.z, b.r, 90, 34, 75); if (b.rione) this.colpisciRione(b.rione, 60); return false;
    });
    this.granate = this.granate.filter(b => { if ((b.t += dt) < b.T) return true; this.esplodi(b.x, b.z, 4.6, 135 * this.mod.danno, 0, 0); return false; });
  }
  // Il regista: se attorno a te non succede niente, devia una parte dell'orda proprio lì. Così non si gira a vuoto
  regista(dt) {
    const g = this.g, w = this.w; const finita = !this.code.length; if (g.morto || (finita && (this.tg > this.sc.durata - 10 || !this.nemici.some(n => !n.base))) || this.nemici.some(n => Math.hypot(n.x - g.x, n.z - g.z) < 34)) { this.calma = 0; return; }
    if ((this.calma += dt) < REGISTA.calma) return;
    for (let k = 0; k < 160; k++) {
      const a = this.rnd() * 6.283, r = 26 + this.rnd() * 18, c = w.i(g.x + Math.cos(a) * r, g.z + Math.sin(a) * r), d = this.cGio.dist(c); if (c < 0 || w.g[c] || d > 46 || d < 26 || w.vista(g.x, g.z, w.cx(c), w.cz(c))) continue;
      const lista = finita ? Object.keys(this.G.mix).slice(0, 3).map(tipo => ({ tipo })) /* orda già tutta in campo: arrivano gli sbandati */ : this.code.filter(q => !this.sc.nemici[q.tipo].boss).slice(0, Math.round(REGISTA.pattuglia + this.giorno * .5));
      for (const q of lista) { if (!finita) this.code.splice(this.code.indexOf(q), 1); this.crea(q.tipo, w.cx(c) + (this.rnd() - .5) * 5, w.cz(c) + (this.rnd() - .5) * 5, this.sc.nemici[q.tipo].hp * (1 + this.giorno * .045), 25); }
      this.calma = 0; return;
    }
    this.calma = REGISTA.calma - 1;
  }
  // ---------- civili ----------
  civile(x, z, raggio, r, stato = 'attesa') {
    let c = -1; for (let k = 0; k < 12 && (c < 0 || this.w.g[c]); k++) { const a = this.rnd() * 6.283, d = 4 + Math.sqrt(this.rnd()) * (raggio - 4); c = this.w.i(x + Math.cos(a) * d, z + Math.sin(a) * d); }
    if (c < 0 || this.w.g[c]) c = this.w.vicino(x, z); const X = this.w.cx(c), Z = this.w.cz(c), n = this.uid++;
    this.civ.push({ id: n, x: X, z: Z, hx: X, hz: Z, a: this.rnd() * 6.28, hp: CIVILI.hp, max: CIVILI.hp, arma: n % 4 === 0, r, stato, u: null, cd: 0, v: 0, att: 0, vx: 0, vz: 0, k: this.rnd(), colpito: -99 }); return this.civ.at(-1);
  }
  ferisciCiv(c, d) {
    if (c.hp <= 0) return; c.hp -= d * this.diff.danno; c.colpito = this.t; if (c.hp > 0) return;
    this.stat.persi++; this.ev('civPerso', { x: c.x, z: c.z, n: this.stat.persi }); if (this.stat.persi >= this.diff.persi) this.persa('Troppi bresciani persi: la città si è arresa.');
  }
  posti(u) { return u.posti - u.salvi - this.civ.reduce((n, c) => n + (c.stato === 'marcia' && c.u === u), 0); }
  aperte() { return this.uscite.filter(u => u.r.preso && this.posti(u) > 0); }
  // Quale gruppo partirebbe adesso e verso dove. Vicino a te se c'è qualcuno in attesa, altrimenti la Loggia
  colonna() {
    const g = this.g, att = this.civ.filter(c => c.stato === 'attesa'); if (!att.length) return null; let r = null, bd = 45;
    for (const c of att) { const d = Math.hypot(c.x - g.x, c.z - g.z); if (d < bd) { bd = d; r = c.r; } }
    r ??= att.some(c => c.r === this.rioni[0]) ? this.rioni[0] : att[0].r; const gr = att.filter(c => c.r === r), u = this.aperte().filter(u => u.campo?.d).sort((a, b) => a.campo.dist(r.c) - b.campo.dist(r.c))[0];
    return { r, u, gr: gr.slice(0, Math.min(CIVILI.colonna, u ? this.posti(u) : 99)), inAttesa: gr.length };
  }
  partenza() {
    const g = this.g; if (g.morto || this.fase !== 'gioco') return null; const c = this.colonna();
    if (!c) return this.no('Nessuno in attesa di partire'); if (!c.u) return this.no('Nessuna via di fuga con posti liberi: libera un rione che ne ha una');
    if (g.cdP > 0) return this.no(`La prossima colonna si sta preparando: ${Math.ceil(g.cdP)} s`);
    g.cdP = 4; for (const p of c.gr) { p.stato = 'marcia'; p.u = c.u; } this.ev('partenza', { n: c.gr.length, nome: c.u.nome, x: c.r.x, z: c.r.z }); return c;
  }
  passoCivili(dt) {
    const g = this.g, w = this.w; for (const u of this.uscite) if (u.campo?.lav) u.campo.passo(60000);
    let salvi = 0;
    for (const c of this.civ) {
      c.cd -= dt; c.att = Math.max(0, c.att - dt * 3); c.vx = c.vz = 0; c.paura = false; if (c.stato === 'assediati') { c.v = 0; continue; }
      if (c.stato === 'marcia' && !c.u.r.preso) { c.stato = 'rientro'; c.u = null; } if (c.stato === 'attesa' && !c.r.preso) c.stato = 'rientro';
      let ne = null, dn = 3.2; this.attorno(c.x, c.z, n => { const d = Math.hypot(n.x - c.x, n.z - c.z) - n.r; if (d < dn && n.hp > 0) { dn = d; ne = n; } });
      const sc = Math.hypot(g.x - c.x, g.z - c.z) < 18, v = (sc && !g.morto ? CIVILI.vScorta : CIVILI.v) * (.92 + c.k * .16);
      if (ne && dn < 1.3 && c.cd <= 0) { c.cd = .8; c.att = 1; c.a = Math.atan2(ne.x - c.x, ne.z - c.z); this.ferisci(ne, c.arma ? 17 : 6, c.x, c.z, .5); } // si difendono: mattarello, padella, sporta
      if (c.stato === 'marcia') {
        if (Math.hypot(c.u.x - c.x, c.u.z - c.z) < 5) { c.hp = 0; c.salvo = true; salvi++; c.u.salvi++; for (const k in CIVILI.premio) this.ris[k] += CIVILI.premio[k] * this.mod[k]; this.stat.salvi++; this.stat.punti += CIVILI.punti; this.ev('salvo', { x: c.x, z: c.z }); continue; }
        this.segui(c, c.u.campo, v);
      } else if (c.stato === 'rientro') { this.segui(c, this.cLog, v); if (this.cLog.dist(w.i(c.x, c.z)) < 8 + c.k * 14) { c.stato = 'attesa'; c.r = this.rioni[0]; c.hx = c.x; c.hz = c.z; } }
      else if (ne) { c.paura = true; if (c.arma) this.verso(c, ne.x, ne.z, 4); else this.verso(c, c.x * 2 - ne.x, c.z * 2 - ne.z, 5.5); }
      else { if (this.t - c.colpito > 6) c.hp = Math.min(c.max, c.hp + 2 * dt); const d = Math.hypot(c.hx - c.x, c.hz - c.z); if (d > .8) this.verso(c, c.hx, c.hz, Math.min(3.5, d * 2)); }
      const x0 = c.x, z0 = c.z; this.muovi(c, c.vx * dt, c.vz * dt); c.v = Math.hypot(c.x - x0, c.z - z0) / dt; if (c.v > .3) c.a = Math.atan2(c.vx, c.vz);
    }
    if (salvi && this.sc.modo === 'ritirata' && this.stat.salvi >= this.meta && !this.fatto) { this.fatto = true; this.ev('obiettivo', { n: this.stat.salvi }); }
    if (this.civ.some(c => c.hp <= 0)) this.civ = this.civ.filter(c => c.hp > 0);
    for (const u of this.uscite) if (u.salvi >= u.posti && !u.pieno) { u.pieno = true; this.ev('pieno', { nome: u.nome }); }
  }
  // Richieste d'aiuto: un gruppo assediato in casa o un carro abbandonato, sempre a portata di corsa
  passoSos(dt) {
    const S = this.sos, g = this.g, w = this.w;
    if (!S) {
      if ((this.tSos -= dt) > 0 || this.tg > this.sc.durata - 25) return; this.tSos = SOS.ogni * (.8 + this.rnd() * .4); const cal = w.calpestabili, presi = this.presi();
      for (let k = 0; k < 400; k++) {
        const c = cal[Math.floor(this.rnd() * cal.length)], x = w.cx(c), z = w.cz(c), d = Math.hypot(x - g.x, z - g.z); if (d < 45 || d > 115 || !w.via[c] || !presi.some(r => Math.hypot(r.x - x, r.z - z) < 140) || this.cLog.dist(c) > 520) continue;
        const gente = this.rnd() < .6, s = this.sos = { x, z, t: SOS.durata, gente, civ: [], cassa: null }, mix = Object.keys(this.G.mix).filter(t => t !== 'granatiere');
        for (let i = 0, n = Math.round((4 + this.giorno * .9) * (.7 + .4 * this.diff.orda)); i < n; i++) { const t = mix[Math.floor(this.rnd() * mix.length)], a = i / n * 6.28; this.crea(t, x + Math.cos(a) * 5, z + Math.sin(a) * 5, this.sc.nemici[t].hp * (1 + this.giorno * .045)).base = s; }
        if (gente) for (let i = 0; i < 5; i++) s.civ.push(this.civile(x, z, 4.5, this.rioni[0], 'assediati'));
        else { s.cassa = { x, z, tipo: 'carro', q: 55 + this.giorno * 6, sos: 1 }; this.casse.push(s.cassa); }
        this.ev('sos', { gente, x, z }); return;
      }
      return;
    }
    S.t -= dt; S.guardie = this.nemici.reduce((n, o) => n + (o.base === S), 0);
    if (S.gente && !S.guardie) { for (const c of S.civ) if (c.stato === 'assediati') c.stato = 'rientro'; this.ris.memoria += 8 * this.mod.memoria; this.stat.sos++; this.stat.punti += 100; this.ev('sosOk', { x: S.x, z: S.z, n: S.civ.length }); this.sos = null; }
    else if (S.t <= 0) { for (const c of S.civ) if (c.stato === 'assediati') c.stato = 'rientro'; for (const n of this.nemici) if (n.base === S) n.base = null; if (S.cassa) this.casse = this.casse.filter(c => c !== S.cassa); this.ev('sosNo', { gente: S.gente }); this.sos = null; }
  }
  spawnPresidio(r) {
    r.presidio = true; if (this.sc.modo === 'ritirata' && r.id === 'castello' && !this.giorno) return void (r.presidio = false); const mix = Object.entries(this.G.mix), n = Math.round((r.id === 'castello' ? 22 : PRESIDIO[Math.min(4, r.d)]) * (.55 + .5 * this.diff.orda) + this.giorno * .5), tot = mix.reduce((s, m) => s + m[1], 0);
    for (let i = 0; i < n; i++) {
      let k = this.rnd() * tot, t = 'fante'; for (const [m, v] of mix) if ((k -= v) <= 0) { t = m; break; } if (i === 0 && r.d > 1) t = 'ufficiale'; if (r.id === 'castello' && i % 9 === 4) t = 'granatiere';
      const a = this.rnd() * 6.28, d = 3 + this.rnd() * 9; this.crea(t, r.x + Math.cos(a) * d, r.z + Math.sin(a) * d, this.sc.nemici[t].hp * (1 + this.giorno * .045)).base = r;
    }
  }
  passoRioni(dt) {
    const gio = this.g;
    for (const r of this.rioni) if (!r.preso && this.inFronte(r)) {
      const dg = gio.morto ? 1e9 : Math.hypot(gio.x - r.x, gio.z - r.z);
      if (!r.presidio && this.t >= r.tPres && dg > 26) this.spawnPresidio(r);
      if (dg > 90) { r.alzata = 0; continue; }
      r.ostili = this.nemici.reduce((n, o) => n + (Math.hypot(o.x - r.x, o.z - r.z) < 14), 0);
      if (dg < 9 && !r.ostili) { if ((r.alzata += dt) >= 2) this.libera(r); } else r.alzata = Math.max(0, r.alzata - dt);
    }
    const k = (this.G.rendita || 1) * this.diff.rendita * dt, R = this.ris, M = this.mod;
    for (const r of this.rioni) if (r.preso) {
      if (r.r === 'tutto') { R.materiali += .55 * k * M.materiali; R.munizioni += .4 * k * M.munizioni; R.memoria += .16 * k * M.memoria; }
      else R[r.r] += (r.r === 'memoria' ? .17 : .5) * k * M[r.r];
    }
  }
  libera(r) {
    r.preso = r.presidio = true; r.hp = r.max; r.alzata = 0; this.sporco = true; this.stat.punti += 120; this.ris.materiali += 25; this.ris.munizioni += 25;
    if (r.id !== 'castello' && !r.visto) for (let i = 0; i < CIVILI.perRione; i++) this.civile(r.x, r.z, 9, r); r.visto = true;
    const G = { id: this.uid++, tipo: { ...BANDE[3], n: 3 }, x: r.x, z: r.z, segui: false, campo: null, guardia: true }; this.bande.push(G); this.nasci(G, r); this.manda(G, r.x, r.z); // la guardia civica del rione
    const u = this.uscite.find(u => u.r === r); if (u && !u.campo) { u.campo = new Campo(this.w); u.campo.avvia([u.c]); }
    this.ev('bandiera', { nome: r.nome, id: r.id, x: r.x, z: r.z, uscita: u?.nome });
  }
}
