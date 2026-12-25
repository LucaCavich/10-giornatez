// L'arena in piazza della Vittoria: un campo da paintball chiuso dalle reti, con due gare.
//   fame     dodici concorrenti, uno solo resta in piedi; la nebbia stringe il campo
//   ondate   zombie a ondate sempre più grosse, dentro lo stesso campo
// Non conosce la grafica (quella sta in campo.js): gira uguale nel browser e nelle prove.
import { passoPoteri } from './poteri.js?my2ddvut';
import { Sim, DT } from './sim.js?my2ddvut';
import { ARMI, PIATTI } from './regole.js?my2ddvut';
import { CELLA } from './mondo.js?my2ddvut';

// Il campo: centro, metà larghezza e metà lunghezza, allineato alla piazza
export const CAMPO = { x: -165, z: 104, U: 23, V: 46, a: .124 };
const cA = Math.cos(CAMPO.a), sA = Math.sin(CAMPO.a);
export const nelMondo = (u, v) => [CAMPO.x + u * cA - v * sA, CAMPO.z + u * sA + v * cA], nelCampo = (x, z) => { const X = x - CAMPO.x, Z = z - CAMPO.z; return [X * cA + Z * sA, -X * sA + Z * cA]; };
// Ripari gonfiabili [tipo, u, v, giro]. Disposti a specchio: nessuno parte avvantaggiato. alto = copre del tutto, basso = ferma metà dei colpi
export const TIPI = { muro: { l: 5, p: 1.6, h: 2.3, alto: 1 }, lattina: { l: 2.1, p: 2.1, h: 2.1, alto: 1, tondo: 1 }, dente: { l: 2.8, p: 2.2, h: 2.2, alto: 1 }, serpente: { l: 7.6, p: 1.5, h: 1 }, mattone: { l: 3.2, p: 1.6, h: 1.1 }, pirlo: { l: 3.4, p: 3.4, h: 4.6, alto: 1, tondo: 1 } };
const META = [['muro', -13, -9, 0], ['serpente', 12, -8, 1.57], ['lattina', -5, -12, 0], ['dente', 5, -15, 0], ['mattone', -17, -19, .5], ['muro', 0, -22, 0], ['lattina', 16, -21, 0], ['serpente', -9, -28, 0], ['dente', 10, -29, 0], ['mattone', 18, -33, 1.57], ['lattina', -17, -35, 0], ['muro', 2, -36, 1.57], ['mattone', 8, -5, 0], ['mattone', -8, -2.5, 1.57]];
export const RIPARI = [['pirlo', 0, 0, 0], ...META, ...META.map(([t, u, v, a]) => [t, -u, -v, a])].map(([t, u, v, a], i) => ({ ...TIPI[t], t, u, v, a, i }));
export const CONCORRENTI = ['Gino del bar', 'Nonna Rina', 'Il Geometra', 'Beppe Alpino', 'La Prof di latino', 'Umarell di via Milano', 'Maria del Carmine', 'Studente fuori corso', 'Il Franciacortino', 'Ciclista della Maddalena', 'Zio Pota', 'La Cugina di Rovato', 'Capo cantiere', 'DJ del Carmine'];
const MENTE = { recluta: { reaz: .8, err: .15, v: 6.4, dan: .7 }, insorto: { reaz: .5, err: .1, v: 7.2, dan: .85 }, leonessa: { reaz: .3, err: .065, v: 8, dan: 1 } };
const NEBBIA = [[18, 14, 36], [13, 12, 24], [11, 12, 14], [9, 11, 7], [8, 12, 0]]; // attesa, durata della stretta, raggio finale

// Percorsi solo dentro il campo: pochi metri quadri, costano nulla anche per dodici teste
class Reticolo {
  constructor(w) { this.w = w; const R = Math.hypot(CAMPO.U, CAMPO.V) + 3; this.i0 = Math.floor((CAMPO.x - R - w.x0) / CELLA); this.j0 = Math.floor((CAMPO.z - R - w.z0) / CELLA); this.n = Math.ceil(2 * R / CELLA); this.coda = new Int32Array(this.n * this.n); }
  k(c) { const i = c % this.w.W - this.i0, j = (c / this.w.W | 0) - this.j0; return i < 0 || j < 0 || i >= this.n || j >= this.n ? -1 : j * this.n + i; }
  verso(c, d = new Int16Array(this.n * this.n)) {
    const { n, coda, w } = this, k0 = this.k(c); d.fill(32000); if (k0 < 0) return d; d[k0] = 0; let a = 0, b = 0; coda[b++] = k0;
    while (a < b) { const k = coda[a++], i = k % n, j = k / n | 0; for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + x, J = j + z, q = J * n + I; if (I < 0 || J < 0 || I >= n || J >= n || d[q] < 32000 || w.g[(J + this.j0) * w.W + I + this.i0]) continue; d[q] = d[k] + 1; coda[b++] = q; } }
    return d;
  }
  passo(d, x, z) { // la cella libera attorno più vicina alla meta, senza tagliare gli spigoli
    const w = this.w, c = w.i(x, z), k = this.k(c), L = q => !w.g[q]; if (k < 0) return null; let b = d[k], m = -1; const p = (q, ok) => { const v = this.k(q); if (ok && v >= 0 && L(q) && d[v] < b) { b = d[v]; m = q; } };
    for (const q of [1, -1, w.W, -w.W]) p(c + q, true); for (const i of [1, -1]) for (const j of [w.W, -w.W]) p(c + i + j, L(c + i) && L(c + j)); return m < 0 ? null : [w.cx(m), w.cz(m)];
  }
}

