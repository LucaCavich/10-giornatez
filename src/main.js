import * as T from 'three';
import { Mondo } from './mondo.js';
import { Sim, DT } from './sim.js';
import { Bot } from './bot.js';
import { Citta, uni } from './citta.js';
import { Attori } from './attori.js';
import { Tocco, TOCCO, consiglioIphone, schermoIntero } from './tocco.js';
import { accendi, muto, suona } from './suoni.js';
import { CIVILI, TEMPO_SCELTA, ARMI, BANDE, BARRICATE, DIFFICOLTA, PERSONAGGI } from './regole.js';
import { ORDINE, SCENARI } from './scenari.js';
import { condivisa, esc, linkSfida, migliori, nome, pulisci, riga, salva, sfida } from './classifica.js';
import { Clima } from './clima.js';

const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search), foglio = $('foglio');
const COL_ARMA = ['#ffe2a0', '#ffc070', '#fff0b0'];
foglio.innerHTML = '<div class="proclama"><h2>Sto alzando Brescia dalle mappe…</h2><p>Pochi secondi.</p></div>';

const mondo = new Mondo(await (await fetch('dati/mappa.json')).json());
await new Promise(r => setTimeout(r, 30));
const R = new T.WebGLRenderer({ canvas: $('scena'), antialias: true, powerPreference: 'high-performance' });
const PR = Math.min(devicePixelRatio, TOCCO ? 1.3 : 1.5); R.setPixelRatio(PR); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.ACESFilmicToneMapping;
const scena = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, 5, 600), sole = new T.DirectionalLight('#fff', 3), cielo = new T.HemisphereLight('#bcd4f0', '#6b5a45', 1.4);
sole.castShadow = true; sole.shadow.mapSize.setScalar(TOCCO ? 1024 : 2048); Object.assign(sole.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 10, far: 330 }); sole.shadow.bias = -.0006; sole.shadow.normalBias = .06;
scena.add(sole, sole.target, cielo); scena.fog = new T.Fog('#c8d2d8', 140, 420); scena.background = new T.Color('#c8d2d8');
const lampada = new T.PointLight('#ffcf94', 0, 26, 1.4); scena.add(lampada);
const clima = new Clima(scena); const citta = new Citta(mondo), attori = new Attori(scena, mondo); scena.add(citta.gruppo); attori.bandiere(mondo.rioni); attori.vie(mondo.uscite);
function misura() { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); attori.punti.material.uniforms.k.value = innerHeight * R.getPixelRatio() * 1.37; } addEventListener('resize', misura); misura();

let sim = null, bot = null, stato = 'menu', pg = Q.get('eroe') || 'juan', diff = Q.get('diff') || 'recluta', sc = SCENARI[Q.get('scenario')] ? Q.get('scenario') : 'giornate', gara = sfida(), seme = 0, zoom = TOCCO ? .92 : 1.12, scossa = 0, superato = false, acc = 0, prima = performance.now(), mapAperta = false, muta = false, bandaSel = null, tgT = 0, avT = 0;
const regia = Q.has('regia') ? {} : null, tasti = new Set(), mouse = { x: innerWidth / 2, y: innerHeight / 2, sx: false, dx: false }, fuoco = new T.Vector3(), raggio = new T.Raycaster(), piano = new T.Plane(new T.Vector3(0, 1, 0), 0), mira = new T.Vector3();
const dita = TOCCO ? new Tocco({ gioca: () => stato === 'gioco' && !mapAperta && sim.fase === 'gioco', sim: () => sim, pausa: () => pausa(true), mappa: () => mappa(true) }) : null;
const S = () => SCENARI[sc]; if (gara) { sc = gara.scenario; diff = gara.livello; }
function ambiente() { attori.vesti(S().veste); attori.stendardo(S().bandiera); clima.scegli(S().clima); uni.uNeve.value = S().clima === 'neve' ? 1 : 0; } ambiente();
const L0 = mondo.rioni[0]; fuoco.set(L0.x, mondo.quota(L0.x, L0.z), L0.z);

