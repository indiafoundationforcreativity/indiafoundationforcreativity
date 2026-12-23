/* Inspire: previous and next. Swiping and scrolling work without this file. */
const list = document.querySelector('#slides'), count = document.querySelector('#count');
const prev = document.querySelector('#prev'), next = document.querySelector('#next'), total = list.children.length;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const step = () => list.children[1].offsetLeft - list.children[0].offsetLeft;
const at = () => Math.round(list.scrollLeft / step());
let goal = 0;
const go = n => { goal = (n + total) % total; list.scrollTo({ left: goal * step(), behavior: calm ? 'auto' : 'smooth' }); };
const show = () => { count.textContent = `${at() + 1} / ${total}`; };
let still;
list.addEventListener('scroll', () => { show(); clearTimeout(still); still = setTimeout(() => goal = at(), 150); }, { passive: true });
prev.addEventListener('click', () => go(goal - 1));
next.addEventListener('click', () => go(goal + 1));
list.addEventListener('keydown', e => {
  if (e.target !== list || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
  e.preventDefault(); go(goal + (e.key === 'ArrowRight' ? 1 : -1));
});
addEventListener('resize', () => list.scrollTo({ left: goal * step(), behavior: 'auto' }));
document.querySelector('.turn').hidden = false; show();
