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

  const mechanisms = {loop, thiazide, sglt, arb, amlodipine, albumin, steroid, finerenone, calcineurin, mmf, azathioprine, cyclophosphamide, enoxaparin, factorXa, amoxicillin, clavulanate, daratumumab, bortezomib};

  // Keep the physiological phase and animation independent for every figure.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const running = new Set();
  const controllers = [];
  const period = 8500, switchAt = 3500;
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
  enlarged.setAttribute('aria-label', 'Увеличенная схема механизма действия');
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
    let index=0, elapsed=0, last=0, onScreen=false, playing=!reducedMotion.matches, currentPhase=-1;
    if (!playing) elapsed=switchAt;
    element.className='rx-mechanism';
    element.innerHTML=`<div class="rx-mechanism-head"><h5></h5><div class="rx-mechanism-actions"><button type="button" class="rx-enlarge" aria-label="Увеличить рисунок">Увеличить</button><button type="button" class="rx-play" aria-label="Пауза анимации">Пауза</button></div></div><div class="rx-scenes" aria-label="Механизмы препаратов"></div><div class="rx-stage-buttons" aria-label="Стадия механизма"><button type="button" data-stage="0">До действия</button><button type="button" data-stage="1">После действия</button></div><div class="rx-diagram" role="img"></div><div class="rx-legend"></div><p class="rx-caption"></p><p class="rx-mechanism-source"><a target="_blank" rel="noopener noreferrer"></a></p>`;
    const heading=element.querySelector('h5'), play=element.querySelector('.rx-play'), diagram=element.querySelector('.rx-diagram'), caption=element.querySelector('.rx-caption'), legend=element.querySelector('.rx-legend'), source=element.querySelector('.rx-mechanism-source a'), tabs=element.querySelector('.rx-scenes'), stages=[...element.querySelectorAll('[data-stage]')];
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
      element.dataset.phase=String(nextPhase);
      caption.textContent=nextPhase===0?mechanisms[keys[index]].before:mechanisms[keys[index]].after;
      stages.forEach((stage,i)=>stage.setAttribute('aria-pressed',String(i===nextPhase)));
    };
    const render = () => {
      const data=mechanisms[keys[index]];
      heading.textContent=data.title;
      diagram.setAttribute('aria-label',data.title+'. '+data.before+' '+data.after);
      diagram.innerHTML=`<svg viewBox="0 0 480 ${data.height || 270}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${data.body}</svg>`;
      legend.innerHTML=data.legend.map(([color,label])=>`<span><i style="--rx-color:${color}"></i>${label}</span>`).join('');
      source.href=data.source[0];source.textContent=data.source[1];
      [...tabs.children].forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===index)));
      currentPhase=-1;show();sync();
    };
    const controller={element, setVisible(value){onScreen=value;sync();}, tick(now){if(last) elapsed=(elapsed+Math.min(now-last,100))%period;last=now;show();}, sync, preference(){playing=!reducedMotion.matches;last=0;if(!playing){elapsed=switchAt;show();}sync();}};
    if(keys.length>1){
      keys.forEach((key,i)=>{const button=document.createElement('button');button.type='button';button.textContent=mechanisms[key].title.split(' — ')[0];button.addEventListener('click',()=>{index=i;elapsed=playing?0:switchAt;last=0;render();});tabs.append(button);});
    }else tabs.hidden=true;
    play.addEventListener('click',()=>{playing=!playing;sync();});
    const enlargeButton=element.querySelector('.rx-enlarge');
    enlargeButton.addEventListener('click',()=>enlarge(element,enlargeButton));
    stages.forEach((stage,i)=>stage.addEventListener('click',()=>{playing=false;elapsed=i===0?0:switchAt;last=0;show();sync();}));
    controllers.push(controller);render();visible.observe(element);
  }
  document.querySelectorAll('[data-rx-mech]').forEach(element=>{
    const keys=element.dataset.rxMech.split(' ').filter(key=>mechanisms[key]);
    if(keys.length)mount(element,keys);
  });
  document.addEventListener('visibilitychange',()=>controllers.forEach(controller=>controller.sync()));
  reducedMotion.addEventListener('change',()=>controllers.forEach(controller=>controller.preference()));
})();
