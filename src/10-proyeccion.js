import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $ = id => document.getElementById(id);
const Q = new URLSearchParams(location.search);
const D2R = Math.PI/180, R = 34, U = R*D2R;          // U: unidades de escena por grado del planeta
const V3 = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
const smooth = (a,b,x) => { const t = clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Calidad: en celulares se dibujan menos lotes, árboles y autos
const LITE = Q.has('lite') || (!Q.has('full') && (matchMedia('(pointer: coarse)').matches || innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 4));

/* ==========================================================================
   Proyección: "ojo de pez" con centro en el Obelisco. El centro va casi a
   escala y la distancia se comprime de a poco (logaritmo), así entran en el
   mismo planeta Mataderos, Tigre, Luján, La Plata y hasta Colonia.
   Espacio "P": plano azimutal en grados del planeta (x = este, y = norte).
   ========================================================================== */
const LAT0 = -34.6037, LON0 = -58.3816, FA = 54, FC = 4, COSL = Math.cos(LAT0*D2R);
const toKm = (lat,lon) => [(lon-LON0)*COSL*111.32, (lat-LAT0)*110.574];
function kmToP0(x,y){ const d = Math.hypot(x,y); if(d < 1e-9) return [0,0]; const t = FA*Math.log(1+d/FC); return [t*x/d, t*y/d]; }
// Lupas: el Delta y Colonia quedan lejos del centro y saldrían diminutos; se agrandan alrededor de un punto sin tocar el resto
const LUPAS = [[-34.392,-58.572,15,1.25],[-34.470,-57.846,6.5,1.6]].map(([la,lo,ro,k]) => ({ c:kmToP0(...toKm(la,lo)), ro, k }));
function lupa(p){ for(const L of LUPAS){ const x = p[0]-L.c[0], y = p[1]-L.c[1], q = (x*x+y*y)/(L.ro*L.ro); if(q > 12) continue; const f = 1+L.k*Math.exp(-q); p = [L.c[0]+x*f, L.c[1]+y*f]; } return p; }
function sinLupa(p){ for(let i=LUPAS.length-1;i>=0;i--){ const L = LUPAS[i], x = p[0]-L.c[0], y = p[1]-L.c[1], r = Math.hypot(x,y); if(r > L.ro*3.5 || r < 1e-6) continue; let a = 0, b = r; for(let k=0;k<26;k++){ const m = (a+b)/2; m*(1+L.k*Math.exp(-m*m/L.ro/L.ro)) > r ? b = m : a = m; } p = [L.c[0]+x*a/r, L.c[1]+y*a/r]; } return p; }
const kmToP = (x,y) => lupa(kmToP0(x,y));
function pToKm(px,py){ [px,py] = sinLupa([px,py]); const t = Math.hypot(px,py); if(t < 1e-9) return [0,0]; const d = FC*(Math.exp(t/FA)-1); return [px/t*d, py/t*d]; }
const kmToLL = (x,y) => [LAT0 + y/110.574, LON0 + x/(COSL*111.32)];
const llToP = (lat,lon) => kmToP(...toKm(lat,lon));
function pToDir(px,py,out = V3()){ const t = Math.hypot(px,py); if(t < 1e-9) return out.set(0,0,1); const s = Math.sin(t*D2R)/t; return out.set(px*s, py*s, Math.cos(t*D2R)); }
function dirToP(n){ const t = Math.acos(clamp(n.z,-1,1))/D2R, h = Math.hypot(n.x,n.y); if(h < 1e-9) return [0,0]; return [n.x/h*t, n.y/h*t]; }
function frameAt(px,py){ const n = pToDir(px,py), e = pToDir(px+.02,py).sub(n); e.addScaledVector(n,-e.dot(n)).normalize(); return { n, e, s: V3().crossVectors(e,n) }; }
// Unidades de escena por kilómetro real en ese punto (promedio de las dos direcciones)
function escala(px,py){ let m = 1; for(const L of LUPAS){ const q = ((px-L.c[0])**2+(py-L.c[1])**2)/(L.ro*L.ro); if(q < 12){ const [a,b] = sinLupa([px,py]), u = ((a-L.c[0])**2+(b-L.c[1])**2)/(L.ro*L.ro), e = L.k*Math.exp(-u); m *= Math.sqrt((1+e)*(1+e*(1-2*u))); px = a; py = b; } } const t = Math.max(.01,Math.hypot(px,py)), d = FC*(Math.exp(t/FA)-1); return m*U*Math.sqrt(FA/(FC+d) * (t/d) * (Math.sin(Math.min(t,179)*D2R)/(t*D2R))); }

function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(x,y){ let h = Math.imul(x|0,374761393) ^ Math.imul(y|0,668265263); h = Math.imul(h ^ (h>>>13),1274126177); return ((h ^ (h>>>16))>>>0)/4294967296; }
function vnoise(x,y){ const xi = Math.floor(x), yi = Math.floor(y), xf = x-xi, yf = y-yi, u = xf*xf*(3-2*xf), v = yf*yf*(3-2*yf);
  return lerp(lerp(hash(xi,yi),hash(xi+1,yi),u), lerp(hash(xi,yi+1),hash(xi+1,yi+1),u), v); }

/* ==========================================================================
   Datos reales: se desempaquetan una sola vez
   ========================================================================== */
const GEO = (() => {
  const s = atob(DATOS_BIN), b = new Uint8Array(s.length); for(let i=0;i<s.length;i++) b[i] = s.charCodeAt(i); let p = 0;
  const vi = () => { let n = 0, m = 1, c; do { c = b[p++]; n += (c & 127)*m; m *= 128; } while(c & 128); return n & 1 ? -(n+1)/2 : n/2; };
  const line = () => { const n = vi(), t = vi(), l = []; let x = 0, y = 0; for(let i=0;i<n;i++){ x += vi(); y += vi(); l.push(lupa([x/DATOS.q, y/DATOS.q])); } return { t, l }; };
  const layer = () => { const n = vi(), a = []; for(let i=0;i<n;i++) a.push(line()); return a; };
  const g = { barrios:layer(), partidos:layer(), manzanas:layer(), verdes:layer(), calles:layer(), vias:layer(), subte:layer(), riachuelo:layer(), menores:layer(), rios:layer(), costa:layer() };
  for(const c of [...g.calles,...g.menores]){ c.n = DATOS.nombres[c.t >> 5]; c.s = c.t >> 3 & 3; c.k = c.t & 7; }   // s: 0 doble mano · 1 en el sentido de la línea · 2 al revés
  g.rios.forEach(r => { r.n = DATOS.rios[r.t >> 2]; r.w = r.t & 3; });   // k: 1 avenida · 2 autopista · 3 avenida de Provincia · 4 autopista de Provincia
  g.vias.forEach(v => v.n = DATOS.lineas[v.t]);
  return g;
})();
const bbox = r => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for(const [x,y] of r){ if(x<a) a=x; if(y<b) b=y; if(x>c) c=x; if(y>d) d=y; } return [a,b,c,d]; };
const pip = (x,y,r) => { let c = false; for(let i=0,j=r.length-1;i<r.length;j=i++) if((r[i][1]>y) !== (r[j][1]>y) && x < (r[j][0]-r[i][0])*(y-r[i][1])/(r[j][1]-r[i][1])+r[i][0]) c = !c; return c; };
const centro = r => { let x=0,y=0,s=0; for(let i=0;i<r.length;i++){ const a=r[i], b=r[(i+1)%r.length], c=a[0]*b[1]-b[0]*a[1]; x+=(a[0]+b[0])*c; y+=(a[1]+b[1])*c; s+=c; } return Math.abs(s) > 1e-9 ? [x/3/s,y/3/s] : r[0]; };
const superficie = r => { let s=0; for(let i=0;i<r.length;i++){ const a=r[i], b=r[(i+1)%r.length]; s+=a[0]*b[1]-b[0]*a[1]; } return s/2; };
const BARRIOS = GEO.barrios.map((b,i) => ({ i, n:DATOS.barrios[i][0], com:DATOS.barrios[i][1], ha:DATOS.barrios[i][2], r:b.l, b:bbox(b.l), c:centro(b.l) }));
const PARTIDOS = GEO.partidos.map((b,i) => ({ i, n:DATOS.partidos[i], r:b.l, b:bbox(b.l), c:centro(b.l) }));
const dentro = (lista,x,y) => lista.find(o => x>=o.b[0] && x<=o.b[2] && y>=o.b[1] && y<=o.b[3] && pip(x,y,o.r));

