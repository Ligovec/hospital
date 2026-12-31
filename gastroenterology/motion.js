(()=>{
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const controllers=new Map();
const visibility=new IntersectionObserver(entries=>{
 for(const e of entries)controllers.get(e.target).visibility(e.isIntersecting);
},{rootMargin:'0px'});
const NS='http://www.w3.org/2000/svg';
function overlay(path,attributes){
 const copy=document.createElementNS(NS,'path');
 for(const [k,v] of Object.entries({d:path.getAttribute('d'),fill:'none','stroke-linecap':'round','pointer-events':'none','aria-hidden':'true',...attributes}))copy.setAttribute(k,v);
 path.after(copy);return copy;
}
function mount(fig){
 const all=s=>[...fig.querySelectorAll(s)],one=s=>fig.querySelector(s);
 const choices=all('[data-step],.tabs8 button'),frames=all('.frame');
 const caption=one('.status,.readout'),range=one('input[type=range]'),counter=one('[data-counter],.tools span');
 const play=one('[data-play],.go'),tools=one('.tools,.actions'),morph=one('[data-morph]');
 const player=document.createElement('div');
 player.className='motion-options';
 player.innerHTML='<label><input type="checkbox" checked> Смена этапов</label><div class="motion-clock" aria-hidden="true"><i></i></div><button type="button" class="motion-speed" aria-label="Замедлить анимацию вдвое">1×</button>';
 tools.after(player);
 const auto=one('.motion-options input'),bar=one('.motion-clock i'),speed=one('.motion-speed');
 const notes=frames.length?all('details li').map(n=>n.innerHTML):all('template[data-note]').map(t=>t.innerHTML);
 const stages=notes.map(html=>{let b=document.createElement('div');b.innerHTML=html;return b});
 caption.replaceChildren(...stages);
 caption.classList.add('motion-caption');
 let step=0,wants=!reduced.matches,manual=false,visible=false,active=false,rate=1,cycle=0,last=0,raf=0,loops=[],oneShot=[];
 const duration=notes.map((_,i)=>Math.min(17500,Math.max(9500,stages[i].textContent.length*59)));
 // A blocked step must not show movement through the obstruction.
 if(fig.id==='art2'){
  const paths=frames[2].querySelectorAll('path.stream');
  paths[1].style.visibility='hidden';
  paths[2].setAttribute('d','M298 139 Q328 144 338 153');
  frames[2].querySelectorAll('path[transform^="translate(203"],path[transform^="translate(353"]').forEach(p=>p.style.visibility='hidden');
 }
 if(fig.id==='art6'){
   const cut=frames[3].querySelector('path[stroke="#5c9d6d"]');
   cut.setAttribute('d','M241 126 V192 Q267 215 306 198 M335 189 L373 178');
 }
 const widgets=all('.route-node');
 const villusGlow=morph&&overlay(morph,{stroke:'#fff1af','stroke-width':'4.5','pathLength':'1','stroke-dasharray':'.055 .945'});
 const colon=one('.organ-art path[stroke="url(#colon-fill)"]');
 const transit=colon&&overlay(colon,{stroke:'#fff1bf','stroke-width':'9','pathLength':'1','stroke-dasharray':'.051 .949'});
 function effect(el,keys,ms,repeat=true,delay=0,ease='linear'){
  const a=el.animate(keys,{duration:ms,iterations:repeat?Infinity:1,easing:ease,delay,fill:'backwards'});
  a.playbackRate=rate;
  if(!active)a.pause();
  (repeat?loops:oneShot).push(a);
 }
 function breathe(el,ms=2200){effect(el,[{opacity:1},{opacity:.58},{opacity:1}],ms,true,0,'ease-in-out')}
 function illustrate(from,to){
  if(frames.length){
   // The moving components are the vessels, waves and particles, not the label layer.
   if(fig.id==='art6'){
    const duct=frames[step].querySelector('path[stroke="#5c9d6d"]');
    if(duct){
     let path=duct.parentNode.querySelector('.bile-flow')||overlay(duct,{class:'bile-flow',stroke:'#e2ffc4','stroke-width':'4','stroke-dasharray':'4 13'});
     path.setAttribute('d',step===3?'M241 126 V192 Q267 215 306 198':duct.getAttribute('d'));
     effect(path,[{strokeDashoffset:0},{strokeDashoffset:-51}],step===2?3900:1900)
    }
   }
   return;
  }
  if(widgets.length){
   widgets.forEach((v,j)=>v.classList.toggle('traced',j===step));
   const node=widgets[step];
   effect(node,[{transform:'translateY(0)'},{transform:'translateY(-3px)'},{transform:'translateY(0)'}],2400,true,0,'ease-in-out');
  }
  if(transit){
   transit.style.visibility=step?'hidden':'visible';
   if(!step)effect(transit,[{strokeDashoffset:.06},{strokeDashoffset:-.997}],3650);
   else{
    const lesion=one('[data-when="'+step+'"] [data-anim="trace"]');
    breathe(lesion,2300);
    const depth=one('.depth-art [data-when="'+step+'"][data-anim]');
    if(depth)breathe(depth,2300);
   }
  }
  if(fig.id==='colitis'){
   const sel='[data-when="'+step+'"] ';
   all(sel+'.commensal,'+sel+'.pathogen').forEach((el,j)=>{
    effect(el,[{translate:'0px 0px'},{translate:(j%2?'-4':'4')+'px 4px'},{translate:'0px 0px'}],2600+j%4*330,true,-j*300,'ease-in-out')
   });
   all(sel+'[data-anim="drop"]').forEach((el,i)=>effect(el,[{translate:'-4px -37px',opacity:.1},{offset:.4,opacity:1},{translate:'0px 0px',opacity:.8}],1700,true,-i*520));
   if(step===3)breathe(one(sel+'[data-anim="emerge"]'),2750);
  }
  if(morph){
   villusGlow.setAttribute('d',to);
   effect(villusGlow,[{strokeDashoffset:.06},{strokeDashoffset:-.72}],6400);
   if(step===1)all('[data-when="1"] circle').forEach((el,j)=>breathe(el,1900+j*90));
   if(active && from!==to && CSS.supports('d','path("M0 0L1 1")')){
    [morph,villusGlow].forEach(el=>effect(el,[{d:'path("'+from+'")'},{d:'path("'+to+'")'}],780,false,0,'ease-in-out'));
   }
  }
 }
 function paint(){
  bar.style.transform='scaleX('+(auto.checked?cycle/duration[step]:0)+')';
 }
 function show(i){
  [...loops,...oneShot].forEach(a=>a.cancel());loops=[];oneShot=[];
  cycle=0;last=0;
  step=(i+choices.length)%choices.length;
  fig.dataset.state=String(step);
  choices.forEach((c,j)=>{
   const selected=j===step;
   c.setAttribute('aria-pressed',String(selected));
   stages[j].setAttribute('aria-hidden',String(!selected));
   if(frames[j])frames[j].hidden=!selected;
  });
  range.value=step;range.setAttribute('aria-valuetext',choices[step].innerText.trim());
  counter.textContent=(step+1)+' из '+choices.length;
  const from=morph?.getAttribute('d'),to=morph?.getAttribute('data-shape-'+step);
  if(morph)morph.setAttribute('d',to);
  illustrate(from,to);
  paint()
 }
 function tick(now){
  if(!active)return;
  if(last&&auto.checked){
   cycle+=Math.min(now-last,250)*rate;
   if(cycle>=duration[step])show(step+1);
   paint()
  }
  last=now;raf=requestAnimationFrame(tick)
 }
 function sync(){
  const shouldRun=wants&&visible&&!document.hidden;
  fig.dataset.playing=String(shouldRun);fig.classList.toggle('running',shouldRun);
  play.textContent=wants?'Ⅱ Пауза':'▶ Пуск';
  play.setAttribute('aria-pressed',String(wants));
  play.setAttribute('aria-label',wants?'Приостановить анимацию':'Запустить анимацию');
  caption.setAttribute('aria-live',wants&&auto.checked?'off':'polite');
  if(active===shouldRun)return;
  active=shouldRun;last=0;
  [...loops,...oneShot].forEach(a=>{if(a.playState!=='finished')active?a.play():a.pause()});
  if(active)raf=requestAnimationFrame(tick);else cancelAnimationFrame(raf);
 }
 function seek(i){show(i)}
 one('[data-back],.prev').onclick=()=>seek(step-1);
 one('[data-next],.next').onclick=()=>seek(step+1);
 choices.forEach((btn,i)=>btn.onclick=()=>seek(i));
 range.oninput=()=>seek(Number(range.value));
 play.onclick=()=>{manual=true;wants=!wants;sync()};
 auto.onchange=()=>{cycle=0;last=0;player.classList.toggle('held',!auto.checked);paint();sync()};
 speed.onclick=()=>{
  rate=rate===1 ? .5 : 1;speed.textContent=rate===1?'1×':'0,5×';
  speed.setAttribute('aria-label',rate===1?'Замедлить анимацию вдвое':'Вернуть обычную скорость');
  fig.style.setProperty('--tempo',String(1/rate));
  [...loops,...oneShot].forEach(a=>a.updatePlaybackRate(rate))
 };
 show(0);sync();
 controllers.set(fig,{visibility(on){visible=on;sync()},sync,preference(){if(!manual)wants=!reduced.matches;sync()}});
 visibility.observe(fig);
}
document.querySelectorAll('figure.explain,figure[data-scenes]').forEach(mount);
document.addEventListener('visibilitychange',()=>controllers.forEach(c=>c.sync()));
reduced.addEventListener('change',()=>controllers.forEach(c=>c.preference()));
})();
