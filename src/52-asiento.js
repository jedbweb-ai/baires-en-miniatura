/* ==========================================================================
   Asiento de los lugares: cada monumento se mide, se alinea con las manzanas
   que lo rodean y recibe una plaza con su forma. Las calles la bordean y las
   manzanas vecinas se recortan contra ella, así nada se pisa.
   ========================================================================== */
const MS = 1.08, VEREDA = .1, RONDA = .15;   // escala de los monumentos · ancho de vereda · calle que rodea la plaza
const YAW = { S:0, E:Math.PI/2, N:Math.PI, W:-Math.PI/2 };
const ND = 40, DIRS = Array.from({ length:ND },(_,i) => [Math.cos(i/ND*2*Math.PI),Math.sin(i/ND*2*Math.PI)]);
for(const id of ['aeroparque','ezeiza','hipodromo','reserva','laplata','lujan','gonnet','toros','delta']){ const p = PLACES.find(q => q.id === id); if(p) p.base = '#a3bf78'; }
// Orientación de la cuadra más cercana (las manzanas porteñas no miran todas al norte)
const CENM = GEO.manzanas.map(m => centro(m.l));
function giroCuadra(x,y,base){ let c = 0, s = 0; const r = 1.9/U; GEO.manzanas.forEach((m,i) => { if(Math.abs(CENM[i][0]-x) > r || Math.abs(CENM[i][1]-y) > r) return; const l = m.l; for(let k=0;k<l.length;k++){ const a = l[k], b = l[(k+1)%l.length], dx = b[0]-a[0], dy = b[1]-a[1], w = dx*dx+dy*dy, t = Math.atan2(dy,dx)*4; c += Math.cos(t)*w; s += Math.sin(t)*w; } }); if(!c && !s) return base; const g = Math.atan2(s,c)/4; return g+Math.round((base-g)/(Math.PI/2))*Math.PI/2; }
for(const p of PLACES){
  p.ms = p.ms || MS; p.top *= p.ms; p.p0 = llToP(...(p.at || p.ll)); p.P = [...p.p0]; p.on ||= []; p.vd = p.vereda ?? VEREDA; p.rd = p.ronda ?? RONDA;
  p.on = p.on.flatMap(o => ({ corrientes:['Av. Corrientes'], diagonal:['Diagonal Norte','Diagonal Sur'], mayo:['Av. de Mayo'], libertador:['Av. del Libertador'] })[o] || [o]);
  if(p.rio){ let m = 1e9; for(const r of RIOS) if(r.n === p.rio){ const k = polyDist(r.l,...p.p0), a = r.l[k.i], b = r.l[k.i+1], l2 = (b[0]-a[0])**2+(b[1]-a[1])**2||1, t = clamp(((p.p0[0]-a[0])*(b[0]-a[0])+(p.p0[1]-a[1])*(b[1]-a[1]))/l2,0,1), x = lerp(a[0],b[0],t)-p.p0[0], y = lerp(a[1],b[1],t)-p.p0[1]; if(k.d < m){ m = k.d; p.giro = Math.atan2(x,-y); } } }   // de frente al río
  p.yaw = p.giro ?? (p.agua || p.cat === 'prov' ? YAW[p.face] : giroCuadra(...p.p0,YAW[p.face]));
  const g = p.obj = mergeStatic(build[p.id]()), v = V3(), vistos = new Set(), pts = []; g.updateMatrixWorld(true);
  g.traverse(o => { if(!o.isMesh) return; const a = o.geometry.attributes.position; for(let i=0;i<a.count;i++){ v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld); const k = Math.round(v.x*40)*1000+Math.round(v.z*40); if(!vistos.has(k)){ vistos.add(k); pts.push([v.x,v.z]); } } });
  const ca = Math.cos(p.yaw), sa = Math.sin(p.yaw); p.V = pts.map(([x,z]) => [(x*ca+z*sa)*p.ms,(x*sa-z*ca)*p.ms]);   // este, norte
  p.sop = DIRS.map(([x,y]) => { let m = 0, q = [0,0]; for(const w of p.V){ const d = w[0]*x+w[1]*y; if(d > m){ m = d; q = w; } } return { h:m, q }; }); p.V = null; p.foot = p.abierto ? p.foot*p.ms : Math.max(...p.sop.map(s => Math.hypot(...s.q)))+p.vd*.5;
}
const distU = (p,x,y) => Math.hypot(x-p.P[0],y-p.P[1])*U;
const haciaD = (x,y) => ((Math.round(Math.atan2(y,x)/(2*Math.PI)*ND)%ND)+ND)%ND;   // dirección más parecida
// Separación entre dos huellas convexas (negativa si se pisan) y en qué dirección conviene abrirlas
function separa(a,b){ const dx = (b.P[0]-a.P[0])*U, dy = (b.P[1]-a.P[1])*U; let m = -1e9, k = 0; for(let i=0;i<ND;i++){ const s = dx*DIRS[i][0]+dy*DIRS[i][1]-a.sop[i].h-b.sop[(i+ND/2)%ND].h; if(s > m){ m = s; k = i; } } return { d:m, x:DIRS[k][0], y:DIRS[k][1] }; }
const desplazado = p => Math.hypot(p.P[0]-p.p0[0],p.P[1]-p.p0[1])*U;
(function acomodar(){
  const L = PLACES.filter(p => !p.abierto), avs = [[NUEVE,.42,'9julio'],...CALLES.filter(c => c.k === 1).map(c => [c.l,.1,c.n]),...CALLES.filter(c => c.k === 2).map(c => [c.l,.13,c.n]),[RIACH,.32,'rio'],...RIOS.filter(r => r.c > 0).map(r => [r.l,r.w/2+.06,'rio']),...GEO.vias.map(v => [v.l,.08,'via'])].map(([l,w,n]) => ({ l, w, n, b:bbox(l) }));
  for(const id of ['retiro','constitucion','lujan','laplata','gonnet','platense','sanisidro']) PLACES.find(p => p.id === id)?.on.push('via');
  for(const p of L) p.cerca = avs.filter(a => !p.on.includes(a.n) && p.p0[0] > a.b[0]-6 && p.p0[0] < a.b[2]+6 && p.p0[1] > a.b[1]-6 && p.p0[1] < a.b[3]+6 && polyDist(a.l,...p.p0).d < 5);
  for(let it=0; it<420; it++){ const res = it < 230 ? .035 : 0;
    for(let i=0;i<L.length;i++) for(let j=i+1;j<L.length;j++){ const a = L[i], b = L[j]; if(a.fijo && b.fijo || Math.abs(a.P[0]-b.P[0]) > 7 || Math.abs(a.P[1]-b.P[1]) > 7) continue; const s = separa(a,b), need = a.vd+b.vd+Math.max(a.rd,b.rd)+.02; if(s.d >= need) continue; const k = (need-s.d)/U*.6, wa = a.fijo ? 0 : b.fijo ? 1 : .5; a.P[0] -= s.x*k*wa; a.P[1] -= s.y*k*wa; b.P[0] += s.x*k*(1-wa); b.P[1] += s.y*k*(1-wa); }
    if(it < 330) for(const p of L){ if(p.fijo) continue;
      for(const v of p.cerca){ const { d, i } = polyDist(v.l,p.P[0],p.P[1]); if(d*U > p.foot+v.w+p.vd) continue; const a = v.l[i], b = v.l[i+1], tt = ((p.P[0]-a[0])*(b[0]-a[0])+(p.P[1]-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2||1); if(i === 0 && tt < 0 || i === v.l.length-2 && tt > 1) continue; let nx = -(b[1]-a[1]), ny = b[0]-a[0]; const q = Math.hypot(nx,ny)||1; nx /= q; ny /= q; const lado = (p.lado ||= new Map()).get(v) ?? (Math.sign((p.p0[0]-a[0])*nx+(p.p0[1]-a[1])*ny)||1); p.lado.set(v,lado); const s = ((p.P[0]-a[0])*nx+(p.P[1]-a[1])*ny)*lado*U, need = p.sop[haciaD(-nx*lado,-ny*lado)].h+v.w+p.vd; if(s >= need) continue; const g = Math.min((need-s)/U*.5,.5)*(it < 200 ? 1 : .4); p.P[0] += nx*lado*g; p.P[1] += ny*lado*g; }
      if(!p.agua && p.cat !== 'nat' && !enDelta(...p.P) || p.id === 'lezama'){ const e = .4, gx = AGUA(p.P[0]+e,p.P[1])-AGUA(p.P[0]-e,p.P[1]), gy = AGUA(p.P[0],p.P[1]+e)-AGUA(p.P[0],p.P[1]-e), q = Math.hypot(gx,gy)||1, need = p.sop[haciaD(gx,gy)].h+p.vd+.06, sd = AGUA(...p.P); if(sd > -need){ p.P[0] -= gx/q*(sd+need)/U*.6; p.P[1] -= gy/q*(sd+need)/U*.6; } }
      p.P[0] += (p.p0[0]-p.P[0])*res; p.P[1] += (p.p0[1]-p.P[1])*res; } }
  for(const p of PLACES){ p.f = frameAt(...p.P); p.nor = p.f.s.clone().negate(); p.anillo = m => p.sop.map((s,i) => [s.q[0]+DIRS[i][0]*m, s.q[1]+DIRS[i][1]*m]); if(p.abierto) continue;   // contorno redondeado a distancia m, en unidades
    p.plaza = p.anillo(p.vd).map(q => aPlano(p,q)); p.borde = p.anillo(p.vd+p.rd/2).map(q => aPlano(p,q)); p.bb = bbox(p.borde); p.orilla = p.anillo(p.vd+.33).map(q => aPlano(p,q)); p.recorte = DIRS.map((d,i) => { const o = aPlano(p,[0,0]), u = p.sop[i].h+p.vd+p.rd+.015, q = aPlano(p,[d[0]*u,d[1]*u]), t = aPlano(p,[d[0]*u-d[1],d[1]*u+d[0]]); let nx = t[1]-q[1], ny = -(t[0]-q[0]); const l = Math.hypot(nx,ny); nx /= l; ny /= l; return [nx,ny,q[0]*nx+q[1]*ny]; }); }
})();
function aPlano(p,q){ return dirToP(p.f.n.clone().multiplyScalar(R).addScaledVector(p.f.e,q[0]).addScaledVector(p.f.s,-q[1]).normalize()); }
const _ep = V3(); function enPlaza(x,y,extra=0){ pToDir(x,y,_ep); return PLACES.some(p => { if(p.abierto) return false; const d = _ep.dot(p.f.n); if(d < .985) return false; const e = _ep.dot(p.f.e)*R/d, n = -_ep.dot(p.f.s)*R/d, m = p.vd+p.rd+.015+extra; return p.sop.every((s,i) => DIRS[i][0]*e+DIRS[i][1]*n < s.h+m); }); }
// Distancia al borde de la plaza más cercana y altura de ese monumento: los edificios de al lado bajan para dejarlo ver
function techoCerca(x,y){ let h = 9; for(const p of PLACES){ if(p.abierto || Math.abs(p.P[0]-x) > 7 || Math.abs(p.P[1]-y) > 7) continue; const dx = (x-p.P[0])*U, dy = (y-p.P[1])*U; let m = -9; for(let i=0;i<ND;i++) m = Math.max(m,dx*DIRS[i][0]+dy*DIRS[i][1]-p.sop[i].h); if(m < 2.4) h = Math.min(h,Math.max(.13,p.top*.14)+Math.max(0,m-.25)*.42); } return h; }
// Lleva un recorrido por la calle que bordea cada plaza en lugar de atravesarla. giro: 0 el lado más corto · 1 siempre por la derecha
for(const r of RIOS){ if(!PLACES.some(p => p.rio && Math.hypot(p.P[0]-r.l[0][0],p.P[1]-r.l[0][1]) < 60)) continue; const l = rodear(r.l,p => !p.rio && p.cat !== 'nat',0,'orilla'); if(l.length > 1) r.l = suavizar(l,.5); }   // los ríos también esquivan las plazas del Delta
function rodear(l,salvo=null,giro=0,lado='borde'){ for(let k=0;k<2 && l.length > 1;k++) l = rodeo(l,salvo,giro,lado,k ? .97 : 1); return l; }   // dos pasadas: al esquivar una plaza puede entrar en la vecina
function rodeo(l,salvo,giro,lado,k){
  for(const p of PLACES){ if(p.abierto || salvo && salvo(p)) continue; const B = lado === 'borde' ? p.bb : bbox(p[lado]); if(!l.some((q,i) => i && Math.max(q[0],l[i-1][0]) > B[0] && Math.min(q[0],l[i-1][0]) < B[2] && Math.max(q[1],l[i-1][1]) > B[1] && Math.min(q[1],l[i-1][1]) < B[3])) continue;
    const r = k === 1 ? p[lado] : p[lado].map(q => [lerp(p.P[0],q[0],k),lerp(p.P[1],q[1],k)]), n = r.length, ev = []; for(let i=1;i<l.length;i++){ const a = l[i-1], b = l[i], dx = b[0]-a[0], dy = b[1]-a[1], en = []; for(let k=0;k<n;k++){ const c = r[k], d = r[(k+1)%n], ex = d[0]-c[0], ey = d[1]-c[1], D = dx*ey-dy*ex; if(Math.abs(D) < 1e-12) continue; const t = ((c[0]-a[0])*ey-(c[1]-a[1])*ex)/D, u = ((c[0]-a[0])*dy-(c[1]-a[1])*dx)/D; if(t >= 0 && t < 1 && u >= 0 && u < 1) en.push({ i, t, s:k+u, p:[a[0]+dx*t,a[1]+dy*t] }); } ev.push(...en.sort((x,y) => x.t-y.t)); }
    let dentroP = pip(l[0][0],l[0][1],r); if(!ev.length){ if(dentroP) return []; continue; }
    const out = []; let i = 0, ent = null; if(!dentroP) out.push(l[0]);
    for(const e of ev){ if(!dentroP){ for(let k=i+1;k<e.i;k++) out.push(l[k]); out.push(e.p); ent = e; dentroP = true; }
      else { if(ent){ const fw = [], bw = []; for(let k=Math.floor(ent.s)+1, m = Math.floor(e.s)+(e.s < ent.s ? n : 0);k<=m;k++) fw.push(r[k%n]); for(let k=Math.floor(ent.s), m = Math.floor(e.s)-(e.s > ent.s ? n : 0);k>m;k--) bw.push(r[((k%n)+n)%n]); const lg = q => { let s = 0, z = ent.p; for(const w of [...q,e.p]){ s += Math.hypot(w[0]-z[0],w[1]-z[1]); z = w; } return s; }; out.push(...(giro ? fw : lg(fw) <= lg(bw) ? fw : bw)); } out.push(e.p); dentroP = false; }
      i = e.i-1; }
    if(!dentroP) for(let k=i+1;k<l.length;k++) out.push(l[k]); l = out.filter((q,k) => !k || Math.hypot(q[0]-out[k-1][0],q[1]-out[k-1][1]) > .004); if(l.length < 2) return []; }
  return l; }
// Redondea las esquinas marcadas de un recorrido
function suavizar(l,r=.16){ if(l.length < 3) return l; const o = [l[0]]; for(let i=1;i<l.length-1;i++){ const a = l[i-1], b = l[i], c = l[i+1], la = Math.hypot(b[0]-a[0],b[1]-a[1]), lc = Math.hypot(c[0]-b[0],c[1]-b[1]); if(la < 1e-6 || lc < 1e-6) continue; const co = ((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/la/lc; if(co > .94){ o.push(b); continue; } const k = Math.min(r/U,la*.45,lc*.45), p = [b[0]-(b[0]-a[0])/la*k,b[1]-(b[1]-a[1])/la*k], q = [b[0]+(c[0]-b[0])/lc*k,b[1]+(c[1]-b[1])/lc*k]; for(const t of [0,.33,.67,1]) o.push([(1-t)*(1-t)*p[0]+2*t*(1-t)*b[0]+t*t*q[0],(1-t)*(1-t)*p[1]+2*t*(1-t)*b[1]+t*t*q[1]]); } o.push(l[l.length-1]); return o; }
const hitBoxes = [];
const ringMark = new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({ color:'#f2b134', transparent:true, opacity:.9, depthWrite:false, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-6, polygonOffsetUnits:-6 })); ringMark.visible = false; world.add(ringMark);
function marcar(p){ const a = nuevoAcc(), l = p.anillo(p.vd+.02).map(q => aPlano(p,q)); l.push(l[0],l[1]); cinta(a,l,.05,.05); const g = ringMark.geometry; g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3)); g.setIndex(a.i); g.computeBoundingSphere(); ringMark.visible = true; }
const PLM = {}; let baldosa = null;
const plazaMat = c => { baldosa ||= lienzo(128,128,x => { x.fillStyle = '#fff'; x.fillRect(0,0,128,128); for(let i=0;i<4;i++) for(let j=0;j<4;j++){ const v = 236+((i*7+j*13)%5)*4; x.fillStyle = `rgb(${v},${v},${v-3})`; x.fillRect(i*32+1,j*32+1,30,30); } x.fillStyle = 'rgba(120,112,100,.35)'; for(let i=0;i<4;i++){ x.fillRect(i*32,0,1,128); x.fillRect(0,i*32,128,1); } }); return PLM[c] || (PLM[c] = nocturno(new THREE.MeshStandardMaterial({ color:c, map:/^#(a3bf78|86b562)$/.test(c) ? null : baldosa, roughness:.9, envMapIntensity:.4 }),.16)); };
function placeMonuments(){
  const cor = [];
  PLACES.forEach((p,i) => { p.idx = i; const f = p.f, g = p.obj; g.userData.place = p;
    g.position.copy(f.n).multiplyScalar(R); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.e,f.n,f.s)); g.rotateY(p.yaw); g.scale.setScalar(p.ms); world.add(g);
    if(!p.abierto){ // plaza con la forma del monumento, en el mismo plano que su base
      const c = p.anillo(p.vd), n = c.length, P = [], Nn = [], Uv = [], I = [], put = (x,y,h,nx,ny,nz) => { P.push(f.n.x*(R+h)+f.e.x*x-f.s.x*y, f.n.y*(R+h)+f.e.y*x-f.s.y*y, f.n.z*(R+h)+f.e.z*x-f.s.z*y); const N = V3().addScaledVector(f.e,nx).addScaledVector(f.s,-ny).addScaledVector(f.n,nz); Nn.push(N.x,N.y,N.z); Uv.push(x/.32,y/.32); return P.length/3-1; };
      const o = put(0,0,.022,0,0,1); c.forEach(q => put(q[0],q[1],.022,0,0,1)); for(let k=0;k<n;k++) I.push(o,o+1+k,o+1+(k+1)%n); for(let k=0;k<n;k++){ const a = c[k], b = c[(k+1)%n], d = DIRS[k], q = put(a[0],a[1],.022,d[0],d[1],0); put(b[0],b[1],.022,d[0],d[1],0); put(b[0],b[1],-.09,d[0],d[1],0); put(a[0],a[1],-.09,d[0],d[1],0); I.push(q,q+2,q+1,q,q+3,q+2); }
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); ge.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3)); ge.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2)); ge.setIndex(I); const m = new THREE.Mesh(ge,plazaMat(p.base || '#e6dfd1')); m.receiveShadow = true; world.add(m); p.plazaM = m;
      // arbolitos y faroles en el borde, dejando libre el frente
      if(!p.agua){ const e = p.anillo(p.vd*.45); let ac = 0, k = 0; const fr = [Math.sin(p.yaw),-Math.cos(p.yaw)]; for(let j=0;j<n;j++){ const a = e[j], b = e[(j+1)%n], l = Math.hypot(b[0]-a[0],b[1]-a[1]); while(ac < l){ const t = ac/l, q = [lerp(a[0],b[0],t),lerp(a[1],b[1],t)], r = Math.hypot(...q)||1; if((q[0]*fr[0]+q[1]*fr[1])/r < .55 && !p.pelada){ const w = aPlano(p,q); if(k%3 === 2) cor.push([w[0],w[1],.95,.95,.95]); else arbolesCiudad.push([w[0],w[1],p.base ? 0 : k%6 === 0 ? 1 : 0,.36,1]); } k++; ac += .3; } ac -= l; } } }
    const c = p.anillo(0), xs = c.map(q => q[0]), h = Math.max(1,p.top)/p.ms, w = p.foot*1.7/p.ms, hb = new THREE.Mesh(B(w,h,w),new THREE.MeshBasicMaterial({ visible:false })); hb.position.y = h/2; hb.userData.place = p; g.add(hb); hitBoxes.push(hb);
    p.anchor = f.n.clone().multiplyScalar(R+p.top+.35); });
  farolesPlaza.push(...cor); elegirVistas();
}
const farolesPlaza = [];
/* Desde dónde conviene mirar cada lugar: se prueban varios ángulos y gana el que no tiene otro monumento en el medio */
function elegirVistas(){
  const L = PLACES.filter(p => !p.abierto), c = V3(), t = V3(), d = V3(), w = V3();
  for(const p of L){ if(p.vista) continue; const o = p.f.n.clone().multiplyScalar(R), dist = distFicha(p), sg = [1,-1]; let mejor = 1e9;
    for(const [dy,pen] of [[.45,0],[-.45,.1],[.75,.25],[-.75,.3],[.1,.35],[1.1,.8],[-1.1,.8],[1.6,1.6],[-1.6,1.6]]) for(const [ti,pt] of [[.95,0],[.78,.3]]){ const y = p.yaw+dy; c.copy(o).addScaledVector(p.f.n,p.top*.38+Math.cos(ti)*dist).addScaledVector(p.f.s,Math.sin(ti)*dist*Math.cos(y)).addScaledVector(p.f.e,Math.sin(ti)*dist*Math.sin(y)); let v = pen+pt;
      for(const q of L){ if(q === p || q.P && Math.hypot(q.P[0]-p.P[0],q.P[1]-p.P[1]) > 40) continue; const rq = q.foot*.72; for(const [ax,ah,pe] of [[0,.15,1.3],[0,.5,2],[0,.9,1.3],[.6,.35,.9],[-.6,.35,.9]]){ t.copy(o).addScaledVector(p.f.n,p.top*ah).addScaledVector(p.f.e,Math.cos(y)*ax*p.foot).addScaledVector(p.f.s,-Math.sin(y)*ax*p.foot).sub(c); const len = t.length(); d.copy(t).divideScalar(len);
          for(const hh of [.12,.4,.7,.95]){ w.copy(q.f.n).multiplyScalar(R+q.top*hh).sub(c); const s = w.dot(d); if(s < .3 || s > len-p.foot*.35) continue; const r = Math.sqrt(Math.max(0,w.lengthSq()-s*s)); if(r < rq*(hh > .6 ? .55 : 1)){ v += pe; break; } } } }
      if(v < mejor){ mejor = v; p.mejorV = [y,ti]; } } }
}
const distFicha = p => 3.4+p.foot*2.5+p.top*1.25;