export class Arena extends Sim {
  constructor(mondo, o) {
    super(mondo, o); this.arena = this.sc.modo; this.casse = []; this.code = []; this.reliquie = []; this.sos = null; this.M = MENTE[this.idDiff]; this.campo(); this.ret = new Reticolo(mondo); this.via = 3.2; this.registro = [];
    for (const r of this.rioni) r.preso = false; const g = this.g; g.vite = 1; g.armi = new Set([0]); this.ris = { materiali: 0, munizioni: 45, memoria: 0 }; g.nomeA = g.nome || g.p.nome;
    const fame = this.arena === 'fame', n = this.sc.duello ? 0 : 11, nomi = [...CONCORRENTI]; for (let i = nomi.length - 1; i > 0; i--) { const j = this.rnd() * (i + 1) | 0; [nomi[i], nomi[j]] = [nomi[j], nomi[i]]; }
    const posto = this.posto_ = i => { const a = (i + .5) / 12 * 6.2832, [x, z] = nelMondo(Math.sin(a) * 20, Math.cos(a) * 40), c = mondo.vicino(x, z); return [mondo.cx(c), mondo.cz(c)]; }, mio = this.rnd() * 12 | 0;
    [g.x, g.z] = fame ? posto(mio) : posto(5.6); g.inp.ax = CAMPO.x; g.inp.az = CAMPO.z; g.a = Math.atan2(CAMPO.x - g.x, CAMPO.z - g.z);
    if (fame) for (let i = 1; i <= n; i++) { const [x, z] = posto((mio + i) % 12), e = this.crea('c' + i % 6, x, z, 100); Object.assign(e, { nome: nomi[i], armi: new Set([0]), arma: 0, mun: 45, att: .95, k: this.rnd(), a: Math.atan2(CAMPO.x - x, CAMPO.z - z), mente: { t: this.rnd() * .4, reaz: 1, giro: 1, sparo: 0, pausa: 0 } }); }
    this.anello = { x: CAMPO.x, z: CAMPO.z, r: 58, fase: 0, t: NEBBIA[0][0], stringe: false }; this.meteAnello();
    const cassa = (tipo, u, v, x) => { const c = mondo.vicino(...nelMondo(u, v)); this.casse.push({ tipo, x: mondo.cx(c), z: mondo.cz(c), q: 60, ...x }); }; this.metti = cassa;
    this.posaCasse(); this.tDono = 24; this.onda = 0; this.pausa = 4; this.iniziali = fame ? 12 : 0; this.eventi.length = 0; this.ev('giorno', { n: 0 });
  }
  posaCasse() {
    const cassa = this.metti; ['mitraglietta', 'doppietta', 'mitraglietta', 'doppietta', 'munizioni', 'piatto'].forEach((t, i) => cassa(t, Math.sin(i * 1.047) * 4.6, Math.cos(i * 1.047) * 4.6, { piatto: 0 }));
    for (const s of [1, -1]) { cassa('doppietta', 17 * s, 27 * s); cassa('mitraglietta', -15 * s, 24 * s); cassa('munizioni', -4 * s, 31 * s); cassa('piatto', 19 * s, 12 * s, { piatto: 1 }); cassa('munizioni', -19 * s, 5 * s); }
  }
  // Chiude la piazza con le reti e posa i ripari nella griglia (mondo.ripristina() rimette tutto a posto)
  campo() {
    const w = this.w, dentro = []; const R = Math.hypot(CAMPO.U, CAMPO.V) + 4;
    for (let z = CAMPO.z - R; z < CAMPO.z + R; z += CELLA) for (let x = CAMPO.x - R; x < CAMPO.x + R; x += CELLA) { const c = w.i(x, z); if (c < 0 || w.g[c]) continue; const [u, v] = nelCampo(w.cx(c), w.cz(c)), U = Math.abs(u) - CAMPO.U, V = Math.abs(v) - CAMPO.V; if (U < 0 && V < 0) dentro.push(c); else if (U < 3.2 && V < 3.2) w.cambia(c, 2); }
    for (const c of dentro) { const [u, v] = nelCampo(w.cx(c), w.cz(c)); for (const r of RIPARI) { const X = u - r.u, Z = v - r.v, a = X * Math.cos(r.a) + Z * Math.sin(r.a), b = -X * Math.sin(r.a) + Z * Math.cos(r.a); if (r.tondo ? Math.hypot(a, b) < r.l / 2 + .2 : Math.abs(a) < r.l / 2 + .15 && Math.abs(b) < r.p / 2 + .15) { w.cambia(c, r.alto ? 2 : 3); break; } } }
    this.celle = dentro.filter(c => !w.g[c]);
  }
  get ostili() { return this.nemici.filter(n => n.hp > 0); }
  get vivi() { return this.ostili.length + (this.inCampo(this.g) ? 1 : 0); }
  rioneVicino() { return null; }
  rifaiNem() { this.sporco = false; if (!this.arena) return super.rifaiNem(); this.cNem.avvia(this.gio.map(g => this.w.i(g.x, g.z))); }
  evoca() { return this.no('Nell\'arena si gioca da soli'); } costruisci() { return this.no('Qui i ripari sono già montati'); } progetto() { return null; } difendi() { return this.no('Nell\'arena niente difese'); } partenza() { return null; } ordine() {} viaggia() { return false; } mete() { return []; } fermata() { return null; }
  meteAnello() { const A = this.anello, F = NEBBIA[A.fase]; if (!F) return; const r = F[2], d = Math.max(0, Math.min(A.r - r, 14)) * this.rnd(), a = this.rnd() * 6.28, [u, v] = nelCampo(A.x + Math.sin(a) * d, A.z + Math.cos(a) * d), k = Math.max(0, 1 - r / 60), [x, z] = nelMondo(Math.max(-15 * k, Math.min(15 * k, u)), Math.max(-32 * k, Math.min(32 * k, v))); A.x1 = x; A.z1 = z; A.r1 = r; }

