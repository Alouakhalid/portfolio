import {HERO_SVG} from './hero_svg.js';
const P={deep:[140,-70,-25,45,-70,105,60,-100],launch:[160,-10,-175,-5,-15,8,10,-6],tuck:[150,-60,-150,-30,-95,125,75,-115],twist:[120,-20,-160,-40,-60,60,40,-70],land:[135,-65,-30,50,-75,112,65,-105],stand:[18,-14,-16,12,-12,10,14,-10],point:[100,-5,-10,8,-30,40,30,-40],wave:[20,-10,-150,-30,-22,16,22,-16],crouch:[128,-60,-8,6,-58,78,48,-72]};
const IDS=['La1','La2','Ra1','Ra2','rt','rs','lt','ls'];
const PIV={La1:'translate(92,214)',Ra1:'translate(308,214)',rt:'translate(232,392)',lt:'translate(168,392)',La2:'translate(0,108)',Ra2:'translate(0,108)',rs:'translate(0,126)',ls:'translate(0,126)'};
const K=[{t:0,x:0,y:0,r:0,sx:1,sy:1,p:'stand'},{t:.32,x:0,y:0,r:0,sx:1.12,sy:.82,p:'deep'},{t:.52,x:-.06,y:-.3,r:-40,sx:.88,sy:1.16,p:'launch'},{t:.98,x:-.34,y:-.62,r:-200,sx:1,sy:1,p:'tuck'},{t:1.38,x:-.12,y:-.25,r:-330,sx:.95,sy:1.08,p:'twist'},{t:1.58,x:0,y:0,r:-360,sx:1.2,sy:.76,p:'land'},{t:1.9,x:0,y:0,r:-360,sx:.97,sy:1.05,p:'stand'},{t:2.2,x:0,y:0,r:-360,sx:1,sy:1,p:'stand'}];
const ss=x=>x*x*(3-2*x);
export function mountHeroes(S){
 const box=document.createElement('div');box.id='heroes';
 box.innerHTML='<div class="h" id="hk">'+HERO_SVG.black+'</div><div class="h" id="hr">'+HERO_SVG.red+'</div>';
 document.body.appendChild(box);
 const NS='http://www.w3.org/2000/svg',fx=document.createElementNS(NS,'svg');fx.id='wl';fx.setAttribute('width','100%');fx.setAttribute('height','100%');
 fx.innerHTML=[0,1].map(i=>'<path class="wg'+i+'" d="M0 0" stroke="#bfe0ff" stroke-width="14" opacity=".35" fill="none" stroke-linecap="round"/><path class="wp'+i+'" d="M0 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle class="wd'+i+'" r="9" fill="#fff" stroke="#bfe0ff" stroke-width="4"/>').join('')+'<g id="dust"></g><g id="spd"></g>';const webs=[0,1].map(i=>({g:fx.querySelector('.wg'+i),p:fx.querySelector('.wp'+i),d:fx.querySelector('.wd'+i)}));document.body.appendChild(fx);
 const dust=fx.querySelector('#dust'),spd=fx.querySelector('#spd');
 for(let i=0;i<18;i++){const c=document.createElementNS(NS,'circle');c.setAttribute('fill','#dfe6ff');c.setAttribute('opacity',0);dust.appendChild(c)}
 for(let i=0;i<7;i++){const l=document.createElementNS(NS,'line');l.setAttribute('stroke','#fff');l.setAttribute('stroke-width',3);l.setAttribute('opacity',0);spd.appendChild(l)}
 const H=[{n:'r',el:box.querySelector('#hr')},{n:'k',el:box.querySelector('#hk')}];
 H.forEach(h=>{h.cur=P.crouch.slice();h.vel=P.crouch.map(()=>0);h.parts={};IDS.forEach(i=>h.parts[i]=box.querySelector('#'+h.n+'_'+i));h.body=box.querySelector('#'+h.n+'_body');h.head=box.querySelector('#'+h.n+'_head');h.hand=box.querySelector('#'+h.n+'_Lh');h.handR=box.querySelector('#'+h.n+'_Rh');h.tr={x:0,y:0,r:0,sx:1,sy:1}});
 let lead=0,pointI=-1,hoverEl=null,acts=[null,null],pointT0=-9,waveUntil=0,tingleUntil=0,shake=[null,null],puff=[null,null],last=null;
 const now=()=>window.__T??performance.now()/1000;
 const ctr=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
 function keyAt(u,scale,d){let i=0;while(i<K.length-2&&u>=K[i+1].t)i++;const a=K[i],b=K[i+1],f=ss(Math.min(1,Math.max(0,(u-a.t)/(b.t-a.t))));const m=k=>a[k]+(b[k]-a[k])*f;return {x:m('x')*scale*d,y:m('y')*scale,r:(a.r+(b.r-a.r)*f)*d,sx:1+(m('sx')-1)*(.4+.6*scale),sy:1+(m('sy')-1)*(.4+.6*scale),tp:b.p}}
 function step(t,dt){const hh=box.clientHeight;
  H.forEach((h,i)=>{const L=i===lead;let tp;let tr={x:0,y:0,r:0,sx:1,sy:1};
   const act=acts[i];if(act&&t-act.t0>=0&&t-act.t0<2.3){const k=keyAt(t-act.t0,act.s,act.d);tr=k;tp=P[k.tp]}else if(act&&t<act.t0){tp=L?P.stand:P.crouch}
   else{tp=L?(pointI>=0?P.point:t<waveUntil?P.wave:P.stand):P.crouch}
   const br=Math.sin(t*2.4+i*1.7);tr.sy*=1+.012*br;tr.sx*=1-.006*br;
   h.tr=tr;
   h.cur=h.cur.map((v,j)=>{let a=(tp[j]-v)*190-h.vel[j]*13;h.vel[j]+=a*dt;return v+h.vel[j]*dt})});
  shake.forEach((sk,i)=>{if(sk){sk.a*=Math.exp(-7*dt);if(sk.a<.3)shake[i]=null}})}
 function frame(){const t=now();let dt=last===null?1/60:Math.min(.5,t-last);last=t;let n=Math.max(1,Math.min(40,Math.round(dt*60)));for(let q=0;q<n;q++)step(t,1/60);
  const hh=box.clientHeight;
  H.forEach((h,i)=>{IDS.forEach((id,j)=>h.parts[id]&&h.parts[id].setAttribute('transform',PIV[id]+' rotate('+h.cur[j].toFixed(2)+')'));
   const L=i===lead,tg=t<tingleUntil?Math.sin(t*70)*3:0;
   h.body.setAttribute('transform','translate('+tg+','+(30+(L?0:6))+')');
   const T=h.tr,sk=shake[i],sh=sk?Math.sin(t*90)*sk.a:0;
   h.el.style.transformOrigin='50% 52%';h.el.style.transform='translate('+(T.x*hh+sh)+'px,'+(T.y*hh+(sk?Math.cos(t*77)*sk.a*.6:0))+'px) rotate('+T.r.toFixed(1)+'deg) scale('+T.sx.toFixed(3)+','+T.sy.toFixed(3)+')'});
  const lh=H[lead];
  H.forEach((h,i)=>{const act=acts[i],u=act?t-act.t0:-1,W=webs[i];let on=false;
   if(act&&u>.4&&u<1.55){const[x,y]=ctr(h.handR),ax=x+act.d*-innerWidth*.08,ay=-30,g=u<1.45?Math.min(1,(u-.4)/.09):Math.max(0,1-(u-1.45)/.1),ex=x+(ax-x)*g,ey=y+(ay-y)*g,sag=26*Math.exp(-9*(u-.49))*Math.cos(28*(u-.49))*(u>.49?1:0);const dd='M'+x+' '+y+' Q'+((x+ex)/2)+' '+((y+ey)/2+sag)+' '+ex+' '+ey;W.p.setAttribute('d',dd);W.g.setAttribute('d',dd);W.d.setAttribute('cx',ex);W.d.setAttribute('cy',ey);on=true}
   else if(i===lead&&pointI>=0&&hoverEl&&!(act&&u>=0&&u<2)){const[x,y]=ctr(h.hand),r=hoverEl.getBoundingClientRect(),s2=t-pointT0,g=Math.min(1,s2/.1),tx=r.right+8,ty=r.top+r.height/2,ex=x+(tx-x)*g,ey=y+(ty-y)*g,sg=22*Math.exp(-8*Math.max(0,s2-.1))*Math.cos(26*Math.max(0,s2-.1));const dd='M'+x+' '+y+' Q'+((x+ex)/2)+' '+((y+ey)/2+sg)+' '+ex+' '+ey;W.p.setAttribute('d',dd);W.g.setAttribute('d',dd);W.d.setAttribute('cx',ex);W.d.setAttribute('cy',ey);on=true}
   W.p.style.opacity=W.d.style.opacity=on?1:0;W.g.style.opacity=on?.35:0;
   if(act&&!act.landed&&u>=1.58){act.landed=true;shake[i]={a:14*act.s};if(act.s>.5){const r=h.el.getBoundingClientRect();puff[i]={t0:t,x:r.left+r.width/2,y:r.bottom-10}}}
   const pu=puff[i]?t-puff[i].t0:99;for(let k=0;k<9;k++){const c=dust.children[i*9+k];if(pu>.7){c.setAttribute('opacity',0);continue}const a=(k/9)*Math.PI,dir=k%2?1:-1,d=pu*(120+k*14);c.setAttribute('cx',puff[i].x+dir*d*(.4+k/12));c.setAttribute('cy',puff[i].y-d*.18*Math.sin(a)-6);c.setAttribute('r',8+pu*40);c.setAttribute('opacity',.55*(1-pu/.7))}});
  const act0=acts[lead],u0=act0?t-act0.t0:99,sl=act0&&u0>.45&&u0<1.2?Math.sin(Math.PI*(u0-.45)/.75):0,hb=lh.el.getBoundingClientRect();
  [...spd.children].forEach((l,k)=>{const yy=hb.top+hb.height*(.1+k*.13),xx=hb.left+hb.width*.6;l.setAttribute('x1',xx+60+k*9);l.setAttribute('x2',xx+60+k*9+70*sl);l.setAttribute('y1',yy);l.setAttribute('y2',yy-20*sl);l.setAttribute('opacity',.7*sl)});
  H.forEach((h,i)=>{h.el.style.order=i===lead?0:1});
  requestAnimationFrame(frame)}
 frame();
 const api={
  point(i){pointI=i;hoverEl=i>=0?document.getElementById('menu').children[i]:null;if(i>=0)pointT0=now()},
  setLead(i){lead=i%2},
  swing(){const t=now();acts[lead]={t0:t,s:1,d:1,landed:false};acts[1-lead]={t0:t+.55,s:.85,d:-1,landed:false}},
  jump(){const t=now();acts[lead]={t0:t,s:.45,d:1,landed:false};waveUntil=now()+2.5},
  nudge(){waveUntil=now()+1.2},tingle(){tingleUntil=now()+1.4},talk(){},mood(n){if(n==='hi'||n==='happy')waveUntil=now()+2},
  headScreen(){const h=H[lead].head,r=h.getBoundingClientRect();return {x:(r.left+r.width/2)/innerWidth,y:r.top/innerHeight+.01}},
  hit(nx,ny){const x=(nx+1)/2*innerWidth,y=(1-ny)/2*innerHeight;return H.some(h=>{const r=h.el.getBoundingClientRect();return x>r.left+r.width*.2&&x<r.right-r.width*.2&&y>r.top&&y<r.bottom})}};
 Object.assign(S,api);S.hideAll&&S.hideAll(true);return api}
