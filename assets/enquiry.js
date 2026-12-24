/* The enquiry window, for Donate (footer) and the Inspire buttons.
   FormSubmit (https://formsubmit.co) delivers the message to the address below. The very first message
   makes FormSubmit email that address an activation link; nothing arrives until someone there clicks it.
   If sending fails, the visitor is offered Gmail or their own email app instead. */
const TO = 'info@opolis.in';
const win = document.querySelector('.enquiry'), form = win.querySelector('form'), field = form.elements;
const button = win.querySelector('#send');
let subjectLine = '', preset = '';
const face = name => ['ask', 'sent', 'failed'].forEach(n => win.querySelector('.' + n).hidden = n !== name);
document.querySelectorAll('[data-idea]').forEach(b => b.addEventListener('click', e => {
  e.preventDefault(); win.querySelector('#idea').textContent = b.dataset.idea; face('ask');
  subjectLine = b.dataset.subject || `IFC enquiry: ${b.dataset.idea}`;
  if (!field.message.value.trim() || field.message.value === preset) field.message.value = b.dataset.message || ''; // keep anything the visitor typed
  preset = b.dataset.message || '';
  win.showModal();
}));
form.addEventListener('submit', async e => {
  e.preventDefault(); if (button.disabled) return;
  const name = field.name.value.trim(), email = field.email.value.trim(), message = field.message.value.trim();
  const subject = encodeURIComponent(subjectLine), body = encodeURIComponent(`${message}\n\n${name}\n${email}`.replace(/\r?\n/g, '\r\n'));
  win.querySelector('#gmail').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${TO}&su=${subject}&body=${body}`;
  win.querySelector('#mail').href = `mailto:${TO}?subject=${subject}&body=${body}`;
  button.disabled = true; button.textContent = 'Sending';
  let ok = false;
  try {
    const answer = await fetch(`https://formsubmit.co/ajax/${TO}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ _subject: subjectLine, _replyto: email, _template: 'table', _honey: field._honey.value, name, email, message })
    });
    ok = answer.ok && String((await answer.json()).success) === 'true';
  } catch { }
  button.disabled = false; button.textContent = 'Send';
  if (ok) { field.message.value = ''; preset = ''; }
  face(ok ? 'sent' : 'failed'); win.querySelector(ok ? '.sent button' : '.failed a').focus();
});
win.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => win.close()));
win.querySelector('[data-back]').addEventListener('click', () => face('ask'));
let down; win.addEventListener('pointerdown', e => down = e.target === win);
win.addEventListener('click', e => { if (down && e.target === win) win.close(); });
