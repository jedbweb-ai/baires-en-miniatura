/* ==========================================================================
   Entrada, bucle y arranque
   ========================================================================== */
let reveal = null; const easeBack = x => { const c = 1.70158; return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2); };
function startReveal(){ if(REDUCED){ document.documentElement.classList.remove('intro'); return; } for(const p of PLACES){ p.delay = .7+Math.hypot(...p.P)/70; p.obj.scale.setScalar(.001); } reveal = { t:0 }; }
function stepReveal(dt){ if(!reveal) return; const e = reveal.t += dt; let done = true; for(const p of PLACES){ const x = (e-p.delay)/.6; if(x < 1) done = false; p.obj.scale.setScalar(p.ms*(x <= 0 ? .001 : x >= 1 ? 1 : Math.max(.001,easeBack(x)))); } pedirSombras(1); if(done){ reveal = null; pedirSombras(2); document.documentElement.classList.remove('intro'); } }
let last = performance.now(), tT = 0, lentos = 0, cuadros = 0, cuadro = 0;
function resize(){ renderer.setSize(innerWidth,innerHeight,false); camera.aspect = innerWidth/innerHeight; camera.fov = camera.aspect < 1 ? 38 : 32; camera.updateProjectionMatrix(); if(mode === 'over' && !flight) ov.dist = clamp(ov.dist,R*1.6,homeDist()*1.7); }
addEventListener('resize',resize);
const FOCO = V3(), CERO = V3();
function frame(now){ requestAnimationFrame(frame); update(now); }
function update(now){
  const real = (now-last)/1000, dt = Math.min(.05,real); last = now; tT += dt; const t = tT; cuadro++;
  stepReveal(dt); stepHora(dt,t); stepTraffic(dt,t); stepTrains(dt); stepPlanes(dt); stepShips(dt,t); stepPeople(dt,t); stepMonumentos(dt,t); stepPapelitos(dt); stepCamera(dt);
  if(clouds){ clouds.rotation.y = t*.006; const c = smooth(24,48,camera.position.length()-R); nubeMat.opacity = .94*c; clouds.visible = c > .02; }
  if(ringMark.visible) ringMark.material.opacity = .55+.35*Math.sin(t*3); { const cerca = mode !== 'over' && !flight; if(cerca) enfocarSol(mode === 'viaje' && viaje ? viaje.pos : FOCO.copy(fo.n).multiplyScalar(R),clamp((mode === 'viaje' ? 6 : 3)+fo.dist*1.25,6,R+4)); else if(mode === 'over') enfocarSol(CERO,R+4); }
  const som = sombras > 0 && cuadro%2 === 0; if(som){ renderer.shadowMap.needsUpdate = true; sombras--; } if(som || cuadro%5 === 0 || cuadro%5 === 1) stepTrozos(som);
  renderer.render(scene,camera); stepLabels();
  if(t > 4 && !document.hidden && cuadros < 240){ cuadros++; if(real > .034) lentos++; if(cuadros === 240 && lentos > 130) renderer.setPixelRatio(Math.max(1,renderer.getPixelRatio()*.65)), resize(); }
}
const setPct = p => $('pct').style.width = Math.round(p)+'%', tick = () => new Promise(r => setTimeout(r,0));
(async () => { try {
  renderTexts(); resize(); const T0 = performance.now(), reloj = {}, paso = async (n,p,f) => { const a = performance.now(); f(); reloj[n] = Math.round(performance.now()-a); setPct(p); await tick(); };
  setPct(6); await tick(); await paso('planeta',24,() => { pintarOcupado(); buildPlanet(); }); await paso('ciudad',58,buildCity); await paso('lugares',66,placeMonuments); await paso('calles',80,() => { buildStreets(); buildCorrientes(); }); await paso('arboles',88,() => { buildTrees(); buildClouds(); buildStars(); });
  await paso('vida',96,() => { spawnTraffic(); spawnTrains(); buildSubte(); spawnPlanes(); spawnShips(); spawnPeople(); buildPapelitos(); buildHaces(); });
  sun.position.set(-.3,.5,1).multiplyScalar(120); ov.dist = homeDist()*1.5; ov.lon = -1.5; ov.lat = .5; applyPose(poseOver()); stepHora(.016,0); renderer.compile(scene,camera); setPct(100); await tick();
  startReveal(); ov.lon = HOME.lon; ov.lat = HOME.lat; ov.dist = homeDist(); flyTo('over',3.2); $('loader').classList.add('done'); requestAnimationFrame(frame);
  window.__baires = { reloj, conteo, autos:vehiculos.length, info:renderer.info, total:Math.round(performance.now()-T0), select, irA, setHora, setBarrios, elegirBarrio, viajarEn, estado:() => ({ mode, dist:fo.dist, ov:{ ...ov } }), PLACES, BARRIOS, world, RIOS, CONVIA, RUTAS, vehiculos, avanzar:(s=1) => { for(let i=0;i<s*30;i++){ last = performance.now()-33; update(performance.now()); } } };
} catch(err){ console.error(err); document.querySelector('.loader .word').textContent = T('loadErr'); } })();
