// Giocatore automatico: serve a misurare la difficoltà (npm run prova) e a mostrare il gioco da solo (?bot).
import { Campo } from './mondo.js?my0wqmfu';

export class Bot {
  constructor(sim, { bravura = 1, rioni = ['vittoria', 'speri', 'sanfaustino', 'duomo', 'pallata'] } = {}) {
    this.s = sim; this.b = bravura; this.piano = rioni; this.t = 0; this.meta = null; this.posti = null;
    this.campo = new Campo(sim.w); this.casa = new Campo(sim.w); this.casa.avvia([sim.rioni[0].c]).passo();
  }
  strozzature() { // dove passano le colonne vicino al centro: lì servono barricate
    const s = this.s, w = s.w, best = [];
    for (const p of w.porte) {
      let c = p.c, prec = c, m = null;
      for (let k = 0; k < 4000 && c >= 0; k++) {
        const d = this.casa.dist(c);
        if (d < 85 && d > 25) { const x = w.cx(c), z = w.cz(c), a = Math.atan2(w.cx(prec) - x, w.cz(prec) - z), q = s.progetto(x, z, a); if (q?.chiusa && (!m || q.len < m.len)) m = { x, z, a, len: q.len }; }
        prec = c; c = this.casa.prossima(c);
      }
      if (m && !best.some(b => Math.hypot(b.x - m.x, b.z - m.z) < 8)) best.push(m);
    }
    return best;
  }
  vai(x, z) { const c = this.s.w.vicino(x, z); if (this.meta !== c) { this.meta = c; this.campo.avvia([c], { costoBarr: 3 }).passo(); } }
  passo() {
    const s = this.s, g = s.g, I = s.inp, w = s.w; this.t++;
    if (s.fase === 'scelta') {
      const pref = ['muratori', 'polvere', 'pelle', 'cantiere', 'armeria', 'coraggio']; let k = 0, m = 99;
      s.scelte.forEach((p, i) => { const q = pref.indexOf(p.id); if (q >= 0 && q < m) { m = q; k = i; } }); s.scegli(k); return;
    }
    I.mx = I.mz = 0; I.fuoco = I.sciabola = I.azione = I.scatto = false;
    if (g.morto) { this.meta = null; return; }
    let ne = null, dn = 28, vicini = 0;
    for (const n of s.nemici) { const d = Math.hypot(n.x - g.x, n.z - g.z); if (d < 9) vicini++; if (d < dn && w.vista(g.x, g.z, n.x, n.z)) { dn = d; ne = n; } }
    if (this.t % 15 === 0) this.decidi(vicini);
    if (this.meta != null && this.campo.d) {
      const c = w.i(g.x, g.z), n = this.campo.prossima(c), d = this.campo.dist(c);
      if (n >= 0 && d > 1.5) { I.mx = w.cx(n) - g.x; I.mz = w.cz(n) - g.z; I.scatto = d > 25; }
    }
    if (ne) {
      const e = (1 - this.b) * 2.5; I.ax = ne.x + (s.rnd() - .5) * e; I.az = ne.z + (s.rnd() - .5) * e;
      g.arma = s.ris.munizioni > 30 ? (vicini > 3 ? 1 : dn < 22 && s.nemici.length > 10 ? 2 : 0) : 0; I.fuoco = this.t % 30 < 30 * this.b; I.sciabola = dn < 2.8;
      if (vicini >= 6 && s.ris.munizioni > 50) s.bomba();
      if (g.cdD <= 0 && (s.idP === 'cidneo' ? s.barricate.some(b => b.hp < b.max * .4) : vicini >= 5)) s.usaDote();
      if (dn < 5 && g.hp < g.max * .9) { I.mx = g.x - ne.x; I.mz = g.z - ne.z; I.scatto = g.hp < 40; }
    } else { I.ax = g.x + I.mx; I.az = g.z + I.mz + .01; }
    const az = s.azione;
    if (az && dn > 7 && !(az.costo > s.ris.materiali) && (az.tipo !== 'migliora' || s.barricate.length >= 3)) I.azione = true;
    for (const b of s.bombe) if (Math.hypot(b.x - g.x, b.z - g.z) < b.r + .5) { I.mx = g.x - b.x; I.mz = g.z - b.z; I.scatto = true; I.azione = false; }
  }
  decidi(vicini) {
    const s = this.s, g = s.g, L = s.rioni[0]; if (vicini > 7) return;
    this.posti ??= this.strozzature();
    const dist = q => Math.hypot(q.x - g.x, q.z - g.z);
    if (g.cdP <= 0) { const c = s.colonna(); if (c?.u && !s.nemici.some(n => Math.hypot(n.x - c.r.x, n.z - c.r.z) < 25)) s.partenza(); }
    if (s.ris.memoria >= 32 && s.contaBande() < s.maxBande() && s.rioneVicino(20)?.preso) {
      const n = s.bande.length, b = s.evoca(n % 3 === 2 ? 2 : n % 2 ? 0 : 1), p = this.posti[n % this.posti.length];
      if (b && p) s.manda(b, p.x - Math.sin(p.a) * 3, p.z - Math.cos(p.a) * 3);
    }
    { const p = s.casse.filter(c => c.tipo === 'potere').sort((a, b) => dist(a) - dist(b))[0]; if (p && dist(p) < 24) return this.vai(p.x, p.z); }
    if (g.hp < g.max * .5) { const p = s.casse.filter(c => c.tipo === 'piatto').sort((a, b) => dist(a) - dist(b))[0]; if (p && dist(p) < 130) return this.vai(p.x, p.z); }
    const A = s.asino; if (A && A.stato !== 'fuga') { const f = A.hp < A.max * .5 && s.casse.filter(c => c.tipo === 'fieno').sort((a, b) => dist(a) - dist(b))[0]; if (f && dist(f) < 60) return this.vai(f.x, f.z); if (dist(A) < 5) { this.meta = null; return; } if (this.meta != null && Math.hypot(s.w.cx(this.meta) - A.x, s.w.cz(this.meta) - A.z) < 9) return; return this.vai(A.x, A.z); }
    if (s.t - L.colpito < 4) return this.vai(L.x, L.z);
    const attacco = [...s.rioni.filter(r => r.preso && s.t - r.colpito < 3), ...s.barricate.filter(b => s.t - b.colpita < 3 || b.hp < b.max * .5)].sort((a, b) => dist(a) - dist(b))[0];
    if (attacco) return this.vai(attacco.x, attacco.z);
    const r = this.piano.map(id => s.rioni.find(r => r.id === id)).find(r => !r.preso && s.inFronte(r)); if (r && g.hp > g.max * .55 && (s.presi().length < 2 || s.barricate.length > 2)) return this.vai(r.x, r.z);
    const M = s.macchine().sort((a, b) => dist(a) - dist(b))[0]; if (M && g.hp > g.max * .6) return this.vai(M.x, M.z);
    const manca = this.posti.find(p => !s.barrVicina(p.x, p.z, 5));
    if (manca && s.ris.materiali > 30) { if (dist(manca) < 7) { s.costruisci(manca.x, manca.z, manca.a); return; } return this.vai(manca.x - Math.sin(manca.a) * 2, manca.z - Math.cos(manca.a) * 2); }
    if (s.sos && g.hp > g.max * .6) return this.vai(s.sos.x, s.sos.z);
    if (s.ris.memoria >= 32 && s.contaBande() < s.maxBande()) return this.vai(L.x, L.z);
    const deb = s.barricate.filter(b => b.liv < 3 || b.hp < b.max).sort((a, b) => a.liv - b.liv)[0]; if (deb && s.ris.materiali > 50) return this.vai(deb.x, deb.z);
    this.vai(L.x, L.z);
  }
}
