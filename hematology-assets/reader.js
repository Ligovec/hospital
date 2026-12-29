(() => {
  const sections = [...document.querySelectorAll('.lesson-body > section')];
  const toc = document.querySelector('.lesson-toc');
  const hero = document.querySelector('.lesson-hero');
  const title = document.title;
  const outline = document.createElement('details');
  outline.className = 'answer-outline';
  const wide = matchMedia('(min-width: 53rem)');
  outline.open = wide.matches;
  wide.addEventListener('change', () => outline.open = wide.matches);
  toc.after(outline);
  let current, from;
  function link(parent, text, href) {
    const a = document.createElement('a');
    a.textContent = text;
    a.href = href;
    parent.append(a);
  }
  function show() {
    const target = document.getElementById(location.hash.slice(1));
    const page = target?.closest('.lesson-body > section');
    const question = page?.classList.contains('question');
    if (question) from = page.id;
    for (const section of sections) section.hidden = section !== page;
    document.body.classList.toggle('reading', !!page);
    hero.hidden = toc.hidden = !!page;
    outline.hidden = !page;
    if (page && current !== page) {
      const summary = document.createElement('summary');
      summary.textContent = question ? 'План ответа · 3.' + page.id.slice(2) : 'Навигация';
      const nav = document.createElement('nav');
      nav.setAttribute('aria-label',summary.textContent);
      outline.replaceChildren(summary, nav);
      outline.open = wide.matches;
      if (question) {
        page.querySelectorAll(':scope > h3').forEach((heading,i) => {
          heading.id ||= page.id + '-part-' + (i+1);
          link(nav, heading.textContent, '#' + heading.id);
        });
      } else if (from) link(nav, '← К вопросу 3.' + from.slice(2), '#' + from);
      if (page.id !== 'review') link(nav, 'Перед экзаменом', '#review');
      if (page.id !== 'sources') link(nav, 'Источники и сокращения', '#sources');
      link(nav, 'Атлас схем', 'atlas.html#all-plates');
      link(nav, 'Содержание главы', '#content');
    }
    for (const a of outline.querySelectorAll('a')) {
      if (a.hash === location.hash) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    const change = current !== page;
    current = page;
    document.title = page ? page.querySelector('h2').textContent.trim() + ' · Гематология' : title;
    if (change && page) {
      const h = page.querySelector('h2');
      h.tabIndex = -1;
      h.focus({preventScroll:true});
    }
    if (target && target !== page && target.id !== 'content') {
      target.scrollIntoView({block:'start',behavior:'instant'});
    } else scrollTo({top:0,behavior:'instant'});
  }
  outline.addEventListener('click', e => {
    if (!wide.matches && e.target.closest('a')) outline.open = false;
  });
  addEventListener('hashchange', show);
  show();
})();
