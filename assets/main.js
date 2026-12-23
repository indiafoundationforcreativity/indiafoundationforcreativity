/* Click a photo to see it larger */
const box = document.querySelector('dialog'), big = box.querySelector('img');
document.querySelectorAll('.photos button').forEach(b => b.addEventListener('click', () => {
  const p = b.querySelector('img');
  big.src = p.src; big.alt = p.alt; box.showModal();
}));
box.addEventListener('click', e => { if (e.target !== big) box.close(); });
