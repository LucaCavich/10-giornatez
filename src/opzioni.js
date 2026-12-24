// Impostazioni di grafica e visuale, salvate sul dispositivo. Il suggerimento guarda la scheda video e i fotogrammi misurati nel menu.
import { TOCCO } from './tocco.js?my27c8kc';
export const VOCI = {
  nitidezza: { nome: 'Nitidezza', nota: 'La voce che pesa di più', v: [[.6, 'Bassa'], [.8, 'Media'], [1, 'Piena'], [1.4, 'Extra']] },
  ombre: { nome: 'Ombre', v: [[0, 'Spente'], [1024, 'Semplici'], [2048, 'Nitide'], [4096, 'Finissime']] },
  omini: { nome: 'Personaggi', v: [[0, 'Semplici'], [1, 'Dettagliati']] },
  palazzi: { nome: 'Palazzi', v: [[0, 'Semplici'], [1, 'Dettagliati']] },
  effetti: { nome: 'Scintille, neve e fumo', v: [[.35, 'Pochi'], [1, 'Normali'], [1.8, 'Tanti']] },
  orizzonte: { nome: 'Quanto si vede lontano', v: [[.55, 'Poco'], [1, 'Normale'], [1.6, 'Molto']] },
};
export const LIVELLI = {
  leggera: { nome: 'Leggera', v: { nitidezza: .8, ombre: 0, omini: 0, palazzi: 0, effetti: .35, orizzonte: .55 } },
  media: { nome: 'Media', v: { nitidezza: 1, ombre: 1024, omini: 0, palazzi: 1, effetti: 1, orizzonte: 1 } },
  alta: { nome: 'Alta', v: { nitidezza: 1, ombre: 2048, omini: 1, palazzi: 1, effetti: 1, orizzonte: 1 } },
  massima: { nome: 'Massima', v: { nitidezza: 1.4, ombre: 4096, omini: 1, palazzi: 1, effetti: 1.8, orizzonte: 1.6 } },
};
const ORD = Object.keys(LIVELLI), CH = 'giornatez-opzioni';
export class Opzioni {
  constructor(R, applica) {
    this.R = R; this.applica = applica; this.ms = 0; const gl = R.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info');
    this.scheda = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''); this.base = this.stima();
    let s = {}; try { s = JSON.parse(localStorage.getItem(CH)) || {}; } catch { /* niente memoria nel browser */ }
    this.o = { livello: 'auto', auto: 1, vista: 'alto', verso: 'auto', mouse: 1, ...s }; if (this.o.livello !== 'mia') Object.assign(this.o, this.valori(this.o.livello));
  }
  valori(l) { return LIVELLI[l === 'auto' ? this.consiglio().id : l]?.v || LIVELLI.media.v; }
  stima() {
    const s = this.scheda, core = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4; if (TOCCO) return core >= 8 && mem >= 6 || /Apple/.test(s) ? 'media' : 'leggera';
    if (/SwiftShader|Basic Render|llvmpipe|Software/i.test(s) || /Intel.*HD/i.test(s)) return 'leggera'; if (/RTX\s?[2-9]0[7-9]0|RTX\s?[345]060|RX\s?[6-9][7-9]\d0|Apple M\d (Pro|Max|Ultra)/i.test(s)) return 'massima'; if (/RTX|GTX 1[06][6-9]0|RX\s?[5-9]\d{3}|Arc|Apple M/i.test(s)) return 'alta'; return 'media';
  }
  // La stima dalla scheda, abbassata di un gradino se i fotogrammi misurati nel menu dicono che fatica
  consiglio() { let i = ORD.indexOf(this.base); if (this.ms > 27) i--; if (this.ms > 45) i--; return { id: ORD[Math.max(0, i)], fps: this.ms ? Math.round(1000 / this.ms) : 0 }; }
  nomeScheda() { const s = this.scheda.replace(/^ANGLE \(/, '').replace(/\)$/, ''), p = s.split(',').map(t => t.trim()); return (p[1] || p[0] || 'non riconosciuta').replace(/\s*(Direct3D|OpenGL|\(0x).*$/, '').slice(0, 48); }
  misura(ms) { this.m = (this.m || 16) + (Math.min(ms, 200) - (this.m || 16)) * .05; this.n = (this.n || 0) + 1; if (this.n === 150) { this.ms = this.m; if (this.o.livello === 'auto') this.metti({ livello: 'auto' }); } }
  metti(c) { if (c.livello && c.livello !== 'mia') Object.assign(this.o, this.valori(c.livello)); Object.assign(this.o, c); try { localStorage.setItem(CH, JSON.stringify(this.o)); } catch { /* niente memoria nel browser */ } this.applica(this.o); }
  html() {
    const c = this.consiglio(), o = this.o, seg = (k, v, cur) => `<div class="seg" data-k="${k}">${v.map(([x, n]) => `<button data-v="${x}" class="${String(cur) === String(x) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    return `<div class="consiglio"><b>Per questo dispositivo consiglio: ${LIVELLI[c.id].nome}</b><span>Scheda video ${this.nomeScheda().replace(/[<&]/g, '')}${c.fps ? `, ${c.fps} immagini al secondo nel menu` : ''}.</span></div>
    <div class="voce"><span>Qualità</span>${seg('livello', [['auto', 'Consigliata'], ...ORD.map(k => [k, LIVELLI[k].nome]), ...(o.livello === 'mia' ? [['mia', 'Su misura']] : [])], o.livello)}</div>
    ${Object.entries(VOCI).map(([k, V]) => `<div class="voce"><span>${V.nome}${V.nota ? `<small>${V.nota}</small>` : ''}</span>${seg(k, V.v, o[k])}</div>`).join('')}
    <div class="voce"><span>Se il gioco rallenta<small>Abbassa la nitidezza da solo</small></span>${seg('auto', [[1, 'Sì'], [0, 'No']], o.auto)}</div>
    <div class="voce"><span>Visuale<small>${TOCCO ? 'Si cambia anche in pausa' : 'In partita si cambia con V'}</small></span>${seg('vista', [['alto', 'Dall\'alto'], ['prima', 'Prima persona']], o.vista)}</div>
    ${TOCCO ? `<div class="voce"><span>Telefono<small>Su iPhone basta girarlo</small></span>${seg('verso', [['auto', 'Come lo tengo'], ['alto', 'Verticale'], ['lato', 'Orizzontale']], o.verso)}</div>` : `<div class="voce"><span>Velocità del mouse<small>In prima persona</small></span>${seg('mouse', [[.5, 'Lenta'], [1, 'Normale'], [1.7, 'Veloce']], o.mouse)}</div>`}`;
  }
  lega(el, poi) { el.querySelectorAll('[data-k] button').forEach(b => b.onclick = () => { const k = b.parentElement.dataset.k, v = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; this.metti(['livello', 'auto', 'vista', 'mouse', 'verso'].includes(k) ? { [k]: v } : { [k]: v, livello: 'mia' }); poi(); }); }
}
