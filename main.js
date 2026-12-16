const switcher = document.querySelector('.switcher');
const experiments = switcher.querySelectorAll('button');

function showExperiment(selected) {
  for (const button of experiments) {
    const figure = document.getElementById(button.getAttribute('aria-controls'));
    button.setAttribute('aria-pressed', button === selected);
    figure.setAttribute('aria-hidden', button !== selected);
  }
}

for (const button of experiments) {
  button.addEventListener('click', () => showExperiment(button));
}
showExperiment(experiments[0]);
switcher.hidden = false;

const nav = document.querySelectorAll('.sections a');
const sections = [...nav].map(link => document.querySelector(link.hash));

let currentLink;
function highlightSection() {
  let index = sections.length - 1;
  if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 2) {
    while (index > 0 && sections[index].getBoundingClientRect().top > window.innerHeight * .35) index--;
  }
  if (currentLink === nav[index]) return;
  if (currentLink) currentLink.removeAttribute('aria-current');
  currentLink = nav[index];
  currentLink.setAttribute('aria-current', 'location');
}
highlightSection();
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('resize', highlightSection);

const viewer = document.querySelector('dialog');
const viewport = viewer.querySelector('.viewport');
const image = new Image();
viewport.append(image);
const zoom = viewer.querySelector('.zoom');

function setZoom(enlarge, x = .5, y = .5) {
  viewport.classList.toggle('enlarged', enlarge);
  zoom.textContent = enlarge ? 'Zoom out' : 'Zoom in';
  if (enlarge) {
    viewport.scrollLeft = x * image.clientWidth - viewport.clientWidth / 2;
    viewport.scrollTop = y * image.clientHeight - viewport.clientHeight / 2;
    viewport.focus({ preventScroll: true });
  }
}

function clickedPoint(event) {
  const rect = event.target.getBoundingClientRect();
  if (!event.detail) return [.5, .5];
  return [(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height];
}

for (const link of document.querySelectorAll('.figure')) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !viewer.showModal) return;
    event.preventDefault();
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    viewer.showModal();
    setZoom(window.innerWidth < 700, ...clickedPoint(event));
  });
}

zoom.addEventListener('click', () => setZoom(!viewport.classList.contains('enlarged')));
image.addEventListener('click', event => setZoom(!viewport.classList.contains('enlarged'), ...clickedPoint(event)));
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
