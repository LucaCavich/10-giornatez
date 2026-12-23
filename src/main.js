import * as T from 'three';
import { Mondo } from './mondo.js?mxzwxsaw';
import { Sim, DT } from './sim.js?mxzwxsaw';
import { Bot } from './bot.js?mxzwxsaw';
import { Citta, uni, caricaMateriali } from './citta.js?mxzwxsaw';
import { Attori, TINTE } from './attori.js?mxzwxsaw';
import { Tocco, TOCCO, consiglioIphone, schermoIntero } from './tocco.js?mxzwxsaw';
import { accendi, muto, suona } from './suoni.js?mxzwxsaw';
import { CIVILI, TEMPO_SCELTA, ARMI, BANDE, BARRICATE, DIFESE, DIFFICOLTA, PERSONAGGI } from './regole.js?mxzwxsaw';
import { Opzioni } from './opzioni.js?mxzwxsaw';
import { Vista } from './vista.js?mxzwxsaw';
import { Sotto } from './sotto.js?mxzwxsaw';
import { LEZIONI } from './scuola.js?mxzwxsaw';
import { RELIQUIA, RELIQUIE } from './reliquie.js?mxzwxsaw';
import { bravo, codiceBuono, Rete } from './rete.js?mxzwxsaw';
import { GARE, ORDINE, SCENARI } from './scenari.js?mxzwxsaw';
import { condivisa, esc, linkSfida, migliori, nome, pulisci, reclama, riga, salva, sfida, tesori } from './classifica.js?mxzwxsaw';
import { Clima } from './clima.js?mxzwxsaw';
import { Arena, BotArena, CAMPO, RIPARI, nelMondo } from './arena.js?mxzwxsaw';
import { CampoGara } from './campo.js?mxzwxsaw';
import { EPOCHE, Passeggiata } from './tempo.js?mxzwxsaw';
import { CENTRO, FOTO, FUORI, MAPPE, SUOLO, TUTTI } from './luoghi.js?mxzwxsaw';
import { fotoAerea, indice, Trasloco } from './zone.js?mxzwxsaw';
import { Epoche } from './epoche.js?mxzwxsaw';

const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search), foglio = $('foglio');
const CREDITI = 'Facciate da foto su Wikimedia Commons: Torre dell\'Orologio di Gianluca Cogoli (CC BY 3.0), Santa Maria dei Miracoli di Allan Parsons (CC BY 2.0), Torre della Pallata di Photo2023 (CC BY 4.0), raddrizzate e ritagliate.';
const IERI = [['zanardelli-1949', 'Corso Zanardelli nel 1949, con i filobus', 'Collezione Federico Ferraboschi, pubblico dominio'], ['miracoli-acquaforte', 'Santa Maria dei Miracoli in un\'acquaforte', 'C. Cattaneo e Aubert, CC0'], ['miracoli-xilografia', 'La stessa facciata in una xilografia', 'Autore ignoto, pubblico dominio']];
const COL_ARMA = ['#ffe2a0', '#ffc070', '#fff0b0'];
foglio.innerHTML = '<div class="proclama"><h2>Sto alzando Brescia dalle mappe…</h2><p>Pochi secondi.</p></div>';

const mondo = new Mondo(await (await fetch('dati/mappa.json')).json());
await new Promise(r => setTimeout(r, 30));
const R = new T.WebGLRenderer({ canvas: $('scena'), antialias: true, powerPreference: 'high-performance' });
let PR = Math.min(devicePixelRatio, TOCCO ? 1.3 : 1.5); R.setPixelRatio(PR); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.ACESFilmicToneMapping;
const scena = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, 5, 600), sole = new T.DirectionalLight('#fff', 3), cielo = new T.HemisphereLight('#bcd4f0', '#6b5a45', 1.4);
sole.castShadow = true; sole.shadow.mapSize.setScalar(TOCCO ? 1024 : 2048); Object.assign(sole.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 10, far: 330 }); sole.shadow.bias = -.0006; sole.shadow.normalBias = .06;
scena.add(sole, sole.target, cielo); scena.fog = new T.Fog('#c8d2d8', 140, 420); scena.background = new T.Color('#c8d2d8');
const lampada = new T.PointLight('#ffcf94', 0, 26, 1.4); scena.add(lampada);
caricaMateriali(Math.min(8, R.capabilities.getMaxAnisotropy())); const clima = new Clima(scena); const citta = new Citta(mondo), attori = new Attori(scena, mondo); scena.add(citta.gruppo); attori.bandiere(mondo.rioni); attori.vie(mondo.uscite);
function misura() { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); attori.punti.material.uniforms.k.value = innerHeight * R.getPixelRatio() * 1.37; } addEventListener('resize', misura); misura();

let sim = null, bot = null, stato = 'menu', pg = Q.get('eroe') || 'juan', diff = Q.get('diff') || 'recluta', sc = SCENARI[Q.get('scenario')] && Q.get('scenario') !== 'duello' ? Q.get('scenario') : 'giornate', gara = sfida(), seme = 0, zoom = TOCCO ? .92 : 1.12, scossa = 0, superato = false, gradi = 0, acc = 0, prima = performance.now(), mapAperta = false, muta = false, bandaSel = null, tgT = 0, avT = 0;
const regia = Q.has('regia') ? {} : null, tasti = new Set(), mouse = { x: innerWidth / 2, y: innerHeight / 2, sx: false, dx: false }, fuoco = new T.Vector3(), raggio = new T.Raycaster(), piano = new T.Plane(new T.Vector3(0, 1, 0), 0), mira = new T.Vector3();
const dita = TOCCO ? new Tocco({ gioca: () => stato === 'gioco' && !mapAperta && sim.fase === 'gioco', sim: () => sim, pausa: () => pausa(true), mappa: () => mappa(true), elenco: t => apri(t), vista: () => vista.on ? vista : null, cambia: () => { opz.metti({ vista: vista.on ? 'alto' : 'prima' }); guarda(!vista.on); } }) : null;
const epoche = new Epoche(scena, citta, mondo), trasloco = new Trasloco(mondo, citta, scena); const campo = new CampoGara(scena, mondo), inGara = () => GARE.includes(sc); const vista = new Vista(scena, cam, mondo), sotto = new Sotto(mondo); let rete = null, elenco = null, lontano = 1;
const opz = new Opzioni(R, applica); function applica(o) {
  PR = Math.min(devicePixelRatio, TOCCO ? 1.3 : 1.5) * o.nitidezza; gradi = 0; R.setPixelRatio(PR); misura(); lontano = o.orizzonte; attori.dettaglio(o.omini); attori.eff = o.effetti; clima.eff = Math.min(1, o.effetti); clima.scegli(S().clima); citta.dettagli(o.palazzi);
  const m = sole.shadow.mapSize; sole.castShadow = o.ombre > 0; if (o.ombre && m.x !== o.ombre) { m.setScalar(o.ombre); sole.shadow.map?.dispose(); sole.shadow.map = null; }
}
// Dall'alto o in prima persona. Col mouse serve il blocco del puntatore, che il browser concede solo dopo un clic
const blocca = () => { if (vista.on && !dita && !document.pointerLockElement) $('scena').requestPointerLock?.()?.catch?.(() => {}); };
function guarda(si) { vista.accendi(si, sim ? sim.g.a : 0); attori.prima(si); document.body.classList.toggle('prima', si); if (si) blocca(); else if (document.pointerLockElement) document.exitPointerLock(); }
let annoP = +Q.get('anno') || 1910; const S = () => SCENARI[sc]; if (gara) { sc = gara.scenario; diff = gara.livello; }
function ambiente() { attori.vesti(S().veste); attori.stendardo(S().bandiera); clima.scegli(S().clima); uni.uNeve.value = S().clima === 'neve' ? 1 : 0; } ambiente();
applica(opz.o); const L0 = mondo.rioni[0]; fuoco.set(L0.x, mondo.quota(L0.x, L0.z), L0.z);

