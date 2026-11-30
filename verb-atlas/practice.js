function renderPractice() {
  const {items, pos, answer, score, wrong} = quiz;
  const total = items.length;
  const finished = pos === total;
  const answered = answer !== null;
  const current = Math.min(pos + 1, total);
  const progress = items.map((_, i) =>
    '<i class="' + (i < pos || i === pos && answered ? 'filled' : i === pos ? 'current' : '') + '"></i>'
  ).join('');

  let title, prompt, example = '', explanation = '', actions;
  if (finished) {
    title = 'Верно ' + score + ' из ' + total;
    prompt = wrong.length
      ? 'Повторите ' + (wrong.length === 1 ? 'пару ' : 'пары ') + wrong.map(pair => pair.verb).join(', ') + '.'
      : 'Все пять форм выбраны верно.';
    actions = '<button type="button" class="practice-main" id="again">Ещё пять заданий</button><button type="button" id="review">К карточкам</button>';
  } else {
    const item = items[pos].quiz;
    title = answered ? (answer === item.correct ? 'Верно' : 'Правильная форма') : 'Выберите форму';
    prompt = answered ? '' : item.scene;
    const blank = answered
      ? '<strong>' + item.options[item.correct] + '</strong>'
      : '<span class="practice-blank" role="img" aria-label="пропуск">___</span>';
    example = '<p class="practice-sentence" lang="en">' + item.gap.replace('___', blank) + '</p>';
    if (answered) {
      explanation = '<p class="practice-context">' + item.why + '</p>';
      actions = '<button type="button" class="practice-main" id="continue">' +
        (current === total ? 'Результат' : 'Следующее задание') + '</button>';
    } else {
      actions = item.options.map((option, i) =>
        '<button type="button" lang="en" data-answer="' + i + '">' + option + '</button>'
      ).join('');
    }
  }

  return `<article class="practice" aria-labelledby="practice-title">
    <div class="practice-frame">
      <div class="practice-top">
        <span>${finished ? 'Практика завершена' : 'Задание ' + current + ' из ' + total}</span>
        <span class="practice-progress" aria-hidden="true">${progress}</span>
      </div>
      <div class="practice-body">
        <h2 class="practice-title" id="practice-title" tabindex="-1">${title}</h2>
        ${prompt ? '<p class="practice-context">' + prompt + '</p>' : ''}
        ${example}${explanation}
      </div>
      <div class="practice-actions">${actions}</div>
    </div>
  </article>`;
}
