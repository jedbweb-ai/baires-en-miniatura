/* ==========================================================================
   Cámara: globo con el norte arriba, vuelo libre sobre la ciudad, foco y viaje
   ========================================================================== */
const HOME = { lon:.03, lat:-.3 };
const ov = { lon:HOME.lon, lat:HOME.lat, dist:120, fase:0 };          // vista general
const fo = { n:V3(0,0,1), e:V3(1,0,0), s:V3(0,-1,0), h:0, yaw:0, tilt:.95, dist:10, place:null };   // foco (lugar) y vuelo libre
let mode = 'over', spin = !REDUCED, flight = null, curLook = V3(), viewShift = { x:0, y:0 }, viaje = null, inercia = { x:0, y:0 };
function homeDist(){ const vf = camera.fov*D2R/2, hf = Math.atan(Math.tan(vf)*camera.aspect); return camera.aspect > 1 ? R*1.05/Math.sin(vf) : R*1.02/Math.sin(hf); }
const lonE = () => ov.lon + (spin && !REDUCED ? Math.sin(ov.fase)*.34 : ov.sw || 0);
function poseOver(){ const l = lonE(), a = ov.lat, ca = Math.cos(a), sa = Math.sin(a), sl = Math.sin(l), cl = Math.cos(l), d = V3(ca*sl,sa,ca*cl); const cerca = 1-smooth(R*1.6,homeDist()*1.05,ov.dist); return { pos:d.clone().multiplyScalar(ov.dist), look:d.clone().multiplyScalar(R*.25*cerca), up:V3(-sa*sl,ca,-sa*cl) }; }
function poseFocus(){ const look = fo.n.clone().multiplyScalar(R+fo.h), h = fo.s.clone().multiplyScalar(Math.cos(fo.yaw)).addScaledVector(fo.e,Math.sin(fo.yaw)), narrow = camera.aspect < 1 && !(fo.place && fo.place.vista) ? .85/Math.max(.45,camera.aspect) : 1;
  return { pos:look.clone().addScaledVector(fo.n,Math.cos(fo.tilt)*fo.dist*narrow).addScaledVector(h,Math.sin(fo.tilt)*fo.dist*narrow), look, up:fo.n.clone() }; }
const vj = { p:V3(), d:V3(1,0,0), u:V3(0,1,0), ini:true };
function poseViaje(dt){ const k = vj.ini ? 1 : 1-Math.exp(-dt*5); vj.p.lerp(viaje.pos,vj.ini ? 1 : 1-Math.exp(-dt*14)); vj.d.lerp(viaje.dir,k*.55).normalize(); vj.u.copy(vj.p).normalize(); vj.ini = false; const D = viaje.cam || [1.9,.85];
  const h = vj.d.clone().applyAxisAngle(vj.u,fo.yaw), pos = vj.p.clone().addScaledVector(h,-D[0]*fo.dist).addScaledVector(vj.u,D[1]*fo.dist*(.35+fo.tilt)); return { pos, look:vj.p.clone().addScaledVector(h,viaje.cam ? .16 : .5).addScaledVector(vj.u,.12), up:vj.u.clone() }; }
