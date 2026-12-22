/* ==========================================================================
   Escena, luces y materiales
   ========================================================================== */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true, powerPreference:'high-performance', preserveDrawingBuffer:Q.has('debug') });
renderer.setPixelRatio(Math.min(devicePixelRatio, LITE ? 1.6 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;   // la ciudad no se mueve: las sombras se calculan solo cuando cambia el sol
let sombras = 6; const pedirSombras = (n=1) => { sombras = Math.max(sombras,n); };
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
const ENV = pmrem.fromScene(new RoomEnvironment(), .04).texture; scene.environment = ENV;
const camera = new THREE.PerspectiveCamera(32, innerWidth/innerHeight, .15, 900);
const world = new THREE.Group(); scene.add(world);

const hemi = new THREE.HemisphereLight('#eef5ff','#b8a888',.55); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1dc',2.3); sun.castShadow = true;
sun.shadow.mapSize.setScalar(LITE ? 2048 : 4096); Object.assign(sun.shadow.camera,{ left:-(R+4), right:R+4, top:R+4, bottom:-(R+4), near:60, far:200 });
sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
const moon = new THREE.DirectionalLight('#8ea8ff',0); moon.position.set(.5,.3,1).multiplyScalar(100); scene.add(moon);

const mats = {};
function M(c,o={}){ const k = c+JSON.stringify(o); if(!mats[k]){ mats[k] = new THREE.MeshStandardMaterial({ color:c, roughness:.86, envMapIntensity:.6, ...o }); if(!o.emissive && !o.transparent && !o.side) mats[k].userData.vc = JSON.stringify(o); } return mats[k]; }
const uNoche = { value:0 };   // 0 de día, 1 de noche: compartido por todos los materiales que se iluminan
function nocturno(m,k=.3){ m.onBeforeCompile = s => { s.uniforms.uNoche = uNoche; s.fragmentShader = s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNoche;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb*vec3(1.,.8,.55)*uNoche*${k.toFixed(2)};`); }; m.customProgramCacheKey = () => 'noc'+k; return m; }
const VCM = {};   // un solo material por acabado: el color viaja en los vértices
const vcMat = k => VCM[k] || (VCM[k] = nocturno(new THREE.MeshStandardMaterial({ roughness:.86, envMapIntensity:.6, ...JSON.parse(k), vertexColors:true, userData:{ ya:true } })));
const WATER = new THREE.MeshStandardMaterial({ color:'#86aeb0', roughness:.12, metalness:.05, envMapIntensity:1.1 });
const STEEL = new THREE.MeshStandardMaterial({ color:'#dfe4ea', roughness:.28, metalness:.55, envMapIntensity:1.6 });
const GLASS = new THREE.MeshStandardMaterial({ color:'#a9cde2', roughness:.08, metalness:.3, transparent:true, opacity:.62, envMapIntensity:1.4 });
const LUZ = new THREE.MeshStandardMaterial({ color:'#fff6dc', roughness:.3, emissive:'#ffd27a', emissiveIntensity:0 }), BAROLO_LIGHT = LUZ;
const OBELISK = new THREE.MeshStandardMaterial({ color:'#f3efe6', roughness:.7, emissive:'#fff0d2', emissiveIntensity:0 });
const PLANET_RING = new THREE.MeshStandardMaterial({ color:'#e9edf2', roughness:.4, metalness:.3, emissive:'#7f6bff', emissiveIntensity:0 });

const B = (w,h,d) => new THREE.BoxGeometry(w,h,d);
const Cy = (rt,rb,h,s=14) => new THREE.CylinderGeometry(rt,rb,h,s);
const Sp = (r,ws=18,hs=12,tl=Math.PI) => new THREE.SphereGeometry(r,ws,hs,0,Math.PI*2,0,tl);
const pyramid = (r,h) => { const g = Cy(0,r,h,4); g.rotateY(Math.PI/4); return g; };
const frustum = (rt,rb,h,sx=1,sz=1) => { const g = Cy(rt,rb,h,4); g.rotateY(Math.PI/4); g.scale(sx,1,sz); return g; };
function gable(w,h,d){ const s = new THREE.Shape(); s.moveTo(-w/2,0); s.lineTo(w/2,0); s.lineTo(0,h); s.closePath(); const g = new THREE.ExtrudeGeometry(s,{ depth:d, bevelEnabled:false }); g.translate(0,0,-d/2); return g; }
function add(g,geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){ const m = new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.rotation.set(rx,ry,rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; }
function rod(g,a,b,r,mat,seg=8){ const d = b.clone().sub(a), m = add(g,Cy(r,r,d.length(),seg),mat); m.position.copy(a).addScaledVector(d,.5); m.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize()); return m; }
// Fila de ventanas sobre una fachada: eje 'z' (frente/fondo) o 'x' (laterales)
function windows(g,mat,n,len,y,off,w=.1,h=.16,axis='z'){ for(let i=0;i<n;i++){ const t = -len/2+len*(i+.5)/n; if(axis==='z') add(g,B(w,h,.02),mat,t,y,off); else add(g,B(.02,h,w),mat,off,y,t); } }
function palm(g,x,z,s=1){ const tr = M('#8a6b4b'), lf = M('#5f9a45'); add(g,Cy(.018*s,.026*s,.5*s,6),tr,x,.25*s,z);
  for(let i=0;i<6;i++){ const l = add(g,B(.26*s,.012,.07*s),lf,x,.5*s,z,0,i*Math.PI/3,-.35); l.translateX(.11*s); } }
function cypress(g,x,z,s=1){ add(g,Cy(0,.07*s,.36*s,7),M('#3f6f3a'),x,.2*s,z); }
const copa = (g,x,z,r=.14,c='#5f9a45',y=.2) => { add(g,Cy(.014,.02,y,5),M('#6b4c38'),x,y/2,z); add(g,new THREE.IcosahedronGeometry(r,0),M(c),x,y+r*.6,z); };
// Anillo elíptico extruido: tribunas de estadio
function anillo(rx,rz,t,h,y0=0){ const s = new THREE.Shape(); s.absellipse(0,0,rx+t,rz+t,0,Math.PI*2,false); const o = new THREE.Path(); o.absellipse(0,0,rx,rz,0,Math.PI*2,true); s.holes.push(o);
  const g = new THREE.ExtrudeGeometry(s,{ depth:h, bevelEnabled:false, curveSegments:36 }); g.rotateX(Math.PI/2); g.translate(0,y0+h,0); return g; }

// Une todas las piezas fijas de un monumento: uno o dos draw calls por monumento
const _cc = new THREE.Color();
function mergeStatic(g){
  g.updateMatrixWorld(true); const buckets = new Map(), drop = [];
  g.traverse(o => { if(!o.isMesh) return; for(let p=o; p && p!==g; p=p.parent) if(p.userData.dyn) return;
    let geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for(const k of Object.keys(geo.attributes)) if(k!=='position' && k!=='normal' && !(k==='color' && o.material.userData.ya)) geo.deleteAttribute(k);
    geo.applyMatrix4(o.matrixWorld); let key = o.material;
    if(key.userData.vc !== undefined){ const n = geo.attributes.position.count, c = new Float32Array(n*3); _cc.copy(key.color); for(let i=0;i<n;i++) _cc.toArray(c,i*3); geo.setAttribute('color',new THREE.BufferAttribute(c,3)); key = vcMat(key.userData.vc); }
    (buckets.get(key) || buckets.set(key,[]).get(key)).push(geo); drop.push(o); });
  for(const o of drop) o.parent.remove(o);
  for(const [mat,list] of buckets){ const m = new THREE.Mesh(mergeGeometries(list),mat); m.castShadow = m.receiveShadow = true; g.add(m); }
  return g;
}
