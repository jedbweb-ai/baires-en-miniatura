/* ==========================================================================
   Lugares sobre el planeta: medir, acomodar y plantar
   ========================================================================== */
const MS = 1.2;   // escala de los monumentos respecto de la ciudad
const YAW = { S:0, E:Math.PI/2, N:Math.PI, W:-Math.PI/2 };
for(const id of ['aeroparque','ezeiza','hipodromo','reserva','laplata','lujan','gonnet','colonia','tigre']) PLACES.find(p => p.id === id).base = '#a3bf78';
for(const p of PLACES){ p.ms = p.ms || MS; p.foot *= p.ms; p.top *= p.ms; p.p0 = llToP(...(p.at || p.ll)); p.P = [...p.p0]; p.on ||= []; }
const distU = (p,x,y) => Math.hypot(x-p.P[0],y-p.P[1])*U;
(function acomodar(){   // que no se pisen entre sí, ni tapen la 9 de Julio, ni caigan al agua
  const ejes = [[NUEVE,.42,'9julio'],...['Av. Corrientes','Av. de Mayo','Av. del Libertador','Av. Rivadavia'].flatMap(n => calle(n).slice(0,2).map(c => [c.l,.1,n]))];
  const rieles = GEO.vias.map(v => [v.l,.12,'via']); for(const id of ['retiro','constitucion','barriochino','lujan','laplata','gonnet','avellaneda']) PLACES.find(p => p.id === id).on.push('via');
  for(let it=0; it<260; it++){ const res = it < 170 ? .04 : 0;
    for(let i=0;i<PLACES.length;i++) for(let j=i+1;j<PLACES.length;j++){ const a = PLACES[i], b = PLACES[j]; if(a.fijo && b.fijo) continue; let dx = b.P[0]-a.P[0], dy = b.P[1]-a.P[1]; const d = Math.hypot(dx,dy)*U || 1e-6, need = a.foot+b.foot+.18; if(d >= need) continue;
      const k = (need-d)/U*.7; dx /= d/U; dy /= d/U; const wa = a.fijo ? 0 : b.fijo ? 1 : .5, wb = 1-wa; a.P[0] -= dx*k*wa; a.P[1] -= dy*k*wa; b.P[0] += dx*k*wb; b.P[1] += dy*k*wb; }
    for(const p of PLACES){ if(p.fijo) continue;
      for(const [l,hw,id] of it%5 ? ejes : [...ejes,...rieles]){ if(p.on.includes(id)) continue; const { d, i } = polyDist(l,p.P[0],p.P[1]), need = (p.foot*.92+hw)/U; if(d >= need) continue; const a = l[i], b = l[i+1]; let nx = -(b[1]-a[1]), ny = b[0]-a[0]; const q = Math.hypot(nx,ny)||1; nx /= q; ny /= q; p.lado ||= {}; const cl = id+(id === 'via' ? rieles.findIndex(r => r[0] === l) : ''), lado = p.lado[cl] ??= Math.sign((p.p0[0]-a[0])*nx+(p.p0[1]-a[1])*ny)||1; const ahora = Math.sign((p.P[0]-a[0])*nx+(p.P[1]-a[1])*ny)||1, g = ahora === lado ? need-d : need+d; p.P[0] += nx*lado*g*.7; p.P[1] += ny*lado*g*.7; }
      if(!p.agua){ const sd = AGUA(...p.P), need = p.foot+.12; if(sd > -need){ const e = .4, gx = AGUA(p.P[0]+e,p.P[1])-AGUA(p.P[0]-e,p.P[1]), gy = AGUA(p.P[0],p.P[1]+e)-AGUA(p.P[0],p.P[1]-e), q = Math.hypot(gx,gy)||1; p.P[0] -= gx/q*(sd+need)/U*.6; p.P[1] -= gy/q*(sd+need)/U*.6; } }
      p.P[0] += (p.p0[0]-p.P[0])*res; p.P[1] += (p.p0[1]-p.P[1])*res; } }
})();
const hitBoxes = [];
const ringMark = new THREE.Mesh(new THREE.RingGeometry(1,1.05,72),new THREE.MeshBasicMaterial({ color:'#f2b134', transparent:true, opacity:.9, depthWrite:false, side:THREE.DoubleSide })); ringMark.visible = false; world.add(ringMark);
const PLM = {}, plazaMat = c => PLM[c] || (PLM[c] = nocturno(new THREE.MeshStandardMaterial({ color:c, roughness:.9, envMapIntensity:.4 }),.16));
function placeMonuments(){
  PLACES.forEach((p,i) => { p.idx = i; const f = frameAt(...p.P); p.f = f; const g = mergeStatic(build[p.id]()); p.yaw = p.giro ?? YAW[p.face]; g.userData.place = p;
    g.position.copy(f.n).multiplyScalar(R); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.e,f.n,f.s)); g.rotateY(p.yaw); g.scale.setScalar(p.ms); world.add(g); p.obj = g;
    if(!p.abierto){ const pr = p.foot/p.ms+.1, plaza = new THREE.Mesh(Cy(pr,pr+.03,.03,44),plazaMat(p.base || '#e4ded2')); plaza.position.y = .008; plaza.receiveShadow = true; g.add(plaza); }
    const h = Math.max(1,p.top)/p.ms, w = p.foot*1.8/p.ms, hb = new THREE.Mesh(B(w,h,w),new THREE.MeshBasicMaterial({ visible:false })); hb.position.y = h/2; hb.userData.place = p; g.add(hb); hitBoxes.push(hb);
    p.anchor = f.n.clone().multiplyScalar(R+p.top+.35); });
}