  // ---------- colpi ----------
  // Un colpo di vernice: si ferma sul primo concorrente, muro o riparo. Chi sta accovacciato dietro un riparo basso ne schiva buona parte
  raggio(e, a, A, danno) {
    const w = this.w, sx = Math.sin(a), sz = Math.cos(a); let L = A.portata, hit = null, basso = -9; const altri = [...this.nemici, ...this.gio].filter(o => o !== e && o.hp > 0 && (o.inp ? this.inCampo(o) : !o.morto));
    for (let d = .4; d < A.portata; d += .5) {
      const X = e.x + sx * d, Z = e.z + sz * d, c = w.i(X, Z), q = c < 0 ? 1 : w.g[c]; if (q === 1 || q === 2 || q === 5) { L = d; break; } if (q === 3 && d > 2.4) basso = d;
      hit = altri.find(o => (o.x - X) ** 2 + (o.z - Z) ** 2 < ((o.r || .45) + .3) ** 2); if (hit) { L = d; break; }
    }
    if (hit && L - basso < 2.7 && this.rnd() < .6) { hit = null; L = basso; }
    if (hit) { this.chi = e; if (hit.inp) { hit.ultimo = e.nome; this.colpisci(e.inp ? danno * .4 / this.diff.danno / e.p.danno : danno, hit); } else this.ferisci(hit, danno * (e.inp ? .55 : .13), e.x, e.z, .2); this.chi = null; }
    return [e.x + sx * L, e.z + sz * L, !!hit];
  }
  sparo(x, z, a, portata, danno, spinta) { return this.arena === 'fame' ? this.raggio(this.g, a, { portata }, danno) : super.sparo(x, z, a, portata, danno, spinta); }
  ferisci(n, d, x, z, spinta = .5, auto = false) {
    if (this.arena !== 'fame') return super.ferisci(n, d, x, z, spinta, auto); if (n.hp <= 0 || d <= 0) return; const da = this.chi || this.g; n.hp -= d; n.colpito = this.t; if (n.mente && !n.mente.vede) { n.mente.vede = da; n.mente.reaz = this.M.reaz * .6; }
    const k = Math.hypot(n.x - x, n.z - z) || 1; this.muovi(n, (n.x - x) / k * spinta * .5, (n.z - z) / k * spinta * .5); if (n.hp > 0) return; n.hp = 0; this.stat.uccisi++; this.elimina(n.nome, da); this.ev('morte', { x: n.x, z: n.z, a: n.a, tipo: n.tipo });
    if (da === this.g) { const g = this.g; g.uccisi++; g.serie++; g.tSerie = 12; this.stat.serie = Math.max(this.stat.serie, g.serie); this.stat.punti += 150 + g.serie * 25; this.cura(18); } else da.presi = (da.presi || 0) + 1;
    const forte = [...n.armi].find(i => i); this.casse.push({ tipo: forte ? ['', 'doppietta', 'mitraglietta'][forte] : 'munizioni', x: n.x, z: n.z, q: 35, t: this.t });
  }
  elimina(chi, da) { this.registro.unshift({ t: this.t, chi, da: da?.nomeA || da?.nome || 'La nebbia', io: da === this.g }); this.registro.length = Math.min(5, this.registro.length); }
  persa(perche) { // il piazzamento vale punti
    if (this.fase !== 'gioco') return; if (this.arena === 'fame') { const p = this.ostili.length + 1; this.posto = p; this.stat.punti += (12 - p) * 60; this.elimina('Tu', this.g.ultimo ? { nome: this.g.ultimo } : null); perche = `Posto ${p} di 12. ${this.g.ultimo ? `Ti ha preso ${this.g.ultimo}` : 'Ti ha preso la nebbia'}.`; } else perche = `Sei caduto all'ondata ${this.onda}. Zombie battuti: ${this.stat.uccisi}.`; super.persa(perche);
  }
  vittoria() { if (this.fase !== 'gioco') return; this.posto = 1; super.vittoria(); }

