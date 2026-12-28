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

const preview = document.querySelector('#product-preview');
const photo = preview.querySelector('img');
for (const card of cards) {
  const title = card.querySelector('h3');
  const image = card.querySelector('.product-image');
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'preview-trigger';
  open.textContent = title.textContent;
  open.setAttribute('aria-haspopup', 'dialog');
  card.addEventListener('click', () => {
    photo.src = image.currentSrc || image.src;
    photo.alt = image.alt;
    preview.querySelector('h2').textContent = open.textContent;
    preview.querySelector('.price strong').textContent = card.querySelector('.price strong').textContent;
    open.focus({preventScroll:true});
    preview.showModal();
  });
  title.replaceChildren(open);
}
preview.querySelector('button').onclick = () => preview.close();
preview.onclick = event => {
  if (event.target === preview) preview.close();
};
