(() => {
  const scene = document.querySelector('.masthead .scene');
  const landscape = scene?.querySelector('svg.land');
  const house = landscape?.querySelector('.house');
  const door = house?.querySelector('.door');
  const knob = house?.querySelector('.knob');
  if (!door || !knob || scene.querySelector('.clinic-enter')) return;

  const svg = 'http://www.w3.org/2000/svg';
  function shape(tag, attributes) {
    const element = document.createElementNS(svg, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    return element;
  }

  const defs = shape('defs', {});
  const beamGradient = shape('linearGradient', {id: 'clinic-beam', x2: '14%', y2: '100%'});
  beamGradient.append(
    shape('stop', {'stop-color': '#ffd178', 'stop-opacity': '.75'}),
    shape('stop', {offset: '1', 'stop-color': '#ffd178', 'stop-opacity': '0'})
  );
  defs.append(beamGradient);
  landscape.prepend(defs);
  house.append(shape('path', {
    class: 'clinic-beam',
    d: 'M894 318H906L884 357Q853 378 792 383Q871 340 894 318Z',
    fill: 'url(#clinic-beam)'
  }));

  const frame = shape('rect', {
    class: 'clinic-doorway', x: '886', y: '290', width: '20', height: '30', rx: '1.5'
  });
  const leaf = shape('g', {class: 'clinic-door-leaf'});
  door.before(frame, leaf);
  leaf.append(door, knob);

  function animalDialog(id, theme, emoji, title, description, note) {
    const dialog = document.createElement('dialog');
    dialog.className = 'clinic-dialog ' + theme;
    dialog.id = id;
    dialog.setAttribute('aria-labelledby', id + '-title');
    dialog.innerHTML = `
      <div class="clinic-animal" aria-hidden="true">${emoji}</div>
      <h2 id="${id}-title">${title}</h2>
      <p>${description}</p>
      <p class="clinic-animal-note">${note}</p>
      <form method="dialog"><button class="clinic-dismiss" autofocus>Вернуться к учёбе</button></form>
    `;
    document.body.append(dialog);
    return dialog;
  }

  function entrance(parent, dialog, label, name, bounds) {
    const hitArea = shape('foreignObject', {class: name + '-hit-area', ...bounds});
    const button = document.createElement('button');
    button.type = 'button';
    button.className = name + '-enter';
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', dialog.id);
    hitArea.append(button);
    parent.append(hitArea);
    dialog.addEventListener('close', () => button.focus({preventScroll: true}));
    return button;
  }

  const dialog = animalDialog(
    'clinic-easter-egg', 'clinic-cat-dialog', '🐈', 'Ночной дежурный',
    'Пока ты разбираешь диагнозы, кот следит, чтобы в домике горел свет.',
    'Дежурный кот назначил тебе пять минут отдыха и кружку чая.'
  );
  const enter = entrance(landscape, dialog, 'Зайти в домик', 'clinic', {
    x: '802', y: '180', width: '230', height: '144'
  });
  scene.removeAttribute('aria-hidden');
  landscape.removeAttribute('aria-hidden');

  function fallingPetals(crown, taps, still) {
    const box = scene.getBoundingClientRect();
    const matrix = crown.getScreenCTM();
    const layer = document.createElement('span');
    layer.className = 'sakura-petal-shower';
    layer.setAttribute('aria-hidden', 'true');
    scene.append(layer);

    const animations = [];
    const origins = [[83,99],[130,145],[188,95],[218,130],[248,75]];
    const count = still ? taps + 2 : 5 + taps * 5;
    for (let index = 0; index < count; index++) {
      const petal = document.createElement('i');
      const [x, y] = origins[index % origins.length];
      const origin = new DOMPoint(x + Math.random() * 20, y + Math.random() * 20).matrixTransform(matrix);
      const drift = (Math.random() - .28) * 125;
      const fall = box.bottom - origin.y;
      petal.className = 'sakura-falling-petal';
      petal.style.left = `${origin.x - box.left}px`;
      petal.style.top = `${origin.y - box.top}px`;
      petal.style.setProperty('--petal-hue', index % 2 ? '#f3a5cc' : '#ffe1ec');
      layer.append(petal);
      const frames = still ? [{opacity: 1}, {opacity: 0}] : [
        {opacity: .95, transform: 'translate(0,0) rotate(0)'},
        {opacity: .9, transform: `translate(${drift * .45}px,${fall * .38}px) rotate(135deg)`},
        {opacity: 0, transform: `translate(${drift}px,${fall}px) rotate(310deg)`}
      ];
      animations.push(petal.animate(frames, {
        duration: still ? 420 : 1250 + Math.random() * 700,
        delay: still ? 0 : Math.random() * 200,
        easing: 'ease-in'
      }).finished);
    }

    if (taps === 3) {
      const fruit = document.createElement('span');
      fruit.className = 'sakura-falling-fruit';
      fruit.textContent = '🍒';
      const origin = new DOMPoint(162, 137).matrixTransform(matrix);
      const fall = Math.max(0, box.bottom - origin.y - 27);
      fruit.style.left = `${origin.x - box.left}px`;
      fruit.style.top = `${origin.y - box.top}px`;
      layer.append(fruit);
      const frames = still ? [{opacity: 1}, {opacity: 0}] : [
        {opacity: 1, transform: 'translate(0,0) rotate(-17deg)', offset: 0},
        {opacity: 1, transform: `translate(22px,${fall}px) rotate(28deg)`, offset: .62},
        {opacity: 1, transform: `translate(34px,${fall - 12}px) rotate(40deg)`, offset: .75},
        {opacity: 0, transform: `translate(43px,${fall}px) rotate(55deg)`, offset: 1}
      ];
      animations.push(fruit.animate(frames, {duration: still ? 600 : 1350}).finished);
    }
    Promise.allSettled(animations).then(() => layer.remove());
  }

  const tree = scene.querySelector('svg.tree');
  const crown = tree?.querySelector('.crown');
  if (crown) {
    tree.removeAttribute('aria-hidden');
    tree.classList.add('sakura-interactive');


    const owl = animalDialog(
      'sakura-easter-egg', 'sakura-owl-dialog', '🦉', 'Сова с сакуры',
      'Сова слышала, как ты шепчешь дифференциальный диагноз. Кажется, она тоже готовится к экзамену.',
      'Совет совы. Закрой конспект и объясни тему вслух. Можно мне. Угу.'
    );
    const treeButton = entrance(crown, owl, 'Потрясти сакуру', 'sakura', {
      x: '57', y: '79', width: '132', height: '112'
    });
    const status = document.createElement('span');
    status.className = 'sakura-status';
    status.setAttribute('role', 'status');
    scene.append(status);

    const tapsToOpen = 4;
    let taps = 0;
    let revealing = false;
    tree.addEventListener('click', event => {
      if (!event.target.closest('.crown') || revealing || owl.open || dialog.open) return;
      taps++;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches ||
        scene.closest('.masthead').classList.contains('paused');
      fallingPetals(crown, taps, still);
      const remaining = tapsToOpen - taps;
      status.textContent = remaining
        ? `Сакура сбросила лепестки. До подсказки осталось нажатий — ${remaining}.`
        : 'Сова проснулась.';
      if (remaining) return;

      revealing = true;
      window.setTimeout(() => {
        revealing = false;
        taps = 0;
        if (!document.querySelector('.clinic-dialog[open]') && treeButton.getClientRects().length) owl.showModal();
      }, still ? 0 : 490);
    });
  }

  function sceneEgg(parent, bounds, name, label, content, reveal) {
    const popup = animalDialog(name + '-easter-egg', name + '-dialog', ...content);
    const button = entrance(parent, popup, label, name, bounds);
    button.classList.add('scene-egg-enter');
    button.addEventListener('click', () => {
      if (document.querySelector('.clinic-dialog[open]')) return;
      if (reveal) reveal(popup);
      else popup.showModal();
    });
    return popup;
  }

  function drawingGroup(className, markup, attributes = {}) {
    const group = shape('g', {class: className, 'aria-hidden': 'true', ...attributes});
    group.innerHTML = markup;
    return group;
  }

  const car = landscape.querySelector('.car');
  if (car) {
    car.classList.add('winter-ambulance');
    sceneEgg(car, {x: '-58', y: '276', width: '116', height: '71'}, 'ambulance',
      'Заглянуть в скорую', ['🚑', 'Новогоднее дежурство',
        'Скорая на связи. В термосе ещё горячий чай, а на панели привязана маленькая ёлка.',
        'Пусть в новом году будет больше спокойных смен и людей, с которыми дежурить в радость.']);
  }

  const walker = landscape.querySelector('.walker');
  if (walker) {
    walker.classList.add('winter-walk');
    sceneEgg(walker, {x: '-18', y: '334', width: '76', height: '51'}, 'dog-walk',
      'Поздороваться с собакой', ['🐕', 'Обход территории',
        'Пёс проверил дорожку, почуял мандарин и решил, что обход можно считать законченным.',
        'Тёплый шарф, свежий воздух и кто-то, кто радуется, когда ты приходишь домой. Вот и весь список пожеланий.']);
  }

  const deer = drawingGroup('winter-deer-shape', `
    <path d="M3 16c3-4 9-5 15-3l5-3 3-6 4 1 4 2-1 3-5 1-3 7-6 2c-5 2-10 2-14 0Z"/>
    <path d="m8 18-5 5-6 1m13-5-3 6-5 2m17-8 7 3 6-2m-11-3 8 2 6-2m-7-12-2-5 1-4m-1 6-4-3m6 5 2-6 3-2m-3 5 4-2"
      fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  `, {id: 'winter-deer-shape'});
  defs.append(deer);

  const flight = shape('g', {class: 'winter-flight'});
  flight.append(drawingGroup('winter-sleigh-art', `
    <path d="M-19 10h-8m3-6v10m-15 9h-5m2-3v6" stroke="currentColor" stroke-width="1.1" opacity=".65"/>
    <path d="M-3 15H35q6 0 8-7l3 2q-1 13-13 15H9Q1 23-3 15Z"/>
    <path d="M1 27q2 4 8 4h27q8 0 10-5m-32-3-3 7m20-6 2 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M0 16Q-4 10 1 8q-5-3-1-6 7-2 14 9l2 5ZM17 16q-2-8 6-11l7 3 5 8Z"/>
    <circle cx="25" cy="3" r="4.3"/>
    <path d="m19 2 3-7 7 1 3 5-6-2Z"/>
    <path d="M31 12Q50 9 63 17l30-4 10-1" fill="none" stroke="currentColor" stroke-width="1.15"/>
    <use href="#winter-deer-shape" x="48" y="2"/>
    <use href="#winter-deer-shape" x="90" y="-3"/>
  `));
  landscape.insertBefore(flight, house);
  sceneEgg(flight, {x: '-32', y: '-12', width: '170', height: '53'}, 'sleigh',
    'Поймать сани Деда Мороза', ['❄️', 'Письмо с зимнего неба',
      'С Новым годом! Пусть на экзамене попадётся вопрос, который ты успел объяснить своими словами.',
      'А после экзамена пусть будет время выспаться, увидеть близких и погулять под снегом. Дед Мороз.']);

  const burrowClip = shape('clipPath', {id: 'winter-burrow-clip'});
  burrowClip.append(shape('rect', {x: '-40', y: '-75', width: '80', height: '76'}));
  defs.append(burrowClip);
  const burrow = shape('g', {class: 'winter-burrow', transform: 'translate(1046 393)'});
  burrow.append(drawingGroup('winter-burrow-ground', `
    <ellipse rx="23" ry="7" fill="#584638"/>
    <ellipse rx="19" ry="4.8" fill="#241f23"/>
    <path d="M-26 1q-2-8-7-11m12 6q0-9-3-13M22 1q3-10 9-13m-8 6q4-9 4-13"
      fill="none" stroke="var(--grass, #536951)" stroke-width="2" stroke-linecap="round"/>
  `));
  burrow.append(drawingGroup('winter-marmot-crop', `
    <g class="winter-marmot">
      <path d="M-16 0c-4-7-1-22 8-26 8-4 20 1 24 11L17 0Z" fill="#9d7050" stroke="#483329" stroke-width="1.7"/>
      <path d="M-9 0q-4-9-1-13 9-5 17 2 2 5 1 11Z" fill="#d2a679"/>
      <g class="winter-marmot-paw">
        <path d="M12-6q9-2 14-13 2-4 0-5-3-1-5 4-4 6-10 7" fill="#a47754" stroke="#483329" stroke-width="1.6" stroke-linecap="round"/>
      </g>
      <path d="M-12-33q-4-8-9-5-4 3 2 9m29-4q4-8 9-5 4 3-2 9"
        fill="#ab7e5d" stroke="#483329" stroke-width="1.7"/>
      <path d="M-19-24c-1-11 8-17 19-17s20 6 19 17c0 10-9 15-19 15s-19-5-19-15Z"
        fill="#b48761" stroke="#483329" stroke-width="1.8"/>
      <path d="M-12-21q3-7 12-4 9-3 12 4 3 8-12 9-15-1-12-9Z" fill="#e1b990"/>
      <g class="winter-marmot-expression">
        <ellipse cx="-8" cy="-27" rx="1.6" ry="2.1" fill="#282026"/>
        <ellipse cx="8" cy="-27" rx="1.6" ry="2.1" fill="#282026"/>
        <path d="M-3-22q3-2 6 0 0 2-3 3-3-1-3-3Zm3 3v3m-4-1q4 4 8 0"
          fill="none" stroke="#392832" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M-2-15h4v3h-4Z" fill="#fff2df" stroke="#6b4d43" stroke-width=".65"/>
      </g>
    </g>
  `, {'clip-path': 'url(#winter-burrow-clip)'}));
  burrow.append(drawingGroup('winter-burrow-lip', `
    <path d="M-24 0Q-14 5 0 5t24-5" fill="none" stroke="#735945" stroke-width="2" stroke-linecap="round"/>
    <path d="M-21 2l-5-5m10 6-2-6m35 6 4-6" fill="none" stroke="#86936b" stroke-width="1.6" stroke-linecap="round"/>
  `));
  landscape.append(burrow);
  const marmot = sceneEgg(burrow, {x: '-33', y: '-45', width: '66', height: '54'}, 'marmot',
    'Заглянуть в траву', ['', 'Байбак проснулся',
      'Байбак вылез, помахал лапой и отправился досыпать до весны.',
      'Его пожелание на Новый год — иногда разрешать себе поспать подольше.'], popup => {
      if (burrow.classList.contains('winter-burrow-open')) return;
      burrow.classList.add('winter-burrow-open');
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches ||
        scene.closest('.masthead').classList.contains('paused');
      window.setTimeout(() => {
        if (!document.querySelector('.clinic-dialog[open]')) popup.showModal();
        else burrow.classList.remove('winter-burrow-open');
      }, still ? 320 : 1150);
    });
  const portrait = shape('svg', {class: 'marmot-portrait', viewBox: '-40 -57 80 74'});
  portrait.append(drawingGroup('marmot-portrait-backdrop', `
    <circle cy="-20" r="32" fill="#f3c78d" fill-opacity=".12"/>
    <path d="M-27-31v-8m-4 4h8m46 4v-10m-5 5h10M-22-9v-5m-2.5 2.5h5"
      fill="none" stroke="#f8d59c" stroke-opacity=".82" stroke-width="1.3" stroke-linecap="round"/>
    <ellipse cy="5" rx="24" ry="4" fill="#171016" opacity=".3"/>
    <path d="M12 1q17 4 18-8 1-3-3-2-5 4-15 4Z" fill="#7f5039" stroke="#4b322a" stroke-width="1.7"/>
  `));

  const smilingMarmot = burrow.querySelector('.winter-marmot').cloneNode(true);
  smilingMarmot.removeAttribute('class');
  smilingMarmot.querySelector('.winter-marmot-expression').replaceWith(drawingGroup('marmot-smile', `
    <path d="M-11-26q3-4 6 0m10 0q3-4 6 0" fill="none" stroke="#392832" stroke-width="1.6" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-22" rx="2.3" ry="1.35" fill="#d97871" opacity=".65"/>
    <ellipse cx="12" cy="-22" rx="2.3" ry="1.35" fill="#d97871" opacity=".65"/>
    <path d="M-3-22q3-2 6 0-1 2-3 2t-3-2Z" fill="#49313a"/>
    <path d="M-7-19Q0-15 7-19 6-12 0-12t-7-7Z" fill="#59333b" stroke="#49313a" stroke-width=".85"/>
    <path d="M-2.4-17.5h4.8v2.4h-4.8Z" fill="#fff2df"/>
    <path d="M0-17.5v2.4" stroke="#a57e6b" stroke-width=".65"/>
  `));
  portrait.append(smilingMarmot, drawingGroup('marmot-portrait-feet', `
    <ellipse cx="-11" cy="1" rx="7" ry="4" fill="#b48761" stroke="#483329" stroke-width="1.5"/>
    <ellipse cx="11" cy="1" rx="7" ry="4" fill="#b48761" stroke="#483329" stroke-width="1.5"/>
  `));
  marmot.querySelector('.clinic-animal').replaceChildren(portrait);
  marmot.addEventListener('close', () => burrow.classList.remove('winter-burrow-open'));

  let opening = false;
  enter.addEventListener('click', () => {
    if (opening || dialog.open) return;
    opening = true;
    scene.classList.add('clinic-opening');
    const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !scene.closest('.masthead').classList.contains('paused');
    window.setTimeout(() => {
      opening = false;
      if (enter.getClientRects().length && !document.querySelector('.clinic-dialog[open]')) dialog.showModal();
      else scene.classList.remove('clinic-opening');
    }, animate ? 230 : 0);
  });
  dialog.addEventListener('close', () => {
    scene.classList.remove('clinic-opening');
  });
})();

(() => {
 const header=document.querySelector('#masthead');
 const mode=matchMedia('(prefers-color-scheme:dark)');
 const color=()=>header.toggleAttribute('data-dusk',document.documentElement.dataset.theme==='dark'||(!document.documentElement.dataset.theme&&mode.matches));
 color();
 mode.addEventListener('change',color);
 new MutationObserver(color).observe(document.documentElement,{attributeFilter:['data-theme']});
 const icons=['M4 3h16v18H4zM8 8h8M8 12h8M8 16h4','M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14','M19 11V5H4v15h15v-4M9 10l4 4 9-10'];
 document.querySelectorAll('#home .sp-links a').forEach((a,i)=>a.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'));
 const panels=document.querySelectorAll('[data-organ-motion]');
 const observe=new IntersectionObserver(events=>events.forEach(e=>e.target.classList.toggle('sc-rest',!e.isIntersecting)),{rootMargin:'60px'});
 panels.forEach(e=>observe.observe(e.id==='home'?e.querySelector('.sp-grid'):e));
})();
