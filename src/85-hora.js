/* ==========================================================================
   La hora del día: sol, cielo, luces y sombras
   ========================================================================== */
let hora = 15.4, horaV = 15.4, nightK = 0, night = false;
const C3 = c => new THREE.Color(c), mezcla = (a,b,c,g,n,o) => o.copy(a).lerp(b,g).lerp(c,n);
const CIELO = { dia:['#fbf4e8','#d4e6f3','#b9d5ea'].map(C3), oro:['#ffecd2','#f4d0b8','#b8a6c4'].map(C3), noche:['#1c2a48','#0e1628','#070b16'].map(C3) }, SOL = { dia:C3('#fff1dc'), oro:C3('#ffb176') }, HS = { dia:C3('#eef5ff'), oro:C3('#ffd9c2'), noche:C3('#4a5f9a') }, HG = { dia:C3('#d8cfbf'), oro:C3('#cdb29f'), noche:C3('#1b2233') }, AG = { dia:C3('#ffffff'), oro:C3('#ffd2b0'), noche:C3('#39506c') };
const RELLENO = { dia:C3('#fff3e2'), noche:C3('#8ea8ff'), p:V3(50,30,100) };
const _c1 = new THREE.Color(); let cieloPrev = -1, stars = null, haces = [];
function buildStars(){ const n = 1400, p = new Float32Array(n*3), r = rng(77); for(let i=0;i<n;i++){ const u = r()*2-1, t = r()*7, s = Math.sqrt(1-u*u); p.set([s*Math.cos(t)*420,u*420,s*Math.sin(t)*420],i*3); } const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); stars = new THREE.Points(g,new THREE.PointsMaterial({ color:'#ffffff', size:1.7, sizeAttenuation:false, transparent:true, opacity:0, depthWrite:false })); scene.add(stars); }
function setHora(h,ya=false){ hora = (h+24)%24; if(ya) horaV = hora; const n = hora < 6.4 || hora > 19.6; if(n !== night){ night = n; document.documentElement.dataset.theme = n ? 'dark' : 'light'; } pintarHora(); }
const setNight = v => setHora(v ? 21.5 : 15.4);
function stepHora(dt,t){
  let d = hora-horaV; if(d > 12) d -= 24; if(d < -12) d += 24; const mov = Math.abs(d) > .004; if(mov){ horaV = (horaV+d*Math.min(1,dt*2.4)+24)%24; } else horaV = hora;
  const h = horaV, dia = smooth(5.7,7.5,h)*(1-smooth(18.7,20.3,h)), b = (c,w) => Math.exp(-(((h-c)/w)**2)), oro = Math.max(b(6.9,.9),b(18.8,1.1)); nightK = 1-dia; const k = nightK, g = oro*(1-k*.6);
  const a = clamp((h-6.1)/13.4,.02,.98)*Math.PI, sd = _pd.set(Math.cos(a)*.95,.24+.2*Math.sin(a),.5+.95*Math.sin(a)).normalize(); if(mov || sombras > 0){ FS.dir.copy(sd); enfocarSol(FOCO.copy(FS.c),FS.ext,true); }
  hemi.intensity = lerp(1.05,.2,k); mezcla(HS.dia,HS.oro,HS.noche,g,k,hemi.color); mezcla(HG.dia,HG.oro,HG.noche,g,k,hemi.groundColor); sun.color.copy(SOL.dia).lerp(SOL.oro,g); sun.intensity = lerp(lerp(2.0,2.2,g),.0,smooth(.35,.95,k)); { // de noche es la luna; de día, un relleno suave que acompaña a la cámara y aclara la cara del planeta que queda lejos del sol
    const u = _pd.copy(camera.position).normalize(), bajo = smooth(.75,-.1,u.dot(FS.dir)); moon.intensity = .8*k+1.35*bajo*(1-k); moon.color.copy(RELLENO.dia).lerp(RELLENO.noche,k); moon.position.copy(RELLENO.p).multiplyScalar(k).addScaledVector(u,100*(1-k)); } renderer.toneMappingExposure = lerp(1,.98,k);
  if(planetWater){ mezcla(AG.dia,AG.oro,AG.noche,g*.7,k,planetWater.material.color); waterN.offset.set(t*.004,t*.0025); uAgua.value = t%628.3; planetWater.material.envMapIntensity = .75*(1-k*.8); }
  const env = k > .6 ? null : ENV; if(scene.environment !== env) scene.environment = env;
  uNoche.value = smooth(.3,1,k); for(const m of roadMats) m.emissiveIntensity = k*1.05; if(lampMat) lampMat.emissiveIntensity = k*3.4; if(luzMat) luzMat.opacity = smooth(.3,.8,k)*.95; if(nombreMat) nombreMat.opacity = lerp(.88,.6,k);
  if(corrMat) corrMat.emissiveIntensity = lerp(.5,1.7,k); for(const m of neones) m.emissiveIntensity = lerp(.3,1.25,k)*(.86+.14*Math.sin(t*3+m.userData.f)*(Math.sin(t*17+m.userData.f*5) > .96 ? 0 : 1));
  OBELISK.emissiveIntensity = k*.62; RELLENO.emissiveIntensity = k*2.4; for(const L of SUBTE) if(L.mat) L.mat.emissiveIntensity = (lineaSel && lineaSel !== L ? .1 : .4)+k*.8;
  if(stars) stars.material.opacity = k*.95; if(nubeMat){ nubeMat.color.copy(_c1.set('#ffffff')).lerp(SOL.oro,g*.35).lerp(_c1.set('#3a4a6e'),k); }
  if(atmosphere){ mezcla(AG.dia,SOL.oro,_c1.set('#6f8cff'),g*.5,k,atmosphere.material.uniforms.c.value); atmosphere.material.uniforms.k.value = lerp(.5,.42,k); }
  for(const z of haces){ z.m.material.opacity = Math.max(k*.2,z.p.faro ? .24 : 0); z.m.visible = z.m.material.opacity > .01; z.g.rotation.y = t*.9+z.f; }
  const key = Math.round(h*40); if(key !== cieloPrev){ cieloPrev = key; const st = document.documentElement.style; ['a','b','c'].forEach((n,i) => st.setProperty('--sky-'+n,'#'+mezcla(CIELO.dia[i],CIELO.oro[i],CIELO.noche[i],g*.95,k,_c1).getHexString())); }
}
// Haz de luz giratorio para el Barolo y el faro de Colonia
function buildHaces(){ const tx = lienzo(64,8,x => { const g = x.createLinearGradient(0,0,64,0); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0,0,64,8); },false); for(const [id,y,l] of [['barolo',3.24,3.4],['colonia',1.24,4.2]]){ const p = PLACES.find(q => q.id === id), g = new THREE.Group(); g.position.y = y; const cg = new THREE.ConeGeometry(.34,l,20,1,true); cg.translate(0,-l/2,0); cg.rotateZ(Math.PI/2); const uv = cg.attributes.uv, ps = cg.attributes.position; for(let i=0;i<uv.count;i++) uv.setXY(i,clamp(ps.getX(i)/l,0,1),.5); const m = new THREE.Mesh(cg,new THREE.MeshBasicMaterial({ map:tx, color:'#ffe9b0', transparent:true, opacity:0, side:THREE.DoubleSide, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false })); g.add(m); p.obj.add(g); haces.push({ p, g, m, f:id === 'barolo' ? 0 : 2 }); } }

