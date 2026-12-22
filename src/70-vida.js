/* ==========================================================================
   Vida: colectivos, taxis, trenes, Subte, aviones, barcos y gente
   ========================================================================== */
function recorrido(P3){ const cum = [0]; for(let i=1;i<P3.length;i++) cum.push(cum[i-1]+P3[i].distanceTo(P3[i-1])); return { pts:P3, cum, len:cum[cum.length-1] }; }
function samplePath(P,s,out){ s = clamp(s,0,P.len-1e-4); let lo = 0, hi = P.cum.length-1; while(hi-lo > 1){ const mid = (lo+hi)>>1; if(P.cum[mid] <= s) lo = mid; else hi = mid; }
  const k = (s-P.cum[lo])/((P.cum[hi]-P.cum[lo])||1); out.p.lerpVectors(P.pts[lo],P.pts[hi],k); out.t.subVectors(P.pts[hi],P.pts[lo]).normalize(); return out; }
const enP = (pts,h) => recorrido(pts.map((p,i) => pToDir(p[0],p[1]).multiplyScalar(R+(typeof h === 'function' ? h(p,i) : h))));
// Pieza de colores fijos para instanciar: [geometría, color]; blanco = lo tiñe cada copia
function pieza(l){ return mergeGeometries(l.map(([g,c]) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n*3); _cc.set(c); for(let i=0;i<n;i++) _cc.toArray(a,i*3); g.setAttribute('color',new THREE.BufferAttribute(a,3)); return g; })); }
const caja = (w,h,d,x,y,z) => { const g = B(w,h,d); g.translate(x,y,z); return g; };
const GEOV = {
  bondi:() => pieza([[caja(.34,.1,.115,0,.075,0),'#ffffff'],[caja(.342,.03,.117,0,.1,0),'#2b3138'],[caja(.33,.012,.11,0,.131,0),'#f4f2ee'],[caja(.342,.014,.117,0,.052,0),'#f4f2ee'],[caja(.05,.035,.12,-.1,.02,0),'#1d1f22'],[caja(.05,.035,.12,.1,.02,0),'#1d1f22']]),
  taxi:() => pieza([[caja(.2,.05,.09,0,.045,0),'#1b1d20'],[caja(.11,.04,.08,-.01,.088,0),'#f5c518'],[caja(.03,.016,.03,-.01,.115,0),'#ffffff'],[caja(.03,.028,.094,-.06,.018,0),'#0e0f10'],[caja(.03,.028,.094,.06,.018,0),'#0e0f10']]),
  auto:() => pieza([[caja(.19,.048,.088,0,.044,0),'#ffffff'],[caja(.1,.038,.076,-.012,.085,0),'#2b3138'],[caja(.03,.028,.092,-.055,.018,0),'#0e0f10'],[caja(.03,.028,.092,.055,.018,0),'#0e0f10']]),
  vagon:() => pieza([[caja(.4,.12,.11,0,.09,0),'#ffffff'],[caja(.402,.035,.112,0,.112,0),'#27303a'],[caja(.402,.014,.112,0,.06,0),'#1f7fc4'],[caja(.38,.012,.09,0,.155,0),'#c9ced3']]),
  luces:() => pieza([[caja(.012,.02,.085,.175,.05,0),'#fff2cf'],[caja(.012,.018,.09,-.172,.055,0),'#ff3b2f']]) };
