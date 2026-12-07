document.querySelectorAll('.study-page').forEach(section => {
  const input = section.querySelector('[data-study-query]');
  const choices = [...section.querySelectorAll('[data-study-filter]')];
  const groups = [...section.querySelectorAll('.study-group')];
  const result = section.querySelector('.study-result');
  const normalize = value => value.toLocaleLowerCase('ru').replace(/ё/g, 'е');
  let readyOnly = false;

  function update() {
    const words = normalize(input.value).trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const group of groups) {
      let visible = 0;
      for (const row of group.querySelectorAll('[data-question]')) {
        const description = normalize(row.querySelector('.num').textContent + ' ' + row.querySelector('.txt').textContent);
        const match = (!readyOnly || row.dataset.question === 'ready') && words.every(word => description.includes(word));
        row.hidden = !match;
        if (match) visible++;
      }
      group.hidden = visible === 0;
      const jump = section.querySelector('.study-aside a[href="#' + group.id + '"]');
      if (jump) jump.hidden = group.hidden;
      count += visible;
    }
    result.textContent = count ? 'Показано ' + count + ' из ' + section.dataset.total : 'В этом разделе ничего не найдено.';
  }

  for (const choice of choices) choice.addEventListener('click', () => {
    readyOnly = choice.dataset.studyFilter === 'ready';
    for (const option of choices) option.setAttribute('aria-pressed', String(option === choice));
    update();
  });
  input.addEventListener('input', update);
});