// ---------- ritratti dei personaggi per il menu ----------
function ritratti() {
  const s = new T.Scene(), c = new T.PerspectiveCamera(26, 1.25, .1, 30), l = new T.DirectionalLight('#fff4e0', 3.2), r = new T.WebGLRenderTarget(320, 256, { samples: 4, colorSpace: T.SRGBColorSpace }), px = new Uint8Array(320 * 256 * 4);
  l.position.set(2, 4, 5); s.add(l, new T.HemisphereLight('#fff', '#998', 1.8)); s.background = new T.Color('#b9c9c4'); c.position.set(.9, 1.75, 4.6); c.lookAt(0, 1.3, 0);
  for (const k in PERSONAGGI) { attori.scegliEroe(PERSONAGGI[k]); const f = attori.eroe; f.inizio(); f.metti(0, 0, 0, .35, 1.05, 1, .35, 0, 0); f.fine(); scena.remove(f.m); s.add(f.m); R.setRenderTarget(r); R.render(s, c); R.readRenderTargetPixels(r, 0, 0, 320, 256, px); R.setRenderTarget(null); s.remove(f.m); scena.add(f.m); const v = $('rit-' + k), x = v.getContext('2d'), im = x.createImageData(320, 256); for (let y = 0; y < 256; y++) im.data.set(px.subarray((255 - y) * 1280, (256 - y) * 1280), y * 1280); x.putImageData(im, 0, 0); }
  attori.scegliEroe(PERSONAGGI[pg]);
}
const record = () => { try { return JSON.parse(localStorage.getItem('giornatez') || '{}'); } catch { return {}; } };
const chiave = () => (sc === 'giornate' ? '' : sc + '-') + diff;
function menu() {
  stato = 'menu'; $('hud').hidden = true; $('dita').hidden = true; const rec = record()[chiave()], X = S();
  foglio.innerHTML = `<div class="proclama"><div class="testa"><h1>10 GiornateZ</h1><button class="link" id="cla">Classifica</button></div>
  ${gara ? `<p class="gara"><b>${esc(gara.nome)}</b> ti sfida: ${gara.punti.toLocaleString('it')} punti in «${SCENARI[gara.scenario].nome}», ${DIFFICOLTA[gara.livello].nome}. Stessa partita, stesse ondate. <button class="link" id="noGara">Lascia perdere</button></p>` : ''}
  <div class="secoli">${ORDINE.map(k => `<button data-s="${k}" class="s-${k}${k === sc ? ' on' : ''}"><i class="anno">${SCENARI[k].anno}</i><b>${SCENARI[k].nome}</b><small>${SCENARI[k].breve}</small></button>`).join('')}</div>
  <p>${X.intro} <b class="dur">${X.durataTxt[0].toUpperCase() + X.durataTxt.slice(1)}.</b></p>
  <div class="eroi">${Object.entries(PERSONAGGI).map(([k, p]) => `<button data-p="${k}" class="${k === pg ? 'on' : ''}"><canvas id="rit-${k}" width="320" height="256"></canvas><b>${p.nome}</b><small>${p.chi}</small><small class="d">${p.dote.nome}: ${p.dote.desc}</small></button>`).join('')}</div>
  <div class="riga"><div class="seg">${Object.entries(DIFFICOLTA).map(([k, d]) => `<button data-d="${k}" class="${k === diff ? 'on' : ''}">${d.nome}</button>`).join('')}</div><span>${rec ? `Il tuo record: ${rec.punti.toLocaleString('it')} punti` : TOCCO ? 'Pollice sinistro per muoverti: mira e spara da solo' : ''}</span><button class="via" id="gioca">${X.modo === 'asino' ? 'In cammino' : 'Alle barricate'}</button></div>
  ${consiglioIphone ? '<p class="iph"><b>iPhone a tutto schermo:</b> tocca Condividi, poi «Aggiungi alla schermata Home», e apri il gioco da lì.</p>' : ''}<div class="com perTocco"><div><b>Pollice sinistro</b>: muoviti. Spingi a fondo per correre</div><div><b>Mira e tiro</b> sono automatici. Trascina a destra per mirare tu</div><div><b>Barricata</b>: tieni premuto per vederla, trascina per girarla, lascia per alzarla</div><div><b>Rioni</b>: batti il presidio e resta sotto la bandiera</div><div><b>Civili</b>: tocca la scritta in alto per farli partire</div><div><b>Riparare</b>: fermati accanto, senza nemici vicini</div><div><b>Bande</b>: i pulsanti compaiono vicino a una tua bandiera</div><div><b>Mappa</b>: tocca quella piccola</div></div>
  <div class="com"><div><kbd>W A S D</kbd> muoviti, <kbd>Maiusc</kbd> scatta</div><div><kbd>Clic</kbd> spara, <kbd>Clic destro</kbd> o <kbd>Spazio</kbd> lama</div><div><kbd>1 2 3</kbd> arma, <kbd>G</kbd> bomba</div><div><kbd>Q</kbd> dote speciale</div><div><kbd>B</kbd> tieni premuto per vedere la barricata, rilascia per alzarla</div><div><b>Rioni</b>: batti il presidio e resta sotto la bandiera</div><div><kbd>C</kbd> fai partire una colonna di civili</div><div><kbd>E</kbd> tieni premuto: ripara, rinforza</div><div><kbd>X</kbd> tieni premuto: smonta o lascia un rione</div><div><kbd>4 5 6</kbd> risveglia bresciani del 1849 vicino a una bandiera, <kbd>7</kbd> arma 5 civili</div><div><kbd>F</kbd> seguitemi / tenete qui</div><div><kbd>M</kbd> mappa, canali e ordini</div><div><kbd>Rotella</kbd> zoom, <kbd>P</kbd> pausa, <kbd>N</kbd> muto</div></div>
  <p class="fonte">Mappa © OpenStreetMap contributors (ODbL). Quote: Terrain Tiles, AWS Open Data. Personaggi e notiziario sono inventati.</p></div>`;
  ritratti();
  foglio.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { pg = b.dataset.p; foglio.querySelectorAll('[data-p]').forEach(q => q.classList.toggle('on', q === b)); });
  const via = f => { const y = foglio.scrollTop; if (gara) { gara = null; } f(); menu(); foglio.scrollTop = y; };
  foglio.querySelectorAll('[data-d]').forEach(b => b.onclick = () => via(() => { diff = b.dataset.d; })); foglio.querySelectorAll('[data-s]').forEach(b => b.onclick = () => via(() => { sc = b.dataset.s; ambiente(); }));
  $('cla').onclick = () => tabellone(); if (gara) $('noGara').onclick = () => via(() => {});
  $('gioca').onclick = inizia;
}
// ---------- classifica ----------
async function tabellone(mio) {
  stato = 'menu'; $('hud').hidden = true; const s0 = sc, d0 = diff;
  foglio.innerHTML = `<div class="proclama tabellone"><div class="testa"><h1>Classifica</h1><button class="link" id="chiudi">Torna al menu</button></div><div class="riga su"><div class="seg">${ORDINE.map(k => `<button data-s="${k}" class="${k === sc ? 'on' : ''}">${SCENARI[k].nome}</button>`).join('')}</div><div class="seg">${Object.entries(DIFFICOLTA).map(([k, d]) => `<button data-d="${k}" class="${k === diff ? 'on' : ''}">${d.nome}</button>`).join('')}</div></div><div id="tavola"><p>Leggo i punteggi…</p></div></div>`;
  $('chiudi').onclick = menu; foglio.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sc = b.dataset.s; ambiente(); tabellone(mio); }); foglio.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { diff = b.dataset.d; tabellone(mio); });
  const { righe, dove, errore } = await migliori(sc, diff); if (!$('tavola') || sc !== s0 || diff !== d0) return; const io = nome();
  $('tavola').innerHTML = (righe.length ? `<div class="scorri"><table><thead><tr><th></th><th>Nome</th><th>Punti</th><th>Esito</th><th>Con</th><th>In salvo</th><th>Quando</th></tr></thead><tbody>${righe.map((v, i) => riga(v, i, mio ? v.punti === mio.punti && v.nome === mio.nome : v.nome === io)).join('')}</tbody></table></div>` : '<p>Ancora nessuno. Il primo posto è lì che aspetta.</p>') + `<p class="fonte">${dove === 'tutti' ? 'Punteggi di tutti i giocatori.' : errore ? 'La classifica condivisa non risponde: questi sono i punteggi salvati su questo dispositivo.' : 'Punteggi salvati su questo dispositivo. Per sfidare un amico, a fine partita mandagli il link.'}</p>`;
}
function inizia() {
  schermoIntero(); $('dita').hidden = !dita; dita?.lascia(); accendi(); ambiente(); attori.pulisci(); attori.scegliEroe(PERSONAGGI[pg]); sim = new Sim(mondo, { difficolta: diff, personaggio: pg, scenario: sc, seme: seme = gara?.seme || +Q.get('seme') || (Date.now() & 0xffffff) || 1 }); bot = Q.has('bot') ? new Bot(sim) : null;
  fuoco.set(sim.g.x, mondo.quota(sim.g.x, sim.g.z), sim.g.z); citta.zone(sim.rioni); foglio.innerHTML = ''; $('hud').hidden = false; stato = 'gioco'; mappa(false); bandaSel = null; superato = false; acc = 0; tasti.clear(); mouse.sx = mouse.dx = false;
  $('eNome').textContent = PERSONAGGI[pg].nome; window.gioco = { sim, mondo, attori, bot, uni, R, cam, scena };
}
function pausa(si) { if (si && stato === 'gioco') { stato = 'pausa'; dita?.lascia(); foglio.innerHTML = `<div class="proclama" style="max-width:520px"><h2>Pausa</h2><p>${S().nemico[0].toUpperCase() + S().nemico.slice(1)} in attesa. Con puntualità.</p><div class="riga"><button class="via" id="rip">Riprendi</button><div class="seg"><button id="esci">Torna al menu</button></div></div></div>`; $('rip').onclick = () => { accendi(); schermoIntero(); pausa(false); }; $('esci').onclick = menu; } else if (!si && stato === 'pausa') { stato = 'gioco'; foglio.innerHTML = ''; } }
function fine(ok) {
  stato = 'fine'; const s = sim.stat, rec = record(), k = chiave(), punti = Math.round(s.punti), N = sim.sc.giornate.length, U = sim.sc.unita; if (!bot && (!rec[k] || punti > rec[k].punti)) { rec[k] = { punti, giorno: sim.giorno + 1, vinta: ok }; try { localStorage.setItem('giornatez', JSON.stringify(rec)); } catch { /* niente memoria nel browser */ } }
  const v = { scenario: sc, livello: diff, punti, eroe: pg, vinta: ok, giorno: sim.giorno + 1, salvi: s.salvi, uccisi: s.uccisi, durata: Math.round(sim.t), seme }, voci = [[punti.toLocaleString('it'), 'punti'], ...(sim.asino ? [[s.doni, 'doni consegnati']] : []), ...(sc === 'federico' ? [[s.macchine, 'mangani smontati']] : []), [s.salvi, 'bresciani in salvo'], [s.persi, 'persi'], [s.uccisi, sim.sc.nemico + ' rimandati sotto'], [s.serie, 'serie più lunga'], [s.barricate, 'barricate'], [s.piatti, 'piatti mangiati']], g = gara;
  setTimeout(() => {
    if (stato !== 'fine') return;
    foglio.innerHTML = `<div class="proclama" style="max-width:820px"><h1>${ok ? 'Brescia è salva' : 'Brescia è caduta'}</h1><p>${ok ? sim.sc.vinta : `${sim.perche} ${U} ${sim.giorno + 1} di ${N}.`}</p>${g ? `<p class="gara">${punti > g.punti ? `Hai battuto <b>${esc(g.nome)}</b> di ${(punti - g.punti).toLocaleString('it')} punti.` : `<b>${esc(g.nome)}</b> resta davanti di ${(g.punti - punti).toLocaleString('it')} punti.`}</p>` : ''}<div class="tab">${voci.map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join('')}</div>
    ${bot ? '' : `<form id="firma" class="riga"><label for="chi">Firma il risultato</label><input id="chi" maxlength="16" autocomplete="off" placeholder="Il tuo soprannome" value="${esc(nome())}"><button class="via">In classifica</button></form><div id="esito"></div>`}<div class="riga"><button class="via" id="anc">Ancora</button><div class="seg"><button id="men">Cambia storia</button></div></div></div>`;
    $('anc').onclick = inizia; $('men').onclick = menu; if (bot) return;
    $('firma').onsubmit = async e => {
      e.preventDefault(); const n = pulisci($('chi').value); if (n.length < 2) { $('esito').textContent = 'Servono almeno due lettere o numeri.'; $('chi').focus(); return; }
      v.nome = n; $('chi').blur(); $('firma').hidden = true; $('esito').textContent = 'Registro…'; const q = await salva(v); if (!$('esito')) return;
      $('esito').innerHTML = `<p>${esc(n)}, sei al posto <b>${q.posto}</b> ${q.dove === 'tutti' ? 'della classifica di tutti' : 'su questo dispositivo'}.${q.errore ? ` La classifica condivisa non ha accettato il punteggio: ${esc(q.errore)}.` : ''}</p><div class="riga"><button class="link" id="vedi">Vedi la classifica</button><button class="link" id="manda">Sfida un amico</button></div>`;
      $('vedi').onclick = () => tabellone(v); $('manda').onclick = async () => { const url = linkSfida(v), testo = `${punti.toLocaleString('it')} punti a 10 GiornateZ, «${sim.sc.nome}». Fai di meglio.`; try { if (navigator.share) await navigator.share({ title: '10 GiornateZ', text: testo, url }); else { await navigator.clipboard.writeText(`${testo} ${url}`); $('manda').textContent = 'Link copiato'; } } catch (e) { if (e.name !== 'AbortError') $('manda').outerHTML = `<input readonly value="${esc(url)}">`; } };
    };
  }, 1300);
}
function notizia(t, s = 8) { $('tg').hidden = false; $('tgTxt').textContent = t; tgT = TOCCO ? s * .6 : s; }
function avviso(t, s = 1.8) { $('avviso').textContent = t; $('avviso').style.opacity = 1; avT = s; }

