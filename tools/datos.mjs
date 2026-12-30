// Convierte los datos abiertos (BA Data, CC BY 2.5 AR; OpenStreetMap, ODbL) en un paquete compacto: src/00-datos.js
// Uso: node tools/datos.mjs <carpeta BA Data> <carpeta OSM>
import fs from 'node:fs'; import path from 'node:path';
const [BA, OSM] = process.argv.slice(2), out = path.join(import.meta.dirname, '..', 'src', '00-datos.js');
const G = f => JSON.parse(fs.readFileSync(path.join(BA, f + '.geojson'), 'utf8')).features;
const O = f => { try { return JSON.parse(fs.readFileSync(path.join(OSM, f + '.json'), 'utf8')).elements; } catch { return []; } };

/* Proyección: igual que en src/10-proyeccion.js. "Ojo de pez" logarítmico con centro en el Obelisco. */
const LAT0 = -34.6037, LON0 = -58.3816, CL = Math.cos(LAT0*Math.PI/180), FA = 54, FC = 4;
const km = ([lo, la]) => [(lo-LON0)*CL*111.32, (la-LAT0)*110.574];
const toP = ([x, y]) => { const d = Math.hypot(x, y); if (d < 1e-9) return [0, 0]; const t = FA*Math.log(1+d/FC); return [t*x/d, t*y/d]; };

/* Geometría */
const segD = (p, a, b) => { const dx = b[0]-a[0], dy = b[1]-a[1], l = dx*dx+dy*dy; let t = l ? ((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0]+dx*t-p[0], a[1]+dy*t-p[1]); };
function dp(pts, tol) { if (pts.length < 3) return pts; const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length-1] = 1; const st = [[0, pts.length-1]];
  while (st.length) { const [i, j] = st.pop(); let m = 0, k = -1; for (let q = i+1; q < j; q++) { const d = segD(pts[q], pts[i], pts[j]); if (d > m) { m = d; k = q; } } if (m > tol) { keep[k] = 1; st.push([i, k], [k, j]); } }
  return pts.filter((_, i) => keep[i]); }
function dpRing(r, tol) { let far = 0, m = 0; r.forEach((p, i) => { const d = Math.hypot(p[0]-r[0][0], p[1]-r[0][1]); if (d > m) { m = d; far = i; } }); if (!far) return []; const a = dp(r.slice(0, far+1), tol), b = dp([...r.slice(far), r[0]], tol); return [...a.slice(0, -1), ...b.slice(0, -1)]; }
const area = r => { let s = 0; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i+1)%r.length]; s += a[0]*b[1]-b[0]*a[1]; } return s/2; };
const cen = r => { let x = 0, y = 0, s = 0; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i+1)%r.length], c = a[0]*b[1]-b[0]*a[1]; x += (a[0]+b[0])*c; y += (a[1]+b[1])*c; s += c; } return s ? [x/3/s, y/3/s] : r[0]; };
const pip = (p, r) => { let c = false; for (let i = 0, j = r.length-1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0]-r[i][0])*(p[1]-r[i][1])/(r[j][1]-r[i][1])+r[i][0]) c = !c; return c; };
const bb = r => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of r) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
const inBB = (p, b) => p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3];
const len = l => { let s = 0; for (let i = 1; i < l.length; i++) s += Math.hypot(l[i][0]-l[i-1][0], l[i][1]-l[i-1][1]); return s; };
const polys = g => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map(p => p[0].map(km));
const lines = g => (g.type === 'LineString' ? [g.coordinates] : g.coordinates).map(l => l.map(km));
// Une tramos sueltos por sus puntas, siguiendo siempre el que menos dobla
function chain(segs, tol = .012) { const left = segs.map(s => s.slice()), res = [];
  while (left.length) { let c = left.pop(); for (let side = 0; side < 2; side++) { for (;;) { const e = c[c.length-1], f = c[Math.max(0, c.length-2)], ang = Math.atan2(e[1]-f[1], e[0]-f[0]); let bi = -1, br = false, bs = 1.1;
        left.forEach((s, i) => { for (const r of [false, true]) { const a = r ? s[s.length-1] : s[0], b = r ? s[s.length-2] : s[1]; if (Math.hypot(a[0]-e[0], a[1]-e[1]) > tol) continue; let t = Math.abs(Math.atan2(b[1]-a[1], b[0]-a[0])-ang); if (t > Math.PI) t = 2*Math.PI-t; if (t < bs) { bs = t; bi = i; br = r; } } });
        if (bi < 0) break; const s = left.splice(bi, 1)[0]; if (br) s.reverse(); c = c.concat(s.slice(1)); } c.reverse(); } res.push(c); } return res; }