const FL = {};   // flotas instanciadas
const vehiculos = []; const _sp = { p:V3(), t:V3() }, _side = V3(), _n = V3(), _bm = new THREE.Matrix4(), _pq = new THREE.Quaternion(), _pm = new THREE.Matrix4(), _pp = V3(), _pd = V3(), _ps = V3();
function flota(k,n,mat){ const im = new THREE.InstancedMesh(GEOV[k](),mat || new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.5, envMapIntensity:.8 }),n); im.frustumCulled = false; im.count = 0; world.add(im); return FL[k] = im; }
let luzMat = null;
function spawnTraffic(){
  const LIN = ['#d62f3a','#2a62b8','#f0b429','#2f9e62','#e46b2c','#7b4aa8','#1d8ea3','#d83a7c'], AUT = ['#e9e7e2','#9aa3ab','#2f343a','#b23a34','#33588f','#c9ccd0','#6f7f73'], L = [], f = LITE ? .45 : 1;
  for(const v of CONVIA){ const P = enP(v.l,typeof v.alt === 'function' ? v.alt : v.alt+.001), k = v.c.k, sep = k === 9 ? .62 : k === 2 ? 1.35 : k > 2 ? 3.4 : v.th < 25 ? 1.15 : v.th < 60 ? 2.1 : 3.4, n = Math.round(v.len/sep*f*(.7+rand()*.6)); if(!n) continue;
    const car = k === 9 ? [.045,.085,.13,.175,.31,.36] : k === 2 || k === 4 ? [.17,.33] : [.24]; for(let i=0;i<n;i++){ const lado = i%2 ? 1 : -1, c = car[Math.floor(rand()*car.length)]*v.w*lado, r = rand(), tipo = k > 1 && k < 5 ? (r < .15 ? 'bondi' : 'auto') : r < .4 ? 'bondi' : r < .68 ? 'taxi' : 'auto', vel = (k === 2 || k === 4 ? .85 : .42)*(.75+rand()*.5)*lerp(.6,1,v.esc);
      vehiculos.push({ tipo, P, s:rand()*P.len, v:vel*lado, vb:vel, lane:c*(k === 9 && Math.abs(c) < .2 ? 1 : 1), e:v.esc*(k === 9 ? .82 : Math.min(1,v.w/.19)), col:tipo === 'bondi' ? LIN[rand()*8|0] : tipo === 'auto' ? AUT[rand()*7|0] : '#ffffff', calle:v.c.n }); } }
  luzMat = new THREE.MeshBasicMaterial({ vertexColors:true, transparent:true, opacity:0, toneMapped:false });
  const cnt = {}; for(const v of vehiculos) cnt[v.tipo] = (cnt[v.tipo]||0)+1; for(const k in cnt) flota(k,cnt[k]); flota('luces',vehiculos.length,luzMat); FL.luces.count = vehiculos.length;
  const c = new THREE.Color(); vehiculos.forEach((v,i) => { v.im = FL[v.tipo]; v.i = v.im.count++; v.il = i; v.im.setColorAt(v.i,c.set(v.col)); v.pos = V3(); v.dir = V3(1,0,0); v.up = V3(0,1,0); });
}
// Posición y orientación sobre un recorrido; devuelve la matriz lista
function sobre(P,s,sentido,lane,e,sube=0){ samplePath(P,s,_sp); _n.copy(_sp.p).normalize(); _pd.copy(_sp.t).multiplyScalar(sentido); _pd.addScaledVector(_n,-_pd.dot(_n)).normalize(); _side.crossVectors(_pd,_n); _pp.copy(_sp.p).addScaledVector(_side,lane).addScaledVector(_n,sube); _pq.setFromRotationMatrix(_bm.makeBasis(_pd,_n,_side)); return _pm.compose(_pp,_pq,_ps.setScalar(Math.max(.001,e))); }
function stepTraffic(dt){
  for(const v of vehiculos){ const L = v.P.len; v.s += v.v*dt; if(v.s > L) v.s -= L; else if(v.s < 0) v.s += L; const e = v.e*smooth(0,.3,Math.min(v.s,L-v.s)), m = sobre(v.P,v.s,Math.sign(v.v),Math.abs(v.lane),e); v.im.setMatrixAt(v.i,m); if(nightK > .02) FL.luces.setMatrixAt(v.il,m); v.pos.copy(_pp); v.dir.copy(_pd); v.up.copy(_n); }
  for(const k in FL) if(k !== 'vagon' && k !== 'luces') FL[k].instanceMatrix.needsUpdate = true; if(nightK > .02) FL.luces.instanceMatrix.needsUpdate = true; FL.luces.visible = nightK > .02;
}