// ---------- comandi ----------
addEventListener('keydown', e => {
  if (stato === 'menu' || stato === 'fine' || e.target.tagName === 'INPUT') return; if (['Tab', 'Space'].includes(e.code)) e.preventDefault(); if (e.repeat) return; tasti.add(e.code); const k = e.code;
  if (k === 'KeyP' || k === 'Escape') { if (mapAperta) mappa(false); else pausa(stato === 'gioco'); return; } if (k === 'KeyN') { muta = !muta; muto(muta); avviso(muta ? 'Audio spento' : 'Audio acceso'); } if (stato !== 'gioco') return;
  const n = /^Digit([1-7])$/.exec(k)?.[1]; if (sim.fase === 'scelta') { if (n && n < 4) sim.scegli(n - 1); return; }
  if (n && n < 4) sim.g.arma = n - 1; else if (n) sim.evoca(n - 4); else if (k === 'KeyC') sim.partenza(); else if (k === 'KeyG') sim.bomba(); else if (k === 'KeyF') sim.ordina(); else if (k === 'KeyQ') sim.usaDote(); else if (k === 'KeyM' || k === 'Tab') mappa(!mapAperta);
});
addEventListener('keyup', e => { tasti.delete(e.code); if (e.code === 'KeyB' && stato === 'gioco' && sim.fase === 'gioco' && !mapAperta) sim.costruisci(); });
addEventListener('blur', () => { tasti.clear(); mouse.sx = mouse.dx = false; if (!bot) pausa(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !bot) pausa(true); }); document.addEventListener('fullscreenchange', () => { if (TOCCO && !document.fullscreenElement && !bot) pausa(true); });
const dritto = matchMedia('(orientation:portrait)'); if (TOCCO) dritto.addEventListener('change', () => { if (dritto.matches) pausa(true); }); $('gira').onclick = schermoIntero; $('mChiudi').onclick = () => mappa(false);
addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }); addEventListener('contextmenu', e => e.preventDefault());
$('scena').addEventListener('mousedown', e => { if (e.button === 0) mouse.sx = true; if (e.button === 2) mouse.dx = true; }); addEventListener('mouseup', e => { if (e.button === 0) mouse.sx = false; if (e.button === 2) mouse.dx = false; });
addEventListener('wheel', e => { zoom = Math.max(.6, Math.min(1.7, zoom * (e.deltaY > 0 ? 1.1 : .9))); });

