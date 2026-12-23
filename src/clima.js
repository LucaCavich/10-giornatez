// Neve che cade o cenere che sale: un solo insieme di punti che segue la visuale, mosso dallo shader.
import * as T from 'three';
const TIPI = { neve: { n: 5200, col: '#ffffff', v: [1.1, -4.2, .5], dim: 5.2, op: .85 }, cenere: { n: 900, col: '#ff9a4a', v: [2.2, 1.5, -.8], dim: 4, op: .8 } };
export class Clima {
  constructor(scena) {
    const N = 5200, p = new Float32Array(N * 3); for (let i = 0; i < p.length; i++) p[i] = Math.random(); const g = this.g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
    this.u = { uC: { value: new T.Vector3() }, uL: { value: 40 }, uS: { value: new T.Vector3() }, uCol: { value: new T.Color() }, uDim: { value: 5 }, uOp: { value: 1 }, uK: { value: 1 }, uT: { value: 0 } };
    this.m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: `uniform vec3 uC,uS; uniform float uL,uDim,uK,uT; varying float a; void main(){ vec3 L=vec3(uL*2.4,uL*1.3,uL*2.); vec3 w=position*L+uS*(.7+.6*fract(position.x*37.)); w.x+=sin(uT*1.3+position.z*40.)*.8; vec3 b=uC-L*vec3(.5,.06,.5); w=b+mod(w-b,L); vec4 p=viewMatrix*vec4(w,1.); float d=-p.z; a=smoothstep(4.,12.,d); gl_PointSize=clamp(uDim*uK*(.5+fract(position.y*91.))/d*34.,1.,14.*uK); gl_Position=projectionMatrix*p; }`,
      fragmentShader: 'uniform vec3 uCol; uniform float uOp; varying float a; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(uCol,uOp*a*smoothstep(.5,.15,d)); }' }));
    this.m.frustumCulled = false; this.m.renderOrder = 8; this.m.visible = false; scena.add(this.m);
  }
  scegli(t) { const C = this.c = TIPI[t]; this.m.visible = !!C; if (!C) return; this.g.setDrawRange(0, Math.round(C.n * (this.eff ?? 1))); this.u.uCol.value.set(C.col); this.u.uDim.value = C.dim; this.u.uOp.value = C.op; }
  aggiorna(centro, lato, dt) { if (!this.c) return; this.u.uC.value.copy(centro); this.u.uL.value = lato; this.u.uK.value = innerHeight / 900; this.u.uT.value += dt; const [x, y, z] = this.c.v; this.u.uS.value.x += x * dt; this.u.uS.value.y += y * dt; this.u.uS.value.z += z * dt; }
}
