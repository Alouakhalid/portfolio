import * as THREE from './vendor/three.module.js';
export const THEMES={neon:{bg:0x03030a,core:0x1a1240,em:0x4a1fb0,wire:0x6d5cff,inner:0x00e5ff,rings:[0x00e5ff,0x8b3dff,0xff4fd8],l1:0x00e5ff,l2:0x8b3dff,hue:[.5,.28],web:false,body:0x6a6fa8,trim:0x14142a},
web:{bg:0x0a1a6e,core:0x2a0408,em:0xc40a1e,wire:0xff2a3a,inner:0xff3344,rings:[0xff1e2e,0x2f6bff,0xffffff],l1:0x2f6bff,l2:0xff1e2e,hue:[-.02,.08],web:true,body:0xc4121f,trim:0x0a1240}};
export function createScene(canvas, w, h, dpr=1, theme='neon'){
  const T=THEMES[theme]||THEMES.neon;
  const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:true});
  r.setPixelRatio(dpr); r.setSize(w,h,false); r.setClearColor(T.bg,1);
  r.toneMapping=THREE.ACESFilmicToneMapping; r.toneMappingExposure=1.15;
  const s=new THREE.Scene(); s.fog=new THREE.FogExp2(T.bg,0.045);
  const cam=new THREE.PerspectiveCamera(45,w/h,0.1,100); cam.position.set(0,0,9);
  s.add(new THREE.AmbientLight(0x4433aa,0.6));
  const l1=new THREE.PointLight(T.l1,60,30); l1.position.set(5,3,5); s.add(l1);
  const l2=new THREE.PointLight(T.l2,70,30); l2.position.set(-5,-2,4); s.add(l2);
  const dl=new THREE.DirectionalLight(0xffffff,2.2);dl.position.set(2,4,8);s.add(dl);const rim=new THREE.DirectionalLight(T.l1,3);rim.position.set(-6,2,-3);s.add(rim);
  const g=new THREE.Group(); s.add(g);
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5,2),new THREE.MeshStandardMaterial({color:T.core,metalness:.9,roughness:.25,flatShading:true,emissive:T.em,emissiveIntensity:1.1}));
  g.add(core);
  const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(1.62,2),new THREE.MeshBasicMaterial({color:T.wire,wireframe:true,transparent:true,opacity:.35}));
  g.add(wire);
  const inner=new THREE.Mesh(new THREE.SphereGeometry(.85,32,32),new THREE.MeshBasicMaterial({color:T.inner,transparent:true,opacity:.9}));
  g.add(inner);
  const rings=T.rings.map((c,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(2.2+i*.4,.03+.012*i,16,200),new THREE.MeshBasicMaterial({color:c}));m.rotation.set(i*1.1,i*.7,0);g.add(m);
    const b=new THREE.Mesh(new THREE.SphereGeometry(.12,16,16),new THREE.MeshBasicMaterial({color:c}));m.add(b);m.userData.b=b;m.userData.R=2.2+i*.4;return m;});

  // ---------- ROBOT ----------
  const robot=new THREE.Group(); g.add(robot);
  const dark=new THREE.MeshStandardMaterial({color:T.trim,metalness:.6,roughness:.35});
  const mid=new THREE.MeshStandardMaterial({color:T.body,metalness:.55,roughness:.32,emissive:T.body,emissiveIntensity:.12});
  const accent=new THREE.MeshStandardMaterial({color:T.rings[0],metalness:.5,roughness:.3,emissive:T.rings[0],emissiveIntensity:.5});
  const accent2=new THREE.MeshStandardMaterial({color:T.rings[1],metalness:.5,roughness:.3,emissive:T.rings[1],emissiveIntensity:.5});
  const glow=new THREE.MeshBasicMaterial({color:T.inner});
  const M=(geo,mat,x,y,z,p)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m};
  const head=new THREE.Group();head.position.y=1.5;robot.add(head);
  const skull=M(new THREE.SphereGeometry(1,40,32),mid,0,0,0,head);skull.scale.set(1.15,.95,1);
  const face=M(new THREE.SphereGeometry(1,40,32),dark,0,-.02,.28,head);face.scale.set(.98,.72,.78);
  const eyeL=M(new THREE.CapsuleGeometry(.09,.26,6,12),glow,-.4,0,1.02,head),eyeR=M(new THREE.CapsuleGeometry(.09,.26,6,12),glow,.4,0,1.02,head);
  eyeL.rotation.z=eyeR.rotation.z=0;
  M(new THREE.CylinderGeometry(.22,.22,.12,24),accent,-1.17,0,0,head).rotation.z=Math.PI/2;
  M(new THREE.CylinderGeometry(.22,.22,.12,24),accent,1.17,0,0,head).rotation.z=Math.PI/2;
  M(new THREE.CylinderGeometry(.04,.04,.55,10),dark,.45,1.05,0,head);
  const tip=M(new THREE.SphereGeometry(.1,16,16),glow,.45,1.35,0,head);
  const crest=M(new THREE.TorusGeometry(.98,.04,10,60,Math.PI),accent2,0,.15,0,head);crest.rotation.set(0,0,0);crest.scale.set(1.12,.9,1);
  M(new THREE.CylinderGeometry(.3,.38,.3,20),dark,0,1.0,0,robot);
  const torso=M(new THREE.CapsuleGeometry(.85,.9,10,24),mid,0,.0,0,robot);torso.scale.set(1.1,1,.8);
  M(new THREE.TorusGeometry(.9,.07,12,48),accent,0,-.28,0,robot).rotation.x=Math.PI/2;
  const core2=M(new THREE.SphereGeometry(.22,20,20),glow,0,.2,.68,robot);
  M(new THREE.TorusGeometry(.3,.04,10,32),accent2,0,.2,.67,robot);
  function arm(side){const sh=new THREE.Group();sh.position.set(side*1.15,.65,0);robot.add(sh);
    M(new THREE.SphereGeometry(.34,24,20),dark,0,0,0,sh);
    const up=M(new THREE.CapsuleGeometry(.16,.55,6,14),mid,0,-.45,0,sh);
    const el=new THREE.Group();el.position.set(0,-.9,0);sh.add(el);M(new THREE.SphereGeometry(.2,16,16),dark,0,0,0,el);
    M(new THREE.CapsuleGeometry(.14,.55,6,14),mid,0,-.4,0,el);M(new THREE.SphereGeometry(.22,20,16),accent,0,-.85,0,el);return {sh,el};}
  const aL=arm(-1),aR=arm(1);
  M(new THREE.ConeGeometry(.62,.9,28,1,true),dark,0,-1.55,0,robot).rotation.x=Math.PI;
  const flame=M(new THREE.ConeGeometry(.42,1.1,24),glow,0,-2.2,0,robot);flame.rotation.x=Math.PI;flame.material=new THREE.MeshBasicMaterial({color:T.rings[0],transparent:true,opacity:.55,blending:THREE.AdditiveBlending});
  const floorRings=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.TorusGeometry(1+i*.55,.03,8,80),new THREE.MeshBasicMaterial({color:T.rings[i%3],transparent:true,opacity:.7}));m.rotation.x=Math.PI/2;m.position.y=-2.85;robot.add(m);return m});
  core.visible=wire.visible=inner.visible=false;rings.forEach(m=>m.visible=false);
  const N=3000, tgt=new Float32Array(N*3), src=new Float32Array(N*3), pos=new Float32Array(N*3), col=new Float32Array(N*3);
  let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let i=0;i<N;i++){const u=rnd()*2-1,a=rnd()*6.283,rr=3+rnd()*3.2,sq=Math.sqrt(1-u*u);
    tgt[i*3]=rr*sq*Math.cos(a);tgt[i*3+1]=rr*u*.8;tgt[i*3+2]=rr*sq*Math.sin(a);
    const d=14+rnd()*10,u2=rnd()*2-1,a2=rnd()*6.283,s2=Math.sqrt(1-u2*u2);
    src[i*3]=d*s2*Math.cos(a2);src[i*3+1]=d*u2;src[i*3+2]=d*s2*Math.sin(a2);
    const c=new THREE.Color().setHSL(((T.hue[0]+rnd()*T.hue[1])+1)%1,.9,.6);col.set([c.r,c.g,c.b],i*3);}
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));pg.setAttribute('color',new THREE.BufferAttribute(col,3));
  const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:.045,vertexColors:true,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));
  s.add(pts);
  const web=new THREE.Group();s.add(web);
  if(T.web){const pm=[];const R=7,nr=14,ns=7;for(let a=0;a<nr;a++){const an=a/nr*6.283;pm.push(0,0,0,Math.cos(an)*R,Math.sin(an)*R,0);}
    for(let k=1;k<=ns;k++){const rr=R*k/ns;for(let a=0;a<nr;a++){const a1=a/nr*6.283,a2=(a+1)/nr*6.283,sag=.82;const mx=Math.cos((a1+a2)/2)*rr*sag,my=Math.sin((a1+a2)/2)*rr*sag;
      pm.push(Math.cos(a1)*rr,Math.sin(a1)*rr,0,mx,my,0,mx,my,0,Math.cos(a2)*rr,Math.sin(a2)*rr,0);}}
    const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(pm,3));
    const wl=new THREE.LineSegments(wg,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.22}));web.add(wl);web.position.z=-3;}
  const ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
  const st={mx:0,my:0,scroll:0,xoff:0,scale:1,burst:0,cy:0,yoff:0};
  function update(t){
    const k=ease(t/2.6), kc=ease((t-.3)/1.6);
    const sc=1*st.scale*(1+.04*Math.sin(t*2)+st.burst*.25);
    g.scale.setScalar(Math.max(.001,sc*.85)); g.position.x=st.xoff;g.position.y=st.yoff;
    g.rotation.y=Math.sin(t*.5)*.18+st.mx*.35; g.rotation.x=0;
    wire.rotation.y=-t*.2; wire.rotation.z=t*.1;
    inner.scale.setScalar(.9+.15*Math.sin(t*3)+st.burst*.5);
    rings.forEach((m,i)=>{m.rotation.z=t*(.4+i*.25)*(i%2?-1:1)+i;m.rotation.x=i*1.1+t*.15;const a=t*(1.2+i*.5);m.userData.b.position.set(Math.cos(a)*m.userData.R,Math.sin(a)*m.userData.R,0);m.scale.setScalar(.2+.8*ease((t-.6-i*.25)/1.4));});
    const p=pg.attributes.position.array;
    for(let i=0;i<N*3;i++){const ii=i/3|0;const w=.35*Math.sin(t*.6+ii*.01);p[i]=src[i]+(tgt[i]-src[i])*k;}
    for(let i=0;i<N;i++){const a=t*.1;const x=p[i*3],z=p[i*3+2];p[i*3]=x*Math.cos(a)-z*Math.sin(a);p[i*3+2]=x*Math.sin(a)+z*Math.cos(a);p[i*3+1]+=Math.sin(t+i)*.08*k;}
    pg.attributes.position.needsUpdate=true; pts.position.x=st.xoff*.6;
    cam.position.z=9+st.scroll*2-(1-k)*0; cam.position.x=st.mx*.5; cam.position.y=-st.my*.3+st.scroll*-1.2+st.cy; cam.lookAt(st.xoff*.3,st.cy,0);
    const up=ease((t-.2)/1.6);robot.position.y=(1-up)*-7+Math.sin(t*1.6)*.12;
    const on=ease((t-1.8)/.5);const blink=(Math.sin(t*1.3)>.985||((t%4)>3.85))?.12:1;
    eyeL.scale.y=eyeR.scale.y=Math.max(.05,on*blink);glow.color.setHex(T.inner);tip.scale.setScalar(.6+.4*Math.sin(t*4));
    const tx=st.mx*.9,ty=st.my*.5;head.rotation.y+=(tx-head.rotation.y)*.12;head.rotation.x+=(ty-head.rotation.x)*.12;head.rotation.z=Math.sin(t*.8)*.04;
    const w=ease((t-2.4)/.6);aR.sh.rotation.z=-(.5+w*2.2)+Math.sin(t*6)*.35*w;aR.el.rotation.z=-.4-Math.sin(t*6)*.5*w;
    aL.sh.rotation.z=.18+Math.sin(t*1.5)*.06;aL.el.rotation.z=.3;
    flame.scale.set(1,.8+.3*Math.sin(t*20),1);floorRings.forEach((m,i)=>{m.scale.setScalar(1+.15*Math.sin(t*2+i));m.material.opacity=.7-.2*i});
    web.rotation.z=t*.05+st.scroll;
    r.render(s,cam);
  }
  function resize(w,h){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
  return {update,resize,st,cam};
}