// ---------- mappe ----------
const mini = $('mini').getContext('2d'), gr = $('grande'), MW = citta.tavola.width, MH = citta.tavola.height, DM = TOCCO ? 2 : 1; // sul telefono la mappa grande si disegna al doppio, per restare nitida
function mappa(si) { mapAperta = si; if (si) dita?.lascia(); $('hud').classList.toggle('conMappa', si); document.body.classList.toggle('mappaSu', si); $('mappa').hidden = !si; if (si) { const k = Math.min(innerWidth * .92 / MW, innerHeight * (TOCCO ? .74 : .82) / MH); gr.width = MW * k * DM; gr.height = MH * k * DM; if (TOCCO) gr.style.width = MW * k + 2 * gr.clientLeft + 'px'; } }
function disegna(c, k, ox, oz, tutto) { // stessi segni per minimappa e mappa grande
  const P = (x, z) => [(x - mondo.x0) * k - ox, (z - mondo.z0) * k - oz], tondo = (x, z, r, f, b) => { c.beginPath(); c.arc(...P(x, z), r, 0, 7); c.fillStyle = f; c.fill(); if (b) { c.strokeStyle = b; c.lineWidth = 1.5; c.stroke(); } };
  c.lineWidth = tutto ? 3 : 2; for (const r of sim.rioni) for (const v of r.vic) { const o = sim.rione(v); if (r.id > v) continue; c.strokeStyle = r.preso && o.preso ? '#1c62b7' : r.preso || o.preso ? '#d8412c' : '#0003'; c.setLineDash(r.preso && o.preso ? [] : [6, 5]); c.beginPath(); c.moveTo(...P(r.x, r.z)); c.lineTo(...P(o.x, o.z)); c.stroke(); } c.setLineDash([]);
  const scritte = []; c.lineWidth = 4; for (const b of sim.barricate) { c.strokeStyle = sim.t - b.colpita < 2 && sim.t % .5 < .25 ? '#ff2a10' : ['', '#8a4b12', '#3a3f4a', '#7a6a2a'][b.liv]; c.beginPath(); c.moveTo(...P(b.x - b.dx * b.len / 2, b.z - b.dz * b.len / 2)); c.lineTo(...P(b.x + b.dx * b.len / 2, b.z + b.dz * b.len / 2)); c.stroke(); }
  for (const q of sim.casse) tondo(q.x, q.z, 4, q.tipo === 'piatto' ? '#ff9a2e' : '#f6d443', '#241c10');
  for (const n of sim.nemici) tondo(n.x, n.z, sim.sc.nemici[n.tipo].boss ? 7 : n.tipo === 'mangano' ? 6 : n.tipo === 'granatiere' ? 3.6 : 2.4, n.tipo === 'mangano' ? '#7a1fb0' : '#d81f0f', sim.sc.nemici[n.tipo].boss ? '#fff' : 0);
  for (const a of sim.civ) tondo(a.x, a.z, a.stato === 'marcia' ? 2.6 : 1.8, a.stato === 'assediati' ? '#ff8a1e' : '#ffd84a');
  for (const a of sim.alleati) tondo(a.x, a.z, 2.6, '#18a7dd'); if (sim.sos) tondo(sim.sos.x, sim.sos.z, 6 + 3 * Math.sin(sim.t * 6), '#ff8a1e88', '#ff8a1e');
  for (const u of sim.uscite) { const [x, y] = P(u.x, u.z), ok = u.r.preso && u.salvi < u.posti; c.fillStyle = ok ? '#1d9a55' : '#77736a'; c.fillRect(x - 8, y - 7, 16, 14); c.fillStyle = '#fff'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.fillText(u.sigla[0], x, y + 4); if (tutto && (!TOCCO || ok)) scrivi(c, `${u.posti - u.salvi} posti`, x, y + 22); }
  for (const r of sim.rioni) { const att = r.preso && sim.t - r.colpito < 2 && sim.t % .5 < .25, [x, y] = P(r.x, r.z); c.fillStyle = att ? '#ff2a10' : r.preso ? '#1c62b7' : sim.inFronte(r) ? '#e0482a' : '#8a8478'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.rect(x - 6, y - 6, 12, 12); c.fill(); c.stroke(); if (tutto && (!TOCCO || r.preso || sim.inFronte(r))) { scritte.push([x, scritte.some(q => Math.abs(q[0] - x) < (TOCCO ? 110 : 190) && Math.abs(q[1] - y) < 14) ? y + 34 : y]); scrivi(c, TOCCO ? r.nome.replace(/^(Piazza|Piazzetta) (della |Tebaldo )?/, '').replace(/ e corso.*/, '') : r.nome, x, scritte.at(-1)[1] - 12); } }
  if (sim.asino?.casa) tondo(sim.asino.casa.x, sim.asino.casa.z, 5 + 2 * Math.sin(sim.t * 5), '#ffcf3a', '#7a3a00'); if (sim.asino && sim.asino.stato !== 'fuga') tondo(sim.asino.x, sim.asino.z, 5.5, '#7be0a0', '#11331f');
  tondo(sim.g.x, sim.g.z, 5, '#fff', '#111');
}
function scrivi(c, t, x, y) { c.font = `${TOCCO ? 11 : 15}px Bahnschrift, 'Roboto Condensed', sans-serif`; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#fffaf0'; c.strokeText(t, x, y); c.fillStyle = '#1d1913'; c.fillText(t, x, y); }
function mappe() {
  const k = .95, x = (sim.g.x - mondo.x0) * k - 110, z = (sim.g.z - mondo.z0) * k - 110; mini.fillStyle = '#2a261f'; mini.fillRect(0, 0, 220, 220); mini.drawImage(citta.tavola, -x, -z, MW * k, MH * k); disegna(mini, k, x, z);
  mini.fillStyle = '#d81f0f'; for (const id of new Set(sim.code.map(c => c.porta))) { const p = sim.puntoArrivo(id), a = Math.atan2(p.z - sim.g.z, p.x - sim.g.x), d = Math.hypot(p.z - sim.g.z, p.x - sim.g.x); if (d < 110) continue; mini.save(); mini.translate(110 + Math.cos(a) * 100, 110 + Math.sin(a) * 100); mini.rotate(a); mini.beginPath(); mini.moveTo(8, 0); mini.lineTo(-6, -7); mini.lineTo(-6, 7); mini.fill(); mini.restore(); }
  if (!mapAperta) return; const c = gr.getContext('2d'), gw = gr.width / DM, s = gw / MW; c.setTransform(DM, 0, 0, DM, 0, 0); c.drawImage(citta.tavola, 0, 0, gw, gr.height / DM); disegna(c, s, 0, 0, true);
  if (!TOCCO) for (const p of mondo.porte) scrivi(c, p.nome.replace('Castello, ', ''), Math.max(70, Math.min(gw - 70, (p.x - mondo.x0) * s)), Math.max(16, (p.z - mondo.z0) * s + 5)); c.lineWidth = 3; for (const b of sim.bande) { const [x, z] = centro(b); c.strokeStyle = b === bandaSel ? '#fff' : '#18a7dd'; c.beginPath(); c.arc((x - mondo.x0) * s, (z - mondo.z0) * s, 13, 0, 7); c.stroke(); }
}
const centro = b => { let x = 0, z = 0, n = 0; for (const a of sim.alleati) if (a.b === b) { x += a.x; z += a.z; n++; } return [x / n, z / n]; };
// sinistro = canali sotterranei, destro = ordini alle bande
gr.addEventListener('mousedown', e => {
  if (dita) return;
  const q = gr.getBoundingClientRect(), s = MW / (q.width - 16), x = (e.clientX - q.left - 8) * s + mondo.x0, z = (e.clientY - q.top - 8) * s + mondo.z0, vic = (X, Z) => Math.hypot(X - x, Z - z) < 16 * s;
  if (e.button === 0) { const r = sim.rioni.find(r => vic(r.x, r.z)); if (r && sim.viaggia(r.id)) { mappa(false); fuoco.set(sim.g.x, mondo.quota(sim.g.x, sim.g.z), sim.g.z); } }
  else if (e.button === 2) {
    if (bandaSel && sim.bande.includes(bandaSel)) { sim.manda(bandaSel, x, z); avviso(`${bandaSel.tipo.nome}: in marcia`); bandaSel = null; }
    else { bandaSel = sim.bande.find(b => vic(...centro(b))) || null; avviso(bandaSel ? `${bandaSel.tipo.nome}: clic destro sulla destinazione` : 'Clic destro prima su una banda'); }
  }
});

// Col dito c'è un solo gesto: bandiera tua = canali, banda = la scegli, poi il posto dove mandarla
if (dita) gr.addEventListener('pointerdown', e => {
  e.preventDefault(); const q = gr.getBoundingClientRect(), bo = gr.clientLeft, s = MW / (q.width - 2 * bo), x = (e.clientX - q.left - bo) * s + mondo.x0, z = (e.clientY - q.top - bo) * s + mondo.z0, D = (X, Z) => Math.hypot(X - x, Z - z), lim = 26 * s;
  if (bandaSel && sim.bande.includes(bandaSel)) { sim.manda(bandaSel, x, z); avviso(`${bandaSel.tipo.nome}: in marcia`); bandaSel = null; return; }
  const qui = sim.rioneVicino(9), r = sim.rioni.filter(r => r.preso && r !== qui && D(r.x, r.z) < lim).sort((a, b) => D(a.x, a.z) - D(b.x, b.z))[0];
  if (r && qui?.preso) { if (sim.viaggia(r.id)) { mappa(false); fuoco.set(sim.g.x, mondo.quota(sim.g.x, sim.g.z), sim.g.z); } return; }
  bandaSel = sim.bande.map(b => [D(...centro(b)), b]).filter(b => b[0] < lim).sort((a, b) => a[0] - b[0])[0]?.[1] || null; avviso(bandaSel ? `${bandaSel.tipo.nome}: tocca dove devono andare` : 'Tocca una banda, oppure una tua bandiera se sei sotto un\'altra', 2.4);
});

// ---------- eventi della simulazione ----------
function eventi() {
  const g = sim.g, vol = (x, z) => Math.max(0, 1 - Math.hypot(x - g.x, z - g.z) / 75), y = (x, z) => mondo.quota(x, z);
  for (const e of sim.eventi) switch (e.t) {
    case 'giorno': { foglio.innerHTML = ''; const G = sim.sc.giornate[e.n]; $('gData').textContent = G.data; $('gTit').textContent = `${sim.sc.unita} ${e.n + 1} di ${sim.sc.giornate.length}. ${G.titolo}`; avviso(G.testo, 6); notizia(G.tg, 13); suona('giorno'); break; }
    case 'sparo': { suona('sparo' + e.arma); const sx = e.x + Math.sin(e.a) * .9 + Math.cos(e.a) * .37, sz = e.z + Math.cos(e.a) * .9 - Math.sin(e.a) * .37, Y = y(e.x, e.z) + 1; for (const [X, Z, h] of e.tr) { attori.traccia(sx, Y, sz, X, y(X, Z) + 1.1, Z, COL_ARMA[e.arma]); attori.spruzza(X, y(X, Z) + 1.1, Z, h ? 2 : 1, h ? '#5f7a2a' : '#c8bca4', { v: 2, s: .16, t: .35 }); } attori.spruzza(sx, Y, sz, 2, '#ffd27a', { v: 1, su: .5, s: .4, t: .07, g: 0 }); scossa = Math.max(scossa, [.05, .22, .05][e.arma]); break; }
    case 'schioppo': suona('schioppo', vol(e.x, e.z)); attori.traccia(e.x, y(e.x, e.z) + 1.1, e.z, e.X, y(e.X, e.Z) + 1, e.Z, e.amico ? '#7fe4ff' : '#ff6a3a'); attori.spruzza(e.x, y(e.x, e.z) + 1.2, e.z, 3, '#d8d8d0', { v: 1, su: 1, s: .5, t: .5, g: -.5, a: .5 }); break;
    case 'mira': attori.traccia(e.x, y(e.x, e.z) + 1.1, e.z, e.X, y(e.X, e.Z) + 1, e.Z, '#ff2010'); attori.lt[attori.li] = .7; break;
    case 'botto': { const v = vol(e.x, e.z), Y = y(e.x, e.z) + .4; suona('botto', v); scossa = Math.max(scossa, v * .9); if (v > 0) { attori.spruzza(e.x, Y, e.z, 26, '#ff9a3a', { v: e.r * 2.2, su: 5, s: 1.1, t: .35, g: 2 }); attori.spruzza(e.x, Y, e.z, 22, '#5a5248', { v: e.r * 1.4, su: 4, s: 1.6, t: 1.1, g: 1, a: .7 }); attori.spruzza(e.x, Y, e.z, 18, '#2a241c', { v: 7, su: 9, s: .25, t: .9, g: 16 }); } break; }
    case 'morte': attori.morte(e); suona('morte', vol(e.x, e.z)); if (sim.sc.nemici[e.tipo].boss) notizia(sim.sc.flash[e.tipo]()); break;
    case 'fendente': attori.taglio(e.x, e.z, e.a); suona('fendente'); break;
    case 'ferito': suona('ferito'); $('sangue').style.opacity = .85; scossa = Math.max(scossa, .3); break;
    case 'caduto': avviso('Sei a terra', 3); notizia(sim.sc.flash.caduto()); suona('perso'); break;
    case 'barricata': attori.barricata(e.b); suona('barricata'); attori.spruzza(e.b.x, y(e.b.x, e.b.z) + .4, e.b.z, 22, '#b9ab90', { v: 5, su: 2, s: .9, t: .7, g: 1, a: .6 }); break;
    case 'crollo': suona('crollo', .4 + vol(e.x, e.z)); attori.via(e.id); attori.spruzza(e.x, y(e.x, e.z) + 1, e.z, 40, '#6b4a2c', { v: 7, su: 6, s: .4, t: 1 }); notizia(sim.sc.flash.crollo(), 5); break;
    case 'smonta': attori.via(e.id); suona('barricata'); break;
    case 'bandiera': suona(e.t); avviso(`Bandiera alzata: ${e.nome}`, 2.5); notizia(e.id === 'castello' ? sim.sc.flash.castello() : e.uscita ? sim.sc.flash.uscita(e.uscita) : sim.sc.flash.bandiera(e.nome), 6); attori.spruzza(e.x, y(e.x, e.z) + 2, e.z, 50, '#7fc4ff', { v: 7, su: 7, s: .35, t: 1.1 }); break;
    case 'perso': suona(e.t); notizia(sim.sc.flash.perso(e.nome), 5); break;
    case 'partenza': suona(e.t); avviso(`${e.n} civili in marcia: ${e.nome}`, 2.5); break;
    case 'salvo': suona(e.t, .6); attori.spruzza(e.x, y(e.x, e.z) + 1, e.z, 6, '#6fe0a0', { v: 2, su: 4, s: .25 }); if (sim.stat.salvi % 24 === 0) notizia(sim.sc.flash.salvati(sim.stat.salvi), 5); break;
    case 'civPerso': suona(e.t, .3 + vol(e.x, e.z)); attori.spruzza(e.x, y(e.x, e.z) + 1, e.z, 8, '#8c1d12', { v: 2.5, su: 3, s: .2 }); if (e.n % 12 === 0) notizia(sim.sc.flash.persi(e.n), 5); break;
    case 'sos': suona(e.t); if (e.gente) notizia(sim.sc.flash.sos(), 6); avviso(e.gente ? 'Famiglia assediata: segui la freccia arancione' : 'Carro di rifornimenti: segui la freccia arancione', 3); break;
    case 'sosOk': suona(e.t); avviso(`${e.n} civili liberati, corrono in Loggia`, 2.6); break;
    case 'sosNo': suona(e.t); avviso(e.gente ? 'Hanno sfondato la porta' : 'Il carro è andato', 2.4); break;
    case 'furia': suona(e.t); scossa = .4; attori.spruzza(e.x, y(e.x, e.z) + 1, e.z, 60, '#ffb02e', { v: 9, su: 6, s: .4, t: .8, g: 2 }); break;
    case 'pieno': suona(e.t); avviso(`${e.nome}: al completo`, 2.4); break;
    case 'ritirata': avviso(`Lasci ${e.nome}`); suona('barricata'); break;
    case 'cassa': case 'piatto': suona(e.t); avviso(e.msg, 2.6); attori.spruzza(e.x, y(e.x, e.z) + 1, e.z, 16, '#ffe08a', { v: 3, su: 4, s: .22 }); break;
    case 'evoca': suona('evoca'); avviso(`${e.nome}: di nuovo in piedi`); attori.spruzza(e.x, y(e.x, e.z) + .3, e.z, 50, '#7fe4ff', { v: 5, su: 5, s: .4, t: 1.2, g: 1 }); break;
    case 'speri': suona('evoca'); if (sc !== 'giornate') avviso(`${e.nome} si rialza e combatte con te`, 3); attori.spruzza(e.x, y(e.x, e.z), e.z, 60, '#ffffff', { v: 5, su: 7, s: .4, t: 1.4, g: 2 }); break;
    case 'boss': suona('boss'); avviso(`${e.nome} è entrato da ${e.porta}`, 4); break;
    case 'dote': suona('dote'); avviso(e.nome); attori.spruzza(e.x, y(e.x, e.z) + 1, e.z, 50, '#ffe9a0', { v: 9, su: 4, s: .4, t: .8, g: 0 }); break;
    case 'parata': suona('parata'); attori.spruzza(e.x, y(e.x, e.z) + 5, e.z, 30, '#fff3c0', { v: 6, su: 2, s: .5, t: .7 }); break;
    case 'no': case 'ordine': avviso(e.msg); if (e.t === 'no') suona('no'); break;
    case 'dono': suona('dono'); avviso(`Dono consegnato: ${e.n} di 13`, 2.4); notizia(sim.sc.flash.dono(e.n), 5); attori.spruzza(e.x, y(e.x, e.z) + 1.5, e.z, 70, '#ffd86a', { v: 6, su: 9, s: .4, t: 1.3, g: 6 }); break;
    case 'asinoKo': suona('asino'); avviso("L'asinello è scappato", 3); notizia(sim.sc.flash.asinoKo(), 5); attori.spruzza(e.x, y(e.x, e.z) + 1, e.z, 40, '#d8d2c4', { v: 6, su: 4, s: .8, t: .8, g: 1, a: .7 }); break;
    case 'mangano': suona('lancio'); suona('fischio'); break;
    case 'manganoRotto': suona('crollo'); avviso('Mangano smontato: +45 materiali e munizioni', 2.6); notizia(sim.sc.flash.mangano(e.n), 5); attori.spruzza(e.x, y(e.x, e.z) + 1.5, e.z, 60, '#8a6238', { v: 8, su: 8, s: .5, t: 1.1 }); break;
    case 'obiettivo': suona('bandiera'); avviso('Obiettivo raggiunto. Continua finché reggi', 4); notizia(sim.sc.flash.obiettivo(e.n), 7); break;
    case 'scelta': scelta(); break;
    case 'fine': suona('fine'); fine(e.ok); break;
    default: suona(e.t);
  }
  sim.eventi.length = 0;
}
function scelta() { mappa(false); foglio.innerHTML = `<div class="proclama" style="max-width:860px"><h2>Alba. Scegli un vantaggio</h2><div class="scelte">${sim.scelte.map((p, i) => `<button data-s="${i}"><b>${p.nome}</b><span>${p.desc}</span><span style="margin-top:12px"><kbd>${i + 1}</kbd></span></button>`).join('')}</div><i><u id="sBar" style="background:#a5281f"></u></i></div>`; foglio.querySelectorAll('[data-s]').forEach(b => b.onclick = () => sim.scegli(+b.dataset.s)); }

// ---------- HUD ----------
const FRECCIA = a => `<svg viewBox="-13 -13 26 26"><path d="M11 0 L-7 -8 L-3 0 L-7 8Z" fill="currentColor" stroke="#15130f" stroke-width="1.5" transform="rotate(${a * 57.3})"/></svg>`;
// Le frecce attorno al giocatore dicono sempre dov'è l'azione
function freccia(id, o, testo, vicino = 24) {
  const e = $(id), g = sim.g; if (!o || g.morto) { e.hidden = true; return; } const X = o.x - g.x, Z = (o.z - g.z) * .84, d = Math.hypot(o.x - g.x, o.z - g.z); if (d < vicino) { e.hidden = true; return; }
  const a = Math.atan2(Z, X), r = { fMeta: .36, fSos: .43, fNem: .29, fCas: .36 }[id] * innerHeight; e.hidden = false; e.style.left = innerWidth / 2 + Math.cos(a) * r * 1.25 + 'px'; e.style.top = innerHeight / 2 + Math.sin(a) * r * .82 + 'px'; e.innerHTML = `${FRECCIA(a)}<span>${testo} ${Math.round(d)} m</span>`;
}
function civili(g) {
  const s = sim.stat, n = k => sim.civ.reduce((t, c) => t + (c.stato === k), 0), at = n('attesa'), D = q => Math.hypot(q.x - g.x, q.z - g.z); $('cAtt').textContent = at + n('rientro'); $('cMar').textContent = n('marcia'); $('cSal').textContent = s.salvi; $('cPer').textContent = `${s.persi}/${sim.diff.persi}`;
  const ap = sim.aperte(), fr = sim.rioni.filter(r => sim.inFronte(r)), con = r => sim.uscite.some(u => u.r === r && u.salvi < u.posti), meta = fr.sort((a, b) => D(a) - (ap.length ? 0 : con(a) * 300) - D(b) + (ap.length ? 0 : con(b) * 300))[0], col = at && ap.length ? sim.colonna() : null;
  $('meta').innerHTML = col?.u ? `<kbd>C</kbd> ${dita ? 'Fai partire ' : ''}${col.gr.length} civili ${col.r.id === 'loggia' ? 'dalla Loggia' : 'da ' + col.r.nome} verso ${col.u.nome}${g.cdP > 0 ? ` (${Math.ceil(g.cdP)} s)` : ''}` : meta && sim.sc.modo === 'ritirata' ? (meta.id === 'castello' ? 'Raduna i civili: trovi gente in ogni rione' : `Puoi riprendere ${meta.nome}`) : meta ? (at && con(meta) ? `Libera ${meta.nome}: da lì i civili possono partire` : `Allarga il fronte: ${meta.nome}`) : 'Tutta la città è libera: tienila';
  const A = sim.asino, mng = sim.macchine().sort((a, b) => D(a) - D(b))[0], oggi = sim.uscite.find(u => u.oggi);
  $('obb').textContent = A ? `Doni ${s.doni} / 13, ne servono ${sim.meta}${A.stato === 'fuga' ? `. L'asinello torna tra ${Math.ceil(A.t)} s` : A.stato === 'fermo' ? ". L'asinello è bloccato: libera la strada" : A.stato === 'consegna' ? '. Consegna in corso' : ''}` : sim.sc.modo === 'ritirata' ? `In salvo ${s.salvi} / ${sim.meta}. Oggi si parte da: ${oggi?.nome || ''}, ${Math.max(0, oggi ? oggi.posti - oggi.salvi : 0)} posti` : sim.sc.modo === 'assedio' ? (mng ? `Mangani che tirano: ${sim.macchine().length}` : 'Nessun mangano in funzione') : ''; $('obb').hidden = !$('obb').textContent; if (A && !col?.u) $('meta').textContent = '';
  if (A) freccia('fMeta', A.stato === 'fuga' ? null : A, 'Asinello', 15); else if (mng) freccia('fMeta', mng, 'Mangano', 20); else if (oggi) freccia('fMeta', oggi, oggi.nome, 30); else freccia('fMeta', meta, meta?.nome); freccia('fSos', sim.sos, sim.sos ? `${sim.sos.gente ? 'Aiuto!' : 'Carro'} ${Math.ceil(sim.sos.t)} s,` : '', 14);
  const lib = sim.nemici.filter(n => !n.base).sort((a, b) => D(a) - D(b))[0]; freccia('fNem', lib, sim.sc.nemico[0].toUpperCase() + sim.sc.nemico.slice(1), 30); const att = [...sim.rioni.filter(r => r.preso && sim.t - r.colpito < 3), ...sim.barricate.filter(b => sim.t - b.colpita < 2)][0]; freccia('fCas', att, `${att?.nome && !att.liv ? att.nome : 'Barricata'} sotto attacco,`);
  const S = $('serie'); $('meta').classList.toggle('tocca', !!col?.u && !(g.cdP > 0)); S.className = g.furia ? 'furia' : ''; S.textContent = g.furia ? `Furia! ${Math.ceil(g.furia)}` : g.serie > 4 ? `${g.serie} di fila` : '';
}
const larg = (id, k) => { $(id).style.transform = `scaleX(${Math.max(0, Math.min(1, k))})`; }; let hudT = 0;
function hud(dt) {
  const g = sim.g, r = sim.ris; $('sangue').style.opacity = Math.max(g.hp < g.max * .3 && !g.morto ? .4 + .2 * Math.sin(sim.t * 6) : 0, $('sangue').style.opacity - dt * 2.4); if ((avT -= dt) < 0) $('avviso').style.opacity = 0; if ((tgT -= dt) < 0) $('tg').hidden = true;
  if (dita) { const b = dita.bers; $('mirino').hidden = !b || !!g.morto; if (b) { mira.set(b.rx ?? b.x, mondo.quota(b.x, b.z) + 1, b.rz ?? b.z).project(cam); mouse.x = (mira.x + 1) / 2 * innerWidth; mouse.y = (1 - mira.y) / 2 * innerHeight; } }
  $('mirino').style.left = mouse.x + 'px'; $('mirino').style.top = mouse.y + 'px'; if ((hudT -= dt) > 0) return; hudT = .07;
  larg('gBar', 1 - sim.tg / sim.sc.durata); larg('lBar', sim.rioni[0].hp / sim.rioni[0].max); larg('hBar', g.hp / g.max); larg('fBar', g.fiato / (8 + sim.mod.fiato)); $('hTxt').textContent = `${Math.ceil(g.hp)} / ${g.max}`; $('vite').textContent = `Vite: ${g.vite}`;
  const D = PERSONAGGI[sim.idP].dote; $('dote').innerHTML = `<kbd>Q</kbd> ${D.nome}${g.cdD > 0 ? ' ' + Math.ceil(g.cdD) + ' s' : ''}`; $('dote').className = g.cdD > 0 ? '' : 'ok'; $('brio').textContent = [g.brio && `Pirlo ${Math.ceil(g.brio)} s`, g.forza && `Bagòss ${Math.ceil(g.forza)} s`].filter(Boolean).join('  ');
  $('rMat').textContent = r.materiali | 0; $('rMun').textContent = r.munizioni | 0; $('rMem').textContent = r.memoria | 0;
  $('armi').innerHTML = ARMI.map((a, i) => `<span class="${i === g.arma ? 'on' : ''}">${i + 1} ${a.nome}</span>`).join(''); const bn = sim.contaBande(); $('bande').innerHTML = `<span>Bande ${bn}/${sim.maxBande()}</span>` + BANDE.map((b, i) => `<span class="${r[b.paga || 'memoria'] >= b.costo && bn < sim.maxBande() ? 'si' : ''}" data-b="${i}"><kbd class="n">${i + 4}</kbd> ${b.nome.split(' ')[0]} ${b.costo}</span>`).join('');
  const P = Math.round(sim.stat.punti); $('punti').textContent = `${P.toLocaleString('it')} punti${gara ? `, ${gara.nome} ${gara.punti.toLocaleString('it')}` : ''}`; if (gara && !superato && P > gara.punti) { superato = true; avviso(`Hai superato ${gara.nome}`, 3); suona('furia'); }
  $('via').textContent = mondo.nomeVia(g.x, g.z); const b = sim.nemici.find(n => sim.sc.nemici[n.tipo].boss); $('boss').hidden = !b; if (b) { $('bNome').textContent = sim.sc.nemici[b.tipo].nome; larg('bBar', b.hp / b.max); }
  const a = sim.azione, p = $('azione'); if (g.morto) p.textContent = `Ti rialzi in Loggia tra ${Math.ceil(g.morto)} s`; else if (tasti.has('KeyB') || dita?.barr) { const q = sim.progetto(); p.textContent = q?.ok ? `Rilascia: barricata, ${q.costo} materiali` : !q?.chiusa ? 'Qui non chiude nessuna via' : q.occupata ? 'Già chiusa' : q.lontana ? 'Troppo lontano dai tuoi rioni' : `Servono ${q.costo} materiali`; }
  else p.innerHTML = a ? { libera: () => (a.r.ostili ? `${a.r.nome}: ancora ${a.r.ostili} nemici da battere` : `Bandiera di ${a.r.nome}: resta qui`), lontano: () => `${a.r.nome}: libera prima un rione confinante`, ripara: () => '<kbd>E</kbd> Ripara', migliora: () => `<kbd>E</kbd> Rinforza: ${BARRICATE[a.b.liv + 1].nome} (${a.costo} materiali)` }[a.tipo]() + (a.k ? `<i><u style="transform:scaleX(${a.k})"></u></i>` : '') : '';
  mappe(); dita?.hud(sim); if (sim.fase === 'scelta' && $('sBar')) larg('sBar', sim.tScelta / TEMPO_SCELTA); citta.zone(sim.rioni); civili(g);
}
{ const c = $('mirino').getContext('2d'); for (const [w, s] of [[5, '#0009'], [2, '#fff']]) { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); c.arc(17, 17, 9, 0, 7); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.moveTo(17 + a * 6, 17 + b * 6); c.lineTo(17 + a * 14, 17 + b * 14); } c.stroke(); } }

