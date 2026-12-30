(() => {
  'use strict';

  const palette = {
    ink: '#f0f3ff', muted: '#b7c8db', blue: '#74bbf4', teal: '#56d6c3',
    orange: '#f9a36c', pink: '#ed8fae', red: '#f17b83', violet: '#b5a2f5',
    green: '#8ddd9e', surface: '#263347', border: '#52647a', cell: '#34445a',
    blood: '#673e50', bloodLight: '#b7667c', lumen: '#18364a', nucleus: '#574874'
  };
  const P = palette;
  const text = (x, y, value, color = P.ink, size = 17, align = 'middle') =>
    `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${align}" font-weight="600">${value}</text>`;
  const rect = (x, y, w, h, fill, stroke = 'none', r = 10, sw = 2) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const circle = (x, y, r, fill, stroke = 'none', sw = 2) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const ellipse = (x, y, rx, ry, fill, stroke = 'none', sw = 2) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const path = (d, stroke, sw = 3, fill = 'none', extra = '') =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const arrow = (x1, y1, x2, y2, color = P.teal, sw = 3) => {
    const angle = Math.atan2(y2 - y1, x2 - x1), tip = 10;
    const a = angle + Math.PI * .83, b = angle - Math.PI * .83;
    return path(`M${x1} ${y1}L${x2} ${y2} M${x2 + tip * Math.cos(a)} ${y2 + tip * Math.sin(a)}L${x2} ${y2}L${x2 + tip * Math.cos(b)} ${y2 + tip * Math.sin(b)}`, color, sw);
  };
  const block = (x, y, r = 13) => circle(x, y, r, '#522f40', P.red, 2.5) + path(`M${x-6} ${y-6}l12 12m0-12l-12 12`, P.red, 3);
  const phase = (before, after) => `<g class="rx-before">${before}</g><g class="rx-after">${after}</g>`;
  const flow = (markup, dx, dy, delay = 0, speed = 2.4) => `<g class="rx-flow" style="--dx:${dx}px;--dy:${dy}px;--delay:${delay}s;--speed:${speed}s">${markup}</g>`;
  const pulse = (markup) => `<g class="rx-pulse">${markup}</g>`;
  const pill = (x, y, label, color = P.teal, w = 88) => rect(x-w/2, y-15, w, 30, '#223a46', color, 8, 1.8) + text(x, y+5, label, color, 15);
  const rbc = (x, y, r = 11) => ellipse(x, y, r, r*.65, P.red, '#ffadb6', 1.4) + ellipse(x, y, r*.43, r*.26, '#ae5066');
  const protein = (x, y, r = 8) => path(`M${x-r} ${y}q${r/2} ${-r*1.5} ${r} ${-r/3}q${r} ${-r} ${r} ${r/3}q0 ${r*1.1} ${-r} ${r*.5}q${-r} ${r*.6} ${-r} ${-r*.5}Z`, P.orange, 1.5, P.orange);
  const dna = (x, y, len = 76, width = 32, colorA = P.violet, colorB = P.blue) => {
    const a = [], b = [], bars = [];
    for (let i=0;i<=12;i++) {
      const ky=y+len*i/12, offset=width/2*Math.sin(i*Math.PI/3);
      a.push(`${x+offset} ${ky}`); b.push(`${x-offset} ${ky}`);
      if (i%2===0) bars.push(path(`M${x+offset} ${ky}L${x-offset} ${ky}`, P.muted, 2));
    }
    return bars.join('')+path('M'+a.join('L'),colorA,3.8)+path('M'+b.join('L'),colorB,3.8);
  };
  const antibody = (x, y, color = P.teal) => path(`M${x} ${y+13}v-13m0 0l-10-12m10 12l10-12`, color, 5);
  const receptor = (x, y, color=P.violet) => path(`M${x-9} ${y-10}q0 12 9 12q9 0 9-12m-9 12v18`, color, 5);
  const dots = (points, color, r=5) => points.map(([x,y])=>circle(x,y,r,color)).join('');
  const scene = (title, before, after, legend, body, source) => ({title, before, after, legend, body, source});
  const nephron = (segment) => {
    const parts = {
      proximal: 'M75 88C90 62 111 64 115 83S87 112 106 127',
      descending: 'M106 127Q102 153 104 202Q108 224 124 222',
      ascending: 'M124 222Q141 219 141 198L141 122',
      distal: 'M141 122Q141 104 132 95T136 75Q150 66 158 78',
      collecting: 'M158 78H173V230'
    };
    const tuft = path('M39 79Q18 36 58 45Q83 55 64 78Q47 94 32 69Q35 48 53 60Q64 82 48 83', P.orange, 6);
    return text(91, 23, 'Нефрон', P.muted, 16) + circle(49, 71, 34, '#263242', P.border, 2) + tuft +
      path('M10 35Q25 37 34 52M65 48Q77 32 93 29', P.red, 7) +
      Object.entries(parts).map(([name,d]) => path(d, P.border, 10)+path(d, '#8297ac', 3)).join('') +
      path(segment==='ascending'?'M141 185V122':parts[segment],P.teal,14)+path(segment==='ascending'?'M141 185V122':parts[segment],'#a7f3e5',3)+
      path('M183 40V237', P.border, 1.5, 'none', 'stroke-dasharray="4 6"');
  };
  const transport = (segment, transporter, ions, afterLabel) => {
    const ionSymbols = ions.map(([label, color], i)=>circle(246+i*48, 65, 16, '#243949', color, 1.9)+text(246+i*48,70,label,color,14)).join('');
    const ionFlow = ions.map(([label,color],i)=>flow(circle(303,72-i*7,5,color),0,100,-i*.45,2)).join('');
    return nephron(segment) +
      rect(194, 34, 272, 64, P.lumen, P.border, 9) + text(330,26,'Просвет канальца',P.muted,15) + ionSymbols +
      rect(194, 104, 272, 107, P.cell, P.border, 9) + ellipse(424,164,22,15,P.nucleus,P.violet,1.3) + text(330,201,'Эпителиальная клетка',P.muted,15) +
      path('M194 106H466',P.blue,3) + rect(278,94,58,32,'#314758',P.teal,8) + text(307,115,transporter,P.ink,16) +
      rect(194,219,272,32,P.blood,P.bloodLight,8) + text(330,240,'Кровь',P.ink,15) +
      phase(
        arrow(307,83,307,94,P.teal)+arrow(307,128,307,183,P.teal)+arrow(257,184,257,219,P.teal)+ionFlow+text(367,151,'Реабсорбция',P.teal,15),
        block(350,109,12)+arrow(367,65,450,65,P.teal)+ions.map(([label,color],i)=>flow(circle(369+i*7,65,4.5,color),64,0,-i*.4,2)).join('')+text(332,153,'Блокада',P.red,17)+text(330,174,afterLabel,P.teal,15)
      );
  };

  const loop = scene('Фуросемид — петля Генле',
    'До лечения: котранспортёр натрия, калия и двух ионов хлора (NKCC2) забирает эти ионы из просвета толстого восходящего отдела петли Генле.',
    'Фуросемид блокирует NKCC2. Больше солей остаётся в канальце; ослабляется мозговой осмотический градиент и увеличивается выведение воды.',
    [['#56d6c3','Мишень в нефроне'],['#74bbf4','Натрий'],['#f9a36c','Калий'],['#b5a2f5','Хлор']],
    transport('ascending','NKCC2',[['Na⁺',P.blue],['K⁺',P.orange],['2Cl⁻',P.violet]],'Соли в просвете'),
    ['https://pmc.ncbi.nlm.nih.gov/articles/PMC6682831/','Фармакология петлевых диуретиков']);

  const thiazide = scene('Индапамид и гидрохлоротиазид — дистальный каналец',
    'До лечения: котранспортёр натрия и хлора (NCC) возвращает эти ионы из просвета дистального канальца.',
    'Тиазидный или тиазидоподобный препарат блокирует NCC. Усиливается выведение соли и воды; при длительном лечении снижается давление.',
    [[P.teal,'Дистальный каналец'],[P.blue,'Натрий'],[P.violet,'Хлор']],
    transport('distal','NCC',[['Na⁺',P.blue],['Cl⁻',P.violet]],'Соли в просвете'),
    ['https://pmc.ncbi.nlm.nih.gov/articles/PMC10823342/','Мишени диуретиков']);

  // The two parts of the illustration follow the same physiological sequence.
  const sgltBody = () => {
    const upper = text(240,23,'Проксимальный каналец',P.ink,19)+
      rect(18,35,444,50,P.lumen,P.border,9)+text(77,65,'Просвет',P.blue,16)+
      circle(179,60,15,'#243949',P.blue,2)+text(179,65,'Na⁺',P.blue,14)+
      rect(204,45,79,30,'#243949',P.orange,11,2)+text(244,65,'Глюкоза',P.orange,13)+
      rect(18,94,444,76,P.cell,P.border,9)+path('M18 96H462',P.blue,3)+
      rect(212,84,66,30,'#314758',P.teal,7)+text(245,104,'SGLT2',P.ink,16)+
      ellipse(79,136,18,12,P.nucleus,P.violet,1.3)+text(119,158,'Клетка',P.muted,15)+
      rect(18,179,444,30,P.blood,P.bloodLight,8)+text(240,200,'Кровь',P.ink,15)+
      phase(
        arrow(245,73,245,84,P.teal)+arrow(245,116,245,172,P.teal)+
        flow(circle(245,120,5,P.blue),0,54,-.2,2)+flow(circle(245,120,5,P.orange),0,54,-1,2)+
        text(358,138,'Больше в кровь',P.orange,16),
        block(292,98,12)+arrow(287,63,438,63,P.teal)+
        flow(circle(289,63,5,P.blue),139,0,-.2,2)+flow(circle(289,63,5,P.orange),139,0,-1,2)+
        text(357,51,'Дальше по канальцу',P.teal,13)+text(354,138,'Меньше в кровь',P.teal,16)
      );
    const lower = text(240,235,'Канальцево-клубочковая обратная связь',P.ink,16)+
      text(91,258,'Плотное пятно',P.violet,15)+text(342,257,'Дистальный каналец',P.muted,15)+
      path('M446 274H158Q120 274 113 289H64',P.border,21)+
      path('M446 274H158Q120 274 113 289H64',P.lumen,15)+
      [76,87,98,109].map(x=>rect(x,289,9,13,P.violet,'none',3)).join('')+
      circle(201,354,48,'#203349',P.blue,3)+
      path('M155 354Q150 322 181 327T198 363Q172 396 203 381Q231 372 211 341Q231 310 242 345T247 359',P.bloodLight,12)+
      path('M155 354Q150 322 181 327T198 363Q172 396 203 381Q231 372 211 341Q231 310 242 345T247 359',P.red,5)+
      path('M247 359H288',P.bloodLight,17)+path('M247 359H288',P.red,7)+
      path('M204 401V419',P.blue,10)+
      text(79,387,'Приносящая',P.muted,15)+text(79,405,'артериола',P.muted,15)+text(202,298,'Клубочек',P.muted,15)+
      phase(
        path('M20 354H155',P.bloodLight,28)+path('M20 354H155',P.red,12)+arrow(38,354,127,354,P.ink,2.4)+
        flow(circle(401,274,5,P.blue),-235,0,-.75,3)+circle(175,274,4,P.blue)+
        text(348,303,'Мало NaCl',P.orange,16)+path('M102 304V330',P.muted,2,'none','stroke-dasharray="3 6"')+
        rect(300,322,162,69,'#3b3040',P.orange,9)+text(381,346,'Давление',P.orange,16)+text(381,372,'повышено',P.orange,17),
        path('M20 354H155',P.bloodLight,17)+path('M20 354H155',P.red,6)+arrow(38,354,127,354,P.ink,2)+
        [0,1,2,3].map(i=>flow(circle(423-i*15,274,5,P.blue),-248,0,-i*.58,2.6)).join('')+
        dots([[145,279],[123,284],[112,289],[100,289]],P.blue,4)+
        text(348,303,'Больше NaCl',P.teal,16)+pulse(arrow(102,304,102,337,P.teal,3.8))+
        rect(300,322,162,69,'#223a46',P.teal,9)+text(381,346,'Давление',P.teal,16)+text(381,372,'снижается',P.teal,17)
      );
    return upper+lower;
  };
  const sglt = {...scene('Дапаглифлозин и эмпаглифлозин — как защищают клубочек',
    'При диабетической гиперфильтрации SGLT2 (натрий-глюкозный котранспортёр 2-го типа) возвращает много натрия и глюкозы в кровь. До плотного пятна доходит меньше хлорида натрия (NaCl): приносящая артериола расширена, давление в клубочке повышено.',
    'Препарат блокирует SGLT2: натрий и глюкоза меньше реабсорбируются, часть глюкозы выводится с мочой, а больше NaCl достигает плотного пятна. Оно посылает сигнал приносящей артериоле; в показанной модели её тонус восстанавливается. Давление и нагрузка на клубочек уменьшаются.',
    [[P.blue,'Натрий / доставка NaCl'],[P.orange,'Глюкоза'],[P.violet,'Плотное пятно'],[P.teal,'Действие препарата']],
    sgltBody(), ['https://pmc.ncbi.nlm.nih.gov/articles/PMC10103214/','Канальцево-клубочковая обратная связь']), height:430};

  const glomerulus = () => {
    const loops = path('M143 100C115 65 176 44 185 87S139 154 164 161S220 139 213 99S190 64 203 53S249 54 246 100S207 155 246 168S296 113 264 90S293 59 314 81S332 121 316 147',P.bloodLight,18)
      +path('M143 100C115 65 176 44 185 87S139 154 164 161S220 139 213 99S190 64 203 53S249 54 246 100S207 155 246 168S296 113 264 90S293 59 314 81S332 121 316 147',P.red,7);
    return text(75,24,'Приносящая',P.muted,15)+text(75,43,'артериола',P.muted,15)+text(409,24,'Выносящая',P.muted,15)+text(409,43,'артериола',P.muted,15)+
      path('M118 79Q81 102 101 164Q138 210 241 217Q321 219 346 164Q363 122 329 86',P.blue,4,'#203349')+
      path('M25 81H100Q130 80 143 100',P.bloodLight,28)+path('M25 81H100Q130 80 143 100',P.red,12)+arrow(36,81,92,81,P.ink,2.4)+
      loops+path('M143 100Q162 106 176 126Q190 147 213 99M203 53Q222 89 246 100M246 168Q278 173 293 136Q301 120 316 147',P.bloodLight,10)+path('M143 100Q162 106 176 126Q190 147 213 99M203 53Q222 89 246 100M246 168Q278 173 293 136Q301 120 316 147',P.red,4)+path('M241 217V250',P.blue,20)+path('M241 217V250','#1f3b50',12)+
      text(91,217,'Капсула',P.blue,15)+text(91,235,'Боумена',P.blue,15)+
      phase(
        path('M316 147Q353 82 390 81H459',P.bloodLight,17)+path('M316 147Q353 82 390 81H459',P.red,6)+
        pill(241,20,'Давление ↑',P.orange,146)+
        flow(protein(197,171),0,39,-.1)+flow(protein(250,176),0,39,-1.1)+flow(protein(275,174),0,40,-1.7)+text(367,220,'Потери белка ↑',P.orange,15),
        path('M316 147Q353 82 390 81H459',P.bloodLight,30)+path('M316 147Q353 82 390 81H459',P.red,15)+arrow(375,81,443,81,P.ink,2.4)+
        pill(241,20,'Давление ↓',P.teal,146)+circle(390,104,6,P.teal)+arrow(390,103,390,123,P.teal,2)+text(405,145,'Просвет ↑',P.teal,15)+
        flow(protein(244,178),0,28,-1.2,3.8)+text(369,220,'Потери белка ↓',P.teal,15)
      );
  };
  const arb = scene('Лозартан — клубочковая гемодинамика',
    'До блокады рецепторов: ангиотензин II поддерживает тонус выносящей артериолы. При клубочковой гипертензии давление в фильтре и белковые потери повышены.',
    'Лозартан блокирует рецепторы ангиотензина II типа AT₁. Выносящая артериола расширяется, внутриклубочковое давление и протеинурия снижаются.',
    [[P.red,'Кровоток'],[P.blue,'Капсула и фильтрат'],[P.orange,'Альбумин']],glomerulus(),
    ['https://pmc.ncbi.nlm.nih.gov/articles/PMC9354594/','Ренальная гемодинамика при блокаде ренин-ангиотензиновой системы']);

  const amlodipine = scene('Амлодипин — гладкая мускулатура артериолы',
    'До лечения: вход кальция через каналы L-типа поддерживает сокращение гладких мышц сосудистой стенки.',
    'Амлодипин блокирует кальциевые каналы L-типа. Гладкие мышцы расслабляются, просвет артериолы расширяется и сосудистое сопротивление снижается.',
    [[P.pink,'Мышечный слой'],[P.red,'Просвет сосуда'],[P.blue,'Кальций']],
    text(115,24,'Артериола в разрезе',P.muted,15)+text(350,24,'Гладкомышечная клетка',P.muted,15)+
    circle(114,136,90,'#623d55',P.pink,3)+Array.from({length:14},(_,i)=>{const a=i*Math.PI/7;return ellipse(114+73*Math.cos(a),136+73*Math.sin(a),6,11,P.pink);}).join('')+
    rect(236,57,226,169,P.cell,P.border,21)+path('M236 111H462',P.blue,3)+rect(322,99,54,30,'#314758',P.teal,8)+text(349,119,'L-тип',P.ink,14)+dots([[327,75],[350,75],[373,75]],P.blue,7)+
    phase(circle(114,136,36,'#a04e62',P.red,2)+rbc(107,136)+rbc(128,147,8)+arrow(349,85,349,155,P.blue)+flow(circle(349,84,6,P.blue),0,75,-.7)+text(349,177,'Сокращение',P.orange,17),
      circle(114,136,63,'#a04e62',P.red,2)+rbc(96,119)+rbc(126,149)+rbc(143,123,8)+block(389,113,12)+text(349,177,'Расслабление',P.teal,17)+arrow(80,136,50,136,P.teal,2)+arrow(148,136,178,136,P.teal,2)),
    ['https://www.ncbi.nlm.nih.gov/books/NBK519508/','Механизм амлодипина']);

  const albumin = scene('Альбумин — онкотическое давление плазмы',
    'При выраженном недостаточном наполнении сосудов ниже концентрация белка плазмы и способность удерживать воду в кровотоке.',
    'Внутривенный альбумин увеличивает онкотическое давление плазмы. При сохранной сосудистой стенке это способствует удержанию жидкости в сосудистом русле; эффект зависит от состояния пациента.',
    [[P.orange,'Альбумин'],[P.blue,'Вода'],[P.red,'Эритроциты']],
    rect(24,30,432,100,P.blood,P.bloodLight,20)+text(240,22,'Капилляр',P.muted,16)+rbc(70,68)+rbc(145,85)+rbc(275,65)+rbc(398,83)+
    path('M36 129H444',P.pink,4)+Array.from({length:9},(_,i)=>ellipse(47+i*48,129,18,5,'#c77888')).join('')+
    text(240,251,'Интерстициальная ткань',P.muted,16)+
    phase(protein(111,61)+protein(322,91)+dots([[55,161],[79,190],[126,214],[168,171],[211,207],[245,170],[293,199],[342,163],[380,208],[423,179]],P.blue,7)+arrow(193,104,193,179,P.blue)+flow(circle(193,108,6,P.blue),0,75,-.8)+text(307,155,'Вода в ткани ↑',P.blue,16),
      [[107,61],[185,59],[231,92],[302,66],[343,96],[414,55]].map(([x,y])=>protein(x,y)).join('')+dots([[80,190],[168,171],[245,196],[342,179],[423,183]],P.blue,6)+dots([[120,100],[207,98],[281,102],[367,107]],P.blue,5)+text(240,154,'Удержание воды в сосуде ↑',P.teal,16)+pulse(path('M53 113H427',P.teal,2,'none','stroke-dasharray="5 8"'))),
    ['https://pmc.ncbi.nlm.nih.gov/articles/PMC8259476/','Онкотическое действие альбумина']);

  const cytoplasm = (cellColor=P.cell) => path('M30 132Q22 65 83 46Q139 26 204 47Q249 32 311 44Q363 54 367 102Q410 133 379 187Q353 222 296 222Q257 240 203 218Q123 242 64 203Q26 185 30 132Z',P.border,3,cellColor);
  const steroid = scene('Преднизолон, метилпреднизолон и дексаметазон',
    'Активированная иммунная клетка синтезирует провоспалительные белки и выделяет цитокины, поддерживающие воспаление.',
    'Глюкокортикоид связывается с внутриклеточным рецептором. Комплекс действует в ядре, меняет транскрипцию генов и уменьшает продукцию провоспалительных белков.',
    [[P.violet,'Ядро'],[P.teal,'Глюкокортикоид'],[P.orange,'Провоспалительные цитокины']],
    text(101,24,'Иммунная клетка',P.muted,16)+cytoplasm()+ellipse(258,132,90,64,P.nucleus,P.violet,2.5)+dna(252,98,68,31)+text(258,183,'Ядро',P.violet,15)+receptor(114,139)+text(113,181,'Рецептор',P.violet,15)+
    phase(arrow(286,115,340,81,P.orange)+flow(circle(341,81,7,P.orange),92,-13,-.1)+flow(circle(358,96,7,P.orange),84,18,-.9)+dots([[424,61],[449,90],[435,127],[417,165]],P.orange,7)+text(414,216,'Цитокины ↑',P.orange,15),
      flow(circle(46,114,10,P.teal),68,20,-.5)+circle(113,131,10,P.teal)+arrow(135,148,185,148,P.teal)+circle(195,148,10,P.teal)+pulse(path('M216 100Q243 86 274 98',P.teal,4))+block(330,91)+dots([[435,116]],P.orange,6)+text(414,216,'Цитокины ↓',P.teal,15)),
    ['https://pmc.ncbi.nlm.nih.gov/articles/PMC8675090/','Механизмы иммуносупрессии']);

  const finerenone = scene('Финеренон — минералокортикоидный рецептор',
    'Активация минералокортикоидного рецептора альдостероном включает программы воспаления и фиброза в ткани почки.',
    'Финеренон блокирует минералокортикоидный рецептор и ослабляет сигналы, способствующие воспалению и фиброзу.',
    [[P.orange,'Альдостерон'],[P.teal,'Финеренон'],[P.pink,'Волокна фиброза']],
    text(126,24,'Клетка почечной ткани',P.muted,16)+cytoplasm()+ellipse(255,131,87,62,P.nucleus,P.violet,2)+dna(255,101,60,30)+text(255,180,'Ядро',P.violet,15)+receptor(117,134,P.violet)+text(116,178,'МР',P.violet,17)+
    phase(flow(circle(44,100,10,P.orange),72,30,-.3)+circle(117,128,10,P.orange)+arrow(138,144,184,144,P.orange)+arrow(331,126,393,126,P.orange)+Array.from({length:5},(_,i)=>path(`M398 ${63+i*30}q24 -19 57 7`,P.pink,5)).join('')+text(424,229,'Фиброз ↑',P.orange,15),
      flow(circle(43,101,10,P.teal),73,27,-.3)+circle(117,128,10,P.teal)+block(162,144)+path('M401 104q23-19 55 7M401 154q23-19 55 7',P.pink,4)+text(424,229,'Фиброз ↓',P.teal,15)),
    ['https://www.ema.europa.eu/en/medicines/human/EPAR/kerendia','Механизм финеренона']);

  const calcineurin = scene('Циклоспорин и такролимус — кальциневрин',
    'В активированном Т-лимфоците кальциневрин активирует ядерный фактор активированных Т-клеток (NFAT). Он проходит в ядро и запускает синтез интерлейкина-2 (ИЛ-2), стимулирующего Т-клеточный ответ.',
    'Ингибиторы кальциневрина препятствуют активации NFAT. Синтез ИЛ-2 и пролиферация Т-лимфоцитов уменьшаются; в почке препараты также стабилизируют структуры подоцитов.',
    [[P.orange,'Активированный сигнал'],[P.violet,'Ядро'],[P.teal,'Ингибитор']],
    text(93,24,'Т-лимфоцит',P.muted,16)+cytoplasm()+ellipse(255,132,81,65,P.nucleus,P.violet,2)+dna(253,102,62,27)+pill(111,137,'Кальциневрин',P.violet,121)+text(255,185,'Ядро',P.violet,15)+
    phase(arrow(175,137,199,137,P.orange)+flow(rect(153,125,32,24,P.orange,'none',6),67,0,-.8)+text(187,112,'NFAT',P.orange,15)+arrow(326,132,399,132,P.orange)+dots([[421,90],[447,115],[425,150],[447,181]],P.orange,7)+text(423,217,'ИЛ-2 ↑',P.orange,17),
      pill(111,94,'Препарат',P.teal,90)+arrow(111,109,111,119,P.teal)+block(171,137)+text(178,111,'NFAT',P.muted,15)+dots([[437,140]],P.orange,6)+text(423,217,'ИЛ-2 ↓',P.teal,17)),
    ['https://pmc.ncbi.nlm.nih.gov/articles/PMC8675090/','Кальциневрин и иммуносупрессия']);

  const nucleotideScene = (mode) => {
    const isMmf=mode==='mmf';
    const enzyme = isMmf?'ИМФДГ':'Синтез пуринов';
    const centerWidth=isMmf?108:138;
    const cell = (x,y,r,active) => circle(x,y,r,active?'#3f5b69':'#34445a',active?P.teal:P.border,2.5)+ellipse(x+4,y,r*.58,r*.63,P.nucleus,P.violet,1.5);
    return text(101,26,'Лимфоцит',P.muted,16)+circle(110,137,88,P.cell,P.border,3)+ellipse(104,142,55,60,P.nucleus,P.violet,2)+dna(105,103,75,32)+
      text(300,26,'Образование нуклеотидов',P.muted,16)+pill(307,72,isMmf?'ИМФ':'Предшественники',P.orange,147)+pill(307,132,enzyme,P.violet,centerWidth)+
      phase(arrow(307,89,307,115,P.orange)+arrow(307,149,307,179,P.teal)+dots([[280,195],[302,195],[324,195]],P.teal,6)+arrow(338,195,379,195,P.teal)+cell(411,180,25,true)+cell(448,217,23,true)+text(307,239,'Пролиферация ↑',P.teal,15),
        arrow(307,89,307,115,P.orange)+pill(220,102,isMmf?'МФК':'6-МП',P.teal,70)+arrow(251,106,267,122,P.teal)+block(307,158)+dots([[307,195]],P.muted,5)+cell(423,196,27,false)+text(307,239,'Пролиферация ↓',P.teal,15));
  };
  const mmf = scene('Микофенолата мофетил — синтез гуанина',
    'Инозинмонофосфат (ИМФ) становится предшественником гуаниновых нуклеотидов лимфоцита благодаря ферменту инозинмонофосфатдегидрогеназе (ИМФДГ).',
    'Активный метаболит — микофеноловая кислота (МФК) — блокирует ИМФДГ. Доступность гуаниновых нуклеотидов падает, пролиферация лимфоцитов подавляется.',
    [[P.orange,'Предшественник (ИМФ)'],[P.violet,'Фермент'],[P.teal,'Нуклеотиды / препарат']],nucleotideScene('mmf'),
    ['https://pmc.ncbi.nlm.nih.gov/articles/PMC8675090/','Механизм микофенолата']);
  const azathioprine = scene('Азатиоприн — пуриновый обмен',
    'Делящиеся лимфоциты нуждаются в пуриновых нуклеотидах для синтеза дезоксирибонуклеиновой (ДНК) и рибонуклеиновой кислот (РНК).',
    'Азатиоприн превращается в 6-меркаптопурин (6-МП) и активные тиопуриновые метаболиты. Нарушается синтез пуринов и нуклеиновых кислот, пролиферация лимфоцитов уменьшается.',
    [[P.orange,'Предшественники пуринов'],[P.teal,'Нуклеотиды / метаболит']],nucleotideScene('aza'),
    ['https://pmc.ncbi.nlm.nih.gov/articles/PMC8675090/','Механизм азатиоприна']);
  const cyclophosphamide = scene('Циклофосфамид — повреждение ДНК',
    'В делящейся иммунной клетке двойная спираль дезоксирибонуклеиновой кислоты (ДНК) должна разделиться для копирования генетического материала.',
    'Активные метаболиты циклофосфамида алкилируют ДНК и образуют поперечные сшивки. Репликация затрудняется, пролиферация иммунных клеток подавляется.',
    [[P.violet,'Одна цепь ДНК'],[P.blue,'Вторая цепь ДНК'],[P.red,'Поперечная сшивка']],
    text(121,26,'Делящаяся клетка',P.muted,16)+circle(121,139,92,P.cell,P.border,3)+ellipse(121,137,63,70,P.nucleus,P.violet,2)+dna(121,88,103,39)+
    text(340,26,'Участок ДНК',P.muted,16)+rect(227,46,233,200,'#252d42',P.border,15)+
    phase(dna(308,75,141,56)+dna(392,75,141,56)+arrow(340,142,363,142,P.teal)+flow(circle(340,142,5,P.teal),23,0,-.4)+text(342,232,'Копирование',P.teal,16),
      dna(343,75,141,93)+[102,137,174].map(y=>path(`M301 ${y}H385`,P.red,5)).join('')+pulse(block(343,143,17))+text(342,231,'Репликация ↓',P.red,16)),
    ['https://pmc.ncbi.nlm.nih.gov/articles/PMC8675090/','Механизм циклофосфамида']);

  const anticoagulation = (indirect) => {
    const clot = Array.from({length:6},(_,i)=>path(`M${312+i*18} 124Q${330+i*12} 164 ${412-i*11} 222`,P.pink,3)).join('')+Array.from({length:5},(_,i)=>path(`M311 ${136+i*19}Q367 ${120+i*19} 443 ${153+i*15}`,P.pink,2.5)).join('');
    const base=rect(20,105,440,127,P.blood,P.bloodLight,27)+text(240,257,'Просвет сосуда',P.muted,15)+rbc(68,151)+rbc(144,193)+rbc(206,153)+rbc(268,208);
    return text(80,25,'Фактор Xa',P.muted,16)+text(240,25,'Тромбин',P.muted,16)+text(402,25,'Фибрин',P.muted,16)+pill(80,63,'Xa',P.orange,64)+pill(240,63,'IIa',P.orange,64)+pill(402,63,'Сетка',P.pink,72)+base+
      phase(arrow(113,63,202,63,P.orange)+arrow(275,63,361,63,P.orange)+clot+rbc(349,164)+rbc(397,192)+pulse(path('M310 128Q380 140 443 207',P.pink,2)),
        (indirect?pill(130,92,'Антитромбин',P.teal,112):pill(130,92,'Препарат',P.teal,92))+block(153,63)+path('M275 63H361',P.muted,2,'none','stroke-dasharray="5 6"')+flow(rbc(300,162),115,0,-.4,2.5)+flow(rbc(285,204,9),143,0,-1.5,2.5)+text(374,123,'Меньше фибрина',P.teal,15));
  };
  const enoxaparin = scene('Эноксапарин — антитромбин и фактор Xa',
    'Фактор Xa участвует в превращении протромбина в тромбин. Тромбин превращает фибриноген в фибрин, формируя сетку сгустка.',
    'Эноксапарин усиливает действие антитромбина и преимущественно подавляет фактор Xa. Образование тромбина и фибрина сокращается.',
    [[P.orange,'Факторы свёртывания'],[P.pink,'Фибрин'],[P.red,'Эритроциты']],anticoagulation(true),
    ['https://www.ncbi.nlm.nih.gov/books/NBK539865/','Механизм эноксапарина']);
  const factorXa = scene('Апиксабан и ривароксабан — прямое подавление Xa',
    'Активный фактор Xa обеспечивает образование тромбина и фибрина при свёртывании крови.',
    'Апиксабан и ривароксабан непосредственно блокируют активный центр фактора Xa. Синтез тромбина и формирование фибриновой сетки уменьшаются.',
    [[P.orange,'Факторы свёртывания'],[P.pink,'Фибрин'],[P.red,'Эритроциты']],anticoagulation(false),
    ['https://www.ncbi.nlm.nih.gov/books/NBK548281/','Фармакология прямых антикоагулянтов']);

  const wall = (broken) => {
    const rows=[75,112,149,186];
    return rows.map((y,i)=>path(`M260 ${y}h${broken&&i===1?52:184}`,P.pink,5)+((broken&&i===1)?path(`M357 ${y}h87`,P.pink,5):'')).join('')+
      rows.slice(0,3).map((y,i)=>Array.from({length:5},(_,j)=>{const x=275+j*36+(i%2)*12; return broken && i===1 && j>=1&&j<=3?'':path(`M${x} ${y}v37`,P.orange,3);}).join('')).join('');
  };
  const bacteria = (broken) => rect(22,67,182,143,broken?'#384f56':'#365c59',P.teal,62,5)+rect(31,77,164,123,'#254644',P.pink,52,5)+rect(40,85,146,107,'#2d4d4a',P.teal,46,1.5)+path('M64 142q25-40 48 0t45 0q-20 38-41 0t-52 0',P.violet,4)+dots([[67,114],[101,103],[145,117],[78,166],[150,167]],P.muted,3)+(broken?path('M163 77l-13 30 27 9-16 29 32 11',P.red,5):'');
  const amoxicillin = scene('Амоксициллин — клеточная стенка бактерии',
    'Пенициллин-связывающие белки (ПСБ) сшивают цепи пептидогликана, формируя прочную бактериальную клеточную стенку.',
    'Амоксициллин связывается с ПСБ и препятствует образованию поперечных связей. Стенка утрачивает прочность при росте бактерии.',
    [[P.pink,'Цепи пептидогликана'],[P.orange,'Поперечные связи'],[P.teal,'Амоксициллин']],
    text(114,26,'Бактериальная клетка',P.muted,15)+text(351,26,'Строение стенки',P.muted,16)+path('M202 89L247 66M202 189L247 200',P.border,2)+rect(247,51,211,158,'#293348',P.border,12)+
    phase(bacteria(false)+wall(false)+pill(350,229,'ПСБ активен',P.orange,127)+pulse(circle(347,130,9,'none',P.orange,3)),
      bacteria(true)+wall(true)+block(335,129)+pill(350,229,'ПСБ заблокирован',P.teal,177)+flow(circle(261,130,7,P.teal),65,0,-.6)),
    ['https://www.ncbi.nlm.nih.gov/books/NBK482250/','Механизм амоксициллина']);
  const clavulanate = scene('Клавулановая кислота — защита амоксициллина',
    'Бактериальная β-лактамаза может гидролизовать β-лактамное кольцо антибиотика и лишить его активности.',
    'Клавулановая кислота ингибирует чувствительные β-лактамазы. Амоксициллин сохраняет активность и может связаться с пенициллин-связывающим белком.',
    [[P.teal,'Амоксициллин'],[P.orange,'β-лактамаза'],[P.violet,'Клавулановая кислота']],
    text(240,26,'Путь антибиотика к мишени',P.muted,17)+rect(22,64,436,148,P.surface,P.border,18)+
    path('M287 48V230M309 48V230',P.pink,4)+text(299,250,'Стенка',P.pink,15)+receptor(350,120,P.violet)+text(350,172,'ПСБ',P.violet,15)+
    path('M133 108q7-24 34-24q34 0 36 30l-20 13 19 18q-6 28-35 28q-32 0-35-28Z',P.orange,3,'#76563f')+text(166,198,'β-лактамаза',P.orange,15)+
    phase(flow(rect(42,123,24,24,P.teal,'none',4),99,0,-.3)+arrow(72,134,137,134,P.teal)+path('M215 121l12-12m-12 32l14 8',P.teal,5)+text(388,91,'Нет действия',P.muted,15),
      circle(183,125,13,P.violet)+block(165,129)+arrow(48,85,270,85,P.teal)+flow(rect(47,73,23,23,P.teal,'none',4),289,42,-.8,2.8)+block(350,120,11)+text(389,91,'Стенка ↓',P.teal,15)),
    ['https://www.ncbi.nlm.nih.gov/books/NBK538164/','Амоксициллин с клавулановой кислотой']);

  const plasmaCell = (x,y,r,color=P.cell) => circle(x,y,r,color,P.border,3)+ellipse(x-r*.28,y+r*.24,r*.38,r*.41,P.nucleus,P.violet,2)+Array.from({length:5},(_,i)=>path(`M${x-r*.1} ${y-r*.48+i*11}q${r*.55} -8 ${r*.7} 1`,P.blue,3)).join('');
  const daratumumab = scene('Даратумумаб — мишень CD38',
    'Патологические плазматические клетки образуют лёгкие цепи иммуноглобулинов, из которых формируются отложения амилоида. CD38 (кластер дифференцировки 38) — поверхностный белок-мишень.',
    'Даратумумаб связывается с CD38; иммунные механизмы уничтожения клетки и подавление клона уменьшают продукцию патологических лёгких цепей.',
    [[P.pink,'CD38'],[P.teal,'Антитело'],[P.orange,'Лёгкие цепи']],
    text(139,26,'Плазматическая клетка',P.muted,16)+text(384,26,'Иммунная клетка',P.muted,16)+plasmaCell(137,140,91)+Array.from({length:7},(_,i)=>{const a=(i-3)*Math.PI/7;return circle(137+91*Math.cos(a),140+91*Math.sin(a),7,P.pink,'#f9c4d5',1.3);}).join('')+
    phase(circle(385,140,52,P.cell,P.border,2)+ellipse(385,140,25,29,P.nucleus,P.violet,2)+flow(protein(233,145),97,50,-.5)+flow(protein(239,106),85,-40,-1.3)+dots([[298,97],[323,191],[352,219]],P.orange,6)+text(310,250,'Лёгкие цепи ↑',P.orange,16),
      circle(360,140,57,'#36545e',P.teal,3)+ellipse(360,140,26,29,P.nucleus,P.violet,2)+antibody(226,112)+antibody(229,143)+antibody(214,184)+arrow(301,140,253,140,P.teal)+pulse(path('M73 87l40 38-13 36 39 34',P.red,4))+text(310,250,'Лёгкие цепи ↓',P.teal,16)),
    ['https://www.ema.europa.eu/en/medicines/human/EPAR/darzalex','Механизм даратумумаба']);
  const chain = (x,y,color=P.orange) => path(`M${x} ${y}q13-19 24 0t24 0t24 0`,color,5);
  const proteasome = (x,y) => rect(x-22,y-45,44,90,'#3b5860',P.teal,12,2)+ellipse(x,y-38,22,9,'#243b4b',P.teal,2)+ellipse(x,y+38,22,9,'#243b4b',P.teal,2)+path(`M${x-21} ${y-18}H${x+21}M${x-21} ${y+3}H${x+21}M${x-21} ${y+23}H${x+21}`,P.teal,3);
  const bortezomib = scene('Бортезомиб — протеасома',
    'Плазматические клетки интенсивно синтезируют белки. Протеасома разрушает меченые и повреждённые белки, поддерживая клеточный баланс.',
    'Бортезомиб ингибирует протеасому. Накапливаются белки, усиливается клеточный стресс и запускаются пути гибели патологических плазматических клеток.',
    [[P.orange,'Белковые цепи'],[P.teal,'Протеасома'],[P.red,'Блокада']],
    text(105,26,'Плазматическая клетка',P.muted,15)+plasmaCell(106,141,88)+rect(210,47,251,198,P.surface,P.border,13)+text(335,68,'Протеасома',P.muted,16)+proteasome(335,149)+
    phase(flow(chain(229,93),78,17,-.6)+arrow(258,109,305,126,P.orange)+dots([[385,158],[401,169],[418,161],[427,183]],P.orange,5)+arrow(363,149,420,149,P.teal)+text(335,229,'Распад белков',P.teal,16),
      chain(226,91)+chain(227,116)+chain(369,93)+chain(369,126)+chain(369,187)+chain(227,194)+block(335,149,16)+pulse(path('M46 96l28 24-9 26 32 25-16 33',P.red,4))+text(335,229,'Белковый стресс ↑',P.red,16)),
    ['https://www.ema.europa.eu/en/documents/product-information/bortezomib-fresenius-kabi-epar-product-information_en.pdf','Механизм бортезомиба']);

  // Schematic illustrations of pathology, diagnosis and physiology.
  const clinicalScene = (title, labels, before, after, legend, body, source) => ({...scene(title,before,after,legend,body,source),labels});
  const panel = (x,y,w,h) => rect(x,y,w,h,'#233348',P.border,12);
  const header = (x,y,label) => text(x,y,label,P.ink,17);
  const fibers = (x,y) => [[6,13],[25,18],[15,34],[39,34],[30,53]].map(([dx,dy])=>Array.from({length:5},(_,i)=>path(`M${x+dx+i*2} ${y+dy-i*2}l${7+i%2*2} ${i%2?7:-6}`,P.orange,2)).join('')).join('');
  const capillary = (x,y,w=182) => rect(x,y,w,56,P.blood,P.red,24,2)+rbc(x+25,y+27,10)+rbc(x+w-25,y+27,10);
  const tuft=(x,y,scale=1,showCapsule=true)=>{
    const network='M-14 -36C-39 -42 -49 -18 -29 -9C-8 0 -12 -24 -2 -22C10 -20 2 5 -19 11C-46 17 -38 42 -16 39C5 36 4 14 11 8C27 -6 43 9 35 25C27 44 3 39 1 24M-2 -22C-5 -43 21 -49 33 -31C47 -13 31 -4 16 -12Q4 -19 14 -36M-29 -9Q-36 7 -19 11M11 8Q20 -5 16 -12';
    const capsule=showCapsule?path('M-16 -55.75A58 58 0 0 0 -10 57.13V68H10V57.13A58 58 0 0 0 17 -55.46',P.blue,3,'#273b50')+path('M-23 -61L-14 -36',P.red,10)+path('M14 -36L26 -61',P.red,7):'';
    return `<g transform="translate(${x} ${y}) scale(${scale})">${capsule}${path(network,P.bloodLight,12)}${path(network,'#f28a90',6)}${path('M-7 -8L1 3L-9 12', '#b880a0',5)}</g>`;
  };
  const lowTuft = (x,y) => `<g transform="translate(${x} ${y})">${circle(0,0,56,'#303547',P.border,3)}${path('M-31 -28Q3 -44 30 -22T13 34Q-35 42 -35 5Z',P.muted,9,'#4d5264')}${path('M-28 -18L22 22M-23 13L20 -21M-7 -26L-8 29',P.orange,3)}</g>`;
  const renalAnatomy = "<path d=\"M-5 -76C-40 -80 -66 -56 -69 -18C-73 16 -58 51 -33 67C-8 84 23 77 35 58C49 35 15 21 24 6C30 -5 49 -13 45 -38C42 -64 20 -77 -5 -76Z\" fill=\"#edafa6\" stroke=\"#8d4965\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-9 -34Q6 -44 20 -27Q29 -15 24 2Q17 16 24 29Q15 45 -4 39Q-29 31 -30 5Q-33 -17 -9 -34Z\" fill=\"#e7c196\" stroke=\"#dfb17c\" stroke-width=\"1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M21 7Q28 21 41 30Q46 36 42 53L40 86\" fill=\"none\" stroke=\"#a9785e\" stroke-width=\"9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M21 7Q28 21 41 30Q46 36 42 53L40 86\" fill=\"none\" stroke=\"#f8d69c\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M1.2 -28.4Q6.1 -15.0 11 -15 M-12.3 -22.0Q-0.6 -15.0 11 -15 M-17.2 -4.2Q-3.6 3.0 10 3 M-15.3 10.1Q-2.6 3.0 10 3 M-6.3 27.1Q4.4 21.0 15 21 M10.0 28.2Q12.5 21.0 15 21 M11.6 -25.0Q11.3 -15.0 11 -15\" fill=\"none\" stroke=\"#a9785e\" stroke-width=\"7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M11 -15Q19 -7 21 7M10 3L21 7M15 21Q19 15 21 7\" fill=\"none\" stroke=\"#a9785e\" stroke-width=\"10\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M1.2 -28.4Q6.1 -15.0 11 -15 M-12.3 -22.0Q-0.6 -15.0 11 -15 M-17.2 -4.2Q-3.6 3.0 10 3 M-15.3 10.1Q-2.6 3.0 10 3 M-6.3 27.1Q4.4 21.0 15 21 M10.0 28.2Q12.5 21.0 15 21 M11.6 -25.0Q11.3 -15.0 11 -15\" fill=\"none\" stroke=\"#f8d69c\" stroke-width=\"4.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M11 -15Q19 -7 21 7M10 3L21 7M15 21Q19 15 21 7\" fill=\"none\" stroke=\"#f8d69c\" stroke-width=\"7.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-10.2 -33.7Q-3.7 -24.8 1.2 -28.4Q6.0 -31.9 -0.5 -40.8\" fill=\"#f8d69c\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-24.6 -19.4Q-14.0 -16.2 -12.3 -22.0Q-10.6 -27.7 -21.1 -30.9\" fill=\"#f8d69c\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-29.4 -1.2Q-18.8 1.6 -17.2 -4.2Q-15.7 -10.0 -26.3 -12.8\" fill=\"#f8d69c\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-24.2 18.9Q-13.6 15.9 -15.3 10.1Q-16.9 4.3 -27.5 7.3\" fill=\"#f8d69c\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-15.2 35.9Q-4.6 32.8 -6.3 27.1Q-7.9 21.3 -18.5 24.3\" fill=\"#f8d69c\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M8.7 40.7Q14.9 31.7 10.0 28.2Q5.1 24.8 -1.2 33.9\" fill=\"#f8d69c\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M6.2 -36.3Q5.6 -25.4 11.6 -25.0Q17.6 -24.7 18.2 -35.6\" fill=\"#f8d69c\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M19 -4Q28 -3 32 9L40 28Q24 24 18 14Q13 7 19 -4Z\" fill=\"#f8d69c\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-25 -64Q-8.5 -67.0 8 -64L-3.0 -34.0Q-4.0 -32.0 -6.0 -35.0Z\" fill=\"#a74d6c\" stroke=\"#913e60\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-16.8 -64.0L-5.5 -39.4\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-8.5 -64.0L-4.0 -39.4\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-0.2 -64.0L-2.5 -39.4\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-49 -49Q-41.5 -57.5 -34 -60L-19.0 -24.0Q-20.0 -22.0 -22.0 -25.0Z\" fill=\"#a74d6c\" stroke=\"#913e60\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-45.2 -51.8L-23.7 -29.0\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-41.5 -54.5L-23.0 -29.5\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-37.8 -57.2L-22.4 -30.0\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-59 -32Q-59.5 -24.5 -60 -11L-24.0 -6.0Q-25.0 -4.0 -27.0 -7.0Z\" fill=\"#a74d6c\" stroke=\"#913e60\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-59.2 -26.8L-30.3 -9.7\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-59.5 -21.5L-30.4 -8.8\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-59.8 -16.2L-30.4 -7.8\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-60 1Q-56.5 9.5 -53 24L-22.0 12.0Q-23.0 14.0 -25.0 11.0Z\" fill=\"#a74d6c\" stroke=\"#913e60\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-58.2 6.8L-28.5 11.1\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-56.5 12.5L-28.2 12.1\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-54.8 18.2L-27.9 13.1\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-46 35Q-38.0 40.0 -30 51L-13.0 29.0Q-14.0 31.0 -16.0 28.0Z\" fill=\"#a74d6c\" stroke=\"#913e60\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-42.0 39.0L-18.2 30.8\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-38.0 43.0L-17.5 31.5\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-34.0 47.0L-16.8 32.2\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-19 61Q-5.0 59.5 9 64L6.0 34.0Q5.0 36.0 3.0 33.0Z\" fill=\"#a74d6c\" stroke=\"#913e60\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-12.0 61.8L2.8 39.0\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-5.0 62.5L4.0 39.1\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M2.0 63.2L5.3 39.3\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M20 -60Q26.5 -54.5 33 -43L12.0 -32.0Q11.0 -30.0 9.0 -33.0Z\" fill=\"#a74d6c\" stroke=\"#913e60\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M23.2 -55.8L14.0 -36.3\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M26.5 -51.5L14.6 -35.5\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M29.8 -47.2L15.2 -34.7\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" />";
  const dilatedRenalAnatomy = "<path d=\"M-5 -76C-40 -80 -66 -56 -69 -18C-73 16 -58 51 -33 67C-8 84 23 77 35 58C49 35 15 21 24 6C30 -5 49 -13 45 -38C42 -64 20 -77 -5 -76Z\" fill=\"#edafa6\" stroke=\"#8d4965\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-9 -34Q6 -44 20 -27Q29 -15 24 2Q17 16 24 29Q15 45 -4 39Q-29 31 -30 5Q-33 -17 -9 -34Z\" fill=\"#e7c196\" stroke=\"#dfb17c\" stroke-width=\"1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M21 7Q28 21 41 30Q46 36 42 53L40 86\" fill=\"none\" stroke=\"#a9785e\" stroke-width=\"9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M21 7Q28 21 41 30Q46 36 42 53L40 86\" fill=\"none\" stroke=\"#f8d69c\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M0.1 -31.7Q5.6 -15.0 11 -15 M-15.2 -25.1Q-2.1 -15.0 11 -15 M-21.5 -5.9Q-5.8 3.0 10 3 M-19.4 10.4Q-4.7 3.0 10 3 M-9.3 28.6Q2.8 21.0 15 21 M8.4 31.5Q11.7 21.0 15 21 M12.8 -27.4Q11.9 -15.0 11 -15\" fill=\"none\" stroke=\"#a9785e\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M11 -15Q19 -7 21 7M10 3L21 7M15 21Q19 15 21 7\" fill=\"none\" stroke=\"#a9785e\" stroke-width=\"19\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M0.1 -31.7Q5.6 -15.0 11 -15 M-15.2 -25.1Q-2.1 -15.0 11 -15 M-21.5 -5.9Q-5.8 3.0 10 3 M-19.4 10.4Q-4.7 3.0 10 3 M-9.3 28.6Q2.8 21.0 15 21 M8.4 31.5Q11.7 21.0 15 21 M12.8 -27.4Q11.9 -15.0 11 -15\" fill=\"none\" stroke=\"#9acff1\" stroke-width=\"11\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M11 -15Q19 -7 21 7M10 3L21 7M15 21Q19 15 21 7\" fill=\"none\" stroke=\"#9acff1\" stroke-width=\"16\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-14.2 -35.5Q-8.2 -26.3 0.1 -31.7Q8.5 -37.2 2.6 -46.4\" fill=\"#9acff1\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-29.0 -19.8Q-18.8 -15.8 -15.2 -25.1Q-11.6 -34.5 -21.8 -38.4\" fill=\"#9acff1\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-34.8 0.7Q-24.3 3.7 -21.5 -5.9Q-18.8 -15.6 -29.4 -18.6\" fill=\"#9acff1\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-27.6 22.7Q-16.9 20.1 -19.4 10.4Q-21.8 0.7 -32.5 3.3\" fill=\"#9acff1\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-16.8 41.4Q-6.3 38.1 -9.3 28.6Q-12.3 19.0 -22.8 22.3\" fill=\"#9acff1\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M11.0 46.1Q16.9 36.8 8.4 31.5Q-0.1 26.2 -5.9 35.5\" fill=\"#9acff1\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M4.4 -39.7Q2.9 -28.8 12.8 -27.4Q22.7 -26.0 24.2 -36.9\" fill=\"#9acff1\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M19 -4Q28 -3 32 9L40 28Q24 24 18 14Q13 7 19 -4Z\" fill=\"#9acff1\" stroke=\"#a9785e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M22 8Q28 21 40 30Q44 38 42 54L41 78\" fill=\"none\" stroke=\"#9acff1\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-25 -64Q-8.5 -67.0 8 -64L-3.7 -37.6Q-4.7 -35.6 -6.7 -38.6Z\" fill=\"#a74d6c\" stroke=\"#913e60\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-16.8 -64.0L-6.0 -42.4\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-8.5 -64.0L-4.5 -42.4\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-0.2 -64.0L-3.0 -42.4\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-49 -49Q-41.5 -57.5 -34 -60L-21.7 -27.7Q-22.7 -25.7 -24.7 -28.7Z\" fill=\"#a74d6c\" stroke=\"#913e60\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-45.2 -51.8L-25.9 -32.0\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-41.5 -54.5L-25.3 -32.5\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-37.8 -57.2L-24.6 -33.0\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-59 -32Q-59.5 -24.5 -60 -11L-28.3 -7.9Q-29.3 -5.9 -31.3 -8.9Z\" fill=\"#a74d6c\" stroke=\"#913e60\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-59.2 -26.8L-33.8 -11.3\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-59.5 -21.5L-33.9 -10.3\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-59.8 -16.2L-33.9 -9.4\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-60 1Q-56.5 9.5 -53 24L-26.1 12.1Q-27.1 14.1 -29.1 11.1Z\" fill=\"#a74d6c\" stroke=\"#913e60\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-58.2 6.8L-31.9 11.1\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-56.5 12.5L-31.6 12.1\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-54.8 18.2L-31.3 13.2\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-46 35Q-38.0 40.0 -30 51L-16.0 30.7Q-17.0 32.7 -19.0 29.7Z\" fill=\"#a74d6c\" stroke=\"#913e60\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-42.0 39.0L-20.7 32.2\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-38.0 43.0L-20.0 32.9\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-34.0 47.0L-19.2 33.6\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-19 61Q-5.0 59.5 9 64L4.7 37.4Q3.7 39.4 1.7 36.4Z\" fill=\"#a74d6c\" stroke=\"#913e60\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-12.0 61.8L1.7 41.8\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-5.0 62.5L2.9 41.9\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M2.0 63.2L4.2 42.1\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M20 -60Q26.5 -54.5 33 -43L13.7 -34.3Q12.7 -32.3 10.7 -35.3Z\" fill=\"#a74d6c\" stroke=\"#913e60\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M23.2 -55.8L15.5 -38.2\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M26.5 -51.5L16.0 -37.4\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M29.8 -47.2L16.6 -36.7\" fill=\"none\" stroke=\"#e190a3\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" />";
  const kidney = (x,y,scale=1,dilated=false) => `<g transform="translate(${x} ${y}) scale(${scale})">${dilated?dilatedRenalAnatomy:renalAnatomy}</g>`;
  const liver = (x,y,scale=1) => `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-63 -15C-61 -36 -39 -40 -18 -37C3 -34 17 -24 42 -27Q62 -27 65 -17C54 -2 39 5 19 10C-2 14 -14 30 -39 31C-59 32 -68 17 -63 -15Z" fill="#a75f50" stroke="#d58e75" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /><path d="M10 -30Q1 -10 4 14" fill="none" stroke="#f2be9c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><path d="M-10 15Q-18 25 -15 33Q-9 40 -4 31L-2 20" fill="#557e58" stroke="#94b799" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></g>`;
  const heart = (x,y,scale=1) => `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-32 -11L-33 -40M-32 19L-30 41" fill="none" stroke="#7faed0" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" /><path d="M0 -9V-30Q0 -46 15 -47Q32 -46 33 -29" fill="none" stroke="#da7e84" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" /><path d="M9 -44V-56M20 -45L22 -56M30 -39L38 -48" fill="none" stroke="#da7e84" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /><path d="M-22 -13Q-40 -15 -41 5Q-39 24 -13 32Q8 45 39 45Q48 28 45 4Q38 -19 20 -18Q2 -17 -5 -11Z" fill="#aa596d" stroke="#e99aa0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><path d="M0 -10Q-9 0 -7 12Q4 32 39 45" fill="none" stroke="#f5b5b3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /><path d="M-10 -2Q-8 -24 5 -25L43 -25" fill="none" stroke="#84b4d7" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" /><path d="M-10 4Q4 10 20 24L34 39" fill="none" stroke="#f4bd87" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" /></g>`;
  const amyloidBody = (kind) => {
    const producer = kind==='AA' ? liver(113,90,1.08)+header(114,151,'Печень') : circle(111,90,54,'#564563',P.violet,3)+ellipse(91,97,20,28,P.nucleus,P.violet,2)+[58,72,86,100].map(y=>path(`M112 ${y}h34`,P.blue,3)).join('')+header(111,159,'Плазматическая клетка');
    const precursor=kind==='AA'?'Сывороточный амилоид A':'Лёгкие цепи иммуноглобулинов';
    return producer+header(240,26,precursor)+arrow(185,90,285,90,P.orange)+tuft(363,91,.83)+phase(flow(protein(197,90,5),75,0,-.3)+text(363,178,'Клубочек',P.muted,16),fibers(326,60,8)+flow(protein(197,90,6),75,0,-.3)+text(363,178,'Отложения амилоида',P.orange,14))+rect(24,195,432,47,P.lumen,P.border,9)+phase(text(240,224,'Сохранная фильтрационная стенка',P.teal,15),flow(protein(336,207,6),0,17,-.2,2)+text(187,224,'Альбуминурия ↑',P.orange,17));
  };
  const amyloidAA=clinicalScene('AA-амилоидоз. Воспаление и почка',['Предшественник','Отложения'],'При стойком воспалении печень усиленно синтезирует сывороточный амилоид A.','Фрагменты предшественника образуют внеклеточные фибриллы. В клубочке они нарушают барьер и способствуют протеинурии.',[[P.orange,'Предшественник и фибриллы'],[P.blue,'Капсула клубочка']],amyloidBody('AA'),['https://pmc.ncbi.nlm.nih.gov/articles/PMC8541210/','Патогенез AA-амилоидоза']);
  const amyloidAL=clinicalScene('AL-амилоидоз. Плазмоклеточный клон',['Лёгкие цепи','Отложения'],'Клон плазматических клеток продуцирует моноклональные лёгкие цепи иммуноглобулинов.','Часть лёгких цепей образует амилоидные фибриллы. Отложения в клубочках и сосудах нарушают функцию почки.',[[P.orange,'Лёгкие цепи и фибриллы'],[P.violet,'Плазматическая клетка']],amyloidBody('AL'),['https://medvestnik.ru/cr/883_1.html','КР по плазмоклеточным новообразованиям']);
  const colchicine=clinicalScene('Колхицин. Воспалительный ответ нейтрофила',['Активность','Подавление'],'Микротрубочки обеспечивают перемещение внутриклеточных структур и участвуют в активации нейтрофила.','Колхицин связывает тубулин и нарушает полимеризацию микротрубочек. В результате уменьшается воспалительная активность.',[[P.violet,'Ядро нейтрофила'],[P.teal,'Микротрубочки']],circle(240,133,98,P.cell,P.border,3)+[205,240,272].map((x,i)=>ellipse(x,135+(i%2)*18,21,30,P.nucleus,P.violet,2)).join('')+phase(Array.from({length:8},(_,i)=>path(`M${240+Math.cos(i*Math.PI/4)*34} ${133+Math.sin(i*Math.PI/4)*34}L${240+Math.cos(i*Math.PI/4)*80} ${133+Math.sin(i*Math.PI/4)*80}`,P.teal,4)).join('')+text(240,252,'Полимеризация тубулина',P.teal,16),Array.from({length:8},(_,i)=>circle(240+Math.cos(i*Math.PI/4)*63,133+Math.sin(i*Math.PI/4)*63,5,P.teal)).join('')+block(351,133)+text(240,252,'Микротрубочки дестабилизированы',P.orange,15)),[ 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10253709/','Колхицин и семейная средиземноморская лихорадка']);
  const nephronLoss=clinicalScene('Утрата нефронов и компенсаторная гиперфильтрация',['Исходно','Прогрессирование'],'При сохранном числе нефронов фильтрационная нагрузка распределяется между клубочками.','После утраты части нефронов оставшиеся клубочки повышают одиночную фильтрацию. Длительная внутриклубочковая гипертензия способствует протеинурии и дальнейшему склерозу.',[[P.red,'Капилляры'],[P.orange,'Рубцовая ткань']],header(240,25,'Состояние клубочков')+phase(tuft(85,109,.72)+tuft(240,109,.72)+tuft(395,109,.72)+pill(240,220,'Нагрузка распределена',P.teal,220),lowTuft(85,109)+tuft(240,109,1.1)+lowTuft(395,109)+pulse(circle(240,109,68,'none',P.orange,3))+pill(240,220,'Нагрузка на нефрон ↑',P.orange,220)),[kdigoSource(),'KDIGO 2024, прогрессирование ХБП']);
  function kdigoSource(){return 'https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf';}
  const renalAnemia=clinicalScene('Почечная анемия. Эритропоэтин и костный мозг',['Сохранная функция','ХБП'],'Почечный эритропоэтин стимулирует образование эритроцитов в костном мозге. Для синтеза гемоглобина нужно доступное железо.','При ХБП секреция эритропоэтина снижена, а воспаление может ограничивать доступность железа. Образование эритроцитов уменьшается.',[[P.teal,'Эритропоэтин'],[P.red,'Эритроциты']],kidney(90,112,.82)+header(90,213,'Почка')+rect(287,63,150,108,'#70445b',P.pink,22)+header(362,44,'Костный мозг')+phase(arrow(155,113,280,113,P.teal,5)+flow(circle(158,112,6,P.teal),110,0,-.8)+[315,345,375,405].map(x=>rbc(x,117,10)).join('')+text(240,249,'Эритропоэз сохранён',P.teal,16),arrow(155,113,280,113,P.muted,2)+flow(circle(158,112,4,P.teal),110,0,-.8,4)+rbc(344,117,10)+rbc(382,117,10)+text(240,249,'Эритропоэз снижен',P.orange,16)),['https://kdigo.org/guidelines/anemia-in-ckd/','KDIGO 2026, анемия']);
  const mineralBone=clinicalScene('Минерально-костные нарушения при ХБП',['Баланс','Дисфункция'],'Почка участвует в выведении фосфора и образовании активной формы витамина D. Паратиреоидный гормон регулирует баланс кальция и фосфора.','При снижении функции почек растёт задержка фосфора, уменьшается активный витамин D и усиливается секреция паратиреоидного гормона. Хронические нарушения могут менять ремоделирование кости.',[[P.orange,'Фосфор'],[P.teal,'Активный витамин D'],[P.pink,'Костная ткань']],kidney(82,110,.78)+header(82,211,'Почка')+path('M330 69Q304 48 297 72Q296 85 310 94L310 166Q295 175 298 189Q306 211 330 194Q355 209 363 188Q364 175 350 166V94Q364 85 363 72Q355 48 330 69Z',P.pink,3,'#ac788e')+header(330,226,'Кость')+phase(arrow(145,91,287,91,P.teal)+text(217,76,'Витамин D',P.teal,15)+arrow(287,150,145,150,P.orange)+text(216,171,'Фосфор',P.orange,15),text(215,75,'Витамин D ↓',P.teal,15)+arrow(145,91,287,91,P.muted,2)+text(215,171,'Фосфор ↑',P.orange,15)+dots([[165,145],[187,145],[209,145],[231,145],[253,145]],P.orange,6)+pulse(path('M328 100V166M320 122l16 16m-16 3 16 16',P.orange,3))+text(240,250,'Паратиреоидный гормон ↑',P.orange,16)),[kdigoSource(),'Осложнения ХБП']);
  const hyperK=clinicalScene('Гиперкалиемия. Стабилизация и удаление калия',['Исходно','После временных мер'],'При высокой концентрации калия во внеклеточной жидкости нарушается электрическая возбудимость миокарда.','Кальций стабилизирует миокард, инсулин с глюкозой и сальбутамол временно перемещают калий в клетки. Для окончательного снижения общего количества калия требуется его удаление.',[[P.orange,'Калий'],[P.blue,'Клетка'],[P.teal,'Транспорт калия']],header(125,29,'Внеклеточная жидкость')+rect(240,50,215,164,P.cell,P.blue,18)+header(348,75,'Клетка')+ellipse(373,151,35,27,P.nucleus,P.violet,2)+phase(dots([[55,90],[80,118],[115,90],[150,125],[188,93],[55,161],[95,184],[153,180],[195,160]],P.orange,7)+pill(123,231,'Калий крови ↑',P.orange,164),dots([[61,103],[114,158],[182,110]],P.orange,7)+dots([[285,106],[304,133],[286,166],[411,96],[421,182]],P.orange,7)+arrow(170,134,265,134,P.teal,4)+flow(circle(170,134,6,P.orange),105,0,-.2)+pill(123,231,'Калий крови ↓',P.teal,164))+text(348,242,'Удаление — отдельно',P.muted,15),['https://guidelines.ukkidney.org/hyperkalaemia/11-1-ii-hyperkalaemia-in-hospital/11-1-4-ii-hyperkalaemia-in-hospital-16-1-16-6/','UKKA 2023, лечение гиперкалиемии']);
  const dialysis=clinicalScene('Гемодиализ. Перенос растворённых веществ',['До обмена','Во время обмена'],'Кровь проходит через полупроницаемые волокна диализатора, рядом в противоположном направлении движется диализат.','Мочевина и калий переходят по концентрационному градиенту в диализат. Избыток воды удаляется управляемой ультрафильтрацией.',[[P.red,'Кровь'],[P.blue,'Диализат'],[P.orange,'Растворённые вещества']],rect(121,49,238,172,P.lumen,P.blue,18)+[0,1,2].map(i=>rect(142+i*65,60,37,150,P.blood,P.bloodLight,13)).join('')+arrow(159,29,159,54,P.red)+arrow(224,29,224,54,P.red)+arrow(290,29,290,54,P.red)+arrow(159,214,159,248,P.red)+arrow(224,214,224,248,P.red)+arrow(290,214,290,248,P.red)+arrow(400,200,400,65,P.blue)+text(401,49,'Диализат',P.blue,14)+text(62,34,'Кровь',P.red,14)+phase(dots([[159,90],[224,110],[290,150],[159,160],[224,180]],P.orange,5),[159,224,290].map((x,i)=>flow(circle(x,100+i*26,5,P.orange),31,0,-i*.6)).join('')+dots([[192,117],[257,148],[323,176]],P.orange,5)+arrow(362,130,395,130,P.blue)),[kdigoSource(),'Почечная заместительная терапия']);
  const crescent=clinicalScene('Полулуние в капсуле клубочка',['Исходная структура','Полулунный нефрит'],'Капиллярный пучок расположен в капсуле Боумена. Между ним и капсулой находится мочевое пространство.','Тяжёлое воспаление повреждает капилляры. Выход фибрина и клеточная пролиферация формируют полулуние, которое сдавливает клубочек.',[[P.red,'Капилляры'],[P.orange,'Фибрин и клеточное полулуние']],circle(240,135,105,'#203349',P.blue,4)+phase(tuft(240,135,1.25,false)+text(240,261,'Мочевое пространство',P.blue,15),tuft(210,144,.92,false)+path('M257 36Q341 52 345 133Q342 212 265 233Q274 182 255 130Q248 78 257 36Z',P.orange,2,'#9b694c')+dots([[299,74],[320,105],[326,131],[318,160],[303,189],[290,205]],P.violet,7)+text(240,261,'Полулуние сдавливает клубочек',P.orange,15)),['https://kdigo.org/guidelines/gd/','KDIGO, гломерулярные заболевания']);
  const immunofluorescence=(kind)=>{const contour='M123 95C77 39 154 30 180 81S128 150 178 184S252 156 238 95S249 35 290 68S285 144 320 178S393 135 354 85';const points=[[128,72],[160,53],[178,98],[147,127],[183,181],[223,165],[238,99],[267,53],[293,86],[301,139],[340,169],[370,124],[354,85]];return rect(37,34,406,198,'#15222d',P.border,19)+phase(path(contour,P.muted,15),path(contour,'#263848',15)+(kind==='linear'?path(contour,P.green,4):kind==='granular'?dots(points,P.green,6):dots([[160,53],[302,141]],P.green,2.7)))+text(240,254,'Условное изображение капиллярных петель',P.muted,14);};
  const ifLinear=clinicalScene('Линейное свечение при anti-GBM',['Структура','Иммунофлуоресценция'],'В условном срезе видны контуры капиллярных петель.','Антитела к базальной мембране дают линейное свечение вдоль капилляров.',[[P.green,'Иммуноглобулин']],immunofluorescence('linear'),['https://kdigo.org/guidelines/gd/','KDIGO, гломерулярные болезни']);
  const ifGranular=clinicalScene('Гранулярное свечение при иммунных комплексах',['Структура','Иммунофлуоресценция'],'Контуры петель клубочка.','Иммунные комплексы и комплемент образуют отдельные гранулярные участки свечения. Локализация зависит от заболевания.',[[P.green,'Иммунные депозиты']],immunofluorescence('granular'),['https://kdigo.org/guidelines/gd/','KDIGO, гломерулярные болезни']);
  const ifPauci=clinicalScene('Малоиммунный вариант',['Структура','Иммунофлуоресценция'],'В условном срезе капиллярные петли.','При малоиммунном некротизирующем нефрите свечение отсутствует или скудное, несмотря на повреждение.',[[P.green,'Скудные депозиты']],immunofluorescence('pauci'),['https://kdigo.org/guidelines/antineutrophilic-cytoplasmic-antibody-anca-associated-vasculitis-aav/','KDIGO 2024, васкулит']);
  const plasmaExchange=clinicalScene('Плазмообмен при антитело-опосредованном поражении',['Антитела в крови','Плазмообмен'],'Патогенные антитела циркулируют в плазме.','Аппарат отделяет плазму с антителами, форменные элементы возвращаются пациенту вместе с замещающей жидкостью.',[[P.violet,'Антитела'],[P.red,'Форменные элементы']],capillary(22,38,436)+rect(175,115,130,71,P.cell,P.teal,12)+text(240,153,'Сепаратор',P.ink,16)+path('M120 94V152H174M306 152H361V94',P.red,7)+phase([65,115,165,215,265,315,365,415].map(x=>antibody(x,65,P.violet)).join(''),[100,230,380].map(x=>antibody(x,65,P.violet)).join('')+arrow(240,186,240,224,P.violet)+flow(antibody(240,190,P.violet),0,30,-.3))+text(240,250,'Удалённая плазма',P.violet,15),['https://kdigo.org/guidelines/gd/','KDIGO, anti-GBM']);
  const renalBarrier=(damaged)=>{
    const podocyte=P.violet, endothelium=P.red, basement=P.blue;
    const endothelial=Array.from({length:7},(_,i)=>rect(29+i*35,101,29,10,endothelium,'none',3)).join('');
    const feet=damaged?
      rect(29,122,102,18,podocyte,'none',7)+rect(137,122,126,18,podocyte,'none',7)+path('M78 140Q82 157 105 165M198 140Q190 157 168 165',podocyte,8):
      [43,77,111,145,179,213,247].map(x=>rect(x-10,122,20,19,podocyte,'none',4)+path(`M${x} 141v9`,podocyte,6)).join('')+
      path('M43 149H111Q111 163 78 165M145 149H247Q222 166 195 165',podocyte,6);
    return rect(26,42,242,58,P.blood,P.red,12)+rbc(49,75,12)+rbc(243,75,12)+
      text(147,30,'Капиллярная кровь',P.muted,15)+endothelial+
      path('M29 117H263',basement,7)+feet+
      ellipse(78,169,32,14,'#63517d',podocyte,2)+ellipse(195,169,32,14,'#63517d',podocyte,2)+
      ellipse(78,169,9,6,P.nucleus)+ellipse(195,169,9,6,P.nucleus)+
      rect(26,201,242,40,P.lumen,P.border,9)+text(147,263,'Пространство капсулы',P.muted,15)+
      path('M267 106H288',endothelium,2)+text(377,99,'Фенестрированный',endothelium,14)+text(377,116,'эндотелий',endothelium,14)+
      path('M267 117L289 137',basement,2)+text(377,139,'Базальная мембрана',basement,14)+
      path('M264 139L290 164',podocyte,2)+text(378,170,'Ножки подоцитов',podocyte,14)+
      text(378,190,damaged?'Сглаживание ножек':'Щелевые диафрагмы',P.muted,14)+
      [61,236].map(x=>flow(circle(x,91,3.8,P.teal),0,132,-x/70,2.4)).join('');
  };
  const proteinuria=clinicalScene('Клубочковая протеинурия',['Сохранный барьер','Повреждение барьера'],
    'Фенестрированный эндотелий, базальная мембрана и щелевые диафрагмы между ножками подоцитов вместе ограничивают поступление альбумина в фильтрат. Вода и малые растворённые вещества проходят.',
    'При поражении фильтрационной стенки, например сглаживании ножек подоцитов и нарушении щелевых диафрагм, растёт проницаемость для белков. Альбумин появляется в фильтрате.',
    [[P.orange,'Альбумин'],[P.teal,'Вода и малые вещества'],[P.red,'Эндотелий'],[P.blue,'Базальная мембрана'],[P.violet,'Подоциты']],
    phase(renalBarrier(false)+[102,147,192].map(x=>protein(x,75,7)).join(''),renalBarrier(true)+[102,147,192].map(x=>protein(x,75,7)).join('')+flow(protein(131,85,7),0,137,-.5)+protein(131,221,7)),
    ['https://www.ncbi.nlm.nih.gov/books/NBK554544/','StatPearls, Kidney and Glomerulus, рис. 2']);
  const dysmorphic=(x,y)=>circle(x,y,16,'#a64c63',P.red,2)+circle(x-3,y+1,7,'#6c3649')+circle(x+14,y-10,6,'#a64c63',P.red,1.5);
  const hematuria=clinicalScene('Гематурия. Два возможных источника',['Клубочковая','Урологическая'],'Деформированные эритроциты и особенно акантоциты поддерживают клубочковый источник. Эритроцитарные цилиндры формируются в канальцах.','При кровотечении из мочевых путей часто встречаются обычные эритроциты, иногда сгустки. Оценивают симптомы и факторы риска, поскольку признаки могут перекрываться.',[[P.red,'Эритроциты'],[P.orange,'Цилиндр']],rect(32,32,416,207,'#223247',P.border,21)+phase([ [101,86],[210,88],[367,82],[112,186],[377,185] ].map(([x,y])=>dysmorphic(x,y)).join('')+rect(183,139,112,48,'#99576a',P.orange,22)+[200,225,250,275].map(x=>rbc(x,163,9)).join(''),[[101,86],[210,88],[367,82],[112,186],[377,185],[230,166]].map(([x,y])=>rbc(x,y,15)).join('')+path('M291 122Q265 154 303 178Q334 193 352 160Q327 118 291 122Z',P.red,2,'#b45468'))+text(240,261,'Учебная стилизация осадка мочи',P.muted,14),[kdigoSource(),'KDIGO, оценка почечного поражения']);
  const casts=clinicalScene('Цилиндры мочевого осадка',['Эритроцитарный','Зернистый'],'Эритроциты внутри белкового слепка канальца указывают на гломерулярное кровотечение.','Крупные зернистые цилиндры и клетки канальцевого эпителия поддерживают острое канальцевое повреждение.',[[P.red,'Эритроциты'],[P.orange,'Зернистый материал']],rect(47,43,386,175,'#25354b',P.border,18)+phase(rect(93,92,294,74,'#835668',P.pink,32)+[130,178,225,272,320,350].map(x=>rbc(x,128,12)).join(''),rect(93,92,294,74,'#716052',P.orange,32)+Array.from({length:24},(_,i)=>circle(111+i%12*22,110+Math.floor(i/12)*30,4+i%3,'#b5906b')).join(''))+text(240,251,'Условное изображение цилиндров',P.muted,15),['https://kdigo.org/guidelines/acute-kidney-injury/','Диагностика повреждения почек']);
  const edemaBody=(type)=>{
    const cause={renal:'Задержка натрия и воды',protein:'Снижение альбумина',heart:'Венозный застой',liver:'Портальная гипертензия'}[type];
    if(type==='liver') return header(240,25,'Портальное давление и асцит')+
      path('M82 220Q42 150 56 65Q91 43 159 56Q203 73 203 139Q203 193 181 220Z',P.border,2,'#263448')+
      liver(130,100,1.02)+path('M130 155V126Q130 113 140 109',P.blue,7)+
      text(130,240,'Брюшная полость',P.muted,15)+
      phase(arrow(130,152,130,130,P.blue,2)+text(350,82,'Портальный кровоток',P.teal,15)+text(350,120,'Лимфатический отток',P.teal,15)+text(350,166,'Альбумин в норме',P.teal,15),
        [ [-39,-18],[-18,-23],[5,-15],[-38,6],[-15,8],[22,-7],[38,-14] ].map(([x,y])=>circle(130+x,100+y,4,'#c9866a','#e0aa88',1)).join('')+
        path('M130 155V126Q130 113 140 109',P.orange,11)+arrow(130,152,130,132,P.ink,2)+
        path('M70 181Q91 169 111 180T154 180T188 181L181 218H82Z',P.blue,2,'#4c8db6')+
        text(350,68,'Портальное давление ↑',P.orange,15)+text(350,102,'Задержка Na⁺ и воды',P.orange,15)+
        text(350,136,'Альбумин ↓',P.orange,15)+arrow(206,184,257,184,P.blue)+text(350,189,'Асцит',P.blue,17));
    const organ=type==='renal'?kidney(103,83,.57):type==='protein'?tuft(103,83,.72):type==='heart'?heart(103,88,.8):liver(103,85,.86);
    const label={renal:'Почка',protein:'Клубочек',heart:'Сердце',liver:'Печень'}[type];
    return header(240,25,cause)+organ+text(103,145,label,P.muted,16)+arrow(165,83,217,83,P.muted,2)+rect(221,51,233,63,P.blood,P.red,24,2)+rbc(244,81,9)+rbc(430,81,9)+text(337,44,'Капилляр',P.muted,14)+rect(221,134,233,91,'#29364a',P.border,12)+text(337,250,'Интерстициальная ткань',P.muted,14)+phase([275,330,385].map(x=>protein(x,82,5)).join('')+dots([[270,175],[368,182]],P.blue,5)+text(103,182,'Баланс',P.teal,17), (type==='protein'||type==='liver'?[295,385]:[265,310,355,400]).map(x=>protein(x,82,5)).join('')+[270,330,390].map(x=>flow(circle(x,111,6,P.blue),0,73,-x/70)).join('')+dots([[241,161],[271,192],[310,165],[348,189],[388,158],[430,186]],P.blue,8)+text(103,181,type==='renal'?'Натрий ↑':type==='protein'?'Альбумин ↓':type==='heart'?'Давление ↑':'Давление ↑',P.orange,16)+text(337,216,'Растёт объём жидкости',P.blue,13));
  };
  const edemaSources=['https://kdigo.org/guidelines/gd/','KDIGO, нефротический синдром'];
  const edemaRenal=clinicalScene('Нефритические отёки',['Баланс жидкости','Задержка натрия'],'При нормальном балансе натрия объём жидкости регулируется почками.','При активном нефрите задержка натрия и воды увеличивает внеклеточный объём и способствует выходу жидкости в ткани.',[[P.blue,'Жидкость'],[P.orange,'Альбумин']],edemaBody('renal'),edemaSources);
  const edemaProtein=clinicalScene('Нефротические отёки',['Нормальный альбумин','Гипоальбуминемия'],'Альбумин и сосудистый барьер участвуют в удержании жидкости в русле.','При потерях альбумина падает онкотическое давление. Задержка натрия может быть первичной либо вторичной, поэтому эффективный сосудистый объём различается.',[[P.blue,'Жидкость'],[P.orange,'Альбумин']],edemaBody('protein'),edemaSources);
  const edemaHeart=clinicalScene('Сердечные отёки',['Баланс','Венозный застой'],'При нормальном венозном давлении фильтрация жидкости из капилляров компенсируется лимфатическим оттоком.','При венозном застое повышено гидростатическое давление. Избыток фильтрации и сопутствующая задержка натрия приводят к отёкам.',[[P.blue,'Жидкость'],[P.orange,'Альбумин']],edemaBody('heart'),['https://cr.minzdrav.gov.ru/preview-cr/156_2','КР РФ, сердечная недостаточность']);
  const edemaLiver=clinicalScene('Отёки и асцит при циррозе',['Баланс','Декомпенсация'],'В норме печень синтезирует альбумин, а портальный кровоток сохраняется.','Портальная гипертензия, спланхническая вазодилатация, задержка натрия и снижение альбумина способствуют асциту и отёкам.',[[P.blue,'Жидкость'],[P.orange,'Альбумин']],edemaBody('liver'),['https://cr.minzdrav.gov.ru/view-cr/715_2/','КР РФ, цирроз печени']);
  const akiBody=(type)=>header(240,25,'Почка и мочевые пути')+
    path('M375 102H291Q262 102 240 126',P.red,10)+path('M375 120H291Q263 120 237 135',P.blue,8)+
    text(375,91,'Артерия',P.red,14)+text(375,142,'Вена',P.blue,14)+
    phase(kidney(211,130,1.1)+arrow(355,102,277,102,P.ink,2)+flow(circle(257,184,4,'#fff4be'),-2,33,-.1)+text(335,225,'Отток мочи',P.orange,15),
      kidney(211,130,1.1,type==='post')+
      (type==='pre'?arrow(355,102,277,102,P.muted,2)+text(350,170,'Кровоток ↓',P.orange,15):
       type==='intrinsic'?pulse(path('M185 94Q165 129 179 158M199 87L216 110',P.orange,5))+text(83,130,'Повреждение',P.orange,15):
       circle(255,215,7,'#c17e52','#ffd5a1',2)+text(350,216,'Препятствие',P.orange,15)+text(78,124,'Расширенные',P.blue,14)+text(78,141,'чашечки',P.blue,14)+path('M132 133H175L185 130',P.blue,1.5)));
  const akiSource=['https://kdigo.org/guidelines/acute-kidney-injury/','KDIGO, острое повреждение почек'];
  const akiPre=clinicalScene('Преренальное повреждение',['Перфузия','Гипоперфузия'],'Почка получает достаточный кровоток для фильтрации.','Кровопотеря, гиповолемия или снижение эффективной перфузии уменьшают фильтрацию. Длительная ишемия может повредить канальцы.',[[P.red,'Артерия'],[P.orange,'Мочевые пути']],akiBody('pre'),akiSource);
  const akiIntrinsic=clinicalScene('Ренальное повреждение',['Сохранная ткань','Повреждение ткани'],'Функционирующие клубочки и канальцы обеспечивают образование и модификацию фильтрата.','Ишемическое, токсическое, воспалительное или сосудистое поражение повреждает паренхиму, нарушая фильтрацию и функцию канальцев.',[[P.pink,'Паренхима'],[P.orange,'Зона повреждения']],akiBody('intrinsic'),akiSource);
  const akiPost=clinicalScene('Постренальное повреждение',['Свободный отток','Обструкция'],'Моча оттекает по мочевым путям.','Препятствие в мочевых путях увеличивает давление выше обструкции. Клинически значимое снижение функции характерно для двусторонней обструкции или единственной функционирующей почки.',[[P.orange,'Мочевые пути'],[P.blue,'Застой жидкости']],akiBody('post'),akiSource);

  const renalStructure=clinicalScene('Почка в продольном разрезе',['Строение','Путь мочи'],
    'Почечная кора окружает мозговое вещество и продолжается между пирамидами в виде почечных столбов. Широкое основание каждой пирамиды обращено к коре, вершина (сосочек) — в малую чашечку.',
    'Моча из собирательных протоков выходит через сосочек в малую чашечку, затем в большую чашечку, лоханку и мочеточник. На разрезе видна только часть пирамид.',
    [['#edafa6','Кора и столбы'],['#a74d6c','Мозговые пирамиды'],['#f8d69c','Чашечно-лоханочная система']],
    kidney(240,126,1.1)+
    path('M118 55L174 55L205 48',P.muted,1.5)+text(78,59,'Кора',P.ink,15)+
    path('M118 95L170 95L199 85',P.muted,1.5)+text(67,99,'Пирамида',P.ink,15)+
    path('M118 147H165L182 123',P.muted,1.5)+text(60,151,'Столб',P.ink,15)+
    path('M226 97L307 62H322',P.muted,1.5)+text(394,66,'Малая чашечка',P.ink,15)+
    path('M251 111L313 104H322',P.muted,1.5)+text(398,108,'Большая чашечка',P.ink,14)+
    path('M269 134L315 150H322',P.muted,1.5)+text(389,154,'Лоханка',P.ink,15)+
    path('M285 197L316 212H322',P.muted,1.5)+text(391,216,'Мочеточник',P.ink,15)+
    phase('',path('M237 58L237 89Q239 101 252 110Q258 121 263 134Q270 147 285 159L284 217','#fff4be',3.2,'none','class="rx-urine-path" pathLength="100"')),
    ['https://openstax.org/books/anatomy-and-physiology-2e/pages/25-3-gross-anatomy-of-the-kidney','OpenStax, анатомия почки, рис. 25.8']);
  const mechanisms = {renalStructure, amyloidAA, amyloidAL, colchicine, nephronLoss, renalAnemia, mineralBone, hyperK, dialysis, crescent, ifLinear, ifGranular, ifPauci, plasmaExchange, proteinuria, hematuria, casts, edemaRenal, edemaProtein, edemaHeart, edemaLiver, akiPre, akiIntrinsic, akiPost, loop, thiazide, sglt, arb, amlodipine, albumin, steroid, finerenone, calcineurin, mmf, azathioprine, cyclophosphamide, enoxaparin, factorXa, amoxicillin, clavulanate, daratumumab, bortezomib};

function atlas(){
  const ink='#f2f7ff',ice='#89d7ff',mint='#63e6d1',gold='#ffd082',red='#ff8793',purple='#c1abff',dim='#adc3db',dark='#101e30';
  const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const g=(v,tr='',attrs='')=>`<g transform="${tr}" ${attrs}>${v}</g>`;
  const at=(x,y,v,r=0,s=1)=>g(v,`translate(${x} ${y}) rotate(${r}) scale(${s})`);
  const p=(d,f='none',s='none',w=1,a='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`;
  const line=(d,s,w=2,a='')=>p(d,'none',s,w,a);
  const el=(x,y,rx,ry,c,s='none',w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
  const dot=(x,y,r,c,s,w)=>el(x,y,r,r,c,s,w);
  const tx=(x,y,t,c=ink,a='middle',sz=16)=>`<text x="${x}" y="${y}" font-size="${sz}" font-weight="600" fill="${c}" text-anchor="${a}">${t}</text>`;
  const color=id=>`url(#az-${id})`;
  const gradient=(id,arr,rad=false)=>`<${rad?'radialGradient':'linearGradient'} id="az-${id}" ${rad?'cx=".4" cy=".35" r=".7"':'x2="0%" y2="100%"'}>${arr.map((c,i)=>`<stop offset="${i/(arr.length-1)}" stop-color="${c}"/>`).join('')}</${rad?'radialGradient':'linearGradient'}>`;
  const defs='<defs>'+gradient('bg',['#203750','#0e1c2e'],true)+gradient('cortex',['#ffbd99','#f28c7f','#b34c63'],true)+gradient('medulla',['#e87983','#b73e57','#6c2546'])+gradient('cell',['#7761a4','#493872'])+gradient('blood',['#ffaba3','#eb545e','#9a2246'],true)+gradient('lumen',['#285570','#10304c'])+gradient('rose',['#692d46','#311f37'])+gradient('halo',['#ffe69f','#ee8642'])+gradient('lens',['#314b60','#142a3b'],true)+'</defs>';
  const bg=h=>defs+`<rect width="480" height="${h}" fill="${color('bg')}"/>`+g(rep(20,i=>rep(14,j=>dot(i*25,j*25,.8,'#94b8cc'))),'','opacity=".095"');
  const lead=(x,y,b,ty,t,c=ink)=>line(`M${x} ${y} L${b-20} ${ty-5} h12`,dim,1.25)+dot(x,y,3.2,c,dark,1)+tx(b,ty,t,c,'start');
  const dash=(d,c,w=3,s=2.3,o=0)=>line(d,c,w,`class="az-stream" pathLength="100" stroke-dasharray="11 14" style="--secs:${s}s;animation-delay:-${o}s"`);
  const arrow=(x,y,r=0,c=ink,size=1)=>at(x,y,p('M-8 -5L1 0L-8 5L-5 0Z',c,c,1),r,size);
  const stripe=(t,c=mint,y=320)=>line(`M18 ${y-23}H462`,'#34516a',1)+tx(240,y+2,t,c,'middle',16);
  const bloodCell=(x,y,r=0,s=1)=>at(x,y,el(0,0,15,10,color('blood'),'#ff9b96',1.2)+el(0,0,8,4.7,'#a93150')+line('M-11 -3Q-6 -9 5 -7','#ffcab5',1.4),r,s);
  const albuminArt=(x,y,s=1)=>at(x,y,p('M-7 0Q-7 -7 -1 -5Q6 -10 8 -2Q10 5 4 5Q2 9 -3 5Q-10 6 -7 0Z',color('halo'),'#ffe3a2',1)+line('M-4 -1Q0 -5 3 -2','#fff1c8',1.3),-20,s);
  const movement=(art,dx,dy,i=0,t=3)=>`<g class="az-drift" style="--mx:${dx}px;--my:${dy}px;--secs:${t}s;animation-delay:-${i}s">${art}</g>`;
  const wave=(art)=>g(art,'','class="az-wave"');
  const src=(id,title)=>['https://pmc.ncbi.nlm.nih.gov/articles/PMC'+id+'/',title];
  const book=['https://www.ncbi.nlm.nih.gov/books/NBK482385/','Анатомия почки и собирательной системы · StatPearls'];
  const atlasScene=(title,labels,before,after,legend,b,a,source,height=340)=>({title,labels,before,after,legend,body:bg(height)+phase(b,a),height,source,atlas:true});
  // Longitudinal section. Each fan converges towards a distinct papilla.
  function renal(flow,blocked=false){
    const outline='M223 117C254 80 228 24 171 18C87 6 27 70 27 164C27 266 84 328 165 309C216 297 236 248 211 220C193 200 171 207 174 169C177 137 204 141 223 117Z';
    const pyramids=[
      [126,44,184,47,160,103,179,125],[82,73,118,48,135,114,160,133],
      [56,126,77,82,117,138,150,149],[52,188,54,139,110,163,148,165],
      [68,243,54,201,114,191,148,183],[107,279,75,252,131,216,157,196],
      [170,282,119,283,161,231,173,208],[206,57,222,93,181,114,182,132]
    ];
    let art=p(outline,color('cortex'),'#ffb4a3',3)+g(p(outline,'none','#ffdfb8',5),'translate(6 7) scale(.946)','opacity=".52"')+
       g(p(outline,'none','#9e3758',7,'stroke-dasharray="1 4"'),'translate(10 13) scale(.90)','opacity=".46"')+
       p('M192 116Q141 87 117 131Q92 181 137 230Q172 259 198 215L219 157Z','#ffc98f');
    const trunk='M189 151 C199 152 215 160 226 179 Q247 197 243 231 L244 292';
    const pelvis=blocked?'M151 123Q178 102 204 133 Q238 152 241 188L221 195Q208 180 170 202Q121 214 126 163Z':'M162 139 Q181 129 199 148Q225 162 231 181L221 189Q211 174 193 181Q152 207 158 170Z';
    let branches='',rays='',streams='',branchFill='',cups='';
    const junctions=[[166,133],[143,163],[157,199]];
    for (const [x,y] of junctions){
      const route=`M${x} ${y}Q168 163 186 164`;
      branches+=line(route,'#a6534b',blocked?37:22);
      branchFill+=line(route,blocked?'#6ac9ed':'#ffe6a9',blocked?34:19);
    }
    pyramids.forEach(([ax,ay,bx,by,x,y,u,v],i)=>{
      const mx=(ax+bx)/2,my=(ay+by)/2,dx=mx-x,dy=my-y;
      const [jx,jy]=junctions[i<2||i===7?0:i<5?1:2];
      const d=`M${x} ${y} Q${u} ${v} ${jx} ${jy}`;
      const a=Math.atan2(-dy,-dx)*180/Math.PI;
      branches+=line(d,'#ae5c56',blocked?26:14);branchFill+=line(d,blocked?'#6ac9ed':'#ffe6a9',blocked?23:11);cups+=at(x,y,p('M-4 -12Q15 -11 15 0Q15 11 -4 12Q6 0 -4 -12Z',blocked?ice:'#fff0c4','#b97557',1.2),a,blocked?1.32:1);
      const apexX=blocked?x+dx*.13:x,apexY=blocked?y+dy*.13:y;
      rays+=p(`M${ax} ${ay} Q${mx+dx*.16} ${my+dy*.16} ${bx} ${by} Q${bx*.3+apexX*.7} ${by*.3+apexY*.7} ${apexX} ${apexY} Q${ax*.32+apexX*.68} ${ay*.32+apexY*.68} ${ax} ${ay}`,color('medulla'),'#8b334d',1.7)
        +rep(7,j=>{let k=(j+1)/8;return line(`M${ax+(bx-ax)*k} ${ay+(by-ay)*k} L${apexX*.9+mx*.1} ${apexY*.9+my*.1}`,'#ffb1a3',1,'opacity=".58"')});
      if(flow&&!blocked)streams+=dash(`M${mx} ${my}L${x} ${y} Q${u} ${v} ${jx} ${jy}Q168 163 181 164`,mint,2.4,3.7,i*.4);
    });
    art+=branches+branchFill+cups+rays+line(trunk,'#a6534b',16)+line(trunk,'#ffe9af',11)+p(pelvis,blocked?'#6ac9ed':'#ffe5a4')+line('M184 164Q206 152 228 183Q244 202 243 231',blocked?ice:'#fff5cc',blocked?16:6);
    if(blocked)art+=wave(el(243,235,17,19,'#ff995433','#ffc989',1))+p('M235 225L244 222L253 232L247 244L235 240L232 233Z','#d08a50','#ffdfa0',2)+line('M237 230L243 227L248 233',gold)+dash('M242 213Q242 156 165 156',ink,3,3)+arrow(164,156,180);
    else if(flow)art+=streams+line('M181 164Q206 152 228 183Q244 202 243 231L244 290','#148998',5)+dash('M181 164Q206 152 228 183Q244 202 243 231L244 290','#b6fff3',3.3,2.8)+arrow(244,297,90,mint,1.35);
    const notes=blocked?lead(139,163,295,65,'Чашечки',ice)+lead(195,165,295,120,'Лоханка',ice)+lead(243,197,295,180,'Давление ↑',gold)+lead(244,235,295,237,'Камень',gold)+lead(244,273,295,285,'Ниже блока',dim):
      lead(197,41,300,36,'Кора','#ffc3a5')+lead(155,72,300,76,'Пирамида','#ffb3ba')+lead(161,103,300,111,'Сосочек',ink)+
      lead(164,112,300,146,'Малая чашечка',gold)+lead(169,137,300,181,'Большая чашечка',gold)+lead(201,165,300,220,'Лоханка',gold)+lead(244,263,300,269,'Мочеточник',gold);
    return art+notes+(!flow?wave(dot(160,103,7,'none',ink,1.8)):'')+stripe(blocked?'Выше препятствия растёт давление':flow?'От сосочка через чашечки в лоханку':'Основание пирамиды обращено к коре',blocked?gold:mint,347);
  }
  const output={};
  output.renalStructure=atlasScene('Как моча покидает почку',['Разрез почки','Путь мочи'],'Между пирамидами проходят столбы коркового вещества. Вершина каждой пирамиды образует сосочек, который выступает в малую чашечку.','Собирательные трубочки сходятся к сосочку. Из его протоков моча поступает в малую чашечку, затем в большую чашечку, лоханку и мочеточник.',[['#ffac92','Кора'],['#cd526a','Мозговое вещество'],[gold,'Чашечки и лоханка'],[mint,'Ток мочи']],renal(false),renal(true),book,365);
  output.akiPost=atlasScene('Обструкция мочеточника',['Свободный отток','Камень в мочеточнике'],'Моча из нескольких малых чашечек собирается в большую чашечку. Из лоханки она свободно оттекает по мочеточнику.','При перекрытии мочеточника давление передаётся вверх по канальцам и противодействует фильтрации. Чашечки и лоханка могут расшириться. Для выраженного снижения общей функции особенно важна двусторонняя обструкция или блок единственной работающей почки.',[[mint,'Отток мочи'],[ice,'Расширение полостей'],[gold,'Место блока']],renal(true),renal(true,true),src(9269622,'Механизм обструкции мочевых путей · 2022'),365);

  function vessel(d,w,speed=3){
    return line(d,'#782841',w+5)+line(d,'#ff9695',w+2)+line(d,'#ce405d',w-3)+line(d,'#f46370',w*.45)+dash(d,'#ffc4ac',Math.max(1.7,w*.14),speed);
  }
  function tuftArt(){
    const paths=[
      'M143 131C166 129 145 68 202 72S244 133 219 125S183 73 238 68S317 124 282 132S239 89 286 97Q335 104 318 155',
      'M146 186Q173 175 177 208C184 260 254 234 235 198S180 190 210 222S306 242 281 197S243 210 277 213S338 178 318 155',
      'M155 132C181 79 223 97 202 143S165 161 164 138S213 102 241 140S223 195 203 180S190 128 245 125S307 144 290 174S246 186 256 159Q274 129 318 155',
      'M143 131C170 129 185 190 146 186M146 186Q180 194 204 178M225 122L241 140M253 171Q236 195 263 212M307 110Q330 152 307 178'
    ];
    return paths.map((d,i)=>vessel(d,i===3?10:17,5+i)).join('')+
      [[198,73,-9],[267,76,27],[293,148,65],[191,231,31],[227,182,-8],[165,133,90],[281,211,-37],[230,128,56]].map(([x,y,r])=>bloodCell(x,y,r,.49)).join('');
  }
  function corpuscle(cres,after){
    const compressed=cres&&after;
    let art=p('M126 124C151 -32 361 0 367 136L425 136V183H365C345 319 150 322 126 197Z',color('lumen'))+
      line('M123 120C165 -12 343 1 365 136H431 M123 198C158 315 337 319 365 182H431',ice,6)+
      line('M132 118C168 -1 337 12 358 143H431 M132 201C163 304 328 310 358 175H431','#5493b8',1.8);
    if(compressed){
      const shape='M168 66C236 -7 355 63 354 151C354 248 251 294 175 251C300 247 305 80 168 66Z';
      art+=p(shape,'#8e5348',gold,2)+rep(3,j=>rep(10,i=>{
        let a=-1.85+i*.40,r=104-Math.sin(i*.35)*j*22;
        return at(241+Math.cos(a)*r,155+Math.sin(a)*r,el(0,0,10,7,'#db9574','#ffcb92',.9)+el(0,0,5,4,'#673c67'),a*57+90);
      }))+wave(rep(8,i=>line(`M${248+i*3} ${89+i*9} l22 14 -14 10 18 12`,gold,1.3)));
    }
    art+=vessel('M24 120H100Q130 120 153 133',29)+vessel('M153 184Q130 197 99 197H24',cres?20:after?29:13)+
      arrow(90,120,0,ink,1.45)+arrow(52,197,180,ink,1.22)+
      g(tuftArt(),compressed?'translate(52 43) scale(.66 .72)':'translate(0 0)')+
      tx(14,79,'Приносящая',red,'start',15)+tx(14,96,'артериола',red,'start',15)+tx(14,239,'Выносящая',!cres&&after?mint:red,'start',15)+tx(14,257,'артериола',!cres&&after?mint:red,'start',15)+
      tx(414,208,'Фильтрат',ice,'middle',15)+dash('M369 159H443',ice,3,compressed?7:2)+arrow(447,159,0,ice);
    if(!compressed)art+=rep(4,i=>{const x=200+i*27;return dash(`M${x} 241Q${x+16} 258 ${x+31} 246`,ice,1.9,3,i*.4)});
    if(cres){
      art+=lead(compressed?314:340,compressed?103:119,362,49,compressed?'Клеточное':'Мочевое',compressed?gold:ice)+tx(362,68,compressed?'полулуние':'пространство',compressed?gold:ice,'start',15);
      if(compressed) art+=wave(arrow(270,150,180,gold,1.7)+arrow(255,111,205,gold,1.7)+arrow(256,196,155,gold,1.7));
      return art+stripe(after?'Полулуние сдавливает капиллярный пучок':'Капилляры окружены мочевым пространством',after?gold:ice,314);
    }
    art+=lead(278,84,358,37,'Давление',after?mint:gold)+tx(358,57,after?'снизилось':'повышено',after?mint:gold,'start',15)+
      rep(after?1:4,i=>movement(albuminArt(333+i*6,151+i*5,.7),95,0,.8*i+.7,3.8))+albuminArt(396,159,.78)+
      (after?wave(arrow(89,171,-90,mint)+arrow(89,220,90,mint)):arrow(96,180,90,gold)+arrow(96,213,-90,gold));
    return art+stripe(after?'Отток крови облегчается • Потеря белка ↓':'Сужение на выходе • Давление в клубочке ↑',after?mint:gold,314);
  }
  output.arb=atlasScene('Лозартан и давление в клубочке',['До блокады','На фоне лозартана'],'Ангиотензин II сужает выносящую артериолу. При клубочковой гипертензии сопротивление на выходе поддерживает высокое давление в капиллярах и усиливает утечку альбумина.','Лозартан блокирует рецепторы ангиотензина II первого типа. Выносящая артериола расширяется, давление и потеря альбумина обычно снижаются. Если приток крови уже резко снижен, фильтрация может заметно упасть.',[[red,'Кровоток'],[ice,'Фильтрат'],[gold,'Альбумин']],corpuscle(false,false),corpuscle(false,true),src(2064942,'Гемодинамика и прогрессирование болезни почек · 2007'),335);
  output.crescent=atlasScene('Как образуется полулуние',['Целый клубочек','Клеточное полулуние'],'Между стенкой капсулы Боумена и капиллярным пучком остаётся пространство. В него поступает фильтрат, который затем уходит в проксимальный каналец.','При тяжёлом повреждении капилляров в мочевое пространство выходит фибриноген и образуется фибрин. Размножаются париетальные клетки капсулы, накапливаются макрофаги. Растущее полулуние сдавливает пучок, фильтрация снижается.',[[red,'Капилляры'],[ice,'Капсула Боумена'],[gold,'Фибрин и клетки']],corpuscle(true,false),corpuscle(true,true),src(6063495,'Механизмы формирования полулуний · 2018'),335);
  function wall(loss){
    const bgBlood=p('M0 0H480V103H0Z',color('rose'))+tx(17,29,'Кровь',red,'start',17)+p('M0 160H480V282H0Z',color('lumen'));
    const moving=bloodCell(46,62,-21)+bloodCell(213,33,23,1.12)+bloodCell(403,60,-14,1.5)+movement(bloodCell(90,41,20,.87),85,0,2,5)+
      rep(6,i=>albuminArt(29+47*i,81-(i%3)*10,.82))+dash('M320 27H452',red,2.4,3)+arrow(457,27,0,red);
    const layers=rep(7,i=>at(1+i*40,105,p('M0 13Q-2 2 6 1Q15 -4 23 0Q35 1 32 13Z','#cd6173','#ff9b96',1.4)+
      rep(7,j=>line(`M${j*4+3} 1l${2-(j%3)*2} -7`,'#ffb4a1',1.1))))+
      p('M0 120H280V149H0Z','#3c88a5',ice,2)+rep(19,i=>line(`M${i*14} 124l13 20M${i*14} 144l13 -20`,'#a9eeff',.85))+
      rep(loss?3:7,i=>{let w=loss?[80,120,80][i]:40;return at((loss?[0,80,200][i]:i*w)+1,151,p(`M1 0 H${w-10}Q${w-5} 23 ${w*.52} 23L${w*.52} 41H${w*.32}V23Q-2 21 1 0Z`,color('cell'),purple,1.5)+
      (!loss&&i<6?line('M31 7h10',ink,2.5):''))})+
      rep(3,i=>at([37,137,237][i],204,g(p('M-65 -13Q-22 -15 -19 -23Q3 -34 26 -20Q42 -13 64 -13L64 -4Q24 -2 17 10Q-10 27 -32 3L-65 -4Z',color('cell'),purple,1.4),i===1?'scale(.78 1)':'scale(.5 1)')+el(-2,-2,13,10,'#44306a',purple,1.2)));
    return bgBlood+moving+layers+
      rep(2,i=>{let x=77+i*120;return line(`M${x} 94V242`,'#2ea295',1.3)+dash(`M${x} 94V242`,mint,2.6,3,i*.7)+arrow(x,245,90,mint)})+
      (loss?rep(2,i=>movement(albuminArt(77+i*120,91,.58),0,164,1.4*i+.45,3.6)+albuminArt(101+i*119,243,.87)):
       rep(2,i=>arrow(76+120*i,62,-90,gold)))+
      lead(251,110,306,105,'Эндотелий','#ffabb0')+lead(247,133,306,138,'Базальная',ice)+tx(306,156,'мембрана',ice,'start')+
      lead(241,165,306,191,loss?'Сглаженные':'Ножки',purple)+tx(306,209,loss?'ножки':'подоцитов',purple,'start')+
      tx(306,259,'Фильтрат',ice,'start',17)+dash('M16 270H269',ice,2.7,4)+arrow(272,270,0,ice)+
      stripe(loss?'В фильтрат попадает больше альбумина':'Барьер удерживает почти весь альбумин',loss?gold:mint,316);
  }
  output.proteinuria=atlasScene('Почему в моче появляется белок',['Целый барьер','Повреждение подоцитов'],'Фильтрация идёт сверху вниз. Вода проходит через поры эндотелия, базальную мембрану и щели между ножками подоцитов. Гликокаликс эндотелия и другие слои барьера вместе ограничивают переход альбумина.','В этом примере ножки подоцитов уплощаются, работа щелевых диафрагм нарушается. В фильтрат поступает больше альбумина, чем проксимальный каналец успевает вернуть. Возникает альбуминурия.',[[red,'Эритроциты'],[gold,'Альбумин'],[mint,'Путь воды']],wall(false),wall(true),src(6115656,'Клубочковый фильтрационный барьер · 2018'),336);

  function tubule(key,block){
    const proximal=key==='sglt',ascending=key==='loop';
    const region=proximal?'Проксимальный':ascending?'Восходящий':'Дистальный';
    const target=proximal?'SGLT2':ascending?'NKCC2':'NCC';
    const parts=[
      'M73 87C103 91 89 49 116 58S114 102 101 105S64 96 60 124S94 133 84 162',
      'M84 162V254Q84 282 109 268Q115 264 115 250V204',
      'M115 204V147Q115 123 82 110Q65 103 64 77',
      'M64 77Q60 33 91 38C114 40 95 19 124 25S134 80 166 82',
      'M166 23V275'];
    const k=proximal?0:ascending?2:3;
    let art=tx(19,311,region,ice,'start',15)+tx(19,329,ascending?'отдел петли':'каналец',ice,'start',15)+
      line('M12 164H181','#58738c',1,'stroke-dasharray="3 5"')+
      line('M12 59Q27 57 42 79M9 99Q28 100 44 79',red,6)+dot(49,83,23,'#442d46',ice,2)+g(tuftArt(),'translate(3 54) scale(.19 .19)')+
      parts.map(d=>line(d,'#577393',10)+line(d,'#99bed5',4)).join('')+line(parts[k],mint,12)+line(parts[k],'#196869',6)+dash(parts[k],'#d2fff5',2,3.8)+
      arrow(166,284,90,ice,1.3)+line('M190 13V285','#47637d',1,'stroke-dasharray="3 5"')+
      p('M200 45H480V146H200Z',color('lumen'))+tx(338,31,'Просвет канальца',ice)+
      p('M200 149H480V276H200Z','#273c57')+el(433,247,26,18,color('cell'),purple)+el(438,244,9,6,'#5e4d8c')+
      line('M200 145H473M200 152H473',ice,2)+
      rep(30,i=>i>10&&i<18?'':dot(203+i*9.2,145,2.1,ice)+dot(203+i*9.2,152,2.1,ice))+
      at(330,148,p('M-29 -22Q-7 -26 -7 -12V14Q-7 26 -29 21L-32 6V-12Z M29 -22Q7 -26 7 -12V14Q7 26 29 21L32 6V-12Z',block?'#854657':'#277477',block?red:mint,2))+
      tx(289,199,target,block?red:mint,'end',16)+line('M275 184L300 165',dim,1.2)+
      tx(214,261,'Клетка канальца',dim,'start',15);
    const ions=proximal?[['Na⁺',ice],['Глюкоза',gold]]:ascending?[['Na⁺',ice],['K⁺',gold],['2Cl⁻',purple]]:[['Na⁺',ice],['Cl⁻',purple]];
    const start=ions.length===3?258:281;
    art+=ions.map(([v,c],i)=>{let x=start+(ions.length===3?70:98)*i;return el(x,79,v==='Глюкоза'?48:26,18,dark,c,1.6)+tx(x,84,v,c,'middle',15)}).join('');
    if(block)art+=wave(at(330,146,dot(0,0,18,'#763046',red,2)+line('M-8 -8L8 8M-8 8L8 -8',ink,3.4)))+line('M218 111H458',mint,2.6)+arrow(460,111,0,mint,1.3)+
      ions.map(([,c],i)=>movement(dot(222,111,5,c,dark),225,0,i*.47+.4,3.2)).join('')+
      tx(341,222,'Перенос снижен',red)+tx(335,307,proximal?'Больше глюкозы':'Больше натрия',mint)+tx(335,327,'остаётся в просвете',mint);
    else art+=line('M330 104V226',mint,2)+arrow(330,229,90,mint,1.2)+
      ions.map(([,c],i)=>movement(dot(330,100,5,c,dark),0,123,i*.67+.3,3)).join('')+
      tx(335,307,'Перенос из просвета',mint)+tx(335,327,'в клетку',mint);
    return art;
  }
  const salt=src(10823342,'Котранспортёры и мишени диуретиков · 2023, онлайн');
  const na=[ice,'Натрий'],cl=[purple,'Хлорид'],segment=[mint,'Место действия'];
  output.sglt=atlasScene('Дапаглифлозин и эмпаглифлозин',['Реабсорбция','Блокада переносчика'],'В проксимальном канальце натрий-глюкозный котранспортёр 2-го типа (SGLT2, sodium–glucose cotransporter 2) переносит натрий и глюкозу из просвета в клетку. При диабетической гиперфильтрации до плотного пятна доходит меньше соли.','Препарат тормозит совместный перенос. Часть глюкозы выводится с мочой. Больше хлорида натрия достигает плотного пятна. При диабетической гиперфильтрации приносящая артериола может в ответ сузиться, снижая давление в клубочке.',[segment,na,[gold,'Глюкоза']],tubule('sglt',false),tubule('sglt',true),src(8017904,'Канальцево-клубочковая обратная связь · 2021'),350);
  output.loop=atlasScene('Фуросемид и петля Генле',['Реабсорбция','Фуросемид'],'В толстом восходящем отделе петли Генле один переносчик захватывает один ион натрия, один ион калия и два иона хлорида (NKCC2, sodium–potassium–2 chloride cotransporter 2). Вода через этот отдел почти не проходит.','Фуросемид блокирует переносчик со стороны просвета. Больше соли остаётся в канальце. Осмотический градиент в мозговом веществе ослабевает, поэтому почке труднее концентрировать мочу и выведение воды растёт.',[segment,na,[gold,'Калий'],cl],tubule('loop',false),tubule('loop',true),salt,350);
  output.thiazide=atlasScene('Индапамид и гидрохлоротиазид',['Реабсорбция','Блокада переносчика'],'В дистальном извитом канальце натрий-хлоридный котранспортёр (NCC, sodium–chloride cotransporter) возвращает натрий и хлорид из просвета в эпителиальную клетку.','При блокаде натрий-хлоридного котранспортёра меньше соли возвращается в кровь. Больше натрия поступает в собирательные трубочки, где его реабсорбция может усилить секрецию калия. С мочой выводится больше соли и воды.',[segment,na,cl],tubule('thiazide',false),tubule('thiazide',true),salt,350);
  function fibre(uf){
    const solute=(x,y)=>at(x,y,p('M-5 0L-2 -5H3L6 0L3 5H-2Z','#c3ffaa','#4b8e4a',1));
    const drop=(x,y)=>at(x,y,p('M0 -8C-16 10 16 10 0 -8Z',ice,'#bdfaff'));
    return tx(20,29,'Кровь внутри волокна',red,'start')+
      p('M0 43H480V148H0Z',color('rose'))+line('M13 57H462','#f6a4ab',1.8)+dash('M13 57H462',ink,3,5)+arrow(467,57,0,ink)+
      rep(5,i=>movement(bloodCell(-12,85+i%2*21,(i-2)*14),520,0,i*1.83+.3,9))+
      rep(3,i=>albuminArt(53+75*i,132,.72))+
      rep(9,i=>solute(17+i*24,71+(i*29)%44))+
      p('M0 148H480V177H0Z','#93acb6')+rep(16,i=>line(`M${i*30} 149v28`,dark,10))+
      p('M0 177H480V251H0Z',color('lumen'))+
      rep(5,i=>solute(33+i*31,190+(i*23)%32))+
      rep(4,i=>{let x=240+i*60;return line(`M${x} 125v86`,uf?ice:'#c3ffaa',1.8)+arrow(x,213,90,uf?ice:'#c3ffaa')+movement((uf?drop:solute)(x,116),0,96,.8*i+.3,3)})+
      line('M463 232H18',ice,1.8)+dash('M463 232H18',ink,3,5)+arrow(15,232,180,ink)+
      tx(20,274,'Диализат',ice,'start')+tx(458,274,'Свежий раствор',dim,'end',15)+
      (uf?tx(456,28,'Перепад давления',ice,'end',14):tx(457,29,'Меньше мочевины','#c3ffaa','end',14))+
      stripe(uf?'Вода • Перепад давления через мембрану':'Мочевина • Разница концентраций',uf?ice:'#c3ffaa',319);
  }
  output.dialysis=atlasScene('Как работает гемодиализ',['Диффузия','Ультрафильтрация'],'Кровь и диализный раствор движутся навстречу друг другу по разные стороны мембраны. Мочевины в крови больше, поэтому она переходит в диализат. Встречный ток поддерживает разницу концентраций.','Аппарат создаёт перепад давления через мембрану, чтобы удалить заданный объём воды. Клетки крови и большая часть альбумина остаются в волокне. Оба процесса идут одновременно, здесь они показаны по отдельности.',[[red,'Эритроциты'],['#95abb5','Мембрана'],[gold,'Альбумин'],['#b4e690','Мочевина'],[ice,'Вода']],fibre(false),fibre(true),['https://www.niddk.nih.gov/health-information/kidney-disease/kidney-failure/hemodialysis','Гемодиализ и устройство диализатора · Национальный институт диабета, болезней органов пищеварения и почек Соединённых Штатов Америки'],340);

  function field(cast,other){
    const lens=dot(168,155,132,'#0b1725','#58738c',1)+dot(168,155,125,color('lens'),'#7a9fb0',2)+
      rep(97,i=>{let a=i*2.39,r=120*Math.sqrt(i/97);return dot(168+r*Math.cos(a),155+r*Math.sin(a),.75+i%3*.4,'#a2cde435')});
    const disc=(x,y,r,s,acanth=false)=>at(x,y,dot(0,0,17,'#af5362','#ffb9a2',1.8)+dot(0,0,10,acanth?'#33465a':'#e9a29c','#eb887a',1.3)+line('M-12 0Q-10 -14 3 -12','#ffddbf',1.5)+(acanth?p('M-8 -14C-5 -18 -14 -21 -7 -26Q4 -31 2 -20L3 -16M15 -7Q22 -2 23 -10Q34 -14 30 -1Q27 4 17 2M-16 5Q-16 11 -23 10Q-31 16 -22 20Q-15 21 -10 14','#b95763','#ffbca4',1.8):''),r,s);
    let sample,labels;
    if(cast){
      const shape='M-86 -33Q-47 -30 -12 -33T84 -32C113 -30 107 34 85 34 Q25 31 5 35T-87 33C-111 31 -109 -32 -86 -33Z';
      sample=at(166,154,p(shape,other?'#775135':'#783f54',other?gold:'#f4bca7',2)+
        (other?rep(190,i=>dot(-91+(i*73)%182,-26+(i*41)%54,1.1+i%4,['#b57537','#f9d590','#c79964','#55302c'][i%4])):rep(12,i=>disc(-78+i%6*31+(i>5?5:0),i>5?14:-13,i*18,.73)))+line('M-88 -27Q-40 -22 78 -27','#ffe1b4',1.3),-24)+
        (other?at(183,231,el(0,0,24,17,'#a08562','#edbc87',1.7)+el(-5,0,10,9,'#694565',purple),14):disc(133,79,15,.8));
      labels=lead(228,117,317,90,other?'Зёрна':'Эритроциты',other?gold:red)+lead(214,165,317,170,'Белковая',dim)+tx(317,189,'матрица',dim,'start')+
        (other?lead(188,230,317,241,'Клетка',gold)+tx(317,260,'канальца',gold,'start'):'');
    }else{
      sample=[[112,84,42,.86],[197,69,56,.61],[239,113,0,1.05],[88,155,73,.68],[162,147,30,1.3],[240,198,13,.83],[159,229,70,1.06],[105,202,56,.69]].map(([x,y,r,s],i)=>disc(x,y,r,s,!other&&[0,2,4,6].includes(i))).join('');
      labels=lead(other?256:242,112,315,90,other?'Ровный край':'Акантоцит',red)+lead(other?162:197,other?146:161,315,180,other?'Просветление':'Выпячивание',gold)+tx(315,199,other?'в центре':'мембраны',gold,'start');
    }
    const note=cast?(other?'Зернистый цилиндр • Повреждение канальцев':'Эритроцитарный цилиндр • Почечный источник'):(other?'Преобладают однотипные эритроциты':'Видны кольцевидные клетки с пузырьками');
    return lens+sample+wave(dot(cast?225:242,cast?126:112,cast?24:32,'none',mint,2))+labels+stripe(note,mint,315);
  }
  const micro=src(11303840,'Диагностическая ценность микроскопии мочи · 2024');
  output.hematuria=atlasScene('Форма эритроцитов в моче',['Клубочковый источник','Мочевые пути'],'Акантоциты похожи на кольца с пузырьками на ободке. Такие изменённые эритроциты в моче поддерживают клубочковое происхождение крови. Особенно важна находка эритроцитарных цилиндров.','При кровотечении из мочевых путей эритроциты чаще сходны по размеру и форме. Этот признак сам по себе не исключает поражения клубочков. Учитывают белок в моче, цилиндры и клиническую картину.',[[mint,'Клетка для сравнения'],[red,'Эритроциты']],field(false,false),field(false,true),micro,335);
  output.casts=atlasScene('Что находится внутри цилиндра',['Эритроцитарный','Зернистый'],'Белковая матрица принимает форму канальца и захватывает эритроциты. Их расположение внутри слепка указывает на внутрипочечный источник крови, чаще на поражение клубочков.','Грубые бурые зёрна возникают при распаде клеток и белков. Такие цилиндры вместе с клетками канальцевого эпителия поддерживают диагноз острого канальцевого повреждения.',[[red,'Эритроциты'],[gold,'Клеточный детрит']],field(true,false),field(true,true),micro,335);

  // Anatomy and common visual vocabulary. Coordinates in a 480 x 320 viewBox.
  const cellArt=(x,y,r=45,c=purple)=>at(x,y,dot(0,0,r,color('cell'),c,2.4)+dot(-.25*r,r*.18,r*.42,'#392b5c',purple,1.3)+rep(9,i=>dot(Math.cos(i*.7)*r*.77,Math.sin(i*.7)*r*.77,2.4,c)));
  const stopMark=(x,y)=>at(x,y,wave(dot(0,0,15,'#63273d',red,2.2)+line('M-6 -6L6 6M6 -6L-6 6',ink,3.8)));
  const kidney=(x,y,r=1)=>at(x,y,p('M17 0C48 -17 32 -60 -7 -53C-53 -44 -55 46 -9 55C20 61 39 29 18 17Q5 9 17 0Z',color('cortex'),'#ffb39e',2)+
    p('M17 8L-11 -44L14 -44L8 -8L-28 -27L-34 -8L5 5L-35 5L-29 24L3 11L-15 40L3 44Z','#993858')+line('M2 -9L10 6L-9 3M5 18L10 6Q30 8 34 32V62',gold,4),0,r);
  const liver=(x,y)=>at(x,y,p('M-74 17C-76 -43 -28 -55 24 -35Q49 -25 78 -24Q77 3 19 10C-7 12 -23 47 -65 41Q-77 40 -74 17Z',color('medulla'),'#ff9997',2)+line('M16 -30Q1 -20 9 8','#ffca9d',2)+p('M-1 5Q-16 29 -6 33Q4 35 6 6Z','#97c293')+line('M7 17L15 34M13 26L26 12',mint,2));
  const fibrils=(x,y)=>at(x,y,rep(10,i=>at(0,i*4-18,line('M-38 0q8 -6 16 0t16 0t16 0t16 0t16 0',i%2?gold:'#fd9c65',2.4),i*37)));
  const helix=(x,y,cross=false)=>at(x,y,rep(15,i=>{let dx=17*Math.sin(i*.46);return line(`M${dx} ${i*6}h${-dx*2}`,dim,1.8)})+[-1,1].map(s=>line(`M0 0q${s*34} 20 0 42t0 42`,s>0?ice:mint,4)).join('')+(cross?wave(line('M-18 17L16 25M-16 63L16 54',red,6)):''));
  const signal=(x,y,end,c=mint)=>line(`M${x} ${y}H${end}`,c,1.8)+dash(`M${x} ${y}H${end}`,ink,2.6,4)+arrow(end,y,0,c,1.35);
  const immune=(x,y)=>at(x,y,rep(6,i=>at(0,0,antibody(0,-29,gold),i*60))+dot(0,0,17,'#8160ac',purple,2));
  const butt=(words,x,y,c=ink)=>words.split('/').map((s,i)=>tx(x,y+i*20,s,c,'middle',16)).join('');
  const panel=(name,labels,legend,draw,custom={})=>{
    const ref=mechanisms[name];
    output[name]={...ref,atlas:true,legend,labels:labels||ref.labels,body:bg(320)+phase(draw(false),draw(true)),height:320,...custom};
  };
  const pathArt=(type,after)=>{
    let art='',title='',subtitle='',res='',action='',paint=mint;
    if(type==='amyloidAA'||type==='amyloidAL'){
      const aa=type==='amyloidAA';
      title=aa?'Печень':'Клон плазмоцитов';subtitle=aa?'Белок острой фазы':'Лёгкие цепи';res=after?'Фибриллы':'Предшественник';
      action=after?'Отложения повреждают клубочковый фильтр':'Белок-предшественник поступает в кровь';
      art=(aa?liver(98,136):cellArt(70,124,37)+cellArt(128,154,31)+cellArt(125,94,22))+
        rep(3,i=>movement(aa?albuminArt(165,121+i*16):line(`M166 ${118+i*18}l5 -7 4 9 7 -6`,gold,3),110,0,i+.1,3.3))+
        g(tuftArt(),'translate(210 39) scale(.63)')+(after?wave(fibrils(357,129))+movement(albuminArt(411,160),27,45,.4):'');
    }else if(type==='nephronLoss'){
      title='Нефроны';subtitle=after?'Часть утрачена':'Общая нагрузка';res=after?'Гиперфильтрация':'Равная нагрузка';
      action=after?'В каждом уцелевшем нефроне нагрузка выше':'Фильтрация распределена между нефронами';
      art=rep(6,i=>{const x=49+(i%3)*51,y=i<3?90:163,scar=after&&[0,2,4].includes(i);return at(x,y,dot(0,0,18,scar?'#5e5374':'#3c2237',scar?dim:red,2)+line('M15 5q20 3 9 13t-5 23q-12 15 -14 -1V24',scar?dim:ice,3)+(scar?line('M-9 -9L9 9M-9 9L9 -9',dim,3):g(tuftArt(),'translate(-31 -22) scale(.14)')))})+
        g(tuftArt(),after?'translate(172 16) scale(.76)':'translate(218 51) scale(.54)')+wave(dot(350,132,after?82:61,'none',after?gold:ice,2));
    }else if(type==='renalAnemia'){
      title='Почка';subtitle='Эритропоэтин';res='Костный мозг';action=after?'Сигнал ослабевает • Эритроцитов меньше':'Эритропоэтин поддерживает кроветворение';
      art=kidney(95,131,1.14)+rep(after?1:4,i=>movement(dot(150,133,5,mint),136,0,i*.8,3.2))+el(351,133,77,64,color('rose'),red,2)+rep(after?3:12,i=>bloodCell(311+i%4*26,102+Math.floor(i/4)*30,21*i,.77));
    }else if(type==='mineralBone'){
      title='Почка';subtitle=after?'Кальцитриол ↓':'Кальцитриол';res='Костная ткань';action=after?'Фосфат задерживается • Паратгормон растёт':'Почки регулируют обмен кальция и фосфата';
      art=kidney(94,129)+rep(after?9:3,i=>dot(125+i%3*15,86+Math.floor(i/3)*17,5,gold))+at(345,124,p('M-24 -34Q-58 -46 -44 -64T0 -64Q25 -83 42 -66T24 -34V35Q62 44 43 65T0 64Q-33 86 -45 64T-24 35Z','#ad8267','#ffe1b4',3)+rep(after?5:12,i=>line(`M-19 ${i*(after?13:6)-36}l38 10`,'#ffdea6',3)))+signal(181,138,271,after?gold:mint);
    }else if(type==='hyperK'){
      title='Вне клетки';subtitle='Калий';res='В клетке';action=after?'Перенос в клетки временно снижает калий':'Избыток калия нарушает возбудимость сердца';
      art=el(344,130,86,74,color('cell'),purple,3)+rep(16,i=>{const inside=i<(after?13:5),n=inside?i:i-5;return dot((inside?303:41)+n%4*27,89+Math.floor(n/4)*27,7,gold,'#fff0c1',1.4)})+(after?signal(155,132,287)+movement(dot(158,132,6,gold),117,0,1.2):line('M177 137h17l8 -18 8 34 8 -66 12 50h10',red,3));
    }else if(type==='akiPre'){
      title='Приток крови';subtitle=after?'Перфузия ↓':'Перфузия';res='Фильтрация';action=after?'Снижение перфузии ограничивает фильтрацию':'Клубочек получает достаточный кровоток';
      art=vessel('M30 116H210Q242 116 279 119',after?14:35,after?10:4)+vessel('M279 162H161',17,4)+g(tuftArt(),'translate(165 4) scale(.82)')+rep(after?1:4,i=>movement(dot(375+i*12,186,4,ice),0,29,i*.5,2));
    }else if(type==='akiIntrinsic'){
      title='Эпителий';subtitle='Просвет канальца';res=after?'Слущивание':'Ток жидкости';action=after?'Слущенные клетки затрудняют ток фильтрата':'Щёточная кайма обращена в просвет';
      art=p('M20 88H460V181H20Z',color('lumen'))+rep(2,row=>rep(11,i=>{let bad=after&&i>5&&i<10;return at(40+i*40,75+row*115+(bad?(row?-1:1)*(16+i%3*10):0),rect(-18,-21,36,42,'#47688b',ice,8,1.5)+dot(0,-6,8,'#253655',purple)+(bad?'':rep(6,j=>line(`M${j*5-13} 22v8`,mint,2))),180*row+(bad?i*18:0))}))+signal(32,132,after?230:447,ice)+(after?wave(rep(14,i=>dot(285+i%6*16,116+i%4*11,5,gold))):'');
    }else if(type==='plasmaExchange'){
      title='Кровь';subtitle='Клетки крови';res=after?'Возврат клеток':'Плазма и клетки';action=after?'Удаляется плазма с циркулирующими антителами':'Антитела находятся в плазме';
      art=vessel('M24 113H451',47,4)+rep(5,i=>bloodCell(60+86*i,116,18))+rep(after?2:5,i=>antibody(89+80*i,99,gold))+(after?line('M204 138V201H290',gold,18)+dash('M204 138V201H290',ink,3)+arrow(295,201,0,ink)+antibody(323,201,gold):'');
    }
    return butt(title,111,33,ink)+butt(res,355,33,ink)+art+tx(240,253,subtitle,paint)+stripe(action,ice,296);
  };
  const visualKeys={
    amyloidAA:[[gold,'Сывороточный амилоид A'],[red,'Капилляры']],
    amyloidAL:[[gold,'Лёгкие цепи и фибриллы'],[purple,'Плазматические клетки']],
    nephronLoss:[[red,'Капилляры'],[dim,'Склерозированный клубочек']],
    renalAnemia:[[mint,'Эритропоэтин'],[red,'Эритроциты']],
    mineralBone:[[gold,'Фосфат'],['#edb68d','Кость']],
    hyperK:[[gold,'Калий'],[purple,'Клетка']],
    akiPre:[[red,'Артериолы'],[ice,'Фильтрат']],
    akiIntrinsic:[[mint,'Щёточная кайма'],[ice,'Фильтрат'],[gold,'Детрит']],
    plasmaExchange:[[red,'Эритроциты'],[gold,'Антитела и удаляемая плазма']]
  };
  Object.entries(visualKeys).forEach(([k,legend])=>panel(k,null,legend,a=>pathArt(k,a)));
  ['ifLinear','ifGranular','ifPauci'].forEach((key,k)=>{
    panel(key,['Контур петель','Свечение'],[[mint,'Иммунные отложения'],[dim,'Контуры клубочка']],a=>{
      const pattern=['Линейное','Гранулярное','Скудное'][k];
      const rings=rep(8,i=>{let r=i*Math.PI/4;return at(152+56*Math.cos(r),141+56*Math.sin(r),el(0,0,32,22,'#14283a',dim,1.3)+
        (a?wave(k===0?el(0,0,31,21,'none',mint,5):rep(k===1?10:i===3?2:0,j=>dot(30*Math.cos(.64*j),21*Math.sin(.64*j),2+j%3,mint))):''),45*i)});
      return dot(152,141,111,'#091625','#45647c',3)+rings+line('M226 112L309 67H442',dim,1.2)+dot(226,112,4,ink)+
        butt(a?pattern:'Участок петли',369,52,mint)+el(365,151,73,55,dark,dim,2)+
        (a?wave(k===0?el(365,151,71,53,'none',mint,6):rep(k===1?20:2,i=>dot(365+70*Math.cos(.31*i),151+52*Math.sin(.31*i),3+i%4,mint))):dash('M314 155Q370 128 409 156',red,4))+
        stripe(a?['Антитела вдоль базальной мембраны','Комплексы образуют отдельные скопления','Выраженное воспаление при скудных депозитах'][k]:'Увеличенный фрагмент капиллярной петли',a?mint:ice,293);
    });
  });
  const drops=(k,a)=>{
    let leak=a&&k!=='albumin'||!a&&k==='albumin';
    const high=k==='edemaHeart'||k==='edemaRenal', liverCase=k==='edemaLiver';
    const left=k==='edemaHeart'?'Вены':k==='edemaRenal'?'Почки':liverCase?'Печень':k==='albumin'?'Инфузия':'Фильтр';
    const emblem=k==='edemaHeart'?at(66,86,p('M0 33C-74 -9 -27 -50 0 -19C27 -50 74 -9 0 33Z',color('blood'),red,2)+wave(line('M-28 0H-10L-5 -11L4 13L9 0H25',ink,2.4))):
      liverCase?at(65,91,liver(0,0),0,.62):k==='albumin'?rect(45,53,40,49,'#5d4140',gold)+line('M65 103v17h44',gold,3)+rep(3,i=>albuminArt(54+i*10,74,.64)):kidney(62,84,.75);
    let header=k==='albumin'?(a?'Введение альбумина':'Дефицит альбумина'):k==='edemaHeart'?'Давление в венах':high?'Задержка натрия':liverCase?'Портальное давление':'Альбумин плазмы';
    const outcome={edemaHeart:'Венозный застой усиливает выход воды',edemaLiver:'Портальная гипертензия способствует асциту',edemaRenal:'Задержка натрия увеличивает внеклеточный объём',edemaProtein:'Снижается онкотическое давление плазмы',albumin:'Эффект зависит от проницаемости сосудов'}[k];
    return tx(65,29,left)+emblem+tx(294,29,header+(a&&k!=='albumin'?(high||liverCase?' ↑':' ↓'):''),ink)+
      p('M129 53H462V136H129Z',color('rose'))+line('M129 53H462M129 136H462',red,4)+
      rep(4,i=>bloodCell(168+80*i,78+i%2*15,i*23))+
      rep(leak&&!high?2:8,i=>albuminArt(146+i*42,117,.75))+
      (high&&leak?rep(4,i=>arrow(165+86*i,147,90,red,1.4)):'')+
      p('M18 257V'+(leak?178:231)+'Q118 '+(leak?151:208)+' 221 '+(leak?175:228)+'T462 '+(leak?168:228)+'V257Z',color('lumen'),ice,1.2)+
      rep(leak?7:2,i=>movement(dot(150+i*(leak?48:274),127,4.7,ice),0,82,i*.41,2.7))+
      (liverCase?'':rep(4,i=>el(69+i*112,222,33,13,'#35566e','#76a2c2')))+tx(240,250,liverCase?'Брюшная полость':'Межклеточная жидкость',ink,'middle',14)+
      stripe(a?outcome:leak?'Дефицит альбумина способствует отёкам':'Лимфатический отток компенсирует фильтрацию',a?gold:mint,296);
  };
  ['edemaRenal','edemaProtein','edemaHeart','edemaLiver','albumin'].forEach(k=>panel(k,null,[[gold,'Альбумин'],[ice,'Вода'],[red,'Капилляр']],a=>drops(k,a)));

  const medicines={
    amlodipine:['Артериола','Канал кальция','Ca²⁺ поступает в мышечную клетку','Мышца расслабляется • Просвет шире'],
    steroid:['Иммунная клетка','Ядро','Синтез воспалительных белков','Меняется работа генов • Меньше цитокинов'],
    finerenone:['Рецептор в клетке','Ядро','Сигнал воспаления и фиброза','Слабее сигнал от рецептора альдостерона'],
    calcineurin:['Кальциневрин','Ядро Т-лимфоцита','Включается синтез интерлейкина 2','Т-лимфоциты получают меньше сигналов к делению'],
    mmf:['Синтез гуанина','Лимфоциты','Есть материал для копирования генома','Дефицит гуанина ограничивает деление'],
    azathioprine:['Пурины','Лимфоциты','Пурины нужны для синтеза нуклеиновых кислот','Тиопурины ограничивают деление клеток'],
    cyclophosphamide:['Двойная спираль','Копирование','Цепи могут разойтись перед копированием','Сшивки мешают копированию генома'],
    enoxaparin:['Антитромбин','Нити фибрина','Активный фактор Xa помогает образовать тромбин','Антитромбин активнее подавляет фактор Xa'],
    factorXa:['Фактор Xa','Нити фибрина','Тромбин превращает фибриноген в фибрин','Прямая блокада Xa • Меньше тромбина'],
    amoxicillin:['Бактерия','Фрагмент стенки','Между цепями образуются поперечные связи','Новые сшивки не образуются • Стенка слабеет'],
    clavulanate:['Бета-лактамаза','Амоксициллин','Фермент может разорвать кольцо антибиотика','Ингибирование фермента защищает антибиотик'],
    daratumumab:['Плазмоцит','Лёгкие цепи','Клон вырабатывает патологический белок','Антитело связывается с мишенью на плазмоците'],
    bortezomib:['Меченый белок','Протеасома','Протеасома расщепляет белки','Белки накапливаются • Клеточный стресс'],
    colchicine:['Нейтрофил','Микротрубочки','Микротрубочки участвуют в движении клетки','Нарушение сборки ограничивает миграцию']
  };
  Object.entries(medicines).forEach(([key,[left,right,start,end]])=>{
    const xa=['enoxaparin','factorXa'].includes(key),pur=['mmf','azathioprine'].includes(key);
    const legend=({amlodipine:'Кальций',steroid:'Цитокины',finerenone:'Альдостерон',calcineurin:'Интерлейкин 2',mmf:'Гуаниновые нуклеотиды',azathioprine:'Пуриновые нуклеотиды',cyclophosphamide:'Участок копирования',enoxaparin:'Фибрин',factorXa:'Фибрин',amoxicillin:'Сшивки стенки',clavulanate:'Бета-лактамное кольцо',daratumumab:'Лёгкие цепи',bortezomib:'Белки',colchicine:'Микротрубочки'})[key];
    panel(key,null,[[gold,legend],[red,key==='daratumumab'?'Антитело':key==='cyclophosphamide'?'Сшивки':'Подавление процесса']],a=>{
      let art='',ex='';
      if(key==='amlodipine'){
        art=dot(112,142,85,'#753953',red,2)+rep(15,i=>at(112,142,el(0,-62,12,a?8:17,'#e48691'),i*24))+dot(112,142,a?51:31,color('rose'),red,2)+bloodCell(111,144,14)+line('M270 132H453M270 144H453',ice,4)+rect(339,113,39,48,'#256f7e',mint)+rep(4,i=>movement(dot(357,66,5,gold),0,a?44:143,i*.8,3.2))+(a?stopMark(358,133):arrow(357,214,90,gold));
        ex=a?'Снижение сосудистого сопротивления':'Тонус мышечной стенки';
      }else if(['steroid','finerenone','calcineurin'].includes(key)){
        art=cellArt(111,139,79)+at(317,138,el(0,0,66,75,color('cell'),purple,2)+helix(0,-42))+
          (key==='finerenone'?receptor(134,100,mint)+dot(134,91,6,gold):key==='calcineurin'?rect(125,103,34,32,'#0b4054',mint):receptor(133,103,mint))+
          signal(191,137,247,a?red:mint)+rep(a?1:6,i=>movement(dot(377,104+i*12,5,gold),77,0,i*.53,3.2));
        if(a)art+=key==='steroid'?wave(dot(288,133,10,mint))+stopMark(380,140):stopMark(144,111);
        ex=key==='steroid'?'Изменение транскрипции':key==='finerenone'?'Минералокортикоидный рецептор':'Сигнал к синтезу интерлейкина 2';
      }else if(pur){
        art=rep(9,i=>at(52+i%3*44,100+Math.floor(i/3)*40,p('M-12 0l6 -11h12l6 11 -6 11h-12Z',a&&i>1?'#54546c':gold,ink,1)))+signal(174,142,265)+(a?stopMark(211,142):'')+(a?cellArt(365,141,55):cellArt(317,126,42)+cellArt(402,163,42));
        ex=key==='mmf'?'Образование гуаниновых нуклеотидов':'Обмен пуриновых оснований';
      }else if(key==='cyclophosphamide'){
        art=at(110,77,helix(0,0,a),0,1.5)+signal(167,142,266)+(a?stopMark(232,142):'')+(a?helix(359,99,true):helix(330,99)+helix(396,99))+dash('M87 201V78',gold,3,5);
        ex=a?'Поперечные связи между цепями':'Удвоение генетического материала';
      }else if(xa){
        art=(key==='enoxaparin'?dot(64,142,32,'#155253',mint,2)+tx(64,148,'АТ',mint):'')+dot(139,142,38,'#4c4278',purple,2)+tx(139,148,'Xa')+signal(184,142,260)+rep(a?2:10,i=>line(`M${274+i*16} 84L${420-i*15} 202M275 ${87+i*12}l152 6`,gold,2.4))+(a?stopMark(key==='enoxaparin'?101:150,111):'');
        ex=key==='enoxaparin'?'АТ — антитромбин':'Xa — активированный фактор X';
      }else if(key==='amoxicillin'){
        art=at(110,142,rect(-69,-41,138,82,'#2c6878',mint,40,5)+line('M-51 -4q24 36 45 4t50 3',purple,4)+rep(16,i=>line(`M${i*8-60} 34l2 9`,mint,1.6)),-28)+
        rep(4,i=>line(`M262 ${84+i*37}H439`,ice,5)+rep(9,j=>dot(267+j*21,84+i*37,6,mint)))+rep(3,i=>rep(a?1:4,j=>line(`M${288+j*42} ${90+i*37}v25`,gold,4)))+(a?stopMark(354,141):wave(line('M327 124v30',ink,3)));
        ex='Пептидогликан бактериальной стенки';
      }else if(key==='clavulanate'){
        art=at(107,141,p('M58 -18A60 60 0 1 0 58 18L25 18V-18Z','#345674',ice,3))+(a?stopMark(148,140):signal(196,140,263))+at(354,141,line('M-19 -19V19H19V-19'+(a?'Z':''),gold,7)+line('M19 -19L47 -26L60 0L45 26L19 19',mint,5));
        ex=a?'Кольцо сохранено':'Раскрытое кольцо';
      }else if(key==='daratumumab'){
        art=cellArt(117,143,68)+rep(8,i=>at(117,143,receptor(0,-79,mint)+(a?wave(at(0,-93,antibody(0,0,red),180,.8)):''),45*i))+rep(a?2:11,i=>movement(line(`M258 ${80+i*11}l14 -6 7 11 13 -4`,gold,3.4),131,0,i*.6,4));
        ex='Мембранная мишень CD38';
      }else if(key==='bortezomib'){
        art=rep(a?12:4,i=>at(53+i%4*46,98+Math.floor(i/4)*44,line('M-12 1q8 -29 14 2t15 -4',gold,4)))+rep(5,i=>el(346,96+i*21,52,16,'#4c537d',purple,2))+(a?stopMark(344,99):rep(5,i=>movement(dot(337+i*5,201,4,gold),0,33,i*.4,2)))+signal(229,115,277);
        ex=a?'Нарушение распада белков':'Расщепление на короткие фрагменты';
      }else{
        art=dot(112,141,66,'#756aa6',purple,2)+rep(3,i=>dot(82+i*28,130+i%2*22,19,'#382650',purple))+rep(4,i=>rep(a?4:10,j=>dot(260+j*18,110+i*18,8,j%2?gold:'#e9905c',ink,.65)))+(a?stopMark(333,138):signal(247,195,438));
        ex=a?'Сборка микротрубочек замедляется':'Сборка из субъединиц тубулина';
      }
      return tx(117,34,left)+tx(358,34,right)+art+tx(240,253,ex,ice)+stripe(a?end:start,a?mint:gold,296);
    });
  });


  // Detailed cross sections. Draw the compartments before adding the moving material.
  const linkArt=(k,a)=>{
    let art='',legend=[],labels=['',''];
    const white=(x,y,s=1)=>at(x,y,dot(0,0,20,'#d7c6f7',purple,2)+rep(3,i=>at(0,0,el(0,-7,7,9,'#694485'),120*i))+rep(9,i=>at(0,0,dot(0,16,1.4,'#aa78bc'),40*i)),0,s);
    const germs=(x,y)=>at(x,y,rep(5,i=>at(0,0,el(0,15,7,13,'#258577',mint,1.7)+line('M-3 15H3',mint),72*i)));
    const matrix=(x,y,n=5)=>at(x,y,rep(n,i=>at(0,(i-n/2)*8,line('M-42 0q14 -10 28 0t28 0t28 0',i%2?'#fead84':gold,2.4),i%2?14:-14)));
    const glom=(x,y,s)=>at(x,y,at(-233,-151,tuftArt()),0,s);
    const tube=(x,y,r)=>at(x,y,dot(0,0,r+4,'#17415c',ice,2)+rep(12,i=>at(0,0,el(0,-r*.78,r*.2,r*.24,'#3f7798',ice,1.2)+dot(0,-r*.8,r*.09,'#153f60'),30*i))+wave(dot(0,0,r*.44,'none',mint,1.4)));
    const smallK=(x,y,s)=>at(x,y,kidney(0,0),0,s);
    const artery=(x,y,r)=>at(x,y,dot(0,0,78,color('rose'),red,2)+rep(20,i=>at(0,0,el(0,-66,9,6,'#a3455c','#fc8e87'),18*i))+dot(0,0,57,'#b57663',gold,1.2)+dot(0,0,r,'#63243f',red,2.5)+rep(r>32?5:1,i=>at(0,0,bloodCell(0,r*.55,18,.78),72*i)));
    const water=(x,y)=>dot(x,y,5,ice,'#bfeaff',1);
    const immuneDots=(y,n=5)=>rep(n,i=>wave(el(76+i*79,y,13,7,color('halo'),gold,1)));
    const net=(x,y)=>at(x,y,rep(8,i=>at(0,0,line('M-50 0 Q0 -24 50 0',gold,1.7),23*i)));
    const vein=()=>rect(20,88,440,108,color('rose'),red,28)+rep(4,i=>movement(bloodCell(50,108+i*22,i*22,.82),370,0,i*1.7,6.6));
    if(['postGN','lupusWall','mpgn','minimal','membrane','diabetic'].includes(k)){
      const flat=a&&['minimal','diabetic'].includes(k),sub=k==='lupusWall'&&!a,large=a&&k==='diabetic';
      labels=['Кровь в капилляре'];
      art=rect(18,45,444,78,color('rose'),'none',13)+rect(18,147,444,101,color('lumen'),'none',13)+
        rep(4,i=>movement(bloodCell(46,66+(i%2)*18,19*i,.8),379,0,i*1.42,5.7))+
        rep(12,i=>el(43+i*36,105,14,6,'#32897f',mint,1))+
        line('M24 128H456',ice,large?26:12)+
        rep(flat?4:11,i=>at(26+i*(flat?109:39),0,p(flat?'M0 166Q0 144 15 142H89Q102 145 103 166L78 176L68 201H36L28 176Z':'M0 163Q0 145 6 144H25Q31 145 31 163L21 182V198H10V182Z',color('cell'),purple,1.6)))+
        line('M24 202Q124 193 239 203T456 202',purple,10);
      legend=[[mint,'Эндотелий'],[ice,'Базальная мембрана'],[purple,'Ножки подоцитов']];
      if(k==='minimal'||k==='diabetic'){
        art+=rep(a?5:2,i=>movement(albuminArt(60+i*88,68),0,a?145:24,i*.75,3.8));
        if(!a)art+=rep(10,i=>line('M'+(57+i*39)+' 159h8',gold,2));
        if(k==='diabetic'){art+=rep(9,i=>dot(60+i*45,83,3.5,'#ffb699'));legend.push(['#ffb699','Глюкоза']);}
        legend.push([gold,'Альбумин']);
      }else if(k==='mpgn'){
        if(a)art+=line('M24 114H456',ice,4)+rep(6,i=>el(57+i*72,120,21,3.7,gold));
        art+=wave(line('M160 128H320','#eff8ff',2));
      }else{
        if(a||sub){
          if(k==='postGN'){
            art+=rep(4,i=>wave(at(80+106*i,134,p('M-25 0Q0 41 25 0Z',color('halo'),gold,2))));
          }else art+=immuneDots(sub?115:142);
          if(k==='membrane')art+=rep(5,i=>line('M'+(94+i*79)+' 131v18',ice,3));
          if(sub||k==='postGN')art+=rep(3,i=>white(100+i*131,78,.97));
        }else art+=rep(5,i=>movement(at(64+i*86,54,antibody(0,0,gold),180,.72),0,k==='membrane'?83:42,i*.64,3.2));
        legend.push([gold,'Иммунные компоненты']);
      }
      art+=tx(240,241,'Фильтрат · сторона подоцитов',ice);
    }else if(k==='activeGN'||k==='igaMes'){
      const iga=k==='igaMes';labels=[iga?'Комплексы':'Очаг инфекции','Клубочек'];
      art=(iga?immune(99,145):rep(3,i=>germs(66+i*40,114+i%2*47)))+signal(166,141,242)+glom(352,143,.87)+rep(3,i=>movement(dot(163,118+i*23,5,gold),94,0,i,3));
      if(a)art+=iga?wave(rep(9,i=>dot(332+i%3*17,128+Math.floor(i/3)*16,7,gold,dark,1))):white(326,118)+white(365,172)+white(392,103,.72);
      legend=[[gold,'Антиген в комплексе'],[red,'Капилляры'],[iga?purple:'#d7c6f7',iga?'Иммуноглобулин':'Нейтрофилы']];
    }else if(k==='focal'){
      labels=['Срез ткани','Увеличение'];
      art=rep(6,i=>{let x=54+i%3*69,y=99+Math.floor(i/3)*82;return dot(x,y,32,'#1c3344',ice,1.5)+glom(x,y,.27)+(a&&i===1?wave(p('M'+x+' '+y+'l20 -15q12 19 -8 34Z',purple)): '')})+line('M149 76L291 60M151 115L282 194',dim,1.3)+dot(363,143,90,color('lens'),ice,2)+glom(361,143,.77);
      if(a)art+=wave(p('M365 130Q388 76 416 103Q446 148 406 186L379 165Z','#937fa8',purple,2)+at(404,139,matrix(0,0),40,.69));
      legend=[[red,'Капиллярные петли'],[purple,'Участок склероза']];
    }else if(k==='edemaDual'||k==='ankle'){
      const ankle=k==='ankle';labels=ankle?['Артериола','Венула']:a?['Задержка натрия','Ткани']:['Потеря белка','Ткани'];
      art=ankle?vessel('M34 95H158',a?46:22)+vessel('M158 95Q198 56 239 95T328 95',14)+vessel('M328 95H446',24):
        smallK(92,126,1.22)+signal(152,121,213)+rect(237,60,207,a?82:55,color('rose'),red,12)+rep(a?7:2,i=>albuminArt(257+i*27,89));
      art+=p('M170 242V202Q244 178 315 199T447 199V242Z',color('lumen'),ice,1.3)+rep(ankle&&!a?1:6,i=>movement(water(203+i*42,ankle?106:a?144:118),0,ankle?113:a?76:99,i*.51,3));
      if(a&&!ankle)art+=rep(5,i=>tx(252+i*41,126,'Na⁺',mint,'middle',14));
      legend=[[ice,'Вода'],[red,'Сосуды'],...(ankle?[]:[[gold,'Альбумин'],[mint,'Натрий']])];
    }else if(k==='thrombosis'||k==='tma'){
      labels=['Кровоток',k==='tma'?'Микрососуд':'Вена'];
      art=vein()+dash('M40 143H434',ink,2,4)+arrow(440,143);
      if(a){
        art+=wave(net(244,145))+rep(17,i=>dot(201+i%6*16,147+Math.floor(i/6)*16,7,purple));
        if(k==='tma')art+=rep(4,i=>movement(at(303,109+i*20,p('M-10 -4Q-4 -15 12 0L-1 0L1 8Z',red),i*41),108,0,i,4));
        else art+=bloodCell(230,136)+bloodCell(259,151,46);
      }
      art+=tx(240,232,a?(k==='tma'?'Тромбоциты и шистоциты':'Фибрин и клетки крови'):'Стенка сосуда сохранна',ink);
      legend=[[red,'Эритроциты'],[gold,'Фибрин'],[purple,'Тромбоциты']];
    }else if(k==='opsonin'){
      labels=['Бактерия','Нейтрофил'];
      art=movement(at(87,145,germs(0,0)+rep(a?1:6,i=>at(0,0,antibody(0,-38,gold),i*60,.85))),a?80:199,0,0,4)+white(360,145,3.6);
      legend=[[mint,'Бактерия'],[gold,'Антитела'],[purple,'Ядро нейтрофила']];
    }else if(k==='lipids'){
      labels=['Печень','Плазма'];
      art=liver(94,147)+rect(200,68,256,154,color('rose'),red,16)+rep(a?13:4,i=>movement(at(208+i%4*47,90+Math.floor(i/4)*34,dot(0,0,13,color('halo'),gold,1)+rep(5,j=>at(0,0,dot(0,9,2,ink),72*j))),a?39:83,a?2:78,i*.39,5.3));
      legend=[[gold,'Липопротеины'],[red,'Сосудистое русло']];
    }else if(k==='myxedema'||k==='lymphatic'){
      const lymph=k==='lymphatic';labels=lymph?['Ткани','Лимфатический сосуд']:['Волокна дермы','Матрикс'];
      art=rep(6,i=>line('M19 '+(62+i*34)+'q51 -22 102 0t102 0t102 0t102 0', '#9d707a',5))+
        rep(a?24:7,i=>movement(water(36+i%8*26,83+Math.floor(i/8)*52),lymph&&!a?237:10,lymph&&!a?40:19,i*.5,4));
      if(lymph)art+=rect(265,53,124,189,'#164f59',mint,28)+rep(2,i=>at(327,104+i*80,line('M-60 25Q-20 23 -10 -10M60 25Q20 23 10 -10',mint,4)))+dash(a?'M327 229V166':'M327 227V59',ice,5,2.6)+(a?wave(line('M263 147H390',red,15)):'')+rep(a?6:1,i=>albuminArt(70+i*27,179));
      else art+=rep(a?5:2,i=>at(258+i*40,149,line('M0 -71V71',purple,4)+rep(6,j=>at(0,-59+j*22,line('M-13 9L0 0L13 9',purple,2)+wave(water(14,10))))));
      legend=lymph?[[mint,'Лимфатический сосуд'],[gold,'Белки'],[ice,'Вода']]:[[purple,'Гликозаминогликаны'],[ice,'Вода']];
    }else if(k==='attr'||k==='tafamidis'){
      const diss=k==='attr'?a:!a;labels=['Транстиретин',k==='attr'?'Миокард':'Субъединицы'];
      const quad=(r)=>rep(4,i=>at(0,0,el(0,-r,28,21,color('cell'),purple,2),45+i*90));
      art=at(102,146,quad(31))+signal(172,144,242);
      if(k==='attr')art+=rep(6,i=>at(341,83+i*26,rect(-75,-11,159,22,color('rose'),red,9)+rep(12,j=>line('M'+(-62+j*12)+' -7v14','#f38183',1.2))))+(a?wave(fibrils(342,143)):'');
      else art+=at(351,146,quad(diss?65:31))+(a?wave(rect(334,141,34,11,gold)):'');
      art+=rep(3,i=>movement(dot(174,123+i*21,5,purple),65,0,i,3));
      legend=[[purple,'Субъединицы белка'],[gold,k==='attr'?'Фибриллы':'Тафамидис']];
    }else if(k==='beta2'){
      labels=['Почка','Область сустава'];
      art=smallK(93,143,1.36)+rep(2,i=>at(348,145,p('M-23 -92V-52C-23 -32 -66 -41 -53 -13Q-40 1 0 -12Q48 3 55 -14C61 -36 23 -36 23 -52V-92Z','#d5926b','#ffddaa',2)+line('M-43 -13Q0 -24 43 -13',ice,5),180*i))+
        rep(4,i=>movement(dot(129,110+i*21,6,gold),a?156:5,a?0:50,i,4))+(a?wave(at(290,149,fibrils(0,0),0,.76)):'');
      legend=[[gold,'β₂-микроглобулин'],[ice,'Суставной хрящ']];
    }else if(k==='arterioles'){
      labels=['Артериола в срезе','Клубочек'];
      art=artery(110,146,a?21:50)+vessel('M199 143H276',a?10:21,a?8:3)+glom(355,150,.78);
      legend=[[red,'Кровь'],[gold,'Утолщение стенки']];
    }else if(k==='fibrosis'||k==='interstitial'){
      const scar=k==='fibrosis';labels=['Канальцы','Интерстиций'];
      art=rep(3,i=>tube(69+i%2*107,98+(i===2?98:0),scar&&a?28:41))+tube(176,197,scar&&a?28:40)+vessel('M242 59Q288 97 247 141T256 238',scar&&a?9:19);
      art+=scar?rep(a?6:1,i=>at(357,81+i*26,matrix(0,0,4),i*3,1.6)):rep(a?8:3,i=>movement(cellArt(364+i%2*55,77+i%4*43,15),a?-210:-58,i%2*17,i*.46,4));
      legend=[[ice,'Эпителий'],[red,'Капилляр'],scar?[gold,'Коллаген']:[purple,'Лимфоциты']];
    }else if(k==='cysts'){
      labels=['Почка в разрезе','Каналец'];
      art=smallK(117,141,1.56)+[[80,95,13],[112,86,17],[132,109,14],[75,128,19],[109,122,10],[94,157,24],[78,187,12],[107,207,14],[132,185,12]].map(([x,y,r])=>dot(x,y,a?r:r*.3,color('lumen'),ice,2)).join('')+line('M169 110L262 76M166 174L261 209',dim,1.4)+tube(350,145,a?82:45)+rep(6,i=>at(350,145,movement(water(0,-(a?43:23)),0,a?27:13,i*.5,3),i*60));
      legend=[[ice,'Содержимое кист'],[mint,'Просвет канальца']];
    }else if(k==='pyuria'){
      labels=['Осадок мочи','Микроскопия'];
      art=dot(240,145,108,color('lens'),ice,2)+rep(18,i=>dot(169+i%6*28,89+Math.floor(i/6)*41,1.8,dim))+
        at(240,145,(a?rect(-98,-29,196,58,'#614963',purple,24):'')+rep(4,i=>white(-69+i*46,a?0:i%2?32:-26,.9)),-22)+wave(dot(240,145,98,'none',ice,1));
      legend=[['#d7c6f7','Лейкоциты'],[purple,'Белковая матрица']];
    }else if(k==='ritux'){
      labels=['В-лимфоцит','Антитело'];
      art=cellArt(125,147,70)+rep(8,i=>at(125,147,rect(-9,-75,18,16,'#1b635c',mint,4)+(a?at(0,-89,antibody(0,0,gold),180,.78):''),45*i))+at(353,141,antibody(0,0,gold),0,3.8)+movement(at(300,141,antibody(0,0,gold),-90),a?-86:-37,0,.2,3);
      legend=[[mint,'Белок CD20'],[gold,'Ритуксимаб']];
    }else if(k==='uremia'){
      labels=['Кровь','Остаточный диурез'];
      art=rect(32,55,121,184,color('rose'),red,26)+rep(a?25:7,i=>dot(55+i%5*19,87+Math.floor(i/5)*26,5,gold))+smallK(238,131,1.1)+line('M278 195Q327 201 377 144',ice,5)+p('M332 124L342 232H426L436 124','#254763',ice,2)+rect(346,174,76,53,'#bf9756')+rep(3,i=>movement(water(383,102),0,78,i,3));
      legend=[[gold,'Продукты обмена'],[ice,'Вода']];
    }else if(['insulinK','calciumK','acidosis'].includes(k)){
      const acid=k==='acidosis',ca=k==='calciumK';
      labels=acid?['Кровь','Каналец']:['Вне клетки','В клетке'];
      art=rect(21,56,208,182,color('rose'),red,14)+rect(249,56,210,182,acid?color('lumen'):color('cell'),ice,14)+rect(218,119,42,50,'#17576c',mint,9);
      if(acid)art+=rep(a?2:6,i=>tx(78+i%2*82,98+Math.floor(i/2)*50,'HCO₃⁻',ice))+rep(a?1:4,i=>movement(tx(264,91+i*38,'NH₄⁺',gold,'start'),129,0,i,4));
      else art+=rep(12,i=>dot((a&&!ca&&i>2?299:59)+i%3*54,88+Math.floor(i/3)*38,8,gold,ink,1))+(ca?wave(rep(4,i=>at(350,83+i*41,line('M-74 0H73','#df94ad',8)+rep(10,j=>line('M'+(-69+j*15)+' -9v18','#f9b9cd',1.2)))))+(a?wave(rep(6,i=>dot(204,68+i*30,7,mint))):''):a?signal(180,144,297):wave(rect(226,128,26,32,mint)));
      legend=acid?[[ice,'Бикарбонат'],[gold,'Аммоний']]:[[gold,'Калий'],[mint,ca?'Кальций':'Натрий-калиевый насос']];
    }
    if(!art)throw Error('Missing drawing '+k);
    return [art+(labels.length===1?tx(240,28,labels[0]):tx(113,28,labels[0])+tx(361,28,labels[1])),legend];
  };
  for(const [key,title,phaseA,phaseB,before,after,shortA,shortB,ref] of [["postGN", "После стрептококка", "Иммунный ответ", "Нефрит", "Антигены стрептококка вызывают образование антител. До появления нефрита проходит время. За этот период инфекция горла или кожи может уже разрешиться.", "При отложении иммунных комплексов активируется комплемент. В капиллярах накапливаются нейтрофилы. Куполообразные отложения под подоцитами видны при электронной микроскопии.", "Комплексы под подоцитами", "Воспаление сужает просвет капилляра", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC9677723/", "Инфекционно-ассоциированные нефриты"]], ["activeGN", "Нефрит при инфекции", "Очаг инфекции", "Воспаление", "При эндокардите или глубоком стафилококковом очаге антигены могут поступать в кровь длительно. Поражение почек иногда начинается во время инфекции.", "Иммунные комплексы и комплемент повреждают клубочек. При лихорадке и активном осадке посевы крови помогают выявить источник. Иммуносупрессия при неконтролируемой инфекции может ухудшить течение.", "Антигены из очага попадают в кровь", "Почка страдает при активной инфекции", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC9677723/", "Инфекционно-ассоциированные нефриты"]], ["igaMes", "Отложения в мезангии", "Иммунные комплексы", "Мезангий", "При этой нефропатии часть иммуноглобулина A1 содержит меньше галактозы. Антитела к изменённому участку связываются с ним в комплексы.", "В центре между капиллярными петлями накапливаются комплексы. Мезангиальные клетки активируются и вырабатывают матрикс. Повреждение петель объясняет появление эритроцитов в моче.", "Изменённый иммуноглобулин A1", "Реакция между капиллярными петлями", ["https://kdigo.org/wp-content/uploads/2024/08/KDIGO-2025-IgAN-IgAV-Guideline.pdf", "Нефропатия иммуноглобулина A · 2025"]], ["lupusWall", "Волчаночный нефрит", "Под эндотелием", "Под подоцитами", "При пролиферативном варианте иммунные комплексы лежат со стороны крови. Воспалительные клетки легко достигают места повреждения. Возможны гематурия и быстрое снижение фильтрации.", "При мембранозном варианте отложения расположены с наружной стороны базальной мембраны. Повреждаются подоциты, на первый план выходит протеинурия. В одной биопсии возможны оба типа поражения.", "Пролиферативный вариант", "Мембранозный вариант", ["https://kdigo.org/wp-content/uploads/2024/01/KDIGO-2024-Lupus-Nephritis-Guideline.pdf", "Волчаночный нефрит · 2024"]], ["mpgn", "Двойной контур мембраны", "Обычная стенка", "Перестройка", "Эндотелий выстилает капилляр со стороны крови. Между ним и ножками подоцитов проходит единая базальная мембрана.", "При длительном повреждении между эндотелием и исходной мембраной появляются клетки и новый матрикс. Возникает второй контур. Иммунное окрашивание помогает установить причину такого рисунка.", "Единый контур базальной мембраны", "Два контура вдоль стенки капилляра", ["https://kdigo.org/wp-content/uploads/2021/10/KDIGO-2021-Guideline-for-the-Management-of-Glomerular-Diseases.pdf", "Гломерулярные болезни · 2021"]], ["minimal", "Минимальные изменения", "Отдельные ножки", "Сглаживание", "Соседние ножки подоцитов чередуются вдоль мембраны. Щелевые диафрагмы между ними участвуют в удержании альбумина.", "Перестройка цитоскелета расширяет и уплощает ножки, нарушает работу щелевых диафрагм. Этот уровень детализации доступен при электронной микроскопии. Световая микроскопия может выглядеть почти нормально.", "Щелевые диафрагмы сохранены", "Повышается проницаемость для белка", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC8162925/", "Болезни подоцитов"]], ["focal", "Очаговый склероз", "Клубочки в срезе", "Сегмент рубца", "Каждый круг соответствует отдельному клубочку. Сравните, сколько капиллярных петель открыто в каждом из них.", "Рубец занимает часть пучка в отдельных клубочках. «Фокальный» описывает распределение по клубочкам, «сегментарный» — площадь внутри одного клубочка. Небольшой образец может не содержать очага.", "Открытые капиллярные петли", "Рубец занимает часть клубочка", ["https://kdigo.org/wp-content/uploads/2021/10/KDIGO-2021-Guideline-for-the-Management-of-Glomerular-Diseases.pdf", "Гломерулярные болезни · 2021"]], ["membrane", "Мембранозная нефропатия", "Антитела", "Депозиты", "Антитела связываются с антигенами подоцитов на наружной поверхности базальной мембраны. Частая мишень при первичной форме — рецептор фосфолипазы A₂.", "Отложения и активированный комплемент повреждают подоциты. Между депозитами нарастает материал базальной мембраны. Из-за нарушения избирательности фильтра с мочой теряется альбумин.", "Антитела у поверхности подоцита", "Мембрана растёт между депозитами", ["https://kdigo.org/wp-content/uploads/2021/10/KDIGO-2021-Guideline-for-the-Management-of-Glomerular-Diseases.pdf", "Гломерулярные болезни · 2021"]], ["diabetic", "Диабетическая болезнь", "Ранняя нагрузка", "Повреждение", "При гипергликемии в проксимальном канальце усиливается совместное всасывание натрия и глюкозы. Меньшая доставка соли к плотному пятну может поддерживать гиперфильтрацию.", "Длительная нагрузка и метаболические изменения способствуют утолщению базальной мембраны, потере подоцитов и расширению мезангия. Альбуминурия может нарастать, хотя возможен и вариант без выраженной альбуминурии.", "Давление в клубочке может расти", "Барьеры для альбумина повреждены", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC9008595/", "Повреждение подоцитов при диабете"]], ["edemaDual", "Два пути к отёку", "Потеря альбумина", "Задержка натрия", "При значительной потере альбумина снижается онкотическое давление плазмы. Выход жидкости в ткани может уменьшить эффективное наполнение сосудов и вызвать вторичную задержку натрия.", "При первичной задержке натрия почками увеличивается объём внеклеточной жидкости. Отёк может сопровождаться нормальным или увеличенным объёмом крови. У одного пациента механизмы могут сочетаться.", "Наполнение сосудов может снизиться", "Вода следует за задержанным натрием", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC9168581/", "Осложнения нефротического синдрома"]], ["thrombosis", "Венозный тромбоз", "Баланс гемостаза", "Рост тромба", "В норме образование фибрина ограничивают естественные антикоагулянты. Кровоток вымывает активированные факторы из области повреждения.", "Потеря части антикоагулянтов с мочой, увеличение синтеза факторов свёртывания и венозный застой смещают баланс. Риск тромбоза сопоставляют с риском кровотечения перед выбором профилактики.", "Кровь проходит по вене", "Фибрин удерживает клетки в тромбе", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC9168581/", "Осложнения нефротического синдрома"]], ["opsonin", "Защита от бактерий", "Распознавание", "Потери с мочой", "Антитела и белки комплемента покрывают бактерию. Нейтрофил связывает помеченную бактерию своими рецепторами и поглощает её.", "При выраженной протеинурии уменьшается запас части защитных белков. Распознавание бактерий может ухудшаться. Риск дополнительно повышают иммуносупрессия и повреждение отёчной кожи.", "Антитела помогают захвату бактерии", "Снижается эффективность распознавания", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC9375898/", "Инфекции и нарушения липидного обмена"]], ["lipids", "Нефротическая дислипидемия", "Обмен частиц", "Замедление распада", "Печень выделяет липопротеины в кровь. Ферменты расщепляют их триглицериды, а рецепторы участвуют в удалении частиц из кровотока.", "При нефротическом синдроме снижается активность ряда ферментов, нарушается рецепторный захват и меняется синтез частиц. В плазме накапливаются липопротеины, содержащие холестерин и триглицериды.", "Образование и выведение уравновешены", "Липопротеины дольше остаются в крови", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC9375898/", "Инфекции и нарушения липидного обмена"]], ["myxedema", "Микседема", "Дерма", "Связанная вода", "Между волокнами соединительной ткани расположены компоненты межклеточного матрикса. Они удерживают часть воды в коже.", "При дефиците тиреоидных гормонов накапливаются гликозаминогликаны. Связанная вода плохо перемещается при давлении пальцем. Поэтому выраженная припухлость может не оставлять ямки.", "Матрикс удерживает часть воды", "Вода связывается в толще дермы", ["https://www.ncbi.nlm.nih.gov/books/NBK285561/", "Гипотиреоз у взрослых · Endotext"]], ["lymphatic", "Лимфедема", "Отток лимфы", "Препятствие", "Лимфатический капилляр собирает избыток жидкости и белки из ткани. Клапаны направляют лимфу к более крупным сосудам.", "При повреждении путей оттока жидкость и белки остаются в ткани. На ранней стадии возможна ямка, позднее воспаление и фиброз делают отёк плотным.", "Лимфа уносит воду и белки", "Белки и вода задерживаются в ткани", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC10575652/", "Лимфедема"]], ["ankle", "Амлодипин и отёки", "До расширения", "Расширение артериолы", "Сопротивление артериол ограничивает передачу давления в капилляры. Избыток профильтровавшейся воды отводится лимфатической системой.", "Артериола расширяется сильнее венулы. Гидростатическое давление в капилляре возрастает. К вечеру в положении стоя жидкость легче выходит в ткани лодыжек даже без общей перегрузки объёмом.", "Приток и отток сбалансированы", "Растёт давление в капилляре", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC8099365/", "Отёки при блокаде кальциевых каналов"]], ["attr", "Транстиретиновый амилоидоз", "Тетрамер", "Распад и фибриллы", "Печень синтезирует транстиретин. Четыре субъединицы объединяются в тетрамер. Наследственные варианты могут снижать его устойчивость.", "После распада тетрамера отдельные субъединицы меняют форму и собираются в фибриллы. В миокарде отложения нарушают расслабление, в периферических нервах могут вызывать нейропатию. Возможен и ненаследственный вариант.", "Четыре субъединицы удерживаются вместе", "Отложения в сердце и нервах", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC11687988/", "Поражение почек при амилоидозе"]], ["beta2", "Диализный амилоидоз", "Фильтрация", "Накопление", "В норме β₂-микроглобулин фильтруется в клубочках и после захвата разрушается клетками проксимального канальца.", "При выраженной утрате функции собственных почек удаление белка ограничено. При длительном диализе его фибриллы могут откладываться в сухожилиях и суставах. Возможна компрессия срединного нерва в запястье.", "Почечное удаление β₂-микроглобулина", "Отложения вокруг сустава", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC1002041/", "Диализный амилоидоз и запястный канал"]], ["arterioles", "Сосудистый нефросклероз", "Артериола", "Утолщение стенки", "Открытый просвет мелкой артерии позволяет крови достигать клубочков и снабжать ткань кислородом.", "Гиалиноз и утолщение стенок могут уменьшать просвет и вызывать хроническую ишемию части нефронов. Соседние нефроны испытывают повышенную нагрузку. Артериальная гипертензия может быть и следствием болезни почек.", "Свободный просвет сосуда", "Хроническое снижение кровоснабжения", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC5351778/", "Прогрессирование хронической болезни почек"]], ["fibrosis", "Интерстициальный фиброз", "Между канальцами", "Рубцевание", "Тонкий слой интерстиция и сеть капилляров обеспечивают обмен кислорода и веществ между кровью и канальцами.", "Повторное повреждение приводит к атрофии эпителия и отложению коллагена. Капилляров становится меньше, гипоксия усугубляется. Ранним проявлением может быть нарушение концентрации мочи.", "Канальцы окружены капиллярами", "Коллаген замещает рабочую ткань", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC5351778/", "Прогрессирование хронической болезни почек"]], ["cysts", "Поликистоз почек", "Начало роста", "Рост кист", "При аутосомно-доминантном поликистозе нарушается работа белков, регулирующих поведение канальцевого эпителия. В отдельных участках канальцев формируются заполненные жидкостью полости.", "Пролиферация эпителия и секреция жидкости увеличивают кисты. Они сдавливают соседние канальцы и сосуды. Объём почек может нарастать задолго до выраженного снижения фильтрации.", "Небольшие полости в ткани почки", "Растущие кисты сдавливают паренхиму", ["https://kdigo.org/wp-content/uploads/2025/01/KDIGO-2025-ADPKD-Guideline.pdf", "Поликистоз почек · 2025"]], ["acidosis", "Метаболический ацидоз", "Выведение кислоты", "Снижение резерва", "Почки выводят кислоту в том числе в составе аммония и возвращают в кровь новый бикарбонат. Это помогает компенсировать ежедневную кислотную нагрузку.", "При уменьшении числа нефронов суммарное выведение кислоты падает. Бикарбонат расходуется на буферные реакции. Низкое значение уточняют по кислотно-основному состоянию и исключают другие причины.", "Аммоний уходит с мочой", "Бикарбоната в крови становится меньше", ["https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf", "Хроническая болезнь почек · 2024"]], ["uremia", "Уремия и жидкость", "Остаточная функция", "Недостаточное очищение", "Почки удаляют растворённые продукты обмена и регулируют выведение натрия и воды. Эти функции могут ухудшаться с разной скоростью.", "Даже при сохранённом объёме мочи возможно накопление уремических токсинов. Отдельно оценивают одышку, застой, питание, калий и кислотность крови. Необходимость диализа определяют по совокупности признаков.", "Диурез и очищение оценивают отдельно", "Сохранённый диурез не исключает уремии", ["https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf", "Хроническая болезнь почек · 2024"]], ["pyuria", "Лейкоцитурия", "Свободные клетки", "Цилиндр", "Отдельные лейкоциты могут поступать из любого отдела мочевых путей. Учитывают качество сбора, симптомы, результаты посева и недавний приём антибиотиков.", "В просвете канальца лейкоциты иногда включаются в белковый слепок. Такой цилиндр указывает на внутрипочечный источник, но сам по себе не различает пиелонефрит и интерстициальный нефрит.", "Свободные лейкоциты в моче", "Цилиндр формируется внутри почки", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC11303840/", "Микроскопия осадка мочи"]], ["interstitial", "Интерстициальный нефрит", "Контакт с лекарством", "Тубулит", "При лекарственной форме иммунные клетки распознают антиген в интерстиции. Среди возможных триггеров — антибиотики, ингибиторы протонной помпы и противовоспалительные средства.", "Лимфоциты проникают между клетками канальцевого эпителия. Отёк и воспаление нарушают транспорт и снижают фильтрацию. Отсутствие сыпи, эозинофилии и лихорадки не исключает процесс.", "Иммунная реакция в интерстиции", "Клетки воспаления проникают в эпителий", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC8808494/", "Лекарственный интерстициальный нефрит"]], ["tma", "Тромботическая микроангиопатия", "Целый эндотелий", "Микротромб", "Целая поверхность микрососуда препятствует избыточной активации тромбоцитов. Эритроциты свободно проходят по просвету.", "При повреждении эндотелия в узком просвете формируются микротромбы. Эритроциты механически фрагментируются. В мазке крови видны шистоциты, а количество тромбоцитов может снижаться.", "Эритроциты проходят без повреждения", "Появляются фрагменты эритроцитов", ["https://pmc.ncbi.nlm.nih.gov/articles/PMC5967417/", "Тромботическая микроангиопатия"]], ["ritux", "Ритуксимаб", "В-лимфоцит", "Связывание", "На поверхности многих В-лимфоцитов находится белок CD20. Эти клетки участвуют в иммунном ответе и дают начало клеткам, вырабатывающим антитела.", "Ритуксимаб связывается с CD20 и способствует удалению В-лимфоцитов. Зрелые плазматические клетки обычно лишены этой мишени, поэтому циркулирующие антитела не исчезают мгновенно.", "На поверхности видны мишени CD20", "Уменьшается число В-лимфоцитов", ["https://kdigo.org/wp-content/uploads/2024/05/KDIGO-2024-ANCA-Vasculitis-Guideline-Update.pdf", "Васкулиты с поражением почек · 2024"]], ["tafamidis", "Тафамидис", "Неустойчивый белок", "Стабилизация", "Распад транстиретинового тетрамера — важный ранний этап формирования фибрилл. Освободившиеся субъединицы могут менять пространственную структуру.", "Тафамидис связывается с тетрамером и замедляет его диссоциацию. Это ограничивает образование новых фибрилл. Уже накопившиеся отложения не исчезают сразу.", "Тетрамер может распадаться", "Тафамидис стабилизирует тетрамер", ["https://www.ema.europa.eu/en/documents/product-information/vyndaqel-epar-product-information_en.pdf", "Тафамидис · инструкция Европейского агентства лекарственных средств"]], ["calciumK", "Кальций при гиперкалиемии", "Нарушение возбудимости", "Защита миокарда", "Высокая концентрация внеклеточного калия нарушает электрические свойства кардиомиоцитов. Опасные нарушения проводимости требуют срочного лечения.", "Внутривенный кальций временно уменьшает риск электрической нестабильности миокарда. Число частиц калия снаружи осталось прежним. Одновременно требуются меры для снижения калия и контроля его уровня.", "Избыток калия вне клетки", "Кальций не удаляет калий", ["https://guidelines.ukkidney.org/wp-content/uploads/2026/06/FINAL-VERSION-UKKA-CLINICAL-PRACTICE-GUIDELINE-MANAGEMENT-OF-HYPERKALAEMIA-IN-ADULTS-UPDATED-JULY-2026.pdf", "Британская почечная ассоциация · 2026"]], ["insulinK", "Инсулин при гиперкалиемии", "Вне клетки", "Захват клеткой", "Основная часть калия организма уже находится внутри клеток. На рисунке выделена только та часть внеклеточного калия, которая может переместиться после введения инсулина.", "Инсулин усиливает работу натрий-калиевого насоса. Калий временно переходит из крови в клетки. Глюкозу вводят для снижения риска гипогликемии, после лечения проверяют гликемию и калий.", "Выделена часть внеклеточного калия", "Общее количество калия не меняется", ["https://guidelines.ukkidney.org/wp-content/uploads/2026/06/FINAL-VERSION-UKKA-CLINICAL-PRACTICE-GUIDELINE-MANAGEMENT-OF-HYPERKALAEMIA-IN-ADULTS-UPDATED-JULY-2026.pdf", "Британская почечная ассоциация · 2026"]]]){
    const [stageA,legend]=linkArt(key,false),[stageB]=linkArt(key,true);
    output[key]=atlasScene(title,[phaseA,phaseB],before,after,legend,stageA+stripe(shortA,mint,291),stageB+stripe(shortB,gold,291),ref,312);
  }

  return output;
}


  const preview=document.querySelector('#atlas #viewer');
  const updated=atlas();
  if(preview) for(const key of Object.keys(updated))mechanisms['old_'+key]=mechanisms[key];
  Object.assign(mechanisms,updated);
  let instance=0;
  // Keep the physiological phase and animation independent for every figure.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const running = new Set();
  const controllers = [];
  const classicPeriod=8500;
  const visible = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const controller = controllers.find(item => item.element === entry.target);
      if (controller) controller.setVisible(entry.isIntersecting);
    }
  }, {rootMargin:'80px'});
  let animationId = 0;
  function tick(now) {
    animationId = 0;
    for (const controller of running) controller.tick(now);
    if (running.size) animationId = requestAnimationFrame(tick);
  }
  function ensureLoop() {
    if (!animationId && running.size) animationId = requestAnimationFrame(tick);
  }

  const enlarged = document.createElement('dialog');
  enlarged.className = 'rx-enlarged';
  enlarged.setAttribute('aria-label', 'Увеличенная схема');
  enlarged.innerHTML = '<div class="rx-enlarged-controls"><button type="button" class="rx-close">Закрыть</button></div><p class="rx-enlarged-hint">Прокрутите рисунок по горизонтали для просмотра деталей.</p><div class="rx-enlarged-content"></div>';
  document.body.append(enlarged);
  const enlargedContent = enlarged.querySelector('.rx-enlarged-content');
  let originalPosition = null, enlargedElement = null, enlargeTrigger = null;
  enlarged.querySelector('.rx-close').addEventListener('click', () => enlarged.close());
  enlarged.addEventListener('close', () => {
    if (!enlargedElement) return;
    originalPosition.replaceWith(enlargedElement);
    enlargeTrigger.focus({preventScroll:true});
    originalPosition = enlargedElement = enlargeTrigger = null;
  });
  function enlarge(element, button) {
    if (enlarged.open) return;
    originalPosition = document.createComment('mechanism location');
    element.before(originalPosition);
    enlargedElement = element;
    enlargeTrigger = button;
    enlargedContent.append(element);
    enlarged.showModal();
  }

  function mount(element, keys) {
    const routeLink=element.closest('.np-case')?.querySelector('.np-to');
    const uid=++instance; let index=0, elapsed=0, last=0, onScreen=false, playing=!reducedMotion.matches, currentPhase=-1;
    let period=classicPeriod,switchAt=3500;
    element.className='rx-mechanism';
    element.innerHTML=`<div class="rx-mechanism-head"><h5></h5><div class="rx-mechanism-actions"><button type="button" class="rx-enlarge" aria-label="Увеличить рисунок">Увеличить</button><button type="button" class="rx-play" aria-label="Пауза анимации">Пауза</button></div></div><div class="rx-scenes" aria-label="Темы рисунков"></div><div class="rx-stage-buttons" aria-label="Стадия механизма"><button type="button" data-stage="0">До действия</button><button type="button" data-stage="1">После действия</button></div><div class="rx-diagram" role="img"></div><div class="rx-legend"></div><p class="rx-caption"></p><p class="rx-mechanism-source"><a target="_blank" rel="noopener noreferrer"></a></p>`;
    const heading=element.querySelector('h5'), play=element.querySelector('.rx-play'), diagram=element.querySelector('.rx-diagram'), caption=element.querySelector('.rx-caption'), legend=element.querySelector('.rx-legend'), source=element.querySelector('.rx-mechanism-source a'), tabs=element.querySelector('.rx-scenes'), stages=[...element.querySelectorAll('[data-stage]')];
    let rate=1;
    const speed=document.createElement('button');
    speed.type='button';speed.className='np-speed';speed.textContent='½×';speed.setAttribute('aria-label','Замедлить анимацию вдвое');speed.setAttribute('aria-pressed','false');
    play.before(speed);
    function applySpeed(){for(const a of diagram.getAnimations({subtree:true}))if(a.animationName)a.playbackRate=rate}
    speed.onclick=()=>{rate=rate===1?.5:1;speed.setAttribute('aria-pressed',String(rate!==1));applySpeed()};
    const sync = () => {
      const active=playing&&onScreen&&!document.hidden;
      element.dataset.playing=String(active);
      play.textContent=playing?'Пауза':'Продолжить';
      play.setAttribute('aria-label',playing?'Приостановить анимацию':'Продолжить анимацию');
      if(active){running.add(controller);ensureLoop();}else{running.delete(controller);last=0;}
    };
    const show = () => {
      const nextPhase=elapsed<switchAt?0:1;
      if(nextPhase===currentPhase) return;
      currentPhase=nextPhase;
      element.dataset.phase=String(nextPhase);if(rate!==1)applySpeed();
      const current=mechanisms[keys[index]];
      if(current.atlas){
        caption.replaceChildren(...[current.before,current.after].map((s,i)=>{
          const para=document.createElement('span');
          para.textContent=s;
          para.style.gridArea='1 / 1';
          para.style.visibility=i===nextPhase?'visible':'hidden';
          return para;
        }));
      }else caption.textContent=nextPhase===0?current.before:current.after;
      stages.forEach((stage,i)=>stage.setAttribute('aria-pressed',String(i===nextPhase)));
    };
    const render = (preserved=-1) => {
      const data=mechanisms[keys[index]];
      element.dataset.atlas=String(!!data.atlas);
      period=data.atlas?16000:classicPeriod;
      switchAt=data.atlas?7200:3500;
      elapsed=preserved>=0?(preserved?switchAt:0):(playing?0:switchAt);
      heading.textContent=data.title;
      if(routeLink) routeLink.href='atlas.html#'+keys[index];
      stages.forEach((stage,i)=>stage.textContent=(data.labels || ['До действия','После действия'])[i]);
      diagram.setAttribute('aria-label',data.title+'. '+data.before+' '+data.after);
      diagram.innerHTML=`<svg viewBox="0 0 480 ${data.height || 270}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${data.body.replaceAll('#az-', '#az'+uid+'-').replaceAll('id="az-', 'id="az'+uid+'-')}</svg>`;
      legend.innerHTML=data.legend.map(([color,label])=>`<span><i style="--rx-color:${color}"></i>${label}</span>`).join('');
      source.href=data.source[0];source.textContent=data.source[1];
      [...tabs.children].forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===index)));
      currentPhase=-1;show();sync();
    };
    const controller={element, setVisible(value){onScreen=value;sync();}, tick(now){if(last) elapsed=(elapsed+Math.min(now-last,100)*rate)%period;last=now;show();}, sync, preference(){playing=!reducedMotion.matches;last=0;if(!playing){elapsed=switchAt;show();}sync();}};
    if(keys.length>1){
      keys.forEach((key,i)=>{const button=document.createElement('button');button.type='button';button.textContent=mechanisms[key].title.split(' — ')[0];button.addEventListener('click',()=>{index=i;elapsed=playing?0:switchAt;last=0;render();});tabs.append(button);});
    }else tabs.hidden=true;
    play.addEventListener('click',()=>{playing=!playing;sync();});
    const enlargeButton=element.querySelector('.rx-enlarge');
    enlargeButton.addEventListener('click',()=>enlarge(element,enlargeButton));
    // Stage selection seeks the timeline. Only the playback control changes playing.
    stages.forEach((stage,i)=>stage.addEventListener('click',()=>{
      elapsed=i===0?0:switchAt;
      last=0;
      show();
    }));
    if(element===preview) element.selectScene=key=>{
      const same=keys[0].replace(/^old_/,'')===key.replace(/^old_/,'');
      keys[0]=key;last=0;render(same?currentPhase:-1);
    };
    controllers.push(controller);render();visible.observe(element);
  }
  document.querySelectorAll('[data-rx-mech]').forEach(element=>{
    const keys=element.dataset.rxMech.split(' ').filter(key=>mechanisms[key]);
    if(keys.length){
      mount(element,keys);
    }
  });
  function focusIllustration(){
    if(!location.hash.startsWith('#az-'))return;
    const chosen=location.hash.slice(4);
    for(const element of document.querySelectorAll('[data-rx-mech]')){
      const keys=element.dataset.rxMech.split(' ').filter(k=>mechanisms[k]);
      const ix=keys.indexOf(chosen);
      if(ix<0)continue;
      for(let parent=element.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
      element.id='az-'+chosen;
      if(keys.length>1)element.querySelectorAll('.rx-scenes button')[ix].click();
      requestAnimationFrame(()=>element.scrollIntoView({block:'center'}));
      break;
    }
  }
  focusIllustration();
  window.addEventListener('hashchange',focusIllustration);

function gallery(){
  const pages=[["renalStructure", "Путь мочи", "13", "Почка и фильтрация"], ["akiPre", "Кровоснабжение", "13"], ["akiIntrinsic", "Повреждение канальца", "13"], ["akiPost", "Обструкция", "13"], ["nephronLoss", "Потеря нефронов", "8"], ["dialysis", "Гемодиализ", "9"], ["proteinuria", "Белок в моче", "11", "Клубочек и осадок"], ["crescent", "Полулуние", "10"], ["hematuria", "Гематурия", "11"], ["casts", "Цилиндры", "11"], ["ifLinear", "Линейное свечение", "10"], ["ifGranular", "Гранулярное свечение", "10"], ["ifPauci", "Скудное свечение", "10"], ["amyloidAA", "Воспалительный", "7", "Амилоидоз"], ["amyloidAL", "Лёгкие цепи", "7"], ["colchicine", "Колхицин", "7"], ["daratumumab", "Даратумумаб", "7"], ["bortezomib", "Бортезомиб", "7"], ["edemaRenal", "Задержка натрия", "12", "Причины отёков"], ["edemaProtein", "Потеря белка", "12"], ["edemaHeart", "Венозный застой", "12"], ["edemaLiver", "Цирроз печени", "12"], ["albumin", "Альбумин", "nephrotic-syndrome"], ["renalAnemia", "Анемия", "9", "Осложнения"], ["mineralBone", "Минеральный обмен", "9"], ["hyperK", "Гиперкалиемия", "9"], ["enoxaparin", "Эноксапарин", "nephrotic-syndrome"], ["factorXa", "Ингибиторы фактора Xa", "nephrotic-syndrome"], ["arb", "Лозартан", "9", "Давление и диурез"], ["sglt", "Глифлозины", "9"], ["loop", "Фуросемид", "nephrotic-syndrome"], ["thiazide", "Тиазидные диуретики", "chronic-glomerulonephritis"], ["finerenone", "Финеренон", "9"], ["amlodipine", "Амлодипин", "9"], ["steroid", "Глюкокортикоиды", "7", "Иммунитет и инфекция"], ["calcineurin", "Кальциневрин", "nephrotic-syndrome"], ["cyclophosphamide", "Циклофосфамид", "7"], ["mmf", "Микофенолата мофетил", "nephrotic-syndrome"], ["azathioprine", "Азатиоприн", "nephrotic-syndrome"], ["plasmaExchange", "Плазмообмен", "10"], ["amoxicillin", "Амоксициллин", "acute-glomerulonephritis"], ["clavulanate", "Клавуланат", "acute-glomerulonephritis"], ["postGN", "После стрептококка", "acute-glomerulonephritis", "Клубочковые заболевания"], ["activeGN", "Нефрит при инфекции", "acute-glomerulonephritis"], ["igaMes", "Отложения в мезангии", "chronic-glomerulonephritis"], ["lupusWall", "Волчаночный нефрит", "chronic-glomerulonephritis"], ["mpgn", "Двойной контур мембраны", "chronic-glomerulonephritis"], ["minimal", "Минимальные изменения", "nephrotic-syndrome"], ["focal", "Очаговый склероз", "nephrotic-syndrome"], ["membrane", "Мембранозная нефропатия", "nephrotic-syndrome"], ["diabetic", "Диабетическая болезнь", "nephrotic-syndrome"], ["edemaDual", "Два пути к отёку", "nephrotic-syndrome", "Белковые потери и отёки"], ["thrombosis", "Венозный тромбоз", "nephrotic-syndrome"], ["opsonin", "Защита от бактерий", "nephrotic-syndrome"], ["lipids", "Нефротическая дислипидемия", "nephrotic-syndrome"], ["myxedema", "Микседема", "12"], ["lymphatic", "Лимфедема", "12"], ["ankle", "Амлодипин и отёки", "12"], ["attr", "Транстиретиновый амилоидоз", "7", "Хроническое повреждение"], ["beta2", "Диализный амилоидоз", "7"], ["arterioles", "Сосудистый нефросклероз", "8"], ["fibrosis", "Интерстициальный фиброз", "8"], ["cysts", "Поликистоз почек", "8"], ["acidosis", "Метаболический ацидоз", "9"], ["uremia", "Уремия и жидкость", "9"], ["pyuria", "Лейкоцитурия", "11", "Мочевой осадок и острое повреждение"], ["interstitial", "Интерстициальный нефрит", "13"], ["tma", "Тромботическая микроангиопатия", "13"], ["ritux", "Ритуксимаб", "10", "Лекарственные мишени"], ["tafamidis", "Тафамидис", "7"], ["calciumK", "Кальций при гиперкалиемии", "9"], ["insulinK", "Инсулин при гиперкалиемии", "9"]];
  const $=s=>document.querySelector(s),buttons=[],menu=$('#atlas select'),rail=$('.rail'),view=$('#viewer'),vers=[...document.querySelectorAll('.compare button')];
  let page=0,mode=1;
  pages.forEach(([key,name,num,section],i)=>{
    if(section){const h=document.createElement('b');h.textContent=section;rail.append(h)}
    const btn=document.createElement('button');
    btn.innerHTML=`<span>${String(i+1).padStart(2,'0')}</span>${name}`;
    btn.onclick=()=>go(i);buttons.push(btn);rail.append(btn);
    menu.add(new Option(`${i+1} · ${name}`,i));
  });
  const filter=document.querySelector('#np-find');
  const fit=()=>{
    const match=buttons.filter((b,i)=>{
      const [k,n]=pages[i];
      menu.options[i].disabled=b.hidden=menu.options[i].hidden=!(n+' '+mechanisms[k].title+' '+mechanisms[k].before+' '+mechanisms[k].after).toLowerCase().replaceAll('ё','е').includes(filter.value.trim().toLowerCase().replaceAll('ё','е'));
      return !b.hidden;
    });
    rail.querySelectorAll('b').forEach(h=>{let b=h.nextElementSibling;while(b&&b.hidden)b=b.nextElementSibling;h.hidden=!b||b.tagName==='B'});
    document.querySelector('#np-count').textContent=filter.value?'Найдено схем — '+match.length:'';
    menu.disabled=!match.length;$('#prev').disabled=$('#next').disabled=match.length<2;
    return match;
  };
  filter.oninput=()=>{const found=fit();if(found.length&&buttons[page].hidden)found[0].click()};
  filter.onkeydown=e=>{if(e.key==='Enter'){const [b]=fit();if(b)b.click()}};
  const go=i=>{
    const len=pages.length, step=i<page?-1:1;
    let j=(i+len)%len;
    for(let n=0;n<len;n++,j=(j+step+len)%len){
      if(!buttons[j].hidden){location.hash=pages[j][0];break}
    }
  };
  const show=()=>{
    const nextPage=Math.max(0,pages.findIndex(row=>row[0]===location.hash.slice(1)));if(nextPage!==page)mode=1;page=nextPage;
    const [key,name,id]=pages[page];
    const num=id==='acute-glomerulonephritis'?'1–4.2':id==='chronic-glomerulonephritis'?'3–4.4':id==='nephrotic-syndrome'?'5–4.6':id;
    menu.value=String(page);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===page)));
    vers.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
    $('#counter').textContent=`${page+1} / ${pages.length}`;
    $('#lesson').textContent=`К теме 4.${num} ↗`;
    $('#lesson').href=(/^\d+$/.test(id)?'question-4-'+id:id)+'.html#az-'+key;
    if(buttons[page].hidden){filter.value='';fit()}
    const btn=buttons[page],shift=btn.getBoundingClientRect().top-rail.getBoundingClientRect().top;
    if(shift<0||shift+btn.offsetHeight>rail.clientHeight)rail.scrollTop+=shift-rail.clientHeight/2;
    const compare=!!mechanisms['old_'+key];
    $('.compare').hidden=!compare;
    view.selectScene((mode||!compare)?key:'old_'+key);
  };
  mount(view,['renalStructure']);
  vers.forEach((b,i)=>b.onclick=()=>{mode=i;show()});
  $('#prev').onclick=()=>go(page-1);$('#next').onclick=()=>go(page+1);
  menu.onchange=()=>go(Number(menu.value));
  addEventListener('hashchange',show);show();
}

  if(preview)gallery();
  document.addEventListener('visibilitychange',()=>controllers.forEach(controller=>controller.sync()));
  reducedMotion.addEventListener('change',()=>controllers.forEach(controller=>controller.preference()));
})();
