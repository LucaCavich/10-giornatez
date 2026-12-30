// I cento luoghi di Brescia: qui si disegnano quelli che non sono chiese del centro o piazze (src/chiese.js, src/piazze.js, src/capitolium.js...).
// Piante da OpenStreetMap; disegno, proporzioni e colori dalle foto libere elencate in dati/facciate/CREDITI.md. Le altezze sono stime, salvo dove è indicata la fonte.
import * as K from './chiese.js?my9yvn57'; import { MAT } from './piazze.js?my9yvn57'; import { piastra, trave } from './sanfaustino.js?my9yvn57';
import { NOTEVOLI } from './notevoli-dati.js?my9yvn57'; import { stazione } from './stazione.js?my9yvn57'; import { FAI_PALAZZI } from './palazzi.js?my9yvn57'; import { LUOGHI } from './quartieri.js?my9yvn57';
const attrezzi = () => ({ ...K, MAT, piastra, trave }); // presi al momento dell'uso: i moduli si importano a vicenda
const FAI = { stazione, ...FAI_PALAZZI, ...LUOGHI };
export function notevoli(c) { const A = attrezzi(); for (const { k, n } of c.w.m.note || []) { if (!FAI[k]) continue; c.parte(c.w.m.zona || NOTEVOLI[k].solo ? 'nota-' + k : 'palazzi' + (NOTEVOLI[k].gruppo ?? (n % 4))); FAI[k](c, A, n); } }
// quali pezzi si vedono nell'anno a: 'nota-oggi' = dal 2000, 'nota-1960' = dal 1960, gli altri dall'anno di costruzione
export const vede = (nome, a) => { const k = nome.slice(5), d = +k || (k === 'oggi' ? 2000 : NOTEVOLI[k]?.dal || 0); return a >= d; };
