const aside = document.querySelector('aside');
const index = document.querySelector('#indice');
const toggle = document.querySelector('#toggle');
const search = document.querySelector('input[type=search]');
const results = document.querySelector('.results');
const mobile = matchMedia('(max-width:940px)');
const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const entries = [...index.querySelectorAll('a')].map(link => {
  const section = document.querySelector(link.hash);
  link.dataset.number = section.querySelector('h2 span').textContent;
  return {link, section, text:normalize(section.textContent)};
});

function menu(open) {
  index.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  aside.scrollTop = 0;
}
function resize() {
  toggle.hidden = !mobile.matches;
  menu(!mobile.matches);
}
aside.classList.add('enhanced');
toggle.onclick = () => menu(index.hidden);
mobile.addEventListener('change', resize);
resize();

let current;
function track() {
  const visible = entries.filter(entry => !entry.section.hidden);
  const active = visible.filter(entry => entry.section.getBoundingClientRect().top <= 125).pop() || visible[0];
  if (current === active) return;
  current?.link.removeAttribute('aria-current');
  current = active;
  if (!current) return;
  current.link.setAttribute('aria-current', 'location');
  if (mobile.matches) return;
  const y = current.link.getBoundingClientRect().top - aside.getBoundingClientRect().top;
  if (y < 62 || y + current.link.offsetHeight > aside.clientHeight)
    aside.scrollTop += y - aside.clientHeight / 2;
}
addEventListener('scroll', track, {passive:true});
addEventListener('load', track);

function filter(text) {
  const terms = normalize(text.trim()).split(/\s+/);
  let count = 0;
  for (const {link, section, text} of entries) {
    const found = terms.every(term => text.includes(term));
    section.hidden = link.parentElement.hidden = !found;
    if (found) count++;
  }
  results.hidden = !text.trim();
  results.querySelector('span').textContent = count === 1 ? '1 seção encontrada' :
    count ? count + ' seções encontradas' : 'Nenhum resultado. Tente “voz” ou “chat”.';
  track();
}
search.parentElement.hidden = false;
search.oninput = () => {
  if (mobile.matches) menu(false);
  filter(search.value);
  document.querySelector('.layout').scrollIntoView();
};
function clearSearch() {
  search.value = '';
  filter('');
}
results.querySelector('button').onclick = () => {
  clearSearch();
  search.focus({preventScroll:true});
  document.querySelector('.layout').scrollIntoView();
};
function reveal(hash) {
  const target = document.getElementById(hash.slice(1));
  if (target?.hidden) clearSearch();
  if (mobile.matches) menu(false);
  return target;
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link) reveal(link.hash);
});
addEventListener('hashchange', () => reveal(location.hash)?.scrollIntoView());
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobile.matches && !index.hidden) {
    menu(false);
    toggle.focus();
  }
});

for (const key of document.querySelectorAll('#comandos kbd')) {
  const command = key.textContent.replace(/ [<\[].*$/, '');
  const copy = document.createElement('button');
  copy.className = 'copy';
  copy.title = 'Copiar ' + command;
  copy.setAttribute('aria-label', copy.title);
  copy.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/></svg>';
  const icon = copy.firstChild;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(command);
      copy.textContent = 'Copiado!';
    } catch {
      window.prompt('Copie o comando', command);
    }
    setTimeout(() => copy.replaceChildren(icon), 1800);
  };
  key.after(copy);
}
