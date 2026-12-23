// Comandi per telefono e tablet. Pollice sinistro: movimento (a fondo corri). Mira e tiro sono automatici;
// trascinando a destra si mira a mano. I pulsanti che non servono in quel momento non si vedono.
import { ARMI } from './regole.js?my0dlrfp';
const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search);
// A chi si mira: i nemici, oppure gli altri giocatori se è un duello
const bersagli = sim => sim.duello ? sim.gio.filter(o => o !== sim.g && sim.inCampo(o)) : sim.nemici;
export const TOCCO = Q.has('tocco') || matchMedia('(hover:none) and (pointer:coarse)').matches;
const IPHONE = /iPhone|iPod/.test(navigator.userAgent), APP = matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches || navigator.standalone;
export const consiglioIphone = TOCCO && IPHONE && !APP;
// Telefono in piedi: inquadratura più larga, pulsanti e scritte in un'altra disposizione (stile.css)
export const inPiedi = () => TOCCO && innerHeight > innerWidth;
// Schermo intero, bloccato nel verso scelto ('auto' = come si tiene il telefono adesso, così non si gira per sbaglio a metà partita).
// Vale solo dentro a un tocco; dove il browser non lo permette (iPhone) non succede niente
export async function schermoIntero(verso = 'auto') {
  if (!TOCCO) return; const d = document.documentElement, dritto = inPiedi();
  try { if (!document.fullscreenElement && !APP) await Promise.race([new Promise(r => setTimeout(r, 1200)), d.requestFullscreen?.({ navigationUI: 'hide' }) ?? d.webkitRequestFullscreen?.()]); } catch { /* non permesso */ }
  try { await screen.orientation?.lock?.(verso === 'alto' || (verso === 'auto' && dritto) ? 'portrait' : 'landscape'); } catch { /* non permesso */ }
}
const RAGGIO = 44, CORSA = 66, MAX = 80;
export class Tocco {
  // f: { gioca() vero se si sta giocando, sim(), pausa(), mappa() }
  constructor(f) {
    this.f = f; this.sx = this.dx = this.barr = null; this.rinforza = false; this.passo = [0, 1]; this.bers = null;
    document.body.classList.add('tocco');
    const giu = (id, h) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (f.gioca()) h(e); });
    $('dita').addEventListener('pointerdown', e => {
      e.preventDefault(); if (!f.gioca()) return; const s = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 };
      if (e.clientX < innerWidth * .45) { if (!this.sx) this.sx = s; } else if (!this.dx) this.dx = s; this.disegna();
    });
    addEventListener('pointermove', e => {
      for (const s of [this.sx, this.dx, this.barr]) if (s?.id === e.pointerId) {
        const V = f.vista(); if (V && s === this.dx) { V.gira((e.clientX - (s.px ?? s.x0)) * .0055, (e.clientY - (s.py ?? s.y0)) * .0045); s.px = e.clientX; s.py = e.clientY; continue; }
        s.x = e.clientX - s.x0; s.y = e.clientY - s.y0; const d = Math.hypot(s.x, s.y); // la base segue il dito, così non si "perde" la levetta
        if (d > MAX && s !== this.barr) { const k = (d - MAX) / d; s.x0 += s.x * k; s.y0 += s.y * k; s.x -= s.x * k; s.y -= s.y * k; } this.disegna();
      }
    });
    const su = e => {
      if (this.sx?.id === e.pointerId) this.sx = null; if (this.dx?.id === e.pointerId) this.dx = null; if (this.ripId === e.pointerId) this.rinforza = false;
      if (this.barr?.id === e.pointerId) { this.barr = null; if (e.type === 'pointerup' && f.gioca()) f.sim().costruisci(); } this.disegna();
    };
    addEventListener('pointerup', su); addEventListener('pointercancel', su);
    giu('tDote', () => f.sim().usaDote()); giu('tBomba', () => f.sim().bomba()); giu('tArma', () => { const g = f.sim().g; do g.arma = (g.arma + 1) % ARMI.length; while (g.armi && !g.armi.has(g.arma)); });
    giu('tBarr', e => { this.barr = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }; });
    giu('tOrdina', () => f.elenco('ordini')); giu('tDifese', () => f.elenco('difese')); giu('tViaggia', () => f.elenco('viaggi')); $('tVista').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); f.cambia(); }); giu('meta', () => f.sim().partenza()); giu('mini', () => f.mappa()); giu('tPausa', () => f.pausa());
    giu('azione', e => { this.rinforza = true; this.ripId = e.pointerId; });
    giu('bande', e => { const b = e.target.closest('[data-b]'); if (b) f.sim().evoca(+b.dataset.b); });
    for (const t of ['gesturestart', 'dblclick']) addEventListener(t, e => e.preventDefault());
  }
  lascia() { this.sx = this.dx = this.barr = null; this.rinforza = false; this.disegna(); }
  disegna() { for (const [id, s] of [['levaS', this.sx], ['levaD', this.f.vista() ? null : this.dx]]) { const e = $(id); e.hidden = !s; if (!s) continue; e.style.left = s.x0 + 'px'; e.style.top = s.y0 + 'px'; e.classList.toggle('corre', id === 'levaS' && Math.hypot(s.x, s.y) > CORSA); const d = Math.hypot(s.x, s.y) || 1, k = Math.min(1, RAGGIO / d); e.firstElementChild.style.transform = `translate(${s.x * k}px,${s.y * k}px)`; } }
  // Contro il computer la mira automatica ha i riflessi e la mano di una persona: senza, si vincerebbe stando fermi
  mano(sim, b) { this.pronto = true; if (!sim.contro) return 0; if (this.visto !== b || sim.t - this.tV > .6 || sim.t < this.tV) this.da = sim.t; this.visto = b; this.tV = sim.t; this.pronto = sim.t - this.da > .35; if (!(sim.t < this.tM) || this.tM - sim.t > 1) { this.tM = sim.t + .25 + Math.random() * .3; this.sba = (Math.random() + Math.random() - 1) * .13; } return this.sba; }
  // Il bersaglio più vicino che si può colpire davvero (a tiro e senza muri in mezzo)
  cerca(sim) {
    const g = sim.g, R = ARMI[g.arma].portata * .92; let n = 0;
    for (const q of bersagli(sim).map(q => [Math.hypot(q.x - g.x, q.z - g.z) - (q === this.bers ? 1.5 : 0), q]).filter(q => q[0] < R && q[1].hp > 0).sort((a, b) => a[0] - b[0])) { if (sim.w.vista(g.x, g.z, q[1].x, q[1].z)) return q[1]; if (++n > 7) break; }
    return null;
  }
  comandi(sim) {
    const I = sim.inp, g = sim.g, s = this.sx, d = this.dx, m = s ? Math.hypot(s.x, s.y) : 0, a = sim.azione; I.mx = I.mz = 0; I.smonta = false;
    if (m > 9) { I.mx = s.x / m; I.mz = s.y / m; this.passo = [I.mx, I.mz]; } I.scatto = m > CORSA;
    this.bers = this.cerca(sim); const b = this.bers, md = d ? Math.hypot(d.x, d.y) : 0, vic = b ? Math.hypot(b.x - g.x, b.z - g.z) : 99; let v = this.passo, L = 10; I.fuoco = false;
    if (this.barr) { const k = Math.hypot(this.barr.x, this.barr.y); if (k > 24) v = [this.barr.x / k, this.barr.y / k]; } // trascinando il pulsante si gira la barricata
    else if (md > 12) { v = [d.x / md, d.y / md]; L = 6 + 11 * md / MAX; I.fuoco = true; }
    else if (b) { const e = this.mano(sim, b), c = Math.cos(e), k = Math.sin(e), X = (b.x - g.x) / vic, Z = (b.z - g.z) / vic; v = [X * c + Z * k, Z * c - X * k]; L = vic; I.fuoco = this.pronto; }
    I.ax = g.x + v[0] * L; I.az = g.z + v[1] * L; I.sciabola = !this.barr && vic < 2.6;
    const V = this.f.vista(); if (V) { // in prima persona si spara a chi sta nel mirino, con un po' d'aiuto
      if (m > 9) [I.mx, I.mz] = V.verso(-s.y / m, s.x / m); let q = null, best = .2; for (const n of bersagli(sim)) { const X = n.x - g.x, Z = n.z - g.z, L = Math.hypot(X, Z); if (n.hp <= 0 || L > ARMI[g.arma].portata * .92) continue; let e = Math.abs(Math.atan2(X, Z) - V.a) % 6.2832; if (e > Math.PI) e = 6.2832 - e; e -= Math.min(.25, .7 / L); if (e < best && sim.w.vista(g.x, g.z, n.x, n.z)) { best = e; q = n; } }
      this.bers = q; const e = q ? this.mano(sim, q) : 0; I.fuoco = !!q && (!sim.contro || this.pronto); if (q) { const c = Math.cos(e), k = Math.sin(e), X = q.x - g.x, Z = q.z - g.z; I.ax = g.x + X * c + Z * k; I.az = g.z + Z * c - X * k; } else [I.ax, I.az] = V.punto(g); }
    I.azione = this.rinforza || (a?.tipo === 'ripara' && m <= 9 && md <= 12 && vic > 12); // da fermi, senza nemici addosso, si ripara da soli
  }
  hud(sim) {
    const g = sim.g, D = sim.p.dote, vivo = !g.morto; $('tDote').style.setProperty('--k', g.cdD > 0 ? 1 - g.cdD / D.attesa : 1); $('tDote').classList.toggle('no', g.cdD > 0); $('tDoteN').textContent = g.cdD > 0 ? Math.ceil(g.cdD) : D.nome;
    $('tBomba').classList.toggle('no', sim.ris.munizioni < 14); $('tBarr').classList.toggle('no', sim.ris.materiali < 12); $('tArmaN').textContent = ARMI[g.arma].nome;
    const gio = vivo && !g.viaggio && !g.fuori, f = sim.fermata(), qui = sim.rioneVicino(22); $('tOrdina').hidden = !gio || !sim.mie().length; $('tDifese').hidden = !gio || !qui?.preso || sim.ris.materiali < 25; const m = gio && sim.mete().length; $('tViaggia').hidden = !m; if (m) $('tViaggia').textContent = f ? 'Metro' : 'Canali';
    $('bande').classList.toggle('vicino', vivo && sim.contaBande() < sim.maxBande() && sim.rioni.some(r => r.preso && Math.hypot(r.x - g.x, r.z - g.z) < 22));
    $('azione').classList.toggle('tocca', sim.azione?.tipo === 'migliora' && !this.barr && vivo);
  }
}
