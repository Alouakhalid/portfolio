import * as THREE from './vendor/three.module.js';
export const THEMES={neon:{bg:0x03030a,core:0x1a1240,em:0x4a1fb0,wire:0x6d5cff,inner:0x00e5ff,rings:[0x00e5ff,0x8b3dff,0xff4fd8],l1:0x00e5ff,l2:0x8b3dff,hue:[.5,.28],web:false},
web:{bg:0x0a1a6e,core:0x2a0408,em:0xc40a1e,wire:0xff2a3a,inner:0xff3344,rings:[0xff1e2e,0x2f6bff,0xffffff],l1:0x2f6bff,l2:0xff1e2e,hue:[-.02,.08],web:true}};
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
  const g=new THREE.Group(); s.add(g);
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5,2),new THREE.MeshStandardMaterial({color:T.core,metalness:.9,roughness:.25,flatShading:true,emissive:T.em,emissiveIntensity:1.1}));
  g.add(core);
  const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(1.62,2),new THREE.MeshBasicMaterial({color:T.wire,wireframe:true,transparent:true,opacity:.35}));
  g.add(wire);
  const inner=new THREE.Mesh(new THREE.SphereGeometry(.85,32,32),new THREE.MeshBasicMaterial({color:T.inner,transparent:true,opacity:.9}));
  g.add(inner);
  const rings=T.rings.map((c,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(2.2+i*.4,.03+.012*i,16,200),new THREE.MeshBasicMaterial({color:c}));m.rotation.set(i*1.1,i*.7,0);g.add(m);
    const b=new THREE.Mesh(new THREE.SphereGeometry(.12,16,16),new THREE.MeshBasicMaterial({color:c}));m.add(b);m.userData.b=b;m.userData.R=2.2+i*.4;return m;});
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
  const st={mx:0,my:0,scroll:0,xoff:0,scale:1,burst:0,cy:0};
  function update(t){
    const k=ease(t/2.6), kc=ease((t-.3)/1.6);
    const sc=(kc<1?kc*(1+.12*Math.sin(kc*3.14)):1)*st.scale*(1+.04*Math.sin(t*2)+st.burst*.25);
    g.scale.setScalar(Math.max(.001,sc*.85)); g.position.x=st.xoff;
    g.rotation.y=t*.25+st.mx*.4+st.scroll*2; g.rotation.x=Math.sin(t*.3)*.15+st.my*.3;
    wire.rotation.y=-t*.2; wire.rotation.z=t*.1;
    inner.scale.setScalar(.9+.15*Math.sin(t*3)+st.burst*.5);
    rings.forEach((m,i)=>{m.rotation.z=t*(.4+i*.25)*(i%2?-1:1)+i;m.rotation.x=i*1.1+t*.15;const a=t*(1.2+i*.5);m.userData.b.position.set(Math.cos(a)*m.userData.R,Math.sin(a)*m.userData.R,0);m.scale.setScalar(.2+.8*ease((t-.6-i*.25)/1.4));});
    const p=pg.attributes.position.array;
    for(let i=0;i<N*3;i++){const ii=i/3|0;const w=.35*Math.sin(t*.6+ii*.01);p[i]=src[i]+(tgt[i]-src[i])*k;}
    for(let i=0;i<N;i++){const a=t*.1;const x=p[i*3],z=p[i*3+2];p[i*3]=x*Math.cos(a)-z*Math.sin(a);p[i*3+2]=x*Math.sin(a)+z*Math.cos(a);p[i*3+1]+=Math.sin(t+i)*.08*k;}
    pg.attributes.position.needsUpdate=true; pts.position.x=st.xoff*.6;
    cam.position.z=9+st.scroll*2-(1-k)*0; cam.position.x=st.mx*.5; cam.position.y=-st.my*.3+st.scroll*-1.2+st.cy; cam.lookAt(st.xoff*.3,st.cy,0);
    web.rotation.z=t*.05+st.scroll;
    r.render(s,cam);
  }
  function resize(w,h){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
  return {update,resize,st,cam};
}