/* ==========================================================================
   Avenidas, autopistas, vías y nombres pintados en el asfalto
   ========================================================================== */
const CORR = (() => { const l = calle('Av. Corrientes')[0].l.map(p => pToKm(...p)); if(l[0][0] < l[l.length-1][0]) l.reverse(); const d = []; for(let i=1;i<l.length;i++){ const a = l[i-1], b = l[i], n = Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.02); for(let k=0;k<n;k++) d.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]); } return { l:d.filter(p => p[0] < -.135 && p[0] > -1.05).map(p => kmToP(...p)), w:1.24 }; })();
const ELEV = /25 de Mayo|Perito Moreno|Illia|Frondizi|La Plata/;
const nuevoAcc = () => ({ p:[], u:[], i:[], v:0 });
function cinta(a,pts,ancho,alto,uEsc=0,flip=0){ const D = pts.map(p => pToDir(p[0],p[1])), t = V3(), s = V3(), q = V3(); let acc = 0;
  for(let i=0;i<D.length;i++){ t.subVectors(D[Math.min(i+1,D.length-1)],D[Math.max(i-1,0)]); s.crossVectors(t,D[i]).normalize(); if(i) acc += D[i].distanceTo(D[i-1])*R; const w = typeof ancho === 'function' ? ancho(pts[i],i) : ancho, h = typeof alto === 'function' ? alto(pts[i],i) : alto;
    for(const k of [-1,1]){ q.copy(D[i]).multiplyScalar(R).addScaledVector(s,k*w/2).normalize().multiplyScalar(R+h); a.p.push(q.x,q.y,q.z); a.u.push(flip ? (k+1)/2 : (1-k)/2, uEsc ? acc/uEsc : 0); }
    if(i){ const k = a.v+i*2; a.i.push(k-2,k-1,k, k-1,k+1,k); } } a.v += D.length*2; return acc; }
