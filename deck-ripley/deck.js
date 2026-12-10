const viewport = document.querySelector('#viewport');
const stage = document.querySelector('#stage');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const overview = document.querySelector('#overview');
const appDialog = document.querySelector('#app-dialog');
const outline = document.querySelector('#outline');
const locationLabel = document.querySelector('#location');
const progress = document.querySelector('#progress');
const fullscreen = document.querySelector('#fullscreen');
const compact = matchMedia('(max-width: 760px), (max-aspect-ratio: 4/5)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const positions = new Map(scenes.map((scene, index) => [scene.id, index]));
const number = (index) => String(index + 1).padStart(2, '0');

stage.innerHTML = scenes.map((scene, index) => `
  <section class="scene ${scene.tone}${index === 0 ? ' scene-hero' : ''}" id="${scene.id}" hidden inert aria-label="${scene.title}">
    ${index === 0 ? scene.body : `<header class="scene-head">
      <p class="overline section-kicker">${icon(({Diagnóstico:'eye','Diseño del servicio':'route','Experiencia digital':'form','Modelo de negocio':'cards',Cierre:'check',Anexo:'box'})[scene.section] ?? 'form')}${scene.section}</p>
      <h1 tabindex="-1">${scene.title}</h1>
      ${scene.lead ? `<p class="lead">${scene.lead}</p>` : ''}
    </header><div class="scene-body">${scene.body}</div>`}
  </section>`).join('');
outline.innerHTML = scenes.map((scene, index) => `
  <a href="#${scene.id}" data-goto="${scene.id}"><span aria-hidden="true">${number(index)}</span>${scene.title}</a>`).join('');

const slides = Array.from(stage.children);

/* Coreografía de entrada: cada bloque recibe un efecto (data-fx) y un retraso escalonado (--d). */
const ATOMIC = new Set(['ARTICLE', 'FIGURE', 'LI', 'BLOCKQUOTE', 'P', 'H1', 'H2', 'H3', 'A', 'BUTTON', 'IMG', 'TABLE', 'SECTION']);
const KEEP_WHOLE = '.hero-art, .sequence-art, .canvas-figure, .empathy-center, .data-callout, .demo-visual, .try-phone, .qr-stage, .confetti, .precedent, .closing';
function effectFor(element) {
  if (element.matches('figure, img, .demo-visual, .try-phone')) return 'zoom';
  if (element.matches('blockquote, .closing')) return 'blur';
  if (element.matches('.rows > article, .try-steps > li')) return 'left';
  if (element.matches('.business-canvas > article, .empathy-wheel > article, .empathy-outcomes > article, .empathy-center, .qr-stage')) return 'pop';
  return 'up';
}
function collect(element, depth, items) {
  for (const child of element.children) {
    if (child.matches('.confetti, .hero-art')) continue;
    const wrapper = !ATOMIC.has(child.tagName) && !child.matches(KEEP_WHOLE) && child.children.length > 1 && depth < 3;
    if (wrapper) collect(child, depth + 1, items);
    else items.push(child);
  }
}
for (const scene of slides) {
  const items = [];
  const head = scene.querySelector('.scene-head, .hero-copy');
  if (head) items.push(...head.children);
  const body = scene.querySelector('.scene-body');
  if (body) collect(body, 0, items);
  items.forEach((element, index) => {
    element.dataset.fx = effectFor(element);
    element.style.setProperty('--d', `${Math.min(1500, 80 + index * 75)}ms`);
  });
}
let current = -1;
let destination = -1;
let queued;
let transitioning = false;
let useLavender = true;

function fit() {
  if (compact.matches) return;
  const top = document.querySelector('.topbar').offsetHeight;
  const bottom = document.querySelector('.controls').offsetHeight;
  const scale = Math.min((window.innerWidth - 24) / 1440, (window.innerHeight - top - bottom - 16) / 810);
  const fitted = Math.max(.1, scale);
  viewport.style.setProperty('--scale', fitted);
  viewport.style.setProperty('--frame-width', `${fitted * 1440}px`);
  viewport.style.setProperty('--frame-height', `${fitted * 810}px`);
}

function render(index, moveFocus) {
  if (current >= 0) {
    slides[current].hidden = true;
    slides[current].inert = true;
    slides[current].classList.remove('enter');
    outline.children[current].removeAttribute('aria-current');
  }
  current = index;
  const active = slides[current];
  active.hidden = false;
  active.inert = false;
  active.classList.add('enter');
  outline.children[current].setAttribute('aria-current', 'page');
  previous.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  locationLabel.textContent = `${number(current)} / ${slides.length} · ${scenes[current].section}`;
  progress.style.width = `${(current + 1) * 100 / slides.length}%`;
  document.title = `${scenes[current].title} · Josué Sarango`;
  if (moveFocus) {
    if (compact.matches) window.scrollTo(0, 0);
    active.querySelector('h1').focus({ preventScroll: true });
  }
}

async function coverScene(index) {
  if (reducedMotion.matches || typeof Element.prototype.animate !== 'function') {
    render(index, true);
    return;
  }
  const curtain = document.createElement('div');
  curtain.className = useLavender ? 'curtain lavender' : 'curtain';
  curtain.setAttribute('aria-hidden', 'true');
  curtain.innerHTML = '<span class="ripley-mark"></span>';
  document.body.append(curtain);
  useLavender = !useLavender;

  const options = { easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' };
  try {
    await curtain.animate(
      [{ clipPath: 'circle(0% at 50% 60%)' }, { clipPath: 'circle(140% at 50% 60%)' }],
      { ...options, duration: 480 }
    ).finished;
    render(index, true);
    await curtain.animate(
      [{ clipPath: 'circle(140% at 50% 40%)' }, { clipPath: 'circle(0% at 50% 40%)' }],
      { ...options, duration: 550 }
    ).finished;
  } finally {
    curtain.remove();
  }
}

async function navigate(index, syncHash = true) {
  if (index < 0 || index >= slides.length) return;
  if (transitioning) {
    queued = index === destination ? undefined : { index, syncHash };
    return;
  }
  if (index === current) return;
  destination = index;
  transitioning = true;
  if (syncHash && location.hash !== `#${scenes[index].id}`) history.pushState(null, '', `#${scenes[index].id}`);
  try {
    await coverScene(index);
  } catch {
    if (current !== index) render(index, true);
  } finally {
    transitioning = false;
    const pending = queued;
    queued = undefined;
    if (pending) void navigate(pending.index, pending.syncHash);
  }
}

function move(offset) {
  const activeIndex = queued?.index ?? (transitioning ? destination : current);
  void navigate(activeIndex + offset);
}

function replay() {
  if (transitioning) return;
  const active = slides[current];
  active.classList.remove('enter');
  requestAnimationFrame(() => requestAnimationFrame(() => active.classList.add('enter')));
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    fullscreen.title = 'Pantalla completa no disponible en este navegador';
  }
}

function initialIndex() {
  return positions.get(location.hash.slice(1)) ?? 0;
}

document.addEventListener('click', (event) => {
  const jump = event.target.closest('[data-goto], .deck-brand');
  if (jump) {
    event.preventDefault();
    if (overview.open) overview.close();
    void navigate(positions.get(jump.dataset.goto ?? 'portada'));
  }
  if (event.target.closest('[data-demo]')) {
    const iframe = document.createElement('iframe');
    iframe.title = 'Formulario interactivo de orientación de tarjetas';
    iframe.src = '../demo-ripley/index.html';
    document.querySelector('#app-host').replaceChildren(iframe);
    appDialog.showModal();
  }
});

previous.addEventListener('click', () => move(-1));
next.addEventListener('click', () => move(1));
document.querySelector('#menu-button').addEventListener('click', () => {
  overview.showModal();
  outline.children[current].focus();
});
appDialog.addEventListener('close', () => document.querySelector('#app-host').replaceChildren());
window.addEventListener('message', (event) => {
  const iframe = appDialog.querySelector('iframe');
  if (appDialog.open && iframe && event.source === iframe.contentWindow && event.data === 'ripley:close-demo') appDialog.close();
});
fullscreen.addEventListener('click', toggleFullscreen);
if (!document.fullscreenEnabled) fullscreen.hidden = true;
document.addEventListener('fullscreenchange', () => {
  fullscreen.setAttribute('aria-label', document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa');
  fit();
});
document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
  const key = event.key.toLowerCase();
  if (key === 'arrowright' || key === 'pagedown' || key === 'arrowleft' || key === 'pageup') {
    event.preventDefault();
    move(key === 'arrowright' || key === 'pagedown' ? 1 : -1);
  } else if (key === ' ' && !event.target.closest('button, a')) {
    event.preventDefault();
    move(event.shiftKey ? -1 : 1);
  } else if (key === 'home' || key === 'end') {
    event.preventDefault();
    void navigate(key === 'home' ? 0 : slides.length - 1);
  } else if (key === 'f' && document.fullscreenEnabled) {
    event.preventDefault();
    void toggleFullscreen();
  } else if (key === 'r') {
    replay();
  }
});
window.addEventListener('hashchange', () => void navigate(initialIndex(), false));
window.addEventListener('resize', fit);
fit();
render(initialIndex(), false);



