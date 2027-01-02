// Gemeinsames Licht für alles im Bild: Sonne, Mond, Himmel, Laternen, Schatten, Nebel
import * as THREE from 'three';
import { TEX } from '../data/blocks.js';
import { NORM } from '../world/mesh.js';
import { alle, G } from './texturen.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const U = { uZeit: { value: 0 }, uSonne: { value: V3(0, 1, 0) }, uSonnFarbe: { value: V3(1, 1, 1) }, uHimmel: { value: V3() }, uRand: { value: V3() }, uUmgeb: { value: V3() }, uWeit: { value: 80 }, uSch: { value: null }, uSchM: { value: new THREE.Matrix4() }, uSchAn: { value: 1 }, uSchPix: { value: 1 / 1024 }, uTief: { value: 0 }, uTag: { value: 1 }, uUnter: { value: 0 }, uNacht: { value: 0 }, uHoehle: { value: 0 }, uTiefF: { value: V3(.012, .014, .024) }, uGrund: { value: V3(.019, .022, .034) }, uFeuer: { value: V3(1.5, .86, .42) } };
const TIEFE = Object.fromEntries([['moosgrund', [.03, .075, .1], [.17, .22, .31], [1, 1.12, 1.05]], ['pilzwald', [.02, .1, .115], [.15, .24, .3], [.85, 1.2, 1.1]], ['sternsee', [.025, .05, .13], [.16, .19, .36], [.85, 1.02, 1.35]], ['kristallgarten', [.085, .04, .145], [.24, .18, .36], [1.15, .92, 1.3]], ['wurzelhalle', [.1, .05, .085], [.26, .19, .27], [1.3, .98, .9]], ['tropfhalle', [.045, .045, .09], [.19, .19, .29], [1.1, 1, 1.05]], ['ktor', [.06, .05, .13], [.22, .2, .34], [1.15, 1, 1.15]], ['echodom', [.06, .025, .11], [.2, .16, .32], [1.2, .9, 1.25]]].map(([k, ...a]) => [k, a.map((q, i) => V3(...q).multiplyScalar([1, 1.28, 1.8][i]))]));
export const GL = `
uniform float uZeit,uWeit,uSchAn,uSchPix,uTief,uTag,uUnter,uNacht; uniform float uHoehle; uniform vec3 uSonne,uSonnFarbe,uHimmel,uRand,uUmgeb,uTiefF,uGrund,uFeuer; uniform sampler2D uSch; uniform mat4 uSchM;
vec3 himmel(vec3 d){ float h=clamp(d.y,0.,1.); vec3 c=mix(uRand,uHimmel,1.-pow(1.-h,3.)); float s=max(dot(d,uSonne),0.); return c+uSonnFarbe*(pow(s,7.)*.11+pow(s,48.)*.16)*step(-.1,uSonne.y); }
float schatten(vec3 w,vec3 n){ if(uSchAn<.5) return 1.; vec4 q=uSchM*vec4(w+n*.07,1.); vec3 p=q.xyz*.5+.5; vec2 r=abs(p.xy-.5)*2.; float rand=max(r.x,r.y); if(rand>.98||p.z>1.) return 1.;
  float s=0.; vec2 f=fract(p.xy/uSchPix-.5); vec2 b=(floor(p.xy/uSchPix-.5)+.5)*uSchPix; float z=p.z-.0009;
  float a=step(z,texture2D(uSch,b).r),c=step(z,texture2D(uSch,b+vec2(uSchPix,0.)).r),d=step(z,texture2D(uSch,b+vec2(0.,uSchPix)).r),e=step(z,texture2D(uSch,b+vec2(uSchPix)).r);
  s=mix(mix(a,c,f.x),mix(d,e,f.x),f.y); return mix(s,1.,smoothstep(.8,.98,rand)); }
vec3 beleuchte(vec3 f,vec3 n,vec3 w,float sky,float feuer,float ao){ float s=sky*sky*(.35+.65*sky); float d=max(dot(n,uSonne),0.);
  vec3 l=uUmgeb*s*(.74+.26*n.y)*ao; l+=uSonnFarbe*d*smoothstep(.55,.95,sky)*schatten(w,n); l+=uFeuer*pow(feuer,2.2)*1.25*mix(1.,ao,.6); l+=mix(uGrund*(.86+.14*n.y+.1*n.x),vec3(.52,.62,.8)*(.8+.2*n.y),uNacht*(1.-uTag*.8))*ao; return f*l; }
vec3 nebel(vec3 c,vec3 w,float sky){ vec3 v=w-cameraPosition; float d=length(v); vec3 r=v/max(d,.001); float k=smoothstep(uWeit*.5,uWeit,length(v.xz)); k=1.-(1.-k)*exp(-d*.0022); vec3 h=himmel(vec3(r.x,max(r.y,.02),r.z)); h=mix(h,uTiefF,uTief);
  if(uUnter>.5){ k=1.-exp(-d*.085); h=vec3(.02,.13,.19)*(uTag*.9+.1); if(uUnter>1.5){ k=1.-exp(-d*.9); h=vec3(1.3,.34,.05); } } return mix(c,h,k); }
vec4 aus(vec3 c,float a){ c=c*(1.+c*.16)/(1.+c*.62)*1.28; return vec4(sqrt(max(c,0.)),a); }`;
export function bildlagen() {
  const t = new THREE.DataArrayTexture(alle(), G, G, TEX.length); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const kopf = `attribute vec4 aI,aL,aC; varying vec3 vW,vN,vF; varying vec2 vU; varying float vT,vS,vB,vA,vG; uniform vec3 uN[${NORM.length}];`;
export function blockMaterial(tex) {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.FrontSide, uniforms: { ...U, uTex: { value: tex }, uN: { value: NORM.map(n => V3(...n)) }, uDeck: { value: 1 }, uEigen: { value: new THREE.Vector2(-1, 0) } },
    vertexShader: `${kopf} uniform float uZeit; uniform mat3 normalMatrix2;
    void main(){ vec4 w=modelMatrix*vec4(position,1.); float s=aI.w/255.; if(s>0.){ float p=uZeit*1.7+w.x*.6+w.z*.45; w.xz+=vec2(sin(p)+sin(p*2.3+1.)*.4,cos(p*.8))*.075*s; }
      vW=w.xyz; float hb=floor(aI.y/64.); vN=normalize(mat3(modelMatrix)*uN[int(aI.y-hb*64.+.5)]); vT=aI.x+hb*256.; vA=.4+.6*aI.z/255.; vS=aL.x/255.; vB=aL.y/255.; vU=aL.zw/128.; vF=aC.rgb/255.; vG=aC.a/255.; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `precision highp sampler2DArray; out vec4 o; uniform sampler2DArray uTex; uniform float uDeck; uniform vec2 uEigen; varying vec3 vW,vN,vF; varying vec2 vU; varying float vT,vS,vB,vA,vG; ${GL}
    void main(){ vec4 t=texture(uTex,vec3(vU,floor(vT+.5))); if(t.a<.36) discard; vec3 c=t.rgb*mix(vF*1.12,vec3(1.),smoothstep(.8,.97,t.a)); c*=c; float s=uEigen.x<0.?vS:uEigen.x,b=uEigen.x<0.?vB:uEigen.y;
      vec3 l=beleuchte(c,vN,vW,s,b,vA); float h=dot(t.rgb,vec3(.333)); l+=c*vG*smoothstep(.45,.95,h)*1.5; o=aus(nebel(l,vW,s),uDeck); }` });
}
export function wasserMaterial() {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: true, side: THREE.DoubleSide, uniforms: { ...U, uN: { value: NORM.map(n => V3(...n)) } },
    vertexShader: `${kopf} varying float vD,vL; uniform float uZeit; void main(){ vec4 w=modelMatrix*vec4(position,1.); vL=min(aC.g,1.); w.y+=(sin(w.x*.9+uZeit*1.3)+sin(w.z*1.1-uZeit*1.1))*mix(.03,.018,vL); vW=w.xyz; vN=uN[int(mod(aI.y,64.)+.5)]; vS=aL.x/255.; vB=aL.y/255.; vA=aI.w/255.; vD=aC.r/255.; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `out vec4 o; varying vec3 vW,vN; varying float vS,vB,vA,vD,vL; ${GL}
    float h2(vec2 p){ p=fract(p*vec2(.1031,.11369)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.)),f.x),f.y); }
    vec2 we(vec2 p){ vec2 g=vec2(0.); float a=.16; for(int i=0;i<4;i++){ vec2 d=vec2(cos(float(i)*2.1+.4),sin(float(i)*2.1+.4)); g+=d*cos(dot(p,d)*(1.3+float(i)*.9)+uZeit*(1.1+float(i)*.45))*a; a*=.72; } return g; }
    void main(){ if(vL>.5){ vec2 p=mod(vN.y>.5?vW.xz:vec2(vW.x+vW.z,vW.y*1.6+uZeit*.5),256.); p=floor(p*10.)/10.; vec2 q=p*.42+vec2(vn(p*.3+uZeit*.05),vn(p*.3+7.-uZeit*.04))*1.9; float a=vn(q+uZeit*.035),b=vn(q*2.7-uZeit*.06),k=a*.62+b*.38; float riss=1.-smoothstep(.0,.13,abs(k-.5)); float heiss=clamp(riss+smoothstep(.55,.8,a)*.7+vA*.35,0.,1.); vec3 c=mix(vec3(.17,.035,.02),vec3(1.25,.26,.03),smoothstep(.05,.5,heiss)); c=mix(c,vec3(2.1,1.05,.22),smoothstep(.55,1.,heiss)); c*=.9+.16*sin(uZeit*.8+a*9.); o=aus(nebel(c,vW,vS),1.); return; }
      vec3 n=vN; if(vN.y>.5){ vec2 g=we(vW.xz); n=normalize(vec3(g.x*.42,1.,g.y*.42)); } vec3 v=normalize(cameraPosition-vW); float fr=.04+.96*pow(1.-clamp(abs(dot(n,v)),0.,1.),4.); vec3 r=reflect(-v,n); r.y=abs(r.y);
      vec3 fl=mix(vec3(.10,.42,.43),vec3(.012,.09,.17),smoothstep(.05,.9,vD)); vec3 c=beleuchte(fl,vec3(0.,1.,0.),vW,vS,vB,1.); float sh=schatten(vW,vec3(0.,1.,0.)); c=mix(c,himmel(r)*vS,fr*.8); c+=uSonnFarbe*pow(max(dot(r,uSonne),0.),180.)*1.7*sh*vS;
      float w=sin(vA*9.-uZeit*1.6+sin(vW.x*2.)*.7+sin(vW.z*2.3)*.7); float sch=smoothstep(.62,.95,vA+w*.13)*step(.5,vN.y); c=mix(c,beleuchte(vec3(.85,.93,.95),vec3(0.,1.,0.),vW,vS,vB,1.),sch*.75);
      o=aus(nebel(c,vW,vS),mix(.62+.3*smoothstep(.0,.6,vD),1.,max(fr,sch))); }` });
}
// Figuren und lose Dinge: Farbe je Ecke, Licht des Standorts
export function figurMaterial() {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, uOrt: { value: new THREE.Vector2(1, 0) }, uRot: { value: 0 } }, vertexShader: `attribute vec3 farbe; attribute float glut; varying vec3 vW,vN,vF; varying float vG; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vF=farbe; vG=glut; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `out vec4 o; uniform vec2 uOrt; uniform float uRot; varying vec3 vW,vN,vF; varying float vG; ${GL} void main(){ vec3 n=normalize(vN); vec3 c=vF*vF; vec3 l=beleuchte(c,n,vW,uOrt.x,uOrt.y,.85+.15*n.y); vec3 v=normalize(cameraPosition-vW); l+=c*pow(1.-max(dot(n,v),0.),3.)*.35*uUmgeb*uOrt.x; l+=c*vG*2.2; l=mix(l,vec3(1.1,.16,.1),uRot*.6); o=aus(nebel(l,vW,uOrt.x),1.); }` });
}
export class Himmel {
  constructor() {
    const r = new Uint8Array(128 * 128), N = (n, s) => { const t = Array.from({ length: n * n }, (_, i) => { const q = Math.sin(i * 127.1 + s) * 43758.5; return q - Math.floor(q); }); return (x, y) => { x = x / 128 * n; y = y / 128 * n; const X = x | 0, Y = y | 0, f = a => a * a * (3 - 2 * a), u = f(x - X), v = f(y - Y), k = (a, b) => t[a % n + b % n * n]; return (k(X, Y) * (1 - u) + k(X + 1, Y) * u) * (1 - v) + (k(X, Y + 1) * (1 - u) + k(X + 1, Y + 1) * u) * v; }; }, a = N(4, 1), b = N(8, 2), c = N(16, 3), d = N(32, 4);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) r[x + y * 128] = 255 * (a(x, y) * .48 + b(x, y) * .27 + c(x, y) * .16 + d(x, y) * .09);
    const t = new THREE.DataTexture(r, 128, 128, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    this.m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthWrite: false, depthTest: false, side: THREE.BackSide, uniforms: { ...U, uRau: { value: t }, uMond: { value: V3(0, -1, 0) } }, vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); }`,
      fragmentShader: `out vec4 o; varying vec3 vD; uniform sampler2D uRau; uniform vec3 uMond; ${GL}
      float hs(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
      void main(){ vec3 d=normalize(vD); vec3 c=himmel(d); float nacht=1.-uTag;
        vec3 q=floor(d*130.); float s=hs(q); if(s>.9965&&d.y>0.){ vec3 f=fract(d*130.)-.5; c+=vec3(.9,.95,1.)*smoothstep(.45,.0,length(f))*nacht*smoothstep(0.,.3,d.y)*(.6+.4*sin(uZeit*2.+s*9e3)); }
        float band=pow(max(0.,1.-abs(dot(d,normalize(vec3(.5,.35,-.8))))*2.4),3.)*texture(uRau,d.xz*1.7+d.y).r; c+=vec3(.1,.13,.24)*band*nacht*step(0.,d.y);
        float so=dot(d,uSonne); if(uSonne.y>-.1&&uTag>.05) c+=uSonnFarbe*smoothstep(.9986,.9991,so)*5.;
        // der zerbrochene Mond: drei Scherben, die auseinanderdriften
        vec3 r=normalize(cross(uMond,vec3(0.,0.,1.))),u=cross(r,uMond); vec2 m=vec2(dot(d,r),dot(d,u))/.075; if(dot(d,uMond)>0.&&length(m)<2.2){ float k=0.,sch=0.; for(int i=0;i<3;i++){ float a=float(i)*2.09+.5; vec2 e=vec2(cos(a),sin(a)); vec2 p=m-e*(.17+.05*float(i)); float g=dot(p,e); float w=acos(clamp(g/max(length(p),.001),-1.,1.)); float z=sin(length(p)*9.+float(i)*2.)*.06; if(length(p)<1.&&w<1.0+z){ k=1.; sch=.72+.28*texture(uRau,p*.35+float(i)*.3).r+p.x*.12; } } c=mix(c,vec3(.95,.97,.9)*sch,k*nacht); c+=vec3(.25,.32,.45)*exp(-length(m)*1.6)*nacht*.5; }
        if(d.y>.015){ vec2 p=d.xz/(d.y+.12)*.16; float w=uZeit*.0016; float n=texture(uRau,p*.55+w).r*.66+texture(uRau,p*1.9-w*1.4).r*.34; float k=smoothstep(.5,.72,n)*smoothstep(.015,.16,d.y); float n2=texture(uRau,p*.55+w+uSonne.xz*.02).r; vec3 wf=mix(uUmgeb*1.05,uUmgeb*.72+uSonnFarbe*.62,clamp(.55+(n-n2)*5.,0.,1.)); c=mix(c,wf,k*.86); }
        c=mix(c,uUnter>1.5?vec3(1.3,.34,.05):vec3(.02,.13,.19)*(uTag*.9+.1),min(uUnter,1.)); c=mix(c,uTiefF,max(uHoehle,uTief*(1.-smoothstep(-.1,.4,d.y))*.9)); o=aus(c,1.); }` });
    this.o = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), this.m); this.o.frustumCulled = false; this.o.renderOrder = -10;
  }
  // Über der Glutwelt steht immer dieselbe Dämmerung
  glut() { const f = .94 + Math.sin(U.uZeit.value * .35) * .06; U.uSonne.value.set(.62, .5, .36).normalize(); U.uSonnFarbe.value.set(1.02 * f, .5 * f, .25 * f); U.uHimmel.value.set(.085, .03, .045); U.uRand.value.set(.5 * f, .16 * f, .065 * f); U.uUmgeb.value.set(.44, .31, .31); U.uTag.value = .42; this.m.uniforms.uMond.value.set(0, -1, 0); }
  // Auf den Himmelsinseln ist die Luft klarer: tieferes Blau oben, heller Dunst am Rand
  hoch(tag) { U.uHimmel.value.lerp(V3(.1, .3, .78), tag * .45); U.uRand.value.lerp(V3(.74, .84, .97), tag * .6); U.uUmgeb.value.multiplyScalar(1 - tag * .14); U.uSonnFarbe.value.multiplyScalar(1 - tag * .2); }
  // In der Kristalltiefe gibt es keine Sonne. Jede Landschaft leuchtet in ihrer eigenen Farbe: [Ferne, Grundlicht, Lampenlicht]
  tiefe(b, k) { const F = TIEFE[b] || TIEFE.moosgrund; U.uTiefF.value.lerp(F[0], k); U.uGrund.value.lerp(F[1], k); U.uFeuer.value.lerp(F[2], k); U.uSonnFarbe.value.setScalar(0); U.uHimmel.value.copy(U.uTiefF.value); U.uRand.value.copy(U.uTiefF.value); U.uUmgeb.value.copy(U.uGrund.value); U.uTag.value = 0; this.m.uniforms.uMond.value.set(0, -1, 0); this.tf = U.uHoehle.value = 1; }
  tiefeAus() { if (!this.tf) return; this.tf = U.uHoehle.value = 0; U.uTiefF.value.set(.012, .014, .024); U.uGrund.value.set(.019, .022, .034); U.uFeuer.value.set(1.5, .86, .42); }
  // Tageszeit 0–1 (0 = Sonnenaufgang, .25 = Mittag, .5 = Sonnenuntergang)
  zeit(t, nass = 0) {
    const a = t * Math.PI * 2, s = V3(Math.cos(a), Math.sin(a), .36).normalize(), L = (x, y, k) => x + (y - x) * k, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, M = (a, b, k) => a.map((x, i) => L(x, b[i], k));
    const tag = sm(-.16, .14, s.y), abend = sm(-.22, .02, s.y) * (1 - sm(.06, .4, s.y)), nacht = s.y < -.05;
    const S = M(M([.10, .14, .27], [1.32, 1.2, .98], sm(0, .22, s.y)), [1.15, .52, .24], abend * .8), k = nacht ? sm(-.05, -.2, s.y) : sm(-.05, .08, s.y);
    U.uSonne.value.copy(nacht ? s.clone().negate().setZ(.36).normalize() : s); U.uSonnFarbe.value.set(...S).multiplyScalar(k); this.m.uniforms.uMond.value.copy(s).negate().setZ(.36).normalize();
    U.uHimmel.value.set(...M(M([.006, .011, .035], [.13, .33, .72], tag), [.16, .17, .42], abend * .6)); U.uRand.value.set(...M(M([.018, .028, .066], [.56, .74, .88], tag), [.95, .45, .22], abend * .8)); U.uUmgeb.value.set(...M(M([.075, .1, .19], [.56, .66, .78], tag), [.5, .4, .46], abend * .6)); U.uTag.value = tag; if (nass > .01) { const g = .3 * tag + .012, n = nass * .85; U.uSonnFarbe.value.multiplyScalar(1 - n * .8); U.uHimmel.value.lerp(V3(g * .8, g * .92, g * 1.1), n); U.uRand.value.lerp(V3(g * 1.05, g * 1.2, g * 1.35), n); U.uUmgeb.value.multiplyScalar(1 - n * .22); } return tag;
  }
}