// ---------- ritratti dei personaggi per il menu ----------
function ritratti() {
  const s = new T.Scene(), c = new T.PerspectiveCamera(26, 1.25, .1, 30), l = new T.DirectionalLight('#fff4e0', 3.2), r = new T.WebGLRenderTarget(320, 256, { samples: 4, colorSpace: T.SRGBColorSpace }), px = new Uint8Array(320 * 256 * 4);
  l.position.set(2, 4, 5); s.add(l, new T.HemisphereLight('#fff', '#998', 1.8)); s.background = new T.Color('#b9c9c4'); c.position.set(.9, 1.75, 4.6); c.lookAt(0, 1.3, 0);
  for (const k in PERSONAGGI) { attori.scegliEroe(PERSONAGGI[k]); const f = attori.eroe; f.inizio(); f.metti(0, 0, 0, .35, 1.05, 1, .35, 0, 0); f.fine(); scena.remove(f.m); s.add(f.m); R.setRenderTarget(r); R.render(s, c); R.readRenderTargetPixels(r, 0, 0, 320, 256, px); R.setRenderTarget(null); s.remove(f.m); scena.add(f.m); const v = $('rit-' + k), x = v.getContext('2d'), im = x.createImageData(320, 256); for (let y = 0; y < 256; y++) im.data.set(px.subarray((255 - y) * 1280, (256 - y) * 1280), y * 1280); x.putImageData(im, 0, 0); }
  attori.scegliEroe(PERSONAGGI[pg]);
}
const record = () => { try { return JSON.parse(localStorage.getItem('giornatez') || '{}'); } catch { return {}; } };
const chiave = () => (sc === 'giornate' ? '' : sc + '-') + diff;
function menu() { if (sc === 'duello') sc = 'giornate';
  trasloco.torna(); stato = 'menu'; guarda(false); chiudi(); mondo.ripristina(); campo.mostra(false); epoche.imposta(null); delete mondo.tolti; mondo.case = []; vista.lati = null; $('tempo').hidden = $('fumetto').hidden = $('fotona').hidden = true; attori.segnali(true); document.body.classList.remove('arena', 'passeggio'); if (sc === 'scuola') { sc = 'giornate'; ambiente(); } $('hud').hidden = true; $('dita').hidden = true; const rec = record()[chiave()], X = S();
  foglio.innerHTML = `<div class="proclama"><div class="testa"><h1>10 GiornateZ</h1><nav><button class="link" id="mInsieme">Gioca insieme</button><button class="link" id="mGuida">Come si gioca</button><button class="link" id="mOpz">Grafica e visuale</button><button class="link" id="mTes">Oggetti nascosti</button><button class="link" id="cla">Classifica</button></nav></div>
  ${rete ? '' : `<button class="scuola${fattaScuola() ? ' fatta' : ''}" id="mScuola"><b>${fattaScuola() ? 'Ripassa l\'addestramento' : 'Prima volta? Parti dall\'addestramento'}</b><span>12 lezioni brevi, cinque minuti, nessuna fretta.</span></button>`}
  ${gara ? `<p class="gara"><b>${esc(gara.nome)}</b> ti sfida: ${gara.punti.toLocaleString('it')} punti in «${SCENARI[gara.scenario].nome}», ${DIFFICOLTA[gara.livello].nome}. Stessa partita, stesse ondate. <button class="link" id="noGara">Lascia perdere</button></p>` : ''}
  <div class="secoli">${ORDINE.map(k => `<button data-s="${k}" class="s-${k}${k === sc ? ' on' : ''}"><i class="anno">${SCENARI[k].anno}</i><b>${SCENARI[k].nome}</b><small>${SCENARI[k].breve}</small></button>`).join('')}</div>
  <div class="fuori"><button data-s="passeggiata" class="${sc === 'passeggiata' ? 'on' : ''}"><b>${SCENARI.passeggiata.nome}</b><small>${SCENARI.passeggiata.breve}</small></button>${GARE.map(k => `<button data-s="${k}" class="${k === sc ? 'on' : ''}"><b>${SCENARI[k].nome}</b><small>${SCENARI[k].breve}</small></button>`).join('')}<button id="mDuello"><b>${SCENARI.duello.nome}</b><small>${SCENARI.duello.breve}</small></button></div>
  <p>${X.intro} <b class="dur">${X.durataTxt[0].toUpperCase() + X.durataTxt.slice(1)}.</b></p>
  ${sc === 'passeggiata' ? `<div class="anni">${EPOCHE.map(e => `<button data-y="${e.anno}" class="${e.anno === annoP ? 'on' : ''}"><strong>${e.anno}</strong><small>${e.titolo}</small></button>`).join('')}</div>` : ''}<div class="eroi"${sc === 'passeggiata' ? ' hidden' : ''}>${Object.entries(PERSONAGGI).map(([k, p]) => `<button data-p="${k}" class="${k === pg ? 'on' : ''}"><canvas id="rit-${k}" width="320" height="256"></canvas><b>${p.nome}</b><small>${p.chi}</small><small class="d">${p.dote.nome}: ${p.dote.desc}</small></button>`).join('')}</div>
  <div class="riga"><div class="seg"${sc === 'passeggiata' ? ' hidden' : ''}>${Object.entries(DIFFICOLTA).map(([k, d]) => `<button data-d="${k}" class="${k === diff ? 'on' : ''}">${d.nome}</button>`).join('')}</div><span>${rec ? `Il tuo record: ${rec.punti.toLocaleString('it')} punti` : TOCCO ? 'Pollice sinistro per muoverti: mira e spara da solo' : ''}</span><button class="via" id="gioca">${X.modo === 'asino' ? 'In cammino' : inGara() ? 'In campo' : sc === 'passeggiata' ? 'A passeggio' : 'Alle barricate'}</button></div>
  ${consiglioIphone ? '<p class="iph"><b>iPhone a tutto schermo:</b> tocca Condividi, poi «Aggiungi alla schermata Home», e apri il gioco da lì.</p>' : ''}
  <p class="fonte">Mappa © OpenStreetMap contributors (ODbL). Quote: Terrain Tiles, AWS Open Data. Foto aerea 1975 e uso del suolo 1954: Regione Lombardia, CC BY 4.0, rielaborati; quali case c'erano è una stima nostra. ${CREDITI} Personaggi e notiziario sono inventati.</p></div>`;
  ritratti(); foglio.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { annoP = +b.dataset.y; foglio.querySelectorAll('[data-y]').forEach(q => q.classList.toggle('on', q === b)); });
  foglio.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { pg = b.dataset.p; foglio.querySelectorAll('[data-p]').forEach(q => q.classList.toggle('on', q === b)); });
  const via = f => { const y = foglio.scrollTop; if (gara) { gara = null; } f(); menu(); foglio.scrollTop = y; };
  foglio.querySelectorAll('[data-d]').forEach(b => b.onclick = () => via(() => { diff = b.dataset.d; })); foglio.querySelectorAll('[data-s]').forEach(b => b.onclick = () => via(() => { sc = b.dataset.s; ambiente(); }));
  $('cla').onclick = () => tabellone(); if (gara) $('noGara').onclick = () => via(() => {});
  $('gioca').onclick = () => { rete = null; inizia(); }; if ($('mScuola')) $('mScuola').onclick = () => { gara = null; sc = 'scuola'; inizia(); };
  $('mGuida').onclick = guida; $('mOpz').onclick = () => pannello(menu); $('mTes').onclick = museo; $('mInsieme').onclick = () => insieme(); if ($('mDuello')) $('mDuello').onclick = () => insieme('', true);
}
const fattaScuola = () => { try { return !!localStorage.getItem('giornatez-scuola'); } catch { return false; } }, foglietto = (t, h, chi = '') => { foglio.innerHTML = `<div class="proclama ${chi}"><div class="testa"><h1>${t}</h1><button class="link" id="chiudi">Indietro</button></div>${h}</div>`; foglio.scrollTop = 0; };
function pannello(torna) { foglietto('Grafica e visuale', opz.html(), 'opz'); $('chiudi').onclick = torna; opz.lega(foglio, () => { const y = foglio.scrollTop; pannello(torna); foglio.scrollTop = y; }); }
function guida() {
  const K = (k, t) => `<div><kbd>${k}</kbd> ${t}</div>`; foglietto('Come si gioca', `<div class="tre"><div><b>Vinci se</b>la Loggia è ancora in piedi dopo l'ultima giornata. Ogni scenario aggiunge un suo obiettivo, scritto in alto.</div><div><b>Perdi se</b>la barra della Loggia arriva a zero, finisci le vite o muoiono troppi civili.</div><div><b>Ogni giornata</b>libera un rione, fai partire i civili, lascia qualcuno di guardia. All'alba scegli un vantaggio.</div></div>
  <h2>A cosa servono le tre risorse</h2><div class="tre ris"><div><b>Materiali</b>Barricate, difese fisse e riparazioni. Arrivano da casse, Pallata, Carmine, Zanardelli e Brusato.</div><div><b>Munizioni</b>Doppietta, mitraglietta, bombe e volontari. La pistola non ne consuma. Arrivano da casse, Vittoria, San Faustino, Magenta, Martiri e Castello.</div><div><b>Memoria</b>Risveglia i bresciani del 1849, che combattono per te. Cresce battendo nemici e tenendo Tito Speri, piazza Paolo VI e il Foro.</div></div>
  <h2>Chi difende mentre sei via</h2><div class="tre">${DIFESE.map(d => `<div><b>${d.nome}</b>${d.desc}. ${costo(d.costo)}.</div>`).join('')}<div><b>Le bande</b>Seguono, restano, attaccano o difendono da sole dove serve. Si comandano ${dita ? 'dal pulsante Ordini' : 'con F'}.</div><div><b>Barricate</b>Chiudono una via e rallentano le orde. Si rinforzano due volte.</div><div><b>Viaggi</b>Dalle fermate con la M prendi la metro, dalle tue bandiere passi nei canali sotterranei.</div></div>
  <h2>Comandi</h2>${dita ? `<div class="com perTocco"><div><b>Pollice sinistro</b>: muoviti. Spingi a fondo per correre</div><div><b>Mira e tiro</b> sono automatici. Trascina a destra per mirare tu o, in prima persona, per girarti</div><div><b>Barricata</b>: tieni premuto per vederla, trascina per girarla, lascia per alzarla</div><div><b>Civili</b>: tocca la scritta blu in alto per farli partire</div><div><b>Riparare</b>: fermati accanto, senza nemici vicini</div><div><b>Ordini, Difese, Viaggia</b>: compaiono quando servono</div><div><b>Mappa</b>: tocca quella piccola</div></div>` : `<div class="com">${K('W A S D', 'muoviti, con <kbd>Maiusc</kbd> corri')}${K('Clic', 'spara')}${K('Spazio', 'o clic destro: lama')}${K('1 2 3', 'cambia arma')}${K('G', 'bomba')}${K('Q', 'dote speciale')}${K('B', 'tieni premuto per vedere la barricata, rilascia per alzarla')}${K('R', 'difese fisse')}${K('E', 'tieni premuto: ripara, rinforza')}${K('X', 'tieni premuto: smonta, o lascia un rione')}${K('C', 'fai partire i civili')}${K('4 5 6', 'risveglia una banda (memoria)')}${K('7', 'arma cinque civili (munizioni)')}${K('F', 'ordini alle bande')}${K('T', 'metro e canali')}${K('V', 'dall\'alto o in prima persona')}${K('M', 'mappa')}${K('Rotella', 'zoom')}${K('P', 'pausa')}${K('N', 'muto')}</div>`}`, 'guida'); $('chiudi').onclick = menu;
}
const costo = c => Object.entries(c).map(([k, v]) => `${v} ${k}`).join(', ');
async function museo() {
  foglietto('Oggetti nascosti', '<p>Dodici oggetti unici sono nascosti in città, in ogni scenario. Raccoglili passandoci sopra e firma a fine partita: il primo che lo fa ne è il proprietario.</p><div class="teche" id="teche"><p>Apro le teche…</p></div><h2>Brescia di ieri</h2><p>Migliaia di altre lastre si consultano nell\'<a href="https://www.negri.it/archivi-fotografici/archivio-fotografico-negri/" target="_blank" rel="noopener">Archivio fotografico Negri</a>, che ci ha aiutato a rimettere al suo posto la piazzetta delle Pescherie.</p><div class="ieri">' + IERI.map(([f, t, c]) => `<figure><img loading="lazy" src="dati/ieri/${f}.webp" alt="${t}"><figcaption>${t}<small>${c}, da Wikimedia Commons</small></figcaption></figure>`).join('') + '</div>', 'museo'); $('chiudi').onclick = menu; const { mappa: M, dove } = await tesori(); if (!$('teche')) return;
  $('teche').innerHTML = RELIQUIE.map(q => { const o = M[q.id]; return `<div class="${o ? 'sua' : ''}"><b>${o ? q.nome : '?'}</b><span>${o ? q.testo : q.indizio}</span><em>${o ? `Appartiene a ${esc(o.nome)}` : 'Ancora di nessuno'}</em></div>`; }).join('') + `<p class="fonte">${dove === 'tutti' ? 'Proprietari registrati per tutti i giocatori.' : 'Per ora i proprietari sono registrati solo su questo dispositivo.'}</p>`;
}
// ---------- classifica ----------
async function tabellone(mio) {
  stato = 'menu'; $('hud').hidden = true; const s0 = sc, d0 = diff;
  foglio.innerHTML = `<div class="proclama tabellone"><div class="testa"><h1>Classifica</h1><button class="link" id="chiudi">Torna al menu</button></div><div class="riga su"><div class="seg">${[...ORDINE, ...GARE].map(k => `<button data-s="${k}" class="${k === sc ? 'on' : ''}">${SCENARI[k].nome}</button>`).join('')}</div><div class="seg">${Object.entries(DIFFICOLTA).map(([k, d]) => `<button data-d="${k}" class="${k === diff ? 'on' : ''}">${d.nome}</button>`).join('')}</div></div><div id="tavola"><p>Leggo i punteggi…</p></div></div>`;
  $('chiudi').onclick = menu; foglio.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sc = b.dataset.s; ambiente(); tabellone(mio); }); foglio.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { diff = b.dataset.d; tabellone(mio); });
  const { righe, dove, errore } = await migliori(sc, diff); if (!$('tavola') || sc !== s0 || diff !== d0) return; const io = nome();
  $('tavola').innerHTML = (righe.length ? `<div class="scorri"><table><thead><tr><th></th><th>Nome</th><th>Punti</th><th>Esito</th><th>Con</th><th>In salvo</th><th>Quando</th></tr></thead><tbody>${righe.map((v, i) => riga(v, i, mio ? v.punti === mio.punti && v.nome === mio.nome : v.nome === io)).join('')}</tbody></table></div>` : '<p>Ancora nessuno. Il primo posto è lì che aspetta.</p>') + `<p class="fonte">${dove === 'tutti' ? 'Punteggi di tutti i giocatori.' : errore ? 'La classifica condivisa non risponde: questi sono i punteggi salvati su questo dispositivo.' : 'Punteggi salvati su questo dispositivo. Per sfidare un amico, a fine partita mandagli il link.'}</p>`; const T_ = (await tesori()).mappa; if ($('tavola')) $('tavola').querySelectorAll('tbody tr').forEach((tr, i) => { const q = Object.entries(T_).filter(([, o]) => o.nome.toLowerCase() === righe[i].nome.toLowerCase()).map(([k]) => RELIQUIA[k]?.nome).filter(Boolean); if (q.length) tr.children[1].insertAdjacentHTML('beforeend', `<small class="tes">${q.join(', ')}</small>`); });
}
function inizia() {
  if (rete) { if (sc === 'duello' && rete.posti.length < 2) { avviso('Manca lo sfidante', 3); return; } rete.via(); return; } if (sc === 'duello') sc = 'giornate';
  schermoIntero(); prepara(new (sc === 'passeggiata' ? Passeggiata : inGara() ? Arena : Sim)(mondo, { anno: annoP, posto: Q.get('posto') || undefined, difficolta: diff, personaggio: pg, scenario: sc, seme: seme = gara?.seme || +Q.get('seme') || (Date.now() & 0xffffff) || 1 }));
}
function prepara(nuova) {
  $('dita').hidden = !dita; dita?.lascia(); accendi(); ambiente(); attori.pulisci(); sim = nuova; attori.segna(null); chiudi(); visti.clear(); bot = Q.has('bot') && !sim.passeggio && !(sim.duello && !rete?.ospite) ? new (sim.arena ? BotArena : Bot)(sim, sim.duello ? { bravura: +Q.get('bravura') || .8 } : undefined) : null; campo.mostra(!!sim.arena); attori.segnali(!sim.arena && !sim.passeggio); document.body.classList.toggle('passeggio', !!sim.passeggio); if (!sim.passeggio) epoche.imposta(null); document.body.classList.toggle('arena', !!sim.arena);
  fuoco.set(sim.g.x, mondo.quota(sim.g.x, sim.g.z), sim.g.z); citta.zone(sim.rioni); foglio.innerHTML = ''; $('hud').hidden = false; stato = 'gioco'; mappa(false); bandaSel = null; superato = false; acc = 0; tasti.clear(); mouse.sx = mouse.dx = false;
  $('eNome').textContent = PERSONAGGI[sim.idP].nome; $('lezione').hidden = true; for (const g of sim.gio) { g.rx = g.x; g.rz = g.z; } vista.arma = -1; guarda((opz.o.vista === 'prima' || !!sim.passeggio) && !regia); if (sim.passeggio) { vista.a = sim.g.a; $('tempo').hidden = false; } window.gioco = { sim, mondo, attori, bot, uni, R, cam, scena, vista, opz, rete, guarda, apri, citta, parti, viaggi, dallAlto, trasloco };
}
function pausa(si) { if (si && stato === 'gioco') { stato = 'pausa'; chiudi(); if (document.pointerLockElement) document.exitPointerLock(); dita?.lascia(); foglio.innerHTML = `<div class="proclama" style="max-width:520px"><h2>Pausa</h2><p>${sim.passeggio ? 'Il tempo aspetta. Per una volta.' : `${S().nemico[0].toUpperCase() + S().nemico.slice(1)} in attesa. Con puntualità.`}</p><div class="riga"><button class="via" id="rip">Riprendi</button><div class="seg"><button id="pOpz">Grafica e visuale</button><button id="esci">${rete ? 'Lascia la partita' : 'Torna al menu'}</button></div></div>${rete ? '<p>Gli altri continuano a giocare: fai in fretta.</p>' : ''}</div>`; $('rip').onclick = () => { accendi(); schermoIntero(); pausa(false); }; $('esci').onclick = () => { if (rete) lascia(); menu(); }; $('pOpz').onclick = () => pannello(() => { stato = 'gioco'; pausa(true); }); } else if (!si && stato === 'pausa') { stato = 'gioco'; foglio.innerHTML = ''; if (sim.fase === 'scelta') scelta(); if (!sim.passeggio && vista.on !== (opz.o.vista === 'prima')) guarda(opz.o.vista === 'prima'); else blocca(); } }
function fine(ok) {
  stato = 'fine'; chiudi(); if (document.pointerLockElement) document.exitPointerLock();
  if (sc === 'scuola') { try { localStorage.setItem('giornatez-scuola', '1'); } catch { /* niente memoria nel browser */ } setTimeout(() => { if (stato !== 'fine') return; foglietto('Sei pronto', `<p>${sim.sc.vinta}</p><div class="riga"><button class="via" id="pronto">Scegli la tua storia</button></div>`); $('chiudi').onclick = $('pronto').onclick = menu; }, 1200); return; }
  const s = sim.stat, rec = record(), k = chiave(), punti = Math.round(s.punti), N = sim.sc.giornate.length, U = sim.sc.unita; if (!bot && !rete && (!rec[k] || punti > rec[k].punti)) { rec[k] = { punti, giorno: sim.giorno + 1, vinta: ok }; try { localStorage.setItem('giornatez', JSON.stringify(rec)); } catch { /* niente memoria nel browser */ } }
  const v = { scenario: sc, livello: diff, punti, eroe: pg, vinta: ok, giorno: sim.giorno + 1, salvi: s.salvi, uccisi: s.uccisi, durata: Math.round(sim.t), seme }, trovate = [...sim.g.reliquie], voci = [[punti.toLocaleString('it'), 'punti'], ...(sim.asino ? [[s.doni, 'doni consegnati']] : []), ...(sc === 'federico' ? [[s.macchine, 'mangani smontati']] : []), [s.salvi, 'bresciani in salvo'], [s.persi, 'persi'], [s.uccisi, sim.sc.nemico + ' rimandati sotto'], [s.serie, 'serie più lunga'], [s.barricate, 'barricate'], [s.difese, 'difese montate'], [s.piatti, 'piatti mangiati']], g = gara; if (sim.arena) voci.splice(1, 99, ...(sim.posto ? [[`${sim.posto}°`, 'posto su 12']] : [[sim.onda, 'ondate']]), [s.uccisi && sim.arena === 'fame' ? sim.g.uccisi : s.uccisi, sim.arena === 'fame' ? 'eliminati da te' : 'zombie battuti'], [s.serie, 'serie più lunga'], [`${Math.floor(sim.t / 60)}:${String(Math.floor(sim.t % 60)).padStart(2, '0')}`, 'durata']);
  if (sim.duello) voci.splice(0, 99, [segna(), 'round'], [sim.g.uccisi, 'volte che hai preso l\'altro'], [`${Math.floor(sim.t / 60)}:${String(Math.floor(sim.t % 60)).padStart(2, '0')}`, 'durata']);
  setTimeout(() => {
    if (stato !== 'fine') return;
    foglio.innerHTML = `<div class="proclama" style="max-width:820px"><h1>${sim.sc.titoli ? sim.sc.titoli[ok ? 0 : 1] : ok ? 'Brescia è salva' : 'Brescia è caduta'}</h1><p>${sim.duello && sim.solo ? 'Lo sfidante se n\'è andato: vittoria a tavolino.' : ok ? sim.sc.vinta : `${esc(sim.perche)}${sim.arena ? '' : ` ${U} ${sim.giorno + 1} di ${N}.`}`}</p>${g ? `<p class="gara">${punti > g.punti ? `Hai battuto <b>${esc(g.nome)}</b> di ${(punti - g.punti).toLocaleString('it')} punti.` : `<b>${esc(g.nome)}</b> resta davanti di ${(g.punti - punti).toLocaleString('it')} punti.`}</p>` : ''}<div class="tab">${voci.map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join('')}</div>
    ${trovate.length ? `<div class="trovate"><b>Hai trovato ${trovate.length === 1 ? 'un oggetto unico' : trovate.length + ' oggetti unici'}</b>${trovate.map(id => `<span>${RELIQUIA[id].nome}</span>`).join('')}<em>Firma il risultato per reclamarl${trovate.length === 1 ? 'o' : 'i'}.</em></div>` : ''}${sim.gio.length > 1 && !sim.duello ? `<p class="squadra">${sim.gio.map(g => `<b>${esc(g.nome || PERSONAGGI[g.idP].nome)}</b> ${g.uccisi} battuti`).join(', ')}. Le partite in compagnia non entrano nella classifica dei singoli.</p>` : ''}
    ${bot || sim.duello || (sim.gio.length > 1 && !trovate.length) ? '' : `<form id="firma" class="riga"><label for="chi">Firma il risultato</label><input id="chi" maxlength="16" autocomplete="off" placeholder="Il tuo soprannome" value="${esc(nome())}"><button class="via">${sim.gio.length > 1 ? 'Reclama' : 'In classifica'}</button></form><div id="esito"></div>`}<div class="riga"><button class="via" id="anc">Ancora</button><div class="seg"><button id="men">Cambia storia</button></div></div></div>`;
    $('anc').onclick = () => rete && !rete.ospite ? ($('anc').textContent = 'Decide chi ospita') : inizia(); if (sim.arena) $('men').textContent = 'Torna al menu'; $('men').onclick = () => { if (rete) lascia(); menu(); }; if (!$('firma')) return;
    $('firma').onsubmit = async e => {
      e.preventDefault(); const n = pulisci($('chi').value); if (n.length < 2) { $('esito').textContent = 'Servono almeno due lettere o numeri.'; $('chi').focus(); return; }
      v.nome = n; $('chi').blur(); $('firma').hidden = true; $('esito').textContent = 'Registro…'; const mie = trovate.length ? await reclama(n, trovate) : null, tx = mie ? `<p>${mie.tue.length ? `Da oggi ${mie.tue.length === 1 ? 'è tuo di diritto' : 'sono tuoi di diritto'}: <b>${mie.tue.map(id => RELIQUIA[id].nome).join(', ')}</b>.` : ''} ${mie.altrui.map(([id, o]) => `${RELIQUIA[id].nome} era già di ${esc(o)}.`).join(' ')}</p>` : ''; if (rete || sim.gio.length > 1) { nome(n); if ($('esito')) $('esito').innerHTML = tx; return; } const q = await salva(v); if (!$('esito')) return;
      $('esito').innerHTML = `${tx}<p>${esc(n)}, sei al posto <b>${q.posto}</b> ${q.dove === 'tutti' ? 'della classifica di tutti' : 'su questo dispositivo'}.${q.errore ? ` La classifica condivisa non ha accettato il punteggio: ${esc(q.errore)}.` : ''}</p><div class="riga"><button class="link" id="vedi">Vedi la classifica</button><button class="link" id="manda">Sfida un amico</button></div>`;
      $('vedi').onclick = () => tabellone(v); $('manda').onclick = async () => { const url = linkSfida(v), testo = `${punti.toLocaleString('it')} punti a 10 GiornateZ, «${sim.sc.nome}». Fai di meglio.`; try { if (navigator.share) await navigator.share({ title: '10 GiornateZ', text: testo, url }); else { await navigator.clipboard.writeText(`${testo} ${url}`); $('manda').textContent = 'Link copiato'; } } catch (e) { if (e.name !== 'AbortError') $('manda').outerHTML = `<input readonly value="${esc(url)}">`; } };
    };
  }, 1300);
}
function notizia(t, s = 8) { $('tg').hidden = false; $('tgTxt').textContent = t; tgT = TOCCO ? s * .6 : s; }
function avviso(t, s = 1.8) { $('avviso').textContent = t; $('avviso').style.opacity = 1; avT = s; }

