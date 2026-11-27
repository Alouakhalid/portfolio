import {HERO_SVG} from './hero_svg.js';

/* ---------- rig ---------- */
const IDS=['La1','La2','Ra1','Ra2','rt','rs','lt','ls'];
const PIV={La1:'translate(92,214)',Ra1:'translate(308,214)',rt:'translate(232,392)',lt:'translate(168,392)',La2:'translate(0,108)',Ra2:'translate(0,108)',rs:'translate(0,126)',ls:'translate(0,126)'};
// [La1,La2,Ra1,Ra2,rt,rs,lt,ls]
const P={
 stand:  [18,-14,-16,12,-12,10,14,-10],
 wave:   [20,-10,-150,-30,-22,16,22,-16],
 waveL:  [-150,-30,20,-10,-22,16,22,-16],
 point:  [96,-6,-10,8,-30,40,30,-40],
 crouch: [45,-55,-45,55,-40,70,40,-70],
 land:   [40,-30,-36,26,-44,66,46,-62],
 deep:   [60,-70,-60,70,-25,45,25,-45],
 launch: [130,-40,-130,-20,-16,14,18,-14],
 tuck:   [150,-60,-150,-30,-95,125,75,-115],
 twist:  [120,-20,-160,-40,-60,60,40,-70],
 hang:   [-150,-20,-150,-20,-14,12,16,-12],
 reach:  [-160,-10,-120,-30,-12,10,14,-10],
 crawlA: [20,20,110,-20,-80,110,80,-110],
 crawlB: [110,-20,20,20,-80,110,80,-110],
};
const ss=x=>x*x*(3-2*x);
const lerp=(a,b,f)=>a+(b-a)*f;
const lerpPose=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
function poseAt(keys,u){let i=0;while(i<keys.length-2&&u>=keys[i+1][0])i++;const a=keys[i],b=keys[i+1];const f=ss(Math.min(1,Math.max(0,(u-a[0])/(b[0]-a[0]||1))));return lerpPose(a[1],b[1],f)}

