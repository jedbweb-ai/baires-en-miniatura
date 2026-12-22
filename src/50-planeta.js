/* ==========================================================================
   Planeta: terreno, suelo pintado, agua, nubes y atmósfera
   ========================================================================== */
const TG = 105;   // el suelo de la ciudad se pinta en un lienzo que cubre hasta TG grados del centro
const RIOS = [ // [ancho, puntos]: el Luján, el Paraná de las Palmas, arroyos del Delta y el Reconquista
  [.42,[[-34.33,-58.78],[-34.38,-58.66],[-34.405,-58.592],[-34.42,-58.555],[-34.44,-58.515],[-34.452,-58.488]]],
  [.6,[[-34.05,-59.02],[-34.18,-58.78],[-34.27,-58.6],[-34.31,-58.46],[-34.325,-58.38]]],
  [.24,[[-34.41,-58.582],[-34.36,-58.61],[-34.3,-58.6],[-34.275,-58.585]]], [.24,[[-34.424,-58.55],[-34.37,-58.54],[-34.32,-58.52],[-34.3,-58.49]]],
  [.2,[[-34.43,-58.53],[-34.38,-58.5],[-34.35,-58.46]]], [.2,[[-34.418,-58.565],[-34.47,-58.605],[-34.52,-58.66],[-34.6,-58.75]]] ].map(([w,l]) => [w,denso(densifyP(l,.8),1)]);
const FIELDS = ['#b7cc72','#d3c584','#9fbf62','#c8b878','#a9c979','#dccc8e','#c0d27f'].map(c => new THREE.Color(c));
function heightAt(px,py){ const sd = AGUA(px,py), th = Math.hypot(px,py); let h = R;
  if(sd > 0) h = R-.12-Math.min(.9,sd*.28); else if(sd > -.4) h = R-.12*(1+sd/.4);
  if(sd < 0 && th > 105){ let q = 1; for(const p of LEJOS) q = Math.min(q,smooth(5,11,Math.hypot(px-p[0],py-p[1]))); h += smooth(105,140,th)*vnoise(px*.07,py*.07)*.4*smooth(0,-2,sd)*q; } return h; }
const LEJOS = [[-34.921,-57.955],[-34.566,-59.115],[-34.425,-58.575],[-34.47,-57.835],[-34.888,-58.02],[-34.822,-58.536]].map(l => llToP(...l));   // pueblos sobre terreno llano
let planetWater = null, atmosphere = null, clouds = null, waterN = null;
function pathTierra(x,X){ const c = (l,dir) => { const p = densifyP(l,1), a = p[0], z = p[p.length-1]; let t0 = Math.atan2(z[1],z[0]), t1 = Math.atan2(a[1],a[0]); if(dir < 0) while(t1 > t0) t1 -= 2*Math.PI; else while(t1 < t0) t1 += 2*Math.PI; const o = [...p]; for(let k=0;k<=24;k++){ const t = lerp(t0,t1,k/24); o.push([Math.cos(t)*290,Math.sin(t)*290]); } return o; };
  const sub = l => { l.forEach((p,i) => i ? x.lineTo(...X(p)) : x.moveTo(...X(p))); x.closePath(); };
  x.beginPath(); sub(c(COSTA_AR,-1)); for(const b of BARRIOS){ const r = superficie(b.r) > 0 ? [...b.r].reverse() : b.r; sub(r); } }
