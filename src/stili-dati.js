// Edifici del centro rifatti a mano: colore e tipo dei muri senza facciata su misura (0 intonaco, 1 chiesa, 2 conci, 3 moderno, 5 sassi)
import { MURI_CHIESE, ALTEZZE_CHIESE } from './chiese-dati.js?mye31681';
import { NOTEVOLI } from './notevoli-dati.js?mye31681';
import { ALTEZZE } from './sanfaustino-dati.js?mye31681';
export const STILI = { 643: ['#ded8ca', 3], 645: ['#ded8ca', 3], 644: ['#b5a48c', 5], 642: ['#b5a48c', 3], 1040: ['#b5a48c', 5], 56: ['#e0dacc', 3], 1535: ['#e0dacc', 3], 1536: ['#e0dacc', 3], 62: ['#dcd6c8', 3], 1043: ['#dcd6c8', 5], 314: ['#ddd6c6', 3], 1047: ['#d8d0bf', 3], 1046: ['#d8d0bf', 3], 1041: ['#d8d0bf', 3], 68: ['#d99a62', 0], 270: ['#e9e4d8', 3], 756: ['#ddd3bf', 3], 758: ['#c47a48', 0], 282: ['#e3b552', 0], 455: ['#b9a88c', 5], 1428: ['#a8977c', 5], 4: ['#d2c6a8', 2], 74: ['#d3c4a0', 2], 116: ['#b3a486', 5], 41: ['#e2dccd', 3], 740: ['#e2dccd', 3], 1337: ['#d3ccbd', 3], 3: ['#ddd0b0', 0], 75: ['#ecd9a4', 5], 369: ['#ddd0b0', 0], 1388: ['#b9ad92', 5] };
for (const n in MURI_CHIESE) STILI[n] ??= [MURI_CHIESE[n], 1]; for (const q of Object.values(NOTEVOLI)) if (q.centro && q.tinta) STILI[q.n] = [q.tinta, 1];
// questi restano interi: hanno un modello costruito sulle loro misure
export const INTERI = new Set([...Object.keys(STILI), ...Object.keys(ALTEZZE_CHIESE), ...Object.keys(ALTEZZE)].map(Number));