// ---------- comandi ----------
addEventListener('keydown', e => {
  if (stato === 'menu' || stato === 'sala' || stato === 'fine' || e.target.tagName === 'INPUT') return; if (['Tab', 'Space'].includes(e.code)) e.preventDefault(); if (e.repeat) return; tasti.add(e.code); const k = e.code;
  if (k === 'KeyP' || k === 'Escape') { if (mapAperta) mappa(false); else if (elenco) chiudi(); else pausa(stato === 'gioco'); return; } if (k === 'KeyN') { muta = !muta; muto(muta); avviso(muta ? 'Audio spento' : 'Audio acceso'); } if (stato !== 'gioco') return; if (sim.passeggio) return tastiPasseggio(k);
  const n = /^Digit([1-9])$/.exec(k)?.[1]; if (sim.fase === 'scelta') { if (n && n < 4) foglio.querySelector(`[data-s="${n - 1}"]`)?.click(); return; }
  if (n && elenco) { usa(n - 1); return; } if (k === 'KeyF') apri('ordini'); else if (k === 'KeyR') apri('difese'); else if (k === 'KeyT') apri('viaggi'); else if (k === 'KeyV') { opz.metti({ vista: vista.on ? 'alto' : 'prima' }); guarda(!vista.on); }
  if (n && n < 4) sim.g.arma = n - 1; else if (n && n < 8) sim.evoca(n - 4); else if (k === 'KeyC') sim.partenza(); else if (k === 'KeyG') sim.bomba(); else if (k === 'KeyQ') sim.usaDote(); else if (k === 'KeyM' || k === 'Tab') mappa(!mapAperta);
});
addEventListener('keyup', e => { tasti.delete(e.code); if (e.code === 'KeyB' && stato === 'gioco' && sim.fase === 'gioco' && !mapAperta) sim.costruisci(); });
addEventListener('blur', () => { tasti.clear(); mouse.sx = mouse.dx = false; if (!bot && !rete) pausa(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !bot && !rete) pausa(true); }); document.addEventListener('fullscreenchange', () => { if (TOCCO && !document.fullscreenElement && !bot) pausa(true); });
const dritto = matchMedia('(orientation:portrait)'); if (TOCCO) dritto.addEventListener('change', () => { if (dritto.matches) pausa(true); }); $('gira').onclick = schermoIntero; $('mChiudi').onclick = () => mappa(false);
addEventListener('mousemove', e => { if (vista.on && stato === 'gioco' && !mapAperta) { if (document.pointerLockElement || e.buttons) vista.gira(e.movementX * .0022 * opz.o.mouse, e.movementY * .0022 * opz.o.mouse); mouse.x = innerWidth / 2; mouse.y = innerHeight / 2; return; } mouse.x = e.clientX; mouse.y = e.clientY; });
let preso = false; // il browser annuncia il rilascio del mouse anche se non l'aveva mai preso: in quel caso niente pausa
document.addEventListener('pointerlockchange', () => { const era = preso; preso = !!document.pointerLockElement; if (era && !preso && vista.on && stato === 'gioco' && !mapAperta && !bot && sim.fase === 'gioco') pausa(true); }); addEventListener('contextmenu', e => e.preventDefault());
$('scena').addEventListener('mousedown', e => { blocca(); if (e.button === 0) mouse.sx = true; if (e.button === 2) mouse.dx = true; }); addEventListener('mouseup', e => { if (e.button === 0) mouse.sx = false; if (e.button === 2) mouse.dx = false; });
addEventListener('wheel', e => { if (stato !== 'gioco') return; if (sim?.passeggio) { if (performance.now() - ruotaT > 260) { ruotaT = performance.now(); cambiaAnno(sim.ie + (e.deltaY > 0 ? 1 : -1)); } return; } zoom = Math.max(.6, Math.min(1.7, zoom * (e.deltaY > 0 ? 1.1 : .9))); });