// Anillo cerrado de un límite: une por extremos exactos, sin mirar el ángulo
function anillo(segs) { const left = segs.map(s => s.slice()), res = [], K = p => p[0].toFixed(4)+' '+p[1].toFixed(4);
  while (left.length) { const c = left.pop(); for (;;) { const e = K(c[c.length-1]); if (c.length > 3 && e === K(c[0])) break; const i = left.findIndex(s => K(s[0]) === e || K(s[s.length-1]) === e); if (i < 0) break; const s = left.splice(i, 1)[0]; if (K(s[0]) !== e) s.reverse(); c.push(...s.slice(1)); } res.push(c); }
  return res.sort((a, b) => Math.abs(area(b))-Math.abs(area(a)))[0]; }
// Saca los trazados que corren pegados a otro ya aceptado (manos separadas, ramales que comparten vía)
function dedupe(list, near) { const keep = [], cell = new Map(), K = p => Math.floor(p[0]/near)+','+Math.floor(p[1]/near);
  const has = p => { const x = Math.floor(p[0]/near), y = Math.floor(p[1]/near); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (cell.has((x+i)+','+(y+j))) return true; return false; };
  for (const o of list.sort((a, b) => len(b.l)-len(a.l))) { const d = []; for (let i = 1; i < o.l.length; i++) { const a = o.l[i-1], b = o.l[i], n = Math.max(1, Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1])/(near*.7))); for (let k = 0; k < n; k++) d.push([a[0]+(b[0]-a[0])*k/n, a[1]+(b[1]-a[1])*k/n]); } d.push(o.l[o.l.length-1]);
    const runs = []; let cur = []; for (const p of d) { if (has(p)) { if (cur.length > 4) runs.push(cur); cur = []; } else cur.push(p); } if (cur.length > 4) runs.push(cur);
    for (const p of d) cell.set(K(p), 1); for (const r of runs) keep.push({ ...o, l: r }); } return keep; }

/* Escritura: enteros zigzag de largo variable, en centésimas de grado del planeta, por diferencias */
const buf = []; const vi = n => { n = n < 0 ? -2*n-1 : 2*n; do { buf.push((n & 127) | (n > 127 ? 128 : 0)); n = Math.floor(n/128); } while (n); };
const Q = 50; const wline = (l, tag) => { const p = []; for (const q of l.map(toP)) { const r = [Math.round(q[0]*Q), Math.round(q[1]*Q)], z = p[p.length-1]; if (!z || z[0] !== r[0] || z[1] !== r[1]) p.push(r); } vi(p.length); vi(tag); let x = 0, y = 0; for (const [a, b] of p) { vi(a-x); vi(b-y); x = a; y = b; } };

/* Barrios */
const nom = s => ({ 'Nuñez':'Núñez','Agronomia':'Agronomía','Constitucion':'Constitución','Paternal':'La Paternal','San Cristobal':'San Cristóbal','San Nicolas':'San Nicolás','Velez Sarsfield':'Vélez Sarsfield','Villa Del Parque':'Villa del Parque','Villa Gral. Mitre':'Villa General Mitre','Villa Ortuzar':'Villa Ortúzar','Villa Pueyrredon':'Villa Pueyrredón' }[s] || s);
const barrios = G('barrios').map(f => { const r = polys(f.geometry).sort((a, b) => Math.abs(area(b))-Math.abs(area(a)))[0]; return { n: nom(f.properties.nombre), com: f.properties.comuna, r, b: bb(r), ha: Math.round(f.properties.area_metro/1e4) }; });
const barrioDe = p => barrios.findIndex(b => inBB(p, b.b) && pip(p, b.r));
/* Partidos de la Provincia */
const partidos = O('partidos').filter(e => /^Partido/.test(e.tags.name)).map(e => { const segs = e.members.filter(m => m.type === 'way' && m.role !== 'inner' && m.geometry).map(m => m.geometry.map(g => km([g.lon, g.lat]))); const r = anillo(segs); return { n: e.tags.name.replace(/^Partido de(l)? /, ''), r, b: bb(r) }; });
/* Riachuelo y General Paz: los límites que la Ciudad comparte con la Provincia */
const com = new Set(O('partidos').filter(e => /^Comuna/.test(e.tags.name)).flatMap(e => e.members.map(m => m.ref)));
const lim = re => { const s = new Map(); for (const e of O('partidos')) if (re.test(e.tags.name)) for (const m of e.members) if (m.type === 'way' && com.has(m.ref) && m.geometry) s.set(m.ref, m.geometry.map(g => km([g.lon, g.lat]))); return chain([...s.values()], .003).sort((a, b) => len(b)-len(a)); };
const riach = lim(/Avellaneda|Lanús|Lomas de Zamora/), gpaz = lim(/Vicente López|San Martín|Tres de Febrero|La Matanza/);
console.log('riachuelo', riach.map(l => len(l).toFixed(1)).slice(0, 4), 'gral paz', gpaz.map(l => len(l).toFixed(1)).slice(0, 4));

