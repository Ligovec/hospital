(() => {
  const tree = document.querySelector('#tree');
  const grid = tree.querySelector('.tree-grid');
  const sheet = tree.querySelector('.sheet');
  const edges = tree.querySelector('.connectors');
  const select = tree.querySelector('#lineage');
  const explanation = tree.querySelector('.explanation');
  const microscope = document.querySelector('#microscope');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 1030px)');
  const nodes = new Map();
  const lines = [];
  const labels = {
    ery:'Эритроциты', mega:'Тромбоциты', neut:'Нейтрофилы', eos:'Эозинофилы',
    bas:'Базофилы', mono:'Моноциты', b:'B-лимфоциты', t:'T-лимфоциты', nk:'Естественные киллеры'
  };
  const branch = {
    stem: ['Гемопоэтическая стволовая клетка','Мультипотентная клетка способна длительно поддерживать собственный пул и образовывать все основные линии клеток крови. По внешнему виду в мазке её надёжно не определяют.','stem'],
    mpp: ['Мультипотентный предшественник','Сохраняет несколько направлений дифференцировки. Способность к длительному самообновлению ниже, чем у стволовой клетки.','precursor','stem'],
    my: ['Миелоидная ветвь','В классической модели общий миелоидный предшественник даёт начало эритроцитам, мегакариоцитам, гранулоцитам и моноцитам.','branch','mpp'],
    ly: ['Лимфоидная ветвь','От общего лимфоидного предшественника в учебном дереве расходятся B- и T-клетки и естественные киллеры.','branch','mpp'],
    mep: ['Мегакариоцитарно-эритроидный предшественник','Общее звено двух рядов в классической модели. Среди регуляторов обоих направлений — фактор транскрипции GATA1.','precursor','my'],
    gmp: ['Гранулоцитарно-моноцитарный предшественник','Общее звено гранулоцитарной и моноцитарной линий в классической схеме. В действительности миелоидные предшественники неоднородны.','precursor','my']
  };
  for (const [id,[name,info,type,parent]] of Object.entries(branch))
    nodes.set(id,{id,name,info,type,parent,family:'',level:0});

  function lineage(family, parent, stages) {
    const ids=[];
    for(const [suffix, name, type, info, size=58, from] of stages) {
      const id=family+'-'+suffix;
      nodes.set(id,{id,name,type,info,size,family,parent:from?family+'-'+from:parent,level:ids.length+1});
      ids.push(id);
      parent=id;
    }
    lines.push({family,ids});
  }
  lineage('ery','mep',[
    ['bfu','БОЕ-Э','precursor','Бурстобразующая единица эритроидного ряда. Ранний предшественник даёт крупные группы эритроидных колоний в культуре.',44],
    ['cfu','КОЕ-Э','early','Колониеобразующая единица эритроидного ряда. Её выживание и дальнейшее развитие особенно зависят от эритропоэтина.',44],
    ['blast','Эритробласт','ery','Проэритробласт в другой номенклатуре. Крупная клетка с нежным хроматином, ядрышками и интенсивно синей цитоплазмой.',72],
    ['pro','Пронормоцит','pronorm','В номенклатуре пособия хроматин становится грубее, ядрышки исчезают, цитоплазма остаётся базофильной.',66],
    ['base','Базофильный нормоцит','basoery','Много рибосом придаёт цитоплазме синий цвет. В ядре заметны более плотные участки хроматина.',59],
    ['poly','Полихроматофильный нормоцит','poly','На фоне накопления гемоглобина розовая окраска смешивается с синей, цитоплазма становится серо-сиреневой.',52],
    ['ortho','Оксифильный нормоцит','ortho','Небольшое плотное ядро смещается к краю и выталкивается. В цитоплазме преобладает гемоглобин.',46],
    ['ret','Ретикулоцит','retic','После утраты ядра временно сохраняется рибосомный материал. Сеточка видна при специальной суправитальной окраске.',43],
    ['red','Эритроцит','rbc','Безъядерный двояковогнутый диск со светлым центром. Гемоглобин переносит кислород.',41]
  ]);
  lineage('mega','mep',[
    ['cfu','КОЕ-Мег','precursor','Колониеобразующая единица мегакариоцитарного ряда. Развитие поддерживает тромбопоэтин.',44],
    ['blast','Мегакариобласт','megablast','Крупное ядро с рыхлым хроматином. Начинаются циклы удвоения генетического материала без обычного деления клетки.',64],
    ['pro','Промегакариоцит','promega','Клетка увеличивается, ядро приобретает лопасти, в цитоплазме появляются азурофильные гранулы.',76],
    ['large','Мегакариоцит','mega','Гигантская полиплоидная клетка с многолопастным ядром. Отростки цитоплазмы направлены в просвет синусоидов костного мозга.',99],
    ['plate','Тромбоциты','platelets','Безъядерные фрагменты цитоплазмы мегакариоцита. При повреждении сосуда участвуют в образовании тромбоцитарной пробки.',51]
  ]);
  const granulocytes = [
    ['neut','Нейтрофил','нейтрофильного','Мелкие розовато-лиловые гранулы.','Ядро обычно образует от двух до пяти сегментов. Поглощает и уничтожает микроорганизмы.'],
    ['eos','Эозинофил','эозинофильного','Крупные оранжево-красные гранулы.','Ядро чаще двудольное. Крупные гранулы участвуют в противопаразитарном ответе и аллергическом воспалении.'],
    ['bas','Базофил','базофильного','Крупные тёмно-фиолетовые гранулы.','Крупные гранулы могут скрывать участки ядра. При активации клетка высвобождает гистамин.']
  ];
  for (const [family,name,kind,granules,feature] of granulocytes) {
    lineage(family,'gmp',[
      ['cfu',({neut:'КОЕ-Нейтр',eos:'КОЕ-Эоз',bas:'КОЕ-Баз'})[family],'precursor','Колониеобразующая единица '+kind+' ряда. Принадлежность к ряду на столь ранней стадии по обычному мазку не устанавливают.',44],
      ['blast','Миелобласт','myeloblast','Большое ядро, тонкая сеть хроматина, заметны ядрышки. Ранняя стадия показана в каждом столбце для прослеживания пути. По виду миелобласта нельзя предсказать тип зрелого гранулоцита.',66],
      ['pro','Промиелоцит','promyelo','Крупная клетка с первичными азурофильными гранулами. На этом этапе специфическая зернистость ещё не позволяет уверенно различить три ряда.',72],
      ['myelo','Миелоцит','myelo','Появляется специфическая зернистость. '+granules+' Ядро круглое или овальное. Последняя стадия ряда, способная к митозу.',61],
      ['meta','Метамиелоцит','meta','Ядро становится бобовидным, выемка углубляется. Деление прекращается. '+granules,56],
      ['band','Палочкоядерная форма','band','Удлинённое изогнутое ядро ещё не разделено тонкими перемычками. Эту стадию отдельно подсчитывают прежде всего у нейтрофилов.',54],
      ['end',name,'mature',feature,53]
    ]);
  }
  lineage('mono','gmp',[
    ['cfu','КОЕ-М','precursor','Колониеобразующая единица моноцитарного ряда. На развитие влияют макрофагальный колониестимулирующий фактор и сигналы микроокружения.',44],
    ['blast','Монобласт','monoblast','Крупное ядро с нежным хроматином и ядрышками окружено базофильной цитоплазмой.',68],
    ['pro','Промоноцит','promono','Ядро приобретает складки или выемку. При остром миелоидном лейкозе с моноцитарной дифференцировкой промоноциты учитывают как эквиваленты бластов.',62],
    ['end','Моноцит','mono','Циркулирующая клетка с широким ободком серо-голубой цитоплазмы и складчатым или почковидным ядром.',67],
    ['macro','Макрофаг в ткани','macro','Часть моноцитов выходит в ткани и дифференцируется в фагоциты. Многие резидентные макрофаги имеют эмбриональное происхождение и поддерживают себя самостоятельно.',78]
  ]);
  lineage('b','ly',[
    ['pro','B-лимфобласт','lymphoblast','Ранний B-клеточный предшественник с бластной морфологией. На стадии про-B-клетки начинается перестройка генов тяжёлой цепи иммуноглобулина. Раннюю бластную морфологию уточняют по иммунофенотипу.',65],
    ['pre','Пре-B-клетка','early','Появляется предшественник B-клеточного рецептора с тяжёлой цепью. Позже формируется лёгкая цепь.',60],
    ['imm','Незрелая B-клетка','early','На поверхности появляется иммуноглобулин M. Проходит отбор против выраженной реактивности к собственным антигенам.',55],
    ['trans','Переходная B-клетка','lymph','После выхода из костного мозга дозревание продолжается на периферии, в том числе в селезёнке.',49],
    ['end','Зрелый B-лимфоцит','lymph','Небольшая клетка с плотным ядром и узкой цитоплазмой. После встречи с антигеном возможны разные пути, в том числе образование клеток памяти и плазматических клеток.',47],
    ['gc','B-клетка центра размножения','activated','После активации часть B-клеток проходит отбор в герминативном центре фолликула. Здесь возможны образование клеток памяти и дальнейшая дифференцировка в плазматические клетки.',62],
    ['blast','Плазмобласт','plasmablast','Активированная B-клетка превращается в предшественника плазматической клетки. Ядро содержит ядрышки, цитоплазма интенсивно базофильна. Возможен и внефолликулярный путь.',67],
    ['proplasma','Проплазмоцит','proplasma','Промежуточная морфологическая стадия по пособию. Ядро смещается к периферии, цитоплазма вытягивается.',65],
    ['plasma','Плазмоцит','plasma','Клетка секретирует антитела. Ядро эксцентричное, глыбки хроматина напоминают спицы колеса. Рядом с ядром светлая зона комплекса Гольджи.',63]
  ]);
  lineage('t','ly',[
    ['pro','T-лимфобласт','lymphoblast','Ранние T-предшественники заселяют тимус. Бластоподобный вид сам по себе не определяет принадлежность к T-ряду.',65],
    ['dn','Ранний тимоцит','early','В обычном пути развития αβ-T-клеток на ранней стадии отсутствуют оба поверхностных корецептора CD4 и CD8. CD означает cluster of differentiation, кластер дифференцировки.',60],
    ['dp','Двойной позитивный тимоцит','early','Клетка одновременно несёт CD4 и CD8. В тимусе проходит отбор по взаимодействию с собственными молекулами главного комплекса гистосовместимости.',55],
    ['sp','Одиночный позитивный тимоцит','lymph','После отбора сохраняется один из двух корецепторов, CD4 или CD8. Клетки с опасно высокой аутореактивностью обычно устраняются.',49],
    ['end','Зрелый T-лимфоцит','lymph','Наивный T-лимфоцит покидает тимус. Морфологически в обычном мазке его нельзя надёжно отличить от B-клетки.',47],
    ['eff','Эффекторные клетки и клетки памяти','activated','После распознавания антигена активированные клетки размножаются и дают эффекторные клетки и долгоживущие клетки памяти.',62]
  ]);
  lineage('nk','ly',[

    ['pro','Предшественник естественных киллеров','early','Естественные киллеры (NK, natural killer cells) принадлежат к врождённым лимфоидным клеткам. Для развития важен интерлейкин-15.',57],
    ['imm','Незрелый естественный киллер','nkimm','Последовательно меняются набор рецепторов и способность к цитотоксическому ответу.',55],
    ['end','Естественный киллер','nk','Крупный зернистый лимфоцит с азурофильными гранулами. Может уничтожать опухолевые и инфицированные клетки. Для идентификации используют иммунофенотипирование.',59]
  ]);


  const myeloidSource='https://www.nature.com/articles/s41375-022-01613-1';
  const lymphoidSource='https://www.nature.com/articles/s41375-022-01620-2';
  const modes = [
    ['Норма','Нормальное кроветворение','Стрелки показывают направление созревания. Для сравнения всех ветвей выберите «Все линии».',[],null,'#manual'],
    ['Острый миелоидный','Острый миелоидный лейкоз','Чаще преобладают опухолевые миелоидные бласты. Стрелки показывают примеры разных вариантов. При моноцитарной дифференцировке к бластным эквивалентам относят и промоноциты.', ['neut-blast','mono-blast','mono-pro','mega-blast'],12,'https://ashpublications.org/blood/article/140/12/1345/485817/Diagnosis-and-management-of-AML-in-adults-2022'],
    ['Промиелоцитарный','Острый промиелоцитарный лейкоз','Накапливаются аномальные промиелоциты. Стрелка отмечает их нормальный аналог. Для классического варианта характерно слияние генов PML::RARA.', ['neut-pro'],12,myeloidSource],
    ['Лимфобластные опухоли','Острый лимфобластный лейкоз и лимфобластная лимфома','Опухоль представлена B- или T-лимфобластами. Отмечены ранние стадии, которым может соответствовать их фенотип. При лейкозе преобладает поражение костного мозга, при лимфоме — опухолевая масса в тканях.', ['b-pro','b-pre','t-pro','t-dn','t-dp'],12,lymphoidSource],
    ['Хронический миелолейкоз','Хронический миелолейкоз · хроническая фаза','Клон возникает на уровне стволовой клетки. Созревание сохраняется, поэтому в крови видны гранулоциты разных стадий, от миелоцитов до зрелых форм. Часто увеличено число базофилов.', ['neut-myelo','neut-meta','neut-band','neut-end','bas-end'],14,'https://www.merckmanuals.com/professional/oncology/leukemias/chronic-myeloid-leukemia-cml'],
    ['Бластная фаза','Хронический миелолейкоз · бластная фаза','При прогрессировании накапливаются бласты. Возможен миелоидный или лимфоидный вариант. Их происхождение уточняют иммунофенотипированием и исследованием генетических изменений.', ['neut-blast','b-pro'],14,myeloidSource],
    ['Хронический лимфолейкоз','Хронический лимфолейкоз и лимфома из малых лимфоцитов','Субстрат обоих заболеваний — клон преимущественно небольших зрелых B-лимфоцитов. Различие связано с распределением клона между кровью, костным мозгом и лимфоидными тканями.', ['b-end'],16,'https://www.cancer.gov/types/leukemia/hp/cll-treatment-pdq'],
    ['Лимфомы','Лимфомы из зрелых лимфоцитов','Фолликулярная лимфома соответствует B-клеткам герминативного центра. У периферических T-клеточных лимфом зрелый T-клеточный фенотип. Для лимфом из предшественников выберите «Лимфобластные опухоли».', ['b-gc','t-end'],11,lymphoidSource],
    ['Миелома','Множественная миелома','Субстрат — клон опухолевых плазматических клеток костного мозга. Они могут продуцировать моноклональный иммуноглобулин или его лёгкие цепи. Стрелка отмечает нормальный плазмоцит.', ['b-plasma'],20,lymphoidSource]
  ].map(([label,title,text,targets,question,source])=>({label,title,text,targets,question,source}));
  function element(tag,className,content) {
    const node=document.createElement(tag);
    if(className) node.className=className;
    if(content) node.textContent=content;
    return node;
  }
  function button(label,action) {
    const item=element('button','',label);
    item.type='button';
    item.addEventListener('click',action);
    return item;
  }
  function link(label,href) {
    const item=element('a','',label);
    item.href=href;
    return item;
  }
  let mode=modes[0];
  let selected='';
  let paused=reduced.matches;
  let enlarged=false;
  let active;
  const tileById=new Map();
  function newImage(type,family) {
    const image=element('canvas');
    image.width=image.height=164;
    image.setAttribute('aria-hidden','true');
    paintBloodCell(image,type,family);
    return image;
  }
  function createTile(data) {
    const tile=button('',()=>inspect(data.id));
    tile.className='node';
    tile.dataset.id=data.id;
    tile.setAttribute('aria-haspopup','dialog');
    tile.style.setProperty('--diameter',(data.size||49)+'px');
    const label=element('span','name',data.name);
    label.textContent=data.name.replace('Полихроматофильный','Полихромато\u00adфильный').replace('Мегакариоцитарно','Мегакарио\u00adцитарно');
    tile.append(newImage(data.type,data.family),label);
    tileById.set(data.id,tile);
    return tile;
  }
  for(const node of nodes.values()) createTile(node);
  const tissues=[
    ['mast','Тучная клетка','Предшественник тучной клетки покидает костный мозг и дозревает в тканях. Базофилы и тучные клетки — разные популяции, обе содержат гранулы с медиаторами воспаления.'],
    ['dc','Дендритная клетка','Захватывает антиген и представляет его T-лимфоцитам. Существуют отдельные предшественники дендритных клеток. При воспалении клетки с такими свойствами могут образовываться также из моноцитов.'],
    ['macro','Тканевые макрофаги','Купферовские клетки печени, альвеолярные макрофаги и микроглия имеют разные пути развития и обновления. Вклад циркулирующих моноцитов зависит от ткани и воспаления.']
  ];
  for (const [type,title,info] of tissues) {
    const article=element('article');
    article.append(newImage(type,''),element('h3','',title),element('p','',info));
    document.querySelector('#tissue').append(article);
  }
  function inspect(id) {
    active=nodes.get(id);
    const order=active.family ? lines.find(l=>l.family===active.family).ids : [];
    const index=order.indexOf(id);
    document.querySelector('#cell-line').textContent=active.family?labels[active.family]+' · '+(index+1)+' из '+order.length:'Ранние предшественники';
    document.querySelector('#cell-name').textContent=active.name;
    document.querySelector('#description').textContent=active.info;
    paintBloodCell(document.querySelector('#sample'),active.type,active.family);
    const related=document.querySelector('#related');
    related.replaceChildren();
    for(const entry of modes.filter(m=>m.targets.includes(id))){
      const pick=button(entry.title,()=>{
        microscope.close();
        chooseMode(entry,id);
      });
      related.append(pick);
    }
    const previous=document.querySelector('#previous');
    const next=document.querySelector('#next');
    previous.disabled=!active.parent;
    previous.onclick=()=>inspect(active.parent);
    const children=[...nodes.values()].filter(n=>n.parent===id);
    next.disabled=children.length===0;
    next.textContent=children.length>1?'Выбрать ветвь':'Далее →';
    next.onclick=()=>{
      if(children.length===1) inspect(children[0].id);
      else {
        microscope.close();
        select.focus();
      }
    };
    if(!microscope.open) microscope.showModal();
    microscope.scrollTop=0;
  }
  document.querySelector('#close-cell').onclick=()=>microscope.close();

  const svgNS='http://www.w3.org/2000/svg';
  function drawEdges() {
    edges.replaceChildren();
    const box=grid.getBoundingClientRect();
    const bounds=new Map();
    for(const [id,tile] of tileById) if(grid.contains(tile)) {
      const r=tile.getBoundingClientRect();
      bounds.set(id,{x:r.left+r.width/2-box.left,top:r.top-box.top,bottom:r.bottom-box.top});
    }
    for(const [id,child] of bounds) {
      const parent=bounds.get(nodes.get(id).parent);
      if(!parent) continue;
      const firstInLine = !selected && nodes.get(id).level===1;
      const mid=firstInLine ? parent.bottom+13 : (parent.bottom+child.top)/2;
      const path=document.createElementNS(svgNS,'path');
      path.setAttribute('d','M'+parent.x+' '+parent.bottom+' V'+mid+' H'+child.x+' V'+(child.top-3));
      edges.append(path);
      const pulse=path.cloneNode();
      pulse.setAttribute('class','pulse');
      pulse.setAttribute('pathLength','100');
      edges.append(pulse);
      const arrow=document.createElementNS(svgNS,'path');
      arrow.setAttribute('d','M'+(child.x-3)+' '+(child.top-7)+' l3 4 3 -4');
      edges.append(arrow);
    }
  }
  const inSheet = new ResizeObserver(drawEdges);
  inSheet.observe(grid);
  function mount(id,col,row,span=1) {
    const tile=tileById.get(id);
    tile.style.gridColumn=col+' / span '+span;
    tile.style.gridRow=row;
    tile.classList.toggle('marked',mode.targets.includes(id));
    tile.classList.toggle('early',!nodes.get(id).family);
    const data=nodes.get(id);
    tile.setAttribute('aria-label',(labels[data.family]?labels[data.family]+', ':'')+data.name+(mode.targets.includes(id)?', клеточный субстрат':''));
    grid.append(tile);
  }
  function render() {
    grid.replaceChildren(edges);
    grid.classList.toggle('single',!!selected);
    grid.classList.toggle('wide',enlarged);
    select.value=selected;
    const visible=lines.filter(line=>!selected||line.family===selected);
    if(selected){
      const ids=visible[0].ids;
      const ancestors=[];
      let parent=nodes.get(ids[0]).parent;
      while(parent){ancestors.unshift(parent);parent=nodes.get(parent).parent;}
      [...ancestors,...ids].forEach((id,index)=>mount(id,1,index+1));
    } else {
      mount('stem',1,1,9);
      mount('mpp',1,2,9);
      mount('my',1,3,6);
      mount('ly',7,3,3);
      mount('mep',1,4,2);
      mount('gmp',3,4,4);
      visible.forEach(({family,ids},column)=>{
        const tag=button(labels[family],()=>setLine(family));
        tag.className='lane';
        tag.style.gridColumn=column+1;
        tag.style.gridRow=5;
        grid.append(tag);
        ids.forEach((id,index)=>mount(id,column+1,index+6));
      });
    }
    sheet.scrollTop=sheet.scrollLeft=0;
    drawEdges();
  }
  function reveal(id) {
    const tile=tileById.get(id);
    if(!tile||!grid.contains(tile))return;
    const viewport=sheet.getBoundingClientRect();
    const box=tile.getBoundingClientRect();
    sheet.scrollTop+=box.top-viewport.top-sheet.clientHeight*.31;
    sheet.scrollLeft+=box.left-viewport.left-(sheet.clientWidth-box.width)/2;
  }
  function setLine(family) {
    selected=family;
    if(mode.targets.length && family && !mode.targets.some(id=>nodes.get(id).family===family)) {
      chooseMode(modes[0]);
    } else {
      render();
      const id=mode.targets.find(id=>!family||nodes.get(id).family===family);
      if(id) reveal(id);
    }
  }
  function chooseMode(entry,target) {
    mode=entry;
    compact.selectedIndex=modes.indexOf(entry);
    const focus=target||mode.targets[0];
    if(focus && selected) selected=nodes.get(focus).family;
    if(!focus && !selected && narrow.matches) selected='ery';
    for (const [i,control] of [...tree.querySelectorAll('.map-modes button')].entries())
      control.setAttribute('aria-pressed',String(modes[i]===mode));
    explanation.replaceChildren(element('strong','',mode.title),element('p','',mode.text));
    const links=element('div','jump');
    for (const id of mode.targets) {
      const data=nodes.get(id);
      const label=data.name;
      links.append(button('↘ '+label,()=>{
        if(selected) selected=data.family;
        render();
        reveal(id);
        tileById.get(id).focus({preventScroll:true});
        sheet.scrollIntoView({block:'nearest'});
      }));
    }
    if(entry.question) links.append(link('Вопрос 3.'+entry.question,'hematology-clinical.html#q3'+entry.question));
    links.append(link('Источник',entry.source));
    explanation.append(links);
    render();
    if(focus) {
      reveal(focus);
      const rect=sheet.getBoundingClientRect();
      if(rect.top>innerHeight*.54||rect.bottom<0) explanation.scrollIntoView({block:'start'});
    }
  }
  select.add(new Option('Все линии',''));
  for(const [id,label] of Object.entries(labels)) select.add(new Option(label,id));
  select.onchange=()=>setLine(select.value);
  const compact=document.querySelector('#condition');
  modes.forEach((entry,index)=>compact.add(new Option(entry.title,index)));
  compact.onchange=()=>chooseMode(modes[compact.selectedIndex]);
  const controls=tree.querySelector('.map-modes');
  for(const entry of modes)controls.append(button(entry.label,()=>chooseMode(entry)));
  function playback(stop) {
    paused=stop;
    tree.classList.toggle('stopped',stop);
    document.querySelector('#play').textContent=stop?'Продолжить':'Пауза';
  }
  document.querySelector('#play').onclick=()=>playback(!paused);
  reduced.addEventListener('change',e=>playback(e.matches));
  function zoom(value) {
    enlarged=value;
    tree.classList.toggle('enlarged',value);
    document.body.classList.toggle('zoom-map',value);
    document.querySelector('#enlarge').textContent=value?'Свернуть':'Увеличить';
    grid.classList.toggle('wide',value);
    drawEdges();
    const focus=mode.targets.find(id=>!selected||nodes.get(id).family===selected);
    if(focus) reveal(focus);
  }
  document.querySelector('#enlarge').onclick=()=>zoom(!enlarged);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&enlarged&&!microscope.open) zoom(false);
  });
  narrow.addEventListener('change',()=>setLine(narrow.matches?(nodes.get(mode.targets[0])?.family||'ery'):''));
  playback(paused);
  chooseMode(mode);
  document.fonts.ready.then(drawEdges);
})();