// ---------- mappe ----------
const mini = $('mini').getContext('2d'), gr = $('grande'), DM = TOCCO ? 2 : 1; // sul telefono la mappa grande si disegna al doppio, per restare nitida
function mappa(si) { mapAperta = si; chiudi(); if (si) { dita?.lascia(); if (document.pointerLockElement) document.exitPointerLock(); } else blocca(); $('hud').classList.toggle('conMappa', si); document.body.classList.toggle('mappaSu', si); $('mappa').hidden = !si; if (si) { const k = Math.min(innerWidth * .92 / citta.tavola.width, innerHeight * (TOCCO ? .74 : .82) / citta.tavola.height); gr.width = citta.tavola.width * k * DM; gr.height = citta.tavola.height * k * DM; if (TOCCO) gr.style.width = citta.tavola.width * k + 2 * gr.clientLeft + 'px'; } }
function disegna(c, k, ox, oz, tutto) { // stessi segni per minimappa e mappa grande
  const P = (x, z) => [(x - mondo.x0) * k - ox, (z - mondo.z0) * k - oz], tondo = (x, z, r, f, b) => { c.beginPath(); c.arc(...P(x, z), r, 0, 7); c.fillStyle = f; c.fill(); if (b) { c.strokeStyle = b; c.lineWidth = 1.5; c.stroke(); } };
  c.lineWidth = tutto ? 3 : 2; if (!sim.arena) for (const r of sim.rioni) for (const v of r.vic) { const o = sim.rione(v); if (r.id > v) continue; c.strokeStyle = r.preso && o.preso ? '#1c62b7' : r.preso || o.preso ? '#d8412c' : '#0003'; c.setLineDash(r.preso && o.preso ? [] : [6, 5]); c.beginPath(); c.moveTo(...P(r.x, r.z)); c.lineTo(...P(o.x, o.z)); c.stroke(); } c.setLineDash([]);
  if (sim.arena) return garaMappa(c, P, k, tondo); const scritte = []; c.lineWidth = 4; for (const b of sim.barricate) { c.strokeStyle = sim.t - b.colpita < 2 && sim.t % .5 < .25 ? '#ff2a10' : ['', '#8a4b12', '#3a3f4a', '#7a6a2a'][b.liv]; c.beginPath(); c.moveTo(...P(b.x - b.dx * b.len / 2, b.z - b.dz * b.len / 2)); c.lineTo(...P(b.x + b.dx * b.len / 2, b.z + b.dz * b.len / 2)); c.stroke(); }
  for (const q of sim.casse) tondo(q.x, q.z, 4, q.tipo === 'piatto' ? '#ff9a2e' : '#f6d443', '#241c10');
  for (const n of sim.nemici) tondo(n.x, n.z, sim.sc.nemici[n.tipo].boss ? 7 : n.tipo === 'mangano' ? 6 : n.tipo === 'granatiere' ? 3.6 : 2.4, n.tipo === 'mangano' ? '#7a1fb0' : '#d81f0f', sim.sc.nemici[n.tipo].boss ? '#fff' : 0);
  for (const a of sim.civ) tondo(a.x, a.z, a.stato === 'marcia' ? 2.6 : 1.8, a.stato === 'assediati' ? '#ff8a1e' : '#ffd84a');
  for (const a of sim.alleati) tondo(a.x, a.z, 2.6, '#18a7dd'); if (sim.sos) tondo(sim.sos.x, sim.sos.z, 6 + 3 * Math.sin(sim.t * 6), '#ff8a1e88', '#ff8a1e');
  for (const u of sim.uscite) { const [x, y] = P(u.x, u.z), ok = u.r.preso && u.salvi < u.posti; c.fillStyle = ok ? '#1d9a55' : '#77736a'; c.fillRect(x - 8, y - 7, 16, 14); c.fillStyle = '#fff'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.fillText(u.sigla[0], x, y + 4); if (tutto && (!TOCCO || ok)) scrivi(c, `${u.posti - u.salvi} posti`, x, y + 22); }
  for (const r of sim.rioni) { const att = r.preso && sim.t - r.colpito < 2 && sim.t % .5 < .25, [x, y] = P(r.x, r.z); c.fillStyle = att ? '#ff2a10' : r.preso ? '#1c62b7' : sim.inFronte(r) ? '#e0482a' : '#8a8478'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.rect(x - 6, y - 6, 12, 12); c.fill(); c.stroke(); if (tutto && (!TOCCO || r.preso || sim.inFronte(r))) { scritte.push([x, scritte.some(q => Math.abs(q[0] - x) < (TOCCO ? 110 : 190) && Math.abs(q[1] - y) < 14) ? y + 34 : y]); scrivi(c, TOCCO ? r.nome.replace(/^(Piazza|Piazzetta) (della |Tebaldo )?/, '').replace(/ e corso.*/, '') : r.nome, x, scritte.at(-1)[1] - 12); } }
  if (sim.asino?.casa) tondo(sim.asino.casa.x, sim.asino.casa.z, 5 + 2 * Math.sin(sim.t * 5), '#ffcf3a', '#7a3a00'); if (sim.asino && sim.asino.stato !== 'fuga') tondo(sim.asino.x, sim.asino.z, 5.5, '#7be0a0', '#11331f');
  for (const d of sim.difese) { const [x, y] = P(d.x, d.z); c.fillStyle = '#1c62b7'; c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 5, y + 4); c.lineTo(x - 5, y + 4); c.fill(); c.stroke(); }
  if (tutto || sim.sc.modo !== 'ritirata') for (const f of mondo.metro) if (!f.rione) { const [x, y] = P(f.x, f.z); c.fillStyle = '#c8102e'; c.fillRect(x - 8, y - 7, 16, 14); c.fillStyle = '#fff'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.fillText('M', x, y + 4); if (tutto) scrivi(c, f.nome, x, y - 12); }
  const sm = sim.scuola?.meta; if (sm) tondo(sm.x, sm.z, 6 + 2 * Math.sin(sim.t * 5), '#ffd24a', '#5a3a00'); for (const g of sim.gio) if (g !== sim.g && !g.fuori) { tondo(g.x, g.z, 4.5, '#7be0a0', '#111'); if (tutto) scrivi(c, g.nome || '', ...P(g.x, g.z)); }
  tondo(sim.g.x, sim.g.z, 5, '#fff', '#111'); if (vista.on) { const [x, y] = P(sim.g.x, sim.g.z), a = vista.a; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * 16, y + Math.cos(a) * 16); c.stroke(); }
}
function garaMappa(c, P, k, tondo) {
  const g = sim.g, A = sim.anello, q = (u, v) => P(...nelMondo(u, v)); c.strokeStyle = '#15130f'; c.lineWidth = 3; c.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](...q(a * CAMPO.U, b * CAMPO.V))); c.closePath(); c.stroke();
  for (const r of RIPARI) { const [x, y] = q(r.u, r.v); c.save(); c.translate(x, y); c.rotate(r.a + CAMPO.a); c.fillStyle = r.alto ? '#4b443b' : '#a08a5c'; if (r.tondo) { c.beginPath(); c.arc(0, 0, r.l / 2 * k, 0, 7); c.fill(); } else c.fillRect(-r.l / 2 * k, -r.p / 2 * k, r.l * k, r.p * k); c.restore(); }
  if (sim.arena === 'fame') { c.lineWidth = 60 * k; c.strokeStyle = '#8fa0b888'; c.beginPath(); c.arc(...P(A.x, A.z), (A.r + 30) * k, 0, 7); c.stroke(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.beginPath(); c.arc(...P(A.x1, A.z1), Math.max(1, A.r1 * k), 0, 7); c.stroke(); }
  for (const o of sim.casse) tondo(o.x, o.z, 4, { doppietta: '#e5332a', mitraglietta: '#1c62b7', piatto: '#ff9a2e' }[o.tipo] || '#f6d443', '#241c10'); for (const n of sim.nemici) if (sim.arena === 'ondate' || sim.t - n.colpito < 3 || (Math.hypot(n.x - g.x, n.z - g.z) < 34 && mondo.vista(g.x, g.z, n.x, n.z))) tondo(n.x, n.z, 4, sim.arena === 'fame' ? TINTE[+n.tipo[1]] : '#d81f0f', '#fff');
  if (sim.duello) for (const o of sim.gio) if (o !== g && sim.inCampo(o) && (sim.t - o.colpito < 2 || (Math.hypot(o.x - g.x, o.z - g.z) < 40 && mondo.vista(g.x, g.z, o.x, o.z)))) tondo(o.x, o.z, 5, '#e5332a', '#fff');
  tondo(g.x, g.z, 5, '#fff', '#111'); const [x, y] = P(g.x, g.z), a = g.a; c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * 14, y + Math.cos(a) * 14); c.stroke();
}
function scrivi(c, t, x, y) { c.font = `${TOCCO ? 11 : 15}px Bahnschrift, 'Roboto Condensed', sans-serif`; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#fffaf0'; c.strokeText(t, x, y); c.fillStyle = '#1d1913'; c.fillText(t, x, y); }
function mappe() {
  const k = sim.arena ? 1.9 : .95, x = (sim.g.x - mondo.x0) * k - 110, z = (sim.g.z - mondo.z0) * k - 110; mini.fillStyle = '#2a261f'; mini.fillRect(0, 0, 220, 220); mini.drawImage(citta.tavola, -x, -z, citta.tavola.width * k, citta.tavola.height * k); disegna(mini, k, x, z);
  mini.fillStyle = '#d81f0f'; if (!sim.arena) for (const id of new Set(sim.code.map(c => c.porta))) { const p = sim.puntoArrivo(id), a = Math.atan2(p.z - sim.g.z, p.x - sim.g.x), d = Math.hypot(p.z - sim.g.z, p.x - sim.g.x); if (d < 110) continue; mini.save(); mini.translate(110 + Math.cos(a) * 100, 110 + Math.sin(a) * 100); mini.rotate(a); mini.beginPath(); mini.moveTo(8, 0); mini.lineTo(-6, -7); mini.lineTo(-6, 7); mini.fill(); mini.restore(); }
  if (!mapAperta) return; const c = gr.getContext('2d'), gw = gr.width / DM, s = gw / citta.tavola.width; c.setTransform(DM, 0, 0, DM, 0, 0); c.drawImage(citta.tavola, 0, 0, gw, gr.height / DM); disegna(c, s, 0, 0, true);
  if (!TOCCO && !sim.arena) for (const p of mondo.porte) scrivi(c, p.nome.replace('Castello, ', ''), Math.max(70, Math.min(gw - 70, (p.x - mondo.x0) * s)), Math.max(16, (p.z - mondo.z0) * s + 5)); c.lineWidth = 3; for (const b of sim.bande) { const [x, z] = centro(b); c.strokeStyle = b === bandaSel ? '#fff' : '#18a7dd'; c.beginPath(); c.arc((x - mondo.x0) * s, (z - mondo.z0) * s, 13, 0, 7); c.stroke(); }
}
const centro = b => { let x = 0, z = 0, n = 0; for (const a of sim.alleati) if (a.b === b) { x += a.x; z += a.z; n++; } return [x / n, z / n]; };
// sinistro = canali sotterranei, destro = ordini alle bande
gr.addEventListener('mousedown', e => {
  if (dita) return;
  const q = gr.getBoundingClientRect(), s = citta.tavola.width / (q.width - 16), x = (e.clientX - q.left - 8) * s + mondo.x0, z = (e.clientY - q.top - 8) * s + mondo.z0, vic = (X, Z) => Math.hypot(X - x, Z - z) < 16 * s;
  if (e.button === 0) { const r = sim.mete().find(r => vic(r.x, r.z)); if (r) { if (sim.viaggia(r.id)) mappa(false); } else if ([...sim.rioni, ...mondo.metro].some(r => vic(r.x, r.z))) avviso('Ci si arriva solo da una tua bandiera (canali) o da una fermata aperta (metro)', 2.6); }
  else if (e.button === 2) {
    if (bandaSel && sim.bande.includes(bandaSel)) { sim.manda(bandaSel, x, z); avviso(`${bandaSel.tipo.nome}: in marcia`); bandaSel = null; }
    else { bandaSel = sim.mie().find(b => vic(...centro(b))) || null; avviso(bandaSel ? `${bandaSel.tipo.nome}: clic destro sulla destinazione` : 'Clic destro prima su una banda'); }
  }
});

// Col dito c'è un solo gesto: bandiera tua = canali, banda = la scegli, poi il posto dove mandarla
if (dita) gr.addEventListener('pointerdown', e => {
  e.preventDefault(); const q = gr.getBoundingClientRect(), bo = gr.clientLeft, s = citta.tavola.width / (q.width - 2 * bo), x = (e.clientX - q.left - bo) * s + mondo.x0, z = (e.clientY - q.top - bo) * s + mondo.z0, D = (X, Z) => Math.hypot(X - x, Z - z), lim = 26 * s;
  if (bandaSel && sim.bande.includes(bandaSel)) { sim.manda(bandaSel, x, z); avviso(`${bandaSel.tipo.nome}: in marcia`); bandaSel = null; return; }
  const r = sim.mete().filter(r => D(r.x, r.z) < lim).sort((a, b) => D(a.x, a.z) - D(b.x, b.z))[0]; if (r) { if (sim.viaggia(r.id)) mappa(false); return; }
  bandaSel = sim.mie().map(b => [D(...centro(b)), b]).filter(b => b[0] < lim).sort((a, b) => a[0] - b[0])[0]?.[1] || null; avviso(bandaSel ? `${bandaSel.tipo.nome}: tocca dove devono andare` : 'Tocca una banda, oppure una tua bandiera se sei sotto un\'altra', 2.4);
});

// ---------- passeggiata nel tempo ----------
let ruotaT = 0, tFum = 0, fotoI = -1, tLampo = 0, postoP = '';
function cambiaAnno(i) { if (i < 0 || i >= sim.epoche.length || i === sim.ie) return; if (tLampo) return; tLampo = 1; const L = $('lampo'); L.style.opacity = 1; setTimeout(() => { if (sim?.passeggio) { const k = sim.qui(), v = !!mondo.case?.length; sim.epoca(i); if (k === 'vittoria' && v !== !!mondo.case?.length) sim.vai(k); } L.style.opacity = 0; tLampo = 0; }, 170); }
function fotoVicine() { const k = sim.qui(); return FOTO.map((f, i) => ({ ...f, i })).filter(f => f.posto === k); }
function mostraFoto(i) { const e = $('fotona'); fotoI = i; if (i < 0) { e.hidden = true; return; } const f = FOTO[i], altre = FOTO.map((q, j) => ({ ...q, j })).filter(q => q.posto === f.posto); e.hidden = false; e.innerHTML = `<img src="dati/ieri/${f.f}.webp" alt="${esc(f.t)}"><p><b>${esc(f.t)}</b><small>${esc(f.c)}, da Wikimedia Commons</small></p><div>${f.p ? '<button data-k="p"><kbd>E</kbd> Mettiti dove stava il fotografo</button>' : ''}${altre.length > 1 ? '<button data-k="n"><kbd>F</kbd> Altra foto</button>' : ''}<button data-k="x"><kbd>C</kbd> Chiudi</button></div>`; }
function altraFoto() { const v = fotoVicine(); if (!v.length) { avviso('Qui non abbiamo foto libere. Prova "Dall\'alto"', 2.6); return; } const j = v.findIndex(f => f.i === fotoI); if (j < 0) mostraFoto((v.find(f => f.anno === sim.E.anno) || v[0]).i); else if (v.length > 1) mostraFoto(v[(j + 1) % v.length].i); else mostraFoto(-1); }
// ---------- viaggi: i luoghi, la propria via, le piante antiche ----------
const uso54 = c => !c ? 'terreno senza dati' : /^11/.test(c) ? 'case e cortili' : /^12[34]/.test(c) ? 'strade e ferrovia' : /^12/.test(c) ? 'fabbriche, scuole o caserme' : /^13/.test(c) ? 'cave e cantieri' : /^14/.test(c) ? 'giardini' : /^211[2]|^2112/.test(c) ? 'campi con filari di alberi' : /^221/.test(c) ? 'vigne' : /^222/.test(c) ? 'frutteti' : /^223/.test(c) ? 'ulivi' : /^22/.test(c) ? 'piantagioni di alberi' : /^23/.test(c) ? 'prati' : /^2/.test(c) ? 'campi coltivati' : /^31/.test(c) ? 'boschi' : /^3/.test(c) ? 'cespugli e incolti' : 'acqua';
function testoZona(a, q, us, via) { const v = via && via !== mondo.m.nome ? esc(via) + '. ' : ''; return a < 1960 ? `Dove sei ora c'erano ${uso54(us)}. ${q.c54 ? `Delle ${q.n} case di oggi qui attorno, circa ${q.c54} c'erano già.` : `Delle ${q.n} case di oggi qui attorno non ce n'era nessuna.`}` : a < 2000 ? `${v}Il terreno è la foto aerea vera del 1975. Delle ${q.n} case di oggi ce n'erano circa ${q.c75}.` : `${v}${q.n} case qui attorno. Torna indietro e guarda quali spariscono.`; }
const nelCentro = (x, z) => x > -840 && x < 840 && z > -640 && z < 640; let inViaggio = false;
async function parti(p, k) { // p = { nome, x, z, a }
  if (inViaggio) return; inViaggio = true; fermaPasseggio(); const L = $('lampo'), anno = sim?.passeggio ? sim.E.anno : annoP; foglio.innerHTML = `<div class="proclama" style="max-width:520px"><h2>${esc(p.nome)}</h2><p>Preparo le strade…</p></div>`; L.style.opacity = 1; await new Promise(r => setTimeout(r, 200));
  try { mostraFoto(-1); epoche.imposta(null); mondo.ripristina(); if (nelCentro(p.x, p.z)) trasloco.torna(); else await trasloco.va(p.x, p.z, p.nome, k); vista.lati = null; mondo.case = []; delete mondo.tolti; postoP = ''; prepara(new Passeggiata(mondo, { anno, posto: CENTRO[k] ? k : undefined, punto: CENTRO[k] ? undefined : { x: p.x, z: p.z, a: p.a || 0, via: p.via }, difficolta: diff, personaggio: pg, scenario: 'passeggiata', seme: 7 })); }
  catch (e) { console.error(e); foglio.innerHTML = ''; stato = 'pausa'; viaggi(); $('esitoVia').innerHTML = '<p>Non riesco a caricare questa zona. Controlla la connessione e riprova.</p>'; }
  L.style.opacity = 0; inViaggio = false;
}
const piano_ = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function fermaPasseggio() { stato = 'pausa'; tasti.clear(); if (document.pointerLockElement) document.exitPointerLock(); dita?.lascia(); }
function riprendi() { if (stato === 'pausa') { stato = 'gioco'; foglio.innerHTML = ''; blocca(); } }
function viaggi() {
  fermaPasseggio(); const lista = (o, t) => `<h3>${t}</h3><div class="mete">${Object.entries(o).map(([k, p]) => { const n = FOTO.filter(f => f.posto === k).length; return `<button data-v="${k}">${esc(p.nome)}${n ? `<small>${n} ${n === 1 ? 'foto' : 'foto'}</small>` : ''}</button>`; }).join('')}</div>`;
  foglio.innerHTML = `<div class="proclama viaggi"><div class="testa"><h2>Dove andiamo</h2><button class="link" id="vChiudi">Resta qui</button></div><div class="riga cerca"><label for="cercaVia">La tua via</label><input id="cercaVia" autocomplete="off" placeholder="Scrivi il nome di una via"></div><div id="esitoVia"></div>${lista(CENTRO, 'Nel centro, dal 1849 a oggi')}${lista(FUORI, 'Fuori dal centro, 1954, 1975 e oggi')}<h3>Le piante antiche</h3><div class="mete">${MAPPE.map((m, i) => `<button data-m="${i}">${m.t}<small>${m.anno}</small></button>`).join('')}</div></div>`;
  $('vChiudi').onclick = riprendi; foglio.querySelectorAll('[data-v]').forEach(b => b.onclick = () => parti(TUTTI[b.dataset.v], b.dataset.v)); foglio.querySelectorAll('[data-m]').forEach(b => b.onclick = () => pianta(+b.dataset.m));
  const I = $('cercaVia'); I.onkeydown = e => { if (e.key === 'Escape') riprendi(); if (e.key === 'Enter') $('esitoVia').querySelector('button')?.click(); }; I.oninput = async () => { let d; try { d = await indice(); } catch { $('esitoVia').innerHTML = '<p>L\'elenco delle vie non si carica. Controlla la connessione.</p>'; return; } const q = piano_(I.value.trim()).split(/\s+/).filter(Boolean), E = $('esitoVia'); if (q.join('').length < 2) { E.innerHTML = ''; return; }
    const l = d.vie.filter(v => { const n = piano_(v[0]); return q.every(p => n.includes(p)); }).sort((a, b) => a[0].length - b[0].length).slice(0, 8); E.innerHTML = l.length ? l.map((v, i) => `<button data-i="${i}"><b>${esc(v[0])}</b><small>${storiaVia(v)}</small></button>`).join('') : '<p>Nessuna via con questo nome nel comune di Brescia.</p>'; E.querySelectorAll('button').forEach(b => b.onclick = () => { const v = l[b.dataset.i]; parti({ nome: v[0], via: v[0], x: v[1], z: v[2] }); }); };
  if (!dita) I.focus();
}
// v = [nome, x, z, case oggi, nel 1954, nel 1975, uso del suolo 1954 prevalente, % di via già abitata]
function storiaVia(v) { const [, , , n, a, b, s, u] = v; if (u >= 60) return n ? `Nel 1954 era già abitata: circa ${a} case su ${n}` : 'Nel 1954 era già città'; const p = `Nel 1954 qui ${/^[aeiou]|case|il |boschi|campi|prati|vigne|frutteti|orti|giardini|fabbriche|binari|cascine|cave|ulivi|cespugli/.test(SUOLO(s)) ? 'c\'erano soprattutto' : 'c\'era'} ${SUOLO(s)}`; return n ? `${p}. Nel 1975 circa ${b} case su ${n}` : p; }
function pianta(i) { const m = MAPPE[i]; foglio.innerHTML = `<div class="proclama viaggi"><div class="testa"><h2>${m.t}, ${m.anno}</h2><button class="link" id="vChiudi">Torna ai luoghi</button></div><div class="pianta"><img src="dati/ieri/${m.f}.webp" alt="${esc(m.t)}"></div><p><small>${esc(m.c)}, da Wikimedia Commons. Tocca la pianta per ingrandirla.</small></p></div>`; $('vChiudi').onclick = viaggi; const P = foglio.querySelector('.pianta'); P.onclick = e => { const q = P.getBoundingClientRect(), u = (e.clientX - q.left) / q.width, v = (e.clientY - q.top) / q.height; if (P.classList.toggle('grande')) { P.scrollLeft = P.scrollWidth * u - q.width / 2; P.scrollTop = P.scrollHeight * v - q.height / 2; } }; }
// La foto aerea del 1975 e la mappa di oggi, una sopra l'altra, con il cursore in mezzo
async function dallAlto() {
  fermaPasseggio(); foglio.innerHTML = `<div class="proclama viaggi"><div class="testa"><h2>Dall'alto, 1975 e oggi</h2><button class="link" id="vChiudi">Torna a piedi</button></div><div class="alto"><canvas width="1000" height="560"></canvas><canvas width="1000" height="560"></canvas><span>1975</span><span>oggi</span></div><input type="range" id="lama" min="0" max="100" value="55" aria-label="Quanto 1975 e quanto oggi"><p><small>Foto aerea 1975: Regione Lombardia, CC BY 4.0. Mappa: © OpenStreetMap contributors. Il punto rosso sei tu.</small></p></div>`; $('vChiudi').onclick = riprendi;
  const [A, B] = foglio.querySelectorAll('canvas'), a = A.getContext('2d'), b = B.getContext('2d'), g = sim.g, K = 1000 / 420, X = x => (x - g.x) * K + 500, Z = z => (z - g.z) * K + 280, taglia = () => { B.style.clipPath = `inset(0 0 0 ${$('lama').value}%)`; }; $('lama').oninput = taglia; taglia(); const io = c => { c.beginPath(); c.arc(500, 280, 8, 0, 7); c.fillStyle = '#d81f0f'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); };
  b.fillStyle = '#b9b48f'; b.fillRect(0, 0, 1000, 560); const poli = (P, f) => { b.beginPath(); for (const p of P) { p.forEach((q, i) => b[i ? 'lineTo' : 'moveTo'](X(q[0]), Z(q[1]))); b.closePath(); } b.fillStyle = f; b.fill('evenodd'); }; for (const v of mondo.m.verde) poli([v.p], '#93a868'); b.lineCap = b.lineJoin = 'round'; for (const s of mondo.m.strade) { b.beginPath(); s.p.forEach((q, i) => b[i ? 'lineTo' : 'moveTo'](X(q[0]), Z(q[1]))); b.lineWidth = s.l * K; b.strokeStyle = '#efe7d2'; b.stroke(); } for (const e of mondo.m.edifici) poli([e.p, ...(e.b || [])], sim.zona && !e.c75 ? '#b3402c' : '#4b443b'); io(b);
  if (sim.zona) foglio.querySelector('p small').insertAdjacentText('afterbegin', 'In rosso le case che nel 1975 non c\'erano (stima). '); a.fillStyle = '#3a3a36'; a.fillRect(0, 0, 1000, 560); try { await indice(); } catch {} const L = 500, V = [210, 118]; await Promise.all([...Array(4)].map((_, q) => [Math.floor((g.x - V[0]) / L) + (q & 1), Math.floor((g.z - V[1]) / L) + (q >> 1)]).map(([i, j]) => new Promise(ok => { const u = fotoAerea(i + '_' + j); if (!u) return ok(); const im = new Image(); im.onload = () => { a.drawImage(im, X(i * L), Z(j * L), L * K + 1, L * K + 1); ok(); }; im.onerror = ok; im.src = u; }))); io(a);
}
function comeFotografo() { sim.foto(fotoI); mostraFoto(fotoI); }
function tastiPasseggio(k) {
  const n = /^Digit([1-9])$/.exec(k)?.[1]; if (n && n <= sim.epoche.length) cambiaAnno(n - 1); else if (k === 'KeyT') viaggi(); else if (k === 'KeyG') dallAlto(); else if (k === 'KeyZ') cambiaAnno(sim.ie - 1); else if (k === 'KeyX') cambiaAnno(sim.ie + 1); else if (k === 'KeyF') altraFoto(); else if (k === 'KeyC') mostraFoto(-1); else if (k === 'KeyE' && fotoI >= 0 && FOTO[fotoI].p) { tasti.delete('KeyE'); comeFotografo(); } else if (k === 'KeyV') guarda(!vista.on);
}
$('tempo').addEventListener(TOCCO ? 'pointerdown' : 'click', e => { const b = e.target.closest('button'); if (!b || stato !== 'gioco') return; e.preventDefault(); if (b.dataset.a) cambiaAnno(+b.dataset.a); else if (b.dataset.t) viaggi(); else if (b.dataset.g) dallAlto(); else if (b.dataset.f) altraFoto(); });
$('fotona').addEventListener(TOCCO ? 'pointerdown' : 'click', e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; e.preventDefault(); if (k === 'x') mostraFoto(-1); else if (k === 'n') altraFoto(); else comeFotografo(); }); $('fumetto').addEventListener('pointerdown', e => { e.preventDefault(); if (sim?.passeggio) sim.parla(); });
function hudTempo(dt) {
  if ((avT -= dt) < 0) $('avviso').style.opacity = 0; $('tg').hidden = true; if ((hudT -= dt) > 0) return; hudT = .1; tFum -= .1; const k = sim.qui(), E = sim.E, Z = sim.zona, via = mondo.nomeVia(sim.g.x, sim.g.z), us = Z && E.anno < 1960 ? sim.uso(sim.g.x, sim.g.z) : '', ch = E.anno + k + (Z || !k ? via : '') + us; if (ch !== postoP) { postoP = ch; const q = Z && sim.conta(); $('tempo').innerHTML = `<strong>${E.anno}</strong><b>${k === 'vittoria' && mondo.case?.length ? 'Le Pescherie' : Z ? esc(mondo.m.nome) : k ? CENTRO[k].nome : esc(via) || 'Centro storico'}</b><p>${Z ? testoZona(E.anno, q, us, via) : k && E.n[k] || E.titolo}</p><nav><div class="linea">${sim.epoche.map((e, i) => `<button data-a="${i}" class="${i === sim.ie ? 'on' : ''}"><kbd>${i + 1}</kbd>${e.anno}</button>`).join('')}</div><div class="posti"><button data-t="1"><kbd>T</kbd>Dove andiamo</button><button data-g="1"><kbd>G</kbd>Dall'alto</button>${fotoVicine().length ? '<button data-f="1"><kbd>F</kbd>Foto d\'epoca</button>' : ''}</div></nav>`; }
  const v = tFum > 0 ? null : sim.vicino(), f = $('fumetto'); if (tFum <= 0) { f.hidden = !v || fotoI >= 0; if (v) { f.className = 'invito'; f.innerHTML = dita ? 'Tocca per ascoltare' : '<kbd>E</kbd> Ascolta'; } }
}