/* Verdes */
const verdes = G('verdes').filter(f => !/CANTERO|PATIO/.test(f.properties.clasificac) && f.geometry).flatMap(f => polys(f.geometry).map(r => ({ r, a: Math.abs(area(r)), n: f.properties.nom_mapa, b: bb(r) }))).filter(v => v.a > .0035 && !/Gral\. Paz/.test(v.n));
/* Manzanas: polígono simplificado + barrio + si es verde */
let nM = 0, nPts = 0; const manz = [];
for (const f of G('manzanas')) for (const r0 of polys(f.geometry)) { const a0 = Math.abs(area(r0)); if (a0 < .0006) continue; let r = dpRing(r0.slice(0, -1), .004+Math.hypot(...cen(r0))*.0006); if (r.length < 3) continue; if (area(r) < 0) r.reverse(); if (r.length > 14) { r = dpRing(r, .012); if (r.length < 3) continue; }
  const c = cen(r), b = barrioDe(c), bx = bb(r); let inG = 0, tot = 0; for (let i = 1; i < 6; i++) for (let j = 1; j < 6; j++) { const p = [bx[0]+(bx[2]-bx[0])*i/6, bx[1]+(bx[3]-bx[1])*j/6]; if (!pip(p, r)) continue; tot++; if (verdes.some(v => inBB(p, v.b) && pip(p, v.r))) inG++; }
  manz.push({ r, t: (b < 0 ? 63 : b)*2 + (tot && inG/tot > .5 ? 1 : 0) }); nM++; nPts += r.length; }
console.log('manzanas', nM, 'puntos', nPts, 'verdes', manz.filter(m => m.t & 1).length);

