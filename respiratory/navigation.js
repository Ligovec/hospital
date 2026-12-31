const jump = document.querySelector('#jump');
if (jump) {
  const number = new URLSearchParams(location.search).get('q');
  const target = Array.from(document.querySelectorAll('.answer')).find(answer => answer.dataset.number === number);
  if (target) {
    jump.href = '#' + target.id;
    jump.textContent = 'К ответу ' + number + ' ↓';
    jump.hidden = false;
  }
}
const field = document.querySelector('#filter');
if (field) {
  const questions = Array.from(document.querySelectorAll('.index-section li'));
  const sections = Array.from(document.querySelectorAll('.index-section'));
  const status = document.querySelector('#filter-status');
  const normalize = value => value.toLocaleLowerCase('ru').replaceAll('ё', 'е');
  document.querySelector('.finder').hidden = false;
  const filter = () => {
    const terms = normalize(field.value).trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const question of questions) {
      const content = normalize(question.textContent + ' ' + question.dataset.keywords);
      question.hidden = !terms.every(term => content.includes(term));
      if (!question.hidden) count++;
    }
    for (const section of sections) section.hidden = !section.querySelector('li:not([hidden])');
    status.textContent = count ? 'Показано ' + count + ' из ' + questions.length : 'Совпадений нет. Попробуйте номер билета или часть слова.';
  };
  field.addEventListener('input', filter);
  filter();
}
