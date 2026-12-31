// I cento luoghi di Brescia: qui si disegnano quelli che non sono chiese del centro o piazze (src/chiese.js, src/piazze.js, src/capitolium.js...).
// Piante da OpenStreetMap; disegno, proporzioni e colori dalle foto libere elencate in dati/facciate/CREDITI.md. Le altezze sono stime, salvo dove è indicata la fonte.
import * as K from './chiese.js?myau3f4y'; import { MAT } from './piazze.js?myau3f4y'; import { piastra, trave } from './sanfaustino.js?myau3f4y';
import { NOTEVOLI } from './notevoli-dati.js?myau3f4y'; import { stazione } from './stazione.js?myau3f4y'; import { FAI_PALAZZI } from './palazzi.js?myau3f4y'; import { LUOGHI } from './quartieri.js?myau3f4y';
const attrezzi = () => ({ ...K, MAT, piastra, trave }); // presi al momento dell'uso: i moduli si importano a vicenda
const FAI = { stazione, ...FAI_PALAZZI, ...LUOGHI };
export function notevoli(c) { const A = attrezzi(); for (const { k, n } of c.w.m.note || []) { if (!FAI[k]) continue; c.parte(c.w.m.zona || NOTEVOLI[k].solo ? 'nota-' + k : 'palazzi' + (NOTEVOLI[k].gruppo ?? (n % 4))); FAI[k](c, A, n); } }
// quali pezzi si vedono nell'anno a: 'nota-oggi' = dal 2000, 'nota-1960' = dal 1960, gli altri dall'anno di costruzione
export const vede = (nome, a) => { const k = nome.slice(5), d = +k || (k === 'oggi' ? 2000 : NOTEVOLI[k]?.dal || 0); return a >= d; };