/* Avenidas con nombre */
const lindo = s => s.replace(/\s*\(.*?\)/g, '').toLowerCase().replace(/^av\.?\s*/, 'Av. ').replace(/^au\.?\s*/, 'Au. ').replace(/\b(gral|cnel|dr|pres|pdte|tte|int|almte|brig)\.\s*/g, m => m[0].toUpperCase()+m.slice(1).trim()+' ').replace(/(^|[\s.])([a-záéíóúñ])/g, (m, a, b) => a+b.toUpperCase()).replace(/\b(De|Del|La|Las|Los|Y)\b/g, (m, a, i) => i > 4 ? m.toLowerCase() : m).replace(/\s+/g, ' ').trim();
const TIL = { 'Av. Gral. F. Fernandez de la Cruz':'Av. Fernández de la Cruz','Av. Del Libertador':'Av. del Libertador','Au. Pdte. Dr. Raul Alfonsin':'Paseo del Bajo','Au. Arturo Illia':'Au. Illia','Au. Dellepiane Luis':'Au. Dellepiane','Au. Hector Campora':'Au. Cámpora','Au. Arturo Frondizi':'Au. Frondizi','Av. Eva Peron':'Av. Eva Perón','Av. Crisologo Larralde':'Av. Crisólogo Larralde','Av. Cnel. Roca':'Av. Coronel Roca','Av. Alvarez Thomas':'Av. Álvarez Thomas','Av. De los Incas':'Av. de los Incas','Av. General las Heras':'Av. Las Heras','Av. Velez Sarsfield':'Av. Vélez Sarsfield','Av. Olazabal':'Av. Olazábal','Av. Alvarez Jonte':'Av. Álvarez Jonte','Av. De los Constituyentes':'Av. de los Constituyentes','Av. Pres. Ramon S. Castillo':'Av. Castillo','Av. Costanera Rafael Obligado':'Av. Costanera','Av. Alte.Brown':'Av. Almirante Brown','Av. De Mayo':'Av. de Mayo','Av. Melian':'Av. Melián','Av. Chorroarin':'Av. Chorroarín','Av. Martin Garcia':'Av. Martín García','Av. Suarez':'Av. Suárez','Av. Gral. Iriarte':'Av. Iriarte','Av. Don Pedro de Mendoza':'Av. Pedro de Mendoza','Av. Dr. Ricardo Balbin':'Av. Ricardo Balbín','Av. Larrazabal':'Av. Larrazábal','Av. Intendente Francisco Rabanal':'Av. Rabanal','Av. Valentin Alsina':'Av. Valentín Alsina', 'Av. Cordoba':'Av. Córdoba','Av. Paseo Colon':'Av. Paseo Colón','Av. San Martin':'Av. San Martín','Av. Pueyrredon':'Av. Pueyrredón','Av. Saenz':'Av. Sáenz','Av. Francisco Beiro':'Av. Francisco Beiró','Av. Entre Rios':'Av. Entre Ríos','Av. Sarmiento':'Av. Sarmiento','Av. 9 de Julio':'Av. 9 de Julio','Av. Cnel. Diaz':'Av. Coronel Díaz','Av. Boedo':'Av. Boedo','Av. Dr. Honorio Pueyrredon':'Av. Honorio Pueyrredón','Av. Diaz Velez':'Av. Díaz Vélez','Av. Jose Maria Moreno':'Av. José María Moreno','Av. Angel Gallardo':'Av. Ángel Gallardo','Av. Raul Scalabrini Ortiz':'Av. Scalabrini Ortiz','Av. Pres. Figueroa Alcorta':'Av. Figueroa Alcorta','Av. Leandro N.Alem':'Av. Leandro N. Alem','Av. Pres. Roque Saenz Peña':'Diagonal Norte','Av. Pres. Julio A.Roca':'Diagonal Sur' };
/* Sentido de circulación: se anota por par de puntos y después vota todo el trazado. 0 doble mano · 1 como viene la línea · 2 al revés */
const SEN = new Map(), kp = p => p[0].toFixed(4)+' '+p[1].toFixed(4); function sentidos(ll, s) { const v = s === 'CRECIENTE' ? 1 : s === 'DECRECIENTE' ? -1 : 0; if (v) for (const l of ll) for (let i = 1; i < l.length; i++) { SEN.set(kp(l[i-1])+'|'+kp(l[i]), v); SEN.set(kp(l[i])+'|'+kp(l[i-1]), -v); } }
const sentido = l => { let s = 0, t = 0; for (let i = 1; i < l.length; i++) { const d = Math.hypot(l[i][0]-l[i-1][0], l[i][1]-l[i-1][1]); t += d; s += d*(SEN.get(kp(l[i-1])+'|'+kp(l[i])) || 0); } return s > t*.5 ? 1 : s < -t*.5 ? 2 : 0; };
const grp = new Map(); for (const f of G('calles')) { const p = f.properties, au = /^(AUTOPISTA|PUENTE)$/.test(p.tipo_c) && /^AU/.test(p.nom_mapa || ''), av = /^(AVENIDA|BOULEVARD)$/.test(p.tipo_c); if (!au && !av || !p.nom_mapa) continue; if (/GRAL\.? PAZ/.test(p.nom_mapa)) continue; let n = lindo(p.nom_mapa); n = TIL[n] || n; const k = n+(au ? '|a' : ''); if (!grp.has(k)) grp.set(k, { n, au, segs: [] }); const ll = lines(f.geometry); grp.get(k).segs.push(...ll); sentidos(ll, p.sentido); }
let av = []; for (const g of grp.values()) { const ch = chain(g.segs, .02).filter(l => len(l) > .25); for (const o of dedupe(ch.map(l => ({ l, s: sentido(l) })), .035)) if (len(o.l) > .3) av.push({ n: g.n, k: g.au ? 2 : 1, s: g.au ? 0 : o.s, l: o.l }); }
av = dedupe(av, .022).filter(o => len(o.l) > .3);
if (gpaz[0]) av.push({ n: 'Av. General Paz', k: 2, l: gpaz[0] });
/* Provincia: rutas y avenidas de OpenStreetMap fuera de la Ciudad */
const fuera = p => barrioDe(p) < 0; const pg = new Map(); for (const w of [...O('aven'), ...O('lejos')]) { const l = w.geometry.map(g => km([g.lon, g.lat])); if (!fuera(l[0]) && !fuera(l[l.length-1])) continue; const mw = /motorway|trunk/.test(w.tags.highway), n = w.tags.name || w.tags.ref || ''; if (!mw && w.tags.highway === 'secondary' && !n) continue; const k = (mw ? 'M' : 'P')+n; if (!pg.has(k)) pg.set(k, { n, mw, segs: new Map() }); pg.get(k).segs.set(w.id, l); }
let pv = []; for (const g of pg.values()) for (const l of chain([...g.segs.values()], .015)) if (len(l) > (g.mw ? 1 : 1.2)) pv.push({ n: g.n, k: g.mw ? 4 : 3, l }); pv = dedupe(pv, .09).filter(o => len(o.l) > .8);
/* La otra orilla: rutas de Uruguay y avenidas de Colonia */
{ const g = new Map(); for (const w of [...O('coloniar'), ...O('coloniac').filter(w => /^(tertiary|primary|trunk)$/.test(w.tags.highway))]) { const n = (w.tags.name || w.tags.ref || '').replace(/^(Ruta \d+).*/, '$1').replace(/^Avenida /, 'Av. '); if (!n) continue; if (!g.has(n)) g.set(n, new Map()); g.get(n).set(w.id, w.geometry.map(q => km([q.lon, q.lat]))); } const l0 = []; for (const [n, m] of g) for (const l of chain([...m.values()], .03)) if (len(l) > (/^Ruta/.test(n) ? 3 : .7)) l0.push({ n, k: 3, l }); pv.push(...dedupe(l0, .09).filter(o => len(o.l) > .6)); console.log('uruguay', l0.length); }
/* Calles comunes de la Ciudad */
let ca = []; { const g = new Map(); for (const f of G('calles')) { const p = f.properties; if (!/^(CALLE|PASAJE)$/.test(p.tipo_c) || !p.nom_mapa || /^Colectora|CANTILO|SIN NOMBRE/i.test(p.nom_mapa)) continue; const n = lindo(p.nom_mapa); if (!g.has(n)) g.set(n, []); const ll = lines(f.geometry); g.get(n).push(...ll); sentidos(ll, p.sentido); }
  for (const [n, s] of g) for (const l of chain(s, .02)) if (len(l) > .22) ca.push({ n, k: 0, s: sentido(l), l }); }
