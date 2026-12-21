(()=>{
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const menu=$('.menu'),drawer=$('#drawer');
menu.onclick=()=>{
 const links=all('#drawer a');
 const active=links.filter(link=>$(link.hash).getBoundingClientRect().top<innerHeight*.42).pop();
 links.forEach(link=>{
  if(link===active)link.setAttribute('aria-current','location');
  else link.removeAttribute('aria-current')
 });
 drawer.showModal();drawer.scrollTop=0;menu.setAttribute('aria-expanded','true')
};
drawer.onclose=()=>menu.setAttribute('aria-expanded','false');
drawer.addEventListener('click',e=>{
 if(e.target.closest('a,[data-book]'))drawer.close()
},true);
matchMedia('(max-width:1050px)').addEventListener('change',()=>drawer.close());
let copyTimer;
const copyHint=$('.channels output').textContent;
all('[data-copy]').forEach(b=>b.onclick=async()=>{
 const text=(b.closest('.phone-card') || b).querySelector('.value'),status=$('.channels output');
 clearTimeout(copyTimer);
 try{
  await navigator.clipboard.writeText(text.textContent);
  status.textContent='Demo '+b.dataset.copy+' copied.';
  b.classList.add('copied');
  b.querySelector('svg:last-child use').setAttribute('href','#i-tick')
 }catch{
  const range=document.createRange();range.selectNodeContents(text);
  const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
  status.textContent='Press and hold the selected text to copy.'
 }
 copyTimer=setTimeout(()=>{status.textContent=copyHint},3200);
 setTimeout(()=>{b.classList.remove('copied');b.querySelector('svg:last-child use').setAttribute('href','#i-copy')},2300)
});
for(const dialog of all('dialog')){
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{
  const b=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dialog.close()
 });
}
$('#credit').onclick=()=>$('#credits').showModal();
const folder='assets/roof/'+(innerWidth<681?'small/':'');
const finish=$('#finish'),old=$('#before'),buttons=all('.options button');
const mats=[
 ['04-Finished','Architectural asphalt','Overlapping charcoal shingles give the roof a familiar, textured finish with soft shadows.'],
 ['05-Metal','Standing seam metal','Matte graphite panels draw clean lines from the ridge to the gutters.'],
 ['06-Slate','Synthetic slate','Staggered tiles bring a natural variation of cool grays and crisp, deep edges.']
];
let seq=0;
function choose(i){
 const token=++seq;
 const next=new Image();
 next.onload=()=>{
  if(token!==seq)return;
  finish.src=next.src;finish.alt='The concept house with '+mats[i][1].toLowerCase();
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  $('#spec').textContent=mats[i][2];
  if(!motion.matches)finish.animate([{opacity:.55},{opacity:1}],350);
 };
 next.onerror=()=>{$('#spec').textContent='Preview unavailable. Try another finish.'};
 next.src=folder+mats[i][0]+'.webp'
}
buttons.forEach((b,i)=>b.onclick=()=>{if(+$('#drag').value>85)adjust(50);choose(i)});
choose(0);old.src=folder+'01-Aged.webp';
const split=$('#split'),drag=$('#drag');
function adjust(v){drag.value=v;$('#compare').style.setProperty('--cut',v+'%')}
drag.oninput=()=>adjust(drag.value);
split.onclick=()=>{
 const was=split.getAttribute('aria-pressed')==='true';
 split.setAttribute('aria-pressed',!was);$('#split span').textContent=was?'Before & after':'Exit comparison';
 [drag,old,$('#divider'),$('#labels')].forEach(el=>el.hidden=was);
 adjust(50)
};
let tx;
$('#compare').addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
$('#compare').addEventListener('touchend',e=>{
 if(!drag.hidden||tx===undefined)return;
 const dx=e.changedTouches[0].clientX-tx;
 if(Math.abs(dx)>48)choose((buttons.indexOf($('.options [aria-pressed=true]'))+(dx<0?1:2))%3);
},{passive:true});
const cards=all('.card');
cards.forEach(c=>c.querySelector('button').onclick=()=>{
 const on=c.dataset.open!=='true';
 const pos=c.getBoundingClientRect().top;
 for(const item of cards){
  item.dataset.open=item===c&&on;
  item.querySelector('button').setAttribute('aria-expanded',item.dataset.open)
 }
 if(on&&innerWidth<=640&&pos<innerHeight)setTimeout(()=>{
  const rect=c.getBoundingClientRect();
  if(rect.top<head.offsetHeight||rect.bottom>innerHeight)c.scrollIntoView({behavior:motion.matches?'instant':'smooth',block:'center'})
 },520)
});
const strip=$('.strip'), frames=all('.frame'),viewer=$('#viewer');
let slide=0,look=0;
const total=frames.length, gap=()=>frames[1].offsetLeft-frames[0].offsetLeft;
function slideTo(n){
 const max=strip.scrollWidth-strip.clientWidth;
 const target=n<0?max:strip.scrollLeft>=max-3&&n>slide?0:Math.min(n*gap(),max);
 strip.scrollTo({left:target,behavior:motion.matches?'instant':'smooth'})
}
$('#gallery .prev').onclick=()=>slideTo(slide-1);
$('#gallery .forward').onclick=()=>slideTo(slide+1);
function track(){
 slide=Math.round(strip.scrollLeft/gap());
 const visible=Math.max(1,Math.round(strip.clientWidth/gap()));
 const last=Math.min(total,slide+visible);
 $('.controls output').textContent='0'+(slide+1)+(visible>1?'–0'+last:'')+' / 0'+total
}
track()
strip.onscroll=track;window.addEventListener('resize',track);
function show(n){
 look=(n+total)%total;
 const frame=frames[look],img=$('#viewer img');
 img.src='assets/photos/'+frame.dataset.photo+'.webp';img.alt=frame.querySelector('img').alt;
 $('#viewer span').textContent=img.alt;
 if(!viewer.open)viewer.showModal()
}
frames.forEach((b,i)=>b.onclick=()=>show(i));
$('#viewer .prev').onclick=()=>show(look-1);
$('#viewer .forward').onclick=()=>show(look+1);
viewer.onkeydown=e=>{if(e.key==='ArrowRight')show(look+1);if(e.key==='ArrowLeft')show(look-1)};
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(rows=>{
  for(const row of rows)if(row.isIntersecting){
   io.unobserve(row.target);
   if(!motion.matches)row.target.animate([{opacity:0,translate:'0 24px'},{opacity:1,translate:'0 0'}],{duration:600,easing:'cubic-bezier(.22,.61,.36,1)'})
  }
 },{threshold:.09});
 all('.block h2,.cards,.studio,.strip,#about>div,#faq>div:last-child').forEach(e=>io.observe(e))
}
})();
