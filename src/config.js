// Indirizzo del servizio della classifica condivisa (vedi classifica/LEGGIMI.md).
// Vuoto = la classifica resta su questo dispositivo e tra amici ci si sfida col link.
export const CLASSIFICA = '';
// Dove si incontrano i giocatori per collegarsi tra loro (solo il primo contatto: la partita viaggia da browser a browser).
// È il servizio pubblico e gratuito di PeerJS. Se un giorno si vuole il proprio, basta un server che parli lo stesso protocollo (strumenti/incontri.mjs).
export const INCONTRI = 'wss://0.peerjs.com/peerjs';
export const PONTI = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }]; // credenziali pubbliche, le stesse per tutti gli utenti di PeerJS
