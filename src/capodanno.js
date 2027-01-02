// La notte di Capodanno: conto alla rovescia, fuochi e il bastoncino di stelline.
// Qui vale l'orologio di chi gioca, non l'ora di Brescia: ognuno festeggia la sua mezzanotte. Vale ogni anno.
import { progressi, scopri } from './profilo.js?mye31681';
const BR = typeof location === 'undefined', Q = new URLSearchParams(BR ? '' : location.search), QUI = !BR && ['127.0.0.1', 'localhost'].includes(location.hostname);
const SPOSTA = QUI && Q.get('ora') ? Date.parse(Q.get('ora')) - Date.now() : 0; // ?ora=2026-12-31T23:59:40 sposta l'orologio, solo sul PC di sviluppo
export const adesso = () => new Date(Date.now() + SPOSTA);
const VEDERE = 'giornatez-concerto'; // l'anno del concerto ancora da vedere
// L'anno che si festeggia, se siamo tra le 22 del 31 e le 3 dell'1. Altrimenti 0
export function notte(d = adesso()) { const m = d.getMonth(), g = d.getDate(), h = d.getHours(); return m === 11 && g === 31 && h >= 22 ? d.getFullYear() + 1 : m === 0 && g === 1 && h < 3 ? d.getFullYear() : 0; }
export const primo = (d = adesso()) => d.getMonth() === 0 && d.getDate() === 1 ? d.getFullYear() : 0;
export const vigilia = (d = adesso()) => d.getMonth() === 11 && d.getDate() === 31;
export const manca = (d = adesso()) => new Date(d.getFullYear() + 1, 0, 1) - d;
const orologio = ms => { const s = Math.ceil(ms / 1000), p = n => String(n).padStart(2, '0'); return `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; };
const daVedere = v => { try { if (v === undefined) return +localStorage.getItem(VEDERE) || 0; localStorage.setItem(VEDERE, v); } catch { /* niente memoria nel browser */ } return 0; };
export const vistoConcerto = () => daVedere(0);
const DOVE = 'Lo prendi in mano da «Il tuo personaggio», alla voce Oggetti.';

// Il bastoncino: basta finire una partita nella notte di Capodanno, com'è andata non conta
export function partita(d = adesso()) { return notte(d) && scopri('capodanno') ? `<p class="novita"><b>Bastoncino di stelline sbloccato.</b> ${DOVE}</p>` : ''; }
// Il concerto: si apre a chi si collega il 1° gennaio, a qualunque ora, e da lì in poi si rivede quando si vuole. Restituisce l'anno, oppure 0
export const concertoAperto = (p = progressi()) => Math.max(0, ...Object.keys(p).map(k => +/^cap_m(\d{4})$/.exec(k)?.[1] || 0));
// Il 1° gennaio lo sblocca chiunque. Chi aveva la pagina aperta da prima di mezzanotte (nata) lo vede partire subito, ovunque sia: restituisce l'anno. Per chi arriva dopo resta «da vedere»: parte alla prima partita
export function presenza(d = adesso(), nata = Infinity) { const a = primo(d); if (!a || !scopri('cap_m' + a)) return 0; if (nata < new Date(a, 0, 1).getTime()) return a; daVedere(a); return 0; }
// Il riquadro nella pagina iniziale
export function riquadro(d = adesso()) {
  const a = notte(d) || primo(d), p = progressi(); if (!a && !vigilia(d)) return ''; const prima = d.getMonth(), n = a || d.getFullYear() + 1, mio = concertoAperto(p) === n;
  const stelle = !prima && !notte(d) ? '' : p.capodanno ? 'Il bastoncino di stelline è già tuo.' : `Finisci una partita ${prima ? 'tra le 22 e le 3' : 'entro le 3'}: il <b>bastoncino di stelline</b> è tuo.`;
  return `<div class="auguri capo">${prima ? `<strong>${orologio(manca(d))}</strong><span>al ${n}. A mezzanotte <b>concerto in piazza della Loggia</b>: chi si collega entro il 1° gennaio, poi lo rivede quando vuole. ${stelle}</span>` : `<strong>Buon ${n}!</strong><span>${mio ? 'Oggi c\'è il <b>concerto in piazza della Loggia</b>. <button class="link" data-concerto>Guarda il concerto</button> ' : ''}${stelle}</span>`}</div>`;
}

// ---------- quello che si vede ----------
const TINTE = ['#ffd27a', '#ff5a3c', '#7fd0ff', '#8be08a', '#ff8fd0', '#ffffff'];
export class Capodanno {
  constructor(suona, concerto) { this.suona = suona; this.concerto = concerto; this.nata = adesso().getTime(); this.ult = -1; this.fine = 0; const c = this.c = document.createElement('div'); c.id = 'conto'; c.hidden = true; c.setAttribute('aria-live', 'polite'); document.body.append(c); this.scrivi = (t, k) => { if (this.t !== t) { this.t = t; c.innerHTML = t; } if (c.className !== k) c.className = k; c.hidden = !t; }; }
  passo(stato, inPartita) { // cinque volte al secondo. inPartita: si sta giocando da soli, quindi si può interrompere
    const d = adesso(), a = presenza(d, this.nata), r = document.getElementById('capo'); if (r) { const h = riquadro(d); if (r._h !== h) { r._h = h; r.innerHTML = h; } }
    if (a) this.daFare = a; else if (inPartita && primo(d) && daVedere() === primo(d)) this.daFare = primo(d); if (this.daFare && !document.hidden) { const n = this.daFare; if (!primo(d)) this.daFare = 0; else { const c = this.concerto(n, () => this.saluta(n, true)); if (c === null) return; /* sta cambiando quartiere: si riprova tra poco */ this.daFare = 0; if (c) { this.scrivi('', ''); return; } return this.festeggia(n); } }
    if (performance.now() < this.fine) return;
    if (!vigilia(d)) return this.scrivi('', ''); const ms = manca(d), s = Math.ceil(ms / 1000), n = d.getFullYear() + 1;
    if (s <= 10) { if (s !== this.ult) { this.ult = s; this.suona('cassa'); } this.scrivi(`<b>${s}</b>`, 'ultimi'); } else if (notte(d) && (stato === 'gioco' || stato === 'pausa')) this.scrivi(`<b>${orologio(ms)}</b> al ${n}`, 'piccolo'); else this.scrivi('', '');
  }
  // dopo il concerto, oppure al suo posto se si gioca in compagnia: lì la partita degli altri non si può fermare
  saluta(a, fatto) { this.fine = performance.now() + 12000; this.scrivi(`<b>Buon ${a}!</b><span>${fatto ? 'Il concerto è tuo: lo rivedi quando vuoi' : 'In piazza della Loggia c\'è il concerto: te lo godi dopo la partita'}, da «Altre storie e sfide». ${progressi().capodanno || !notte() ? '' : 'Finisci una partita entro le 3 e ricevi il bastoncino di stelline.'}</span>`, fatto ? 'auguroni dopo' : 'auguroni'); }
  festeggia(a) {
    this.saluta(a, false); this.suona('capodanno'); this.fuochi();
  }
  fuochi() { // su un foglio trasparente sopra a tutto: si vedono anche guardando la città dall'alto, e i tocchi passano sotto
    const K = document.createElement('canvas'), k = K.getContext('2d'), P = [], calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; K.id = 'fuochi'; document.body.append(K); let t = 0, pr = performance.now(), prossimo = 0;
    const giro = ora => { const vero = Math.max(0, ora - pr) / 1000, dt = Math.min(.05, vero); pr = ora; t += vero; if (t > 13) { K.remove(); return; } const W = K.width = innerWidth, H = K.height = innerHeight, S = Math.min(W, H);
      if (t < 11.2 && t >= prossimo) { prossimo = t + (calmo ? 2 : .12 + Math.random() * .28); const x = W * (.1 + Math.random() * .8), y = H * (.08 + Math.random() * .42), c = TINTE[Math.random() * TINTE.length | 0], n = calmo ? 24 : 60, f = S * (.25 + Math.random() * .3); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, v = f * (i % 2 ? 1 : .6) * (.9 + Math.random() * .2); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: 1.1 + Math.random() * .7, c }); } if (Math.random() < .25) this.suona('botto', .22); }
      k.fillStyle = `rgba(8,12,34,${.42 * Math.min(1, t, 13 - t)})`; k.fillRect(0, 0, W, H); k.lineCap = 'round'; k.globalCompositeOperation = 'lighter'; for (let i = P.length; i--;) { const p = P[i]; if ((p.t += dt) > p.d) { P.splice(i, 1); continue; } p.vx *= 1 - 1.6 * dt; p.vy = p.vy * (1 - 1.6 * dt) + S * .16 * dt; p.x += p.vx * dt; p.y += p.vy * dt; k.globalAlpha = (1 - p.t / p.d) ** .8; k.strokeStyle = p.c; k.lineWidth = Math.max(2.4, S * .006); k.beginPath(); k.moveTo(p.x, p.y); k.lineTo(p.x - p.vx * .1, p.y - p.vy * .1); k.stroke(); }
      requestAnimationFrame(giro); }; requestAnimationFrame(giro);
  }
}
