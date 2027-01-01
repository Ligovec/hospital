(()=>{
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>Array.from(r.querySelectorAll(s));
const input=$('#np-search');
if(input){
 const rows=JSON.parse($('#np-data').textContent),list=$('#np-list'),status=$('#np-found');
 const norm=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,' ').trim();
 const tokens=s=>norm(s).split(' ').filter(x=>x.length>1).map(x=>x.replace(/^кров[ьи]$/,'кров').replace(/(ами|ыми|его|ого|ой|ая|ия|ые|ом|ов|ах|и|ы|а|е|у|я)$/,''));
 function update(){
  const t=tokens(input.value);
  list.replaceChildren();status.textContent='';
  if(!t.length)return;
  const score=([num,name,why,url,body])=>t.reduce((a,w)=>a+(norm(name).includes(w)?5:norm(why).includes(w)?3:norm(body).includes(w)?1:-500),0);
  const hits=rows.map(row=>({row,s:score(row)})).filter(a=>a.s>0).sort((a,b)=>b.s-a.s);
  status.textContent=hits.length?'Найдено материалов — '+hits.length:'Совпадений нет. Попробуйте название исследования, заболевания или симптом.';
  for(let {row:[n,title,hint,href]} of hits){
    let a=document.createElement('a'),b=document.createElement('strong'),sm=document.createElement('small');
    a.href=href;b.textContent=n+' · '+title;sm.textContent=hint;a.append(b,sm);list.append(a);
  }
 }
 input.oninput=update;input.onkeydown=e=>{if(e.key==='Enter')list.firstChild?.click()};
 all('.np-examples button').forEach(b=>b.onclick=()=>{input.value=b.textContent;update();input.focus()});update();
}
for(let group of all('.np-block')){
 const btn=$('.np-all',group),rows=all('.np-case',group);
 const label=()=>btn.textContent=rows.every(d=>d.open)?'Свернуть все':'Раскрыть все';
 btn.hidden=false;btn.onclick=()=>{let open=!rows.every(d=>d.open);rows.forEach(x=>x.open=open);label()};
 rows.forEach(x=>x.addEventListener('toggle',label));
}
const menu=$('.np-nav select');
if(menu){
 let i=0;
 for(let h of all('main h2,main h3,.np-block,.quick-review,main .rx-mechanism h5')){
   if(h.closest('.np-block')&&!h.matches('.np-block'))continue;
   if(!h.id)h.id='np-h-'+(++i);
   const v=h.matches('.np-block')?$('.np-row b',h).textContent:h.textContent.trim();
   if(v)menu.add(new Option(v.slice(0,79)+(v.length>79?'…':''),h.id));
 }
 menu.hidden=false;
 const reach=h=>{if(!h)return;for(let p=h;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;h.scrollIntoView({block:'start'})};
 menu.onchange=()=>{if(menu.value){location.hash=menu.value;reach(document.getElementById(menu.value));menu.value=''}};
 const go=()=>{if(/^#(case-|map-|np-h-)/.test(location.hash))reach(document.getElementById(location.hash.slice(1)))};
 window.addEventListener('hashchange',go);window.addEventListener('load',go);go();
 for(const p of all('main section>p')){
   if(p.children.length||p.textContent.length<470||p.id||p.className)continue;
   let part='';
   for(const line of p.textContent.split(/(?<=[.!?])\s+(?=[А-ЯЁ])/)){
    if(part.length>=225){const para=document.createElement('p');para.textContent=part;p.before(para);part=''}
    part+=line+' ';
   }
   p.textContent=part.trim();
 }
 for(const v of all('main .np-art > svg')){
  if(v.closest('.rx-mechanism,button'))continue;
  const frame=v.parentElement,b=document.createElement('button');
  frame.className='np-art';b.type='button';b.className='np-zoom';b.textContent='Увеличить рисунок';b.setAttribute('aria-pressed','false');
  frame.after(b);
  b.onclick=()=>{const on=frame.classList.toggle('np-large');b.setAttribute('aria-pressed',String(on));b.textContent=on?'Исходный размер':'Увеличить рисунок';if(on)frame.scrollIntoView({block:'center'})};
 }
}
})();

(()=>{
 const ns='http://www.w3.org/2000/svg';
 function svgNode(tag,attrs){const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el}
 function gradient(svg,paint,tint,id){
  const defs=svgNode('defs',{}),g=svgNode('linearGradient',{id,x1:'0%',x2:'65%',y1:'0%',y2:'100%'});
  g.append(svgNode('stop',{offset:'0%','stop-color':tint}),svgNode('stop',{offset:'100%','stop-color':paint}));
  defs.append(g);svg.prepend(defs);
  svg.querySelectorAll('[fill="'+paint+'"]').forEach(x=>x.setAttribute('fill','url(#'+id+')'));
 }
 const pairs={'#a74d6c':'#d96584','#c67585':'#ffb9a2','#edafa6':'#ffcdaf','#f8d69c':'#fff3cc','#bbabfa':'#f2dcff','#ffb46e':'#ffe69f','#864976':'#cc89bb','#263346':'#355676','#cf858b':'#ffafa3','#866d87':'#cb988e','#243745':'#345162','#a9a0b7':'#dad7ec','#293c59':'#345676'};
 document.querySelectorAll('.organ-stage svg,main .np-art svg').forEach((v,i)=>{
   for(const [paint,tint] of Object.entries(pairs))if(v.querySelector('[fill="'+paint+'"]'))gradient(v,paint,tint,'np-'+i+paint.slice(1));
 });
 const localLinks=[['mechanism','ifGranular','Где откладываются иммунные комплексы'],['fluid','edemaRenal','Как задержка натрия приводит к отёку']];
 for(const [id,k,name] of localLinks){
   const f=document.getElementById(id);if(!f)continue;
   const a=document.createElement('a');a.className='np-to';a.textContent=name+' →';a.href='atlas.html#'+k;f.append(a);
 }
 const guides=['Отложение иммунных комплексов в мезангии','Замещение части капилляров рубцовой тканью','Эритроцит с ровным контуром','Акантоцит с пузырьковидными выпячиваниями','Эритроциты внутри цилиндра'];
 document.querySelectorAll('.gn-art-grid svg,.gn-sediment svg').forEach((v,i)=>{
   v.removeAttribute('aria-hidden');v.setAttribute('role','img');v.setAttribute('aria-label',guides[i]);
   const a=document.createElement('a');a.className='np-to';a.textContent='Сравнить в атласе →';a.href='atlas.html#'+['ifGranular','nephronLoss','hematuria','hematuria','casts'][i];
   v.closest('.np-art').parentNode.append(a);
 });
 for(const fig of document.querySelectorAll('figure.ns-morph')){
   const marks=[...fig.querySelectorAll('[data-shape="marks"] circle')];
   const list=[...fig.querySelectorAll('.ns-morph-key li')];
   if(marks.length!==list.length||!marks.length)continue;
   const hint=document.createElement('small');hint.textContent='Выберите признак, чтобы подсветить его на рисунке.';fig.querySelector('.ns-morph-key').before(hint);
   let selected=-1;
   list.forEach((item,i)=>{
     const btn=document.createElement('button');btn.className='np-pin';btn.type='button';btn.setAttribute('aria-pressed','false');
     btn.append(...item.childNodes);item.append(btn);
     btn.onclick=()=>{
       selected=selected===i?-1:i;
       if(selected>=0)fig.querySelector('[data-morph-view="lesion"]').click();
       marks.forEach((m,j)=>{m.classList.toggle('np-marked',selected===j);list[j].firstChild.setAttribute('aria-pressed',String(selected===j))});
       if(fig.querySelector('svg').getBoundingClientRect().bottom<135)fig.querySelector('svg').scrollIntoView({block:'center'});
     };
   });
 }
 const chart=document.querySelector('svg.gn-chart');
 if(chart){
   const [fast,slow]=[...chart.querySelectorAll('path')].slice(1);
   const area=svgNode('rect',{x:50,y:35,width:41,height:120,fill:'var(--accent)',opacity:'.10'});chart.prepend(area);
   const vertical=svgNode('line',{x1:190,x2:190,y1:36,y2:155,stroke:'var(--muted)','stroke-dasharray':'3 4'});
   const circles=[fast,slow].map(c=>svgNode('circle',{r:5,stroke:'var(--paper)','stroke-width':1.4,fill:c.getAttribute('stroke')}));
   chart.append(vertical,...circles);
   const box=document.createElement('div');box.className='np-slider';
   box.innerHTML='<label>Сравнить кривые во времени<input type="range" min="0" max="100" value="70"></label><output></output>';
   chart.closest('.np-art').nextElementSibling.after(box);
   const range=box.querySelector('input');
   range.oninput=()=>{
     const x=50+2.59*Number(range.value);
     vertical.setAttribute('x1',x);vertical.setAttribute('x2',x);
     [fast,slow].forEach((c,i)=>{
       let a=0,b=c.getTotalLength();for(let j=0;j<15;j++){const m=(a+b)/2;if(c.getPointAtLength(m).x<x)a=m;else b=m}
       circles[i].setAttribute('cx',x);circles[i].setAttribute('cy',c.getPointAtLength(b).y);
     });
     box.querySelector('output').textContent=x<92?'В начале выделен период адаптации. По одной точке нельзя оценить длительный темп снижения фильтрации.':x<174?'Сравните наклон линий после раннего снижения. Чем круче спуск, тем быстрее теряется функция.':'К концу наблюдения сплошная линия выше. Несмотря на ранний спад, за весь период функция снизилась меньше.';
   };range.oninput();
 }
 const filter=document.querySelector('.ns-filter-scene');
 if(filter){const a=document.createElement('a');a.href='atlas.html#proteinuria';a.className='np-to';a.textContent='Фильтрационный барьер в разрезе →';filter.closest('.ns-filter').append(a)}
})();
