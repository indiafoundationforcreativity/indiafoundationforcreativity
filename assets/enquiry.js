/* Inspire: the enquiry window. It writes the email; the visitor's own email app or Gmail sends it.
   Without this file the buttons still open an email directly. */
const TO = 'info@opolis.in';
const win = document.querySelector('.enquiry'), form = win.querySelector('form'), title = win.querySelector('#idea');
const ask = win.querySelector('.ask'), sent = win.querySelector('.sent');
const message = form.elements.message;
let subjectLine = '', preset = '';
const face = done => { ask.hidden = done; sent.hidden = !done; };
document.querySelectorAll('[data-idea]').forEach(b => b.addEventListener('click', e => {
  e.preventDefault(); title.textContent = b.dataset.idea; face(false);
  subjectLine = b.dataset.subject || `IFC enquiry: ${b.dataset.idea}`;
  if (!message.value.trim() || message.value === preset) message.value = b.dataset.message || ''; // keep anything the visitor typed
  preset = b.dataset.message || '';
  win.showModal();
}));
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = form.elements.name.value.trim(), text = form.elements.message.value.trim();
  const subject = encodeURIComponent(subjectLine);
  const body = encodeURIComponent(`${text}\n\n${name}`.replace(/\r?\n/g, '\r\n'));
  win.querySelector('#gmail').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${TO}&su=${subject}&body=${body}`;
  location.href = `mailto:${TO}?subject=${subject}&body=${body}`;
  face(true); sent.querySelector('[data-close]').focus();
});
win.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => win.close()));
win.querySelector('[data-back]').addEventListener('click', () => face(false));
let down; win.addEventListener('pointerdown', e => down = e.target === win);
win.addEventListener('click', e => { if (down && e.target === win) win.close(); });
