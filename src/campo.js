// L'aspetto dell'arena: reti, ripari gonfiabili, striscioni e il muro di nebbia che si stringe.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CAMPO, RIPARI, nelMondo } from './arena.js?mxzwxsaw';
const TINTE = ['#e5332a', '#1c62b7', '#f2b21b', '#1f9a55', '#8a3fb0', '#f06a1e'];
export class CampoGara {
  constructor(scena, mondo) { this.s = scena; this.w = mondo; this.g = null; }
  costruisci() {
    const G = this.g = new T.Group(), w = this.w, P = [], ag = (g, col, x, y, z, a = 0) => { g = g.index ? g.toNonIndexed() : g; g.rotateY(-a); g.translate(x, y, z); const n = g.attributes.position.count, c = new T.Color(col), C = new Float32Array(n * 3); for (let i = 0; i < n; i++) C.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.deleteAttribute('uv'); P.push(g); }, cil = (r0, r1, h, n = 18) => new T.CylinderGeometry(r1, r0, h, n), cap = (r, l) => new T.CapsuleGeometry(r, Math.max(.01, l), 5, 14);
    for (const r of RIPARI) {
      const [x, z] = nelMondo(r.u, r.v), y = w.quota(x, z), a = r.a + CAMPO.a, c = TINTE[r.i % 6], c2 = '#f4f1e8', L = (u, v) => [x + u * Math.cos(a) - v * Math.sin(a), z + u * Math.sin(a) + v * Math.cos(a)];
      if (r.t === 'muro') { for (let k = 0; k < 4; k++) ag(cap(.42, r.l - .84).rotateZ(Math.PI / 2).scale(1, .8, 1.7), k % 2 ? c2 : c, x, y + .32 + k * .56, z, a); }
      else if (r.t === 'lattina') for (let k = 0; k < 3; k++) ag(new T.TorusGeometry(.68, .37, 8, 20).rotateX(Math.PI / 2).scale(1, 1, 1), k % 2 ? c2 : c, x, y + .36 + k * .66, z), ag(cil(.8, .8, .5), k % 2 ? c2 : c, x, y + .4 + k * .66, z);
      else if (r.t === 'dente') { const s = new T.CylinderGeometry(.12, 1.75, r.h, 4).rotateY(Math.PI / 4).scale(1.05, 1, .85); ag(s, c, x, y + r.h / 2, z, a); for (const v of [-1, 1]) { const [X, Z] = L(0, v * .66); ag(new T.CylinderGeometry(.02, .5, 1, 4).rotateY(Math.PI / 4).scale(1, 1, .2), c2, X, y + .8, Z, a); } }
      else if (r.t === 'serpente') for (let k = 0; k < 5; k++) { const [X, Z] = L((k - 2) * r.l / 5, 0); ag(cap(.52, .55).rotateZ(Math.PI / 2).scale(1, .9, 1.25), k % 2 ? c2 : c, X, y + .46, Z, a); }
      else if (r.t === 'mattone') for (let k = 0; k < 2; k++) ag(cap(.34, r.l - .7).rotateZ(Math.PI / 2).scale(1, .82, 2), k ? c2 : c, x, y + .3 + k * .5, z, a);
      else { // il pirlo gigante: calice, bevanda, fetta d'arancia e oliva
        ag(cil(1.7, 1.5, .35, 24), '#dfeef2', x, y + .18, z); ag(cil(.35, .3, 1.3), '#dfeef2', x, y + .9, z); ag(new T.SphereGeometry(1.6, 24, 12, 0, 6.3, 1.5, 1.6).scale(1, 1.1, 1), '#ff6a1f', x, y + 3, z); ag(cil(1.6, 1.42, .5, 24), '#ff8a35', x, y + 3.2, z); ag(cil(1.42, 1.34, .5, 24), '#e9f4f6', x, y + 3.7, z); ag(cil(.95, .95, .16, 24).rotateX(Math.PI / 2), '#ffb52e', x + 1.1, y + 4.1, z); ag(cil(.75, .75, .2, 24).rotateX(Math.PI / 2), '#ffe09a', x + 1.1, y + 4.1, z); ag(new T.SphereGeometry(.3, 12, 8), '#6d8a2f', x - .5, y + 4.1, z + .3); ag(cil(.05, .05, 2.6, 8).rotateZ(.35), '#1c62b7', x - .6, y + 4.7, z + .3);
      }
    }
    // pali e reti lungo il bordo, dove la piazza è aperta
    const rete = [], uv = [], H = 4.2, lati = [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]; const U = CAMPO.U + .6, V = CAMPO.V + .6;
    for (const [p, q] of lati) { const L = p[0] === q[0] ? V * 2 : U * 2, n = Math.round(L / 4.6); for (let i = 0; i < n; i++) { const A = nelMondo((p[0] + (q[0] - p[0]) * i / n) * U, (p[1] + (q[1] - p[1]) * i / n) * V), B = nelMondo((p[0] + (q[0] - p[0]) * (i + 1) / n) * U, (p[1] + (q[1] - p[1]) * (i + 1) / n) * V), ya = w.quota(...A), yb = w.quota(...B), l = L / n; ag(cil(.07, .07, H + .2, 8), '#30343a', A[0], ya + H / 2, A[1]); ag(cil(.35, .3, .3, 10), '#8a8f94', A[0], ya + .15, A[1]); for (const [X, Y, Z, u, v] of [[A[0], ya, A[1], 0, 0], [B[0], yb, B[1], l, 0], [B[0], yb + H, B[1], l, H], [A[0], ya, A[1], 0, 0], [B[0], yb + H, B[1], l, H], [A[0], ya + H, A[1], 0, H]]) { rete.push(X, Y, Z); uv.push(u, v); }
      if (i % 3 === 1) { const c = TINTE[(i / 3 | 0) % 6], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; ag(new T.BoxGeometry(l * .92, 1, .05), c, m[0], (ya + yb) / 2 + .75, m[1], Math.atan2(B[1] - A[1], B[0] - A[0])); } } }
    const m = new T.Mesh(mergeGeometries(P.map(g => { g.computeVertexNormals(); return g; })), new T.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: '#555' })); m.castShadow = m.receiveShadow = true; G.add(m);
    const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(rete, 3)); rg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.add(new T.Mesh(rg, new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; void main(){ vec2 q=vec2(v.x+v.y,v.x-v.y)*4.,f=abs(fract(q)-.5),w=fwidth(q); float l=max(smoothstep(.5-.05-w.x,.5,f.x),smoothstep(.5-.05-w.y,.5,f.y)); l=mix(l,.16,smoothstep(.3,.9,max(w.x,w.y))); gl_FragColor=vec4(.05,.07,.08,l*.7+step(4.1,v.y)*.6); }' })));
    // la nebbia: una parete cilindrica che si stringe
    this.neb = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 72, 1, true).translate(0, .5, 0), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, uniforms: { t: { value: 0 }, r: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float t,r; varying vec2 v; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p,float W){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float a=mod(i.x,W),b=mod(i.x+1.,W); return mix(mix(h(vec2(a,i.y)),h(vec2(b,i.y)),f.x),mix(h(vec2(a,i.y+1.)),h(vec2(b,i.y+1.)),f.x),f.y); }
      void main(){ float k=n(vec2(v.x*48.,v.y*4.-t*.35),48.)*.6+n(vec2(v.x*96.,v.y*9.+t*.5),96.)*.4; float a=(1.-v.y)*(.35+.65*k); gl_FragColor=vec4(mix(vec3(.55,.6,.68),vec3(.88,.9,.94),k),a*.85+smoothstep(.03,0.,v.y)*.6); }` })); this.neb.frustumCulled = false; this.neb.renderOrder = 5; G.add(this.neb);
    this.giro = new T.Mesh(new T.RingGeometry(.985, 1, 90).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .75, depthTest: false })); this.giro.renderOrder = 3; G.add(this.giro); this.s.add(G);
  }
  mostra(si) { if (si && !this.g) this.costruisci(); if (this.g) this.g.visible = !!si; }
  aggiorna(sim, dt) {
    if (!this.g?.visible) return; const A = sim.anello, f = sim.arena === 'fame', y = this.w.quota(A.x, A.z); this.neb.visible = f && A.r > .3; this.neb.position.set(A.x, y - 1.5, A.z); this.neb.scale.set(A.r, 13, A.r); this.neb.material.uniforms.t.value += dt; this.giro.visible = f && A.r1 > .5 && A.r1 < A.r; this.giro.position.set(A.x1, y + .15, A.z1); this.giro.scale.setScalar(Math.max(.1, A.r1));
  }
}
