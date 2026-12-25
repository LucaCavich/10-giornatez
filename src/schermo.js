// L'invito a giocare a tutto schermo: solo su telefono e tablet, e solo se lo schermo non è già intero.
import { TOCCO } from './tocco.js?my2ao2xg';
const U = navigator.userAgent, APPLE = /iPhone|iPod|iPad/.test(U), DENTRO = (/Instagram/.test(U) && 'Instagram') || (/FBAN|FBAV|FB_IAB/.test(U) && 'Facebook') || (/musical_ly|TikTok|BytedanceWebview/i.test(U) && 'TikTok') || '';
export const pieno = () => !!(document.fullscreenElement || document.webkitFullscreenElement || navigator.standalone || matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches);
const puo = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), MAI = 'giornatez-schermo';
const condividi = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M8 6.500l4-4 4 4M7 10H5v11h14V10h-2" style="fill:none;stroke:currentColor;stroke-width:1.8"/></svg>';
const PASSI = {
  dentro: () => [`Tocca i <b>tre puntini</b> in alto, dentro ${DENTRO}.`, 'Scegli la voce per <b>aprire nel browser</b>.', 'Da lì puoi giocare a tutto schermo.'],
  apple: () => [`Tocca <b>Condividi</b> ${condividi} (se non lo vedi, è nei tre puntini).`, 'Scorri e scegli <b>Aggiungi alla schermata Home</b>, poi <b>Aggiungi</b>.', 'Apri <b>10 GiornateZ</b> dalla nuova icona.'],
  altri: () => ['Apri il <b>menu del browser</b>, i tre puntini.', 'Scegli <b>Aggiungi a schermata Home</b> o <b>Installa app</b>.', 'Apri <b>10 GiornateZ</b> dalla nuova icona.'],
};
let foglio = null; const chiudi = () => { foglio?.remove(); foglio = null; };
// vai() mette a schermo intero; chiesto = l'ha aperto il giocatore dal menu, quindi si mostra anche se aveva detto di no
export function invito(vai, chiesto = false) {
  let mai = false; try { mai = !!localStorage.getItem(MAI); } catch { /* niente memoria nel browser */ }
  if (!TOCCO || pieno() || foglio || (mai && !chiesto)) return; const come = DENTRO ? 'dentro' : puo() ? '' : APPLE ? 'apple' : 'altri';
  const passi = k => `<ol>${PASSI[k]().map(p => `<li><span>${p}</span></li>`).join('')}</ol>`;
  foglio = document.createElement('div'); foglio.id = 'schermo'; foglio.setAttribute('role', 'dialog'); foglio.setAttribute('aria-modal', 'true'); foglio.setAttribute('aria-labelledby', 'scTit');
  foglio.innerHTML = `<div><h2 id="scTit">Giocalo a schermo intero</h2><p>Senza le barre del browser vedi più città e i pulsanti non scappano.</p><div id="scCome">${come ? passi(come) : '<button class="via" id="scVai">Vai a schermo intero</button>'}</div><div class="scSotto"><button class="${come ? 'via' : 'link'}" id="scNo">${come ? 'Ho capito' : 'Gioco così'}</button><button class="link" id="scMai">Non mostrarlo più</button></div></div>`; document.body.append(foglio);
  const $ = i => foglio.querySelector('#' + i); $('scNo').onclick = chiudi; $('scMai').onclick = () => { try { localStorage.setItem(MAI, '1'); } catch { /* niente memoria nel browser */ } chiudi(); };
  if ($('scVai')) $('scVai').onclick = async () => { await vai(); if (!foglio) return; if (pieno()) return chiudi(); $('scCome').innerHTML = `<p>Questo browser non lo permette da qui. Si può fare così:</p>${passi(APPLE ? 'apple' : 'altri')}`; };
}
for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, () => { if (pieno()) chiudi(); });
