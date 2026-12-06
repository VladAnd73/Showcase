// Theme toggle (architecture 4.5): Auto -> Light -> Dark -> Auto. Auto = no data-theme and no
// stored key, so the page follows prefers-color-scheme. theme-init.js applied the stored choice.
const root = document.documentElement;
const button = document.querySelector('[data-theme-toggle]');
const status = document.querySelector('[data-theme-status]');
const NEXT = { auto: 'light', light: 'dark', dark: 'auto' };
const NAME = { auto: 'Auto', light: 'Light', dark: 'Dark' };

function save(theme) {
  try {
    if (theme === 'auto') localStorage.removeItem('theme');
    else localStorage.setItem('theme', theme);
  } catch { /* storage blocked: the choice lasts for this page view only */ }
}

function show(theme) {
  button.querySelector('[data-theme-label]').textContent = `Theme: ${NAME[theme]}`;
  button.dataset.state = theme;
}

if (button) {
  let theme = ['light', 'dark'].includes(root.dataset.theme) ? root.dataset.theme : 'auto';
  show(theme);
  button.hidden = false;
  button.addEventListener('click', () => {
    theme = NEXT[theme];
    if (theme === 'auto') delete root.dataset.theme;
    else root.dataset.theme = theme;
    save(theme);
    show(theme);
    if (status) status.textContent = `Theme set to ${NAME[theme]}`;
  });
}