// ---------- eventi della simulazione ----------
function eventi() {
  const g = sim.g, vol = (x, z) => Math.max(0, 1 - Math.hypot(x - g.x, z - g.z) / 75), y = (x, z) => mondo.quota(x, z);
  for (const e of sim.eventi) { const io = e.p === undefined || e.p === g.i; switch (e.t) {
    case 'giorno': { foglio.innerHTML = ''; const G = sim.sc.giornate[e.n]; $('gData').textContent = G.data; $('gTit').textContent = `${sim.sc.unita} ${e.n + 1} di ${sim.sc.giornate.length}. ${G.titolo}`; avviso(G.testo, 6); notizia(G.tg, 13); suona('giorno'); break; }
    case 'sparo': { suona('sparo' + e.arma); const sx = e.x + Math.sin(e.a) * .9 + Math.cos(e.a) * .37, sz = e.z + Math.cos(e.a) * .9 - Math.sin(e.a) * .37, Y = y(e.x, e.z) + 1; for (const [X, Z, h] of e.tr) { attori.traccia(sx, Y, sz, X, y(X, Z) + 1.1, Z, COL_ARMA[e.arma]); attori.spruzza(X, y(X, Z) + 1.1, Z, h ? 2 : 1, sim.arena === 'fame' ? '#ff5fa2' : h ? '#5f7a2a' : '#c8bca4', { v: 2, s: .16, t: .35 }); } attori.spruzza(sx, Y, sz, 2, '#ffd27a', { v: 1, su: .5, s: .4, t: .07, g: 0 }); if (io) { scossa = Math.max(scossa, [.05, .22, .05][e.arma]); vista.sparo(e.arma); } break; }
    case 'epoca': epoche.imposta(sim); vista.lati = null; for (const o of [...sim.gente, ...sim.mezzi]) o.ox = undefined; $('fumetto').hidden = true; tFum = 0; annoP = sim.E.anno; suona('giorno'); break;
    case 'posto': vista.a = e.a; vista.p = 0; vista.occhio.set(1e5, 0, 0); fuoco.set(sim.g.x, y(sim.g.x, sim.g.z), sim.g.z); break;
    case 'campana': suona('tram', vol(e.x, e.z)); break;
    case 'parla': tFum = 5.5; $('fumetto').hidden = false; $('fumetto').className = ''; $('fumetto').textContent = e.t; break;
    case 'conta': suona(e.n ? 'cassa' : 'giorno'); avviso(e.n ? String(e.n) : 'Via!', e.n ? 1 : 1.2); break;
    case 'dono_': suona('dono'); avviso(e.msg, 3); attori.spruzza(e.x, y(e.x, e.z) + 2, e.z, 60, '#ffe08a', { v: 5, su: 9, s: .4, t: 1.4, g: 4 }); break;
    case 'vernice': { const v = vol(e.x, e.z); suona('sparo' + e.arma, v * .7); const Y = y(e.x, e.z) + 1.1, c = TINTE[e.k]; for (const [X, Z, h] of e.tr) { attori.traccia(e.x + Math.sin(e.a) * .8, Y, e.z + Math.cos(e.a) * .8, X, y(X, Z) + 1.1, Z, c); attori.spruzza(X, y(X, Z) + 1.1, Z, h ? 4 : 2, c, { v: 2.2, su: 1.6, s: .2, t: .4 }); } break; }
    case 'schioppo': suona('schioppo', vol(e.x, e.z)); attori.traccia(e.x, y(e.x, e.z) + 1.1, e.z, e.X, y(e.X, e.Z) + 1, e.Z, e.amico ? '#7fe4ff' : '#ff6a3a'); attori.spruzza(e.x, y(e.x, e.z) + 1.2, e.z, 3, '#d8d8d0', { v: 1, su: 1, s: .5, t: .5, g: -.5, a: .5 }); break;
    case 'mira': attori.traccia(e.x, y(e.x, e.z) + 1.1, e.z, e.X, y(e.X, e.Z) + 1, e.Z, '#ff2010'); attori.lt[attori.li] = .7; break;
    case 'botto': { const v = vol(e.x, e.z), Y = y(e.x, e.z) + .4; suona('botto', v); scossa = Math.max(scossa, v * .9); if (v > 0) { attori.spruzza(e.x, Y, e.z, 26, '#ff9a3a', { v: e.r * 2.2, su: 5, s: 1.1, t: .35, g: 2 }); attori.spruzza(e.x, Y, e.z, 22, '#5a5248', { v: e.r * 1.4, su: 4, s: 1.6, t: 1.1, g: 1, a: .7 }); attori.spruzza(e.x, Y, e.z, 18, '#2a241c', { v: 7, su: 9, s: .25, t: .9, g: 16 }); } break; }
    case 'morte': attori.morte(e); suona('morte', vol(e.x, e.z)); if (sim.sc.nemici[e.tipo].boss) notizia(sim.sc.flash[e.tipo]()); break;
    case 'fendente': attori.taglio(e.x, e.z, e.a); suona('fendente'); break;
    case 'ferito': if (!io) break; suona('ferito'); $('sangue').style.opacity = .85; scossa = Math.max(scossa, .3); break;
    case 'caduto': if (!io) { avviso(sim.duello ? `${e.nome} è fuori` : `${e.nome || 'Un compagno'} è a terra`, 2.4); break; } chiudi(); if (sim.duello) { avviso('Colpito', 2); suona('perso'); break; } avviso(e.fuori ? 'Vite finite: rientri alla prossima alba' : 'Sei a terra', 3); notizia(sim.sc.flash.caduto()); suona('perso'); break;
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
    case 'giro': avviso(`Round ${e.n}`, 1.6); suona('giorno'); tasti.clear(); break;
    case 'vinceGiro': avviso(e.i < 0 ? 'Pari: nessuno prende il round' : e.i === g.i ? 'Round tuo' : `Round a ${e.nome}`, 3); suona(e.i === g.i ? 'bandiera' : 'perso'); break;
    case 'cassa': case 'piatto': if (sim.duello && !io) break; suona(e.t); avviso(e.msg, 2.6); attori.spruzza(e.x, y(e.x, e.z) + 1, e.z, 16, '#ffe08a', { v: 3, su: 4, s: .22 }); break;
    case 'evoca': suona('evoca'); avviso(`${e.nome}: di nuovo in piedi`); attori.spruzza(e.x, y(e.x, e.z) + .3, e.z, 50, '#7fe4ff', { v: 5, su: 5, s: .4, t: 1.2, g: 1 }); break;
    case 'speri': suona('evoca'); if (sc !== 'giornate') avviso(`${e.nome} si rialza e combatte con te`, 3); attori.spruzza(e.x, y(e.x, e.z), e.z, 60, '#ffffff', { v: 5, su: 7, s: .4, t: 1.4, g: 2 }); break;
    case 'boss': suona('boss'); avviso(`${e.nome} è entrato da ${e.porta}`, 4); break;
    case 'dote': suona('dote'); avviso(e.nome); attori.spruzza(e.x, y(e.x, e.z) + 1, e.z, 50, '#ffe9a0', { v: 9, su: 4, s: .4, t: .8, g: 0 }); break;
    case 'parata': suona('parata'); attori.spruzza(e.x, y(e.x, e.z) + 5, e.z, 30, '#fff3c0', { v: 6, su: 2, s: .5, t: .7 }); break;
    case 'no': case 'ordine': if (!io) break; avviso(e.msg, 2.2); suona(e.t === 'no' ? 'no' : 'barricata'); break;
    case 'difesa': suona('barricata'); if (io) avviso(`${e.nome}: al lavoro da sola`, 2.4); attori.spruzza(e.x, y(e.x, e.z) + .5, e.z, 24, '#b9ab90', { v: 4, su: 3, s: .7, t: .7, g: 1, a: .6 }); break;
    case 'difesaGiu': suona('crollo', .3 + vol(e.x, e.z)); avviso('Hai perso una difesa', 2); attori.spruzza(e.x, y(e.x, e.z) + 1, e.z, 30, '#6b4a2c', { v: 6, su: 5, s: .4, t: .9 }); break;
    case 'viaggio': suona('viaggio', io ? 1 : .3); if (io) { chiudi(); partito = mondo.metro.find(m => Math.hypot(m.x - e.x, m.z - e.z) < 12)?.nome || sim.rioneVicino(14)?.nome || mondo.nomeVia(e.x, e.z) || 'Partenza'; } break;
    case 'arrivo': if (io) { suona('partenza'); avviso(e.nome, 2.2); fuoco.set(e.x, y(e.x, e.z), e.z); } break;
    case 'reliquia': suona('dono'); attori.spruzza(e.x, y(e.x, e.z) + 1, e.z, 70, '#ffe08a', { v: 6, su: 8, s: .35, t: 1.3, g: 5 }); if (io) { trovata = 9; $('trovata').hidden = false; $('trovata').innerHTML = `<b>${RELIQUIA[e.id]?.nome || ''}</b><span>${RELIQUIA[e.id]?.testo || ''}</span><em>Oggetto unico: a fine partita firma per reclamarlo.</em>`; } else avviso('Un compagno ha trovato un oggetto unico', 2.6); break;
    case 'muratura': attori.barricata(e.b); break;
    case 'compagno': suona(e.via ? 'perso' : 'bandiera', .6); avviso(e.via ? `${e.nome} se n'è andato` : `${e.nome} è arrivato a dare una mano`, 3); break;
    case 'lezione': lezione(e.n); suona('cassa'); break;
    case 'lezioneOk': suona('sosOk'); $('lezione').classList.add('ok'); break;
    case 'scelto': if (sim.gio.length > 1) avviso(`Deciso insieme: ${e.msg}`, 2.6); break;
    case 'dono': suona('dono'); avviso(`Dono consegnato: ${e.n} di 13`, 2.4); notizia(sim.sc.flash.dono(e.n), 5); attori.spruzza(e.x, y(e.x, e.z) + 1.5, e.z, 70, '#ffd86a', { v: 6, su: 9, s: .4, t: 1.3, g: 6 }); break;
    case 'asinoKo': suona('asino'); avviso("L'asinello è scappato", 3); notizia(sim.sc.flash.asinoKo(), 5); attori.spruzza(e.x, y(e.x, e.z) + 1, e.z, 40, '#d8d2c4', { v: 6, su: 4, s: .8, t: .8, g: 1, a: .7 }); break;
    case 'mangano': suona('lancio'); suona('fischio'); break;
    case 'manganoRotto': suona('crollo'); avviso('Mangano smontato: +45 materiali e munizioni', 2.6); notizia(sim.sc.flash.mangano(e.n), 5); attori.spruzza(e.x, y(e.x, e.z) + 1.5, e.z, 60, '#8a6238', { v: 8, su: 8, s: .5, t: 1.1 }); break;
    case 'obiettivo': suona('bandiera'); avviso('Obiettivo raggiunto. Continua finché reggi', 4); notizia(sim.sc.flash.obiettivo(e.n), 7); break;
    case 'scelta': scelta(); break;
    case 'fine': suona('fine'); fine(e.ok); break;
    default: suona(e.t);
  } }
  sim.eventi.length = 0;
}
let partito = '', trovata = 0; const visti = new Set();
function lezione(n) { const l = LEZIONI[n], e = $('lezione'); e.className = ''; e.hidden = false; e.innerHTML = `<small>Lezione ${n + 1} di ${LEZIONI.length}</small><b>${l.titolo}</b><p>${l.testo}</p>${dita && l.fai ? `<button id="lFai">${l.tocco}</button>` : `<em>${dita ? l.tocco : l.tasto}</em>`}`; if ($('lFai')) $('lFai').addEventListener('pointerdown', q => { q.preventDefault(); q.stopPropagation(); if (stato === 'gioco') sim[l.fai](); }); attori.segna(sim.scuola.meta); }
function scelta() { mappa(false); foglio.innerHTML = `<div class="proclama" style="max-width:860px"><h2>Alba. Scegli un vantaggio</h2><div class="scelte">${sim.scelte.map((p, i) => `<button data-s="${i}"><b>${p.nome}</b><span>${p.desc}</span><span style="margin-top:12px"><kbd>${i + 1}</kbd></span></button>`).join('')}</div><i><u id="sBar" style="background:#a5281f"></u></i></div>`; foglio.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sim.scegli(+b.dataset.s); if (sim.gio.length > 1) foglio.querySelectorAll('[data-s]').forEach(q => q.classList.toggle('on', q === b)); }); }