function malla(a,mat,cast=false){ if(!a.v) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(a.u,2)); g.setIndex(a.i); g.computeVertexNormals(); const m = new THREE.Mesh(g,mat); m.receiveShadow = true; m.castShadow = cast; world.add(m); return m; }
function lienzo(w,h,f,rep=true){ const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); if(rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const texAv = () => lienzo(128,128,x => { x.fillStyle = '#62666e'; x.fillRect(0,0,128,128); x.fillStyle = '#d2ccbf'; x.fillRect(0,0,5,128); x.fillRect(123,0,5,128); x.fillStyle = '#e9e4d6'; x.fillRect(61,0,2,128); x.fillRect(65,0,2,128); for(const l of [34,93]) for(let y=0;y<128;y+=32) x.fillRect(l,y,2,15); });
const texAu = () => lienzo(128,128,x => { x.fillStyle = '#777a80'; x.fillRect(0,0,128,128); x.fillStyle = '#c4c2bb'; x.fillRect(0,0,6,128); x.fillRect(122,0,6,128); x.fillRect(59,0,10,128); x.fillStyle = '#f0ece0'; for(const l of [24,42,84,102]) for(let y=0;y<128;y+=42) x.fillRect(l,y,2,20); });
const texNueve = () => lienzo(512,128,x => { x.fillStyle = '#5e626a'; x.fillRect(0,0,512,128); const v = (a,b,c) => { x.fillStyle = c; x.fillRect(a,0,b-a,128); }; v(0,10,'#d9d3c6'); v(502,512,'#d9d3c6'); v(72,98,'#7fae5c'); v(414,440,'#7fae5c'); v(68,72,'#cfc8b8'); v(98,102,'#cfc8b8'); v(410,414,'#cfc8b8'); v(440,444,'#cfc8b8'); v(212,226,'#8a5f58'); v(226,250,'#8a5f58'); v(262,300,'#8a5f58'); v(250,262,'#7fae5c'); v(209,212,'#e8e2d4'); v(300,303,'#e8e2d4');
  x.fillStyle = '#f2efe6'; for(const l of [28,48,122,142,163,186,324,346,368,390,464,484]) for(let y=0;y<128;y+=32) x.fillRect(l,y,2.4,15); });
const texVia = () => lienzo(64,64,x => { x.fillStyle = '#8b8371'; x.fillRect(0,0,64,64); x.fillStyle = '#6b5b4a'; for(let y=0;y<64;y+=8) x.fillRect(8,y,48,4); x.fillStyle = '#c3c7cc'; for(const l of [14,24,38,48]) x.fillRect(l,0,2.5,64); });
let roadMats = [], lampMat = null, nombreMat = null;
const CONVIA = [];   // recorridos disponibles para autos
function buildStreets(){
  const A = nuevoAcc(), Au = nuevoAcc(), Ni = nuevoAcc(), Vi = nuevoAcc(), Ri = nuevoAcc(), Ro = nuevoAcc(), La = nuevoAcc(), pilares = []; let id = 0;
  const cortes = PLACES.filter(p => !p.abierto);
  for(const c of CALLES){ if(c.k === 9) c.d = c.l; else c.d = denso(c.l,1); const el = c.k === 2 && ELEV.test(c.n); let t = []; const trozos = [];
    for(const q of c.d){ const n = !el && cortes.some(p => distU(p,q[0],q[1]) < p.foot*.98); if(n || (AGUA(q[0],q[1]) > .1 && !el)){ if(t.length > 1) trozos.push(t); t = []; } else t.push(q); } if(t.length > 1) trozos.push(t);
    for(const l of trozos){ const s = escala(...l[l.length>>1]), w = q => anchoCalle(c,escala(...q)), z = .021+(id++%9)*.0009, L = []; let acc = 0; L.push(0); for(let i=1;i<l.length;i++) L.push(acc += Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1])*U);
      const alt = el ? (q,i) => z+clamp(.24*s/7,.1,.26)*smooth(0,1.1,Math.min(L[i],acc-L[i])) : z; cinta(c.k === 9 ? Ni : c.k === 2 || c.k === 4 ? Au : A,l,w,alt,c.k === 9 ? 1.5 : .55);
      if(el){ cinta(La,l,q => w(q)+.012,(q,i) => alt(q,i)-.03); let nx = .3; for(let i=1;i<l.length;i++) while(L[i] > nx){ const k = (nx-L[i-1])/(L[i]-L[i-1]), q = [lerp(l[i-1][0],l[i][0],k),lerp(l[i-1][1],l[i][1],k)], h = alt(q,i)-.03; if(h > .07) pilares.push([q,h]); nx += .42; } }
      if(acc > 1.2) CONVIA.push({ c, l, w:w(l[l.length>>1]), alt, L, len:acc, esc:clamp(s/8,.42,1), th:Math.hypot(...l[l.length>>1]) }); } }
  for(const v of GEO.vias){ v.d = denso(v.l,1).filter(q => !cortes.some(p => distU(p,q[0],q[1]) < p.foot*.9) || true); cinta(Vi,v.d,q => clamp(.02*escala(...q),.08,.15),.024,.12); }
  cinta(Ri,RIACH,.56,.022); cinta(Ro,RIACH,.42,.034); for(const [w,l] of RIOS){ cinta(Ri,l,w+.12,.022); cinta(Ro,l,w,.034); }
  const po = (f,o) => new THREE.MeshStandardMaterial({ roughness:.9, envMapIntensity:.3, polygonOffset:true, polygonOffsetFactor:f, polygonOffsetUnits:f, ...o });
  const noc = t => { const m = po(-2,{ map:t, emissive:'#ff9d3c', emissiveMap:t, emissiveIntensity:0 }); roadMats.push(m); return m; };
  malla(A,noc(texAv())); malla(Au,noc(texAu()),true); malla(Ni,noc(texNueve())); malla(Vi,po(-2,{ map:texVia() })); malla(Ri,po(-2,{ color:'#a89d86' })); malla(Ro,po(-3,{ color:'#6f918b', roughness:.3 })); malla(La,po(0,{ color:'#aaa69c', side:THREE.DoubleSide }),true);
  const pg = Cy(.018,.022,1,5); pg.translate(0,.5,0); instancias(pg,M('#b4b0a5'),pilares.map(([q,h]) => [q[0],q[1],1,h,1]),true);
  /* Nombres: cada avenida lleva el suyo pintado sobre la calzada */
  const largos = new Map(); for(const v of CONVIA) if(v.c.n && (v.c.k === 1 || v.c.k === 9 || v.c.k === 2)) largos.set(v.c.n,(largos.get(v.c.n)||0)+v.len); const nombres = [...largos].sort((a,b) => b[1]-a[1]).slice(0,LITE ? 30 : 62).map(e => e[0]);
  for(const n of ['Av. 9 de Julio','Av. de Mayo','Av. Callao','Diagonal Norte','Av. Paseo Colón','Av. Leandro N. Alem']) if(largos.has(n) && !nombres.includes(n)) nombres.push(n);
  const H = 42, cols = 3, filas = Math.ceil(nombres.length/cols), ancho = [], tn = lienzo(2048,H*filas,x => { x.font = `600 ${H*.72}px Manrope, system-ui, sans-serif`; x.textBaseline = 'middle'; x.fillStyle = '#fff'; nombres.forEach((n,i) => { const s = n.toUpperCase(); ancho[i] = Math.min(670,x.measureText(s).width); x.fillText(s,(i%cols)*682+4,(Math.floor(i/cols)+.53)*H,670); }); },false), No = nuevoAcc();
  for(const v of CONVIA){ const i = nombres.indexOf(v.c.n); if(i < 0) continue; const h = v.c.k === 9 ? .19 : Math.min(.1,v.w*.62), W = ancho[i]/H*h/.98, col = (i%cols)*682+4, u0 = (col-2)/2048, u1 = (col+ancho[i]+2)/2048, v1 = 1-Math.floor(i/cols)/filas, v0 = v1-1/filas; if(v.len < W+.6) continue; const P = v.l, en = s => { let a = 1; while(a < v.L.length-1 && v.L[a] < s) a++; const k = (s-v.L[a-1])/((v.L[a]-v.L[a-1])||1); return [lerp(P[a-1][0],P[a][0],k),lerp(P[a-1][1],P[a][1],k)]; };
    for(let s=Math.min(1.4,(v.len-W)/2); s+W<v.len-.2; s+=W+5.2){ const n = 7, pts = []; for(let k=0;k<=n;k++) pts.push(en(s+W*k/n)); const inv = pts[n][0] < pts[0][0]-.05*Math.abs(pts[n][1]-pts[0][1]); if(inv) pts.reverse(); const b = No.u.length/2, al = (typeof v.alt === 'function' ? v.alt(pts[3],Math.min(v.L.length-1,v.L.findIndex(z => z > s+W/2))) : v.alt)+.006; cinta(No,pts,h,al); for(let k=0;k<=n;k++) for(let j=0;j<2;j++){ No.u[(b+k*2+j)*2] = lerp(u0,u1,k/n); No.u[(b+k*2+j)*2+1] = j ? v0 : v1; } } }
  nombreMat = new THREE.MeshBasicMaterial({ map:tn, transparent:true, opacity:.9, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-5, polygonOffsetUnits:-5, toneMapped:false }); const nm = malla(No,nombreMat); if(nm) nm.receiveShadow = false;
  /* Veredas: jacarandás y tipas, y faroles que se encienden de noche */
  const far = []; for(const v of CONVIA){ if(v.c.k !== 1 && v.c.k !== 9) continue; if(v.th > 72) continue; const jac = /9 de Julio|Alcorta|Pellegrini|Libertador|Mayo|Belgrano|Melián/.test(v.c.n) ? .85 : hash(v.c.n.length,v.c.n.charCodeAt(5)) < .3 ? .6 : .1, off = v.c.k === 9 ? [v.w*.17,v.w*.52] : [v.w/2+.035], st = (v.c.k === 9 ? .3 : .42)*(LITE ? 1.8 : 1); let nx = .25; for(let i=1;i<v.l.length;i++) while(v.L[i] > nx){ const k = (nx-v.L[i-1])/(v.L[i]-v.L[i-1]), a = v.l[i-1], b = v.l[i], q = [lerp(a[0],b[0],k),lerp(a[1],b[1],k)], l = Math.hypot(b[0]-a[0],b[1]-a[1])||1, X = -(b[1]-a[1])/l, Y = (b[0]-a[0])/l; if(!(v.c.n === 'Av. Corrientes' && q[0] < -1.2 && q[0] > -13.5)) for(const o of off) for(const s of [-1,1]) arbolesCiudad.push([q[0]+X*o/U*s,q[1]+Y*o/U*s,rand() < jac ? 1 : 0,(v.c.k === 9 ? .62 : .5)*lerp(.65,1,v.esc)*(.85+rand()*.3)]); if(v.th < 45){ const o = (v.w/2-.012)/U; far.push([q[0]+X*o,q[1]+Y*o,.8,.8,.8],[q[0]-X*o,q[1]-Y*o,.8,.8,.8]); } nx += st; } }
  const post = Cy(.005,.007,.14,4); post.translate(0,.07,0); const bulb = new THREE.SphereGeometry(.02,6,4); bulb.translate(0,.145,0); lampMat = new THREE.MeshStandardMaterial({ color:'#5b5f66', emissive:'#ffd38a', emissiveIntensity:0, roughness:.6 }); instancias(mergeGeometries([post.toNonIndexed(),bulb.toNonIndexed()]),lampMat,far);
}
// Muchas copias de una misma pieza apoyadas en el planeta: [px,py,ancho,alto,prof,color?,giro?]
function instancias(geo,mat,list,sombra=false){ const im = new THREE.InstancedMesh(geo,mat,Math.max(1,list.length)), m = new THREE.Matrix4(), q = new THREE.Quaternion(), qy = new THREE.Quaternion(), b = new THREE.Matrix4(), Y = V3(0,1,0), c = new THREE.Color(); im.count = list.length;
  list.forEach((o,i) => { const f = frameAt(o[0],o[1]); q.setFromRotationMatrix(b.makeBasis(f.e,f.n,f.s)); if(o[6]) q.multiply(qy.setFromAxisAngle(Y,o[6])); im.setMatrixAt(i,m.compose(f.n.multiplyScalar(R),q,V3(o[2],o[3],o[4]))); if(o[5]) im.setColorAt(i,c.set(o[5])); }); im.castShadow = sombra; im.receiveShadow = sombra; im.frustumCulled = false; world.add(im); return im; }
