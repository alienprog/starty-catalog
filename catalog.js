const query = document.querySelector('input');
const chips = document.querySelector('.chips');
const cards = [...document.querySelectorAll('article')];
const normalize = text => text.toLowerCase().replaceAll('ё','е').trim();
function filter(){
  const category = chips.querySelector('[aria-pressed=true]').textContent;
  let count = 0;
  for(const card of cards){
    card.hidden = (category !== 'Все' && category !== card.dataset.category) || !normalize(card.textContent).includes(normalize(query.value));
    if(!card.hidden) count++;
  }
  document.querySelector('[role=status]').textContent = count ? 'Найдено наград: ' + count : 'Ничего не найдено. Измените запрос или категорию.';
}
chips.onclick = e => {
  if(!e.target.matches('button')) return;
  for(const button of chips.children) button.setAttribute('aria-pressed',String(button===e.target));
  filter();
};
query.oninput = filter;
query.hidden = chips.hidden = false;
filter();