// ---------- HUD ----------
const FRECCIA = a => `<svg viewBox="-13 -13 26 26"><path d="M11 0 L-7 -8 L-3 0 L-7 8Z" fill="currentColor" stroke="#15130f" stroke-width="1.5" transform="rotate(${a * 57.3})"/></svg>`;
// Le frecce attorno al giocatore dicono sempre dov'è l'azione
function freccia(id, o, testo, vicino = 24) {
  const e = $(id), g = sim.g; if (!o || g.morto) { e.hidden = true; return; } const X = o.x - g.x, Z = (o.z - g.z) * .84, d = Math.hypot(o.x - g.x, o.z - g.z); if (d < vicino) { e.hidden = true; return; }
  const a = vista.on ? Math.atan2(o.x - g.x, o.z - g.z) * -1 + vista.a - Math.PI / 2 : Math.atan2(Z, X), r = { fMeta: .36, fSos: .43, fNem: .29, fCas: .36 }[id] * innerHeight; e.hidden = false; e.style.left = innerWidth / 2 + Math.cos(a) * r * 1.25 + 'px'; e.style.top = innerHeight / 2 + Math.sin(a) * r * .82 + 'px'; e.innerHTML = `${FRECCIA(a)}<span>${testo} ${Math.round(d)} m</span>`;
}
const segna = () => [sim.g, ...sim.gio.filter(o => o !== sim.g)].map(o => o.vinti | 0).join(' a ');
function gara_(g) {
  const A = sim.anello, f = sim.arena === 'fame', e = sim.duello ? sim.gio.filter(o => o !== g && sim.inCampo(o)) : [...sim.ostili]; let che, per; $('gTit').textContent = sim.duello ? `Round ${sim.giro}, ${segna()}` : f ? `In piedi ${sim.vivi} su 12` : sim.onda ? `Ondata ${sim.onda} di 12` : 'Si comincia'; larg('gBar', f ? sim.vivi / (sim.duello ? sim.gio.length : 12) : sim.onda ? e.length / Math.max(1, e.length + sim.code.length + 1) : 1);
  if (g.nebbia) { che = 'Sei nella nebbia'; per = 'Ti consuma: corri verso il cerchio'; } else if (f && g.armi.size < 2) { che = 'Prendi un\'arma'; per = 'Casse rosse: doppietta. Casse blu: mitraglietta'; } else if (f) { che = A.stringe ? 'La nebbia si stringe' : A.t > 0 && A.r > 1 ? `Nebbia tra ${Math.ceil(A.t)} s` : 'Ultimo scontro'; per = 'Il cerchio bianco è la prossima zona'; } else if (sim.pausa > 0 && !e.length && !sim.code.length) { che = `Prossima ondata tra ${Math.ceil(sim.pausa)} s`; per = 'Raccogli casse e piatti'; } else { che = `Ancora ${e.length + sim.code.length} zombie`; per = 'I ripari bassi li rallentano, tu ci spari sopra'; }
  $('meta').innerHTML = `<b>${che}</b><small>${per}</small>`; $('meta').classList.toggle('allarme', !!g.nebbia); $('meta').classList.remove('tocca'); $('obb').hidden = true; $('truppe').innerHTML = sim.registro.filter(r => sim.t - r.t < 9).map(r => `<span${r.io || (sim.duello && r.k === g.i) ? ' class="io"' : ''}><b>${esc(r.da)}</b> elimina ${esc(r.chi)}</span>`).join('');
  freccia('fMeta', g.nebbia ? { x: A.x1, z: A.z1 } : null, 'Zona sicura', 2); freccia('fCas', null); freccia('fSos', g.armi.size < 2 ? sim.casse.filter(c => c.tipo === 'doppietta' || c.tipo === 'mitraglietta').sort((a, b) => Math.hypot(a.x - g.x, a.z - g.z) - Math.hypot(b.x - g.x, b.z - g.z))[0] : null, 'Arma', 5); const n = e.sort((a, b) => Math.hypot(a.x - g.x, a.z - g.z) - Math.hypot(b.x - g.x, b.z - g.z))[0]; freccia('fNem', (sim.duello ? sim.tg > 18 : !f || e.length < 4) ? n : null, sim.duello ? n?.nome || 'Sfidante' : f ? 'Concorrente' : 'Zombie', 14);
  $('serie').className = g.furia ? 'furia' : ''; $('serie').textContent = g.serie > 1 ? `${g.serie} di fila` : ''; $('vite').textContent = '';
}
function civili(g) {
  if (sim.arena) return gara_(g);
  const s = sim.stat, n = k => sim.civ.reduce((t, c) => t + (c.stato === k), 0), at = n('attesa'), D = q => Math.hypot(q.x - g.x, q.z - g.z); $('cAtt').textContent = at + n('rientro'); $('cMar').textContent = n('marcia'); $('cSal').textContent = s.salvi; $('cPer').textContent = `${s.persi}/${sim.diff.persi}`;
  const ap = sim.aperte(), fr = sim.rioni.filter(r => sim.inFronte(r)), con = r => sim.uscite.some(u => u.r === r && u.salvi < u.posti), meta = fr.sort((a, b) => D(a) - (ap.length ? 0 : con(a) * 300) - D(b) + (ap.length ? 0 : con(b) * 300))[0], col = at && ap.length ? sim.colonna() : null;
  // Una cosa sola da fare adesso, con il perché: prima le emergenze, poi i civili, poi ciò che hai da spendere, poi il fronte
  const F_ = (k, t) => dita ? '' : `<kbd>${k}</kbd> `, colpiti = sim.rioni.filter(r => r.preso && sim.t - r.colpito < 3 && D(r) > 30).sort((a, b) => a.hp / a.max - b.hp / b.max)[0], qui = sim.rioneVicino(22), bn = sim.contaBande(), R_ = sim.ris; let che, perche = '';
  if (colpiti) { che = `${colpiti.nome} è sotto attacco`; perche = bn ? `Corri lì, oppure ${F_('F')}manda le bande a difendere` : 'Se la barra arriva a zero, la perdi'; }
  else if (col?.u) { che = `${F_('C')}Fai partire ${col.gr.length} civili ${col.r.id === 'loggia' ? 'dalla Loggia' : 'da ' + col.r.nome}${g.cdP > 0 ? ` (${Math.ceil(g.cdP)} s)` : ''}`; perche = `Vanno a ${col.u.nome}. Accompagnali, sono indifesi`; }
  else if (qui?.preso && R_.memoria >= BANDE[0].costo && !bn && sim.maxBande()) { che = `${F_('4')}Risveglia i Popolani`; perche = `Hai ${R_.memoria | 0} di memoria: serve a questo, ti danno manforte`; }
  else if (qui?.preso && !sim.difese.some(d => d.r === qui.id) && DIFESE.some(d => Object.entries(d.costo).every(([k, v]) => R_[k] >= v * 1.4))) { che = `${F_('R')}Monta una difesa qui`; perche = 'Protegge la bandiera mentre sei altrove'; }
  else if (meta && sim.sc.modo === 'ritirata') { che = meta.id === 'castello' ? 'Raduna i civili nei rioni' : `Puoi riprendere ${meta.nome}`; perche = 'Ogni persona in più conta'; }
  else if (meta) { che = `Libera ${meta.nome}`; perche = meta.id === 'castello' ? 'Il cannone smette di sparare sulla città' : con(meta) ? `Da lì i civili ${at ? 'possono scappare' : 'avranno una via di fuga'}` : `Rende ${meta.r} per tutta la partita`; }
  else { che = 'Tutta la città è libera'; perche = 'Tienila fino all\'ultima alba'; }
  if (sim.scuola) che = ''; $('meta').innerHTML = che ? `<b>${che}</b><small>${perche}</small>` : '';
  const A = sim.asino, mng = sim.macchine().sort((a, b) => D(a) - D(b))[0], oggi = sim.uscite.find(u => u.oggi);
  $('obb').textContent = sim.scuola ? '' : A ? `Doni ${s.doni} / 13, ne servono ${sim.meta}${A.stato === 'fuga' ? `. L'asinello torna tra ${Math.ceil(A.t)} s` : A.stato === 'fermo' ? ". L'asinello è bloccato: libera la strada" : A.stato === 'consegna' ? '. Consegna in corso' : ''}` : sim.sc.modo === 'ritirata' ? `In salvo ${s.salvi} / ${sim.meta}. Oggi si parte da: ${oggi?.nome || ''}, ${Math.max(0, oggi ? oggi.posti - oggi.salvi : 0)} posti` : sim.sc.modo === 'assedio' ? (mng ? `Mangani che tirano: ${sim.macchine().length}` : 'Nessun mangano in funzione') : ''; $('obb').hidden = !$('obb').textContent; 
  if (sim.scuola) freccia('fMeta', sim.scuola.meta, sim.scuola.meta?.nome || '', 6); else if (A) freccia('fMeta', A.stato === 'fuga' ? null : A, 'Asinello', 15); else if (mng) freccia('fMeta', mng, 'Mangano', 20); else if (oggi) freccia('fMeta', oggi, oggi.nome, 30); else freccia('fMeta', meta, meta?.nome); freccia('fSos', sim.sos, sim.sos ? `${sim.sos.gente ? 'Aiuto!' : 'Carro'} ${Math.ceil(sim.sos.t)} s,` : '', 14);
  const lib = sim.nemici.filter(n => !n.base).sort((a, b) => D(a) - D(b))[0]; freccia('fNem', lib, sim.sc.nemico[0].toUpperCase() + sim.sc.nemico.slice(1), 30); const att = [...sim.rioni.filter(r => r.preso && sim.t - r.colpito < 3), ...sim.barricate.filter(b => sim.t - b.colpita < 2)][0]; freccia('fCas', att, `${att?.nome && !att.liv ? att.nome : 'Barricata'} sotto attacco,`);
  const S = $('serie'); $('meta').classList.toggle('tocca', !colpiti && !!col?.u && !(g.cdP > 0)); $('meta').classList.toggle('allarme', !!colpiti); S.className = g.furia ? 'furia' : ''; S.textContent = g.furia ? `Furia! ${Math.ceil(g.furia)}` : g.serie > 4 ? `${g.serie} di fila` : '';
}
const larg = (id, k) => { $(id).style.transform = `scaleX(${Math.max(0, Math.min(1, k))})`; }; let hudT = 0;
function hud(dt) {
  if (sim.passeggio) return hudTempo(dt);
  const g = sim.g, r = sim.ris; $('sangue').style.opacity = Math.max(g.hp < g.max * .3 && !g.morto ? .4 + .2 * Math.sin(sim.t * 6) : 0, $('sangue').style.opacity - dt * 2.4); if ((avT -= dt) < 0) $('avviso').style.opacity = 0; if ((tgT -= dt) < 0) $('tg').hidden = true;
  if (dita) { const b = dita.bers; $('mirino').hidden = !b || !!g.morto; if (b) { mira.set(b.rx ?? b.x, mondo.quota(b.x, b.z) + 1, b.rz ?? b.z).project(cam); mouse.x = (mira.x + 1) / 2 * innerWidth; mouse.y = (1 - mira.y) / 2 * innerHeight; } }
  $('mirino').style.left = mouse.x + 'px'; $('mirino').style.top = mouse.y + 'px'; if ((hudT -= dt) > 0) return; hudT = .07;
  larg('gBar', 1 - sim.tg / sim.sc.durata); larg('lBar', sim.rioni[0].hp / sim.rioni[0].max); larg('hBar', g.hp / g.max); larg('fBar', g.fiato / sim.maxFiato()); $('hTxt').textContent = `${Math.ceil(g.hp)} / ${g.max}`; $('vite').textContent = `Vite: ${g.vite}`;
  const D = PERSONAGGI[sim.idP].dote; $('dote').innerHTML = `<kbd>Q</kbd> ${D.nome}${g.cdD > 0 ? ' ' + Math.ceil(g.cdD) + ' s' : ''}`; $('dote').className = g.cdD > 0 ? '' : 'ok'; $('brio').textContent = [g.brio && `Pirlo ${Math.ceil(g.brio)} s`, g.forza && `Bagòss ${Math.ceil(g.forza)} s`].filter(Boolean).join('  ');
  $('rMat').textContent = r.materiali | 0; $('rMun').textContent = r.munizioni | 0; $('rMem').textContent = r.memoria | 0;
  $('armi').innerHTML = ARMI.map((a, i) => `<span class="${i === g.arma ? 'on' : ''}${g.armi && !g.armi.has(i) ? ' manca' : ''}">${i + 1} ${a.nome}</span>`).join(''); const bn = sim.contaBande(); $('bande').innerHTML = `<span>Bande ${bn}/${sim.maxBande()}</span>` + BANDE.map((b, i) => `<span class="${r[b.paga || 'memoria'] >= b.costo && bn < sim.maxBande() ? 'si' : ''}" data-b="${i}"><kbd class="n">${i + 4}</kbd> ${b.nome.split(' ')[0]} ${b.costo}</span>`).join('');
  const P = Math.round(sim.stat.punti); $('punti').textContent = `${P.toLocaleString('it')} punti${gara ? `, ${gara.nome} ${gara.punti.toLocaleString('it')}` : ''}`; if (gara && !superato && P > gara.punti) { superato = true; avviso(`Hai superato ${gara.nome}`, 3); suona('furia'); }
  $('via').textContent = mondo.nomeVia(g.x, g.z); const b = sim.nemici.find(n => sim.sc.nemici[n.tipo].boss); $('boss').hidden = !b; if (b) { $('bNome').textContent = sim.sc.nemici[b.tipo].nome; larg('bBar', b.hp / b.max); }
  const mieB = sim.mie(); $('truppe').innerHTML = mieB.map(b => { const n = sim.baricentro(b).n; return `<span>${b.tipo.nome} <b>${n}</b> ${b.segui ? 'con te' : b.auto === 'difendi' ? `difendono${b.dove?.nome ? ' ' + b.dove.nome : ''}` : b.auto === 'attacca' ? `attaccano${b.dove?.nome ? ' ' + b.dove.nome : ''}` : 'ferme'}</span>`; }).join('') + (sim.difese.length ? `<span>Difese <b>${sim.difese.length}</b> in funzione</span>` : '');
  $('compagni').innerHTML = sim.gio.length > 1 ? sim.gio.filter(q => q !== g).map(q => `<span class="${q.fuori || q.morto ? 'giu' : ''}">${esc(q.nome || PERSONAGGI[q.idP].nome)}<i><u style="transform:scaleX(${Math.max(0, q.hp / q.max)})"></u></i></span>`).join('') : '';
  if (trovata && (trovata -= .07) <= 0) { trovata = 0; $('trovata').hidden = true; } for (const q of sim.reliquie) if (!visti.has(q.id) && Math.hypot(q.x - g.x, q.z - g.z) < 24) { visti.add(q.id); avviso('Qualcosa luccica qui vicino', 2.6); suona('salvo'); }
  const a = sim.azione, p = $('azione'), fm = sim.fermata(), V = g.viaggio; document.body.classList.toggle('viaggia', !!V); if (V) p.textContent = V.attesa > 0 ? (V.tipo === 'metro' ? 'Scendi in banchina' : 'Scendi nei canali') : `${V.tipo === 'metro' ? 'Metro' : 'Canali'} per ${V.nome}: ${Math.max(1, Math.ceil(V.T - V.t))} s`; else if (g.fuori) p.textContent = 'Vite finite: rientri alla prossima alba'; else if (g.morto) p.textContent = `Ti rialzi in Loggia tra ${Math.ceil(g.morto)} s`; else if (tasti.has('KeyB') || dita?.barr) { const q = sim.progetto(); p.textContent = q?.ok ? `Rilascia: barricata, ${q.costo} materiali` : !q?.chiusa ? 'Qui non chiude nessuna via' : q.occupata ? 'Già chiusa' : q.lontana ? 'Troppo lontano dai tuoi rioni' : `Servono ${q.costo} materiali`; }
  else p.innerHTML = a ? { libera: () => (a.r.ostili ? `${a.r.nome}: ancora ${a.r.ostili} nemici da battere` : `Bandiera di ${a.r.nome}: resta qui`), lontano: () => `${a.r.nome}: libera prima un rione confinante`, ripara: () => '<kbd>E</kbd> Ripara', migliora: () => `<kbd>E</kbd> Rinforza: ${BARRICATE[a.b.liv + 1].nome} (${a.costo} materiali)` }[a.tipo]() + (a.k ? `<i><u style="transform:scaleX(${a.k})"></u></i>` : '') : fm && !elenco ? (sim.apertaM(fm) ? `<kbd>T</kbd> Metro ${fm.nome}` : `Metro ${fm.nome}: libera prima ${sim.rione(fm.rione).nome}`) : '';
  mappe(); dita?.hud(sim); if (elenco) scrivi_();  if (sim.fase === 'scelta' && $('sBar')) larg('sBar', sim.tScelta / TEMPO_SCELTA); if (!sim.arena) citta.zone(sim.rioni); civili(g);
}
{ const c = $('mirino').getContext('2d'); for (const [w, s] of [[5, '#0009'], [2, '#fff']]) { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); c.arc(17, 17, 9, 0, 7); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.moveTo(17 + a * 6, 17 + b * 6); c.lineTo(17 + a * 14, 17 + b * 14); } c.stroke(); } }

