const root = document.documentElement;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(hover: hover) and (pointer: fine)');
const icons = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  moon: '<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z"/>',
  external: '<path d="M7 17 17 7M8 7h9v9"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  check: '<path d="m4 12 5 5L20 6"/>'
};
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
$$('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
const toggle = $('#theme-toggle');
function syncTheme() {
  const dark = root.dataset.theme === 'dark';
  toggle.setAttribute('aria-pressed', String(dark));
  $('.theme-label').textContent = dark ? 'Light mode' : 'Dark mode';
  $('.theme-icon').innerHTML = icon(dark ? 'sun' : 'moon');
}
syncTheme();
toggle.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('profile-theme', root.dataset.theme); } catch (_) {}
  syncTheme();
});
const copy = $('#copy-email');
const status = $('#copy-status');
const email = $('a[href^="mailto:"]').getAttribute('href').slice(7);
$('.copy-icon').innerHTML = icon('copy');
let feedbackTimer;
copy.addEventListener('click', async () => {
  clearTimeout(feedbackTimer);
  try {
    await navigator.clipboard.writeText(email);
    $('.copy-icon').innerHTML = icon('check');
    copy.classList.add('copied');
    status.textContent = 'Email copied to clipboard.';
  } catch (_) {
    status.textContent = 'Email: ' + email + ' (select to copy).';
  }
  status.classList.add('show');
  feedbackTimer = setTimeout(() => {
    status.classList.remove('show');
    copy.classList.remove('copied');
    $('.copy-icon').innerHTML = icon('copy');
  }, 3000);
});
const stackButtons = $$('[data-stack]');
const layers = $$('[data-layer]');
const descriptions = [
  'Next.js powers routing, rendering and full-stack application features.',
  'React provides reusable components and interactive interfaces.',
  'Node.js runs backend services and handles API requests.'
];
let selected = 0;
function selectStack(index) {
  selected = index;
  stackButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  layers.forEach(layer => {
    const active = Number(layer.dataset.layer) === index;
    layer.classList.toggle('is-active', active);
    layer.style.setProperty('--lift', active ? '-9px' : '4px');
  });
  $('#stack-count').textContent = '0' + (index + 1) + ' / 03';
  $('#stack-description').textContent = descriptions[index];
  [$('#stack-count'), $('#stack-description')].forEach(el => {
    if (!reduced.matches) el.animate(
      [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 260, easing: 'ease-out' }
    );
  });
}
stackButtons.forEach((button, i) => button.addEventListener('click', () => selectStack(i)));
selectStack(0);
const visual = $('.stack-visual');
visual.addEventListener('pointermove', e => {
  if (!desktop.matches || reduced.matches) return;
  const r = visual.getBoundingClientRect();
  visual.style.setProperty('--tilt-x', ((e.clientY - r.top) / r.height - .5) * -5 + 'deg');
  visual.style.setProperty('--tilt-y', ((e.clientX - r.left) / r.width - .5) * 6 + 'deg');
});
visual.addEventListener('pointerleave', () => {
  visual.style.removeProperty('--tilt-x');
  visual.style.removeProperty('--tilt-y');
});
const nav = $('.nav');
const links = $$('.nav a');
const sections = links.map(link => $(link.getAttribute('href')));
let frame = 0;
function updateScroll() {
  frame = 0;
  const max = document.documentElement.scrollHeight - innerHeight;
  const progress = max > 0 ? scrollY / max : 0;
  $('.scroll-progress').style.transform = 'scaleX(' + progress + ')';
  let current = 0;
  let distance = Infinity;
  const center = innerHeight * .48;
  sections.forEach((section, i) => {
    const r = section.getBoundingClientRect();
    const d = r.top <= center && r.bottom >= center ? 0 : Math.min(Math.abs(r.top - center), Math.abs(r.bottom - center));
    if (d < distance) { current = i; distance = d; }
  });
  if (progress > .995) current = links.length - 1;
  links.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const active = links[current].getBoundingClientRect();
  const navRect = nav.getBoundingClientRect();
  nav.style.setProperty('--pill-x', active.left - navRect.left + 'px');
  nav.style.setProperty('--pill-w', active.width + 'px');
  if (!reduced.matches) {
    const drift = Math.min(scrollY, 500);
    visual.style.setProperty('--drift', drift * .012 + 'px');
    $('.kinetic-strip').style.setProperty('--shift', -drift * .12 + 'px');
  }
  const timeline = $('.timeline');
  const r = timeline.getBoundingClientRect();
  timeline.style.setProperty('--draw', Math.max(0, Math.min(1, (innerHeight * .8 - r.top) / r.height)));
}
function schedule() { if (!frame) frame = requestAnimationFrame(updateScroll); }
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
document.addEventListener('toggle', schedule, true);
updateScroll();