function buildTrees(){
  // relleno de los parques reales
  for(const v of GEO.verdes){ const b = bbox(v.l), n = Math.round(Math.abs(superficie(v.l))*U*U*(LITE ? 5 : 11)); for(let i=0;i<Math.min(n,LITE ? 160 : 420);i++){ const x = lerp(b[0],b[2],rand()), y = lerp(b[1],b[3],rand()); if(pip(x,y,v.l) && !(OCUPA(x,y) & 3)) arbolesCiudad.push([x,y,rand() < .16 ? 1 : 0,.55+rand()*.55]); } }
  // montes en el campo y sauces en el Delta
  for(let i=0;i<(LITE ? 500 : 1500);i++){ const a = rand()*7, t = 88+rand()*80, x = Math.cos(a)*t, y = Math.sin(a)*t, sd = AGUA(x,y); if(sd > -.4 || vnoise(x*.12,y*.12) < .42) continue; for(let k=0;k<3;k++) arbolesCiudad.push([x+(rand()-.5)*.8,y+(rand()-.5)*.8,0,.5+rand()*.45]); }
  for(let i=0;i<(LITE ? 200 : 520);i++){ const [x,y] = llToP(-34.22-rand()*.19,-58.38-rand()*.3); if(AGUA(x,y) < -.2 && !RIOS.some(([w,l]) => polyDist(l,x,y).d*U < w*.7)) arbolesCiudad.push([x,y,0,.5+rand()*.45]); }
  const verdes = ['#5f9a45','#6fa84f','#4f8a3f','#7bb35a','#689f48'], jac = ['#9a7fd0','#a78bdc','#8f74c6'], T = arbolesCiudad.filter(a => !PLACES.some(p => !p.abierto && Math.abs(p.P[0]-a[0]) < 6 && distU(p,a[0],a[1]) < p.foot+.1));
  const cg = new THREE.IcosahedronGeometry(.13,0); cg.translate(0,.2,0); const tg = Cy(.016,.022,.13,4); tg.translate(0,.065,0); const pinta = (g,a) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, c = new Float32Array(n*3); for(let i=0;i<n;i++) c.set(a,i*3); g.setAttribute('color',new THREE.BufferAttribute(c,3)); return g; };
  const geo = mergeGeometries([pinta(cg,[1,1,1]),pinta(tg,[.5,.3,.26])]); instancias(geo,new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.9, flatShading:true, envMapIntensity:.4 }),T.map(([x,y,j,s],i) => [x,y,s,s*(.92+hash(i,5)*.25),s,j ? jac[i%3] : verdes[i%5],hash(i,8)*6]),true); conteo.arboles = T.length; arbolesCiudad.length = 0;
}

