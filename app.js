const PHONE = '573104996083';
const $ = s => document.querySelector(s);
const toggle = $('.menu-toggle'), nav = $('#navigation');

// Menú móvil
function closeMenu() {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.firstElementChild.className = 'bi bi-list';
}
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.firstElementChild.className = open ? 'bi bi-x-lg' : 'bi bi-list';
});
nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); toggle.focus(); }
});

// Enlaces directos a WhatsApp
document.querySelectorAll('[data-wa]').forEach(a => {
  a.href = `https://wa.me/${PHONE}?text=${encodeURIComponent('Hola, buen día. Quisiera información sobre sus servicios.')}`;
  a.target = '_blank'; a.rel = 'noopener noreferrer';
});

// Selector de servicios -> mensaje de WhatsApp
const chips = [...document.querySelectorAll('.chips input')];
const name = $('#name'), note = $('#note'), bubble = $('#bubble');
const send = $('#send'), count = $('#count'), bar = $('#bar'), barCount = $('#bar-count');

const join = list => list.length > 1 ? list.slice(0, -1).join(', ') + ' y ' + list.at(-1) : list[0];

function buildMessage() {
  const groups = {};
  chips.filter(c => c.checked).forEach(c => (groups[c.dataset.g] ??= []).push(c.value));
  const who = name.value.trim();
  const lines = [`Hola, buen día.${who ? ' Soy ' + who + '.' : ''} Quisiera información sobre:`];
  for (const [g, items] of Object.entries(groups)) lines.push(`- ${g}: ${join(items)}`);
  if (note.value.trim()) lines.push('', note.value.trim());
  lines.push('', '¿Me cuentan disponibilidad y valores? Gracias.');
  return lines.join('\n');
}

function update() {
  const n = chips.filter(c => c.checked).length;
  const ready = n > 0;
  bubble.textContent = ready ? buildMessage() : 'Elige al menos un servicio y aquí aparecerá tu mensaje.';
  bubble.classList.toggle('empty', !ready);
  count.textContent = ready ? `${n} ${n === 1 ? 'opción elegida' : 'opciones elegidas'}` : '';
  barCount.textContent = ready ? `${n} ${n === 1 ? 'opción elegida' : 'opciones elegidas'}` : '';
  send.setAttribute('aria-disabled', String(!ready));
  send.href = ready ? `https://wa.me/${PHONE}?text=${encodeURIComponent(buildMessage())}` : '#';
  send.target = ready ? '_blank' : ''; send.rel = 'noopener noreferrer';
  bar.classList.toggle('has', ready && !panelVisible);
}

let panelVisible = false;
new IntersectionObserver(([e]) => { panelVisible = e.isIntersecting; update(); }).observe($('#mensaje'));

[...chips, name, note].forEach(el => el.addEventListener('input', update));
send.addEventListener('click', e => { if (send.getAttribute('aria-disabled') === 'true') e.preventDefault(); });
$('#reset').addEventListener('click', () => { chips.forEach(c => c.checked = false); update(); });
document.querySelectorAll('[data-pre]').forEach(a => a.addEventListener('click', () => {
  document.getElementById(a.dataset.pre).checked = true; update();
}));
update();