export function mountHeroes(S){
 const box=document.createElement('div');box.id='heroes';
 box.innerHTML='<div class="h" id="hk">'+HERO_SVG.black+'</div><div class="h" id="hr">'+HERO_SVG.red+'</div>';
 document.body.appendChild(box);

 const NS='http://www.w3.org/2000/svg',fx=document.createElementNS(NS,'svg');fx.id='wl';fx.setAttribute('width','100%');fx.setAttribute('height','100%');
 fx.innerHTML=[0,1].map(i=>'<path class="wg'+i+'" d="M0 0" stroke="#bfe0ff" stroke-width="14" opacity=".35" fill="none" stroke-linecap="round"/><path class="wp'+i+'" d="M0 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle class="wd'+i+'" r="9" fill="#fff" stroke="#bfe0ff" stroke-width="4"/>').join('')+'<g id="dust"></g><g id="spd"></g>';
 const webs=[0,1].map(i=>({g:fx.querySelector('.wg'+i),p:fx.querySelector('.wp'+i),d:fx.querySelector('.wd'+i)}));
 document.body.appendChild(fx);
 const dust=fx.querySelector('#dust'),spd=fx.querySelector('#spd');
 for(let i=0;i<18;i++){const c=document.createElementNS(NS,'circle');c.setAttribute('fill','#dfe6ff');c.setAttribute('opacity',0);dust.appendChild(c)}
 for(let i=0;i<7;i++){const l=document.createElementNS(NS,'line');l.setAttribute('stroke','#fff');l.setAttribute('stroke-width',3);l.setAttribute('opacity',0);spd.appendChild(l)}

 const H=[{n:'r',el:box.querySelector('#hr'),slot:1},{n:'k',el:box.querySelector('#hk'),slot:0}];
 H.forEach((h,i)=>{h.i=i;h.cur=P.crouch.slice();h.vel=P.crouch.map(()=>0);h.parts={};IDS.forEach(id=>h.parts[id]=box.querySelector('#'+h.n+'_'+id));
  h.body=box.querySelector('#'+h.n+'_body');h.head=box.querySelector('#'+h.n+'_head');h.handL=box.querySelector('#'+h.n+'_Lh');h.handR=box.querySelector('#'+h.n+'_Rh');
  h.st={x:0,y:0,r:0,sx:1,sy:1};h.rb=0;h.tgt={x:0,y:0,r:0,sx:1,sy:1};h.act=null;h.pose=P.crouch;h.webAnchor=null;h.busyUntil=0;h.puff=null;h.shake=0;h.nextAt=0;h.face=1});

 let lead=1,pointI=-1,hoverEl=null,pointT0=-9,waveUntil=0,tingleUntil=0,last=null;
 const now=()=>window.__T??performance.now()/1000;
 const ctr=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
 const hh=()=>box.clientHeight||1;

 /* ---------- actions: each returns {x,y,r,sx,sy,pose,web} ---------- */
 function startAct(h,name,arg){
  const t=now(),H0=hh();
  const base={name,t0:t,dur:1.2,arg};
  if(name==='swing'){
   const dir=arg||1;
   base.dur=1.9;
   base.fn=u=>{
    const a=Math.sin(Math.PI*Math.pow(u,.86));
    return {x:dir*0.46*a,y:-0.28*a,r:-dir*360*u,sx:1,sy:1,
     pose:poseAt([[0,P.stand],[.12,P.deep],[.28,P.launch],[.55,P.tuck],[.78,P.twist],[.92,P.land],[1,P.stand]],u),
     web:u>.06&&u<.9?{from:'handR',anchor:base.anchor}:null};
   };
   const r=h.el.getBoundingClientRect(),top=box.getBoundingClientRect().top;
   base.anchor={x:r.left+r.width*(dir>0?.75:.25),y:Math.max(-40,top-160)};
  }else if(name==='leap'){
   base.dur=1.15;
   const dx=arg.dx,dy=arg.dy;
   base.fn=u=>{
    const arc=Math.sin(Math.PI*u);
    return {x:dx*u,y:dy*u-0.30*arc,r:360*u,sx:1,sy:1,
     pose:poseAt([[0,P.crouch],[.14,P.deep],[.34,P.launch],[.6,P.tuck],[.86,P.land],[1,P.stand]],u),
     web:null};
   };
  }else if(name==='ceiling'){
   base.dur=4.4;base.landed=false;
   base.fn=u=>{
    const up=base.upY,crawlA=base.crawlA;
    if(u<.18){const f=ss(u/.18);return {x:0,y:up*f,r:180*f,sx:1,sy:1,pose:poseAt([[0,P.crouch],[.5,P.hang],[1,P.crawlA]],u/.18),web:u<.14?{from:'handR',anchor:base.anchor}:null}}
    if(u<.72){const f=(u-.18)/.54;const cyc=Math.sin(f*Math.PI*6.2);
     const pose=P.crawlA.map((v,i)=>i<4?v+cyc*(i%2?-10:10):v-cyc*(i%2?-8:8));
     return {x:crawlA*(f*2-1),y:up+Math.sin(f*Math.PI*6.2)*4/hh(),r:180,sx:1,sy:1,pose,web:null}}
    const f=(u-.72)/.28,drop=ss(f);
    return {x:crawlA,y:up*(1-drop),r:180+540*f,sx:1,sy:1,pose:poseAt([[0,P.crawlB],[.5,P.tuck],[.85,P.land],[1,P.stand]],f),web:null};
   };
   const r=h.el.getBoundingClientRect(),boxTop=box.getBoundingClientRect().top;
   base.upY=(26-r.top)/hh()-.25;
   base.crawlA=(h.i?-.17:.17);
   base.anchor={x:r.left+r.width/2,y:6};
  }else if(name==='drop'){
   base.dur=1.7;
   base.fn=u=>{
    if(u<.3){const f=ss(u/.3);return {x:0,y:-0.46*f,r:180*f,sx:1,sy:1,pose:poseAt([[0,P.stand],[1,P.hang]],u/.3),web:u<.26?{from:'handR',anchor:base.anchor}:null}}
    const f=(u-.3)/.7;
    return {x:0,y:-0.46*(1-ss(f)),r:180+540*f,sx:1,sy:1,pose:poseAt([[0,P.hang],[.4,P.tuck],[.8,P.land],[1,P.stand]],f),web:null};
   };
   base.anchor={x:0,y:6};
  }else if(name==='point'){
   base.dur=1.5;
   base.fn=u=>({x:0,y:0,r:0,sx:1,sy:1,pose:poseAt([[0,P.stand],[.25,P.point],[1,P.point]],u),web:u>.12&&hoverEl?{from:'handL',el:hoverEl}:null});
  }else if(name==='wave'){
   base.dur=1.8;
   base.fn=u=>({x:0,y:0,r:0,sx:1,sy:1,pose:poseAt([[0,P.stand],[.2,P.wave],[1,P.wave]],u),web:null});
  }else{ // hop
   base.dur=.9;
   base.fn=u=>({x:0,y:-0.18*Math.sin(Math.PI*u),r:0,sx:1,sy:1,pose:poseAt([[0,P.crouch],[.4,P.launch],[.8,P.land],[1,P.stand]],u),web:null});
  }
  h.act=base;h.busyUntil=t+base.dur+.15;h.nextAt=t+base.dur+2.4+Math.random()*3.2;
  return base;
 }

 function step(dt,t){
  H.forEach((h,i)=>{
   const act=h.act;let pose=h.pose,tgt;
   if(act){
    const u=(t-act.t0)/act.dur;
    if(u>=1){h.act=null;h.pose=P.stand;pose=P.stand;const m=Math.round(h.st.r/360)*360;h.rb+=m;h.st.r-=m;tgt={x:0,y:0,r:0,sx:1,sy:1};h.webAnchor=null;
     if(act.name==='ceiling'||act.name==='drop'||act.name==='leap'){h.puff={t0:t,x:0,y:0};h.shake=14}
    }else{
     const f=act.fn(Math.max(0,u));pose=f.pose;tgt=f;
     h.webAnchor=f.web;
     if(f.web&&f.web.anchor)h.webAnchor={anchor:f.web.anchor,from:f.web.from};
    }
   }
   if(!tgt){const idle=t<waveUntil?P.wave:P.stand;pose=idle;tgt={x:0,y:0,r:0,sx:1,sy:1}}
   // pose springs
   h.pose=h.pose.map((v,j)=>{const a=(pose[j]-v)*210-h.vel[j]*14;h.vel[j]+=a*dt;return v+h.vel[j]*dt});
   // transform springs (fast)
   const k=1-Math.exp(-16*dt);
   h.st.x+=(tgt.x-h.st.x)*k;h.st.y+=(tgt.y-h.st.y)*k;h.st.r+=(tgt.r-h.st.r)*k;
   h.st.sx+=(1-h.st.sx)*k;h.st.sy+=(1-h.st.sy)*k;
   if(h.shake>0)h.shake*=Math.exp(-7*dt);
  });
 }

 function frame(){
  const t=now();let dt=last===null?1/60:Math.min(.5,t-last);last=t;
  let n=Math.max(1,Math.min(40,Math.round(dt*60)));for(let q=0;q<n;q++)step(1/60,t);

  // autonomous behaviour: keep both heroes busy
  if(t>3){H.forEach(h=>{if(!h.act&&t>h.nextAt&&Math.random()<.5){
    const r=Math.random();
    if(r<.26)startAct(h,'ceiling');
    else if(r<.5)startAct(h,'drop');
    else if(r<.78)startAct(h,'swing',h.i?-1:1);
    else if(r<.9&&mouse.x!==null){const hb=h.el.getBoundingClientRect(),H0=hh();
      const dx=Math.max(-.8,Math.min(.8,(mouse.x-(hb.left+hb.width/2))/H0));
      const dy=Math.max(-.7,Math.min(.35,(mouse.y-(hb.top+hb.height*.6))/H0));
      startAct(h,'leap',{dx,dy});}
    else startAct(h,'wave');
  }})}

  const H0=hh();
  H.forEach((h,i)=>{
   IDS.forEach((id,j)=>h.parts[id]&&h.parts[id].setAttribute('transform',PIV[id]+' rotate('+h.pose[j].toFixed(2)+')'));
   const tg=t<tingleUntil?Math.sin(t*70)*3:0;
   h.body.setAttribute('transform','translate('+tg.toFixed(2)+',30)');
   const sh=h.shake>0?Math.sin(t*90)*h.shake:0;
   h.el.style.transformOrigin='50% 52%';
   h.el.style.transform='translate('+(h.st.x*H0+sh).toFixed(1)+'px,'+(h.st.y*H0+(h.shake>0?Math.cos(t*77)*h.shake*.6:0)).toFixed(1)+'px) rotate('+(h.st.r+h.rb).toFixed(1)+'deg) scale('+h.st.sx.toFixed(3)+','+h.st.sy.toFixed(3)+')';
  });

  // webs
  H.forEach((h,i)=>{
   const W=webs[i],w=h.webAnchor;let on=false;
   if(w){
    const fromEl=w.from==='handL'?h.handL:h.handR;
    const [x,y]=ctr(fromEl);
    let ex,ey;
    if(w.el){const r=w.el.getBoundingClientRect();ex=r.left-6;ey=r.top+r.height/2}
    else{ex=w.anchor.x;ey=w.anchor.y}
    if(!w.el&&!w.anchor.x){const r=h.el.getBoundingClientRect();ex=r.left+r.width/2}
    const d='M'+x+' '+y+' L'+ex+' '+ey;
    W.p.setAttribute('d',d);W.g.setAttribute('d',d);W.d.setAttribute('cx',ex);W.d.setAttribute('cy',ey);
    on=true;
   }
   W.p.style.opacity=W.d.style.opacity=on?1:0;W.g.style.opacity=on?.35:0;
  });

  // landing dust
  H.forEach((h,i)=>{
   if(h.puff){
    const pu=t-h.puff.t0;const r=h.el.getBoundingClientRect();
    if(pu>.75)h.puff=null;
    for(let k=0;k<9;k++){const c=dust.children[i*9+k];
     if(!h.puff){c.setAttribute('opacity',0);continue}
     const dir=k%2?1:-1,d=pu*(120+k*14);
     c.setAttribute('cx',r.left+r.width/2+dir*d*(.4+k/12));
     c.setAttribute('cy',r.bottom-10-d*.18*(k%3));
     c.setAttribute('r',8+pu*40);c.setAttribute('opacity',.55*(1-pu/.75))}
   }else for(let k=0;k<9;k++)dust.children[i*9+k].setAttribute('opacity',0);
  });

  // speed lines while a hero is moving fast
  const mover=H.find(h=>h.act&&h.act.name==='swing');
  const sl=mover?Math.min(1,Math.abs(Math.sin((t-mover.act.t0)/mover.act.dur*Math.PI))):0;
  const hb=(mover||H[lead]).el.getBoundingClientRect();
  [...spd.children].forEach((l,k)=>{const yy=hb.top+hb.height*(.1+k*.13),xx=hb.left+hb.width*.55;
   l.setAttribute('x1',xx+60+k*9);l.setAttribute('x2',xx+60+k*9+70*sl);l.setAttribute('y1',yy);l.setAttribute('y2',yy-20*sl);l.setAttribute('opacity',.7*sl)});

  requestAnimationFrame(frame);
 }

 const mouse={x:null,y:null};
 const api={
  point(i){pointI=i;hoverEl=i>=0?document.getElementById('menu').children[i]:null;
   if(i>=0){const h=H[lead];if(!h.act||h.act.name!=='swing')startAct(h,'point')}else{H.forEach(h=>{if(h.act&&h.act.name==='point')h.act=null})}},
  setLead(i){lead=i%2},
  swing(){const a=H[lead],b=H[1-lead];startAct(a,'swing',a.i?-1:1);setTimeout(()=>startAct(b,'swing',b.i?-1:1),420)},
  jump(){const m=mouse.x!==null?mouse:{x:innerWidth*.7,y:innerHeight*.4};
   H.forEach((h,k)=>{const hb=h.el.getBoundingClientRect(),H0=hh();
    const dx=Math.max(-.85,Math.min(.85,(m.x-(hb.left+hb.width/2))/H0));
    const dy=Math.max(-.75,Math.min(.35,(m.y-(hb.top+hb.height*.55))/H0));
    setTimeout(()=>startAct(h,'leap',{dx,dy}),k*140)})},
  nudge(){waveUntil=now()+1.2},tingle(){tingleUntil=now()+1.4},talk(){},
  mood(n){if(n==='hi'||n==='happy'){const h=H[lead];if(!h.act)startAct(h,'wave')}},
  headScreen(){const h=H[lead].head,r=h.getBoundingClientRect();return {x:(r.left+r.width/2)/innerWidth,y:r.top/innerHeight+.01}},
  hit(nx,ny){const x=(nx+1)/2*innerWidth,y=(1-ny)/2*innerHeight;return H.some(h=>{const r=h.el.getBoundingClientRect();return x>r.left+r.width*.2&&x<r.right-r.width*.2&&y>r.top&&y<r.bottom})},
  act(name,i,arg){startAct(H[i||0],name,arg)},dbg(){return H.map(h=>({id:h.el.id,act:h.act?h.act.name+':'+((now()-h.act.t0)/h.act.dur).toFixed(2):null,st:{x:+h.st.x.toFixed(2),y:+h.st.y.toFixed(2),r:Math.round(h.st.r)}}))},mount(){},
 };
 addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY},{passive:true});
 addEventListener('touchstart',e=>{if(e.touches[0]){mouse.x=e.touches[0].clientX;mouse.y=e.touches[0].clientY}},{passive:true});
 Object.assign(S,api);S.hideAll&&S.hideAll(true);
 frame();
 return api;
}
