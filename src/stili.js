// Le facciate di Brescia per famiglie: ogni casa ha la sua età, il suo passo di finestre, i suoi colori.
// Le stesse misure servono allo shader (finestre, portali, botteghe) e alla geometria (balconi, tende, pluviali): stanno qui una volta sola.
import * as T from 'three';
import { hash } from './mondo.js?my2ao2xg';

// pt = altezza del piano terra, passo = larghezza di una campata, ph = altezza di un piano, fw e fh = mezza finestra (metri)
export const FAMIGLIE = [
  { id: 'popolare', pt: 3.3, passo: 2.75, ph: 2.85, fw: .42, fh: .64, col: ['#e2c491', '#d59f6c', '#c2805a', '#e9dbb9', '#cfa988', '#b9a07c', '#dfcfae', '#b5795a', '#d8b27e', '#c9b79a', '#e3cfa0', '#a98a6c'] },
  { id: 'palazzo', pt: 4.9, passo: 3.7, ph: 4, fw: .6, fh: 1.08, col: ['#e9e1cd', '#ddd0b4', '#e8d7a8', '#d6c09a', '#e3dccb', '#e6c98f', '#cfc6b4'] },
  { id: 'ottocento', pt: 4.1, passo: 3, ph: 3.35, fw: .5, fh: .88, col: ['#e6c37c', '#d58a5b', '#c4694e', '#eadcbd', '#d7a198', '#b3bb9e', '#e0ab62', '#c98350', '#c8c2b3', '#efe5c9', '#e9cf9c', '#b8604a', '#a9b3b0', '#dcb98a'] },
  { id: 'medievale', pt: 3.5, passo: 3.6, ph: 3.1, fw: .42, fh: .68, col: ['#cbbd9f', '#bfae90', '#c9b8a0', '#b8a88c'] },
  { id: 'liberty', pt: 4.2, passo: 3.3, ph: 3.5, fw: .55, fh: 1, col: ['#d9b085', '#c67f66', '#e6d19f', '#b2bda9', '#d9a092', '#e9dfc6', '#c99d6a'] },
  { id: 'dopoguerra', pt: 3.4, passo: 3.05, ph: 3.02, fw: .74, fh: .7, col: ['#ddd6c6', '#cbb497', '#b0614a', '#d2ccbd', '#a3adab', '#e2c696', '#8c5744', '#c5ccc8', '#d8c0a4'] },
];
const n = v => v.toFixed(3), F = FAMIGLIE.length;
export const quanto = s => Math.floor(s * 64 + .5) / 64;
const fr = v => v - Math.floor(v); // la stessa h21 dello shader
export const h21 = (x, y) => { let a = fr(x * 123.34), b = fr(y * 456.21); const d = a * (a + 45.32) + b * (b + 45.32); a += d; b += d; return fr(a * b); };
// Campate e piani di una parete: identico allo shader
export function griglia(f, L, H, s) { const A = FAMIGLIE[f], pt = A.pt + (s - .5) * .5, nb = Math.max(1, Math.floor(L / A.passo)), piani = Math.max(1, Math.floor((H - pt - .4) / A.ph)), ph = (H - pt - .5) / piani; return { pt, nb, bw: L / nb, piani, ph, fh: Math.min(A.fh, ph * .5 - .34), fw: A.fw }; }

// Che famiglia tocca a una casa: a nord (Carmine, San Faustino) più popolare e medievale, a sud più ottocento e palazzi
export function famiglia(k, h, x, z, tipo, periferia, eta) { // eta (solo fuori dal centro): 2 = c'era già nel 1954, 1 = nel 1975, 0 = dopo
  if (periferia && eta === 0) return 5; if (periferia && eta === 1) return hash(k * 41 + 3) < .85 ? 5 : 2;
  const r = hash(k * 41 + 3), W = periferia ? (tipo === 3 || h > 13 ? [.02, 0, .1, 0, .03, .85] : h > 8 ? [.18, 0, .28, 0, .12, .42] : [.42, 0, .32, .02, .08, .16])
    : tipo === 3 ? [0, 0, 0, 0, 0, 1] : z < -90 ? (h > 13 ? [.38, .1, .3, .12, .04, .06] : [.55, .03, .17, .2, .02, .03]) : (h > 13 ? [.14, .22, .38, .05, .13, .08] : [.36, .1, .32, .11, .06, .05]);
  let t = 0; const S = W.reduce((a, b) => a + b); for (let i = 0; i < F; i++) if ((t += W[i] / S) > r) return i; return 2;
}
export const tinta = (f, k) => { const c = FAMIGLIE[f].col; return c[Math.floor(hash(k * 53 + 11) * c.length) % c.length]; };

