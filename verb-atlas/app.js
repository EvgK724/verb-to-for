const icons = {
 cards:'<rect x="6" y="6" width="14" height="14" rx="2"/><path d="M3 15V5a2 2 0 0 1 2-2h10"/>',
 quiz:'<path d="m13 2-9 12h7l-1 8 10-13h-8z"/>',
 saved:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/>',
 phones:'<path d="M4 14v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="12" width="4" height="8" rx="2"/><rect x="17" y="12" width="4" height="8" rx="2"/>',
 sound:'<path d="m11 5-5 4H3v6h3l5 4zM15 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14"/>',
 stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
 next:'<path d="m9 5 7 7-7 7"/>', prev:'<path d="m15 5-7 7 7 7"/>',
 check:'<path d="m4 12 5 5L20 6"/>', layers:'<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>'
};
const icon = name => '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">'+icons[name]+'</svg>';
const $ = sel => document.querySelector(sel);
const labels = {cards:'Карточки',quiz:'Практика',saved:'Избранное'};
function load(key,fallback){try{return JSON.parse(localStorage.getItem('verb-atlas:'+key)) ?? fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem('verb-atlas:'+key,JSON.stringify(value))}catch{}}
let tab='cards', index=Number(load('index',0)), quiz=null, currentAudio=null, timer;
if(!Number.isInteger(index)||!pairs[index])index=0;
const compactCards = matchMedia('(max-width: 700px), (max-height: 530px)');
let selectedForm = 'ing';
let saved=new Set(Array.isArray(load('saved',[]))?load('saved',[]):[]);
function message(value){$('#notice').textContent=value;clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',2500)}
function stopAudio(){if(currentAudio){currentAudio.pause();currentAudio=null}document.querySelectorAll('.playing').forEach(b=>{b.classList.remove('playing');b.innerHTML=icon('sound')+'Слушать';b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Слушать пример с '+(b.dataset.sound==='ing'?'герундием':'инфинитивом'))})}
function listen(kind,button){const wasActive=button.classList.contains('playing');stopAudio();if(wasActive)return;const audio=new Audio('./audio/'+pairs[index].slug+'-'+kind+'.mp3');currentAudio=audio;button.classList.add('playing');button.innerHTML=icon('stop')+'Остановить';button.setAttribute('aria-pressed','true');button.setAttribute('aria-label','Остановить озвучку');audio.onended=()=>{if(currentAudio===audio)stopAudio()};audio.play().catch(()=>{if(currentAudio===audio){stopAudio();message('Запись не загрузилась. Откройте тренажёр с интернетом и попробуйте ещё раз.')}})}
const idList=()=>pairs.map((_,i)=>i).filter(i=>tab!=='saved'||saved.has(pairs[i].slug));
function setTab(next){tab=next;if(tab==='saved'&&!saved.has(pairs[index].slug))index=idList()[0]??index;if(tab==='quiz'&&!quiz)startQuiz();render()}
function move(i){index=i;save('index',index);render()}
function toggleSaved(){let s=pairs[index].slug;if(saved.has(s)){saved.delete(s);message('Удалено из избранного')}else{saved.add(s);message('Добавлено в избранное')}save('saved',[...saved]);if(tab==='saved'&&!saved.has(s))index=idList()[0]??index;render()}
function section(kind,obj){return '<article class="formcard '+kind+'"><div class="tag">'+(kind==='ing'?'Герундий':'Инфинитив')+'</div><h3 lang="en" class="formula">'+pairs[index].verb.toLowerCase()+' <b>'+obj.form+'</b></h3><p class="meaning">'+obj.meaning+'</p><p lang="en" class="example">'+obj.en.replace(obj.highlight,'<strong>'+obj.highlight+'</strong>')+'</p><p class="translation">'+obj.ru+'</p><button type="button" class="sound" data-sound="'+kind+'" aria-label="Слушать пример с '+(kind==='ing'?'герундием':'инфинитивом')+'" aria-pressed="false">'+icon('sound')+'Слушать</button></article>'}
function deck() {
  const pair = pairs[index];
  const list = idList();
  const position = list.indexOf(index);
  const last = position === list.length - 1;
  const bookmarked = saved.has(pair.slug);
  const bookmarkLabel = bookmarked ? 'Удалить из избранного' : 'Добавить в избранное';
  const options = list.map(i =>
    `<option value="${i}" ${i === index ? 'selected' : ''}>${pairs[i].verb}</option>`
  ).join('');
  return `<div class="deck study" data-side="${selectedForm}">
    <div class="deckhead">
      <span class="mode-label kicker">${icon('layers')}Пара ${String(index + 1).padStart(2,'0')} / 07</span>
      <button class="small" id="bookmark" aria-label="${bookmarkLabel}" aria-pressed="${bookmarked}">${icon('saved')}</button>
    </div>
    <div class="cardtitle">
      <div class="verb-heading">
        <h2 lang="en">${pair.verb}</h2>
        <span class="pick-chevron">${icon('next')}</span>
        <select id="verbPicker" aria-label="Выбрать глагол, сейчас ${pair.verb}">${options}</select>
      </div>
      <p>${pair.ru}</p>
    </div>
    <div class="form-switch" role="group" aria-label="Форма глагола">
      <button type="button" data-form="ing" aria-pressed="${selectedForm === 'ing'}">Герундий</button>
      <button type="button" data-form="to" aria-pressed="${selectedForm === 'to'}">Инфинитив</button>
    </div>
    <div class="pairgrid">${section('ing',pair.ing)}${section('to',pair.to)}</div>
    <div class="controls">
      <button type="button" class="step" id="prev" ${position === 0 ? 'disabled' : ''}>${icon('prev')}Назад</button>
      <span class="progress" role="img" aria-label="Пара ${position + 1} из ${list.length}">${list.map((_, i) => '<i class="'+(i === position ? 'on' : '')+'"></i>').join('')}</span>
      <button type="button" class="step" id="next">${last ? 'К практике '+icon('quiz') : 'Дальше '+icon('next')}</button>
    </div>
  </div>`;
}

function showForm(form) {
  if (form === selectedForm) return;
  stopAudio();
  selectedForm = form;
  const deck = document.querySelector('.study');
  deck.dataset.side = form;
  for (const button of deck.querySelectorAll('[data-form]')) {
    button.setAttribute('aria-pressed', button.dataset.form === form);
  }
  syncFormAccess();
}

function syncFormAccess() {
  for (const panel of document.querySelectorAll('.pairgrid .formcard')) {
    const inactive = compactCards.matches && !panel.classList.contains(selectedForm);
    if (inactive && panel.querySelector('.playing')) stopAudio();
    panel.toggleAttribute('inert', inactive);
  }
}
compactCards.addEventListener('change', syncFormAccess);

function startQuiz(){const shuffled=[...pairs];for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}const missed=load('missed',[]);if(Array.isArray(missed))shuffled.sort((a,b)=>Number(missed.includes(b.slug))-Number(missed.includes(a.slug)));quiz={items:shuffled.slice(0,5),pos:0,answer:null,score:0,wrong:[]}}
function render() {
  const stage = $('#stage');
  document.body.dataset.view = tab;
  const previousPair = stage.dataset.pair;
  const previousFocus = document.activeElement;
  const focusedPair = previousFocus?.dataset.pair;
  stopAudio();
  document.querySelectorAll('nav button').forEach(button => {
    button.classList.toggle('active', tab === button.dataset.tab);
    button.setAttribute('aria-pressed', tab === button.dataset.tab);
  });
  const list = idList();
  const showingPair = tab !== 'quiz' && list.length > 0;
  $('#verbList').innerHTML = list.map(i => {
    const active = showingPair && i === index;
    return `<button class="verb ${active ? 'active' : ''}" data-pair="${i}" aria-pressed="${active}">
      <span class="idx">${String(i + 1).padStart(2,'0')}</span>
      <span class="name" lang="en">${pairs[i].verb}</span>${active ? icon('next') : ''}
    </button>`;
  }).join('');
  $('.section-title h2').textContent = tab === 'saved' ? 'Избранное' : 'Коллекция';
  $('.count').textContent = list.length+' '+(['пара','пары','пары','пары'][list.length-1] || 'пар');

  if (tab === 'quiz') {
    stage.innerHTML = renderPractice();
    if (previousFocus?.matches("[data-answer], #continue, #again")) {
      document.getElementById("practice-title").focus({preventScroll:true});
    }
  } else if (showingPair) {
    stage.innerHTML = deck();
    syncFormAccess();
  } else {
    stage.innerHTML = '<div class="deck empty">'+icon('saved')+'<h2>Избранные пары</h2><p>Нажмите на закладку в карточке, чтобы сохранить пару для повторения.</p><button id="review" class="primary">К карточкам</button></div>';
  }

  stage.dataset.pair = showingPair ? String(index) : '';
  if (showingPair && previousPair && previousPair !== String(index)) {
    stage.firstElementChild.classList.add(index > Number(previousPair) ? 'pair-forward' : 'pair-backward');
  }
  if (focusedPair !== undefined) {
    document.querySelector('[data-pair="'+focusedPair+'"]')?.focus({preventScroll:true});
  } else if (previousFocus?.id && !previousFocus.isConnected) {
    document.getElementById(previousFocus.id)?.focus({preventScroll:true});
  }
}
function choosePair(i) {
  if (tab === 'quiz') {
    tab = 'cards';
    location.hash = 'cards';
  }
  move(i);
}
document.addEventListener('change', event => {
  if (event.target.id === 'verbPicker') choosePair(Number(event.target.value));
});
document.querySelectorAll('nav button').forEach(button => {
  button.innerHTML = icon(button.dataset.tab) + labels[button.dataset.tab];
});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.form){showForm(b.dataset.form)}else if(b.dataset.tab){location.hash=b.dataset.tab;setTab(b.dataset.tab)}else if(b.dataset.pair!==undefined){choosePair(+b.dataset.pair)}else if(b.dataset.sound)listen(b.dataset.sound,b);else if(b.id==='bookmark')toggleSaved();else if(b.id==='prev'||b.id==='next'){const list=idList(),pos=list.indexOf(index)+(b.id==='next'?1:-1);if(pos===list.length){location.hash='quiz';setTab('quiz')}else if(pos>=0)move(list[pos])}else if(b.dataset.answer!==undefined&&quiz.answer===null){const p=quiz.items[quiz.pos];quiz.answer=+b.dataset.answer;let missed=new Set(load('missed',[]));if(quiz.answer===p.quiz.correct){quiz.score++;missed.delete(p.slug)}else{quiz.wrong.push(p);missed.add(p.slug)}save('missed',[...missed]);render()}else if(b.id==='continue'){quiz.pos++;quiz.answer=null;render()}else if(b.id==='again'){startQuiz();render()}else if(b.id==='review'){if(quiz?.wrong.length)index=pairs.indexOf(quiz.wrong[0]);location.hash='cards';setTab('cards')}});
function route(){const hash=location.hash.slice(1);if(labels[hash]&&tab!==hash)setTab(hash)}
window.addEventListener('hashchange',route);
$('#metaBook').innerHTML=icon('cards')+'7 пар глаголов';
$('#metaAudio').innerHTML=icon('phones')+'Озвучка Ryan';
render();route();
