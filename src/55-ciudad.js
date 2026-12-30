/* ==========================================================================
   Ciudad: manzanas reales divididas en lotes, con pulmón de manzana
   ========================================================================== */
const rand = rng(20261222);
const K9 = .098;   // ancho de la 9 de Julio, en km
const anchoCalle = (c,s) => c.k === 9 ? K9*s : c.k === 2 || c.k === 4 ? clamp(.032*s,.13,.26) : clamp(.023*s,.075,.19);
// Máscara de lo ocupado: R = avenidas anchas, autopistas y vías · G = plazas de los monumentos · B = cerca de una avenida
let OCUPA = null;
function pintarOcupado(){
  const N = 2048, S = N/(2*TG), c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d',{ willReadFrequently:true }); x.fillStyle = '#000'; x.fillRect(0,0,N,N); x.globalCompositeOperation = 'lighter'; x.lineCap = x.lineJoin = 'round';
  const linea = (l,w,col) => { x.strokeStyle = col; x.lineWidth = Math.max(1,w*S/U); x.beginPath(); l.forEach((p,i) => i ? x.lineTo((p[0]+TG)*S,(TG-p[1])*S) : x.moveTo((p[0]+TG)*S,(TG-p[1])*S)); x.stroke(); };
  const porTramo = (l,f) => { for(let i=1;i<l.length;i++) f([l[i-1],l[i]], escala((l[i][0]+l[i-1][0])/2,(l[i][1]+l[i-1][1])/2)); };
  x.globalCompositeOperation = 'lighten';
  for(const k of CALLES) porTramo(k.l,(t,s) => { const w = anchoCalle(k,s); linea(t,w+.34,'#0000ff'); });
  for(const k of CALLES) porTramo(k.l,(t,s) => { const w = anchoCalle(k,s); linea(t,w+(k.k === 9 ? .12 : k.k === 2 || k.k === 4 ? .05 : .02),'#ff0000'); });
  for(const v of GEO.vias) porTramo(v.l,(t,s) => linea(t,clamp(.022*s,.09,.17),'#ff0000')); linea(RIACH,.6,'#ff0000'); for(const r of RIOS) linea(r.l,r.w+.1,'#ff0000');
  x.fillStyle = '#00ff00'; for(const p of PLACES){ if(p.abierto) continue; x.beginPath(); p.borde.forEach((q,i) => { const u = (q[0]+TG)*S, v = (TG-q[1])*S; i ? x.lineTo(u,v) : x.moveTo(u,v); }); x.closePath(); x.fill(); }
  if(CORR) linea(CORR.l,CORR.w,'#00ff00');
  const d = x.getImageData(0,0,N,N).data, o = new Uint8Array(N*N); for(let i=0;i<N*N;i++) o[i] = (d[i*4] > 90 ? 1 : 0)|(d[i*4+1] > 90 ? 2 : 0)|(d[i*4+2] > 90 ? 4 : 0);
  OCUPA = (px,py) => { const a = ((px+TG)*S)|0, b = ((TG-py)*S)|0; return a < 0 || b < 0 || a >= N || b >= N ? 0 : o[b*N+a]; };
}
// [prob. torre, prob. edificio, alto torre, alto edificio] por barrio; el resto son casas bajas
const ESTILO = { 'San Nicolás':[.3,.62,1.05,.52], 'Retiro':[.3,.5,1.15,.5], 'Monserrat':[.2,.62,.85,.45], 'Recoleta':[.28,.62,.85,.5], 'Balvanera':[.16,.62,.75,.42], 'San Telmo':[.05,.5,.6,.3], 'Constitución':[.1,.5,.65,.34], 'San Cristóbal':[.1,.5,.65,.34], 'Almagro':[.16,.52,.75,.38], 'Palermo':[.2,.44,.95,.4], 'Belgrano':[.3,.4,1.05,.42], 'Caballito':[.24,.42,.95,.4], 'Núñez':[.24,.32,1.0,.38], 'Colegiales':[.1,.42,.7,.36], 'Villa Crespo':[.1,.42,.7,.34], 'Villa Urquiza':[.18,.32,.85,.36], 'Puerto Madero':[.75,.25,1.7,.6], 'Boedo':[.06,.36,.6,.3], 'Parque Chacabuco':[.08,.32,.7,.32], 'Flores':[.09,.32,.7,.32], 'Coghlan':[.1,.26,.7,.32], 'Saavedra':[.07,.22,.7,.3], 'Chacarita':[.07,.3,.65,.32], 'Villa del Parque':[.05,.24,.6,.3], 'Villa Pueyrredón':[.05,.2,.6,.28], 'Villa Lugano':[.1,.16,.75,.3], 'La Boca':[.02,.22,.4,.24], 'Barracas':[.06,.24,.6,.3], 'Parque Patricios':[.06,.3,.6,.3] }, BAJO = [.02,.14,.55,.26];
const MUROS = ['#e9dfcc','#efe9dc','#dcd0ba','#cbbfa8','#e6d8bd','#dfc9a4','#d9b48c','#c08a68','#b9c4c9','#d3c8b6','#b4a893','#e3c7a0','#a9674c','#cfd2cf'], TECHOS = ['#b9704c','#a9603f','#c2baab','#b0a99b','#9d978b','#bd7f5a','#c9c1b1'], BOCA = ['#e5483b','#f2c12e','#2f8fce','#3aa776','#f08a24','#e56aa6','#27a3a1'], VIDRIO = ['#8eaabd','#a9bfcd','#b8c8d4','#7f9cb0'];
const RGB = {}, rgb = c => RGB[c] || (RGB[c] = new THREE.Color(c));
let buildingMat = null; const chunks = new Map(), lotesPick = [];
const trozo = (px,py) => { const t = Math.hypot(px,py), k = t < 18 ? 'c' : t < 45 ? 'm'+Math.floor((Math.atan2(py,px)/Math.PI+1)*3.999) : t < 80 ? 'e'+Math.floor((Math.atan2(py,px)/Math.PI+1)*7.999) : 'p'+Math.floor((Math.atan2(py,px)/Math.PI+1)*5.999); if(!chunks.has(k)) chunks.set(k,{ p:[], n:[], c:[], f:[], ix:[], v:0, sp:[], sc:[], si:[], sv:0 }); return chunks.get(k); };
// Corta un polígono convexo con la recta (nx,ny,d) y devuelve los dos lados
function partir(poly,nx,ny,d){ const A = [], Bq = []; for(let i=0;i<poly.length;i++){ const a = poly[i], b = poly[(i+1)%poly.length], da = a[0]*nx+a[1]*ny-d, db = b[0]*nx+b[1]*ny-d; if(da >= 0) A.push(a); if(da <= 0) Bq.push(a); if(da*db < 0){ const t = da/(da-db), p = [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t]; A.push(p); Bq.push(p); } } return [A,Bq]; }
function lotear(poly,obj,out,prof=0){
  const ar = Math.abs(superficie(poly)); if(poly.length < 3 || ar < obj*.12) return; if(ar < obj*(.75+rand()*.8) || prof > 9){ out.push(poly); return; }
  let L = 0, ux = 1, uy = 0; for(let i=0;i<poly.length;i++){ const a = poly[i], b = poly[(i+1)%poly.length], l = Math.hypot(b[0]-a[0],b[1]-a[1]); if(l > L){ L = l; ux = (b[0]-a[0])/l; uy = (b[1]-a[1])/l; } }
  let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for(const [x,y] of poly){ const a = x*ux+y*uy, b = -x*uy+y*ux; a0 = Math.min(a0,a); a1 = Math.max(a1,a); b0 = Math.min(b0,b); b1 = Math.max(b1,b); }
  const t = .4+rand()*.2, [p,q] = a1-a0 > b1-b0 ? partir(poly,ux,uy,lerp(a0,a1,t)) : partir(poly,-uy,ux,lerp(b0,b1,t)); lotear(p,obj,out,prof+1); lotear(q,obj,out,prof+1);
}
const achicar = (poly,k,c=centro(poly)) => poly.map(p => [c[0]+(p[0]-c[0])*k, c[1]+(p[1]-c[1])*k]);
// Un edificio: paredes con coordenadas de fachada (para las ventanas) y techo plano o a dos aguas
function prisma(ch,F,poly,y0,y1,muro,techo,seed,pico=0,vidrio=0){
  const put = (x,y,h,nx,ny,nz,c,u,v,s) => { ch.p.push(F.o.x+F.e.x*x-F.s.x*y+F.n.x*h, F.o.y+F.e.y*x-F.s.y*y+F.n.y*h, F.o.z+F.e.z*x-F.s.z*y+F.n.z*h); ch.n.push(nx*127,ny*127,nz*127,0); ch.c.push(c.r*255,c.g*255,c.b*255,vidrio*255); ch.f.push(u,v,s); return ch.v++; };
  const wn = (dx,dy) => [F.e.x*dx-F.s.x*dy, F.e.y*dx-F.s.y*dy, F.e.z*dx-F.s.z*dy]; let u = 0; const n = poly.length;
  for(let i=0;i<n;i++){ const a = poly[i], b = poly[(i+1)%n], l = Math.hypot(b[0]-a[0],b[1]-a[1]); if(l < 1e-4) continue; const N = wn((b[1]-a[1])/l,-(b[0]-a[0])/l), q = put(a[0],a[1],y0,...N,muro,u,y0,seed); put(b[0],b[1],y0,...N,muro,u+l,y0,seed); put(b[0],b[1],y1,...N,muro,u+l,y1,seed); put(a[0],a[1],y1,...N,muro,u,y1,seed); ch.ix.push(q,q+1,q+2,q,q+2,q+3); u += l+.07; }
  const m = centro(poly), T = pico ? [F.n.x*.86,F.n.y*.86,F.n.z*.86] : [F.n.x,F.n.y,F.n.z], rx = pico ? -19 : -9, q = put(m[0],m[1],y1+pico,F.n.x,F.n.y,F.n.z,techo,rx,1,seed);
  if(pico){ for(let i=0;i<n;i++){ const a = poly[i], b = poly[(i+1)%n], l = Math.hypot(b[0]-a[0],b[1]-a[1])||1, N = wn((b[1]-a[1])/l*.5,-(b[0]-a[0])/l*.5), nn = [N[0]+T[0],N[1]+T[1],N[2]+T[2]].map(v => clamp(v,-1,1)); const r = put(m[0],m[1],y1+pico,...nn,techo,rx,1,seed); put(a[0],a[1],y1,...nn,techo,rx,0,seed); put(b[0],b[1],y1,...nn,techo,rx,0,seed); ch.ix.push(r,r+1,r+2); } }
  else { for(let i=0;i<n;i++) put(poly[i][0],poly[i][1],y1,...T,techo,rx,0,seed); for(let i=0;i<n;i++) ch.ix.push(q,q+1+i,q+1+(i+1)%n); }
}
const arbolesCiudad = [], estacionados = [], sendasM = { p:[], u:[], i:[], v:0 };
// La manzana se corta con una sola recta contra cada plaza vecina: queda la porción más grande que no la toca
function recortar(poly){ for(const p of PLACES){ if(p.abierto) continue; const c = poly[0], lim = (p.foot+.6)/U+3; if(Math.abs(c[0]-p.P[0]) > lim || Math.abs(c[1]-p.P[1]) > lim) continue; const total = Math.abs(superficie(poly)); let mejor = null, ma = 0; for(const [a,b,d] of p.recorte){ let lo = 1e9; for(const q of poly) lo = Math.min(lo,q[0]*a+q[1]*b); if(lo >= d-1e-6){ ma = total; mejor = poly; break; } const o = partir(poly,a,b,d)[0]; if(o.length < 3) continue; const s = Math.abs(superficie(o)); if(s > ma){ ma = s; mejor = o; } } if(!mejor || ma*U*U < .012) return null; poly = mejor; } return poly.filter((q,i) => { const z = poly[(i+1)%poly.length]; return Math.hypot(q[0]-z[0],q[1]-z[1]) > .008; }); }
// Ensancha el polígono e unidades (la vereda) y corta las esquinas en ochava
function ochavar(l,e,ch){ const o = [], n = l.length, esq = []; for(let i=0;i<n;i++){ const a = l[(i+n-1)%n], b = l[i], c = l[(i+1)%n], la = Math.hypot(b[0]-a[0],b[1]-a[1])||1e-6, lc = Math.hypot(c[0]-b[0],c[1]-b[1])||1e-6, u = [(b[0]-a[0])/la,(b[1]-a[1])/la], v = [(c[0]-b[0])/lc,(c[1]-b[1])/lc], cr = u[0]*v[1]-u[1]*v[0], co = u[0]*v[0]+u[1]*v[1]; esq[i] = cr > .55 && la > ch*3 && lc > ch*3; if(esq[i]) o.push([b[0]+u[1]*e-u[0]*ch,b[1]-u[0]*e-u[1]*ch],[b[0]+v[1]*e+v[0]*ch,b[1]-v[0]*e+v[1]*ch]); else { const k = e/Math.max(.35,1+co); o.push([b[0]+(u[1]+v[1])*k,b[1]-(u[0]+v[0])*k]); } } return { l:o, esq }; } const conteo = { manzanas:0, edificios:0 };
function manzana(poly,barrio,verde,prov=0){
  poly = recortar(poly); if(!poly || poly.length < 3) return; const c = centro(poly), s = escala(c[0],c[1]), th = Math.hypot(...c);
  const f = frameAt(c[0],c[1]), F = { ...f, o:f.n.clone().multiplyScalar(R) }, d = V3(), ch = trozo(c[0],c[1]);
  let loc = poly.map(p => { pToDir(p[0],p[1],d); const k = R/d.dot(f.n); return [d.dot(f.e)*k, -d.dot(f.s)*k]; }); if(superficie(loc) < 0) loc.reverse(); const ar = superficie(loc); if(ar < .004) return;
  const VE = clamp(.0031*s,.006,.026), CH = clamp(.0055*s,.012,.045), VO = ochavar(loc,VE,CH), vl = VO.l;
  const km2 = ar/(s*s), aP = (x,y) => { d.copy(F.o).addScaledVector(f.e,x).addScaledVector(f.s,-y).normalize(); return dirToP(d); };
  conteo.manzanas++;
  // vereda
  const grande = km2 > .055 && !prov, pintado = verde && km2 > .25, sc = rgb(verde ? '#7fb05c' : grande ? '#a2b87c' : prov ? '#c9c4b0' : '#cfc8ba'), tri = THREE.ShapeUtils.triangulateShape(vl.map(p => new THREE.Vector2(...p)),[]), b0 = ch.sv; for(const p of vl){ ch.sp.push(F.o.x+f.e.x*p[0]-f.s.x*p[1]+f.n.x*.018, F.o.y+f.e.y*p[0]-f.s.y*p[1]+f.n.y*.018, F.o.z+f.e.z*p[0]-f.s.z*p[1]+f.n.z*.018); ch.sc.push(sc.r,sc.g,sc.b); ch.sv++; } if(!pintado) for(const t of tri) ch.si.push(b0+t[0],b0+t[1],b0+t[2]);
  if(!LITE && !pintado && th < 46){ const cu = rgb('#a39d90'), n = vl.length, b1 = ch.sv; for(let i=0;i<n;i++) for(const h of [.018,.001]){ const p = vl[i]; ch.sp.push(F.o.x+f.e.x*p[0]-f.s.x*p[1]+f.n.x*h, F.o.y+f.e.y*p[0]-f.s.y*p[1]+f.n.y*h, F.o.z+f.e.z*p[0]-f.s.z*p[1]+f.n.z*h); ch.sc.push(cu.r,cu.g,cu.b); ch.sv++; } for(let i=0;i<n;i++){ const j = (i+1)%n, a = b1+i*2, b = b1+j*2; ch.si.push(a,a+1,b,b,a+1,b+1); } }   // cordón
  // sendas peatonales en las esquinas y autos estacionados contra el cordón
  if(!prov && th < (LITE ? 26 : 50)){ const n = loc.length, hg = .0085*s-VE; for(let i=0;i<n;i++){ const j = (i+1)%n, a = loc[i], b = loc[j], L = Math.hypot(b[0]-a[0],b[1]-a[1]); if(L < CH*2+.16) continue; const u = [(b[0]-a[0])/L,(b[1]-a[1])/L], w = [u[1],-u[0]], an = clamp(.0048*s,.012,.038);
      for(const [ok,t] of [[VO.esq[i],CH+.004],[VO.esq[j],L-CH-.004-an]]) if(ok && hg > .012){ const q0 = sendasM.v; for(const [q,k] of [[t,0],[t+an,0],[t,1],[t+an,1]]){ const r = VE+k*hg, x = a[0]+u[0]*q+w[0]*r, y = a[1]+u[1]*q+w[1]*r, h = .0064; sendasM.p.push(F.o.x+f.e.x*x-f.s.x*y+f.n.x*h, F.o.y+f.e.y*x-f.s.y*y+f.n.y*h, F.o.z+f.e.z*x-f.s.z*y+f.n.z*h); sendasM.u.push(k*Math.max(1,Math.round(hg/.0165)),(q-t)/an); } sendasM.i.push(q0,q0+2,q0+1,q0+1,q0+2,q0+3); sendasM.v += 4; }
      if(th < (LITE ? 15 : 36)){ const z = clamp(s/8,.42,1), paso = .115*z; for(let q=CH+an+.05*z;q<L-CH-an-.05*z;q+=paso){ if(rand() > (LITE ? .24 : .46)) continue; const r = VE+.0215*z, x = a[0]+u[0]*q+w[0]*r, y = a[1]+u[1]*q+w[1]*r, p = aP(x,y); if(OCUPA(p[0],p[1]) & 3 || AGUA(p[0],p[1]) > -.08) continue; estacionados.push([p[0],p[1],Math.atan2(u[1],u[0])+(rand() < .12 ? Math.PI : 0),z]); } } } }   // los parques enormes (la Reserva) ya están pintados en el suelo
  const rad = Math.sqrt(ar/Math.PI);
  if(verde || grande){ const n = Math.min(60,Math.round(ar*(verde ? 9 : 3.5))), bb = bbox(loc); for(let i=0;i<n;i++){ const x = lerp(bb[0],bb[2],rand()), y = lerp(bb[1],bb[3],rand()); if(pip(x,y,loc)){ const p = aP(x,y); if(!(OCUPA(p[0],p[1]) & 3)) arbolesCiudad.push([p[0],p[1],rand() < .14 ? 1 : 0,.55+rand()*.5]); } } if(verde) return; }
  const est = prov ? [.012,.09,.5,.24] : ESTILO[barrio?.n] || BAJO, esc = clamp(s/8.2,.46,1), madero = barrio?.n === 'Puerto Madero', boca = barrio?.n === 'La Boca', lotes = [];
  const base = achicar(ochavar(loc,0,CH*.8).l,1-Math.min(.12,.02*esc/rad)); lotear(base,(grande ? .3 : prov ? .1 : madero ? .2 : lerp(.045,.062,esc))*(LITE ? 2 : 1),lotes);
  const muchos = lotes.length > 7;
  for(const l of lotes){
    const m = centro(l), p = aP(m[0],m[1]), o = OCUPA(p[0],p[1]); if(o & 3) continue; if(l.some(q => { const w = aP(q[0],q[1]); return OCUPA(w[0],w[1]) & 3; })) continue;
    if(muchos && !grande){ let borde = false; for(let i=0;i<l.length && !borde;i++){ const a = l[i], b = l[(i+1)%l.length], x = (a[0]+b[0])/2, y = (a[1]+b[1])/2; for(let j=0;j<base.length;j++){ const g = base[j], h = base[(j+1)%base.length]; if(segD2(x,y,g[0],g[1],h[0],h[1]) < 1e-5){ borde = true; break; } } } if(!borde){ if(rand() < .3) arbolesCiudad.push([p[0],p[1],0,.42*esc+.1]); continue; } }   // pulmón de manzana
    if(grande && rand() < .72) continue; if(prov && rand() < prov*.35) { if(rand() < .3) arbolesCiudad.push([p[0],p[1],0,.6]); continue; }
    const av = o & 4 ? 1 : 0, r = rand(), seed = Math.floor(rand()*3200)/32, pt = est[0]*(1+av*1.1), pm = est[1]*(1+av*.7); let h, tipo; if(r < pt){ h = est[2]*(.6+rand()*.7); tipo = 2; } else if(r < pt+pm){ h = est[3]*(.65+rand()*.6); tipo = 1; } else { h = .085+rand()*.075; tipo = 0; } h *= esc; if(grande){ h = (.09+rand()*.07)*esc; tipo = 0; }
    { const c = techoCerca(p[0],p[1]); if(h > c){ h = c*(.8+rand()*.2); if(h < .3) tipo = 1; } }
    const vid = madero ? .8 : tipo === 2 && rand() < .3 ? .7 : 0, muro = rgb(vid ? VIDRIO[rand()*4|0] : boca && rand() < .4 ? BOCA[rand()*7|0] : MUROS[rand()*MUROS.length|0]), techo = rgb(tipo === 0 ? TECHOS[rand()*TECHOS.length|0] : ['#b9b2a4','#a8a297','#c6bfb1','#9f9a92'][rand()*4|0]), q = achicar(l,.965,m);
    conteo.edificios++;
    if(tipo === 2 && h > .55){ prisma(ch,F,q,0,h*.42,muro,techo,seed,0,vid); prisma(ch,F,achicar(q,.74,m),h*.42,h,muro,techo,seed+1,0,vid); }
    else prisma(ch,F,q,0,h,muro,techo,seed,tipo === 0 && l.length < 6 && rand() < (prov ? .75 : .42) ? .045*esc : 0,vid);
    if(tipo && s > 4.6 && rand() < .5) prisma(ch,F,achicar(q,.26,[m[0]+.01,m[1]]),h,h+.045,rgb('#d8d2c6'),rgb('#c4beb3'),-1);   // sala de máquinas y tanque
  }
}
function buildCity(){
  for(const m of GEO.manzanas) manzana(m.l,BARRIOS[m.t >> 1],m.t & 1);
  /* Gran Buenos Aires: damero propio de cada partido, orientado como sus avenidas */
  const puntas = CALLES.filter(c => c.k > 2);
  for(const P of PARTIDOS){ let cx = 0, cy = 0; for(const c of puntas) for(let i=1;i<c.l.length;i++){ const a = c.l[i-1], b = c.l[i]; if(a[0]<P.b[0]||a[0]>P.b[2]||a[1]<P.b[1]||a[1]>P.b[3]) continue; const [ax,ay] = pToKm(...a), [bx,by] = pToKm(...b), l = Math.hypot(bx-ax,by-ay), t = Math.atan2(by-ay,bx-ax)*4; cx += Math.cos(t)*l; cy += Math.sin(t)*l; }
    const ang = cx||cy ? Math.atan2(cy,cx)/4 : hash(P.i,3), ca = Math.cos(ang), sa = Math.sin(ang), rk = P.r.map(p => pToKm(...p)), bk = bbox(rk), mk = centro(rk), d0 = Math.hypot(...mk); if(d0 > 48) continue;
    const st = clamp((LITE ? .62 : .5)/escala(...kmToP(...mk)),.13,.6), ext = Math.hypot(bk[2]-bk[0],bk[3]-bk[1])/2;
    for(let i=-ext;i<ext;i+=st) for(let j=-ext;j<ext;j+=st){ const X = mk[0]+i*ca-j*sa, Y = mk[1]+i*sa+j*ca, d = Math.hypot(X,Y); if(d > 34 || !pip(X,Y,rk)) continue; const den = 1-smooth(13,33,d)*.9; if(vnoise(X*.45+9,Y*.45)*.6+rand()*.55 > den+.12) continue; const [px,py] = kmToP(X,Y); if(AGUA(px,py) > -.35 || OCUPA(px,py) & 3 || enDelta(px,py) || dentro(BARRIOS,px,py)) continue;
      const h = st*.42, q = [[-h,-h],[h,-h],[h,h],[-h,h]].map(([a,b]) => kmToP(X+a*ca-b*sa,Y+a*sa+b*ca)); if(q.some(w => dentro(BARRIOS,...w))) continue; manzana(q,null,rand() < .07 ? 1 : 0,1-den+.12); } }
  /* Ciudades lejanas: casitas alrededor de La Plata, Luján, Tigre y Colonia */
  for(const [la,lo,rk,a,st] of [[-34.921,-57.955,9,.82,.85],[-34.432,-58.572,2.6,.6,.24],[-34.4655,-57.842,1.75,.16,.2],[-34.451,-57.826,1.6,.5,.26],[-34.440,-57.868,1.2,.9,.24],[-34.888,-58.02,2.2,.82,.7]]){ const [cx,cy] = toKm(la,lo), ca = Math.cos(a), sa = Math.sin(a);
    for(let i=-rk;i<=rk;i+=st) for(let j=-rk;j<=rk;j+=st){ if(Math.hypot(i,j) > rk*(.75+rand()*.3)) continue; const X = cx+i*ca-j*sa, Y = cy+i*sa+j*ca, h = st*.41, [px,py] = kmToP(X,Y); if(AGUA(px,py) > -.2 || OCUPA(px,py) & 3 || enDelta(px,py) || enPlaza(px,py,.3)) continue; manzana([[-h,-h],[h,-h],[h,h],[-h,h]].map(([a,b]) => kmToP(X+a*ca-b*sa,Y+a*sa+b*ca)),null,rand() < .08 ? 1 : 0,.05); } }
  { const p = PLACES.find(q => q.id === 'lujan'), st = .62, h = st*.41;   // Luján: el pueblo se arma alrededor de la Basílica, a la escala de la maqueta
    for(let i=-9;i<=9;i++) for(let j=-9;j<=9;j++){ const x = i*st, y = j*st; if(Math.hypot(x,y) > 5.2*(.7+rand()*.35)) continue; const c = aPlano(p,[x,y]); if(OCUPA(...c) & 3 || enPlaza(...c,.36)) continue; manzana([[-h,-h],[h,-h],[h,h],[-h,h]].map(([a,b]) => aPlano(p,[x+a,y+b])),null,rand() < .08 ? 1 : 0,.05); } }
  /* Mallas */
  buildingMat = new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.86, envMapIntensity:.5 }); 
  // Ventanas, medianeras y sombra de contacto se dibujan en el shader: detalle de cerca sin costo de lejos
  buildingMat.onBeforeCompile = s => { Object.assign(s.uniforms,{ uNoche }); s.vertexShader = s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 fac; attribute float vid; varying vec3 vF; varying float vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvF = fac; vG = vid;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNoche; varying vec3 vF; varying float vG; float lejos = 0.; float h2(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); } float vent = 0., prend = 0.;')
     .replace('#include <color_fragment>',`#include <color_fragment>
      float sz = floor(vF.z*32.+.5)/32.; if(vF.x > -1. && sz >= 0.){ vec2 q = vec2(vF.x/.052, vF.y/.05), id = floor(q), f = fract(q); vec2 w = fwidth(q); float lod = 1.-smoothstep(.35,.95,max(w.x,w.y)); lejos = 1.-lod;
        vec2 a = smoothstep(vec2(.2,.22)-w,vec2(.2,.22)+w,f)*(1.-smoothstep(vec2(.8,.78)-w,vec2(.8,.78)+w,f)); vent = mix(.34,a.x*a.y,lod); vent = mix(vent, mix(.8,(1.-smoothstep(.86-w.y,.86+w.y,f.y))*(1.-smoothstep(.93-w.x,.93+w.x,f.x)),lod), vG);
        prend = mix(.3, step(.56,h2(id+sz*7.)), lod)*vent; float col = h2(vec2(id.x,floor(sz*3.))), balc = lod*(1.-vG)*step(.55,fract(sz*1.7))*step(.5,col); vec3 muro = diffuseColor.rgb;
        muro *= 1.-lod*.16*(1.-smoothstep(.0,.10+w.y,f.y))*(1.-vG); muro *= 1.+lod*.07*smoothstep(.86,.94,f.y);
        vec3 vidrio = mix(mix(vec3(.13,.17,.22),vec3(.30,.36,.42),h2(id*1.7+sz)*.7), vec3(.34,.46,.56)*(.85+.3*h2(id+sz)), vG); diffuseColor.rgb = mix(muro, vidrio, vent*mix(.78,.62,vG));
        float ba = balc*step(.06,f.y)*(1.-smoothstep(.34,.36+w.y,f.y)); diffuseColor.rgb = mix(diffuseColor.rgb, muro*1.12, ba*.85); diffuseColor.rgb *= 1.-balc*.35*smoothstep(.34,.38,f.y)*(1.-smoothstep(.38,.5,f.y));
        if(id.y < .5 && vG < .5){ float tk = fract(sz*5.3), lo = step(.35,tk)*lod; vec3 ne = h2(vec2(floor(q.x/3.),sz)) < .3 ? vec3(.62,.2,.16) : h2(vec2(floor(q.x/3.),sz)) < .55 ? vec3(.14,.3,.4) : vec3(.2,.32,.22); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.16,.18,.21),ne,step(.72,f.y)), lo*.8); prend *= 1.-lo*.0; } }
      else if(vF.x < -1.){ float b = vF.y, fw = fwidth(b)+.001; if(vF.x > -14.){ diffuseColor.rgb *= mix(1.16,.9,smoothstep(.13-fw,.13+fw,b)); diffuseColor.rgb *= 1.-.28*smoothstep(.13,.14,b)*(1.-smoothstep(.14,.3,b)); diffuseColor.rgb *= .94+.12*fract(sz*3.1); } else { float ro = smoothstep(.3,.0,fw*9.); diffuseColor.rgb *= 1.-ro*.13*step(.6,fract(b*9.)); diffuseColor.rgb *= .92+.16*fract(sz*2.3); } }
      diffuseColor.rgb *= vF.x > -1. ? mix(.5,1.,smoothstep(0.,.2,vF.y)) : 1.;`)
     .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n totalEmissiveRadiance += mix(vec3(1.,.62,.26),vec3(.85,.9,1.),step(.86,h2(floor(vF.xx*9.)+floor(vF.z*32.+.5)/32.)))*prend*uNoche*mix(1.15,2.3,lejos) + diffuseColor.rgb*vec3(1.,.72,.45)*uNoche*.05;`); };
  const slabMat = nocturno(new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.95, envMapIntensity:.35, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1 }),.13);
  for(const c of chunks.values()){ if(c.v){ const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(c.p,3)); g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(c.n),4,true)); const cu = new Uint8Array(c.c), col = new Uint8Array(c.v*4), vd = new Uint8Array(c.v*4); for(let i=0;i<c.v;i++){ col[i*4] = cu[i*4]; col[i*4+1] = cu[i*4+1]; col[i*4+2] = cu[i*4+2]; col[i*4+3] = 255; vd[i*4] = cu[i*4+3]; } const vb = new THREE.InterleavedBuffer(vd,4); g.setAttribute('color',new THREE.BufferAttribute(col,4,true)); g.setAttribute('vid',new THREE.InterleavedBufferAttribute(vb,1,0,true)); g.setAttribute('fac',new THREE.Float32BufferAttribute(c.f,3)); g.setIndex(c.ix); const m = new THREE.Mesh(g,buildingMat); m.castShadow = m.receiveShadow = true; world.add(m); apagable(m,2.6); }
    if(c.sv){ const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(c.sp,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(c.sc,3)); g.setIndex(c.si); g.computeVertexNormals(); const m = new THREE.Mesh(g,slabMat); m.receiveShadow = true; world.add(m); apagable(m,.05); } c.p = c.n = c.c = c.f = c.ix = c.sp = c.sc = c.si = null; }
}