// Divide il giro di un edificio in case. Rende pezzi {a, b, k}: da dove a dove, e il numero della casa
export function spezza(r, seme, dividi) {
  const out = [], N = r.length; let casa = 0, fatto = 0, largo = 8 + hash(seme * 3) * 8; const cambia = () => { casa++; fatto = 0; largo = 7.5 + hash(seme * 3 + casa * 7) * 8.5; };
  for (let i = 0; i < N; i++) {
    const a = r[i], b = r[(i + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!dividi) { out.push({ a, b, k: 0 }); continue; }
    if (fatto > largo * .8 && L > 3) cambia(); let t = 0;
    while (L - t > largo - fatto + 5.5 && largo - fatto > 4.5) { const u = t + largo - fatto, p = q => [a[0] + (b[0] - a[0]) * q / L, a[1] + (b[1] - a[1]) * q / L]; out.push({ a: p(t), b: p(u), k: casa, dx: true }); t = u; cambia(); }
    out.push({ a: t ? [a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L] : a, b, k: casa }); fatto += L - t;
  }
  return out;
}

// Insegne: metà antiche (fino agli anni Cinquanta), metà di oggi. Nomi inventati
const ANTICHE = ['Caffè della Loggia', 'Drogheria', 'Armi e coltelli', 'Forno', 'Sartoria', 'Vini e spiriti', 'Tabacchi', 'Ferramenta', 'Farmacia', 'Osteria', 'Cappelli', 'Sale e chinino', 'Macelleria', 'Libri usati', 'Candele e sapone', 'Barbiere'],
  OGGI = ['Pirlo e Figli', 'Casoncelli Express', 'Bossolà 24 ore', 'Osteria del Golosone', 'Spiedo a domicilio', 'Ottica Cidneo', 'Bar Leonessa', 'Edicola', 'Parrucchiera Ines', 'Pane e Bagoss', 'Farmacia', 'Lavasecco Mella', 'Vinili e Tondino', 'Kebab Dieci Giornate', 'Affittasi', 'Gelateria Faustino'];
export function insegne() {
  const c = document.createElement('canvas'), W = 512, R = 32; c.width = W; c.height = R * 32; const k = c.getContext('2d'); k.fillStyle = '#000'; k.fillRect(0, 0, W, c.height); k.fillStyle = '#fff'; k.textAlign = 'center'; k.textBaseline = 'middle';
  [...ANTICHE, ...OGGI].forEach((t, i) => { k.font = i < 16 ? `${i % 3 ? '' : 'italic '}25px Georgia, serif` : ['bold 24px Bahnschrift, Arial, sans-serif', '25px Georgia, serif', 'bold 23px "Trebuchet MS", sans-serif', 'italic bold 24px Georgia, serif'][i % 4]; k.fillText(i % 2 && i < 16 ? t.toUpperCase() : t, W / 2, i * R + R / 2 + 1, W - 20); });
  const t = new T.CanvasTexture(c); t.flipY = false; t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}

export const TESTA = /* glsl */`varying vec2 vU; varying vec4 vI; varying vec3 vN; varying float vF; float lume=0.;
  const vec4 FA[${F}]=vec4[${F}](${FAMIGLIE.map(f => `vec4(${n(f.pt)},${n(f.passo)},${n(f.ph)},0.)`).join(',')}); const vec2 FB[${F}]=vec2[${F}](${FAMIGLIE.map(f => `vec2(${n(f.fw)},${n(f.fh)})`).join(',')});
  float rett(vec2 p,vec2 c,vec2 r){ vec2 d=abs(p-c)-r; return 1.-smoothstep(-.015,.02,max(d.x,d.y)); }
  float arc(vec2 p,vec2 c,vec2 r,float a){ // rettangolo con la testa ad arco, alta a metri
    vec2 q=p-c; float t=r.y-a; float d=q.y>t?length(vec2(q.x/r.x,(q.y-t)/max(a,.01)))-1.:-1.; d=q.y>t?d*min(r.x,a):max(abs(q.x)-r.x,-q.y-r.y); return 1.-smoothstep(-.015,.02,d); }
  vec3 tavola(float h){ return h<.2?vec3(.045,.12,.07):h<.38?vec3(.13,.065,.035):h<.54?vec3(.17,.2,.18):h<.68?vec3(.05,.085,.13):h<.82?vec3(.2,.035,.035):h<.92?vec3(.26,.22,.15):vec3(.33,.33,.3); }`;

export const MURO = /* glsl */`
  vec3 base=diffuseColor.rgb, m=base; float y=vU.y,H=vI.y,L=vI.x,s=floor(vI.z*64.+.5)/64.; int f=int(vF+.5); if(uEpoca<1945.&&f==5) f=s<.5?2:0; if(uEpoca<1895.&&f==4) f=2;
  vec3 vista=vMondo-cameraPosition; float lont=length(vista), vic=uDett*(1.-smoothstep(28.,60.,lont)); vec2 pro=vec2(dot(vista.xz,vec2(-vN.z,vN.x)),vista.y)/max(.14,abs(dot(vista,vN))); pro=clamp(pro,-2.2,2.2)*vic; // quanto si sposta ciò che sta un metro più in dentro
  float sporco=rum(vU*vec2(.5,.22)+s*40.), grana=rum(vU*3.1+s*9.); vec3 pietra=vec3(.60,.57,.49)*(.86+.2*grana);
  if(vI.w<.5||(vI.w>2.5&&vI.w<3.5)){
    float hc=h21(vec2(s*71.,4.)), hd=h21(vec2(s*37.,8.)); vec4 A=FA[f]; vec2 B=FB[f];
    float pt=A.x+(s-.5)*.5, nb=max(1.,floor(L/A.y)), bw=L/nb, ib=floor(clamp(vU.x/bw,0.,nb-.001)), x=vU.x-(ib+.5)*bw, piani=max(1.,floor((H-pt-.4)/A.z)), ph=(H-pt-.5)/piani, fh=min(B.y,ph*.5-.34); bool basso=H<6.||L<1.8;
    // ---- il muro
    vec3 fi=foto(vU/2.8,0.); 
    if(f==3){ vec3 ss=foto(vU/2.4,2.), mm=foto(vU/1.9,1.); float mt=smoothstep(.5,.56,rum(vU*vec2(.22,.5)+s*60.)*.7+rum(vU*1.4)*.3); m=mix(vec3(.50,.45,.36)*mix(vec3(1.),ss,.7),vec3(.46,.29,.21)*mix(vec3(1.),mm,.7),mt*step(.55,hc)); if(hc<.3) m=mix(m,base*(.85+.25*sporco),smoothstep(.36,.4,rum(vU*.35+s*20.)*.7+rum(vU*1.6)*.3)); ril=mix(ss.g,mm.g,mt)*.009; }
    else if(f==5&&hc<.42){ vec2 k=vec2(vU.x/.26+.5*mod(floor(y/.075),2.),y/.075); float g=smoothstep(0.,.08,fract(k.x))*smoothstep(0.,.16,fract(k.y)), ff=fine(vU,.075); m*=mix(.9,mix(.62,1.,g)*(.84+.3*h21(floor(k))),ff); } // tesserine di klinker
    else { m*=mix(vec3(1.),fi,.75)*(.88+.2*sporco)*(.95+.1*grana); ril=fi.g*.004;
      if(f==0||f==2||f==3){ // intonaco scrostato: sotto si vedono mattoni o sassi
        float vecchio=f==0?.0:-.05, q=rum(vU*.42+s*70.)*.62+rum(vU*1.7+s*11.)*.28+rum(vU*6.)*.1+(1.-smoothstep(0.,3.,y))*.13+vecchio+(hd-.5)*.2; float sc=smoothstep(.70,.715,q); if(uDett>0.&&sc>0.){ vec3 sotto=hc<.5?vec3(.47,.27,.18)*foto(vU/1.9,1.):vec3(.47,.43,.35)*foto(vU/2.4,2.); m=mix(m,sotto,sc); ril=mix(ril,.016+.012*sotto.g,1.-sc); } m*=1.-.22*smoothstep(.66,.70,q)*(1.-sc); }
      m=mix(m,m*vec3(.80,.78,.74),smoothstep(.45,.8,rum(vec2(vU.x*2.6,y*.16)+s*21.))*.5); } // colature
    if(f==1&&L>5.){ // palazzo: bugnato al piano terra e cantonali in pietra
      float yb=y/.46, sf=.5*mod(floor(yb),2.); vec2 k=vec2(vU.x/1.15+sf,yb), g=min(fract(k),1.-fract(k))*vec2(1.15,.46); float gi=smoothstep(.0,.045,min(g.x,g.y)); float bug=y<pt-.25&&hc<.7?1.:0.; float le=min(vU.x,L-vU.x), ca=step(le,mod(floor(yb),2.)<.5?.78:.5); bug=max(bug,ca); m=mix(m,mix(pietra,base*1.02,bug*(1.-ca)*.55)*mix(.95,mix(.6,1.,gi)*(.9+.16*h21(floor(k))),fine(vU,.3)),bug); if(bug>.5) ril=gi*.022; }
    if(f==4&&L>4.){ float bz=step(.5,fract(y/.9)); m=mix(m,m*vec3(.84,.8,.74),bz*step(y,pt)*.8); }
    // zoccolo
    float zoc=f==1?1.1:.55+.5*hc; if(f!=3) m=mix(m,(f==5?vec3(.40,.38,.35):pietra*.9)*(.85+.25*grana),(1.-smoothstep(zoc-.01,zoc+.02,y))*step(.12,hd)); m*=mix(.66,1.,smoothstep(-.3,1.9,y+sporco)); // umidità che sale
    if(uDett>0.&&f!=1&&f!=5&&s*7.3-floor(s*7.3)<.09&&L>4.){ float ed=rum(vU*vec2(.34,.17)+s*30.)*.7+rum(vU*2.3)*.3-y*.012; float e=smoothstep(.5,.54,ed); vec3 ve=mix(vec3(.05,.10,.025),vec3(.16,.26,.06),h21(floor(vU*vec2(9.,8.)))*.6+rum(vU*7.)*.4); m=mix(m,ve,e); ril=mix(ril,rum(vU*8.)*.06,e); if(e>.6) basso=true; } // edera
    // ---- i piani
    if(!basso&&y>pt&&y<H-.4){
      float ip=floor((y-pt)/ph), v=y-pt-ip*ph; vec2 id=vec2(ib+s*91.,ip+s*17.); float r=h21(id), r2=h21(id+2.3), r3=h21(id+5.1); vec2 c=vec2(0.,ph*.5+.05), w=vec2(B.x,fh);
      if(f==0){ c.x=(r2-.5)*.45; w*=.86+.3*r3; } bool cieca=(f==0&&r<.09)||(f==3&&r<.3); if(f==3){ c.x=(r2-.5)*.6; w*=.85+.35*r3; } if(f==1&&ip>.5&&ip==piani-1.&&piani>1.5){ w.y=min(w.y,.5); }
      if(f==5&&r2<.22) w.x*=.55; vec2 p=vec2(x,v);
      if(!cieca){
        float ta=f==3?w.x:f==4&&ip==piani-1.?w.x*.8:f==0&&hc<.12?.18:.0; float largo=f==3?.2:f==1?.17:f==5?.06:.11;
        // cornice, davanzale e ombra sotto
        float ombra=rett(p,c-vec2(-.06,w.y+.30),vec2(w.x+.16,.17)); m*=1.-.3*ombra; m*=1.-.22*smoothstep(.35,.75,rum(vec2(x*7.,y*.5)+r*9.))*rett(p,c-vec2(0.,w.y+.75),vec2(w.x+.05,.62)); // sgocciolature dal davanzale
        vec3 cor=f==3?vec3(.44,.25,.17)*foto(vU/1.2,1.):f==5?vec3(.72,.7,.65):f==0&&hc<.5?base*1.18:pietra*1.12; float giro=ta>0.?arc(p,c,w+largo,ta+largo):rett(p,c,w+largo); m=mix(m,cor,giro*(f==5?step(.5,hd):1.)); m=mix(m,pietra*1.1,rett(p,c-vec2(0.,w.y+.09),vec2(w.x+.17,.06)));
        if(f==1&&ip<.5&&ph>3.2){ float yy=v-(c.y+w.y+.26), lg=w.x+.34, ax=abs(x), tr=mod(ib,2.)<.5?.44*(1.-ax/lg):sqrt(max(0.,1.-ax*ax/(lg*lg)))*.36; m*=1.-.25*rett(p,c+vec2(.05,w.y+.18),vec2(lg,.08)); if(ax<lg&&yy>0.&&yy<tr){ m=pietra*(yy>tr-.09||yy<.08?1.2:.82); } } // timpani alternati
        if(f==4){ float yy=v-(c.y+w.y+.16); if(yy>0.&&yy<.42&&abs(x)<w.x+.25){ vec2 k=vec2(x*3.2,yy/.42-.5); float fl=.5+.5*cos(atan(k.y,fract(k.x)-.5)*5.); m=mix(m,mix(vec3(.24,.32,.22),vec3(.62,.47,.2),step(length(vec2(fract(k.x)-.5,k.y)),.2+.18*fl)),.75*fine(vU,.3)); } } // fascia a fiori
        if(f==2&&hc>.6){ m*=1.-.2*rett(p,c+vec2(.04,w.y+.24),vec2(w.x+.2,.05)); m=mix(m,pietra*1.15,rett(p,c+vec2(0.,w.y+.3),vec2(w.x+.24,.055))); }
        // il vano: si vede lo spessore del muro
        float d=f==3?.34:f==1?.3:f==5?.16:.2; vec2 q=p+pro*d; float buco=ta>0.?arc(p,c,w,ta):rett(p,c,w), fondo=ta>0.?arc(q,c,w,ta):rett(q,c,w);
        vec3 spalla=cor*(q.x>c.x+w.x?.62:q.x<c.x-w.x?.9:q.y>c.y?.45:1.05);
        vec2 g=(q-c)/w; float tenda=step(.35,r3)*smoothstep(.34,.4,abs(g.x)+.12*sin(q.y*3.+r*6.))*step(g.y,.93); vec3 stanza=mix(vec3(.035,.045,.055),vec3(.10,.10,.09),rum(q*1.7+r*31.)); float fres=pow(1.-min(1.,abs(dot(normalize(vista),vN))),2.5);
        vec3 vetro=mix(stanza,mix(vec3(.55,.52,.45),vec3(.5,.32,.26),step(.86,r2))*.8,tenda*.75); vetro=mix(vetro,mix(vec3(.30,.36,.42),vec3(.62,.70,.78),smoothstep(-.6,1.,g.y+.5*rum(q*2.+r))),.16+.6*fres*vic); 
        float leg=max(1.-smoothstep(.025,.04,abs(q.x-c.x)),max(smoothstep(w.x-.075,w.x-.06,abs(q.x-c.x)),smoothstep(w.y-.075,w.y-.06,abs(q.y-c.y)))); if(f!=5) leg=max(leg,1.-smoothstep(.015,.03,abs(q.y-c.y-w.y*.35))); vec3 legno=f==5?vec3(.62,.62,.6):hd<.5?vec3(.66,.63,.56):vec3(.2,.12,.07); vetro=mix(vetro,legno,leg*fine(vU,.12));
        float acc=step(.78,h21(id+4.7)); lume+=buco*fondo*acc*uNotte*(1.-leg)*.6;
        // persiane, tapparelle, scuri
        vec3 pers=tavola(hd)*(.85+.3*r2); 
        if(f==5){ float giu=r<.18?1.9:r<.5?r2*1.3:0.; float tp=step(c.y+w.y-giu*w.y,q.y); vec3 ct=hc<.5?vec3(.55,.51,.42):hc<.75?vec3(.25,.33,.25):vec3(.45,.3,.2); vetro=mix(vetro,ct*mix(.93,.78+.3*step(.3,fract(q.y*18.)),fine(vU,.055)),tp); lume*=1.-tp; }
        m=mix(m,mix(spalla,vetro,fondo),buco);
        if(f==0||f==2||(f==4&&ip<piani-1.)){ bool chiuse=r<.2, mezze=r>.2&&r<.3; float st=mix(.9,.62+.5*step(.35,fract(v*13.)),fine(vU,.075)); float ax=abs(x-c.x);
          if(chiuse){ float z=rett(p,c,w-.01); m=mix(m,pers*st*(1.-.5*(1.-smoothstep(.008,.02,ax))),z); lume*=1.-z; }
          else { float lato=mezze?sign(x-c.x):1.; vec2 pc=vec2(ax,v), cc=vec2(w.x*1.5+.05,c.y); if(!(mezze&&lato<0.)){ m*=1.-.28*rett(pc+vec2(lato*-.05,.06),cc,vec2(w.x*.5,w.y+.02)); float z=rett(pc,cc,vec2(w.x*.5,w.y+.02)); float tel=max(smoothstep(w.x*.5-.07,w.x*.5-.05,abs(pc.x-cc.x)),max(smoothstep(w.y-.07,w.y-.05,abs(v-c.y)),1.-smoothstep(.03,.045,abs(v-c.y+.1)))); m=mix(m,pers*mix(st,1.12,tel),z); if(z>.5) ril=(tel>.5?.03:.018+.01*step(.35,fract(v*13.))); } } }
        else if(f==1&&r3<.35){ float z=rett(p,c-vec2(0.,w.y-.42),vec2(w.x,.42)); m=mix(m,vec3(.045),z*mix(.35,step(.74,fract(x*8.)),fine(vU,.12))); }
        if(buco>.5&&f!=2&&f!=0) ril=-.03; else if(giro>.5&&f!=5) ril=max(ril,.02);
      }
      if(f==5&&hd>.45){ float fa=rett(vec2(0.,v),vec2(0.,ph-.12),vec2(9.,.13)); m=mix(m,vec3(.62,.61,.57),fa); } // solette a vista
      if(f==1||f==4||(f==2&&hc<.4)){ float fa=1.-smoothstep(.09,.11,abs(v-.1)); if(ip>.5||f==1){ m*=1.-.2*rett(vec2(0.,v),vec2(0.,-.02),vec2(9.,.1)); m=mix(m,pietra*1.1,fa); ril=max(ril,fa*.03); } }
    } else if(!basso||y<pt){ if(L>2.&&y<=pt){
      // ---- il piano terra
      float r=h21(vec2(ib+s*53.,3.)), r2=h21(vec2(ib+s*29.,6.)); int cosa=r<.2?0:r<.62?1:r<.93?2:3; if(f==1) cosa=ib==floor(nb*.5)?0:r<.25&&hc>=.7?1:2; if(f==5) cosa=r<.12?0:r<.74?1:r<.9?4:2; if(f==3) cosa=r<.3?0:r<.5?1:r<.8?2:3; if(uPeriferia>.5&&cosa==1&&f!=5) cosa=r<.3?1:2; if(uPeriferia>.5&&f==5&&cosa==1) cosa=r<.3?1:r<.45?4:2; if(H<4.2&&cosa==1) cosa=2;
      vec2 p=vec2(x,max(y,.02)); float alt_=min(pt,H)-.5; vec3 leg=tavola(h21(vec2(s*19.,2.)))*1.25;
      if(cosa==0){ // portone ad arco con i conci di pietra
        float a=f==1?min(1.35,bw*.36):f==5?.9:min(1.02+.2*r2,bw*.4), hp=min(f==1?3.6:2.75+.3*r2,alt_), ta=f==5?0.:a; float giro=f==5?0.:.3; float k=arc(p,vec2(0.,hp*.5),vec2(a+giro,hp*.5+giro),ta+giro), dentro=arc(p,vec2(0.,hp*.5),vec2(a,hp*.5),ta);
        float an=p.y>hp-ta?atan(p.x,p.y-hp+ta)*3.2:p.y/.42; float gg=mix(.95,smoothstep(0.,.07,fract(an))*smoothstep(1.,.93,fract(an))*.35+.7,fine(vU,.25)); m=mix(m,pietra*1.15*gg,k); if(k>.5) ril=gg*.03;
        vec2 q=p+pro*(f==1?.45:.28); q.y=max(q.y,.02); float fo=arc(q,vec2(0.,hp*.5),vec2(a,hp*.5),ta); vec3 sp=pietra*(q.x>0.?.55:.85)*(q.y>hp-.1?.6:1.);
        vec2 ps=vec2(abs(q.x)/a*2.,q.y/.62); float pan=smoothstep(.06,.12,fract(ps.x))*smoothstep(.94,.88,fract(ps.x))*smoothstep(.05,.1,fract(ps.y))*smoothstep(.95,.9,fract(ps.y)); vec3 po=leg*mix(.95,.72+.4*pan,fine(vU,.2))*(.85+.25*rum(q*vec2(14.,1.2))); po*=1.-.7*(1.-smoothstep(.008,.02,abs(q.x))); if(q.y>hp-ta+.05&&f!=5){ float ra=fract(atan(q.x,q.y-hp+ta)*2.4); po=mix(vec3(.04,.045,.05),vec3(.16),max(step(.8,ra),1.-smoothstep(.02,.03,abs(length(vec2(q.x,q.y-hp+ta))-a*.55)))*fine(vU,.1)); lume+=fo*dentro*uNotte*.25; } po=mix(po,vec3(.55,.42,.16),1.-smoothstep(.03,.045,length(vec2(abs(q.x)-.13,q.y-1.1)))); m=mix(m,mix(sp,po,fo),dentro); if(dentro>.5) ril=pan*.012*fo; }
      else if(cosa==1){ // bottega: insegna, vetrina con dentro la luce, o serranda abbassata
        float lw=min(bw*.42,1.9), hv=min(2.75,alt_-.45), ta=f==3||(f==2&&hc<.3)?.7:0.; vec2 c=vec2(0.,hv*.5+.06), w=vec2(lw,hv*.5); vec3 tel=f==5||r2<.3?vec3(.16,.165,.17):leg; float cor=arc(p,c,w+.17,ta+(ta>0.?.17:0.)); m=mix(m,f==5?vec3(.33,.32,.3):r2<.55?pietra*1.08:tel,cor);
        float bu=arc(p,c,w,ta); vec2 q=p+pro*.2, qq=p+pro*1.7; q.y=max(q.y,.09); float fo=arc(q,c,w,ta); bool giu=r2>.72&&uEpoca>1900.&&uNotte<.5||r2>.93; vec3 vt;
        if(giu){ vt=(uEpoca>1950.?vec3(.40,.41,.41):leg*1.1)*mix(.85,.62+.5*smoothstep(0.,.5,abs(fract(q.y*9.)-.5)*2.),fine(vU,.11)); vt*=.8+.3*rum(q*1.3+r*7.); }
        else { vec2 k=qq*vec2(4.6,3.)+r*40.; float me=step(.25,fract(qq.y*1.5)); vec3 roba=mix(vec3(.07,.05,.04),mix(vec3(.27,.19,.11),vec3(.19,.22,.21),h21(floor(k)+3.)),step(.35,h21(floor(k)))*me); vt=(abs(qq.x)>lw+.9?vec3(.16,.13,.1):roba)*(.45+.55*smoothstep(3.2,1.,qq.y)); vt=mix(vt,vec3(.08,.06,.05),step(qq.y,.12)); float fr=pow(1.-min(1.,abs(dot(normalize(vista),vN))),2.); vt=mix(vt,vec3(.42,.48,.54),.10+.5*fr); float nm=max(1.,floor(lw*2./.95)), mo=abs(fract((q.x+lw)/(lw*2.)*nm)-.5)*lw*2./nm; vt=mix(vt,tel,max(smoothstep(lw/nm-.05,lw/nm-.035,mo),max(1.-smoothstep(.5,.53,q.y),smoothstep(hv-.5,hv-.47,q.y)*(1.-smoothstep(hv-.43,hv-.4,q.y))))*fine(vU,.1)); lume+=bu*fo*uNotte*.5; }
        m=mix(m,mix(tel*.7,vt,fo),bu); if(bu>.5) ril=-.03;
        float yi=hv+.42, hi=.24; if(yi+hi<pt-.05){ float z=rett(p,vec2(0.,yi),vec2(lw+.12,hi)); vec3 fon=mix(leg*.9,vec3(.80,.76,.66),step(.62,r2)); m*=1.-.3*rett(p,vec2(.04,yi-.1),vec2(lw+.12,hi)); m=mix(m,fon,z); if(uDett>0.){ float ri=mod(ib*5.+s*448.+floor(L),16.)+(uEpoca>1965.?16.:0.); vec2 t=vec2(.5-x/3.4,(ri+.5-(y-yi)/.44)/32.); float sc=texture2D(uInsegne,t).r*step(abs(x),1.65)*step(abs(y-yi),.21); m=mix(m,r2>.62?vec3(.12,.05,.04):vec3(.86,.74,.42),sc*z); lume+=sc*z*uNotte*step(1965.,uEpoca)*.7; } } }
      else if(cosa==2){ // finestra con l'inferriata
        vec2 c=vec2(0.,min(2.05,alt_*.58)), w=vec2(f==1?.6:.42,f==1?.78:.55); m=mix(m,pietra*1.1,rett(p,c,w+.13)); vec2 q=p+pro*.24; float bu=rett(p,c,w),fo=rett(q,c,w); vec3 vt=mix(vec3(.05,.055,.06),vec3(.28,.32,.35),.25*rum(q*2.+r*8.)); m=mix(m,mix(pietra*(q.x>0.?.5:.8),vt,fo),bu); vec2 ba=abs(fract(vec2(x*6.5,y*3.2))-.5); m=mix(m,vec3(.05),bu*mix(.3,step(.38,max(ba.x,ba.y*.98)),fine(vU,.12))); lume+=bu*fo*uNotte*step(.7,r2)*.35; if(bu>.5) ril=-.02; }
      else if(cosa==4){ float lw=min(bw*.42,1.35), hv=min(2.5,alt_); float bu=rett(p,vec2(0.,hv*.5),vec2(lw,hv*.5)); vec2 q=p+pro*.18; q.y=max(q.y,.02); m=mix(m,(hd<.5?vec3(.32,.36,.33):vec3(.44,.42,.38))*mix(.85,.65+.4*step(.12,fract(q.y*2.)),fine(vU,.4))*(.85+.2*rum(q)),bu); } // garage
      if(uEpoca>1985.&&uDett>0.&&f!=1&&r2<.16){ vec2 g=(p-vec2(0.,1.35))*vec2(1.6,2.4); float sg=abs(sin(g.x*4.+r*20.)*.42+sin(g.x*9.+r*50.)*.2-g.y); if(cosa==3) m=mix(m,vec3(.06,.05,.09),(1.-smoothstep(.05,.09,sg))*step(abs(g.x),1.3)); } // scarabocchi sui muri ciechi
      }
      if(f!=0&&f!=3&&H>pt+1.){ float fa=1.-smoothstep(.10,.12,abs(y-pt+.08)); m*=1.-.25*rett(vec2(0.,y),vec2(0.,pt-.3),vec2(9.,.12)); m=mix(m,pietra*1.12,fa); ril=max(ril,fa*.03); }
    }
    // cornicione
    float hc_=f==1?.75:f==4?.6:f==5?.25:.4; float yc=y-(H-hc_); if(yc>0.&&f!=3){ float me=f==1||f==2?step(.45,fract(vU.x*2.2))*step(yc,hc_*.5)*fine(vU,.2):0.; m=mix(m,(f==5?vec3(.55,.54,.5):pietra*1.05)*(1.-.4*me),smoothstep(0.,.03,yc)); m*=mix(1.,.72,smoothstep(hc_*.3,hc_,yc)); } m*=1.-.3*smoothstep(H-1.5,H-.2,y)*(1.-uNotte*.5); // ombra della gronda
  } else if(vI.w<1.5){ // chiese e oratori
    float nb=max(1.,floor(L/5.2)),bw=L/nb,x=vU.x-(floor(clamp(vU.x/bw,0.,nb-.001))+.5)*bw,ax=abs(x); vec3 mat=s<.42?vec3(.45,.26,.18)*foto(vU/1.7,1.):s<.62?vec3(.50,.46,.38)*foto(vU/2.5,2.):m*mix(vec3(1.),foto(vU/2.8,0.),.75); m=mat*(.85+.25*sporco); if(s<.62) ril=mat.g*.03;
    bool pieno=L>3.2&&H>6.5; if(pieno){ float le=smoothstep(bw*.5-.42,bw*.5-.38,ax); m*=1.-.2*smoothstep(bw*.5-.58,bw*.5-.42,ax)*(1.-le); m=mix(m,s<.62?mat*1.12:pietra*1.15,le); ril+=le*.03;
      float hf=min(3.4,H*.3), cy=H*.62; vec2 p=vec2(x,y),q=p+pro*.5; float gi=arc(p,vec2(0.,cy),vec2(.78,hf*.5+.22),.78),bu=arc(p,vec2(0.,cy),vec2(.55,hf*.5),.55),fo=arc(q,vec2(0.,cy),vec2(.55,hf*.5),.55); m=mix(m,pietra*1.12,gi); vec2 ro=abs(fract(vec2(q.x*3.4+q.y*3.4,q.x*3.4-q.y*3.4))-.5); vec3 vt=mix(vec3(.05,.07,.10),mix(vec3(.18,.22,.30),vec3(.30,.18,.12),h21(floor(vec2(q.x*3.4+q.y*3.4,q.x*3.4-q.y*3.4)))),.5)*mix(1.,.4+.6*step(max(ro.x,ro.y),.44),fine(vU,.12)); m=mix(m,mix(pietra*(q.x>0.?.55:.9),vt,fo),bu); lume+=bu*fo*uNotte*.16; }
    float zo=1.-smoothstep(.95,1.,y); m=mix(m,pietra*.95,zo); m*=mix(.68,1.,smoothstep(-.3,2.,y+sporco));
    if(H>7.){ float yc=y-(H-1.15); if(yc>0.){ float a=fract(vU.x/.62)-.5; float ar=step(length(vec2(a*.62,yc-.12)),.25)*step(yc,.4); m=mix(m,pietra*1.05,smoothstep(.5,.53,yc)); if(s<.62&&yc<.5) m=mix(mat*1.25,mat*.5,ar*fine(vU,.25)); m*=mix(1.,.75,smoothstep(.7,1.15,yc)); } }
  } else {
    vec3 t=vI.w>4.5?foto(vU/2.6,2.):foto(vU/2.1,3.); m*=(.86+.2*sporco)*mix(.62,1.,smoothstep(-.3,2.2,y+sporco))*t*(.85+.25*sporco); ril=t.g*.03; m=mix(m,vec3(.48,.44,.38),smoothstep(H-.45,H-.4,y)*.8);
  }
  lume*=clamp(.22+2.6*dot(m,vec3(.33)),.22,1.1); // di notte merce e telai restano in controluce
  diffuseColor.rgb=m;`;
