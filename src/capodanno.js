// La notte di Capodanno: conto alla rovescia, fuochi e il bastoncino di stelline.
// Qui vale l'orologio di chi gioca, non l'ora di Brescia: ognuno festeggia la sua mezzanotte. Vale ogni anno.
import { progressi, scopri } from './profilo.js?my8nvceo';
const BR = typeof location === 'undefined', Q = new URLSearchParams(BR ? '' : location.search), QUI = !BR && ['127.0.0.1', 'localhost'].includes(location.hostname);
const SPOSTA = QUI && Q.get('ora') ? Date.parse(Q.get('ora')) - Date.now() : 0; // ?ora=2026-12-31T23:59:40 sposta l'orologio, solo sul PC di sviluppo
export const adesso = () => new Date(Date.now() + SPOSTA);
const VIC = 6e5, VISTO = 'giornatez-vigilia';
// L'anno che si festeggia, se siamo tra le 22 del 31 e le 3 dell'1. Altrimenti 0
export function notte(d = adesso()) { const m = d.getMonth(), g = d.getDate(), h = d.getHours(); return m === 11 && g === 31 && h >= 22 ? d.getFullYear() + 1 : m === 0 && g === 1 && h < 3 ? d.getFullYear() : 0; }
export const vigilia = (d = adesso()) => d.getMonth() === 11 && d.getDate() === 31;
export const manca = (d = adesso()) => new Date(d.getFullYear() + 1, 0, 1) - d;
const orologio = ms => { const s = Math.ceil(ms / 1000), p = n => String(n).padStart(2, '0'); return `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; };
const visto = v => { try { if (v === undefined) return +localStorage.getItem(VISTO) || 0; localStorage.setItem(VISTO, v); } catch { /* niente memoria nel browser */ } return 0; };
const DOVE = 'Lo prendi in mano da «Il tuo personaggio», alla voce Oggetti.';

// Servono tutt'e due le cose, in qualunque ordine: esserci a mezzanotte e firmare un risultato
function premio(a) { const p = progressi(); return !!(p['cap_m' + a] && p['cap_f' + a]) && scopri('capodanno'); }
export function firma(d = adesso()) {
  const a = notte(d); if (!a) return ''; scopri('cap_f' + a); if (premio(a)) return `<p><b>Bastoncino di stelline sbloccato.</b> ${DOVE}</p>`; const p = progressi();
  return p.capodanno ? '' : p['cap_m' + a] || d.getMonth() ? `<p><b>Risultato di Capodanno registrato.</b> Resta collegato a mezzanotte e il bastoncino di stelline è tuo.</p>` : '';
}
// Chi c'era: il gioco aperto negli ultimi dieci minuti dell'anno e di nuovo nei primi dieci. Così non perde il premio chi blocca il telefono per il brindisi
export function presenza(d = adesso()) {
  const t = d.getTime(); if (vigilia(d)) { if (manca(d) <= VIC && t - visto() > 2000) visto(t); return 0; }
  const a = notte(d), m = a && new Date(a, 0, 1).getTime(); return a && t - m < VIC && visto() >= m - VIC && visto() < m && scopri('cap_m' + a) ? a : 0;
}
// Il riquadro nella pagina iniziale
export function riquadro(d = adesso()) {
  const a = notte(d), p = progressi(); if (!a && !vigilia(d)) return ''; const n = a || d.getFullYear() + 1;
  const come = p.capodanno ? 'Il bastoncino di stelline è già tuo.' : d.getMonth() ? `Resta collegato a mezzanotte e firma un risultato in classifica tra le 22 e le 3: ricevi il <b>bastoncino di stelline</b>.${p['cap_f' + n] ? ' Il risultato c\'è già.' : ''}` : p['cap_m' + n] ? 'C\'eri. Ora firma un risultato in classifica entro le 3 e il <b>bastoncino di stelline</b> è tuo.' : 'Gli zombie hanno fatto tardi.';
  return `<div class="auguri capo">${d.getMonth() ? `<strong>${orologio(manca(d))}</strong><span>al ${n}. ${come}</span>` : `<strong>Buon ${n}!</strong><span>${come}</span>`}</div>`;
}

// ---------- quello che si vede ----------
const TINTE = ['#ffd27a', '#ff5a3c', '#7fd0ff', '#8be08a', '#ff8fd0', '#ffffff'];
export class Capodanno {
  constructor(suona) { this.suona = suona; this.ult = -1; this.fine = 0; const c = this.c = document.createElement('div'); c.id = 'conto'; c.hidden = true; c.setAttribute('aria-live', 'polite'); document.body.append(c); this.scrivi = (t, k) => { if (this.t !== t) { this.t = t; c.innerHTML = t; } if (c.className !== k) c.className = k; c.hidden = !t; }; }
  passo(stato) { // cinque volte al secondo
    const d = adesso(), a = presenza(d), r = document.getElementById('capo'); if (r) { const h = riquadro(d); if (r._h !== h) { r._h = h; r.innerHTML = h; } }
    if (a) return this.festeggia(a); if (performance.now() < this.fine) return;
    if (!vigilia(d)) return this.scrivi('', ''); const ms = manca(d), s = Math.ceil(ms / 1000), n = d.getFullYear() + 1;
    if (s <= 10) { if (s !== this.ult) { this.ult = s; this.suona('cassa'); } this.scrivi(`<b>${s}</b>`, 'ultimi'); } else if (notte(d) && (stato === 'gioco' || stato === 'pausa')) this.scrivi(`<b>${orologio(ms)}</b> al ${n}`, 'piccolo'); else this.scrivi('', '');
  }
  festeggia(a) {
    this.fine = performance.now() + 12000; const vinto = premio(a), p = progressi(); this.scrivi(`<b>Buon ${a}!</b><span>${vinto ? `Il bastoncino di stelline è tuo. ${DOVE}` : p.capodanno ? 'Gli zombie, intanto, sono ancora quelli dell\'anno scorso.' : 'C\'eri. Ora firma un risultato in classifica entro le 3 e il bastoncino di stelline è tuo.'}</span>`, 'auguroni'); this.suona('capodanno'); this.fuochi();
  }
  fuochi() { // su un foglio trasparente sopra a tutto: si vedono anche guardando la città dall'alto, e i tocchi passano sotto
    const K = document.createElement('canvas'), k = K.getContext('2d'), P = [], calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; K.id = 'fuochi'; document.body.append(K); let t = 0, pr = performance.now(), prossimo = 0;
    const giro = ora => { const vero = Math.max(0, ora - pr) / 1000, dt = Math.min(.05, vero); pr = ora; t += vero; if (t > 13) { K.remove(); return; } const W = K.width = innerWidth, H = K.height = innerHeight, S = Math.min(W, H);
      if (t < 11.2 && t >= prossimo) { prossimo = t + (calmo ? 2 : .12 + Math.random() * .28); const x = W * (.1 + Math.random() * .8), y = H * (.08 + Math.random() * .42), c = TINTE[Math.random() * TINTE.length | 0], n = calmo ? 24 : 60, f = S * (.25 + Math.random() * .3); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, v = f * (i % 2 ? 1 : .6) * (.9 + Math.random() * .2); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: 1.1 + Math.random() * .7, c }); } if (Math.random() < .25) this.suona('botto', .22); }
      k.fillStyle = `rgba(8,12,34,${.42 * Math.min(1, t, 13 - t)})`; k.fillRect(0, 0, W, H); k.lineCap = 'round'; k.globalCompositeOperation = 'lighter'; for (let i = P.length; i--;) { const p = P[i]; if ((p.t += dt) > p.d) { P.splice(i, 1); continue; } p.vx *= 1 - 1.6 * dt; p.vy = p.vy * (1 - 1.6 * dt) + S * .16 * dt; p.x += p.vx * dt; p.y += p.vy * dt; k.globalAlpha = (1 - p.t / p.d) ** .8; k.strokeStyle = p.c; k.lineWidth = Math.max(2.4, S * .006); k.beginPath(); k.moveTo(p.x, p.y); k.lineTo(p.x - p.vx * .1, p.y - p.vy * .1); k.stroke(); }
      requestAnimationFrame(giro); }; requestAnimationFrame(giro);
  }
}