// ---------- luce del giorno ----------
const COLORI = a => a.map(c => [c[0], new T.Color(c[1]), new T.Color(c[2]), ...c.slice(3)]);
const CIELI_ = {
  notte: COLORI([[0, '#8fa8e8', '#3a4c86', 1.5, 1.25, 1], [.85, '#9ab4f4', '#40548f', 1.7, 1.3, 1], [1, '#ffc9a0', '#7f8fc4', 2.2, 1.35, .7]]),
  fuoco: COLORI([[0, '#ffc08a', '#8f8a98', 2.3, 1.1, .4], [.5, '#ffb27a', '#8a7f8c', 2.2, 1.05, .5], [1, '#ff6a34', '#5a4a5e', 1.6, .85, 1]]),
  estate: COLORI([[0, '#ffdca0', '#c4cfd8', 3.2, 1.3, .1], [.5, '#fff0c8', '#d4d8d0', 3.9, 1.35, 0], [.85, '#ffb45a', '#c4a890', 3, 1.05, .3], [1, '#ff8440', '#8a6f86', 1.8, .85, .9]]),
};
const GIORNO = [[0, '#ffd0a0', '#a3b4d4', 2.5, 1.2, .5], [.1, '#ffeacc', '#b4cdea', 3.1, 1.3, 0], [.55, '#fff6e6', '#bcd4f0', 3.4, 1.35, 0], [.82, '#ffb066', '#a79ab8', 2.6, 1.0, .5], [1, '#ff7c4a', '#6a6f9a', 1.5, .8, 1]].map(c => [c[0], new T.Color(c[1]), new T.Color(c[2]), ...c.slice(3)]);
const BUIO = new T.Color('#141c34'), CHIARO = new T.Color('#c9ccca'), dirSole = new T.Vector3(), pSole = new T.Vector3(), ORIG = new T.Vector3(), SU = new T.Vector3(0, 1, 0), mSole = new T.Matrix4(), iSole = new T.Matrix4();
function luce(k, nebbia) {
  const notte = S().cielo === 'notte', CIELI = CIELI_[S().cielo] || GIORNO;
  let i = 0; while (i < CIELI.length - 2 && CIELI[i + 1][0] < k) i++; const a = CIELI[i], b = CIELI[i + 1], t = Math.max(0, Math.min(1, (k - a[0]) / (b[0] - a[0]))), m = j => a[j] + (b[j] - a[j]) * t;
  sole.color.lerpColors(a[1], b[1], t); cielo.color.lerpColors(a[2], b[2], t); sole.intensity = m(3) * (nebbia ? .35 : 1); cielo.intensity = m(4) * (nebbia ? 1.5 : 1); uni.uNotte.value = Math.max(m(5), nebbia ? .6 : 0); lampada.intensity = 11 * uni.uNotte.value;
  // Il sole gira piano e l'ombra è agganciata alla griglia dei suoi pixel: senza, i bordi tremolano a ogni passo
  const az = -1.2 + k * 1.1; dirSole.set(Math.sin(az) * 90, 105 + 45 * Math.sin(k * Math.PI), Math.cos(az) * 55 + 22); mSole.lookAt(dirSole, ORIG, SU); iSole.copy(mSole).invert(); const tx = 124 / sole.shadow.mapSize.x; pSole.copy(fuoco).applyMatrix4(iSole); pSole.x = Math.round(pSole.x / tx) * tx; pSole.y = Math.round(pSole.y / tx) * tx; pSole.applyMatrix4(mSole);
  sole.target.position.copy(pSole); sole.position.copy(pSole).add(dirSole); lampada.position.set(fuoco.x, fuoco.y + 6, fuoco.z + 2);
  scena.fog.color.copy(cielo.color).lerp(notte ? BUIO : CHIARO, notte ? .55 : nebbia ? 1 : .2); scena.background.copy(scena.fog.color); scena.fog.near += ((nebbia ? 30 : notte ? 55 : 140) * zoom - scena.fog.near) * .03; scena.fog.far += ((nebbia ? 66 : notte ? 190 : 420) * zoom - scena.fog.far) * .03;
}

