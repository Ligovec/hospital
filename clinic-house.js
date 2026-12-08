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
  house.prepend(shape('path', {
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
    x: '826', y: '220', width: '140', height: '104'
  });
  scene.removeAttribute('aria-hidden');
  landscape.removeAttribute('aria-hidden');

  function enrichTree(crown) {
    const bark = shape('g', {class: 'sakura-bark-detail', 'aria-hidden': 'true'});
    bark.append(
      shape('path', {d: 'M100 443C105 397 96 352 115 320 M110 427C112 396 106 375 109 357 M115 399Q114 372 122 343 M95 425Q88 438 81 442 M123 403Q133 432 145 442'}),
      shape('path', {d: 'M127 301Q232 226 342 169 M133 281Q153 222 174 180 M105 299Q75 250 58 211 M369 157Q417 138 471 128'}),
      shape('ellipse', {cx: '108', cy: '382', rx: '3', ry: '8', transform: 'rotate(-8 108 382)'})
    );
    crown.querySelector('.shade').before(bark);

    const shoots = shape('g', {class: 'sakura-shoots', 'aria-hidden': 'true'});
    shoots.append(shape('path', {d: 'M150 274Q183 245 206 244T245 218 M194 237Q208 229 214 210 M257 216Q298 200 326 171 M302 192Q318 174 320 157 M146 232Q157 206 174 193 M96 288Q78 273 59 272 M406 146Q429 161 455 147 M209 189Q234 161 249 156'}));
    for (const [x, y] of [[245,218],[214,210],[326,171],[320,157],[174,193],[59,272],[455,147],[249,156]]) {
      shoots.append(shape('ellipse', {class: 'sakura-bud', cx: x, cy: y, rx: '3.2', ry: '2', transform: `rotate(-28 ${x} ${y})`}));
    }
    crown.querySelector('.fws').before(shoots);

    const pattern = shape('g', {id: 'sakura-stamens'});
    pattern.append(shape('path', {d: 'M0 0L0 -2.6M0 0L2.5 -.8M0 0L1.5 2.1M0 0L-1.5 2.1M0 0L-2.5 -.8'}));
    const flowerDefs = shape('defs', {});
    flowerDefs.append(pattern);
    crown.prepend(flowerDefs);
    crown.querySelectorAll('.fw').forEach(flower => {
      flower.append(shape('use', {class: 'sakura-stamens', href: '#sakura-stamens', 'aria-hidden': 'true'}));
    });
  }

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
    enrichTree(crown);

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
        if (!dialog.open && treeButton.getClientRects().length) owl.showModal();
      }, still ? 0 : 490);
    });
  }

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