/* ---------- Trenes por las vías reales y Subte por sus túneles ---------- */
const trenes = []; let subteGroup = null, subteOn = false, lineaSel = null; const SUB_LIFT = .4;
const SUBTE = [ { id:'A', c:'#18a7e0', year:1913, ends:'Plaza de Mayo – San Pedrito', es:'la primera de Latinoamérica', en:'the first in Latin America', pt:'a primeira da América Latina' }, { id:'B', c:'#ee3d3d', year:1930, ends:'L. N. Alem – J. M. de Rosas', es:'corre bajo la avenida Corrientes', en:'runs under Corrientes avenue', pt:'passa sob a avenida Corrientes' }, { id:'C', c:'#2b70c4', year:1934, ends:'Retiro – Constitución', es:'une las dos grandes terminales de tren', en:'links the two big rail terminals', pt:'liga os dois grandes terminais de trem' }, { id:'D', c:'#00866b', year:1937, ends:'Catedral – Congreso de Tucumán', es:'cruza Recoleta y Palermo hacia el norte', en:'heads north through Recoleta and Palermo', pt:'segue para o norte por Recoleta e Palermo' }, { id:'E', c:'#7a2f8c', year:1944, ends:'Retiro – Plaza de los Virreyes', es:'baja hacia el sudoeste', en:'runs to the south-west', pt:'vai para o sudoeste' }, { id:'H', c:'#f5c400', year:2007, ends:'Facultad de Derecho – Hospitales', es:'la más nueva, de norte a sur', en:'the newest, north to south', pt:'a mais nova, de norte a sul' } ];
function spawnTrains(){
  const T = []; for(const v of GEO.vias){ const P = enP(v.d,.035); if(P.len < 3) continue; const n = clamp(Math.round(P.len/16),1,3); for(let i=0;i<n;i++) T.push({ P, s:P.len*(i+.5)/n, v:.62*(i%2 ? -1 : 1), n:v.n, k:4, e:.85, pos:V3(), dir:V3(1,0,0), up:V3(0,1,0) }); }
  trenes.push(...T); flota('vagon',T.length*4); FL.vagon.count = T.length*4; const c = new THREE.Color(); T.forEach((t,i) => { for(let k=0;k<4;k++) FL.vagon.setColorAt(i*4+k,c.set('#f3f5f6')); });
}
function buildSubte(){
  subteGroup = new THREE.Group(); subteGroup.visible = false; world.add(subteGroup); const stG = Cy(.07,.07,.07,14), stMat = new THREE.MeshStandardMaterial({ color:'#ffffff', emissive:'#ffffff', emissiveIntensity:.3 });
  SUBTE.forEach((L,i) => { const l = denso(GEO.subte[i].l,.6); L.P = enP(l,SUB_LIFT+.02); L.mat = new THREE.MeshStandardMaterial({ color:L.c, emissive:L.c, emissiveIntensity:.35, roughness:.4 }); L.g = new THREE.Group(); subteGroup.add(L.g); L.g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map(p => pToDir(p[0],p[1]).multiplyScalar(R+SUB_LIFT))),l.length*2,.05,7,false),L.mat));
    const rg = new THREE.TorusGeometry(.075,.02,6,18); L.est = DATOS.subte[L.id].map(([n,x,y]) => { const d = pToDir(x,y), pos = d.clone().multiplyScalar(R+SUB_LIFT), a = new THREE.Mesh(stG,stMat), b = new THREE.Mesh(rg,L.mat); a.position.copy(pos); a.quaternion.setFromUnitVectors(V3(0,1,0),d); b.position.copy(pos); b.quaternion.setFromUnitVectors(V3(0,0,1),d); L.g.add(a,b); return { n, d, pos:d.clone().multiplyScalar(R+SUB_LIFT+.16), P:[x,y] }; });
    L.trenes = []; for(let k=0;k<3;k++){ const g = new THREE.Group(); for(let c=-1;c<2;c++){ add(g,B(.24,.13,.14),L.mat,c*.255,0,0); add(g,B(.2,.045,.145),M('#fdfbf6'),c*.255,.02,0); } mergeStatic(g); L.g.add(g); L.trenes.push({ P:L.P, s:L.P.len*(k+.5)/3, v:k%2 ? -.7 : .7, obj:g, n:'Subte '+L.id, pos:V3(), dir:V3(1,0,0), up:V3(0,1,0), espera:0 }); } });
}
const vaiven = (o,dt) => { const L = o.P.len; o.s += o.v*dt; if(o.s > L){ o.s = L; o.v = -Math.abs(o.v); } else if(o.s < 0){ o.s = 0; o.v = Math.abs(o.v); } };
function stepTrains(dt){
  trenes.forEach((t,i) => { vaiven(t,dt); for(let k=0;k<t.k;k++) FL.vagon.setMatrixAt(i*4+k,sobre(t.P,clamp(t.s-Math.sign(t.v)*k*.36,0,t.P.len),Math.sign(t.v),0,t.e)); sobre(t.P,t.s,Math.sign(t.v),0,1); t.pos.copy(_pp); t.dir.copy(_pd); t.up.copy(_n); }); FL.vagon.instanceMatrix.needsUpdate = true;
  if(subteOn) for(const L of SUBTE) for(const t of L.trenes){ vaiven(t,dt); sobre(t.P,t.s,Math.sign(t.v),0,1).decompose(t.obj.position,t.obj.quaternion,_ps); t.pos.copy(_pp); t.dir.copy(_pd); t.up.copy(_n); }
}

