const codes = [...document.querySelectorAll('.code')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function sweep(code) {
  if (reduced.matches) return;
  code.classList.remove('sweep');
  code.classList.add('dim');
  code.getBoundingClientRect();
  code.classList.add('sweep');
  code.classList.remove('dim');
  const lines = code.querySelectorAll('.l').length;
  clearTimeout(code.sweepTimer);
  code.sweepTimer = setTimeout(() => code.classList.remove('sweep'), lines * 24 + 600);
}

function select(tabs, tab, focus) {
  for (const other of tabs) {
    const selected = other === tab;
    other.setAttribute('aria-selected', selected);
    other.tabIndex = selected ? 0 : -1;
    document.getElementById(other.getAttribute('aria-controls')).hidden = !selected;
  }
  if (focus) tab.focus();
  const code = document.getElementById(tab.getAttribute('aria-controls')).querySelector('.code');
  if (code) sweep(code);
}

for (const list of document.querySelectorAll('[role="tablist"]')) {
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  for (const tab of tabs) {
    tab.addEventListener('click', () => select(tabs, tab, false));
    tab.addEventListener('keydown', (event) => {
      const i = tabs.indexOf(tab);
      const next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(tabs, tabs[(next + tabs.length) % tabs.length], true);
    });
  }
}

// The install panels are all visible without JavaScript, so hide them here, and open the one a link names.
const apps = [...document.querySelectorAll('.apps [role="tab"]')];
const linked = apps.find((tab) => `#${tab.getAttribute('aria-controls')}` === location.hash);
for (const tab of apps) {
  const selected = tab === (linked ?? apps[0]);
  tab.setAttribute('aria-selected', selected);
  tab.tabIndex = selected ? 0 : -1;
  document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
}

const swatches = [...document.querySelectorAll('[data-colour]')];
let pinned = null;

function show(colour) {
  for (const code of codes) {
    if (colour) code.dataset.focus = colour;
    else delete code.dataset.focus;
  }
}

for (const button of swatches) {
  const colour = button.dataset.colour;
  button.addEventListener('pointerenter', (event) => event.pointerType === 'mouse' && show(colour));
  button.addEventListener('pointerleave', () => show(pinned));
  button.addEventListener('focus', () => show(colour));
  button.addEventListener('blur', () => show(pinned));
  button.addEventListener('click', () => {
    pinned = pinned === colour ? null : colour;
    for (const other of swatches) other.setAttribute('aria-pressed', other.dataset.colour === pinned);
    show(pinned);
  });
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function flash(element, text, original) {
  element.textContent = text;
  clearTimeout(element.resetTimer);
  element.resetTimer = setTimeout(() => (element.textContent = original), 1500);
}

for (const button of document.querySelectorAll('.copy')) {
  button.addEventListener('click', async () => {
    const code = button.parentElement.querySelector('code');
    if (await copy(code.textContent)) flash(button, 'Copied', 'Copy');
    else {
      getSelection().selectAllChildren(code);
      flash(button, 'Press Ctrl+C', 'Copy');
    }
  });
}

for (const swatch of document.querySelectorAll('.swatch')) {
  const name = swatch.querySelector('span');
  const label = name.textContent;
  swatch.addEventListener('click', async () => {
    const hex = swatch.querySelector('code').textContent;
    flash(name, (await copy(hex)) ? 'Copied' : 'Copy failed', label);
  });
}

sweep(codes[0]);
document.documentElement.classList.add('ready');
