(()=>{
 const picker=document.getElementById('rg-scenes'),filter=document.getElementById('rg-search'),topics=document.getElementById('rg-topics'),counter=document.getElementById('rg-count'),back=document.getElementById('rg-read');
 const cards=Array.from(picker.querySelectorAll('a')), art=document.getElementById('rg-art');
 const normalize=s=>s.toLowerCase().replaceAll('ё','е').trim();
 const topicFor=a=>a.parentElement.querySelector('h3').textContent;
 const key=a=>a.hash.slice(1);
 const matches=()=>cards.filter(a=>!a.hidden);
 const current=()=>cards.find(a=>a.hash===location.hash);
 function open(a){
   if(!a)return;
   art.selectScene(key(a));
   cards.forEach(b=>b.setAttribute('aria-current',String(a===b)));
   back.href='rheumatology.html#az-'+key(a);
   document.getElementById('rg-title').textContent=topicFor(a);
   const area=picker.getBoundingClientRect(),target=a.getBoundingClientRect();
   if(target.bottom>area.bottom||target.top<area.top)picker.scrollTop+=target.top-area.top-20;
   status();
 }
 function status(){
  const m=matches(),i=m.indexOf(current());
  counter.textContent=m.length?(i>=0?(i+1)+' / '+m.length:'Найдено · '+m.length):'Нет совпадений';
  for(let button of document.querySelectorAll('[data-move]'))button.disabled=m.length<2;
 }
 function choose(a){if(a){history.replaceState(null,'',a.hash);open(a)}}
 function filterList(){
  const q=normalize(filter.value);
  for(const a of cards)a.hidden=!!((topics.value&&topics.value!==topicFor(a))||!normalize(a.textContent+' '+topicFor(a)+' '+a.dataset.search).includes(q));
  for(const block of picker.children)block.hidden=!block.querySelector('a:not([hidden])');
  if(matches().length&&!matches().includes(current()))choose(matches()[0]);
  status();
 }
 for(const a of cards)a.addEventListener('click',ev=>{
   if(ev.ctrlKey||ev.metaKey||ev.shiftKey)return;
   ev.preventDefault();choose(a);if(innerWidth<850)art.scrollIntoView({block:'start'})
 });
 for(const b of document.querySelectorAll('[data-move]'))b.onclick=()=>{
  const m=matches();choose(m[(m.indexOf(current())+m.length+Number(b.dataset.move))%m.length]);
 };
 topics.onchange=filterList; filter.oninput=filterList;
 document.getElementById('rg-reset').onclick=()=>{filter.value='';topics.value='';filterList()};
 window.addEventListener('hashchange',()=>{topics.value='';filter.value='';filterList();open(current()||cards[0])});
 choose(current()||cards[0]);
})();
