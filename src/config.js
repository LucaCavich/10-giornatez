// Indirizzo del servizio della classifica condivisa (vedi classifica/LEGGIMI.md).
// Vuoto = la classifica resta su questo dispositivo e tra amici ci si sfida col link.
export const CLASSIFICA = 'https://giornatez-classifica.classifica.workers.dev';
// Dove si incontrano i giocatori per collegarsi tra loro (solo il primo contatto: la partita viaggia da browser a browser).
// È il servizio pubblico e gratuito di PeerJS. Se un giorno si vuole il proprio, basta un server che parli lo stesso protocollo (strumenti/incontri.mjs).
export const INCONTRI = 'wss://0.peerjs.com/peerjs';
// STUN: dice a ogni browser qual è il suo indirizzo visto da fuori. Manca un ponte di riserva (TURN) per le reti che bloccano il collegamento diretto:
// quelli gratuiti di PeerJS non esistono più (verificato il 2026-12-23). Per averne uno serve un account, vedi README.
export const PONTI = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
