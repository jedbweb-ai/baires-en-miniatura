const build = {
 obelisco(){ const g = new THREE.Group(), pave = M('#d9d3c6'), grass = M('#86b562');
  add(g,Cy(1.05,1.08,.05,40),pave,0,.025,0);
  add(g,Cy(.9,.9,.06,40),grass,0,.03,0);
  add(g,B(1.86,.065,.18),pave,0,.033,0); add(g,B(.18,.065,1.86),pave,0,.033,0);
  add(g,B(.66,.07,.66),pave,0,.035,0);
  add(g,B(.5,.14,.5),M('#e9e4d8'),0,.14,0);
  add(g,frustum(.16,.29,4.1),OBELISK,0,.21+2.05,0);
  add(g,pyramid(.16,.36),OBELISK,0,4.31+.18,0);
  const dark = M('#2d3138'); for(const [x,z,ry] of [[0,.121,0],[0,-.121,0],[.121,0,Math.PI/2],[-.121,0,Math.PI/2]]) add(g,B(.05,.08,.012),dark,x,4.05,z,0,ry);
  for(let i=0;i<8;i++){ const a = i/8*Math.PI*2; add(g,Cy(.005,.007,.42,6),M('#dfe3e6'),Math.cos(a)*.98,.24,Math.sin(a)*.98); for(const [c,y] of [['#7db4dc',.425],['#f6f6f2',.4],['#7db4dc',.375]]) add(g,B(.11,.025,.004),M(c),Math.cos(a)*.98+.06,y,Math.sin(a)*.98); }   // banderas
  return g; },

 colon(){ const g = new THREE.Group(), wall = M('#eee0c3'), base = M('#d9c6a2'), roof = M('#6f817c'), dk = M('#3a3a40'), trim = M('#f8f0e2');
  add(g,B(2.5,.3,1.9),base,0,.15,0);
  add(g,B(2.4,.78,1.8),wall,0,.69,0);
  add(g,B(2.52,.07,1.92),trim,0,1.1,0);
  for(const y of [.22,.52,.86]){ windows(g,dk,9,2.1,y,.91,.1,y<.3?.12:.18); windows(g,dk,9,2.1,y,-.91,.1,.16); windows(g,dk,7,1.5,y,1.21,.1,.16,'x'); windows(g,dk,7,1.5,y,-1.21,.1,.16,'x'); }
  add(g,B(1.4,.3,.3),base,0,.15,1.05);
  for(let i=0;i<6;i++) add(g,Cy(.04,.046,.56,10),trim,-.55+i*.22,.58,1.08);
  add(g,B(1.42,.1,.32),trim,0,.91,1.06);
  add(g,B(1.0,.26,.12),wall,0,1.08,1.0);
  add(g,frustum(.95,1.22,.36,1.3,.97),roof,0,1.32,0);
  add(g,Cy(.3,.4,.2,18),wall,0,1.56,0);
  add(g,Sp(.31,20,10,Math.PI/2),roof,0,1.66,0);
  add(g,Cy(.05,.06,.16,10),trim,0,2.0,0); add(g,Sp(.05,10,8),roof,0,2.1,0);
  for(const x of [-1.0,1.0]) add(g,pyramid(.22,.2),roof,x,1.24,.72);
  return g; },

 congreso(){ const g = new THREE.Group(), st = M('#ddd4c2'), stD = M('#c8bda6'), cu = M('#6fa48f',{ roughness:.5, metalness:.25 }), dk = M('#3c3a3b'), wh = M('#f1eadc');
  add(g,B(2.3,.14,1.7),stD,0,.07,-.1);
  add(g,B(2.2,.74,1.6),st,0,.51,-.1);
  add(g,B(2.32,.07,1.72),wh,0,.91,-.1);
  for(const y of [.35,.66]){ windows(g,dk,9,1.9,y,.71,.09,.17); windows(g,dk,9,1.9,y,-.91,.09,.17); windows(g,dk,6,1.3,y,1.11,.09,.17,'x'); windows(g,dk,6,1.3,y,-1.11,.09,.17,'x'); }
  add(g,B(1.2,.06,.42),stD,0,.03,.9); add(g,B(1.1,.06,.34),stD,0,.09,.86); add(g,B(1.0,.06,.28),stD,0,.15,.83);
  for(let i=0;i<8;i++) add(g,Cy(.034,.04,.6,10),wh,-.42+i*.12,.48,.84);
  add(g,B(1.08,.08,.32),wh,0,.82,.82);
  add(g,gable(1.08,.24,.3),wh,0,.86,.82);
  add(g,Cy(.56,.6,.12,28),wh,0,1.0,-.15);
  add(g,Cy(.46,.46,.42,28),st,0,1.27,-.15);
  for(let i=0;i<16;i++){ const a = i/16*Math.PI*2; add(g,Cy(.022,.022,.4,6),wh,Math.cos(a)*.48,1.27,-.15+Math.sin(a)*.48); }
  add(g,Cy(.52,.52,.05,28),wh,0,1.5,-.15);
  const dome = add(g,Sp(.47,28,14,Math.PI/2),cu,0,1.52,-.15); dome.scale.y = 1.35;
  add(g,Cy(.07,.08,.2,10),wh,0,2.25,-.15); add(g,Sp(.08,12,8,Math.PI/2),cu,0,2.35,-.15); add(g,Cy(.008,.008,.18,5),dk,0,2.5,-.15);
  for(const x of [-.95,.95]){ add(g,Cy(.12,.12,.12,12),wh,x,.98,.5); add(g,Sp(.12,12,8,Math.PI/2),cu,x,1.04,.5); }
  return g; },

 rosada(){ const g = new THREE.Group(), pink = M('#e4a294'), pinkD = M('#d58b7d'), wh = M('#f6ede5'), dk = M('#4a3a39'), slate = M('#5d686e'), pave = M('#ddd6c8'), grass = M('#8bb867');
  const z0 = -.7;
  add(g,B(2.9,.9,.95),pink,0,.45,z0);
  add(g,B(2.98,.06,1.02),wh,0,.93,z0);
  add(g,B(2.9,.07,.95),pinkD,0,.99,z0);
  for(const y of [.3,.65]) windows(g,dk,12,2.5,y,z0+.48,.08,.17);
  add(g,B(.66,1.25,1.0),pink,0,.62,z0+.02);
  add(g,B(.7,.06,1.04),wh,0,1.27,z0+.02);
  add(g,B(.26,.4,.03),dk,0,.2,z0+.52); add(g,Cy(.13,.13,.03,16,1),dk,0,.4,z0+.52,Math.PI/2);
  add(g,B(.34,.04,.12),wh,0,.62,z0+.56);
  for(const x of [-1.25,1.25]){ add(g,B(.46,1.1,.99),pink,x,.55,z0); add(g,frustum(.18,.36,.3,1,1.4),slate,x,1.25,z0); }
  add(g,B(2.9,.04,1.55),pave,0,.02,.62);
  for(const x of [-.8,.8]) add(g,B(.95,.05,.6),grass,x,.03,.62);
  add(g,B(.2,.08,.2),wh,0,.06,.62); add(g,frustum(.05,.09,.42,1,1),wh,0,.31,.62); add(g,Sp(.05,10,8),wh,0,.56,.62);
  add(g,new THREE.TorusGeometry(.24,.012,6,40),wh,0,.045,.62,Math.PI/2);
  for(const [x,z] of [[-1.2,.3],[1.2,.3],[-1.2,1.15],[1.2,1.15],[-.4,1.2],[.4,1.2]]) palm(g,x,z,.9);
  return g; },

 mujer(){ const g = new THREE.Group(), con = M('#d6d1c6'), wh = M('#f7f7f5',{ roughness:.4 }), brick = M('#b4563f'), roofM = M('#5a4d48'), crane = M('#c9452f'), dk = M('#2f2b2a');
  add(g,B(3.0,.02,.95),M('#5d7f80'),0,.01,0);
  add(g,B(3.0,.04,.95),WATER,0,.04,0);
  for(const z of [-1,1]){ add(g,B(3.0,.1,.6),con,0,.05,z*.78);
    for(const x of [-1.05,-.3,.45]){ add(g,B(.68,.4,.36),brick,x,.3,z*.9); add(g,B(.7,.06,.38),roofM,x,.53,z*.9); windows(g,dk,4,.55,.28,z*.9-z*.185,.07,.12); } }
  const pu = new THREE.Group(); pu.userData.dyn = true; pu.position.z = .42; g.add(pu); g.userData.puente = pu; const en0 = new THREE.Group(); en0.position.z = -.42; pu.add(en0);   // el tramo gira sobre su pilar
  add(en0,B(.16,.04,1.3),wh,0,.16,0);
  add(g,Cy(.11,.13,.12,12),wh,0,.08,.42);
  const base = V3(0,.17,.42), tip = V3(0,1.42,-.6);
  rod(en0,base,tip,.035,wh,10);
  for(let i=1;i<=7;i++){ const k = i/8; rod(en0,base.clone().lerp(tip,k),V3(0,.18,.42-k*1.05),.006,wh,4); }
  for(const z of [-.62,.62]) add(g,B(.2,.03,.08),wh,0,.12,z);
  const cx = 1.15, cz = -.62; add(g,B(.04,.5,.04),crane,cx-.08,.35,cz); add(g,B(.04,.5,.04),crane,cx+.08,.35,cz);
  add(g,B(.24,.06,.1),crane,cx,.62,cz); add(g,B(.06,.05,.65),crane,cx,.68,cz+.22); add(g,B(.1,.08,.1),dk,cx,.7,cz-.12);
  return g; },

 bombonera(){ const g = new THREE.Group(), blue = M('#1e4fa3'), gold = M('#f2c418'), wh = M('#eef0f2'), dk = M('#2b2f36'), field = M('#4f9a3f'), line = M('#f6f6f2');
  const hx = .78, hz = .5;
  add(g,B(2.9,.04,2.3),M('#cfc8bb'),0,.02,.1);
  add(g,B(hx*2,.05,hz*2),field,0,.04,0);
  add(g,B(.02,.055,hz*2),line,0,.045,0); add(g,new THREE.TorusGeometry(.13,.008,4,28),line,0,.07,0,Math.PI/2);
  // Tres tribunas curvas (forma de "D") y un lado recto de palcos. La forma se dibuja en (x, z) del mundo.
  function tier(o,t,h,mat){ const s = new THREE.Shape(), r0 = .22+o, r1 = r0+t, ax = hx-.22, az = hz-.22, zb = -hz;
    // contorno externo
    s.moveTo(-ax-r1, zb); s.lineTo(-ax-r1, az); s.absarc(-ax, az, r1, Math.PI, Math.PI/2, true); s.lineTo(ax, az+r1); s.absarc(ax, az, r1, Math.PI/2, 0, true); s.lineTo(ax+r1, zb); s.lineTo(ax+r0, zb);
    s.lineTo(ax+r0, az); s.absarc(ax, az, r0, 0, Math.PI/2, false); s.lineTo(-ax, az+r0); s.absarc(-ax, az, r0, Math.PI/2, Math.PI, false); s.lineTo(-ax-r0, zb); s.closePath();
    // rotar +90° en x lleva la y de la forma a +z y la extrusión hacia abajo: se sube la altura h
    const geo = new THREE.ExtrudeGeometry(s,{ depth:h, bevelEnabled:false, curveSegments:10 }); geo.rotateX(Math.PI/2); geo.translate(0,h,0);
    add(g,geo,mat,0,0,0); }
  tier(0,.2,.3,blue); tier(.2,.2,.52,gold); tier(.4,.18,.72,blue);
  add(g,B(2.3,1.0,.24),wh,0,.5,-hz-.12);
  for(const y of [.4,.62,.84]) add(g,B(2.1,.07,.02),dk,0,y,-hz+.005);
  for(const [i,y] of [[0,.22],[1,.48],[2,.74]]) add(g,B(2.32,.1,.02),i%2 ? gold : blue,0,y,-hz-.245);   // franjas azul y oro en el lado de afuera
  add(g,B(2.32,.05,.3),gold,0,1.02,-hz-.12);
  for(const x of [-.9,.9]) add(g,B(.05,.5,.05),M('#9aa0a8'),x,1.25,-hz-.12);
  return g; },

 caminito(){ const g = new THREE.Group(), r = rng(11), cols = ['#e5483b','#f2c12e','#2f8fce','#3aa776','#f08a24','#7b4fa0','#e56aa6','#27a3a1','#3c5a9a'], tin = M('#8d9196'), dk = M('#2a2a2e');
  add(g,B(2.7,.03,1.7),M('#c3baa9'),0,.015,0);
  add(g,B(2.7,.035,.36),M('#d6c9b3'),0,.02,0);
  for(const side of [-1,1]){ let x = -1.3;
    while(x < 1.18){ const w = .3+r()*.16, h = .42+r()*.3, d = .5, z = side*(.2+d/2), c1 = cols[Math.floor(r()*cols.length)], c2 = cols[Math.floor(r()*cols.length)];
      add(g,B(w,h*.55,d),M(c1),x+w/2,h*.275,z); add(g,B(w,h*.45,d),M(c2),x+w/2,h*.55+h*.225,z);
      add(g,B(w+.02,.02,d+.02),r() < .5 ? tin : M('#b0533f'),x+w/2,h+.01,z,side*.12,0,0);
      add(g,B(w*.6,.025,.08),dk,x+w/2,h*.55,side*.19);
      add(g,B(.08,.16,.02),dk,x+w/2,.08,side*.2); add(g,B(.07,.1,.02),M('#f6efe2'),x+w/2,h*.75,side*.2);
      x += w+.025; } }
  const tango = new THREE.Group(); tango.userData.dyn = true; tango.position.set(.25,.035,0); g.add(tango);
  const suit = M('#1f2228'), skin = M('#e0b896'), red = M('#c62d3a');
  add(tango,Cy(.028,.034,.17,8),suit,-.035,.085,0); add(tango,Sp(.026,10,8),skin,-.035,.2,0);
  add(tango,Cy(.012,.055,.13,10),red,.035,.065,0); add(tango,Cy(.02,.024,.06,8),red,.035,.155,0); add(tango,Sp(.024,10,8),skin,.035,.205,0);
  add(g,Cy(.008,.01,.36,6),dk,-.6,.18,.14); add(g,Sp(.03,8,6),M('#f6e7b5'),-.6,.37,.14);
  g.userData.tango = tango;
  return g; },

 recoleta(){ const g = new THREE.Group(), r = rng(5), wall = M('#ece5d8'), pave = M('#d2cabb'), tones = ['#ece7dd','#d9d3c7','#c8c2b6','#f1ece2','#bdb6a9','#a9a59c'], cu = M('#7d9a8c'), dk = M('#3a3a3d');
  const S = 2.4;
  add(g,B(S,.04,S),pave,0,.02,0);
  for(const [x,z,w,d] of [[0,S/2,S,.06],[0,-S/2,S,.06],[S/2,0,.06,S],[-S/2,0,.06,S]]) add(g,B(w,.24,d),wall,x,.12,z);
  add(g,B(.16,.045,S-.1),M('#e2dbcd'),0,.025,0); add(g,B(S-.1,.045,.16),M('#e2dbcd'),0,.025,0);
  for(let i=0;i<7;i++) for(let j=0;j<7;j++){ if(i===3 || j===3) continue;
    const x = -1.02+i*.34, z = -1.02+j*.34, w = .18+r()*.08, h = .18+r()*.24, m = M(tones[Math.floor(r()*tones.length)]);
    add(g,B(w,h,w),m,x,.04+h/2,z); const k = r(), top = .04+h;
    if(k < .3) add(g,pyramid(w*.62,.1),m,x,top+.05,z);
    else if(k < .55){ add(g,Cy(w*.32,w*.34,.05,10),m,x,top+.025,z); add(g,Sp(w*.32,12,8,Math.PI/2),cu,x,top+.05,z); }
    else if(k < .75){ add(g,B(.015,.12,.015),dk,x,top+.06,z); add(g,B(.07,.015,.015),dk,x,top+.085,z); }
    else if(k < .88) add(g,Sp(.035,8,6),M('#f4f0e8'),x,top+.04,z);
    else add(g,B(w*.7,.02,w*.7),m,x,top+.01,z); }
  for(const [x,z] of [[-.25,-.6],[.25,.6],[-.6,.25],[.6,-.25],[-.25,.25]]) cypress(g,x,z,.9);
  for(let i=0;i<4;i++) add(g,Cy(.03,.035,.34,10),wall,-.27+i*.18,.2,S/2+.08);
  add(g,B(.7,.06,.16),wall,0,.39,S/2+.08); add(g,gable(.7,.16,.16),wall,0,.42,S/2+.08);
  return g; },

 floralis(){ const g = new THREE.Group(), rim = M('#dad5cb'), grass = M('#88b866');
  add(g,Cy(1.25,1.28,.04,44),grass,0,.02,0);
  add(g,Cy(1.0,1.02,.07,44),rim,0,.035,0);
  add(g,Cy(.93,.93,.05,44),WATER,0,.05,0);
  add(g,Cy(.12,.17,.1,16),STEEL,0,.1,0);
  add(g,Cy(.04,.055,.72,12),STEEL,0,.5,0);
  const head = new THREE.Group(); head.position.y = .86; head.userData.dyn = true; g.add(head);
  add(head,Cy(.1,.06,.09,16),STEEL,0,0,0);
  for(let i=0;i<4;i++){ const a = i/4*Math.PI*2; rod(head,V3(0,.03,0),V3(Math.cos(a)*.04,.2,Math.sin(a)*.04),.006,STEEL,4); add(head,Sp(.018,8,6),STEEL,Math.cos(a)*.04,.21,Math.sin(a)*.04); }
  const petalGeo = new THREE.SphereGeometry(1,18,12); petalGeo.scale(.16,.6,.04); petalGeo.translate(0,.6,.02);
  const petals = [];
  for(let i=0;i<6;i++){ const hinge = new THREE.Group(); hinge.rotation.y = i*Math.PI/3; head.add(hinge);
    const tilt = new THREE.Group(); tilt.position.z = .07; hinge.add(tilt); add(tilt,petalGeo,STEEL); petals.push(tilt); }
  g.userData.petals = petals;
  return g; },

 planetario(){ const g = new THREE.Group(), wh = M('#eeece8',{ roughness:.5 }), con = M('#c9c4ba'), grass = M('#86b562'), silver = M('#d4d8de',{ roughness:.3, metalness:.6 });
  add(g,Cy(1.3,1.34,.04,40),grass,0,.02,0);
  add(g,Cy(.7,.75,.06,32),con,0,.05,0);
  add(g,Cy(.42,.44,.05,24),M('#d8d2c5'),.82,.045,.62); add(g,Cy(.38,.38,.05,24),WATER,.82,.055,.62);
  for(let i=0;i<3;i++){ const a = i/3*Math.PI*2+.5; rod(g,V3(Math.cos(a)*.62,.06,Math.sin(a)*.62),V3(Math.cos(a)*.24,.66,Math.sin(a)*.24),.065,con,8); }
  add(g,Sp(.6,32,20),wh,0,1.12,0);
  add(g,Sp(.615,32,10,Math.PI*.4),silver,0,1.12,0);
  add(g,new THREE.TorusGeometry(.64,.045,8,56),PLANET_RING,0,1.12,0,Math.PI/2);
  add(g,B(.2,.03,.7),con,0,.36,.6,.75,0,0);
  add(g,new THREE.IcosahedronGeometry(.07,0),M('#4a4440',{ roughness:.95 }),-.62,.1,.62);
  return g; },

 cabildo(){ const g = new THREE.Group(), wh = M('#f7f4ee'), tile = M('#b5583f'), dk = M('#3b3530'), wood = M('#6b4a35');
  add(g,B(1.7,.34,.55),wh,0,.17,0); add(g,B(1.7,.3,.55),wh,0,.49,0);
  for(let i=0;i<5;i++){ const x = -.68+i*.34;
    for(const y of [.1,.42]){ add(g,B(.2,.16,.03),dk,x,y,.27); add(g,Cy(.1,.1,.03,12),dk,x,y+.08,.27,Math.PI/2); } }
  add(g,B(1.72,.03,.1),wood,0,.35,.31);
  add(g,gable(.62,.18,1.74),tile,0,.64,0,0,Math.PI/2);
  add(g,B(.34,.5,.34),wh,0,.89,0); add(g,B(.38,.04,.38),wh,0,1.15,0);
  for(const [x,z,ry] of [[0,.175,0],[0,-.175,0],[.175,0,Math.PI/2],[-.175,0,Math.PI/2]]) add(g,B(.12,.18,.02),dk,x,.98,z,0,ry);
  add(g,Cy(.13,.15,.14,12),wh,0,1.24,0); add(g,Sp(.14,12,8,Math.PI/2),tile,0,1.31,0); add(g,Cy(.008,.008,.18,5),dk,0,1.5,0);
  return g; },

 catedral(){ const g = new THREE.Group(), st = M('#eae1cf'), wh = M('#f7f1e4'), cu = M('#7f9b8e',{ roughness:.5 }), dk = M('#3c3a3b');
  add(g,B(1.5,.8,1.3),st,0,.4,-.15);
  add(g,B(1.62,.12,.42),st,0,.06,.68);
  for(let i=0;i<12;i++) add(g,Cy(.034,.04,.62,10),wh,-.66+i*.12,.43,.74);
  add(g,B(1.62,.08,.38),wh,0,.78,.7); add(g,gable(1.62,.3,.38),wh,0,.82,.7);
  add(g,B(.26,.36,.02),dk,0,.3,.51);
  add(g,Cy(.3,.3,.25,20),st,0,.92,-.3); const d = add(g,Sp(.31,20,10,Math.PI/2),cu,0,1.04,-.3); d.scale.y = 1.25;
  add(g,Cy(.05,.06,.16,8),wh,0,1.47,-.3); add(g,Cy(.006,.006,.16,4),dk,0,1.62,-.3); add(g,B(.07,.012,.012),dk,0,1.64,-.3);
  return g; },

 barolo(){ const g = new THREE.Group(), st = M('#eadcc2'), stD = M('#d6c6a8'), dk = M('#3a3633'), cu = M('#8c9a92',{ roughness:.5 });
  add(g,B(1.0,1.5,.9),st,0,.75,0); add(g,B(1.04,.06,.94),stD,0,1.5,0);
  for(let y=.25;y<1.45;y+=.22){ windows(g,dk,5,.8,y,.46,.08,.12); windows(g,dk,5,.8,y,-.46,.08,.12); windows(g,dk,4,.7,y,.51,.08,.12,'x'); windows(g,dk,4,.7,y,-.51,.08,.12,'x'); }
  add(g,B(.24,.3,.03),dk,0,.15,.46);
  add(g,B(.7,.6,.62),st,0,1.83,0); add(g,B(.74,.05,.66),stD,0,2.14,0);
  add(g,Cy(.22,.27,.62,8),st,0,2.47,0);
  const d = add(g,Sp(.24,12,8,Math.PI/2),cu,0,2.78,0); d.scale.y = 1.5;
  add(g,Cy(.07,.07,.2,10),BAROLO_LIGHT,0,3.24,0); add(g,Cy(.02,.06,.1,8),cu,0,3.39,0); add(g,Cy(.006,.006,.2,4),dk,0,3.53,0);
  return g; },

 tortoni(){ const g = new THREE.Group(), fa = M('#e9ddcb'), wood = M('#5b3a2a'), slate = M('#5d666e'), dk = M('#36312e'), red = M('#9e2b2b');
  add(g,B(1.0,1.0,.7),fa,0,.5,0); add(g,B(1.02,.3,.72),wood,0,.15,0);
  for(const y of [.45,.65,.85]) windows(g,dk,5,.8,y,.36,.09,.13);
  for(let i=0;i<3;i++){ add(g,B(.18,.2,.02),M('#e9c97a',{ emissive:'#ffcf8a', emissiveIntensity:.25 }),-.3+i*.3,.13,.365); }
  add(g,B(.8,.03,.16),red,0,.33,.43);
  add(g,frustum(.36,.6,.22,1.2,.85),slate,0,1.11,0);
  for(const x of [-.3,0,.3]){ add(g,Cy(.05,.05,.01,10),M('#f1ede4'),x,.11,.62); add(g,Cy(.008,.008,.1,4),dk,x,.06,.62); }
  return g; },

 galerias(){ const g = new THREE.Group(), st = M('#e4d4b9'), wh = M('#f6efe2'), slate = M('#5f6970'), dk = M('#3a3633');
  add(g,B(2.0,.75,1.5),st,0,.375,0); add(g,B(2.04,.06,1.54),wh,0,.76,0);
  for(const y of [.22,.5]){ windows(g,dk,10,1.8,y,.76,.1,.16); windows(g,dk,10,1.8,y,-.76,.1,.16); windows(g,dk,7,1.3,y,1.01,.1,.16,'x'); windows(g,dk,7,1.3,y,-1.01,.1,.16,'x'); }
  add(g,frustum(.75,1.0,.22,1.35,1.0),slate,0,.9,0);
  add(g,Cy(.32,.32,.12,20),wh,0,1.06,0); add(g,Sp(.33,20,10,Math.PI/2),GLASS,0,1.12,0);
  for(const [x,z] of [[-.9,.65],[.9,.65],[-.9,-.65],[.9,-.65]]){ add(g,Cy(.13,.13,.3,12),st,x,.9,z); add(g,Sp(.14,12,8,Math.PI/2),slate,x,1.05,z); }
  return g; },

 kavanagh(){ const g = new THREE.Group(), st = M('#dcd2bf'), dk = M('#4a4743');
  // planta en forma de proa: el filo apunta al frente (+z)
  const plan = [[-.45,-.4],[.45,-.4],[.45,.05],[0,.5],[-.45,.05]];
  const prism = (k,y0,h,mat) => { const s = new THREE.Shape(plan.map(([x,z]) => new THREE.Vector2(x*k,z*k))); const geo = new THREE.ExtrudeGeometry(s,{ depth:h, bevelEnabled:false }); geo.rotateX(Math.PI/2); geo.translate(0,y0+h,0); return add(g,geo,mat); };
  prism(1,0,1.6,st); prism(.82,1.6,.6,st); prism(.66,2.2,.5,st); prism(.5,2.7,.38,st); prism(.34,3.08,.22,st);
  for(let y=.3;y<1.6;y+=.25) prism(1.012,y,.03,dk);
  for(let y=1.75;y<2.2;y+=.22) prism(.832,y,.03,dk);
  return g; },

 torre(){ const g = new THREE.Group(), brick = M('#b7583f'), st = M('#ece3d2'), cu = M('#5f8a72',{ roughness:.5 }), wh = M('#fbf8f1'), dk = M('#2f2c2b'), grass = M('#86b562');
  add(g,Cy(.78,.8,.04,32),grass,0,.02,0); add(g,B(.5,.2,.5),st,0,.12,0);
  add(g,B(.32,1.5,.32),brick,0,.95,0);
  for(const [x,z] of [[.15,.15],[-.15,.15],[.15,-.15],[-.15,-.15]]) add(g,B(.05,1.5,.05),st,x,.95,z);
  add(g,B(.4,.34,.4),st,0,1.87,0);
  for(const [x,z,rx,rz] of [[0,.205,Math.PI/2,0],[0,-.205,Math.PI/2,0],[.205,0,0,Math.PI/2],[-.205,0,0,Math.PI/2]]){ add(g,Cy(.12,.12,.02,20),wh,x,1.87,z,rx,0,rz); add(g,B(.012,.08,.012),dk,x*1.06,1.89,z*1.06); }   // relojes
  add(g,B(.44,.04,.44),st,0,2.06,0); add(g,B(.26,.18,.26),st,0,2.17,0);
  add(g,Cy(.12,.14,.1,8),st,0,2.31,0); add(g,Sp(.13,12,8,Math.PI/2),cu,0,2.36,0); add(g,Cy(.006,.006,.16,4),dk,0,2.56,0);
  return g; },

 mercado(){ const g = new THREE.Group(), st = M('#efe3cf'), dk = M('#3a3633'), iron = M('#46505a',{ roughness:.5, metalness:.4 });
  add(g,B(1.8,.4,1.3),st,0,.2,0);
  add(g,B(1.86,.05,1.36),M('#ddcfb6'),0,.42,0);
  for(let i=0;i<6;i++){ const x = -.75+i*.3; add(g,B(.16,.2,.02),dk,x,.15,.66); add(g,Cy(.08,.08,.02,12),dk,x,.25,.66,Math.PI/2); }
  add(g,gable(1.1,.32,1.2),GLASS,0,.44,0,0,Math.PI/2);
  for(let i=0;i<7;i++){ const x = -.54+i*.18; add(g,B(.02,.02,.64),iron,x,.6,.275,.527); add(g,B(.02,.02,.64),iron,x,.6,-.275,-.527); }   // costillas de hierro
  add(g,B(1.2,.025,.025),iron,0,.76,0);
  const cols = ['#e8513e','#f3b833','#4c9a43','#e88a2d'];
  for(let i=0;i<4;i++) add(g,B(.24,.03,.12),M(cols[i]),-.54+i*.36,.36,.73,.3,0,0);
  return g; },

 usina(){ const g = new THREE.Group(), brick = M('#b9573f'), st = M('#ebe0c9'), roof = M('#6b5a4f'), dk = M('#2f2b2a'), wh = M('#fbf8f1');
  add(g,B(1.6,.75,1.0),brick,0,.375,0); add(g,B(1.64,.06,1.04),st,0,.76,0);
  for(let i=0;i<5;i++){ const x = -.6+i*.3; add(g,B(.16,.36,.02),dk,x,.32,.51); add(g,Cy(.08,.08,.02,12),dk,x,.5,.51,Math.PI/2); }
  add(g,gable(1.04,.22,1.6),roof,0,.79,0,0,Math.PI/2);
  const tx = .62, tz = .32;
  add(g,B(.34,1.75,.34),brick,tx,.875,tz); add(g,B(.38,.06,.38),st,tx,1.75,tz);
  add(g,Cy(.15,.15,.02,18),wh,tx,1.5,tz+.175,Math.PI/2); add(g,B(.01,.1,.012),dk,tx,1.52,tz+.19);
  add(g,B(.3,.26,.3),brick,tx,1.91,tz); add(g,pyramid(.24,.3),roof,tx,2.19,tz);
  return g; },

 aguas(){ const g = new THREE.Group(), tc = M('#c8784f'), cr = M('#f0e3c9'), slate = M('#5d6670'), dk = M('#3a3330'), gold = M('#d9b45a',{ metalness:.5, roughness:.4 });
  add(g,B(1.9,.85,1.9),tc,0,.425,0);
  for(const y of [.3,.6]) add(g,B(1.93,.035,1.93),cr,0,y,0);
  add(g,B(1.96,.06,1.96),cr,0,.88,0);
  for(const y of [.17,.45,.73]){ windows(g,dk,7,1.5,y,.96,.08,.13); windows(g,dk,7,1.5,y,-.96,.08,.13); windows(g,dk,7,1.5,y,.96,.08,.13,'x'); windows(g,dk,7,1.5,y,-.96,.08,.13,'x'); }
  add(g,frustum(.62,.95,.36,1,1),slate,0,1.09,0);
  for(const [x,z] of [[.82,.82],[-.82,.82],[.82,-.82],[-.82,-.82]]){ add(g,B(.42,1.02,.42),tc,x,.51,z); add(g,B(.45,.04,.45),cr,x,1.03,z); add(g,frustum(.12,.3,.32,1,1),slate,x,1.21,z); add(g,Sp(.04,8,6),gold,x,1.4,z); }
  for(const [x,z] of [[0,.96],[0,-.96],[.96,0],[-.96,0]]){ add(g,Cy(.12,.12,.12,12),cr,x,.97,z); add(g,Sp(.12,12,8,Math.PI/2),slate,x,1.03,z); }
  return g; },

 biblioteca(){ const g = new THREE.Group(), con = M('#bdb8af',{ roughness:.95 }), conD = M('#a9a49b',{ roughness:.95 }), glass = M('#3a4048',{ roughness:.3 }), grass = M('#86b562');
  add(g,Cy(1.35,1.38,.04,40),grass,0,.02,0);
  for(const [x,z] of [[-.5,-.28],[.5,-.28],[-.5,.28],[.5,.28]]) add(g,B(.2,.95,.2),con,x,.5,z);
  add(g,B(.36,.95,.36),conD,0,.5,0);
  add(g,B(1.8,.42,1.1),con,0,1.16,0);
  add(g,B(1.7,.12,1.0),glass,0,1.42,0);
  add(g,B(1.86,.06,1.16),conD,0,1.51,0);
  add(g,B(.6,.16,.4),con,.4,1.62,-.1);
  add(g,B(1.86,.04,.04),conD,0,1.0,.57); add(g,B(1.86,.04,.04),conD,0,1.0,-.57);
  return g; },

 derecho(){ const g = new THREE.Group(), gr = M('#c8c2b6'), grD = M('#b3ada2'), dk = M('#3a3836');
  add(g,B(2.4,.86,1.0),gr,0,.43,-.2);
  for(let i=0;i<4;i++) add(g,B(2.1-i*.06,.05,.14),grD,0,.025+i*.05,.62-i*.07);
  add(g,B(1.95,.08,.3),grD,0,.2,.38);
  for(let i=0;i<14;i++) add(g,Cy(.035,.04,.62,10),gr,-.78+i*.12,.55,.42);
  add(g,B(1.95,.12,.32),gr,0,.92,.38); add(g,B(1.95,.1,.24),gr,0,1.03,.34);
  for(const y of [.35,.65]){ windows(g,dk,6,.5,y,.31,.06,.16); }
  return g; },

 malba(){ const g = new THREE.Group(), lime = M('#e8e2d4'), limeD = M('#d5cdbb'), dk = M('#3a3836');
  add(g,B(1.6,.08,1.2),limeD,0,.04,.05);
  add(g,B(1.4,.36,.95),lime,.05,.26,-.1);
  add(g,B(1.05,.38,.85),lime,.22,.63,-.15);
  add(g,B(.55,.72,.58),GLASS,-.5,.44,.18);
  add(g,B(.62,.2,.42),lime,.5,.92,.2);
  add(g,B(.5,.03,.2),dk,.2,.45,.33);
  return g; },

 japones(){ const g = new THREE.Group(), grass = M('#7eb05a'), red = M('#c8352b'), dk = M('#3a302c'), stone = M('#9c9890'), pink = M('#f2b6c8'), pine = M('#3f6f3a'), trunk = M('#6b4c38');
  add(g,Cy(1.5,1.52,.04,40),grass,0,.02,0);
  const pond = add(g,Cy(.7,.7,.04,32),WATER,0,.045,.05); pond.scale.x = 1.45;
  add(g,Cy(.18,.2,.06,12),M('#8fb16a'),.55,.06,.15);
  for(const z of [-.06,.06]) add(g,new THREE.TorusGeometry(.32,.018,6,20,Math.PI),red,0,.04,z);
  for(let i=0;i<7;i++){ const a = Math.PI*(i+.5)/7; add(g,B(.06,.015,.14),red,-Math.cos(a)*.32,.04+Math.sin(a)*.32,0,0,0,a-Math.PI/2); }
  const px = -.95, pz = -.75;
  for(let i=0;i<3;i++){ const s = 1-i*.22; add(g,B(.24*s,.12,.24*s),red,px,.1+i*.17,pz); add(g,pyramid(.24*s,.07),dk,px,.19+i*.17,pz); }
  add(g,Cy(.006,.006,.12,4),dk,px,.66,pz);
  add(g,Cy(.03,.04,.12,6),stone,.9,.08,.75); add(g,B(.1,.05,.1),stone,.9,.16,.75); add(g,pyramid(.09,.06),stone,.9,.21,.75);
  for(const [x,z,k] of [[-.6,.8,0],[.95,-.5,0],[-1.1,.2,1],[.3,-.95,1],[1.15,.3,0],[-.3,1.05,1]]){ add(g,Cy(.02,.025,.16,5),trunk,x,.1,z); add(g,new THREE.IcosahedronGeometry(.17,0),k ? pine : pink,x,.27,z); }
  return g; },

 monumental(){ const g = new THREE.Group(), wh = M('#f1f1ee'), red = M('#d7262e'), field = M('#4f9a3f'), line = M('#f6f6f2'), grey = M('#9aa0a8');
  add(g,B(1.4,.05,.9),field,0,.04,0); add(g,B(.02,.055,.9),line,0,.045,0); add(g,new THREE.TorusGeometry(.13,.008,4,28),line,0,.07,0,Math.PI/2);
  const ring = (rx,rz,t,h,mat,y0=0) => { const s = new THREE.Shape(); s.absellipse(0,0,rx+t,rz+t,0,Math.PI*2,false); const hole = new THREE.Path(); hole.absellipse(0,0,rx,rz,0,Math.PI*2,true); s.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(s,{ depth:h, bevelEnabled:false, curveSegments:40 }); geo.rotateX(Math.PI/2); geo.translate(0,y0+h,0); return add(g,geo,mat); };
  ring(.8,.55,.2,.28,wh); ring(1.0,.75,.2,.52,wh); ring(1.2,.95,.2,.74,wh);
  ring(1.4,1.15,.01,.12,red,.42);
  for(const [x,z] of [[1.05,.8],[-1.05,.8],[1.05,-.8],[-1.05,-.8]]){ add(g,Cy(.02,.03,.7,6),grey,x,1.0,z); add(g,B(.14,.06,.04),grey,x,1.37,z); }
  return g; },
};

