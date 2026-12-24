/* The enquiry window, for Donate (footer) and the Inspire buttons.
   Web3Forms (https://web3forms.com) delivers the message to the address its access key was made for,
   info@opolis.in. The key is meant to be public. To change the address, make a new key there.
   If sending fails, the visitor is offered Gmail or their own email app instead. */
const TO = 'info@opolis.in', KEY = 'a50bf4c6-efd2-4db6-a1aa-2bb6df9560b2';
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
    const answer = await fetch('https://api.web3forms.com/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: AbortSignal.timeout(15000),
      body: JSON.stringify({ access_key: KEY, subject: subjectLine, from_name: 'IFC website', replyto: email, botcheck: field._honey.value ? true : undefined, name, email, message })
    });
    const reply = await answer.json(); ok = answer.ok && reply.success === true;
    if (!ok) console.warn('Web3Forms:', answer.status, reply.message || reply.body?.message);
  } catch (error) { console.warn('Web3Forms:', error.message); }
  button.disabled = false; button.textContent = 'Send';
  if (ok) { field.message.value = ''; preset = ''; }
  face(ok ? 'sent' : 'failed'); win.querySelector(ok ? '.sent button' : '.failed a').focus();
});
win.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => win.close()));
win.querySelector('[data-back]').addEventListener('click', () => face('ask'));
let down; win.addEventListener('pointerdown', e => down = e.target === win);
win.addEventListener('click', e => { if (down && e.target === win) win.close(); });