// ---------- elenchi a scelta rapida: ordini, difese, viaggi ----------
const ELENCHI = {
  ordini: () => ({ t: 'Ordini alle tue bande', vuoto: 'Non hai bande. Vicino a una tua bandiera: 4 Popolani, 5 Tiragliatori, 6 Curati (memoria), 7 Volontari (munizioni).', v: sim.mie().length ? [['Con me', 'Ti seguono e ti coprono', 'segui'], ['Restate qui', 'Tengono questo punto', 'resta'], ['Difendete', 'Corrono da sole alla bandiera in pericolo', 'difendi'], ['Attaccate', 'Vanno a liberare il rione più vicino', 'attacca']].map(([n, d, k]) => ({ n, d, ok: true, f: () => sim.ordine(k) })) : [] }),
  difese: () => { const p = sim.postoDifesa(); return { t: p.r ? `Difese per ${p.r.nome} (${sim.difese.filter(d => d.r === p.r.id).length}/4)` : 'Difese', nota: p.perche || 'Nasce davanti a te, dove vedi la sagoma', v: DIFESE.map((d, i) => { const c = sim.costoDifesa(i); return { n: d.nome, d: `${d.desc}. ${costo(c)}`, ok: p.ok && Object.keys(c).every(k => sim.ris[k] >= c[k]), f: () => sim.difendi(i) }; }) }; },
  viaggi: () => { const f = sim.fermata(), m = sim.mete().sort((a, b) => (sim.t - (sim.rione(b.id)?.colpito ?? -99) < 5) - (sim.t - (sim.rione(a.id)?.colpito ?? -99) < 5) || a.T - b.T).slice(0, 8); return { t: f ? `Metro, fermata ${f.nome}` : 'Canali sotterranei', vuoto: f ? (sim.apertaM(f) ? 'Nessun\'altra fermata aperta: libera i rioni con la M.' : `Fermata chiusa: libera prima ${sim.rione(f.rione).nome}.`) : sim.rioneVicino(9)?.preso ? 'Ti serve una seconda bandiera a cui arrivare.' : 'Si parte da una tua bandiera (canali) o da una fermata con la M (metro).', nota: sim.g.cdV > 0 ? `Prossima partenza tra ${Math.ceil(sim.g.cdV)} s` : '', v: m.map(q => ({ n: q.nome, d: `${Math.round(q.T + 1)} s${sim.t - (sim.rione(q.id)?.colpito ?? -99) < 5 ? ', sotto attacco' : ''}`, ok: sim.g.cdV <= 0, f: () => sim.viaggia(q.id) })) }; },
};
let elH = ''; function chiudi() { elenco = null; elH = ''; $('elenco').hidden = true; }
function apri(t) { if (elenco === t || !sim || sim.g.morto || sim.g.viaggio || sim.fase !== 'gioco') return chiudi(); elenco = t; elH = ''; scrivi_(); }
function scrivi_() { const E = ELENCHI[elenco](), h = `<b>${E.t}</b>${E.v.length ? E.v.map((v, i) => `<button data-e="${i}" class="${v.ok ? '' : 'no'}"><kbd>${i + 1}</kbd><span>${v.n}<small>${v.d}</small></span></button>`).join('') + (E.nota ? `<em>${E.nota}</em>` : '') : `<em>${E.vuoto}</em>`}`; if (h === elH) return; elH = h; const e = $('elenco'); e.innerHTML = h; e.hidden = false; }
function usa(i) { const v = elenco && ELENCHI[elenco]().v[i]; if (!v) return; v.f(); chiudi(); }
$('elenco').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const b = e.target.closest('[data-e]'); if (b) usa(+b.dataset.e); else if (dita) chiudi(); });

