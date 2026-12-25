// Il profilo salvato su questo dispositivo: personaggio creato e progressi.
import { ABITI, aperto, BASE, buono, OGGETTI, somma, TESTE } from './guardaroba.js?my2ao2xg';
import { PERSONAGGI } from './regole.js?my2ao2xg';
const leggi = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, scrivi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* niente memoria nel browser */ } };
const PR = 'giornatez-progressi', PF = 'giornatez-profilo';
// La prima volta si parte da quello che il dispositivo ricorda già: partite firmate, record vinti, addestramento
function daPrima() {
  let pr = {}; for (const v of leggi('giornatez-classifica') || []) pr = somma(pr, { scenario: v.scenario, livello: v.livello, vinta: v.vinta, uccisi: v.uccisi, stat: { salvi: v.salvi } }).pr;
  for (const [k, r] of Object.entries(leggi('giornatez') || {})) { const [l, s = 'giornate'] = k.split('-').reverse(); if (r?.vinta && !pr['v_' + s]) pr = somma(pr, { scenario: s, livello: l, vinta: true }).pr; }
  try { if (localStorage.getItem('giornatez-scuola')) pr.scuola = 1; } catch { /* niente memoria */ } return pr;
}
export const progressi = () => { let p = leggi(PR); if (!p || typeof p !== 'object') scrivi(PR, p = daPrima()); return p; };
export function registraPartita(x) { const r = somma(progressi(), x); scrivi(PR, r.pr); return r.nuovi; }
export function profilo() {
  const p = leggi(PF), pr = progressi(); if (!p) return null; const asp = buono(p.asp) || BASE.slice(); if (!aperto(TESTE[asp[8]], pr)) asp[8] = 0; if (!aperto(ABITI[asp[9]], pr)) asp[9] = 0;
  return { base: Object.hasOwn(PERSONAGGI, p.base) && aperto(PERSONAGGI[p.base], pr) ? p.base : 'juan', asp, ogg: OGGETTI[p.ogg] && aperto(OGGETTI[p.ogg], pr) ? p.ogg : 0, attivo: p.attivo !== false };
}
export const salvaProfilo = p => scrivi(PF, p);
export const giocabili = () => { const pr = progressi(); return Object.keys(PERSONAGGI).filter(k => aperto(PERSONAGGI[k], pr)); };
export function scopri(k) { const pr = progressi(); if (pr[k]) return false; scrivi(PR, { ...pr, [k]: 1 }); return true; } // segreti trovati fuori dalle partite