const poseNow = () => ({ pos:camera.position.clone(), look:curLook.clone(), up:camera.up.clone() });
const easeIO = x => x < .5 ? 4*x*x*x : 1-Math.pow(-2*x+2,3)/2;
function flyTo(m,dur=1.6){ flight = { from:poseNow(), t:0, dur:REDUCED ? .01 : dur }; mode = m; inercia.x = inercia.y = 0; }
function applyPose(P){ camera.position.copy(P.pos); camera.up.copy(P.up); camera.lookAt(P.look); curLook.copy(P.look); }
function marco(n){ const f = frameAt(...dirToP(n)); fo.n.copy(f.n); fo.e.copy(f.e); fo.s.copy(f.s); }
function irA(px,py,dist=9,o={}){ const f = frameAt(px,py); fo.n = f.n; fo.e = f.e; fo.s = f.s; fo.h = o.h ?? .1; fo.yaw = o.yaw ?? 0; fo.tilt = o.tilt ?? .8; fo.dist = dist; fo.place = o.place || null; viaje = null; flyTo(o.place ? 'foco' : 'libre',o.dur || 1.7); }
function aGeneral(){ const l = Math.atan2(fo.n.x,fo.n.z), a = Math.asin(clamp(fo.n.y,-1,1)); ov.lon = l; ov.lat = clamp(a-.12,-1.35,1.35); ov.fase = 0; ov.sw = 0; ov.dist = R*1.95; viaje = null; flyTo('over',1.1); }
function moverLibre(dx,dy){ const k = fo.dist*2*Math.tan(camera.fov*D2R/2)/innerHeight/R*1.05, r = V3(1,0,0).applyQuaternion(camera.quaternion), u = V3().crossVectors(fo.n,r).normalize(); r.crossVectors(u,fo.n); const n = fo.n.clone().addScaledVector(r,-dx*k).addScaledVector(u,dy*k/Math.max(.45,Math.cos(fo.tilt))).normalize(); marco(n); }
function stepCamera(dt){
  if(!dragging && !flight){ if(spin){ if(mode === 'over') ov.fase += dt*.09; else if(mode === 'foco') fo.yaw += dt*.05; }
    if(Math.abs(inercia.x)+Math.abs(inercia.y) > .05){ if(mode === 'over'){ ov.lon -= inercia.x*.0042*ov.dist/homeDist(); ov.lat = clamp(ov.lat+inercia.y*.0042*ov.dist/homeDist(),-1.35,1.35); } else if(mode === 'libre') moverLibre(inercia.x,inercia.y); const f = Math.exp(-dt*4.2); inercia.x *= f; inercia.y *= f; } }
  const v = teclas(); if(v[0] || v[1]){ const q = dt*420; if(mode === 'over'){ ov.lon += v[0]*dt*.8; ov.lat = clamp(ov.lat+v[1]*dt*.8,-1.35,1.35); } else if(mode === 'libre') moverLibre(-v[0]*q,v[1]*q); else if(mode === 'foco'){ mode = 'libre'; fo.place = null; } }
  const target = mode === 'over' ? poseOver() : mode === 'viaje' && viaje ? poseViaje(dt) : poseFocus();
  if(flight){ flight.t += dt/flight.dur; const k = easeIO(Math.min(1,flight.t)), A = flight.from, ra = A.pos.length(), rb = target.pos.length(), da = A.pos.clone().normalize(), db = target.pos.clone().normalize(), ang = da.angleTo(db);
    const dir = ang < 1e-4 ? db : da.clone().multiplyScalar(Math.sin((1-k)*ang)).addScaledVector(db,Math.sin(k*ang)).divideScalar(Math.sin(ang)), r = lerp(ra,rb,k)+Math.sin(Math.PI*k)*Math.min(26,ang*16);
    applyPose({ pos:dir.multiplyScalar(r), look:A.look.clone().lerp(target.look,k), up:A.up.clone().lerp(target.up,k).normalize() }); if(flight.t >= 1) flight = null; } else applyPose(target);
  const wide = innerWidth > 760, open = document.body.classList.contains('panel-open') && !document.body.classList.contains('panel-min'), tx = open && wide ? 200 : 0, ty = open && !wide ? innerHeight*.26 : 0, q = Math.min(1,dt*5);
  viewShift.x += (tx-viewShift.x)*q; viewShift.y += (ty-viewShift.y)*q; if(Math.abs(viewShift.x)+Math.abs(viewShift.y) > .5) camera.setViewOffset(innerWidth,innerHeight,viewShift.x,viewShift.y,innerWidth,innerHeight); else if(camera.view) camera.clearViewOffset();
}
/* ---------- Mouse, dedos y teclado ---------- */
let dragging = false, downAt = null, moved = 0, boton = 0, gesto = null; const pointers = new Map(), apretadas = new Set();
function teclas(){ const a = apretadas; return [(a.has('d') ? 1 : 0)-(a.has('a') ? 1 : 0),(a.has('w') ? 1 : 0)-(a.has('s') ? 1 : 0)]; }
canvas.addEventListener('contextmenu',e => e.preventDefault());
canvas.addEventListener('pointerdown',e => { try { canvas.setPointerCapture(e.pointerId); } catch(_){} document.body.classList.add('touched'); pointers.set(e.pointerId,{ x:e.clientX, y:e.clientY }); boton = e.button; inercia.x = inercia.y = 0; if(pointers.size === 1){ downAt = { x:e.clientX, y:e.clientY, t:performance.now() }; moved = 0; } gesto = null; });
canvas.addEventListener('pointermove',e => { const prev = pointers.get(e.pointerId); if(!prev){ if(e.pointerType === 'mouse') sobreMapa(e); return; } const dx = e.clientX-prev.x, dy = e.clientY-prev.y; pointers.set(e.pointerId,{ x:e.clientX, y:e.clientY }); moved += Math.abs(dx)+Math.abs(dy);
  if(pointers.size === 2){ const [a,b] = [...pointers.values()], g = { d:Math.hypot(a.x-b.x,a.y-b.y), a:Math.atan2(b.y-a.y,b.x-a.x), y:(a.y+b.y)/2 }; if(gesto){ zoom(gesto.d/g.d,(a.x+b.x)/2,(a.y+b.y)/2); if(mode !== 'over'){ let t = g.a-gesto.a; if(t > Math.PI) t -= 2*Math.PI; if(t < -Math.PI) t += 2*Math.PI; fo.yaw += t; fo.tilt = clamp(fo.tilt-(g.y-gesto.y)*.004,.12,1.32); } } gesto = g; return; }
  if(moved > 5){ if(!dragging){ dragging = true; canvas.classList.add('dragging'); } if(flight) return; stopTour(); const orb = boton === 2 || e.ctrlKey || e.shiftKey;
    if(mode === 'over'){ const k = .0042*ov.dist/homeDist(); ov.lon -= dx*k; ov.lat = clamp(ov.lat+dy*k,-1.35,1.35); inercia.x = dx; inercia.y = dy; }
    else if(mode === 'libre' && !orb){ moverLibre(dx,dy); inercia.x = dx; inercia.y = dy; } else { fo.yaw -= dx*.006; fo.tilt = clamp(fo.tilt-dy*.005,.12,Math.max(1.32,fo.tilt)); } } });