function densifyP(ll, stepKm=.05){
  const out = [];
  for(let i=0;i<ll.length-1;i++){
    const a = toKm(...ll[i]), b = toKm(...ll[i+1]), n = Math.max(1, Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/stepKm));
    for(let k=0;k<n;k++) out.push(kmToP(a[0]+(b[0]-a[0])*k/n, a[1]+(b[1]-a[1])*k/n));
  }
  out.push(llToP(...ll[ll.length-1])); return out;
}
// Agrega puntos a una línea en P para que siga la curva del planeta
function denso(l,step=1.2){ const out = [l[0]]; for(let i=1;i<l.length;i++){ const a = l[i-1], b = l[i], n = Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step); for(let k=1;k<=n;k++) out.push([a[0]+(b[0]-a[0])*k/n, a[1]+(b[1]-a[1])*k/n]); } return out; }
function segD2(px,py,ax,ay,bx,by){ const dx = bx-ax, dy = by-ay, l = dx*dx+dy*dy; let t = l ? ((px-ax)*dx+(py-ay)*dy)/l : 0; t = t<0?0:t>1?1:t; const qx = ax+dx*t-px, qy = ay+dy*t-py; return qx*qx+qy*qy; }
function polyDist(pts,px,py){ let best = Infinity, bi = 0; for(let i=0;i<pts.length-1;i++){ const d = segD2(px,py,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1]); if(d < best){ best = d; bi = i; } } return { d: Math.sqrt(best), i: bi }; }