  // ---------- la testa dei concorrenti (e del giocatore automatico) ----------
  pensa(e, dt) {
    const m = e.mente, w = this.w, I = m.io ??= { mx: 0, mz: 0, ax: e.x, az: e.z + 1, fuoco: false }, A = this.anello, giu = e.inp ? this.ris.munizioni : e.mun; m.reaz -= dt; I.fuoco = false;
    if ((m.t -= dt) <= 0) {
      m.t = .22 + this.rnd() * .16; const altri = [...this.nemici, ...this.gio].filter(o => o !== e && o.hp > 0 && !(o.inp && !this.inCampo(o))); let v = null, dv = 30; for (const o of altri) { const d = Math.hypot(o.x - e.x, o.z - e.z); if (d < dv && w.vista(e.x, e.z, o.x, o.z)) { dv = d; v = o; } }
      if (v !== m.vede) { if (v && !m.vede) m.reaz = this.M.reaz * (.7 + this.rnd() * .7); m.vede = v; } const forte = [...e.armi].some(i => i), D = q => Math.hypot(q.x - e.x, q.z - e.z), R = A.stringe ? A.r1 : A.r;
      e.arma = forte && giu > 3 ? (e.armi.has(1) && dv < 11 ? 1 : e.armi.has(2) ? 2 : dv < 15 ? 1 : 0) : 0;
      let q = null; const fuori = Math.hypot(e.x - (A.stringe ? A.x1 : A.x), e.z - (A.stringe ? A.z1 : A.z)) > R - 3, cassa = f => this.casse.filter(c => f(c) && D(c) < 34 && Math.hypot(c.x - A.x, c.z - A.z) < A.r).sort((a, b) => D(a) - D(b))[0];
      if (fuori) q = { x: A.x1 + (this.rnd() - .5) * R, z: A.z1 + (this.rnd() - .5) * R, p: 9 }; else if (e.hp < e.max * .5 && (q = cassa(c => c.tipo === 'piatto'))) q = { ...q, p: 5 }; else if (!forte && (q = cassa(c => c.tipo === 'doppietta' || c.tipo === 'mitraglietta'))) q = { ...q, p: 4 }; else if (giu < 15 && (q = cassa(c => c.tipo !== 'piatto'))) q = { ...q, p: 3 };
      else if (v) { // in vista: cerca un posto alla distanza giusta, meglio se dietro un riparo basso
        if (!m.dest || m.dest.p !== 2 || this.t > m.fino) { const pref = e.arma === 1 ? 7 : e.hp < e.max * .4 ? 24 : 15; let bv = 1e9; for (let k = 0; k < 14; k++) { const x = e.x + (this.rnd() - .5) * 18, z = e.z + (this.rnd() - .5) * 18; if (!w.libero(x, z) || Math.hypot(x - A.x1, z - A.z1) > Math.max(6, R)) continue; const d = Math.hypot(x - v.x, z - v.z), l = d || 1, rip = [1.5, 2.4].some(s => w.g[w.i(x + (v.x - x) / l * s, z + (v.z - z) / l * s)] === 3), h = Math.abs(d - pref) + Math.hypot(x - e.x, z - e.z) * .3 - (rip ? 9 : 0) + this.rnd() * 3; if (h < bv) { bv = h; q = { x, z, p: 2 }; } } m.fino = this.t + 1.1 + this.rnd(); } else q = m.dest; }
      else if (!m.dest || m.dest.p !== 1 || D(m.dest) < 3 || this.t > m.fino) { const p = altri.sort((a, b) => D(a) - D(b))[this.rnd() < .7 ? 0 : altri.length >> 1]; q = p ? { x: p.x + (this.rnd() - .5) * 8, z: p.z + (this.rnd() - .5) * 8, p: 1 } : { x: A.x1, z: A.z1, p: 1 }; m.fino = this.t + 5; } else q = m.dest;
      if (q && (!m.dest || Math.hypot(q.x - m.dest.x, q.z - m.dest.z) > 1)) { const c = w.vicino(q.x, q.z, 8); m.d = this.ret.verso(c, m.d); } m.dest = q || m.dest;
    }
    const n = m.d && this.ret.passo(m.d, e.x, e.z), v = m.vede; I.mx = I.mz = 0; if (n) { I.mx = n[0] - e.x; I.mz = n[1] - e.z; } else if (v) { if (this.rnd() < dt) m.giro = -m.giro; I.mx = (v.z - e.z) * m.giro; I.mz = -(v.x - e.x) * m.giro; }
    if (v && v.hp > 0) { const d = Math.hypot(v.x - e.x, v.z - e.z); I.ax = v.x; I.az = v.z; if ((m.sparo -= dt) < -m.pausa) { m.sparo = .45 + this.rnd() * .7; m.pausa = .25 + this.rnd() * .6; } I.fuoco = m.reaz <= 0 && m.sparo > 0 && (e.inp || this.tg > 5) && d < ARMI[e.arma].portata; } else { I.ax = e.x + I.mx * 5; I.az = e.z + I.mz * 5 + .001; }
    return I;
  }
  passoRivali(dt) {
    const A = this.anello; for (const e of this.nemici) {
      if (e.hp <= 0) continue; const I = this.pensa(e, dt), R = ARMI[e.arma], L = Math.hypot(I.mx, I.mz), v = this.M.v * (I.fuoco ? .62 : 1) * (e.mente.dest?.p === 9 ? 1.25 : 1); e.cd -= dt; e.att = .95; const x = e.x, z = e.z; if (L > .01) this.muovi(e, I.mx / L * v * dt, I.mz / L * v * dt); e.v = Math.hypot(e.x - x, e.z - z) / dt * .55;
      const da = Math.atan2(I.ax - e.x, I.az - e.z) - e.a; e.a += Math.atan2(Math.sin(da), Math.cos(da)) * Math.min(1, dt * 11);
      if (I.fuoco && e.cd <= 0) { if (e.arma && e.mun < R.costo) e.arma = 0; else { e.cd = R.cad * (e.arma ? 1.1 : 1.7); e.mun -= R.costo; const tr = []; for (let k = 0; k < R.colpi; k++) tr.push(this.raggio(e, e.a + (this.rnd() - .5) * 2 * (R.disp + this.M.err * (e.mente.vede?.inp ? 1 : 1.5)), R, R.danno * (e.arma ? .3 : .42) * this.M.dan)); this.ev('vernice', { x: e.x, z: e.z, a: e.a, tr, k: +e.tipo[1], arma: e.arma }); } }
      this.casse = this.casse.filter(c => { if (Math.hypot(c.x - e.x, c.z - e.z) > 1.8) return true; if (c.tipo === 'piatto') { if (e.hp > e.max * .7) return true; e.hp = Math.min(e.max, e.hp + 50); } else { e.mun += c.q; const i = ['', 'doppietta', 'mitraglietta'].indexOf(c.tipo); if (i > 0) e.armi.add(i); } return false; });
      if (Math.hypot(e.x - A.x, e.z - A.z) > A.r) { this.chi = { nome: 'La nebbia' }; this.ferisci(e, (5 + A.fase * 3) * dt, e.x, e.z, 0); this.chi = null; }
      this.attorno(e.x, e.z, o => { if (o === e) return; const X = e.x - o.x, Z = e.z - o.z, d = Math.hypot(X, Z); if (d < 1 && d > .01) this.muovi(e, X / d * .04, Z / d * .04); });
    }
  }
  passoAnello(dt) {
    const A = this.anello, F = NEBBIA[A.fase]; if (F && (A.t -= dt) <= 0) { if (!A.stringe) { A.stringe = true; A.t = F[1]; A.da = [A.x, A.z, A.r]; this.ev('ordine', { msg: 'La nebbia si stringe' }); } else { A.stringe = false; A.x = A.x1; A.z = A.z1; A.r = A.r1; A.fase++; A.t = NEBBIA[A.fase]?.[0] || 0; this.meteAnello(); } }
    if (A.stringe) { const k = 1 - A.t / F[1]; A.x = A.da[0] + (A.x1 - A.da[0]) * k; A.z = A.da[1] + (A.z1 - A.da[1]) * k; A.r = A.da[2] + (A.r1 - A.da[2]) * k; }
    for (const q of this.gio) this.con(q, () => this.respira(dt));
  }
  respira(dt) {
    const A = this.anello, g = this.g; g.nebbia = Math.hypot(g.x - A.x, g.z - A.z) > A.r; if (g.nebbia && this.inCampo(g)) { g.ultimo = null; g.hp -= (5 + A.fase * 3) * dt * .8; if (g.hp <= 0) { g.hp = .01; g.inv = 0; this.colpisci(9); } }
  }
  passoOndate(dt) {
    if (this.code.length || this.ostili.length) return; if (this.onda && !this.finita) { this.finita = true; this.pausa = 5; this.stat.punti += 100 * this.onda; this.cura(35); for (const t of ['munizioni', 'piatto', this.onda % 2 ? 'mitraglietta' : 'doppietta', 'munizioni']) this.metti(t, (this.rnd() - .5) * 34, (this.rnd() - .5) * 70, { piatto: this.rnd() * PIATTI.length | 0 }); if (this.onda >= 12) return this.vittoria(); this.ev('ordine', { msg: `Ondata ${this.onda} finita. Casse in campo` }); }
    if ((this.pausa -= dt) > 0) return; const n = ++this.onda; this.finita = false; const mix = [['fante', 6], ['grenzer', n > 1 ? 3 : 0], ['cacciatore', n > 2 ? 2 : 0], ['guastatore', n > 4 ? 1.4 : 0], ['granatiere', n > 5 ? 1.2 : 0]], tot = mix.reduce((s, x) => s + x[1], 0), Q = Math.round((7 + n * 5) * (.35 + this.diff.orda * .8));
    for (let i = 0; i < Q; i++) { let r = this.rnd() * tot, tipo = 'fante'; for (const [k, v] of mix) if ((r -= v) <= 0) { tipo = k; break; } this.code.push({ t: this.t + this.rnd() * (6 + n * .8), tipo }); } if (n % 4 === 0) this.code.push({ t: this.t + 3, tipo: n === 12 ? 'haynau' : 'nugent' }); this.code.sort((a, b) => a.t - b.t); this.ev('ordine', { msg: `Ondata ${n} di 12` });
  }
  nasceZombie(q) { const g = this.g, T = this.sc.nemici[q.tipo]; for (let k = 0; k < 40; k++) { const l = this.rnd() * 4 | 0, a = (this.rnd() - .5) * 2, [x, z] = nelMondo(...(l < 2 ? [(l ? 1 : -1) * (CAMPO.U - 1), a * CAMPO.V * .95] : [a * CAMPO.U * .95, (l === 2 ? 1 : -1) * (CAMPO.V - 1)])); if (!this.w.libero(x, z) || Math.hypot(x - g.x, z - g.z) < 16) continue; const e = this.crea(q.tipo, x, z, T.hp * (T.boss ? .32 * Math.sqrt(this.diff.orda) + this.onda * .02 : 1 + this.onda * .04), 1e9); if (T.boss) this.ev('boss', { nome: T.nome, porta: 'sotto le reti' }); return e; } }