const endPointer = e => { if(!pointers.has(e.pointerId)) return; pointers.delete(e.pointerId); gesto = null; if(!pointers.size){ if(moved <= 5 && downAt && e.type === 'pointerup' && boton === 0) tocar(e); else if(performance.now()-ultMov > 90) inercia.x = inercia.y = 0; dragging = false; canvas.classList.remove('dragging'); downAt = null; } };
let ultMov = 0; canvas.addEventListener('pointermove',() => ultMov = performance.now()); canvas.addEventListener('pointerup',endPointer); canvas.addEventListener('pointercancel',endPointer);
canvas.addEventListener('wheel',e => { e.preventDefault(); document.body.classList.add('touched'); zoom(Math.exp(clamp(e.deltaY,-240,240)*.0013),e.clientX,e.clientY); },{ passive:false });
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ESF = new THREE.Sphere(V3(),R+.03);
function apuntar(x,y){ ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1); ray.setFromCamera(ndc,camera); return ray; }
function suelo(x,y){ const p = V3(); return apuntar(x,y).ray.intersectSphere(ESF,p) ? p.normalize() : null; }
function zoom(f,x=innerWidth/2,y=innerHeight/2){ if(flight) return;
  if(mode === 'over'){ const d = ov.dist*f; if(d < R*1.62 && f < 1){ const n = suelo(x,y); if(n){ const c = camera.position.clone().normalize(); const m = c.lerp(n,.6).normalize(); irA(...dirToP(m),18,{ tilt:.55, dur:1.0 }); return; } } ov.dist = clamp(d,R*1.6,homeDist()*1.7); }
  else if(mode === 'viaje') fo.dist = clamp(fo.dist*f,.6,4); else { const d = fo.dist*f; if(d > 34 && f > 1){ if(fo.place) closePanel(true); aGeneral(); return; } if(mode === 'libre' && f < 1 && d > 1.8){ const n = suelo(x,y); if(n) marco(fo.n.clone().lerp(n,(1-f)*.75).normalize()); } fo.dist = clamp(d,1.7,36); } }
// Un toque: primero los lugares, después los vehículos y, si no, el barrio
function tocar(e){ if(juego.on){ juegoToca(e.clientX,e.clientY); return; } apuntar(e.clientX,e.clientY); const hit = ray.intersectObjects(hitBoxes,false)[0], g = V3(), hs = ray.ray.intersectSphere(ESF,g); if(hit && (!hs || hit.distance < g.distanceTo(camera.position)+1)){ select(hit.object.userData.place.id); return; }
  const c = camera.position; let mejor = null, md = .0; const cerca = c.length()-R < 16; if(cerca) for(const v of moviles()){ const d = ray.ray.distanceToPoint(v.pos), l = v.pos.distanceTo(c), a = d/l; if(a < .011 && (!mejor || a < md) && (!hs || l < g.distanceTo(c)+.6)){ mejor = v; md = a; } } if(mejor){ subirse(mejor); return; }
  if(hs){ const [px,py] = dirToP(g.normalize()); const doble = performance.now()-(tocar.t||0) < 320; tocar.t = performance.now(); if(doble){ irA(px,py,mode === 'over' ? 12 : Math.max(2.4,fo.dist*.55),{ tilt:mode === 'over' ? .7 : fo.tilt, yaw:mode === 'over' ? 0 : fo.yaw, dur:.9 }); return; } const b = dentro(BARRIOS,px,py) || dentro(PARTIDOS,px,py); if(b) elegirBarrio(b); else if(barrioSel) closePanel(); } }
