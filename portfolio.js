const root = document.documentElement;
const toggle = document.getElementById('theme-toggle');
function updateThemeControl() {
  const dark = root.dataset.theme === 'dark';
  toggle.setAttribute('aria-pressed', String(dark));
}
updateThemeControl();
const stackButtons = [...document.querySelectorAll('[data-stack]')];
const stackLayers = [...document.querySelectorAll('[data-layer]')];
const stackDescriptions = [
  'Next.js powers routing, rendering and full-stack application features.',
  'React provides reusable components and interactive interfaces.',
  'Node.js runs backend services and handles API requests.'
];
function selectStack(index) {
  stackButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  stackLayers.forEach(layer => layer.classList.toggle('is-active', Number(layer.dataset.layer) === index));
  document.getElementById('stack-count').textContent = '0' + (index + 1) + ' / 03';
  document.getElementById('stack-description').textContent = stackDescriptions[index];
}
stackButtons.forEach((button, index) => button.addEventListener('click', () => selectStack(index)));
selectStack(0);
const navLinks = [...document.querySelectorAll('.nav a')];
const navSections = navLinks.map(link => document.querySelector(link.getAttribute('href')));
let navFrame = 0;
function updateNavigation() {
  navFrame = 0;
  let current = 0;
  navSections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= 120) current = index;
  });
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    current = navLinks.length - 1;
  }
  navLinks.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function scheduleNavigationUpdate() {
  if (!navFrame) navFrame = requestAnimationFrame(updateNavigation);
}
window.addEventListener('scroll', scheduleNavigationUpdate, { passive: true });
window.addEventListener('resize', scheduleNavigationUpdate);
document.addEventListener('toggle', scheduleNavigationUpdate, true);
updateNavigation();
toggle.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('profile-theme', root.dataset.theme); } catch (_) {}
  updateThemeControl();
});
const email = document.querySelector('a[href^="mailto:"]').getAttribute('href').slice(7);
const status = document.getElementById('copy-status');
document.getElementById('copy-email').addEventListener('click', async () => {
  try {
    if (!navigator.clipboard) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(email);
    status.textContent = 'Email copied to clipboard.';
  } catch (_) {
    status.textContent = 'Email: ' + email + ' (select to copy).';
  }
});