/* ---------- Monumentos que se mueven y responden ---------- */
const CB = ['#74acdf','#ffffff','#f2b134'], porId = id => PLACES.find(p => p.id === id);
const ACC = {
  platense:{ es:'¡Gol del Calamar!', en:'Platense goal!', pt:'Gol do Platense!', f:p => lluvia(p,['#6b3a24','#ffffff','#8f5a3c'],240,1) }, movistar:{ es:'¡Que arranque el show!', en:'Start the show!', pt:'Que comece o show!', f:p => { p.show = 14; setHora(21.5); lluvia(p,['#ff2f63','#ffffff','#6f8cff','#f2b134'],160,.9); } },
  konex:{ es:'La Bomba de Tiempo', en:'Bring on the drums', pt:'Que toquem os tambores', f:p => { p.bomba = 12; lluvia(p,['#f26a1b','#f2b134','#ffffff'],110,.8,.8); } }, frutos:{ es:'Lluvia de naranjas', en:'Rain of oranges', pt:'Chuva de laranjas', f:p => lluvia(p,['#f08a24','#f2a33a','#7fb04a'],180,.7) },
  delta:{ es:'Remar en kayak', en:'Paddle a kayak', pt:'Remar de caiaque', f:() => subirse(barcos.find(b => b.n === 'kayak')) }, toros:{ es:'Música en la arena', en:'Music in the ring', pt:'Música na arena', f:p => lluvia(p,['#d8465e','#f2c12e','#ffffff'],180,.7,.7) },
  obelisco:{ es:'¡Festejar!', en:'Celebrate!', pt:'Comemorar!', f:p => { for(let i=0;i<4;i++) setTimeout(() => lluvia(p,CB,100,3.4,1.25),i*420); } },
  corrientes:{ es:'Función de noche', en:'Night show', pt:'Sessão da noite', f:() => setHora(22) },
  mujer:{ es:'Girar el puente', en:'Swing the bridge', pt:'Girar a ponte', f:p => p.gira = !p.gira },
  transbordador:{ es:'Cruzar el Riachuelo', en:'Cross the Riachuelo', pt:'Cruzar o Riachuelo', f:p => p.cruza = !p.cruza },
  floralis:{ es:'Abrir o cerrar la flor', en:'Open or close the flower', pt:'Abrir ou fechar a flor', f:p => p.cerrada = !p.cerrada },
  bombonera:{ es:'¡Gol de Boca!', en:'Boca goal!', pt:'Gol do Boca!', f:p => lluvia(p,['#1e4fa3','#f2c418'],240,1) }, monumental:{ es:'¡Gol de River!', en:'River goal!', pt:'Gol do River!', f:p => lluvia(p,['#ffffff','#d7262e'],240,1) },
  duco:{ es:'¡Gol de Huracán!', en:'Huracán goal!', pt:'Gol do Huracán!', f:p => lluvia(p,['#ffffff','#d2343a'],220,1) }, avellaneda:{ es:'¡Gol!', en:'Goal!', pt:'Gol!', f:p => lluvia(p,['#7fb8e0','#ffffff','#c9252d'],260,1) },
  hipodromo:{ es:'¡Largada!', en:'They’re off!', pt:'Largada!', f:p => p.carrera = 14 }, barolo:{ es:'Prender el faro', en:'Light the beacon', pt:'Acender o farol', f:p => p.faro = !p.faro }, colonia:{ es:'Prender el faro', en:'Light the beacon', pt:'Acender o farol', f:p => p.faro = !p.faro },
  planetario:{ es:'Encender los colores', en:'Turn on the colours', pt:'Acender as cores', f:p => p.luces = !p.luces }, caminito:{ es:'Que suene un tango', en:'Dance a tango', pt:'Dançar um tango', f:p => { p.baile = 9; lluvia(p,['#e5483b','#f2c12e','#2f8fce','#3aa776','#e56aa6'],120,.7,.7); } },
  gonnet:{ es:'Apurar el trencito', en:'Speed up the train', pt:'Acelerar o trenzinho', f:p => p.rapido = 8 }, barriochino:{ es:'Año Nuevo', en:'New Year', pt:'Ano-Novo', f:p => lluvia(p,['#d8342b','#e5b23a','#ffd98a'],220,.9) }, colon:{ es:'¡Bravo!', en:'Bravo!', pt:'Bravo!', f:p => lluvia(p,['#e2486a','#f7d9dd','#ffffff'],160,1.7,.8) },
  aeroparque:{ es:'Subirse a un avión', en:'Board a plane', pt:'Embarcar num avião', f:() => subirse(aviones[0]) }, ezeiza:{ es:'Subirse a un avión', en:'Board a plane', pt:'Embarcar num avião', f:() => subirse(aviones[aviones.length-1]) }, retiro:{ es:'Tomar el tren', en:'Take the train', pt:'Pegar o trem', f:() => subirse(trenes.find(t => t.n === 'Mitre') || trenes[0]) }, constitucion:{ es:'Tomar el tren', en:'Take the train', pt:'Pegar o trem', f:() => subirse(trenes.find(t => t.n === 'Roca') || trenes[0]) }, tigre:{ es:'Subirse a la lancha', en:'Board the launch', pt:'Embarcar na lancha', f:() => subirse(barcos.find(b => b.n === 'lancha')) },
};
function stepMonumentos(dt,t){
  const ap = (o,k,v,vel=2) => o[k] += (v-o[k])*Math.min(1,dt*vel); let p;
  if((p = porId('mujer')).obj) ap(p.obj.userData.puente.rotation,'y',p.gira ? Math.PI/2 : 0,.9);
  if((p = porId('transbordador')).obj){ const w = p.obj.userData.w; ap(p.obj.userData.cabina.position,'z',(p.cruza ? 1 : -1)*w,.8); }
  if((p = porId('floralis')).obj){ const cer = !!p.cerrada !== (nightK > .5), o = p.obj.userData.petals; for(const q of o) ap(q.rotation,'x',cer ? .14 : 1,1.4); }
  if((p = porId('caminito')).obj){ p.baile = Math.max(0,(p.baile||0)-dt); p.gt = (p.gt||0)+dt*(p.baile ? 5 : 1.4); p.obj.userData.tango.rotation.y = p.gt; }
  { p = porId('planetario'); const k = Math.max(nightK,p.luces ? 1 : 0); PLANET_RING.emissiveIntensity = k*1.6; PLANET_RING.emissive.setHSL((t*.06)%1,.75,.55); }
  if((p = porId('hipodromo')).obj){ p.carrera = Math.max(0,(p.carrera||0)-dt); p.obj.userData.caballos.forEach((c,i) => { c.a = (c.a ?? -i*.16)+dt*(p.carrera ? .95+.22*Math.sin(t*.7+i*2.1)+i*.02 : .1); const r = .68+i*.032, x = Math.cos(c.a)*r*1.45, z = Math.sin(c.a)*r*.92; c.position.set(x,Math.abs(Math.sin(t*(p.carrera ? 13 : 4)+i))*(p.carrera ? .018 : .004),z); c.rotation.y = Math.atan2(-Math.cos(c.a)*.92,-Math.sin(c.a)*1.45); }); }
  if((p = porId('movistar')).obj){ p.show = Math.max(0,(p.show||0)-dt); const l = p.obj.userData.led; l.emissive.setHSL(p.show ? (t*.35)%1 : .955,.95,.55); l.emissiveIntensity = p.show ? 1.6+Math.sin(t*11)*.7 : .25+nightK*1.3; }
  if((p = porId('konex')).obj){ p.bomba = Math.max(0,(p.bomba||0)-dt); p.obj.userData.banda.forEach((b,i) => b.position.y = .105+Math.abs(Math.sin(t*(p.bomba ? 9 : 2.2)+i*.9))*(p.bomba ? .045 : .008)); }
  if((p = porId('gonnet')).obj){ p.rapido = Math.max(0,(p.rapido||0)-dt); p.ga = (p.ga||0)+dt*(p.rapido ? 1.5 : .3); p.obj.userData.tren.forEach((v,i) => { const a = p.ga-i*.2; v.position.set(Math.cos(a)*.86,0,Math.sin(a)*.86); v.rotation.y = Math.atan2(-Math.cos(a),-Math.sin(a)); }); }
}
