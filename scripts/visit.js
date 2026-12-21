/* Interactive prototype only. No submissions, storage, accounts or API calls. */
(()=>{
'use strict';
const area={
 '19380':'West Chester','19382':'West Chester','19063':'Media','18901':'Doylestown',
 '18902':'Doylestown','19335':'Downingtown','19341':'Exton','19355':'Malvern',
 '19087':'Wayne','19010':'Bryn Mawr','19406':'King of Prussia','19401':'Norristown',
 '19460':'Phoenixville','18940':'Newtown','19002':'Ambler','19103':'Philadelphia',
 '19104':'Philadelphia','19118':'Philadelphia','19147':'Philadelphia','19064':'Springfield'
};
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const modal=$('#booking'),sections=all('#visit section'),concerns=all('.concerns button'),zip=$('#area');
const titles=['Do we cover your area?','What do you need?','Pick a visit time','Your details','Review your visit','Preview complete'];
const actions=['Check my area','Choose a time','Add details','Review visit','Simulate booking','Done'];
let editing=false,step=0,service=-1,when=null,time='',month,photos=[],now,limit;
const dateStr=d=>d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
const city=()=>area[zip.value]+' · '+zip.value;
const plan=()=>$('#visit input[name=care]:checked').value;
const slot=()=>dateStr(when)+' · '+time+' ET';
const monthStart=d=>new Date(d.getFullYear(),d.getMonth(),1);
const addMonth=n=>new Date(month.getFullYear(),month.getMonth()+n,1);
const error=(s='',el)=>{$('#error').textContent=s;if(el)el.focus();return false};
const button=(label,fn)=>{
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b
};
function choose(i){
 service=i;concerns.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));error()
}
concerns.forEach((b,i)=>b.onclick=()=>choose(i));
function dates(){
 $('.month strong').textContent=month.toLocaleDateString('en-US',{month:'long',year:'numeric'});
 $('.month .prev').disabled=month<=monthStart(now);
 $('.month .forward').disabled=month>=monthStart(limit);
 const days=$('.days');days.replaceChildren();
 for(const letter of ['Su','Mo','Tu','We','Th','Fr','Sa']){
  const el=document.createElement('span');el.textContent=letter;days.append(el)
 }
 for(let i=0;i<month.getDay();i++)days.append(document.createElement('span'));
 for(let n=1;n<=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();n++){
  const day=new Date(month.getFullYear(),month.getMonth(),n);
  const b=button(n,()=>{
   when=day;time='';error();dates();$('.days [aria-pressed=true]').focus({preventScroll:true});
   $('.slots').scrollIntoView({block:'nearest'})
  });
  b.setAttribute('aria-label',dateStr(day));b.disabled=day<=now||day>limit||day.getDay()===0;
  b.setAttribute('aria-pressed',!!when&&+day===+when);days.append(b)
 }
 const slots=$('.slots');slots.replaceChildren();
 if(!when){slots.textContent='Select a date to see times.';return}
 for(const t of ['9:00 AM','11:00 AM','2:00 PM','4:00 PM']){
  const b=button(t,()=>{time=t;error();[...slots.children].forEach(el=>el.setAttribute('aria-pressed',el===b))});
  b.setAttribute('aria-pressed',time===t);slots.append(b)
 }
}
for(const [cls,n] of [['prev',-1],['forward',1]])$('.month .'+cls).onclick=()=>{when=null;time='';month=addMonth(n);dates();error()};
function summary(){
 const summary=$('#summary');summary.replaceChildren();
 const notes=[$('#person').value.trim(),$('#phone').value,$('#email').value,$('#notes').value.trim(),photos.length?photos.length+' photos':''].filter(Boolean).join('\n');
 for(const [i,title,s] of [[0,'Address area',city()],[1,'Concern and visit plan',concerns[service].textContent+' · '+plan()],[2,'Appointment',slot()],[3,'Details',notes]]){
  const line=document.createElement('div'),value=document.createElement('span'),name=document.createElement('small');name.textContent=title;
  value.append(name,document.createTextNode(s));line.className='row';line.append(value,button('Edit',()=>{editing=true;go(i)}));summary.append(line)
 }
}
function go(n){
 if(n>=4)editing=false;
 modal.classList.toggle("complete",n===5);
 step=n;error();sections.forEach((el,i)=>el.hidden=i!==step);
 $('#visitTitle').textContent=titles[n];$('#step').textContent=n===5?'Finished':'Step 0'+(n+1)+' / 05';
 $('#location').hidden=!n||n===5||(editing&&n===2);$('#location').textContent=n&&n!==5?city():'';
 $('.meter i').style.width=Math.min(100,(n+1)*20)+'%';
 $('#back').hidden=!n||n===5;$('.actions .pill span').textContent=editing?'Update review':actions[n];
 if(n===2)dates();if(n===4)summary();
 if(n===5)$('#receipt').textContent=slot()+' · '+city()+' · '+concerns[service].textContent+' · '+plan();
 $('.scroll').scrollTop=0;
 if(n!==5&&!matchMedia('(prefers-reduced-motion: reduce)').matches)sections[n].animate([{opacity:0,translate:'10px 0'},{opacity:1,translate:'0 0'}],250);
 $('#visitTitle').focus({preventScroll:true})
}
// Animate the local sample-area lookup. Only one check can be active.
const hero=$('#check'),field=$('#check input'),visit=$('#visit');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let pending=null;
function cancelLookup(){
 if(!pending)return;
 const {timer,form,input,submit,status,label}=pending;
 clearTimeout(timer);pending=null;
 form.removeAttribute('aria-busy');form.classList.remove('matched');
 input.readOnly=false;submit.disabled=false;
 submit.querySelector('span').textContent=label;status.textContent='';
 all('[data-zip],#example').forEach(b=>b.disabled=false)
}
function lookup(code,home,done){
 if(pending)return;
 const form=home?hero:visit,input=home?field:zip,status=$(home?'#areaStatus':'#visitStatus');
 const submit=form.querySelector('.pill'),label=submit.querySelector('span').textContent;
 input.blur();input.readOnly=true;submit.disabled=true;
 all('[data-zip],#example').forEach(b=>b.disabled=true);
 form.setAttribute('aria-busy','true');
 submit.querySelector('span').textContent='Checking';
 status.textContent='Checking ZIP '+code+'…';
 const finish=()=>{cancelLookup();done()};
 pending={form,input,submit,status,label,timer:setTimeout(()=>{
  if(!area[code])return finish();
  form.classList.add('matched');status.textContent=area[code]+' · Demo area';
  submit.querySelector('span').textContent='Matched';
  pending.timer=setTimeout(finish,reduce.matches?100:480)
 },reduce.matches?150:925)};
}
function checkArea(checked=false){
 if(pending)return;
 if(!/^\d{5}$/.test(zip.value)||zip.value==='00000')return error('Enter a five-digit US ZIP code.',zip);
 if(!checked){error();return lookup(zip.value,false,()=>checkArea(true))}
 if(!area[zip.value])return error('Outside the sample area. Try one of the towns above.',zip);
 $('#check input').value=zip.value;go(editing?4:1)
}
function start(code,selected){
 cancelLookup();if(modal.open)return;
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',month:'numeric',day:'numeric',year:'numeric'}).formatToParts(new Date());
 const d=Object.fromEntries(parts.map(a=>[a.type,a.value]));
 now=new Date(+d.year,+d.month-1,+d.day);limit=new Date(+now);limit.setDate(limit.getDate()+90);
 month=monthStart(now);
 const next=new Date(+now);next.setDate(now.getDate()+(now.getDay()===6?2:1));month=monthStart(next);
 editing=false;zip.value=code;choose(selected);modal.showModal();go(0);
 if(code)checkArea(true)
}
function checkHome(){
 if(pending)return;
 const code=field.value.trim();
 if(!/^\d{5}$/.test(code)||code==='00000'){
  $('#areaStatus').textContent='Enter a five-digit US ZIP code.';field.focus();return
 }
 lookup(code,true,()=>start(code,-1))
}
field.oninput=()=>$('#areaStatus').textContent='';
hero.onsubmit=e=>{e.preventDefault();checkHome()};
$('#example').onclick=()=>{field.value='19380';checkHome()};
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelLookup()});
document.addEventListener('click',e=>{
 if(pending?.form===hero&&e.target.closest('a,.menu,[data-book],#next,.timeline button'))cancelLookup()
},true);
window.addEventListener('scroll',()=>{if(pending?.form===hero&&hero.closest('.intro').hidden)cancelLookup()},{passive:true});
all('[data-book]').forEach(b=>b.onclick=()=>start($('#check input').value.trim(),b.dataset.book===''?-1:Number(b.dataset.book)));
all('[data-zip]').forEach(b=>b.onclick=()=>{zip.value=b.dataset.zip;checkArea()});
$('#location').onclick=()=>{if(step===4)editing=true;go(0)};
$('#back').onclick=()=>{editing=false;go(step-1)};
function thumbs(){
 const wrap=$('#thumbs');wrap.replaceChildren();photos.forEach((url,i)=>{
  const img=new Image();img.src=url;img.alt='Local photo '+(i+1);
  const remove=button('',()=>{URL.revokeObjectURL(url);photos.splice(i,1);thumbs();error()});
  remove.setAttribute('aria-label','Remove photo '+(i+1));remove.append(img,$('#booking .close svg').cloneNode(true));wrap.append(remove)
 })
}
$('#photos').onchange=e=>{
 const files=[...e.target.files];e.target.value='';error();
 if(files.length+photos.length>3)return error('Choose up to three photos in total.');
 if(files.some(f=>!['image/png','image/webp','image/jpeg'].includes(f.type)||f.size>8*1024*1024))return error('Use JPG, WebP or PNG up to 8 MB per photo.');
 photos.push(...files.map(f=>URL.createObjectURL(f)));thumbs()
};
$('#visit').onsubmit=e=>{
 e.preventDefault();
 if(!step)return checkArea();
 if(step===1&&service<0)return error('Choose a roofing concern.');
 if(step===2&&(!time||!when))return error('Choose a day and a time.');
 if(step===3){
  if(!$('#person').value.trim())return error('Enter a name for the preview.',$('#person'));
  const phone=$('#phone').value.trim();
  if(!/^[+()0-9 .-]+$/.test(phone)||!/^1?\d{10}$/.test(phone.replace(/\D/g,'')))return error('Enter a 10-digit US number such as 215 555 0123.',$('#phone'));
  if(!$('#email').validity.valid)return error('Check your email address.',$('#email'))
 }
 if(step===5)return modal.close();
 go(editing?4:step+1)
};
modal.onclose=()=>{
 cancelLookup();modal.classList.remove("complete");
 photos.forEach(u=>URL.revokeObjectURL(u));photos=[];thumbs();when=null;time='';$('#visit').reset()
};
})();