function pintarSuelo(){
  const N = LITE ? 2048 : 4096, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), S = N/(2*TG), X = p => [(p[0]+TG)*S, (TG-p[1])*S];
  const poly = l => { x.beginPath(); l.forEach((p,i) => i ? x.lineTo(...X(p)) : x.moveTo(...X(p))); x.closePath(); };
  const linea = (l,w,col) => { x.strokeStyle = col; x.lineWidth = w*S/U; x.lineJoin = x.lineCap = 'round'; x.beginPath(); l.forEach((p,i) => i ? x.lineTo(...X(p)) : x.moveTo(...X(p))); x.stroke(); };
  // Gran Buenos Aires: se va abriendo hacia el campo
  const g = x.createRadialGradient(N/2,N/2,0,N/2,N/2,N/2); g.addColorStop(0,'rgba(168,166,152,1)'); g.addColorStop(.72,'rgba(170,170,146,.95)'); g.addColorStop(.86,'rgba(172,180,136,.6)'); g.addColorStop(1,'rgba(172,190,130,0)'); x.fillStyle = g; x.fillRect(0,0,N,N);
  for(const b of BARRIOS){ const k = hash(b.i,7); poly(b.r); x.fillStyle = `rgb(${156+k*8|0},${154+k*8|0},${151+k*6|0})`; x.fill(); }
  for(const v of GEO.vias) linea(v.l,.13,'#8d8675');
  for(const v of GEO.verdes){ poly(v.l); x.fillStyle = v.t ? '#79ae58' : '#83b461'; x.fill(); if(v.t){ x.strokeStyle = '#d9cfb4'; x.lineWidth = .035*S/U; x.stroke(); } }
  // senderos claros en los parques grandes
  for(const v of GEO.verdes){ const b = bbox(v.l); if((b[2]-b[0])*(b[3]-b[1]) < 1.2) continue; const m = centro(v.l); x.save(); poly(v.l); x.clip(); for(let i=0;i<4;i++){ const a = hash(v.l.length,i)*3+i*.8; linea([[m[0]-Math.cos(a)*9,m[1]-Math.sin(a)*9],[m[0],m[1]],[m[0]+Math.cos(a+.3)*9,m[1]+Math.sin(a+.3)*9]],.03,'#cfc5a6'); } x.restore(); }
  { const L = (la,lo,a,b,g,c) => { const q = X(llToP(la,lo)), e = escala(...llToP(la,lo))*S/U; x.save(); x.translate(...q); x.rotate(g); x.beginPath(); x.ellipse(0,0,a*e,b*e,0,0,7); x.fillStyle = c; x.fill(); x.restore(); };   // Reserva Ecológica
    for(let i=0;i<70;i++){ const a = hash(i,41), b = hash(i,42); L(-34.6225+b*.031,-58.3535+a*.0125,.06+hash(i,43)*.12,.04+hash(i,44)*.07,a*3,["#9cb865","#b9b56c","#6f9f4d","#a8bd72"][i%4]); } for(const [la,lo,a,b,g] of [[-34.6005,-58.3510,.24,.12,.5],[-34.6075,-58.3518,.32,.13,1.4],[-34.6150,-58.3505,.27,.12,1.7],[-34.6195,-58.3475,.16,.1,.4]]){ L(la,lo,a+.03,b+.03,g,"#a89f6a"); L(la,lo,a,b,g,"#6f9aa0"); }
    linea(densifyP([[-34.5985,-58.3530],[-34.5975,-58.3465],[-34.6050,-58.3435],[-34.6130,-58.3435],[-34.6200,-58.3440],[-34.6225,-58.3500],[-34.6130,-58.3545],[-34.5985,-58.3530]]),.045,"#ddd0aa"); linea(densifyP([[-34.6060,-58.3545],[-34.6085,-58.3435]]),.035,"#ddd0aa"); }
  linea(RIACH,.62,'#a89d86');
  x.globalCompositeOperation = 'source-atop'; x.strokeStyle = '#d8caa4'; x.lineWidth = .22*S/U; pathTierra(x,X); x.stroke();
  x.globalCompositeOperation = 'destination-in'; x.fillStyle = '#000'; pathTierra(x,X); x.fill('nonzero');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function buildPlanet(){
  const NT = LITE ? 200 : 280, NA = LITE ? 320 : 460, pos = [], nor = [], col = [], uv = [], idx = [], c = new THREE.Color(), d = V3(), W1 = new THREE.Color('#a59f86'), W2 = new THREE.Color('#5f8583'), SAND = new THREE.Color('#e3d4ab'), VERDE = new THREE.Color('#93c062');
  for(let i=0;i<=NT;i++) for(let j=0;j<=NA;j++){ const th = i/NT*180, a = j/NA*Math.PI*2, px = Math.cos(a)*th, py = Math.sin(a)*th; pToDir(px,py,d); const h = heightAt(px,py), sd = AGUA(px,py);
    pos.push(d.x*h,d.y*h,d.z*h); nor.push(d.x,d.y,d.z); uv.push(px/(2*TG)+.5,py/(2*TG)+.5);
    if(sd > 0) c.copy(W1).lerp(W2,smooth(0,5,sd)); else { const nz = vnoise(px*.4,py*.4); c.copy(FIELDS[Math.floor(hash(Math.floor((px+py*.3)/4.5+500),Math.floor((py-px*.3)/4.5+500))*97)%7]).lerp(VERDE,nz*.4); if(sd > -.55) c.lerp(SAND,smooth(-.55,-.15,sd)); }
    col.push(c.r,c.g,c.b,sd > 0 ? 0 : smooth(-.25,-.7,sd)); }
  for(let i=0;i<NT;i++) for(let j=0;j<NA;j++){ const a = i*(NA+1)+j, b = a+NA+1; idx.push(a,b,a+1, a+1,b,b+1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); geo.setAttribute('color',new THREE.Float32BufferAttribute(col,4)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.setIndex(idx);
  const mat = new THREE.MeshStandardMaterial({ vertexColors:true, map:pintarSuelo(), roughness:.96, envMapIntensity:.35 });
  // el lienzo pintado manda donde es opaco; más allá, el color del campo
  mat.onBeforeCompile = s => { s.uniforms.uNoche = uNoche; s.fragmentShader = s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNoche;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance += suelo.rgb*suelo.a*vec3(1.,.6,.28)*uNoche*.55;').replace('#include <map_fragment>','vec4 suelo = vec4(0.); if(all(lessThan(abs(vMapUv-.5),vec2(.499)))) suelo = texture2D(map,vMapUv);').replace('#include <color_fragment>',`vec2 pp = (vMapUv-.5)*210., gg = mat2(.94,.34,-.34,.94)*pp/3.4; gg.x += floor(gg.y)*.37; vec2 ci = floor(gg), cf = fract(gg); float hh = fract(sin(dot(ci,vec2(12.9898,78.233)))*43758.5453), h3 = fract(hh*17.31);
   vec3 cam = hh < .2 ? vec3(.46,.61,.2) : hh < .38 ? vec3(.66,.61,.29) : hh < .56 ? vec3(.38,.56,.17) : hh < .74 ? vec3(.58,.65,.28) : hh < .88 ? vec3(.43,.6,.21) : vec3(.72,.64,.36);
   cam *= .97+.035*step(.5,fract((h3 > .5 ? cf.x : cf.y)*(8.+floor(h3*5.)))); vec2 bo = min(cf,1.-cf), fw = fwidth(gg); cam = mix(vec3(.31,.47,.15),cam,smoothstep(.006,.02+max(fw.x,fw.y),min(bo.x,bo.y)));
   vec3 tierra = mix(vColor.rgb, cam, vColor.a*.85); diffuseColor.rgb = mix(tierra, suelo.rgb/max(suelo.a,.01), suelo.a);`); };
  const mesh = new THREE.Mesh(geo,mat); mesh.receiveShadow = true; world.add(mesh);
  // Agua: marrón "color león" cerca de la costa, más verde río adentro, con ondas que se mueven
  const wg = new THREE.SphereGeometry(R-.06,150,90), wp = wg.attributes.position, wc = new Float32Array(wp.count*3), C1 = new THREE.Color('#b9b29a'), C2 = new THREE.Color('#86aeb0');
  for(let i=0;i<wp.count;i++){ d.fromBufferAttribute(wp,i).normalize(); const [px,py] = dirToP(d); c.copy(C1).lerp(C2,smooth(.2,7,AGUA(px,py))); c.toArray(wc,i*3); } wg.setAttribute('color',new THREE.BufferAttribute(wc,3));
  const nc = document.createElement('canvas'); nc.width = nc.height = 128; const nx = nc.getContext('2d'), im = nx.createImageData(128,128), H = (a,b) => { let v = 0; for(const [x,y,k,f] of [[2,3,1,0],[-4,3,.8,1],[5,2,.7,2],[-3,-6,.6,4],[7,-5,.5,3],[9,6,.35,5],[-8,9,.35,1.5]]) v += k*Math.sin((a*x+b*y)*2*Math.PI/128+f); return v*.55; };
  for(let b=0;b<128;b++) for(let a=0;a<128;a++){ const o = (b*128+a)*4; im.data[o] = 128+(H(a+1,b)-H(a-1,b))*150; im.data[o+1] = 128+(H(a,b+1)-H(a,b-1))*150; im.data[o+2] = 255; im.data[o+3] = 255; } nx.putImageData(im,0,0);
  waterN = new THREE.CanvasTexture(nc); waterN.wrapS = waterN.wrapT = THREE.RepeatWrapping; waterN.repeat.set(60,30);
  planetWater = new THREE.Mesh(wg,new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.28, metalness:.04, transparent:true, opacity:.9, envMapIntensity:.75, normalMap:waterN, normalScale:new THREE.Vector2(.05,.05) })); planetWater.receiveShadow = true; world.add(planetWater);
  atmosphere = new THREE.Mesh(new THREE.SphereGeometry(R*1.075,64,48),new THREE.ShaderMaterial({ transparent:true, depthWrite:false, side:THREE.BackSide, blending:THREE.AdditiveBlending, uniforms:{ c:{ value:new THREE.Color('#ffffff') }, k:{ value:.5 } },
    vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 c;uniform float k;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(vN,vV)),2.6);gl_FragColor=vec4(c*f*k,f*k);}' })); scene.add(atmosphere);
}
// Nubes de papel: derivan despacio y se corren cuando uno se acerca
let nubeMat = null;
function buildClouds(){
  clouds = new THREE.Group(); world.add(clouds); const r = rng(19), puff = new THREE.IcosahedronGeometry(1,1); nubeMat = new THREE.MeshStandardMaterial({ color:'#ffffff', roughness:1, flatShading:true, transparent:true, opacity:.94, envMapIntensity:.9 });
  const list = []; for(let i=0;i<(LITE ? 10 : 18);i++){ const th = 60+r()*100, a = r()*Math.PI*2, f = frameAt(Math.cos(a)*th,Math.sin(a)*th), n = 4+Math.floor(r()*4); for(let k=0;k<n;k++) list.push({ p:f.n.clone().multiplyScalar(R+5.2+r()*.5).addScaledVector(f.e,(k-n/2)*.85+r()*.3).addScaledVector(f.s,(r()-.5)*.9), s:.45+r()*.55, n:f.n }); }
  const im = new THREE.InstancedMesh(puff,nubeMat,list.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(); list.forEach((o,i) => { q.setFromUnitVectors(V3(0,1,0),o.n); im.setMatrixAt(i,m.compose(o.p,q,V3(o.s*1.25,o.s*.62,o.s))); }); clouds.add(im); im.frustumCulled = false;
}
