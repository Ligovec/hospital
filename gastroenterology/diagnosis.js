(() => {
  const panel = document.querySelector('#dx-search');
  const input = panel.querySelector('#dx-query');
  const clear = panel.querySelector('button');
  const status = panel.querySelector('output');
  const results = panel.querySelector('ul');

  const normalize = value => value.toLocaleLowerCase('ru')
    .replace(/ё/g, 'е')
    .replace(/[‐‑–—−]/g, '-')
    .replace(/[^\p{L}\p{N}.+/-]+/gu, ' ')
    .trim();

  const entries = [...document.querySelectorAll('.gi-diagnosis-item')].map(item => {
    const section = item.closest('.gi-diagnosis');
    const question = section.closest('section[id^="q5"]');
    const heading = question.querySelector(':scope > h2').textContent;
    const number = section.dataset.question;
    const title = item.querySelector('h4').textContent;
    const details = item.querySelector('dl').textContent;
    const terms = normalize([number, heading, title, details, item.dataset.terms].join(' '));
    return {hash: '#' + item.id, number, title, terms};
  });
  const resultLimit = 12;

  function update() {
    const query = normalize(input.value).split(/\s+/).filter(Boolean);
    clear.disabled = !input.value;
    results.replaceChildren();
    if (!query.length) {
      status.textContent = 'По названию исследования, показателю или номеру вопроса.';
      return;
    }
    const matches = entries.filter(entry => query.every(term => entry.terms.includes(term)));
    status.textContent = !matches.length ? 'Совпадений нет.' :
      matches.length <= resultLimit ? 'Найдено: ' + matches.length :
      'Показано ' + resultLimit + ' из ' + matches.length + '. Уточните запрос.';
    for (const match of matches.slice(0, resultLimit)) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      const number = document.createElement('b');
      const title = document.createElement('span');
      link.href = match.hash;
      number.textContent = match.number;
      title.textContent = match.title;
      link.append(number, title);
      row.append(link);
      results.append(row);
    }
  }

  input.addEventListener('input', update);
  clear.addEventListener('click', () => {
    input.value = '';
    update();
    input.focus();
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape' && input.value) {
      event.preventDefault();
      clear.click();
    }
  });
  results.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    document.getElementById(link.hash.slice(1))?.focus({preventScroll: true});
  });
  panel.hidden = false;
  update();
})();
