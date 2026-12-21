/* The camera follows one property. Reveal maps control the order in which
   courses change. The exploded view projects textured planes in perspective. */
(()=>{
'use strict';
const $=s=>document.querySelector(s), motion=matchMedia('(prefers-reduced-motion: reduce)');
const root=$('#roof'), frame=$('.cinema'), back=$('.backdrop'), scene=$('#scene'), canvas=$('#house'), ctx=canvas.getContext('2d');
const intro=$('.intro'), chapter=$('.chapter'), pins=$('#pins'), keys=$('#layerKeys'), timeline=[...document.querySelectorAll('.timeline button')];
const phases=[0,.158,.329,.475,.62,.817,1];
const lines=[
 null,
 ['Inspection','Look <em>closer.</em>','Tap the markers to explore the signs of wear on this roof.'],
 ['Tear-off','Down to <em>the deck.</em>','The old shingles come off, exposing the wood beneath. This is the time to look for soft spots.'],
 ['Underlayment','A second <em>defense.</em>','A protective layer covers the deck and helps keep wind-driven rain out.'],
 ['Installation','Row <em>by row.</em>','Overlapping shingles guide rain down the slope and into the gutters.'],
 ['The roof system','Built in <em>layers.</em>','Explore the three layers that work together to protect this home.'],
 ['The finished roof','Ready for <em>rain.</em>','Take a closer look at your own roof or try a different finish below.']
];
const signs=[['Dark streaks','Streaks can be surface staining. An inspection can help distinguish discoloration from damage.'],['Missing tab','A missing tab leaves the layer below exposed to the weather.'],['Lifted edge','A lifted shingle can let wind and rain underneath the next course.']];
const captions=['Wood panels form a solid base for the roof covering.','Underlayment adds protection beneath the shingles.','The top layer sheds rain toward the gutters.'];
const W=1672,H=941,Y=640,small=matchMedia('(max-width: 680px)').matches;
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
const names=['01-Aged','02-Deck','03-Membrane','04-Finished'], clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,t)=>a+(b-a)*t, ease=(a,b,t)=>{let v=clamp((t-a)/(b-a));return v*v*(3-2*v)};
const source=n=>'assets/roof/'+(small?'small/':'')+names[n]+'.webp';
let w,h,run=1,p=0,index=-1,ready=false,photos=[],maps=[],silhouette,last=-1,scheduled=false,focus=-1;
const scale=small?960/W:1, buff=document.createElement('canvas'), mask=buff.getContext('2d',{willReadFrequently:true});
canvas.width=Math.round(W*scale);canvas.height=Math.round((H+Y)*scale);
ctx.setTransform(scale,0,0,scale,0,Y*scale);
const bw=buff.width=Math.round(W*scale),bh=buff.height=Math.ceil(440*scale),top=Math.floor(108*scale),pix=mask.createImageData(bw,bh);
function background(i,t){
 ctx.drawImage(photos[i],0,0,W,H);
 if(t>0&&t<1&&maps.length){
  const data=pix.data,m=maps[i],phase=t*255;
  for(let j=3;j<data.length;j+=4)data[j]=silhouette[j]*clamp((phase-m[j-3])*.28+.5);
  mask.globalCompositeOperation='source-over';mask.putImageData(pix,0,0);
  mask.globalCompositeOperation='source-in';mask.drawImage(photos[i+1],0,-top,bw,H*scale);
  ctx.drawImage(buff,0,top/scale,W,bh/scale);
 }
 const fade=ctx.createLinearGradient(0,0,0,H);
 fade.addColorStop(0,'transparent');fade.addColorStop(.08,'black');fade.addColorStop(.86,'black');fade.addColorStop(1,'transparent');
 ctx.globalCompositeOperation='destination-in';ctx.fillStyle=fade;ctx.fillRect(0,0,W,H);
 ctx.globalCompositeOperation='source-over';
}
const edge=[[282,128],[1173,163],[1352,364],[405,386]];
// Use the interior of each course for the exposed surfaces, clear of the chimney.
const surface=[[396,145],[1163,173],[1330,354],[452,374]];
function framing(open){
 ctx.save();polygon(edge);ctx.clip();
 ctx.globalAlpha=ease(0,.38,open);
 ctx.fillStyle='#211e19';ctx.fillRect(270,110,1100,300);
 for(let i=0;i<=14;i++){
  const t=i/14,x=mix(282,1173,t),y=mix(128,163,t),u=mix(405,1352,t),v=mix(386,364,t);
  const a=[[x-10,y],[x+5,y],[u+6,v],[u-11,v]];
  const src=[[430,148],[448,149],[608,372],[588,373]];
  ctx.fillStyle='#6f4529';polygon([a[1],[x+10,y],[u+16,v],a[2]]);ctx.fill();
  for(const ids of [[0,1,2],[0,2,3]])texture(photos[1],ids.map(k=>src[k]),ids.map(k=>a[k]));
 }
 ctx.fillStyle='rgba(10,15,11,.44)';ctx.fillRect(270,110,1100,300);ctx.restore()
}
function polygon(corners){
 ctx.beginPath();corners.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()
}
// Map the camera image to each triangular half of a roof plane.
function texture(image,src,dst){
 let [[x,y],[x1,y1],[x2,y2]]=src,[[u,v],[u1,v1],[u2,v2]]=dst;
 let det=(x1-x)*(y2-y)-(y1-y)*(x2-x);
 const fit=(p,q,r)=>[((q-p)*(y2-y)-(r-p)*(y1-y))/det,((r-p)*(x1-x)-(q-p)*(x2-x))/det];
 const [a,c]=fit(u,u1,u2),[b,d]=fit(v,v1,v2);
 ctx.save();polygon(dst);ctx.clip();ctx.transform(a,b,c,d,u-a*x-c*y,v-b*x-d*y);
 ctx.drawImage(image,0,0,W,H);ctx.restore();
}
function explode(open){
 // Infer the near and far edges from the original projection, then tilt
 // each surface in camera space and lift it along the world vertical.
 const f=2300;
 const project=([x,y],n,k,thick=0)=>{
  const z=k<2?282:0,depth=f+z,offset= (n+1)*220*open;
  const X=(x-836)*depth/f, B=(y-400)*depth/f;
  const Z=depth+(k<2?-24:24)*open-offset*.105;
  return [836+f*(X-26*open*(n+1))/Z,400+f*(B-offset+(k<2?50:-50)*open+thick)/Z];
 };
 framing(open);
 for(let n=0;n<3;n++){
  const a=edge.map((xy,i)=>project(xy,n,i)),b=edge.map((xy,i)=>project(xy,n,i,[21,9,16][n]*open));
  ctx.save();
  if(focus>=0&&focus!==n)ctx.globalAlpha=.62;
  polygon(b);ctx.shadowBlur=26*scale;ctx.shadowOffsetY=20*scale;ctx.shadowColor='rgba(0,0,0,.58)';ctx.fillStyle='#18221c';ctx.fill();ctx.shadowColor='transparent';
  for(const [l,r,color] of [[0,3,'#272e2b'],[3,2,['#83502e','#616667','#312e2a'][n]],[2,1,'#252725']]){
   polygon([a[l],a[r],b[r],b[l]]);ctx.fillStyle=color;ctx.fill()
  }
  for(const ids of [[0,1,2],[0,2,3]])texture(photos[n+1],ids.map(k=>surface[k]),ids.map(k=>a[k]));
  polygon(a);ctx.strokeStyle=focus===n?'#ffb386':'#fff7e04d';ctx.lineWidth=focus===n?6:1.2;ctx.stroke();
  ctx.restore();
 }
}
function paint(){
 if(!ready)return;
 const open=ease(.655,.79,p)-ease(.835,.965,p);
 const v=ease(.19,.30,p)+ease(.35,.456,p)+ease(.5,.605,p);
 const stage=Math.min(3,Math.floor(v)),fraction=v-stage;
 const code=Math.round(v*300)+Math.round(open*360)*1000+focus*1000000;
 if(code!==last){
  last=code;ctx.clearRect(0,-Y,W,H+Y);
  background(stage,fraction);
  if(open>0)explode(open);
 }
 const mobile=w<=h, zoom=ease(.03,.155,p), portraitWidth=Math.max(1.10*w,Math.min(1.54*w,h*1.24));
 let sw=mobile?mix(Math.min(portraitWidth,1.30*w),portraitWidth,zoom):Math.max(.755*w,Math.min(.92*w,h*1.25));
 sw*=1-.14*open;
 if(mobile)sw=Math.min(sw, mix(sw,h*1.06,open));
 else sw=Math.min(sw,mix(sw,h*1.13,open));
 let sh=sw*H/W;
 if(!mobile&&sh>h*.77){sw*=h*.77/sh;sh=h*.77}
 const cx=mobile?w*(.5+.065*open):w*.702;
 let topY=mobile?mix(.51*h,Math.max(.61*h,.45*h+.47*sh),open):mix(.545*h-.43*sh,.96*h-sh,open);
 if(!mobile)topY=Math.max(topY,.14*h+open*.5*sh);
 scene.style.width=sw+'px';scene.style.left=(cx-sw*.51)+'px';scene.style.top=topY+'px';
 scene.style.opacity=ease(.06,.147,p);
 scene.style.transform='scale('+(1+.12*(1-zoom))+')';
 scene.style.filter='sepia('+(ease(.49,.62,p)*.15)+') saturate('+(0.78+.32*ease(.22,.64,p))+')';
}
function setStep(n){
 index=n;focus=-1;
 intro.hidden=n!==0;chapter.hidden=!n;
 if(n){
  $('.chapter .eyebrow').textContent=lines[n][0];$('.chapter h2').innerHTML=lines[n][1];$('.chapter p').textContent=lines[n][2];
  if(!motion.matches&&window.gsap)gsap.fromTo(chapter.children,{opacity:.45,y:12},{opacity:1,y:0,duration:.32,stagger:.025,overwrite:true,clearProps:'transform,opacity'});
 }
 pins.hidden=n!==1||!ready;keys.hidden=n!==5;$('.chapter .pill').hidden=n!==6;
 [...keys.children,...pins.children].forEach(b=>b.setAttribute('aria-pressed','false'));
 timeline.forEach((el,i)=>{el.setAttribute('aria-pressed',i===n);el.classList.toggle('past',i<n)});
 $('.timeline output').textContent='0'+(n+1);
 $('#next span:last-child').textContent=n===6?'Choose a finish':n===0&&!motion.matches?'Scroll to rebuild':'Next stage';
}
function update(){
 scheduled=false;
 if(!motion.matches)p=clamp(scrollY/run);
 let step=[.10,.226,.387,.53,.695,.917].filter(v=>p>=v).length;
 if(step!==index)setStep(step);
 const z=ease(.02,.16,p);
 back.style.transform='scale('+(1+.18*z)+')';
 back.style.opacity=1-ease(.03,.105,p);
 frame.style.setProperty('--day',ease(.38,.64,p));
 const light=ease(.34,.64,p);
 back.style.filter='saturate('+(0.68+.42*light)+') brightness('+(1-.45*z)+') blur('+(z*6)+'px)';
 intro.style.opacity=1-ease(.017,.1,p);
 paint();
 $('#header').classList.toggle('solid',scrollY>run+10);
 rainState();
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
function size(){
 root.classList.toggle('stages',motion.matches);
 w=frame.clientWidth;h=frame.clientHeight;run=Math.max(1,root.offsetHeight-h);
 if(motion.matches)p=phases[Math.max(index,0)];
 schedule()
}
function go(i){
 p=phases[i];
 window.scrollTo({top:motion.matches?0:p*run,behavior:motion.matches?'instant':'smooth'});schedule()
}
timeline.forEach((b,i)=>b.onclick=()=>go(i));
$('#next').onclick=()=>index===6?$('#materials').scrollIntoView():go(index+1);
[...pins.children].forEach((b,i)=>b.onclick=()=>{
 const off=b.getAttribute('aria-pressed')==='true';
 [...pins.children].forEach(t=>t.setAttribute('aria-pressed',!off&&t===b));
 $('.chapter p').textContent=off?lines[1][2]:signs[i][0]+' — '+signs[i][1];
});
[...keys.children].forEach((b,i)=>b.onclick=()=>{
 focus=focus===i?-1:i;
 [...keys.children].forEach((t,j)=>t.setAttribute('aria-pressed',focus===j));
 $('.chapter p').textContent=captions[focus]||lines[5][2];paint()
});
const rain=$('#rain'),r=rain.getContext('2d');
const streaks=Array.from({length:110},()=>[Math.random(),Math.random(),.5+Math.random()]);
let raining=false,prev=0;
function drizzle(t){
 if(!raining)return;
 if(t-prev>=38){
  prev=t;const a=rain.width,b=rain.height;
  r.clearRect(0,0,a,b);r.strokeStyle='rgba(225,238,236,.33)';r.lineWidth=.8;r.beginPath();
  for(const [x,y,s] of streaks){
   let yy=((y+t*s*.00069)%1)*b,xx=((x-yy*.24/a+1)%1)*a;
   r.moveTo(xx,yy);r.lineTo(xx-3*s,yy+12*s)
  }
  r.stroke()
 }
 requestAnimationFrame(drizzle)
}
function rainState(){
 if(rain.width!==w||rain.height!==h){rain.width=w;rain.height=h}
 const go=!motion.matches&&p<.235&&!document.hidden&&scrollY<run&&!document.querySelector('dialog[open]');
 rain.style.opacity=go?(1-ease(.08,.235,p))*.72:0;
 if(go&&!raining)requestAnimationFrame(drizzle);
 raining=go
}
document.addEventListener('visibilitychange',rainState);
new MutationObserver(rainState).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',size);motion.addEventListener('change',size);
size();
Promise.all(names.map((_,i)=>load(source(i)))).then(async data=>{
 photos=data;
 try{
  const imgs=await Promise.all(window.weatherlineTiming.map(load));
  for(const pic of imgs){
   mask.clearRect(0,0,bw,bh);mask.drawImage(pic,0,-top,bw,H*scale);maps.push(mask.getImageData(0,0,bw,bh).data)
  }
  silhouette=maps.pop()
 }catch{maps=[]}
 ready=true;pins.hidden=index!==1;paint()
}).catch(()=>{$('.chapter p').textContent='Roof previews could not load. Check the assets folder.'})
})();