/* ---------- Aviones de Aeroparque y Ezeiza ---------- */
const aviones = [];
function makePlane(c){ const g = new THREE.Group(), w = M('#f8f8f6',{ roughness:.4 }), k = M(c), d = M('#2d333b'); const f = add(g,Cy(.05,.05,.52,12),w,0,0,0,0,0,Math.PI/2); f.name = 'f'; add(g,Sp(.05,12,8),w,.26,0,0); add(g,Cy(.05,.012,.16,10),w,-.33,.008,0,0,0,-Math.PI/2); add(g,B(.13,.012,.72),w,-.02,-.012,0); add(g,B(.12,.15,.014),k,-.37,.09,0); add(g,B(.08,.01,.24),w,-.38,.03,0); for(const z of [-.17,.17]) add(g,Cy(.022,.022,.09,8),k,.03,-.036,z,0,0,Math.PI/2); add(g,B(.03,.02,.07),d,.265,.022,0); return mergeStatic(g); }
function spawnPlanes(){
  const vuelta = (l,c,n,vel) => { const pts = l.map(([la,lo,h]) => { const [x,y] = llToP(la,lo); return pToDir(x,y).multiplyScalar(R+h); }), cv = new THREE.CatmullRomCurve3(pts,true,'centripetal'), P = recorrido(cv.getPoints(320)); for(let i=0;i<n;i++){ const obj = makePlane(c); world.add(obj); aviones.push({ P, s:P.len*i/n, v:vel, obj, n:'avion', pos:V3(), dir:V3(1,0,0), up:V3(0,1,0), q0:true }); } };
  vuelta([[-34.5655,-58.4063,.09],[-34.5592,-58.4157,.09],[-34.5535,-58.4245,.12],[-34.545,-58.437,.7],[-34.52,-58.45,1.7],[-34.475,-58.43,2.7],[-34.455,-58.34,3.2],[-34.5,-58.24,3.1],[-34.56,-58.24,2.4],[-34.595,-58.3,1.6],[-34.592,-58.355,.9],[-34.578,-58.387,.38]],'#2f8fce',LITE ? 1 : 2,1.5);
  vuelta([[-34.835,-58.55,.1],[-34.822,-58.536,.1],[-34.8,-58.512,.35],[-34.74,-58.45,1.6],[-34.66,-58.3,3.6],[-34.62,-58.05,4.6],[-34.8,-57.7,5.0],[-35.1,-57.9,4.6],[-35.1,-58.4,3.2],[-34.95,-58.62,1.5],[-34.87,-58.585,.5]],'#1f4fa0',LITE ? 1 : 2,1.9);
}
function stepPlanes(dt){ for(const a of aviones){ a.s = (a.s+a.v*dt)%a.P.len; samplePath(a.P,a.s,_sp); _n.copy(_sp.p).normalize(); _side.crossVectors(_sp.t,_n).normalize(); const up = _pp.crossVectors(_side,_sp.t); _pq.setFromRotationMatrix(_bm.makeBasis(_sp.t,up,_side)); a.obj.position.copy(_sp.p); if(a.q0){ a.obj.quaternion.copy(_pq); a.q0 = false; } else a.obj.quaternion.slerp(_pq,Math.min(1,dt*3)); a.pos.copy(_sp.p); a.dir.copy(_sp.t); a.up.copy(_n); } }

