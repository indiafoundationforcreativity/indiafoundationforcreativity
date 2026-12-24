/* Click a photo to see it larger */
const box = document.querySelector('.view'), big = box.querySelector('img');
document.querySelectorAll('.photos button').forEach(b => b.addEventListener('click', () => {
  const p = b.querySelector('img');
  big.src = p.src; big.alt = p.alt; box.showModal();
}));
box.addEventListener('click', e => { if (e.target !== big) box.close(); });

/* An event opens over the page and has its own address, such as what-we-do.html#palghar */
const stories = [...document.querySelectorAll('.story')];
let place = 0;
const show = () => {
  const want = stories.find(s => '#' + s.id === location.hash);
  stories.forEach(s => { if (s !== want && s.open) s.close(); });
  if (want && !want.open) { place = scrollY; want.showModal(); want.scrollTop = 0; scrollTo(0, place); }
};
const shut = () => { history.replaceState(null, '', location.pathname + location.search); show(); };
stories.forEach(s => {
  s.addEventListener('cancel', e => { if (e.target === s) { e.preventDefault(); shut(); } });
  s.querySelector('.shut').addEventListener('click', e => { e.preventDefault(); shut(); });
  let down; s.addEventListener('pointerdown', e => down = e.target === s);
  s.addEventListener('click', e => { if (down && e.target === s) shut(); });
});
addEventListener('hashchange', show); show();