/* ---------- Costas: la de la Ciudad sale de los barrios; el resto, a mano ---------- */
const COSTA_AR = [[-33.6,-58.47],[-33.9,-58.46],[-34.05,-58.39],[-34.2,-58.37],[-34.3,-58.43],[-34.37,-58.49],[-34.42,-58.515],[-34.455,-58.496],[-34.485,-58.476],[-34.508,-58.468],[-34.524,-58.462],[-34.545,-58.446],[-34.562,-58.42],[-34.585,-58.385],[-34.605,-58.362],[-34.63,-58.352],[-34.641,-58.338],[-34.655,-58.315],[-34.685,-58.262],[-34.715,-58.215],[-34.755,-58.14],[-34.79,-58.04],[-34.818,-57.965],[-34.845,-57.885],[-34.905,-57.77],[-35.0,-57.55],[-35.15,-57.35],[-35.5,-57.15]];
const COSTA_UY = (() => { let l = GEO.costa[0].l; if(l[0][0] > l[l.length-1][0]) l = [...l].reverse(); let i = 0; l.forEach((p,k) => { if(p[1] > l[i][1]) i = k; }); return [...densifyP([[-33.6,-58.4],[-33.88,-58.395],[-34.0,-58.29],[-34.11,-58.2]],1), ...l.slice(i+1), ...densifyP([[-34.42,-57.2],[-34.5,-57.0],[-34.75,-56.5]],1)]; })();   // la de verdad, de OpenStreetMap
const ISLAS = GEO.costa.slice(1).map(c => c.l);
// Mapa de distancia a la orilla: se pinta la tierra en un lienzo y se mide cuánto falta hasta el agua (> 0 en el agua)
const AGUA = (() => {
  const N = 1080, S = N/360, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d',{ willReadFrequently:true });
  const X = p => [(p[0]+180)*S, (p[1]+180)*S], poly = l => { x.beginPath(); l.forEach((p,i) => { const q = X(p); i ? x.lineTo(...q) : x.moveTo(...q); }); x.closePath(); x.fill(); };
  const cierre = (l,dir) => { const p = l === COSTA_UY ? l : densifyP(l,1), a = p[0], z = p[p.length-1]; let t0 = Math.atan2(z[1],z[0]), t1 = Math.atan2(a[1],a[0]); if(dir < 0) while(t1 > t0) t1 -= 2*Math.PI; else while(t1 < t0) t1 += 2*Math.PI;
    const out = [...p]; for(let k=0;k<=24;k++){ const t = lerp(t0,t1,k/24); out.push([Math.cos(t)*290,Math.sin(t)*290]); } return out; };
  x.fillStyle = '#000'; x.fillRect(0,0,N,N); x.fillStyle = '#fff'; poly(cierre(COSTA_AR,-1)); poly(cierre(COSTA_UY,1)); for(const b of BARRIOS) poly(b.r); for(const l of ISLAS) poly(l);
  x.beginPath(); const mg = X(llToP(-34.183,-58.25)); x.arc(mg[0],mg[1],2.6,0,7); x.fill();   // isla Martín García
  const d = x.getImageData(0,0,N,N).data, INF = 1e9;
  const edt = test => { const f = new Float32Array(N*N), v = new Int32Array(N), z = new Float32Array(N+1), g = new Float32Array(N), o = new Float32Array(N); for(let i=0;i<N*N;i++) f[i] = test(d[i*4]) ? 0 : INF;
    const pass = () => { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for(let q=1;q<N;q++){ let s; do { const r = v[k]; s = ((g[q]+q*q)-(g[r]+r*r))/(2*q-2*r); } while(s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k+1] = INF; } k = 0; for(let q=0;q<N;q++){ while(z[k+1] < q) k++; o[q] = (q-v[k])**2+g[v[k]]; } };
    for(let a=0;a<N;a++){ for(let b=0;b<N;b++) g[b] = f[b*N+a]; pass(); for(let b=0;b<N;b++) f[b*N+a] = o[b]; }
    for(let b=0;b<N;b++){ for(let a=0;a<N;a++) g[a] = f[b*N+a]; pass(); for(let a=0;a<N;a++) f[b*N+a] = o[a]; } return f; };
  const wa = edt(v => v > 127), ti = edt(v => v <= 127), sd = new Float32Array(N*N); for(let i=0;i<N*N;i++) sd[i] = (Math.sqrt(wa[i])-Math.sqrt(ti[i]))/S*U;
  return (px,py) => { const a = clamp((px+180)*S-.5,0,N-1.001), b = clamp((py+180)*S-.5,0,N-1.001), i = a|0, j = b|0, u = a-i, v = b-j, o = j*N+i; return lerp(lerp(sd[o],sd[o+1],u), lerp(sd[o+N],sd[o+N+1],u), v); };
})();
const RIACH = denso(GEO.riachuelo[0].l,.6);
if(AGUA(...RIACH[0]) < AGUA(...RIACH[RIACH.length-1])) RIACH.reverse();   // de la boca hacia adentro

/* ---------- 9 de Julio: a mano, porque en los datos son varias calzadas paralelas ---------- */
const NUEVE = densifyP([[-34.5885,-58.3803],[-34.5935,-58.3809],[-34.6037,-58.3816],[-34.6130,-58.3813],[-34.6215,-58.3808],[-34.6268,-58.3806]],.05);
const CALLES = GEO.calles.filter(c => c.n !== 'Av. 9 de Julio' && c.l.length > 1);
CALLES.push({ n:'Av. 9 de Julio', k:9, l:NUEVE });
const MENORES = GEO.menores.filter(c => c.l.length > 1); for(const c of MENORES) if(c.n) c.n = c.n.replace(/ De /g,' de ');
const calle = n => CALLES.filter(c => c.n === n).sort((a,b) => b.l.length-a.l.length);