  passoGiocatore(dt) {
    const g = this.g, C = i => (g.armi.has(i) ? i : 0); g.arma = C(g.arma);
    this.casse = this.casse.filter(c => { const i = ['', 'doppietta', 'mitraglietta'].indexOf(c.tipo); if (i < 1 || Math.hypot(c.x - g.x, c.z - g.z) > 2.8 || !this.inCampo(g)) return true; const nuova = !g.armi.has(i); g.armi.add(i); if (nuova) g.arma = i; this.ris.munizioni += c.q; this.ev('cassa', { x: c.x, z: c.z, msg: nuova ? `${ARMI[i].nome}: tasto ${i + 1}` : `+${c.q} munizioni` }); return false; });
    super.passoGiocatore(dt); g.arma = C(g.arma);
  }
  passo() {
    const dt = DT; if (this.fase !== 'gioco') return; this.t += dt; const g = this.g;
    this.casella.clear(); for (const n of this.nemici) { const k = Math.floor(n.x / 3) * 4096 + Math.floor(n.z / 3), l = this.casella.get(k); l ? l.push(n) : this.casella.set(k, [n]); }
    if (this.via > 0) { const s = Math.ceil(this.via); this.via -= dt; if (Math.ceil(this.via) !== s) this.ev('conta', { n: Math.ceil(this.via) }); g.a = Math.atan2(g.inp.ax - g.x, g.inp.az - g.z); g.vx = g.vz = 0; return; }
    this.tg += dt; this.chi = null; this.con(g, () => this.passoGiocatore(dt)); if (this.fase !== 'gioco') return;
    if (this.arena === 'fame') { this.passoRivali(dt); this.passoAnello(dt); if ((this.tDono -= dt) < 0 && this.anello.r > 8) { this.tDono = 26; const A = this.anello, a = this.rnd() * 6.28, d = this.rnd() * A.r1 * .8, c = this.w.vicino(A.x1 + Math.sin(a) * d, A.z1 + Math.cos(a) * d, 20), p = this.rnd() < .5; this.casse.push({ tipo: p ? 'piatto' : 'mitraglietta', piatto: 1, q: 90, x: this.w.cx(c), z: this.w.cz(c), dono: 1 }); this.ev('dono_', { x: this.w.cx(c), z: this.w.cz(c), msg: p ? 'Dono di uno sponsor: spiedo caldo' : 'Dono di uno sponsor: mitraglietta' }); } }
    else { while (this.code.length && this.code[0].t <= this.t) this.nasceZombie(this.code.shift()); if (!this.cNem.lav && (this.tN = (this.tN || 0) - dt) <= 0) { this.tN = .4; this.rifaiNem(); } this.cNem.passo(70000); if ((this.tGio -= dt) <= 0) { this.tGio = .3; this.aggiornaGio(); } this.passoNemici(dt); }
    if (this.fase !== 'gioco') return; this.passoBombe(dt); if (this.arena === 'ondate') passoPoteri(this, dt); this.nemici = this.nemici.filter(n => n.hp > 0); if (this.arena === 'fame') { if (!this.nemici.length && this.fase === 'gioco' && this.inCampo(g)) this.vittoria(); } else this.passoOndate(dt);
  }
}
// Duello tra persone (da due a sei): stesso campo, niente concorrenti finti, vince chi arriva a tre round.
// Ognuno ha armi e munizioni proprie: con() le mette al posto giusto insieme al giocatore.
export class Duello extends Arena {
  constructor(w, o) { super(w, o); this.duello = true; this.serve = 3; this.giro = 0; this.pausaG = 0; this.g.ris = this.ris; }
  entra(idP, nome, asp) { const g = super.entra(idP, nome, asp); Object.assign(g, { nomeA: nome || g.p.nome, vinti: 0, armi: new Set([0]), ris: { materiali: 0, munizioni: 45, memoria: 0 }, vite: 1 }); if (this.giro) { g.fuori = true; g.vite = 0; } return g; }
  con(g, f) { try { if (g.ris) this.ris = g.ris; return super.con(g, f); } finally { if (this.g.ris) this.ris = this.g.ris; } }
  get vivi() { return this.gio.filter(g => this.inCampo(g)).length; }
  turno() {
    this.giro++; this.casse = []; this.bombe = []; this.granate = []; this.posaCasse(); this.tg = 0; this.tDono = 20; this.via = 3.2; this.pausaG = 0; this.fase = 'gioco';
    this.anello = { x: CAMPO.x, z: CAMPO.z, r: 44, fase: 1, t: 16, stringe: false }; this.meteAnello(); const da = this.rnd() * 12 | 0, n = this.gio.length;
    this.gio.forEach((g, i) => { [g.x, g.z] = this.posto_((da + Math.round(i * 12 / n)) % 12); Object.assign(g, { hp: 100, max: 100, morto: 0, fuori: false, vite: 1, inv: 0, arma: 0, vx: 0, vz: 0, cd: 0, cdS: 0, cdB: 0, cdD: 6, dote: 0, forza: 0, furia: 0, brio: 0, serie: 0, nebbia: false, ultimo: null, armi: new Set([0]), ris: { materiali: 0, munizioni: 45, memoria: 0 } }); g.tp++; g.storia = []; g.a = Math.atan2(CAMPO.x - g.x, CAMPO.z - g.z); if (g.mente) g.mente = { t: 0, reaz: .5, giro: 1, sparo: 0, pausa: 0 }; });
    this.ris = this.g.ris; this.ev('giro', { n: this.giro });
  }
  colpisci(d, g = this.g) { const su = this.inCampo(g), R = { ...this.ris }; super.colpisci(d, g); Object.assign(this.ris, R); if (!su || this.inCampo(g)) return; const da = this.chi?.inp && this.chi !== g ? this.chi : null; if (da) da.uccisi++; this.registro.unshift({ t: this.t, chi: g.nomeA, da: da ? da.nomeA : 'La nebbia', k: da ? da.i : -1 }); this.registro.length = Math.min(5, this.registro.length); }
  // Chi si collega vede gli altri con un po' di ritardo: i suoi colpi si giudicano su dove li vedeva lui (al massimo mezzo secondo fa)
  comeVede(e, f) {
    if (!e.rete || this.senzaRitardo) return f(); const t = Math.max(this.t - .5, Math.min(this.t, e.rete.q || this.t) - .075), ora = [];
    for (const o of this.gio) { const S = o.storia; if (o === e || !S?.length) continue; let k = S.length - 1; while (k > 0 && S[k][0] > t) k--; const a = S[k], b = S[k + 1] || a, m = b[0] > a[0] ? Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))) : 0; ora.push([o, o.x, o.z]); o.x = a[1] + (b[1] - a[1]) * m; o.z = a[2] + (b[2] - a[2]) * m; }
    try { return f(); } finally { for (const [o, x, z] of ora) { o.x = x; o.z = z; } }
  }
  raggio(e, a, A, danno) { return this.comeVede(e, () => super.raggio(e, a, A, danno)); }
  persa() { /* i round li chiude passo() */ }
  esplodi(x, z, r, ...a) { super.esplodi(x, z, r, ...a); const da = this.g; for (const o of [...this.gio]) { const d = Math.hypot(o.x - x, o.z - z); if (o !== da && d < r) { this.chi = da; this.colpisci(75 * (1 - d / r * .7) / this.diff.danno, o); this.chi = null; } } }
  usaDote() { const g = this.g, si = g.cdD <= 0 && this.via <= 0; if (this.via > 0) return; super.usaDote(); if (si && g.idP === 'cidneo') this.cura(45); }
  bomba() { if (this.via <= 0 && !this.pausaG) super.bomba(); }
  passoGiocatore(dt) {
    const g = this.g, lama = g.inp.sciabola && g.cdS - dt <= 0; super.passoGiocatore(dt); if (!lama || !this.inCampo(g)) return;
    this.comeVede(g, () => { for (const o of this.gio) { const d = Math.hypot(o.x - g.x, o.z - g.z), q = Math.atan2(o.x - g.x, o.z - g.z) - g.a; if (o !== g && d < 3.2 && (Math.cos(q) > .4 || d < .9)) { this.chi = g; this.colpisci(34 / this.diff.danno, o); this.chi = null; } } });
  }
  esce(g) { super.esce(g); if (this.giro && this.gio.length < 2 && this.fase === 'gioco') { this.solo = true; this.chiude(this.gio[0]); } }
  chiude(v) { this.vince = v.i; this.fase = v === this.g ? 'vittoria' : 'sconfitta'; this.perche = `${v.nomeA} arriva per primo a ${this.serve} round. La rivincita si chiede con un pirlo.`; this.ev('fine', { ok: v === this.g }); }
  passo() {
    const dt = DT; if (this.fase !== 'gioco') return; this.t += dt; this.casella.clear();
    if (this.via > 0) { const s = Math.ceil(this.via); this.via -= dt; if (Math.ceil(this.via) !== s) this.ev('conta', { n: Math.max(0, Math.ceil(this.via)) }); for (const g of this.gio) { g.vx = g.vz = 0; } const g = this.g; g.a = Math.atan2(g.inp.ax - g.x, g.inp.az - g.z); return; }
    if (this.pausaG > 0) { if ((this.pausaG -= dt) <= 0) { const v = this.gio.find(g => g.vinti >= this.serve); if (v) this.chiude(v); else this.turno(); } return; }
    this.tg += dt; this.chi = null; for (const g of this.gio) { const S = g.storia ??= []; S.push([this.t - dt, g.x, g.z]); if (S.length > 24) S.shift(); }
    for (const g of [...this.gio]) this.con(g, () => this.passoGiocatore(dt)); this.passoAnello(dt); this.passoBombe(dt);
    if ((this.tDono -= dt) < 0 && this.anello.r > 8) { this.tDono = 22; const c = this.w.vicino(this.anello.x1, this.anello.z1, 20), p = this.rnd() < .5, q = { x: this.w.cx(c), z: this.w.cz(c) }; this.casse.push({ ...q, tipo: p ? 'piatto' : 'mitraglietta', piatto: 1, q: 60, dono: 1 }); this.ev('dono_', { ...q, msg: p ? 'Dono di uno sponsor: spiedo caldo' : 'Dono di uno sponsor: mitraglietta' }); }
    const su = this.gio.filter(g => this.inCampo(g)); if (su.length > 1) return; if (su[0]) su[0].vinti++; this.pausaG = 3.4; for (const g of this.gio) g.vx = g.vz = 0; this.ev('vinceGiro', { i: su[0] ? su[0].i : -1, nome: su[0]?.nomeA || '' });
  }
}
// Il giocatore automatico dell'arena usa la stessa testa dei concorrenti
export class BotArena {
  constructor(s, { bravura = 1 } = {}) { this.s = s; this.b = bravura; s.g.mente = { t: 0, reaz: .5, giro: 1, sparo: 0, pausa: 0 }; }
  passo() { const s = this.s, g = s.g; if (!s.inCampo(g) || s.via > 0 || s.pausaG > 0) return; const I = s.pensa(g, DT), e = (1 - this.b) * 6; Object.assign(g.inp, { mx: I.mx, mz: I.mz, ax: I.ax + (s.rnd() - .5) * e, az: I.az + (s.rnd() - .5) * e, fuoco: I.fuoco, scatto: g.mente.dest?.p === 9, sciabola: !!g.mente.vede && Math.hypot(g.mente.vede.x - g.x, g.mente.vede.z - g.z) < 2.6 }); if (s.arena === 'ondate' && g.mente.vede) { const v = g.mente.vede, d = Math.hypot(v.x - g.x, v.z - g.z); if (d < 9) { g.inp.mx = g.x - v.x + (s.anello.x - g.x) * .5; g.inp.mz = g.z - v.z + (s.anello.z - g.z) * .5; g.inp.scatto = d < 5; } } }
}
// Il duello da soli: un avversario automatico con le stesse regole, armi e vita del giocatore. Cambiano solo mira e riflessi.
export const SFIDANTI = { recluta: { nome: 'Facile', mira: .3, attesa: 1.5, calma: .5 }, insorto: { nome: 'Medio', mira: .17, attesa: 1, calma: .75 }, leonessa: { nome: 'Difficile', mira: .045, attesa: .5, calma: 1 } };
export class Sfidante {
  constructor(s, g, livello) { this.s = s; this.g = g; this.L = SFIDANTI[livello] || SFIDANTI.insorto; this.err = 0; this.tE = 0; this.giro = -1; }
  passo() {
    const s = this.s, g = this.g, I = g.inp, L = this.L; if (this.giro !== s.giro) { this.giro = s.giro; g.mente = { t: 0, reaz: .5, giro: 1, sparo: 0, pausa: 0 }; } if (!s.inCampo(g) || s.via > 0 || s.pausaG > 0) { I.fuoco = I.sciabola = false; I.mx = I.mz = 0; return; }
    const prima = g.mente.vede, P = s.con(g, () => s.pensa(g, DT)), v = g.mente.vede; if (v && !prima) g.mente.reaz *= L.attesa; if ((this.tE -= DT) <= 0) { this.tE = .25 + s.rnd() * .3; this.err = (s.rnd() + s.rnd() - 1) * L.mira; if (s.rnd() > L.calma) g.mente.reaz = Math.max(g.mente.reaz, .3); }
    const X = P.ax - g.x, Z = P.az - g.z, c = Math.cos(this.err), k = Math.sin(this.err), d = v ? Math.hypot(v.x - g.x, v.z - g.z) : 99; Object.assign(I, { mx: P.mx, mz: P.mz, ax: g.x + X * c + Z * k, az: g.z - X * k + Z * c, fuoco: P.fuoco, scatto: g.mente.dest?.p === 9, sciabola: d < 2.6 && g.mente.reaz <= 0 });
  }
}