/* ==========================================================================
   Avenida Corrientes: la calle que nunca duerme
   ========================================================================== */
const neones = []; let corrMat = null;
function buildCorrientes(){
  const TEA = ['OPERA','GRAN REX','PIZZERÍA','TEATRO APOLO','LIBROS','METROPOLITAN','BROADWAY','CAFÉ','LOLA MEMBRIVES','PIZZA AL CORTE','SAN MARTÍN','LIBRERÍA','ASTRAL','MULTITEATRO','TANGO','CINE LORCA','EMPANADAS','LIBROS USADOS','PREMIER','CONFITERÍA'], NE = ['#ff2d3d','#ffb300','#12b4ff','#ff6a13','#35e06a','#ff2fc0'];
  const l = CORR.l, L = [0]; for(let i=1;i<l.length;i++) L.push(L[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1])*U); const largo = L[L.length-1], en = s => { let a = 1; while(a < L.length-1 && L[a] < s) a++; const k = (s-L[a-1])/(L[a]-L[a-1]); return [lerp(l[a-1][0],l[a][0],k),lerp(l[a-1][1],l[a][1],k)]; };
  const H = 64, tex = lienzo(1024,H*TEA.length,x => { x.fillStyle = '#17121a'; x.fillRect(0,0,1024,H*TEA.length); x.textAlign = 'center'; x.textBaseline = 'middle'; TEA.forEach((t,i) => { const y = i*H; x.fillStyle = '#241a24'; x.fillRect(4,y+4,1016,H-8); x.fillStyle = '#ffd98a'; for(let k=0;k<43;k++){ x.beginPath(); x.arc(14+k*23.7,y+9,3,0,7); x.arc(14+k*23.7,y+H-9,3,0,7); x.fill(); } x.font = "700 40px 'Young Serif', Georgia, serif"; x.fillStyle = NE[i%6]; x.shadowColor = NE[i%6]; x.shadowBlur = 12; x.fillText(t,512,y+H/2+2,960); x.shadowBlur = 0; }); },false);
  corrMat = new THREE.MeshStandardMaterial({ map:tex, emissive:'#ffffff', emissiveMap:tex, emissiveIntensity:.55, roughness:.5 });
  const g = new THREE.Group(), carteles = [], FA = ['#e9dcc4','#d9c3a0','#efe6d6','#c9a98a','#dfe3e6','#e7cdb6','#cdbfa9'], dk = M('#2b2730'), wh = M('#f3ead8'); let i = 0; const r = rng(91);
  for(const lado of [1,-1]) for(let s=.12;s<largo-.4;){ const w = .4+r()*.16, d = .3, h = .3+r()*.26, q = en(s+w/2), a = en(s), b = en(Math.min(largo,s+w)); s += w+.012; if(PLACES.some(p => !p.abierto && distU(p,...q) < p.foot+.32)) continue;
    const f = frameAt(...q), t = pToDir(...b).sub(pToDir(...a)); t.addScaledVector(f.n,-t.dot(f.n)).normalize(); const z = V3().crossVectors(t,f.n).multiplyScalar(lado), X = V3().crossVectors(f.n,z), o = new THREE.Group(); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,f.n,z)); o.position.copy(f.n).multiplyScalar(R).addScaledVector(z,-(.25+d/2)); g.add(o);   // z mira a la avenida
    const k = i%TEA.length, m = M(FA[i%FA.length]); add(o,B(w,h,d),m,0,h/2,0); add(o,B(w+.01,.025,d+.02),wh,0,h,0); add(o,B(w*.86,.1,.012),dk,0,.055,d/2); for(let y=.265;y<h-.06;y+=.085) for(let c=0;c<4;c++) add(o,B(w*.13,.045,.01),r() < .55 ? LUZ : dk,(-.375+c*.25)*w,y,d/2);
    if(i%3 === 0){ add(o,B(w*.5,.06,d*.5),m,0,h+.03,0); add(o,frustum(.1,.17,.07,w*1.6,.9),M('#6b7a78'),0,h+.095,0); }
    const mq = B(w*.96,.105,.12); { const uv = mq.attributes.uv, v1 = 1-k/TEA.length, v0 = v1-1/TEA.length; for(let j=0;j<uv.count;j++){ const front = j >= 16 && j < 20; uv.setXY(j,front ? lerp(.02,.98,uv.getX(j)) : .01,front ? lerp(v0,v1,uv.getY(j)) : v1-.001); } } mq.rotateX(-.32); mq.translate(0,.165,d/2+.055); mq.applyMatrix4(new THREE.Matrix4().compose(o.position,o.quaternion,V3(1,1,1))); carteles.push(mq);   // marquesina con lamparitas
    if(i%2 === 0){ const c = NE[(i*5)%6], mt = new THREE.MeshStandardMaterial({ color:c, emissive:c, emissiveIntensity:.4, roughness:.5 }); mt.userData.f = r()*6; if(neones.length < 6) neones.push(mt); const nm = neones[neones.length < 6 ? neones.length-1 : i%neones.length]; add(o,B(.028,h*.55,.07),nm,(lado > 0 ? 1 : -1)*w*.4,h*.55+.06,d/2+.045); }
    i++; }
  { // la postal: a la altura de la vereda, entre marquesinas, con el Obelisco al fondo
    const p = porId('corrientes'), A = en(.5), C = en(largo*.93), fa = frameAt(...A), v = pToDir(...C).multiplyScalar(R).sub(fa.n.clone().multiplyScalar(R)); const x = v.dot(fa.e), y = v.dot(fa.s), d = Math.hypot(x,y), dh = .22; p.mira = A; p.vista = [Math.atan2(x,y),Math.acos(dh/Math.hypot(d,dh)),.72]; p.zoom = Math.hypot(d,dh); }
  g.updateMatrixWorld(true); mergeStatic(g); world.add(g); const cm = new THREE.Mesh(mergeGeometries(carteles),corrMat); world.add(cm);
}