/* ---------- Barcos ---------- */
const barcos = [];
function makeSail(c='#ffffff'){ const g = new THREE.Group(); add(g,B(.34,.06,.11),M('#f7f5ef'),0,.03,0); add(g,Cy(.006,.006,.42,5),M('#6b6560'),.02,.27,0); const s = new THREE.Shape(); s.moveTo(0,0); s.lineTo(0,.34); s.lineTo(.2,0); s.closePath(); add(g,new THREE.ShapeGeometry(s),new THREE.MeshStandardMaterial({ color:c, side:THREE.DoubleSide }),.025,.08,0); return g; }
function makeFerry(){ const g = new THREE.Group(), wh = M('#f7f7f4'), blue = M('#1f4fa0'), dk = M('#2d333b'); add(g,B(.9,.13,.26),wh,0,.06,0); add(g,B(.92,.04,.27),blue,0,.05,0); add(g,B(.55,.13,.22),wh,-.05,.19,0); add(g,B(.5,.03,.225),dk,-.05,.2,0); add(g,B(.2,.09,.18),wh,.1,.29,0); add(g,B(.07,.12,.08),blue,-.25,.31,0); return mergeStatic(g); }
function makeCargo(){ const g = new THREE.Group(), cols = ['#2f6fae','#e2a12f','#3aa776','#c9452f','#7b4fa0']; add(g,B(1.0,.1,.22),M('#8e2f2a'),0,.04,0); add(g,B(.16,.2,.2),M('#f1f1ee'),-.4,.18,0); for(let i=0;i<5;i++) for(let j=0;j<2;j++) for(let k=-1;k<2;k+=2) add(g,B(.13,.06,.09),M(cols[(i*2+j*3+k+5)%5]),-.22+i*.14,.12+j*.062,k*.05); return mergeStatic(g); }
function makeLancha(){ const g = new THREE.Group(); add(g,B(.44,.05,.12),M('#8a5a34'),0,.03,0); add(g,B(.3,.08,.1),M('#f3ead8'),-.03,.09,0); add(g,B(.33,.014,.12),M('#b5482f'),-.03,.137,0); add(g,B(.24,.03,.104),M('#33414d'),-.03,.095,0); return mergeStatic(g); }
function spawnShips(){
  const ruta = (l,obj,v,n,e=1) => { const P = enP(densifyP(l,.5),-.06); world.add(obj); obj.scale.setScalar(e); barcos.push({ P, s:rand()*P.len, v, obj, n, bob:rand()*6, pos:V3(), dir:V3(1,0,0), up:V3(0,1,0) }); };
  ruta([[-34.5925,-58.3575],[-34.588,-58.335],[-34.57,-58.25],[-34.478,-57.872]],makeFerry(),.75,'ferry',1.05); barcos[0].s = 1.5;
  ruta([[-34.575,-58.355],[-34.54,-58.37],[-34.48,-58.36],[-34.4,-58.33]],makeCargo(),.26,'carga'); ruta([[-34.62,-58.31],[-34.68,-58.2],[-34.74,-58.05],[-34.8,-57.8]],makeCargo(),.3,'carga');
  for(const [a,b,c] of [[-34.505,-58.445,'#ffffff'],[-34.485,-58.44,'#ffd9a0'],[-34.46,-58.455,'#ffffff'],[-34.535,-58.42,'#cfe6f5'],[-34.52,-58.4,'#ffffff'],[-34.6,-58.3,'#ffffff'],[-34.66,-58.27,'#f6c5b8'],[-34.44,-58.43,'#ffffff'],[-34.5,-57.95,'#ffffff']]) ruta([[a,b],[a+.012,b+.03],[a-.012,b+.045]],makeSail(c),.12+rand()*.08,'velero');
  ruta(RIOS[0][1].slice(4).map(p => kmToLL(...pToKm(...p))),makeLancha(),.3,'lancha'); barcos[barcos.length-1].P = enP(RIOS[0][1].slice(4),.035);
}
function stepShips(dt,t){ for(const b of barcos){ vaiven(b,dt); samplePath(b.P,b.s,_sp); _n.copy(_sp.p).normalize(); _pd.copy(_sp.t).multiplyScalar(Math.sign(b.v)); _pd.addScaledVector(_n,-_pd.dot(_n)).normalize(); _side.crossVectors(_pd,_n); _pq.setFromRotationMatrix(_bm.makeBasis(_pd,_n,_side)); b.obj.position.copy(_sp.p).addScaledVector(_n,Math.sin(t*1.6+b.bob)*.012); b.obj.quaternion.slerp(_pq,Math.min(1,dt*1.5)); b.pos.copy(b.obj.position); b.dir.copy(_pd); b.up.copy(_n); } }