/* Ríos y arroyos del Delta */
const RIO = { 'Río Paraná de las Palmas': 3, 'Río Luján': 2, 'Río Paraná Miní': 2, 'Río Barca Grande': 2, 'Río Carabelas Grande': 1, 'Río Sarmiento': 1, 'Río San Antonio': 1, 'Río Capitán': 1, 'Río Carapachay': 1, 'Río URíon': 1, 'Río de la Reconquista': 1 };
let rios = []; { const g = new Map(); for (const w of [...O('delta'), ...O('costa').filter(w => /Reconquista/.test(w.tags?.name || ''))]) { if (w.tags.waterway === 'stream' || /Canal Gob|Garín|Claro|Tunas|Catonas|Escobar|Morales/.test(w.tags.name)) continue; const l = w.geometry.filter(q => q.lon < -58.385).map(q => km([q.lon, q.lat])); if (l.length < 2) continue; const n = w.tags.name; if (!g.has(n)) g.set(n, []); g.get(n).push(l); }
  for (const [n, s] of g) for (const l of chain(s, .05)) if (len(l) > (RIO[n] ? 1.5 : 2.6)) rios.push({ n: n.replace('URíon', 'Urión'), w: RIO[n] || 0, l }); rios = rios.sort((a, b) => b.w-a.w || len(b.l)-len(a.l)); rios = [3, 2, 1, 0].flatMap(w => rios.filter(r => r.w === w)); }
