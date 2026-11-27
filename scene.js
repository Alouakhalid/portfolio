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

  // ---------- EXPRESSIONS + INTERACTION ----------
  const smile=M(new THREE.TorusGeometry(.2,.035,8,24,Math.PI),glow,0,-.3,1.03,head);smile.rotation.z=Math.PI;
  const oh=M(new THREE.TorusGeometry(.09,.03,8,20),glow,0,-.36,1.04,head);oh.visible=false;
  const hs=new THREE.Shape();hs.moveTo(0,-.5);hs.bezierCurveTo(-.1,-.35,-.55,-.1,-.5,.2);hs.bezierCurveTo(-.45,.5,-.1,.55,0,.3);hs.bezierCurveTo(.1,.55,.45,.5,.5,.2);hs.bezierCurveTo(.55,-.1,.1,-.35,0,-.5);
  const hg=new THREE.ExtrudeGeometry(hs,{depth:.08,bevelEnabled:false});const pink=new THREE.MeshBasicMaterial({color:0xff4fa0});
  const hL=M(hg,pink,-.4,0,1.1,head),hR=M(hg,pink,.4,0,1.1,head);hL.scale.setScalar(.5);hR.scale.setScalar(.5);hL.visible=hR.visible=false;
  // ---------- HERO SUIT (original design) ----------
  const webMat=new THREE.MeshBasicMaterial({color:0x0b0b1a,wireframe:true,transparent:true,opacity:.75});
  const hw=M(new THREE.SphereGeometry(1.012,14,9),webMat,0,0,0,head);hw.scale.set(1.15,.95,1);
  const tw=M(new THREE.CapsuleGeometry(.855,.9,4,14),webMat,0,0,0,robot);tw.scale.set(1.1,1,.8);
  const lensMat=new THREE.MeshBasicMaterial({color:0xf4f4ff}),edgeMat=new THREE.MeshBasicMaterial({color:0x05050f});
  [-1,1].forEach(sd=>{const ed=M(new THREE.SphereGeometry(.5,24,16),edgeMat,sd*.4,.02,.98,head);ed.scale.set(.82,.5,.3);ed.rotation.z=-sd*.42;
    const ln=M(new THREE.SphereGeometry(.5,24,16),lensMat,sd*.4,.02,1.0,head);ln.scale.set(.74,.43,.3);ln.rotation.z=-sd*.42;});
  eyeL.position.z=eyeR.position.z=1.12;
  const bolt=new THREE.Shape();bolt.moveTo(0,.55);bolt.lineTo(-.18,0);bolt.lineTo(0,.05);bolt.lineTo(-.1,-.5);bolt.lineTo(.2,.1);bolt.lineTo(.02,.05);bolt.lineTo(.18,.55);
  const sp=new THREE.Group();sp.position.set(0,.68,.6);sp.scale.setScalar(.7);robot.add(sp);
  const spb=M(new THREE.SphereGeometry(.14,14,12),edgeMat,0,0,0,sp);spb.scale.set(1,1.3,.6);
  for(let i=0;i<4;i++){const l=M(new THREE.CylinderGeometry(.012,.012,.7,6),edgeMat,0,-.05-.3*0,0,sp);l.rotation.z=(i<2?1:-1)*(.35+(i%2)*.5);l.position.set((i<2?-1:1)*.14,-.38,0);}
  // web line
  const wl=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1,6),new THREE.MeshBasicMaterial({color:0xffffff}));wl.visible=false;s.add(wl);
  const wtip=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),new THREE.MeshBasicMaterial({color:0xffffff}));wtip.visible=false;s.add(wtip);
  const handM=M(new THREE.SphereGeometry(.01,4,4),dark,0,-.85,0,aL.el);
  const sense=[0,1,2,3,4,5,6].map(i=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.5,6),new THREE.MeshBasicMaterial({color:0xffffff}));m.visible=false;robot.add(m);return m});
  // ---------- HUMANOID WEB-SLINGERS x2 (original designs, toon look) ----------
  const H=new THREE.Group();robot.add(H);
  let olM=new THREE.MeshBasicMaterial({color:0x05050c,side:THREE.BackSide});const olB=new THREE.MeshBasicMaterial({color:0x8fb0ff,side:THREE.BackSide});
  const blk=new THREE.MeshBasicMaterial({color:0x0b0b1a,wireframe:true,transparent:true,opacity:.5});
  const tn=c=>new THREE.MeshToonMaterial({color:c});
  const HM=(geo,mat,x,y,z,p,sx=1,sy=1,sz=1,web=true)=>{const m=M(geo,mat,x,y,z,p);m.scale.set(sx,sy,sz);const o=new THREE.Mesh(geo,olM);o.scale.setScalar(1.07);m.add(o);if(web){const w=new THREE.Mesh(geo,blk);w.scale.setScalar(1.012);m.add(w)}return m};
  function makeHero(c1,c2,emC,rim){const root=new THREE.Group();H.add(root);const m1=tn(c1),m2=tn(c2),em=new THREE.MeshBasicMaterial({color:emC}),rm=new THREE.MeshBasicMaterial({color:rim});
   const hip=new THREE.Group();hip.position.y=-.75;root.add(hip);const up=new THREE.Group();up.position.y=.15;hip.add(up);
   HM(new THREE.CapsuleGeometry(.5,.85,6,16),m1,0,.55,0,up,1.35,1,.68);
   HM(new THREE.CylinderGeometry(.38,.4,.45,12),m2,0,-.28,0,up,1,1,.6);
   [-1,1].forEach(sd=>HM(new THREE.CapsuleGeometry(.1,.7,4,8),m2,sd*.5,.5,.05,up,1,1,.7,false));
   const emb=new THREE.Group();emb.position.set(0,.9,.4);emb.scale.setScalar(1.5);up.add(emb);const e1=M(new THREE.SphereGeometry(.12,12,10),em,0,-.02,0,emb);e1.scale.set(.8,1.5,.4);const e2=M(new THREE.SphereGeometry(.07,10,8),em,0,.2,0,emb);e2.scale.set(1,1,.4);
   for(let i=0;i<6;i++){const sd=i<3?-1:1,k=i%3;const l=M(new THREE.CylinderGeometry(.018,.018,.55,5),em,0,0,0,emb);l.rotation.z=sd*(-.9-k*.45+ (k==0?.2:0));l.position.set(sd*.2,.04-k*.13,0)}
   const nk=HM(new THREE.CylinderGeometry(.15,.2,.3,10),m1,0,1.3,0,up,1,1,1,false);
   const head=new THREE.Group();head.position.y=1.68;up.add(head);HM(new THREE.SphereGeometry(.46,22,16),m1,0,0,0,head,.88,1.12,.95);
   const lens=[-1,1].map(sd=>{const g2=new THREE.Group();g2.position.set(sd*.19,.06,.37);g2.rotation.z=-sd*.42;head.add(g2);
     const o=M(new THREE.SphereGeometry(.2,16,12),olM,0,0,0,g2);o.scale.set(1.12,.62,.4);o.material=new THREE.MeshBasicMaterial({color:0x05050c});
     const l=M(new THREE.SphereGeometry(.2,16,12),rm,0,0,.04,g2);l.scale.set(1.0,.52,.4);return g2});
   function limb(side,arm){const sh=new THREE.Group();sh.position.set(side*(arm?.88:.3),arm?1.05:-.05,0);(arm?up:hip).add(sh);
    const R=arm?.15:.21,L=arm?.85:.95,mat=arm?m1:m2;HM(new THREE.CapsuleGeometry(R,L,4,10),mat,0,-(L/2+R*.5),0,sh);
    const el=new THREE.Group();el.position.y=-(L+R*1.2);sh.add(el);HM(new THREE.CapsuleGeometry(R*.85,L*.95,4,10),arm?m1:m2,0,-(L*.48+R*.4),0,el);
    const hd=arm?HM(new THREE.SphereGeometry(.19,12,10),m1,0,-(L*.95+R*1.1),0,el,1,1.15,1,false):HM(new THREE.SphereGeometry(.2,12,10),m1,0,-(L*.95+.1),.1,el,1,.75,1.6,false);
    HM(new THREE.SphereGeometry(R*1.45,12,10),mat,0,0,0,sh,1,1,1,false);HM(new THREE.SphereGeometry(R*1.2,12,10),arm?m1:m2,0,0,0,el,1,1,1,false);
    return {sh,el,hd}}
   const arms=[limb(-1,true),limb(1,true)],legs=[limb(-1,false),limb(1,false)];
   return {root,hip,up,head,lens,arms,legs}}
  const heroes=[makeHero(0xc8101e,0x1a3fc0,0x05050c,0xf6f6ff)];olM=olB;heroes.push(makeHero(0x14141c,0x1d1d28,0xf2f2f8,0xf6f6ff));olM=null;H.position.y=.9;
  heroes[0].root.position.set(-.95,-.1,0);heroes[1].root.position.set(1.15,-.1,-.3);heroes.forEach(h=>h.root.scale.setScalar(.8));
  let lead=0;
  let human=!/hero=robot/.test(location.search);
  function setMode(h){human=h;robot.children.forEach(c=>{c.visible=!h});H.visible=h;floorRings.forEach(m=>m.visible=true)}
  setMode(human);
  let swingT0=-9,tingleT0=-9,webP=0,webTarget=new THREE.Vector3();
  const CN=160,cpos=new Float32Array(CN*3),cvel=new Float32Array(CN*3),ccol=new Float32Array(CN*3);
  for(let i=0;i<CN;i++){const c=new THREE.Color().setHSL(Math.random(),.9,.6);ccol.set([c.r,c.g,c.b],i*3);cpos[i*3+1]=-999}
  const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.BufferAttribute(cpos,3));cg.setAttribute('color',new THREE.BufferAttribute(ccol,3));
  const conf=new THREE.Points(cg,new THREE.PointsMaterial({size:.16,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));conf.frustumCulled=false;s.add(conf);
  let lastT=0,moodName='normal',moodUntil=0,pointI=-1,jumpT0=-9,nudgeT0=-9,talk=false,turn=0;
  const v3=new THREE.Vector3(),ray=new THREE.Raycaster();
  const api={
    mood(n,d=2){moodName=n;moodUntil=lastT+d},point(i){pointI=i},jump(){jumpT0=lastT},tingle(){tingleT0=lastT},setHero(h){setMode(h)},setLead(i){lead=i},hideAll(b){robot.visible=!b},isHuman(){return human},swing(){swingT0=lastT},nudge(){nudgeT0=lastT},talk(b){talk=b},
    confetti(){head.getWorldPosition(v3);for(let i=0;i<CN;i++){cpos[i*3]=v3.x;cpos[i*3+1]=v3.y;cpos[i*3+2]=v3.z+.5;const a=Math.random()*6.283,sp=2+Math.random()*4;cvel[i*3]=Math.cos(a)*sp;cvel[i*3+1]=Math.random()*5+1;cvel[i*3+2]=Math.sin(a)*sp*.5+1}cg.attributes.position.needsUpdate=true;api._cT=lastT},
    hit(nx,ny){ray.setFromCamera(new THREE.Vector2(nx,ny),cam);return ray.intersectObject(robot,true).length>0},
    headScreen(){s.updateMatrixWorld();head.getWorldPosition(v3);v3.project(cam);return {x:(v3.x+1)/2,y:(1-v3.y)/2}},
    get mood_(){return moodName}};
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
    const dt=Math.min(.1,Math.max(0,t-lastT));lastT=t;if(t>moodUntil)moodName='normal';
    const up=ease((t-.2)/1.6);
    const dj=t-jumpT0,jumping=dj>=0&&dj<1.1;
    robot.position.x=0;robot.position.y=(1-up)*-7+Math.sin(t*1.6)*.12+(jumping?Math.sin(Math.PI*dj/1.1)*1.5:0);
    robot.rotation.x=jumping?-6.283*ease(dj/1.1):0;
    const dn=t-nudgeT0;robot.rotation.z=(dn>=0&&dn<.5)?Math.sin(dn*34)*.14*(1-dn*2):0;
    const on=ease((t-1.8)/.5);const blink=(Math.sin(t*1.3)>.985||((t%4)>3.85))?.12:1;
    let ey=on*blink,ex=1,eyL=1,mouthS=1,showOh=false,showHeart=false,eyeY=0,eyeX=0;
    if(moodName==='happy'){ey=.3*on;eyeY=.06;mouthS=1.5}
    else if(moodName==='wow'){ey=1.45*on;ex=1.3;showOh=true}
    else if(moodName==='love'){showHeart=true;mouthS=1.4}
    else if(moodName==='wink'){eyL=.1;mouthS=1.3}
    else if(moodName==='think'){eyeX=.12;mouthS=.05}
    else if(moodName==='hi'){mouthS=1.5}
    eyeL.visible=eyeR.visible=!showHeart;hL.visible=hR.visible=showHeart;if(showHeart){const hb=.5+.06*Math.sin(t*12);hL.scale.setScalar(hb);hR.scale.setScalar(hb)}
    eyeL.scale.set(ex,Math.max(.05,ey*eyL),1);eyeR.scale.set(ex,Math.max(.05,ey),1);eyeL.position.set(-.4+eyeX,eyeY,1.12);eyeR.position.set(.4+eyeX,eyeY,1.12);
    smile.visible=!showOh;oh.visible=showOh;smile.scale.set(1,Math.max(.05,mouthS*(talk?(.5+.5*Math.abs(Math.sin(t*14))):1)),1);
    glow.color.setHex(T.inner);tip.scale.setScalar(.6+.4*Math.sin(t*4));
    const pointing=pointI>=0;turn+=((pointing?-.45:0)-turn)*.12;g.rotation.y+=turn;
    const tx=pointing?-.6:st.mx*.9,ty=pointing?-.1+(pointI-1.5)*.12:st.my*.5;head.rotation.y+=(tx-head.rotation.y)*.12;head.rotation.x+=(ty-head.rotation.x)*.12;head.rotation.z=Math.sin(t*.8)*.04+(moodName==='think'?.18:0);
    const waveOn=t<6.5||moodName==='hi'||moodName==='happy';const w=waveOn?ease((t-2.4)/.6):0;
    const tR=waveOn?-(.5+w*2.2)+Math.sin(t*6)*.35*w:-.18,eR=waveOn?-.4-Math.sin(t*6)*.5*w:-.3;
    aR.sh.rotation.z+=(tR-aR.sh.rotation.z)*.25;aR.el.rotation.z+=(eR-aR.el.rotation.z)*.25;
    const tL=pointing?-1.57-(1.5-pointI)*.3+Math.sin(t*8)*.05:.18+Math.sin(t*1.5)*.06,eL=pointing?0:.3;
    aL.sh.rotation.z+=(tL-aL.sh.rotation.z)*.2;aL.el.rotation.z+=(eL-aL.el.rotation.z)*.2;
    {const dtg=t-tingleT0,tg=dtg>=0&&dtg<1.6;if(tg){robot.rotation.z+=Math.sin(dtg*60)*.07;head.rotation.z+=Math.sin(dtg*45)*.06;if(moodName==='normal')moodName='wow'}
     sense.forEach((m,i)=>{m.visible=tg;if(tg){const a=-1.2+i*.4,pu=.6+.4*Math.sin(dtg*30+i);m.position.set(Math.sin(a)*1.5*pu,Math.cos(a)*1.25*pu+1.7,.2);m.rotation.z=-a;m.scale.set(1,.6+.4*Math.sin(dtg*30+i),1)}});
     const dsw=t-swingT0,swg=dsw>=0&&dsw<1.2;if(swg){const ph=dsw/1.2;robot.position.x+=Math.sin(Math.PI*ph)*-1.6;robot.position.y+=Math.sin(Math.PI*ph)*.9;robot.rotation.z+=Math.sin(Math.PI*ph)*.5;robot.rotation.x+=-6.283*ease(ph)}const ww=pointing||swg;webP+=((ww?1:0)-webP)*(ww?.22:.3);
     if(webP>.03){s.updateMatrixWorld();const A=new THREE.Vector3();(human?heroes[lead].arms[0].hd:handM).getWorldPosition(A);const B=new THREE.Vector3(-.62,.15-.3*pointI,.5).unproject(cam);B.sub(cam.position).multiplyScalar((cam.position.distanceTo(A)/B.length()));B.add(cam.position);B.z=A.z;if(swg){B.set(A.x+.5,A.y+5,A.z)}
      const E=A.clone().lerp(B,Math.min(1,webP));const d=E.clone().sub(A);wl.visible=true;wl.position.copy(A).add(E).multiplyScalar(.5);wl.scale.set(1,Math.max(.01,d.length()),1);wl.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());wtip.visible=true;wtip.position.copy(E);wtip.scale.setScalar(.7+.3*Math.sin(t*20));
      if(webP>.5)robot.position.x+=(Math.sin(t*3)*.08)}
     else{wl.visible=false;wtip.visible=false}}
    if(human){const dsw=t-swingT0,sg=dsw>=0&&dsw<1.2,ph=sg?dsw/1.2:0,pt=pointI>=0,k2=sg?Math.sin(Math.PI*ph):0,ez=x=>x*x*(3-2*x);
     heroes.forEach((h,hi)=>{const L=hi===lead,A=h.arms,G=h.legs;const lw=.14;
      h.head.rotation.y+=((L&&pt?-.5:st.mx*.7*(hi?-.6:1))-h.head.rotation.y)*.12;h.head.rotation.x+=((L&&pt?0:st.my*.4)-h.head.rotation.x)*.12;
      const crouch=!L&&!sg;
      const aLz=L?(pt?-1.57-(1.5-pointI)*.3:(sg?-2.9:.25+Math.sin(t*1.5)*.05)):(crouch?-.7:-1.2);A[0].sh.rotation.z+=(aLz-A[0].sh.rotation.z)*.2;A[0].el.rotation.z+=(((L&&(pt||sg))?0:(crouch?.9:.3))-A[0].el.rotation.z)*.2;
      const wv=L&&(t<6.5||moodName==='hi'||moodName==='happy')&&!sg;A[1].sh.rotation.z+=((wv?-(2.5+Math.sin(t*6)*.3):sg?-.9:(crouch?.7:-.25))-A[1].sh.rotation.z)*.2;A[1].el.rotation.z+=((wv?-.4-Math.sin(t*6)*.4:(crouch?-.9:-.2))-A[1].el.rotation.z)*.2;
      G.forEach((lg,i)=>{const tx=sg?-1.2+i*.5:(crouch?(i?-.55:-.15):0),ex=sg?1.7:(crouch?(i?1.1:.5):0);lg.sh.rotation.x+=(tx-lg.sh.rotation.x)*.2;lg.el.rotation.x+=(ex-lg.el.rotation.x)*.2;lg.sh.rotation.z=(i?1:-1)*(crouch?.3:.08)});
      h.hip.position.y+=((crouch?-1.0:-.75)+Math.sin(t*2+hi)*.04-h.hip.position.y)*.15;h.up.rotation.x+=((crouch?.5:(sg?.4*k2:0))-h.up.rotation.x)*.15;h.up.rotation.z=L?0:Math.sin(t*1.7)*.04;
      const sq=moodName==='happy'?.75:moodName==='wow'?1.3:1;h.lens.forEach(l=>l.scale.y+=(sq-l.scale.y)*.3);
      h.root.rotation.x=sg?(hi?1:-1)*6.283*ez(ph):0;h.root.rotation.z=sg?(hi?-.3:.3)*k2:0;h.root.position.y=-.1+(sg?k2*(hi?.9:.6):0)});
     }
    if(api._cT!==undefined){for(let i=0;i<CN;i++){cvel[i*3+1]-=9*dt;cpos[i*3]+=cvel[i*3]*dt;cpos[i*3+1]+=cvel[i*3+1]*dt;cpos[i*3+2]+=cvel[i*3+2]*dt}cg.attributes.position.needsUpdate=true}
    flame.scale.set(1,.8+.3*Math.sin(t*20),1);floorRings.forEach((m,i)=>{m.scale.setScalar(1+.15*Math.sin(t*2+i));m.material.opacity=.7-.2*i});
    web.rotation.z=t*.05+st.scroll;
    if(!window.__skip)r.render(s,cam);
  }
  function resize(w,h){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
  return {update,resize,st,cam,...api,api};
}