/* ---------- Gente ---------- */
const people = []; let bodyIM = null, headIM = null;
function spawnPeople(){
  const f = LITE ? .4 : 1; for(const v of CONVIA){ if(v.th > 32 || v.c.k > 1 && v.c.k !== 9) continue; const P = enP(v.l,.02), n = Math.round(v.len*(/Corrientes|de Mayo|Santa Fe/.test(v.c.n) ? 3.2 : 1.1)*f); for(let i=0;i<n;i++) people.push({ k:0, P, s:rand()*P.len, v:(rand() < .5 ? -1 : 1)*(.06+rand()*.05), lane:(rand() < .5 ? -1 : 1)*(v.w/2+.02+rand()*.025) }); }
  for(const p of PLACES){ if(p.abierto) continue; const n = Math.round((3+p.foot*3)*f); for(let i=0;i<n;i++) people.push({ k:1, p, a:rand()*7, rad:p.foot*.98+rand()*.1, w:(rand() < .5 ? -1 : 1)*(.05+rand()*.07) }); }
  const bg = Cy(.011,.017,.068,5); bg.translate(0,.034,0); const hg = new THREE.SphereGeometry(.0135,5,4); hg.translate(0,.081,0); const cols = ['#d9483b','#2f6fae','#f2b134','#3aa776','#7b4fa0','#1d1f22','#f4f1ea','#e56aa6','#27a3a1'], c = new THREE.Color();
  bodyIM = new THREE.InstancedMesh(bg,new THREE.MeshStandardMaterial({ roughness:.8 }),people.length); headIM = new THREE.InstancedMesh(hg,new THREE.MeshStandardMaterial({ color:'#e2b893', roughness:.8 }),people.length); people.forEach((_,i) => bodyIM.setColorAt(i,c.set(cols[i%9]))); bodyIM.frustumCulled = headIM.frustumCulled = false; world.add(bodyIM,headIM);
}
function stepPeople(dt,t){ people.forEach((m,i) => { let M4; if(!m.k){ m.s += m.v*dt; const L = m.P.len; if(m.s > L){ m.s = 2*L-m.s; m.v = -m.v; } else if(m.s < 0){ m.s = -m.s; m.v = -m.v; } const sg = Math.sign(m.v); M4 = sobre(m.P,m.s,sg,sg*m.lane,1,Math.abs(Math.sin(t*9+i))*.007); }
    else { m.a += m.w*dt/m.rad; const f = m.p.f, ca = Math.cos(m.a), sa = Math.sin(m.a); _pp.copy(f.n).multiplyScalar(R).addScaledVector(f.e,ca*m.rad).addScaledVector(f.s,sa*m.rad); _n.copy(_pp).normalize(); _pd.copy(f.e).multiplyScalar(-sa*Math.sign(m.w)).addScaledVector(f.s,ca*Math.sign(m.w)); _pd.addScaledVector(_n,-_pd.dot(_n)).normalize(); _side.crossVectors(_pd,_n); _pp.addScaledVector(_n,.035+Math.abs(Math.sin(t*9+i))*.007); _pq.setFromRotationMatrix(_bm.makeBasis(_pd,_n,_side)); M4 = _pm.compose(_pp,_pq,_ps.setScalar(1)); }
    bodyIM.setMatrixAt(i,M4); headIM.setMatrixAt(i,M4); }); bodyIM.instanceMatrix.needsUpdate = headIM.instanceMatrix.needsUpdate = true; }