const nrios = [...new Set(rios.map(r => r.n))];
/* Costa de Uruguay e islas frente a Colonia */
const cos = chain(O('deltac').filter(w => w.geometry[0].lon > -58.2).map(w => w.geometry.map(q => km([q.lon, q.lat]))), .01).sort((a, b) => len(b)-len(a)), islas = cos.slice(1).filter(l => Math.hypot(l[0][0]-l[l.length-1][0], l[0][1]-l[l.length-1][1]) < .02 && len(l) > .5); console.log('costa', len(cos[0]).toFixed(0), 'islas', islas.length);
const nombres = [...new Set([...av, ...pv, ...ca].map(o => o.n))];
/* Trenes */
let vias = []; for (const f of G('vias')) { if (/Chascom|Lobos|Monte|Cañuelas|Zárate|Policl|Capilla/.test(f.properties.ramal)) continue; for (const l of lines(f.geometry)) vias.push({ n: f.properties.linea_2, l }); } vias = dedupe(vias, .06).filter(o => len(o.l) > 1); const lineas = [...new Set(vias.map(v => v.n))];
/* Subte */
const sub = {}; for (const f of G('subred')) { const L = f.properties.nombre.slice(-1); (sub[L] ??= []).push(...lines(f.geometry)); }
const est = {}; for (const f of G('subest')) (est[f.properties.linea] ??= []).push({ n: f.properties.estacion, p: km(f.geometry.coordinates) });
const lp = (l, p) => { let b = 1e9, s = 0, r = 0; for (let i = 1; i < l.length; i++) { const d = segD(p, l[i-1], l[i]); if (d < b) { b = d; r = s; } s += Math.hypot(l[i][0]-l[i-1][0], l[i][1]-l[i-1][1]); } return r; };

const meta = { q: Q, rios: nrios, barrios: barrios.map(b => [b.n, b.com, b.ha]), partidos: partidos.map(p => p.n), nombres, lineas, subte: {} };
vi(barrios.length); barrios.forEach((b, i) => wline(dpRing(b.r.slice(0, -1), .02), i));
vi(partidos.length); partidos.forEach((b, i) => wline(dpRing(b.r.slice(0, -1), .15), i));
vi(manz.length); manz.forEach(m => wline(m.r, m.t));
const gv = verdes.filter(v => v.a > .008); vi(gv.length); gv.forEach(v => wline(dpRing(v.r.slice(0, -1), .012), v.a > .05 ? 1 : 0));
const IN = new Map(nombres.map((n, i) => [n, i])), all = [...av, ...pv]; vi(all.length); all.forEach(o => wline(dp(o.l, o.k > 2 ? .04 : .006), IN.get(o.n)*32+(o.s || 0)*8+o.k));
vi(vias.length); vias.forEach(o => wline(dp(o.l, .02), lineas.indexOf(o.n)));
const ls = Object.keys(sub).sort(); vi(ls.length); ls.forEach((L, i) => { const c = chain(sub[L], .03).sort((a, b) => len(b)-len(a))[0]; wline(dp(c, .01), i); const e = est[L].map(s => ({ ...s, s: lp(c, s.p) })).sort((a, b) => a.s-b.s); meta.subte[L] = e.map(s => [s.n, ...toP(s.p).map(v => +v.toFixed(2))]); });
vi(riach.length ? 1 : 0); if (riach.length) wline(dp(riach[0], .015), 0);
vi(ca.length); const c0 = buf.length; ca.forEach(o => wline(dp(o.l, .01), IN.get(o.n)*32+o.s*8)); const c1 = buf.length;
vi(rios.length); rios.forEach(o => wline(dp(o.l, .06), nrios.indexOf(o.n)*4+o.w));
vi(1+islas.length); [cos[0], ...islas].forEach((l, i) => wline(dp(l, i ? .05 : .035), 0));
console.log('calles', ca.length, 'km', ca.reduce((s, o) => s+len(o.l), 0).toFixed(0), 'KB', ((c1-c0)/1024).toFixed(0), 'mano única', ca.filter(o => o.s).length, 'ríos', rios.length, 'KB', ((buf.length-c1)/1024).toFixed(0));
const b64 = Buffer.from(buf).toString('base64');
fs.writeFileSync(out, '/* Generado por tools/datos.mjs. Fuentes: Buenos Aires Data (GCBA, CC BY 2.5 AR) y © colaboradores de OpenStreetMap (ODbL). */\nconst DATOS = '+JSON.stringify(meta)+';\nconst DATOS_BIN = "'+b64+'";\n');
console.log('avenidas', av.length, 'provincia', pv.length, 'vias', vias.length, 'subte', ls.join(''), Object.values(meta.subte).map(s => s.length).join(','), 'verdes', gv.length, 'KB', (b64.length/1024).toFixed(0), 'meta KB', (JSON.stringify(meta).length/1024).toFixed(0));
console.log([...new Set(av.map(a => a.n))].slice(0, 150).join(' | '));