const skills = [...new Set($$('.skill-group li').map(el => el.textContent.trim()))];
const marquee = $('.skill-marquee');
[skills.filter((_, i) => i % 2 === 0), skills.filter((_, i) => i % 2 === 1)].forEach((row, i) => {
  const track = document.createElement('div');
  track.className = 'marquee-track row-' + i;
  for (let n = 0; n < 2; n++) {
    const group = document.createElement('div');
    group.className = 'marquee-group';
    if (n) group.setAttribute('aria-hidden', 'true');
    row.forEach(skill => {
      const item = document.createElement('span');
      item.textContent = skill;
      group.append(item);
    });
    track.append(group);
  }
  const mask = document.createElement('div');
  mask.className = 'marquee-mask';
  mask.append(track);
  marquee.append(mask);
});

const carousel = $('.project-grid');
const cards = $$('.project-card');
const meter = $('.carousel-progress');
function cardIndex() {
  const left = carousel.getBoundingClientRect().left;
  return cards.reduce((best, card, i) =>
    Math.abs(card.getBoundingClientRect().left - left) < Math.abs(cards[best].getBoundingClientRect().left - left) ? i : best, 0);
}
function goTo(i) {
  const card = cards[Math.max(0, Math.min(cards.length - 1, i))];
  carousel.scrollTo({ left: card.offsetLeft - carousel.firstElementChild.offsetLeft, behavior: reduced.matches ? 'instant' : 'smooth' });
}
$$('[data-step]').forEach(button => button.addEventListener('click', () => goTo(cardIndex() + Number(button.dataset.step))));
carousel.addEventListener('scroll', () => { meter.value = cardIndex() + 1; }, { passive: true });
let drag = null;
carousel.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.target.closest('a, button, summary')) return;
  drag = { x: e.clientX, left: carousel.scrollLeft };
  carousel.setPointerCapture(e.pointerId);
  carousel.classList.add('dragging');
});
carousel.addEventListener('pointermove', e => {
  if (drag) carousel.scrollLeft = drag.left - (e.clientX - drag.x);
  const card = e.target.closest('.project-card');
  if (card) {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', e.clientX - r.left + 'px');
    card.style.setProperty('--my', e.clientY - r.top + 'px');
  }
});
function endDrag() { drag = null; carousel.classList.remove('dragging'); }
carousel.addEventListener('pointerup', endDrag);
carousel.addEventListener('pointercancel', endDrag);

if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  }), { threshold: .08 });
  $$('.section, .project-card, .timeline-item').forEach((el, i) => {
    el.style.setProperty('--delay', (i % 4) * 65 + 'ms');
    el.classList.add('reveal');
    observer.observe(el);
  });
}
$$('details').forEach(details => {
  const summary = details.querySelector('summary');
  const body = document.createElement('div');
  body.className = 'disclosure-body';
  [...details.childNodes].filter(n => n !== summary).forEach(n => body.append(n));
  const inner = document.createElement('div');
  inner.append(...body.childNodes);
  body.append(inner);
  details.append(body);
  summary.addEventListener('click', e => {
    if (reduced.matches) return;
    e.preventDefault();
    if (!details.open) {
      details.open = true;
      requestAnimationFrame(() => details.classList.add('expanded'));
    } else {
      details.classList.remove('expanded');
      setTimeout(() => { if (!details.classList.contains('expanded')) details.open = false; }, 240);
    }
  });
});