/* ---------- Papelitos y fuegos artificiales ---------- */
const NP = 420, papeles = []; let papIM = null, papI = 0;
function buildPapelitos(){ papIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(.05,.035),new THREE.MeshBasicMaterial({ side:THREE.DoubleSide, toneMapped:false }),NP); papIM.frustumCulled = false; const c = new THREE.Color('#fff'); for(let i=0;i<NP;i++){ papIM.setMatrixAt(i,_pm.makeScale(0,0,0)); papIM.setColorAt(i,c); papeles.push({ v:0, p:V3(), d:V3(), r:V3(), n:V3(), b:0 }); } world.add(papIM); }
function lluvia(p,cols,n=150,alto=1.2,fuerza=1){ const c = new THREE.Color(); for(let i=0;i<n;i++){ const o = papeles[papI = (papI+1)%NP], a = Math.random()*7, v = Math.random(); o.n.copy(p.f.n); o.p.copy(p.f.n).multiplyScalar(R+alto*(.6+Math.random()*.5)).addScaledVector(p.f.e,(Math.random()-.5)*p.foot*.7).addScaledVector(p.f.s,(Math.random()-.5)*p.foot*.7); o.d.copy(p.f.e).multiplyScalar(Math.cos(a)*v*.9*fuerza).addScaledVector(p.f.s,Math.sin(a)*v*.9*fuerza).addScaledVector(p.f.n,(1.2+Math.random()*1.4)*fuerza); o.r.set(Math.random()*7,Math.random()*7,Math.random()*7); o.v = 3.4+Math.random()*2; o.b = R+.05; papIM.setColorAt(papI,c.set(cols[i%cols.length])); } papIM.instanceColor.needsUpdate = true; papVivo = 6; }
let papVivo = 0; const _eu = new THREE.Euler();
function stepPapelitos(dt){ if(papVivo <= 0) return; papVivo -= dt; papeles.forEach((o,i) => { if(o.v <= 0) return; o.v -= dt; o.d.multiplyScalar(1-dt*1.1).addScaledVector(o.n,-1.5*dt); o.p.addScaledVector(o.d,dt); if(o.p.length() < o.b){ o.p.setLength(o.b); o.d.set(0,0,0); } o.r.x += dt*5; o.r.y += dt*3; papIM.setMatrixAt(i,_pm.compose(o.p,_pq.setFromEuler(_eu.set(o.r.x,o.r.y,o.r.z)),_ps.setScalar(o.v > 0 ? Math.min(1,o.v*1.5) : 0))); }); papIM.instanceMatrix.needsUpdate = true; }