// Qualità automatica: sui computer lenti scende la risoluzione, poi le ombre
let medio = 16, tQ = 0, gradi = 0;
function qualita(ms) {
  medio += (Math.min(ms, 120) - medio) * .03; if (document.hidden || (tQ += ms) < 3500 || medio < 24 || gradi > 3) return; tQ = 0; gradi++;
  if (gradi < 4) { R.setPixelRatio(PR * [1, .8, .65, .5][gradi]); misura(); } else { sole.castShadow = false; }
}

// ---------- ciclo ----------
function comandi() {
  if (dita) return dita.comandi(sim);
  const I = sim.inp, g = sim.g; piano.constant = -(mondo.quota(g.x, g.z) + 1.1); raggio.setFromCamera(new T.Vector2(mouse.x / innerWidth * 2 - 1, 1 - mouse.y / innerHeight * 2), cam); if (raggio.ray.intersectPlane(piano, mira)) { I.ax = mira.x; I.az = mira.z; }
  const T_ = (...k) => k.some(q => tasti.has(q)); I.mx = (T_('KeyD', 'ArrowRight') ? 1 : 0) - (T_('KeyA', 'ArrowLeft') ? 1 : 0); I.mz = (T_('KeyS', 'ArrowDown') ? 1 : 0) - (T_('KeyW', 'ArrowUp') ? 1 : 0);
  I.scatto = T_('ShiftLeft', 'ShiftRight'); I.fuoco = mouse.sx && !mapAperta; I.sciabola = mouse.dx || T_('Space'); I.azione = T_('KeyE'); I.smonta = T_('KeyX');
}
function giro(ora) {
  if (!regia) requestAnimationFrame(giro); const dt = Math.min(.1, (ora - prima) / 1000); if (stato === 'gioco' && !regia) qualita(ora - prima); prima = ora; uni.uT.value += dt;
  if (!sim || stato === 'menu') { // dietro al menu la città gira piano
    const a = ora / 16000; fuoco.set(L0.x + 45, mondo.quota(L0.x, L0.z), L0.z + 10); uni.uGio.value.set(1e6, 1e6, 1e6); cam.position.set(fuoco.x + Math.sin(a) * 120, fuoco.y + 85, fuoco.z + Math.cos(a) * 120); cam.lookAt(fuoco); luce(.8, false); clima.aggiorna(fuoco, 90, dt); R.render(scena, cam); return;
  }
  if (stato === 'gioco' || stato === 'fine') {
    if (stato === 'gioco') {
      acc += dt * (mapAperta ? .25 : 1) * (+Q.get('vel') || 1); let n = 0; while (acc >= DT && n++ < 40) { acc -= DT; for (const l of [sim.nemici, sim.alleati, sim.civ, sim.asino ? [sim.g, sim.asino] : [sim.g]]) for (const e of l) { e.ox = e.x; e.oz = e.z; } if (bot) bot.passo(); else comandi(); sim.passo(); eventi(); if (stato !== 'gioco') break; }
    }
    const al = Math.min(1, acc / DT); for (const l of [sim.nemici, sim.alleati, sim.civ, sim.asino ? [sim.g, sim.asino] : [sim.g]]) for (const e of l) { const salto = e.ox === undefined || Math.hypot(e.x - e.ox, e.z - e.oz) > 4; e.rx = salto ? e.x : e.ox + (e.x - e.ox) * al; e.rz = salto ? e.z : e.oz + (e.z - e.oz) * al; }
    const g = sim.g, ax = bot || dita ? 0 : (mouse.x / innerWidth - .5) * 9, az = bot || dita ? 0 : (mouse.y / innerHeight - .5) * 7, k = 1 - Math.exp(-dt * 9), y = mondo.quota(g.rx, g.rz); if (Math.hypot(g.rx - fuoco.x, g.rz - fuoco.z) > 60) fuoco.set(g.rx, y, g.rz); fuoco.x += (g.rx + ax - fuoco.x) * k; fuoco.z += (g.rz + az - fuoco.z) * k; fuoco.y += (y - fuoco.y) * k;
    scossa = Math.max(0, scossa - dt * 2.2); const s = scossa * .9; cam.position.set(fuoco.x + (Math.random() - .5) * s, fuoco.y + 33 * zoom, fuoco.z + 21 * zoom + (Math.random() - .5) * s); cam.lookAt(fuoco.x, fuoco.y + 1, fuoco.z); cam.updateMatrixWorld();
    uni.uGio.value.set(g.rx, y, g.rz); uni.uRaggio.value = 46 * zoom; attori.aggiorna(sim, stato === 'gioco' ? dt : dt * .3, cam, uni.uT.value);
    const f = attori.fant, p = (tasti.has('KeyB') || dita?.barr) && !g.morto ? sim.progetto() : null; f.visible = !!p; if (p) { f.position.set(p.x, mondo.quota(p.x, p.z) + .8, p.z); f.rotation.y = -Math.atan2(p.dz, p.dx); f.scale.set(p.len, 1.6, 1.2); f.material.color.set(p.ok ? '#6fd3ff' : '#ff4a2a'); }
    luce(sim.sc.cielo === 'notte' ? (sim.giorno + sim.tg / sim.sc.durata) / sim.sc.giornate.length : sim.tg / sim.sc.durata, !!sim.G.nebbia); clima.aggiorna(fuoco, 34 * zoom, dt); hud(dt);
  }
  regia?.cam?.(cam, sim, fuoco); R.render(scena, cam);
}
// Con ?regia il tempo avanza solo a comando: serve a riprendere il gioco fotogramma per fotogramma (strumenti/reel.mjs)
if (regia) { let ora = prima; regia.passo = ms => giro(ora += ms); regia.salta = n => { while (n-- > 0) { if (bot) bot.passo(); sim.passo(); eventi(); } }; regia.zoom = z => { zoom = z; }; regia.ritratti = () => ritratti(); window.regia = regia; }
menu(); if (Q.has('subito')) inizia(); requestAnimationFrame(giro);