// ---------- insieme (src/rete.js) ----------
function lascia() { rete?.chiudi(); rete = null; if (sim) sim.eventi.length = 0; }
function insieme(cod = '', duello = false) {
  stato = 'menu'; if (duello) sc = 'duello'; else if (sc === 'duello' || sc === 'scuola' || sc === 'passeggiata' || inGara()) sc = 'giornate'; cod = String(cod).toUpperCase();
  foglietto('Gioca insieme', `<p>Fino a sei nella stessa città: stesse risorse, stesse bandiere, più zombie. Chi cade per l'ultima volta rientra all'alba dopo.</p>
  <div class="riga" id="chiSono"><label for="chi">Come ti chiami</label><input id="chi" maxlength="16" autocomplete="off" placeholder="Il tuo soprannome" value="${esc(nome())}"></div>
  <div class="due"><div><h2>La piazza</h2><p>Una sola, aperta a chiunque. Il primo che entra la ospita.</p><button class="via" id="piazza">Entra in piazza</button></div>
  <div><h2>La tua compagnia</h2><p>Privata: entra solo chi ha il codice o il link.</p><button class="via" id="crea">Crea</button><form class="riga" id="unisci"><input id="cod" maxlength="5" autocomplete="off" placeholder="Codice di 5 lettere" value="${codiceBuono(cod) ? cod : ''}"><button class="via">Unisciti</button></form></div></div><div id="attesa"></div>
  <p class="fonte">Il collegamento è diretto tra i giocatori: chi è in partita con te può vedere il tuo indirizzo IP. Per trovarvi si passa dal servizio pubblico PeerJS, che riceve solo i dati del primo contatto.</p>`, 'insieme'); $('chiudi').onclick = menu;
  const vai = async f => { const n = pulisci($('chi').value); if (n.length < 2) { $('attesa').innerHTML = '<p>Scrivi prima il tuo soprannome, almeno due lettere.</p>'; $('chi').focus(); return; } nome(n); $('attesa').innerHTML = '<p>Mi collego…</p>'; foglio.querySelectorAll('.via').forEach(b => { b.disabled = true; }); gara = null; rete?.chiudi(); rete = new Rete({ nome: bravo(n), idP: pg }, RF); await f(rete); };
  $('piazza').onclick = () => vai(r => r.entra(null)); $('crea').onclick = () => vai(r => r.crea()); $('unisci').onsubmit = e => { e.preventDefault(); const c = $('cod').value.trim().toUpperCase(); if (!codiceBuono(c)) { $('attesa').innerHTML = '<p>Il codice è di cinque lettere.</p>'; return; } vai(r => r.raggiungi(c)); };
}
const RF = { mondo, cfg: () => ({ scenario: sc, livello: diff }), lobby: () => { if (rete && ['menu', 'sala'].includes(stato)) sala(); }, batti: () => giro(performance.now(), true),
  via: s => { sc = s.idS; diff = s.idDiff; prepara(s); }, fine: t => { rete = null; if (stato === 'pausa' || stato === 'gioco') { stato = 'menu'; sim = null; } if (stato === 'fine') return void avviso(t); insieme(); $('attesa').innerHTML = `<p class="gara">${esc(t)}</p>`; } };
function sala() {
  stato = 'sala'; $('hud').hidden = true; if (!rete.ospite && rete.dati) { sc = rete.dati.scenario; diff = rete.dati.livello; } const o = rete.ospite, link = rete.codice ? new URL(location.pathname, location.origin).href + '?lobby=' + rete.codice : '';
  foglietto(rete.codice ? 'La tua compagnia' : 'La piazza', `${rete.codice ? `<div class="codice"><b>${rete.codice}</b><button class="link" id="link">Copia il link d'invito</button></div>` : '<p>Aperta a tutti. Puoi cominciare anche da solo: chi arriva dopo entra a partita in corso.</p>'}
  <div class="posti">${rete.posti.map(p => `<div><b>${esc(p.nome)}</b><span>${PERSONAGGI[p.idP].nome}</span>${p.i === 0 ? '<em>Ospita</em>' : ''}</div>`).join('')}</div>
  <div class="voce"><span>Il tuo personaggio</span><div class="seg">${Object.entries(PERSONAGGI).map(([k, p]) => `<button data-p="${k}" class="${k === rete.io.idP ? 'on' : ''}">${p.nome}</button>`).join('')}</div></div>
  ${o ? `<div class="voce"><span>Storia</span><div class="seg">${[...ORDINE, 'duello'].map(k => `<button data-s="${k}" class="${k === sc ? 'on' : ''}">${SCENARI[k].anno}</button>`).join('')}</div></div><div class="voce"><span>Difficoltà</span><div class="seg">${Object.entries(DIFFICOLTA).map(([k, d]) => `<button data-d="${k}" class="${k === diff ? 'on' : ''}">${d.nome}</button>`).join('')}</div></div>` : ''}
  <div class="riga" style="margin-top:16px"><span>${SCENARI[sc].nome}, ${DIFFICOLTA[diff].nome}. ${o ? 'Tieni aperta questa pagina: se esci, la partita finisce per tutti.' : 'Aspetta che chi ospita cominci.'}</span>${o ? '<button class="via" id="gioca">Si comincia</button>' : ''}</div>`, 'insieme');
  $('chiudi').textContent = 'Esci'; $('chiudi').onclick = () => { lascia(); menu(); }; foglio.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { pg = b.dataset.p; rete.cambia(pg); if (!o) sala(); }); foglio.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sc = b.dataset.s; rete.elenco(); }); foglio.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { diff = b.dataset.d; rete.elenco(); });
  if ($('gioca')) { $('gioca').onclick = () => { schermoIntero(); inizia(); }; if (sc === 'duello' && rete.posti.length < 2) { $('gioca').disabled = true; $('gioca').textContent = 'Aspetto lo sfidante'; } } if ($('link')) $('link').onclick = async () => { try { if (dita && navigator.share) await navigator.share({ title: '10 GiornateZ', text: 'Vieni a difendere Brescia con me', url: link }); else { await navigator.clipboard.writeText(link); $('link').textContent = 'Link copiato'; } } catch (e) { if (e.name !== 'AbortError') $('link').outerHTML = `<input readonly value="${esc(link)}">`; } };
}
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
  scena.fog.color.copy(cielo.color).lerp(notte ? BUIO : CHIARO, notte ? .55 : nebbia ? 1 : .2); scena.background.copy(scena.fog.color); const zz = vista.on ? 1 : zoom, vl = vista.on ? lontano : 1; scena.fog.near += ((nebbia ? 30 : notte ? 55 : 140) * zz * (vista.on ? .35 : 1) * vl - scena.fog.near) * .06; scena.fog.far += ((nebbia ? 66 : notte ? 190 : 420) * zz * vl - scena.fog.far) * .06;
}

// Qualità automatica: sui computer lenti scende la risoluzione, poi le ombre
let medio = 16, tQ = 0;
function qualita(ms) {
  if (!opz.o.auto) return; medio += (Math.min(ms, 120) - medio) * .03; if (document.hidden || (tQ += ms) < 3500 || medio < 24 || gradi > 3) return; tQ = 0; gradi++;
  if (gradi < 4) { R.setPixelRatio(PR * [1, .8, .65, .5][gradi]); misura(); } else { sole.castShadow = false; }
}

// ---------- ciclo ----------
function comandi() {
  if (dita) return dita.comandi(sim);
  const I = sim.inp, g = sim.g; if (!vista.on) { piano.constant = -(mondo.quota(g.x, g.z) + 1.1); raggio.setFromCamera(new T.Vector2(mouse.x / innerWidth * 2 - 1, 1 - mouse.y / innerHeight * 2), cam); if (raggio.ray.intersectPlane(piano, mira)) { I.ax = mira.x; I.az = mira.z; } }
  const T_ = (...k) => k.some(q => tasti.has(q)); I.mx = (T_('KeyD', 'ArrowRight') ? 1 : 0) - (T_('KeyA', 'ArrowLeft') ? 1 : 0); I.mz = (T_('KeyS', 'ArrowDown') ? 1 : 0) - (T_('KeyW', 'ArrowUp') ? 1 : 0);
  if (vista.on) { [I.mx, I.mz] = vista.verso(-I.mz, I.mx); [I.ax, I.az] = vista.punto(g); }
  if (rete && stato === 'pausa') { I.mx = I.mz = 0; I.fuoco = I.sciabola = I.azione = false; return; } I.scatto = T_('ShiftLeft', 'ShiftRight'); I.fuoco = mouse.sx && !mapAperta; I.sciabola = mouse.dx || T_('Space'); I.azione = T_('KeyE'); I.smonta = T_('KeyX');
}
function giro(ora, nascosto) {
  if (!regia && nascosto !== true) requestAnimationFrame(giro); const dt = Math.min(.1, (ora - prima) / 1000); if (stato === 'gioco' && !regia) qualita(ora - prima); prima = ora; uni.uT.value += dt;
  if (!sim || stato === 'menu' || stato === 'sala') { // dietro al menu la città gira piano
    const a = ora / 16000; fuoco.set(L0.x + 45, mondo.quota(L0.x, L0.z), L0.z + 10); uni.uGio.value.set(1e6, 1e6, 1e6); cam.position.set(fuoco.x + Math.sin(a) * 120, fuoco.y + 85, fuoco.z + Math.cos(a) * 120); cam.lookAt(fuoco); luce(.8, false); opz.misura(dt * 1000); clima.aggiorna(fuoco, 90, dt); R.render(scena, cam); return;
  }
  if (stato === 'gioco' || stato === 'fine' || (rete && stato === 'pausa')) {
    if (stato === 'gioco' || rete) {
      acc += dt * (mapAperta && !rete ? .25 : 1) * (+Q.get('vel') || 1); let n = 0; while (acc >= DT && n++ < 40) { acc -= DT; for (const l of [sim.nemici, sim.alleati, sim.civ, sim.gente || [], sim.mezzi || [], sim.asino ? [...sim.gio, sim.asino] : sim.gio]) for (const e of l) { e.ox = e.x; e.oz = e.z; } if (bot) bot.passo(); else comandi(); if (sim.fase !== 'fine') sim.passo(); rete?.passo(sim); eventi(); if (stato !== 'gioco' && !rete) break; }
    }
    const al = Math.min(1, acc / DT); for (const l of [sim.nemici, sim.alleati, sim.civ, sim.gente || [], sim.mezzi || [], sim.asino ? [...sim.gio, sim.asino] : sim.gio]) for (const e of l) { const salto = e.ox === undefined || Math.hypot(e.x - e.ox, e.z - e.oz) > 4; e.rx = salto ? e.x : e.ox + (e.x - e.ox) * al; e.rz = salto ? e.z : e.oz + (e.z - e.oz) * al; }
    const g = sim.g, ax = bot || dita ? 0 : (mouse.x / innerWidth - .5) * 9, az = bot || dita ? 0 : (mouse.y / innerHeight - .5) * 7, k = 1 - Math.exp(-dt * 9), y = mondo.quota(g.rx, g.rz); if (Math.hypot(g.rx - fuoco.x, g.rz - fuoco.z) > 60) fuoco.set(g.rx, y, g.rz); fuoco.x += (g.rx + ax - fuoco.x) * k; fuoco.z += (g.rz + az - fuoco.z) * k; fuoco.y += (y - fuoco.y) * k;
    scossa = Math.max(0, scossa - dt * 2.2); const s = scossa * .9; if (vista.on) { if (!g.viaggio) fuoco.set(g.rx, y, g.rz); vista.scegli(g.arma, PERSONAGGI[g.idP].veste.giacca, PERSONAGGI[g.idP].veste.pelle); vista.aggiorna(g, dt, scossa, { su: cielo.color, giu: scena.fog.color, sole: dirSole }); } else { cam.position.set(fuoco.x + (Math.random() - .5) * s, fuoco.y + 33 * zoom, fuoco.z + 21 * zoom + (Math.random() - .5) * s); cam.lookAt(fuoco.x, fuoco.y + 1, fuoco.z); cam.updateMatrixWorld(); }
    if (vista.on) uni.uGio.value.set(1e6, 1e6, 1e6); else uni.uGio.value.set(g.rx, y, g.rz); uni.uRaggio.value = 46 * zoom; campo.aggiorna(sim, dt); epoche.aggiorna(sim, dt); attori.aggiorna(sim, stato === 'gioco' ? dt : dt * .3, cam, uni.uT.value);
    const f = attori.fant, p = (tasti.has('KeyB') || dita?.barr) && !g.morto ? sim.progetto() : null; f.visible = !!p; if (p) { f.position.set(p.x, mondo.quota(p.x, p.z) + .8, p.z); f.rotation.y = -Math.atan2(p.dz, p.dx); f.scale.set(p.len, 1.6, 1.2); f.material.color.set(p.ok ? '#6fd3ff' : '#ff4a2a'); } else if (elenco === 'difese') { const p = sim.postoDifesa(); f.visible = true; f.position.set(p.x, mondo.quota(p.x, p.z) + .8, p.z); f.rotation.y = 0; f.scale.set(1.5, 1.6, 1.5); f.material.color.set(p.ok ? '#6fd3ff' : '#ff4a2a'); }
    luce(sim.passeggio ? sim.E.luce : sim.arena ? .3 : sim.sc.cielo === 'notte' ? (sim.giorno + sim.tg / sim.sc.durata) / sim.sc.giornate.length : sim.tg / sim.sc.durata, !!sim.G.nebbia); clima.aggiorna(fuoco, vista.on ? 26 : 34 * zoom, dt); hud(dt); if (sim.g.viaggio && !(sim.g.viaggio.attesa > 0)) { sotto.disegna(R, scena, cam, sim.g.viaggio, sim.g, vista, dt, partito); return; }
  }
  regia?.cam?.(cam, sim, fuoco); R.render(scena, cam);
}
// Con ?regia il tempo avanza solo a comando: serve a riprendere il gioco fotogramma per fotogramma (strumenti/reel.mjs)
if (regia) { let ora = prima; regia.passo = ms => giro(ora += ms); regia.salta = n => { while (n-- > 0) { if (bot) bot.passo(); sim.passo(); eventi(); } }; regia.zoom = z => { zoom = z; }; regia.ritratti = () => ritratti(); window.regia = regia; }
menu(); if (Q.has('lobby')) insieme(Q.get('lobby')); if (Q.has('subito')) inizia(); requestAnimationFrame(giro);
