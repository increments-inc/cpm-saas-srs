const menu = document.querySelector('.nav-menu');
const compact = window.matchMedia('(max-width: 900px)');
const links = [...menu.querySelectorAll('a[href^="#"]')];
const headings = links.map(link => document.getElementById(link.hash.slice(1)));
const mobileButton = document.querySelector('.mobile-view');
const mobileDialog = document.querySelector('#mobile-dialog');
const languageSwitch = document.querySelector('.language-switch');
const alternatePage = languageSwitch.getAttribute('href');
let activeLink = links[0];
let pending = false;

function syncMenu() {
  menu.open = !compact.matches;
}

function updateSection() {
  pending = false;
  const offset = parseFloat(getComputedStyle(headings[0]).scrollMarginTop) + 2;
  const index = headings.findLastIndex(heading => heading.getBoundingClientRect().top <= offset);
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const link = atEnd ? links.at(-1) : links[Math.max(0, index)];
  languageSwitch.href = link === links[0] ? alternatePage : alternatePage + link.hash;
  if (link === activeLink) return;
  activeLink.removeAttribute('aria-current');
  link.setAttribute('aria-current', 'location');
  activeLink = link;
  if (!compact.matches) {
    const bounds = link.getBoundingClientRect();
    const panel = menu.getBoundingClientRect();
    if (bounds.bottom > panel.bottom) menu.scrollTop += bounds.bottom - panel.bottom;
    if (bounds.top < panel.top) menu.scrollTop -= panel.top - bounds.top;
  }
}

function queueUpdate() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(updateSection);
}

menu.addEventListener('click', event => {
  if (compact.matches && event.target.closest('a')) menu.open = false;
});
menu.addEventListener('keydown', event => {
  if (compact.matches && event.key === 'Escape') {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
if (typeof mobileDialog.showModal === 'function') {
  mobileButton.setAttribute('aria-haspopup', 'dialog');
  mobileButton.form.addEventListener('submit', event => {
    event.preventDefault();
    mobileDialog.showModal();
  });
}
window.addEventListener('scroll', queueUpdate, { passive: true });
window.addEventListener('resize', queueUpdate);
window.addEventListener('pageshow', queueUpdate);
compact.addEventListener('change', syncMenu);
syncMenu();
queueUpdate();
