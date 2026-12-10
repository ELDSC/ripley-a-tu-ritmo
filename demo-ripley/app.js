import { recomendar, opcionesBloqueadas } from './motor.js';

const view = document.querySelector('#view');
const info = document.querySelector('#info');
const live = document.querySelector('#live');
const wipe = document.querySelector('#wipe');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const BLOQUE_ICONO = {
  'Tu objetivo': 'target', 'Tu uso': 'bag', 'Tus pagos': 'wallet',
  'Tus beneficios': 'gift', 'Tus condiciones': 'shield', 'Tu perfil': 'user',
};

let catalogo;
let cuestionario;
const state = {
  answers: {},
  current: 0,
  returnToResult: false,
  result: null,
  demoCard: null,
  activationCode: '',
  ratingSent: false,
  rating: 0,
};

/* ---------- utilidades de plantilla ---------- */

const icon = (name, extra = '') => `<svg class="icon ${extra}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

function button(label, action, classes = 'primary', iconName = '', data = '') {
  return `<button type="button" class="button ${classes}" data-action="${action}"${data}>${label}${iconName ? icon(iconName) : ''}</button>`;
}

function external(label, key, classes = 'source-link') {
  return `<a class="${classes}" href="${catalogo.enlaces[key]}" target="_blank" rel="noopener noreferrer">${label}${icon('external')}<span class="sr-only"> (abre otra pestaña)</span></a>`;
}

const fx = (effect, delay = 0) => `data-fx="${effect}" data-d="${delay}"`;

function card(id) { return catalogo.tarjetas.find(item => item.id === id); }

function cardArt(id, extra = '') {
  return `<div class="card-art card-art--${id} ${extra}" aria-hidden="true">
    <img class="card-wordmark" src="ripley-mask.png" alt="" width="751" height="106">
    <span class="card-chip"></span><span class="card-type">${card(id).etiqueta}</span>
    <span class="card-rings"></span><span class="card-shine"></span></div>`;
}

function announce(text) {
  live.textContent = '';
  window.setTimeout(() => { live.textContent = text; }, 60);
}

/* ---------- pantallas ---------- */

function home() {
  const respondidas = Object.keys(state.answers).length;
  return `<section class="hero screen" aria-labelledby="screen-title">
    <div class="hero-copy">
      <p class="eyebrow" ${fx('up')}>${icon('sparkle')} Guía de tarjetas Ripley</p>
      <h1 id="screen-title" tabindex="-1" ${fx('up', 1)}>Tu tarjeta,<br>a tu ritmo<span>.</span></h1>
      <p class="lead" ${fx('up', 2)}>Responde 15 preguntas sobre cómo compras y te recomendamos la tarjeta que más se ajusta a ti. Después decides si quieres activarla.</p>
      <div class="actions" ${fx('up', 3)}>
        ${button(respondidas ? 'Retomar la guía' : 'Recibir orientación', 'start', 'primary', 'arrow')}
        ${button('Comparar tarjetas', 'compare', 'secondary')}
      </div>
      <ul class="hero-facts" ${fx('up', 4)}>
        <li>${icon('list')} 15 preguntas</li>
        <li>${icon('clock')} Unos 3 minutos</li>
        <li>${icon('lock')} Sin DNI ni correo en la guía</li>
      </ul>
    </div>
    <div class="hero-visual" aria-hidden="true">
      <div class="orbit"></div>
      <div class="hero-cards">
        ${cardArt('basic', 'hero-card hero-card--1')}
        ${cardArt('mastercard', 'hero-card hero-card--2')}
        ${cardArt('premium', 'hero-card hero-card--3')}
      </div>
      <span class="float-badge float-badge--1">${icon('star')}<span>Puntos Go</span></span>
      <span class="float-badge float-badge--2">${icon('truck')}<span>Despacho</span></span>
      <span class="float-badge float-badge--3">${icon('calendar')}<span>Cuotas</span></span>
    </div>
  </section>`;
}

function progressBlock() {
  const total = cuestionario.preguntas.length;
  const pregunta = cuestionario.preguntas[state.current];
  const step = state.current + 1;
  return `<div class="progress">
    <div class="progress-head">
      <p class="block-name">${icon(BLOQUE_ICONO[pregunta.bloque] ?? 'sparkle')}<span>${pregunta.bloque}</span></p>
      <p class="step-text"><strong>${String(step).padStart(2, '0')}</strong> / ${total}</p>
    </div>
    <div class="progress-bar" role="progressbar" aria-label="Avance de la guía" aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${step}" aria-valuetext="Pregunta ${step} de ${total}">
      <span class="progress-fill" data-progress="${(state.current) / total}" data-progress-to="${step / total}"></span>
    </div>
  </div>`;
}

function questionScreen() {
  const pregunta = cuestionario.preguntas[state.current];
  const multiple = (pregunta.maximo ?? 1) > 1;
  const chosen = state.answers[pregunta.id] ?? [];
  const bloqueadas = opcionesBloqueadas(cuestionario, state.answers, pregunta.id);
  const last = state.current === cuestionario.preguntas.length - 1;
  const type = multiple ? 'checkbox' : 'radio';
  return `<section class="question-layout screen" aria-labelledby="screen-title">
    ${progressBlock()}
    <div class="question-main">
      ${button(`${icon('back')}Volver`, 'back', 'quiet back-link')}
      <h1 id="screen-title" tabindex="-1" ${fx('up')}>${pregunta.titulo}</h1>
      <p class="lead" id="question-description" ${fx('up', 1)}>${pregunta.descripcion}</p>
      <form id="question-form" autocomplete="off" novalidate>
        <fieldset aria-describedby="question-description" class="${multiple ? 'is-multiple' : ''}">
          <legend class="sr-only">${pregunta.titulo}</legend>
          ${pregunta.opciones.map((opcion, index) => {
            const bloqueo = bloqueadas.get(opcion.id);
            const nota = bloqueo ? `No disponible porque en la pregunta ${cuestionario.preguntas.indexOf(bloqueo.pregunta) + 1} elegiste «${bloqueo.opcion.texto}».` : opcion.detalle;
            return `
            <label class="choice${bloqueo ? ' is-blocked' : ''}" ${fx('up', index + 2)}>
              <input type="${type}" name="option" value="${opcion.id}"${chosen.includes(opcion.id) && !bloqueo ? ' checked' : ''}${bloqueo ? ' disabled' : ''}>
              <span class="choice-indicator" aria-hidden="true">${icon(bloqueo ? 'lock' : 'check')}</span>
              <span class="choice-text"><strong>${opcion.texto}</strong>${nota ? `<small>${nota}</small>` : ''}</span>
            </label>`;
          }).join('')}
        </fieldset>
        <p class="form-error" id="form-error" role="alert"></p>
        <div class="actions form-actions">
          <button class="button primary" type="submit">${state.returnToResult ? 'Ver resultado actualizado' : last ? 'Ver mi recomendación' : 'Continuar'}${icon('arrow')}</button>
          ${button('Todavía no sé', 'skip', 'secondary')}
        </div>
      </form>
    </div>
  </section>`;
}

function analyzing() {
  return `<section class="analyzing screen" aria-labelledby="screen-title">
    <div class="analyzing-visual" aria-hidden="true">
      <span class="particle p1"></span><span class="particle p2"></span><span class="particle p3"></span>
      <span class="particle p4"></span><span class="particle p5"></span><span class="particle p6"></span>
      <div class="shuffle">${cardArt('basic', 's1')}${cardArt('mastercard', 's2')}${cardArt('premium', 's3')}</div>
    </div>
    <h1 id="screen-title" tabindex="-1">Analizando tus respuestas</h1>
    <p class="lead">Sumamos los puntos de cada respuesta para las tres tarjetas.</p>
  </section>`;
}

const CERTEZA = {
  alta: { label: 'Coincidencia alta', text: 'Tus respuestas apuntan con claridad a esta tarjeta.' },
  media: { label: 'Coincidencia media', text: 'Es la que más se ajusta, pero revisa también la alternativa.' },
};

function affinityRing(value, size = 'large') {
  const rounded = Math.round(value);
  return `<div class="ring ring--${size}" data-ring="${rounded}" role="img" aria-label="Afinidad ${rounded} de 100">
    <span class="ring-value" aria-hidden="true"><b data-count="${rounded}">${rounded}</b><small>%</small></span></div>`;
}

function featuredResult(result) {
  const id = result.ganadora;
  const tarjeta = card(id);
  const primera = result.ranking[0];
  const certeza = CERTEZA[result.certeza];
  return `<section class="result-hero" aria-label="Tarjeta recomendada">
    <div class="result-card">${cardArt(id, 'reveal')}</div>
    <div class="result-copy">
      <p class="badge badge--${result.certeza}" ${fx('pop', 4)}>${icon('sparkle')}${certeza.label}</p>
      <h2 ${fx('up', 5)}>${tarjeta.nombre}</h2>
      <p class="result-summary" ${fx('up', 6)}>${tarjeta.resumen} ${certeza.text}</p>
      <div class="result-score" ${fx('up', 7)}>${affinityRing(primera.afinidad)}<p>de afinidad con tus ${result.respondidas} respuestas</p></div>
      ${reasons(result)}
      <div class="actions" ${fx('up', 11)}>${button('Activar esta tarjeta', 'activate', 'primary on-dark', 'arrow', ` data-card="${id}"`)}</div>
    </div>
  </section>`;
}

function reasons(result) {
  if (!result.motivos.length) return '';
  return `<ul class="reasons">${result.motivos.map((motivo, index) =>
    `<li ${fx('left', 8 + index)}>${icon('check-circle')}<span>${motivo.texto}</span></li>`).join('')}</ul>`;
}

function tieResult(result) {
  const [a, b] = result.ranking;
  const panel = (entry, index) => {
    const tarjeta = card(entry.id);
    return `<article class="tie-card" ${fx('up', 3 + index)}>
      ${cardArt(entry.id)}
      <div><h2>${tarjeta.nombre}</h2><p>${tarjeta.resumen}</p></div>
      ${affinityRing(entry.afinidad, 'small')}
      ${button('Activar esta tarjeta', 'activate', index === 0 ? 'primary' : 'secondary', 'arrow', ` data-card="${entry.id}"`)}
    </article>`;
  };
  const faltan = cuestionario.preguntas.length - result.respondidas;
  return `<section class="tie" aria-label="Dos tarjetas empatadas">
    <p class="badge badge--empate" ${fx('pop', 1)}>${icon('scale')}Empate técnico</p>
    <p class="lead" ${fx('up', 2)}>${result.respondidas === 0
      ? 'No respondiste ninguna pregunta, así que todavía no podemos inclinarnos por una. Responde al menos 8 para recibir una recomendación, o elige la que prefieras.'
      : `Estas dos tarjetas quedaron muy cerca${faltan > 0 ? `. Respondiste ${result.respondidas} de 15 preguntas: completar las que omitiste puede inclinar la balanza` : ''}. Elige la que prefieras.`}</p>
    <div class="tie-grid">${panel(a, 0)}${panel(b, 1)}</div>
  </section>`;
}

function noMatch(result) {
  return `<section class="no-match" aria-label="Sin tarjetas compatibles">
    <p class="badge badge--empate">${icon('shield')}Sin tarjetas compatibles</p>
    <p class="lead">Ninguna tarjeta cumple a la vez estas condiciones:</p>
    <ul class="filters">${result.filtros.map(filtro => `<li>${icon('close')}${filtro.texto}</li>`).join('')}</ul>
    <p>Basic solo se solicita en agencias, y Mastercard y Premium tienen membresía exonerable con condiciones.</p>
    <div class="actions">${result.filtros.map(filtro =>
      button(`Cambiar «${filtro.texto}»`, 'edit-question', 'secondary', '', ` data-question="${filtro.pregunta}"`)).join('')}</div>
  </section>`;
}

function alternative(result) {
  if (result.estado !== 'recomendada' || !result.alternativa) return '';
  const entry = result.ranking[1];
  const tarjeta = card(entry.id);
  return `<section class="alternative" aria-labelledby="alt-title" ${fx('up', 12)}>
    ${cardArt(entry.id)}
    <div><p class="eyebrow">Alternativa</p><h2 id="alt-title">${tarjeta.nombre}</h2><p>${tarjeta.resumen}</p></div>
    <p class="alt-score"><b>${Math.round(entry.afinidad)}%</b> de afinidad</p>
    ${button('Activar esta en su lugar', 'activate', 'quiet', 'arrow', ` data-card="${entry.id}"`)}
  </section>`;
}

function breakdown(result) {
  const ids = cuestionario.tarjetas;
  const rows = result.desglose.map(fila => {
    const pregunta = cuestionario.preguntas.find(item => item.id === fila.pregunta);
    const textos = fila.opciones.map(id => pregunta.opciones.find(opcion => opcion.id === id).texto).join(' y ');
    return `<tr><th scope="row"><span>${pregunta.titulo}</span><small>${textos}</small>${button('Cambiar', 'edit-question', 'quiet tiny', '', ` data-question="${pregunta.id}"`)}</th>${fila.puntos.map(valor =>
      `<td>${Number.isInteger(valor) ? valor : valor.toFixed(1)}</td>`).join('')}<td>${fila.maximo}</td></tr>`;
  }).join('');
  const totals = ids.map(id => result.ranking.find(entry => entry.id === id));
  return `<details class="breakdown">
    <summary>${icon('chart')}Ver cómo sumaron tus respuestas</summary>
    <div class="table-wrap"><table>
      <caption class="sr-only">Puntos de cada respuesta por tarjeta</caption>
      <thead><tr><th scope="col">Pregunta y respuesta</th>${ids.map(id => `<th scope="col">${card(id).etiqueta}</th>`).join('')}<th scope="col">Máximo</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><th scope="row">Afinidad</th>${totals.map(entry => `<td>${entry ? Math.round(entry.afinidad) + '%' : 'Descartada'}</td>`).join('')}<td>100%</td></tr></tfoot>
    </table></div>
    <p class="result-note">Afinidad = puntos de la tarjeta ÷ máximo de las preguntas respondidas. «Todavía no sé» no cuenta.</p>
  </details>`;
}

function conditions() {
  return `<aside class="conditions" aria-label="Condiciones del banco">
    <div>${icon('info')}<p><strong>Antes de solicitar</strong> revisa la TCEA, la membresía, las condiciones de exoneración y los requisitos vigentes en los canales oficiales.</p></div>
    <div class="conditions-links">${external('Tasas y tarifas', 'tasas')}${external('Requisitos', 'requisitos')}${external('Catálogo oficial', 'catalogo')}</div>
  </aside>`;
}

function resultScreen() {
  const result = state.result;
  const heading = { recomendada: 'Tu tarjeta recomendada', empate: 'Dos tarjetas para ti', sin_compatibles: 'Revisemos tus condiciones' }[result.estado];
  const body = { recomendada: featuredResult, empate: tieResult, sin_compatibles: noMatch }[result.estado](result);
  return `<section class="result screen" aria-labelledby="screen-title">
    <div class="result-head">
      <div><p class="eyebrow" ${fx('up')}>${icon('sparkle')} Tu resultado</p>
      <h1 id="screen-title" tabindex="-1" ${fx('up', 1)}>${heading}</h1></div>
      <div class="result-tools">${button(`${icon('edit')}Editar respuestas`, 'edit', 'quiet')}${button(`${icon('reset')}Empezar de nuevo`, 'reset', 'quiet')}</div>
    </div>
    ${body}
    ${alternative(result)}
    ${result.desglose.length ? breakdown(result) : ''}
    ${conditions()}
    <p class="result-note">La orientación usa solo tus respuestas de esta visita. La decisión crediticia corresponde a Banco Ripley.</p>
  </section>`;
}

function productPanel(id, index) {
  const tarjeta = card(id);
  return `<article class="product" ${fx('up', index + 2)}>
    ${cardArt(id)}
    <div class="product-body">
      <h2>${tarjeta.nombre}</h2>
      <p>${tarjeta.resumen}</p>
      <dl>
        <div><dt>${icon('wallet')}Membresía</dt><dd>${tarjeta.membresia}</dd></div>
        <div><dt>${icon('gift')}Beneficios</dt><dd>${tarjeta.beneficios}</dd></div>
        <div><dt>${icon('calendar')}Cuotas</dt><dd>${tarjeta.cuotas}</dd></div>
        <div><dt>${icon('store')}Canal</dt><dd>${tarjeta.canal}</dd></div>
      </dl>
    </div>
  </article>`;
}

function comparison() {
  return `<section class="comparison screen" aria-labelledby="screen-title">
    ${button(`${icon('back')}Inicio`, 'home', 'quiet back-link')}
    <p class="eyebrow" ${fx('up')}>${icon('sparkle')} Comparación directa</p>
    <h1 id="screen-title" tabindex="-1" ${fx('up', 1)}>Tres tarjetas Ripley, lado a lado</h1>
    <p class="lead" ${fx('up', 1)}>Revisa membresía, beneficios, cuotas y canal de solicitud.</p>
    <div class="product-grid">${cuestionario.tarjetas.map(productPanel).join('')}</div>
    <div class="compare-cta" ${fx('up', 6)}>
      <div>${icon('target')}<p><strong>¿Quieres activar una?</strong> Primero responde la guía: te recomendamos la que más se ajusta a ti y desde ahí puedes activarla.</p></div>
      ${button('Recibir orientación', 'start', 'primary', 'arrow')}
    </div>
    ${conditions()}
  </section>`;
}

const ESTRELLAS = ['Muy mala', 'Mala', 'Regular', 'Buena', 'Excelente'];

function ratingForm() {
  return `<p class="demo-intro">Califica de 1 a 5 estrellas y cuéntanos qué te pareció.</p>
    <form id="rating-form" class="rating-form" novalidate>
      <fieldset class="stars" aria-describedby="rating-error">
        <legend class="sr-only">Calificación de 1 a 5 estrellas</legend>
        ${ESTRELLAS.map((label, index) => `<label class="star${index < state.rating ? ' on' : ''}" ${fx('pop', index)}>
          <input type="radio" name="stars" value="${index + 1}"${state.rating === index + 1 ? ' checked' : ''}>
          <svg class="star-icon" aria-hidden="true" focusable="false"><use href="#i-star-fill"/></svg>
          <span class="sr-only">${index + 1} ${index === 0 ? 'estrella' : 'estrellas'}, ${label}</span></label>`).join('')}
      </fieldset>
      <p class="star-label" aria-hidden="true">${state.rating ? ESTRELLAS[state.rating - 1] : 'Elige una calificación'}</p>
      <label class="comment">Tu comentario <small>(opcional)</small>
        <textarea name="comment" rows="4" maxlength="300" placeholder="¿Qué te gustó o qué mejorarías?" aria-describedby="comment-count"></textarea>
        <small id="comment-count" class="count">0 / 300</small>
      </label>
      <p id="rating-error" class="form-error" role="alert"></p>
      <button type="submit" class="button primary">Enviar${icon('arrow')}</button>
    </form>`;
}

function ratingThanks() {
  return `<div class="sent" ${fx('pop')}>
      <span class="sent-check" aria-hidden="true">${icon('check')}</span>
      <p><strong>Calificación enviada con éxito.</strong></p>
      <p class="demo-intro">Le diste ${state.rating} de 5 estrellas. Tu opinión nos ayuda a mejorar.</p>
    </div>
    <div class="actions">${button('Volver al inicio', 'finish', 'primary', 'arrow')}</div>`;
}

function demoScreen(step) {
  const tarjeta = card(state.demoCard);
  const steps = ['request', 'activate', 'coupon', 'rating'];
  const stepper = `<ol class="stepper" aria-label="Pasos para activar tu tarjeta">${['Registro', 'Activación', 'Cupón', 'Tu opinión'].map((label, index) =>
    `<li class="${index < steps.indexOf(step) ? 'done' : index === steps.indexOf(step) ? 'current' : ''}"${index === steps.indexOf(step) ? ' aria-current="step"' : ''}><span>${index < steps.indexOf(step) ? icon('check') : index + 1}</span>${label}</li>`).join('')}</ol>`;
  const headings = { request: 'Completa tu registro', activate: 'Activa tu tarjeta', coupon: '¡Tarjeta activada!', rating: state.ratingSent ? '¡Gracias por tu opinión!' : '¿Cómo fue tu experiencia?' };
  const content = {
    request: `<p class="demo-intro">Completa tus datos para activar tu ${tarjeta.nombre}.</p>
      <form id="demo-request-form" autocomplete="off" class="demo-form">
        <label>Nombres<input name="name" required minlength="2" maxlength="80" pattern="[\\p{L}\\p{M} .’'\\-]+" title="Escribe tus nombres usando letras"></label>
        <label>Apellidos<input name="surname" required minlength="2" maxlength="80" pattern="[\\p{L}\\p{M} .’'\\-]+" title="Escribe tus apellidos usando letras"></label>
        <label>DNI<input name="dni" inputmode="numeric" required maxlength="8" pattern="[0-9]{8}" aria-describedby="dni-hint"><small id="dni-hint">8 dígitos</small></label>
        <label>Celular<input name="phone" type="tel" inputmode="numeric" required maxlength="9" pattern="9[0-9]{8}" aria-describedby="phone-hint"><small id="phone-hint">9 dígitos, empezando por 9</small></label>
        <label class="wide">Correo electrónico<input name="email" type="email" required maxlength="120"></label>
        <button type="submit" class="button primary wide">Enviar datos${icon('arrow')}</button>
      </form>`,
    activate: `<p class="demo-intro">Tu código de activación para esta sesión es:</p>
      <p class="code" aria-label="Código ${state.activationCode.split('').join(' ')}">${state.activationCode.split('').map((digit, index) =>
        `<span ${fx('drop', index)} aria-hidden="true">${digit}</span>`).join('')}</p>
      <form id="activation-form" class="demo-form">
        <label class="wide">Escribe el código de activación<input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off" aria-describedby="activation-error"></label>
        <p id="activation-error" class="form-error wide" role="alert"></p>
        <button type="submit" class="button primary wide">Activar mi tarjeta${icon('arrow')}</button>
      </form>`,
    coupon: `<div class="confetti" aria-hidden="true">${Array.from({ length: 18 }, (_, index) => `<i class="c${index % 6}"></i>`).join('')}</div>
      <article class="coupon" ${fx('pop', 2)}>
        <p class="coupon-kicker">${icon('gift')}Cupón de bienvenida</p>
        <strong>RIPLEY-BIENVENIDA</strong>
        <p>Tu beneficio por activar tu tarjeta.</p>
        <svg class="coupon-barcode" viewBox="0 0 235 56" role="img" aria-label="Código de barras del cupón"><rect width="235" height="56" fill="#fff"/><path stroke="#130f19" stroke-width="2" d="M12 5v46m6-46v46m6-46v46m12-46v46m6-46v46m5-46v46m11-46v46m6-46v46m7-46v46m12-46v46m6-46v46m5-46v46m11-46v46m6-46v46m5-46v46m12-46v46m7-46v46m6-46v46m11-46v46m6-46v46m6-46v46m12-46v46m5-46v46m7-46v46m12-46v46m7-46v46m6-46v46"/><path stroke="#130f19" stroke-width="4" d="M29 5v46m23-46v46m25-46v46m22-46v46m23-46v46m25-46v46m24-46v46m24-46v46"/></svg>
      </article>
      <div class="actions">${button('Calificar mi experiencia', 'rate', 'primary', 'arrow')}</div>`,
    rating: state.ratingSent ? ratingThanks() : ratingForm(),
  };
  return `<section class="demo screen" aria-labelledby="screen-title">
    ${stepper}
    <div class="demo-grid">
      <div class="demo-card">${cardArt(state.demoCard, step === 'coupon' ? 'lit' : step === 'rating' ? 'on' : '')}<p><strong>${tarjeta.nombre}</strong></p></div>
      <div class="demo-body"><h1 id="screen-title" tabindex="-1">${headings[step]}</h1>${content[step]}
      ${step === 'rating' ? '' : button(`${icon('back')}Volver a mi resultado`, 'demo-back', 'quiet back-link')}</div>
    </div>
  </section>`;
}

function loadError() {
  return `<section class="screen error-screen" aria-labelledby="screen-title"><h1 id="screen-title" tabindex="-1">No pudimos cargar la guía</h1>
    <p class="lead">Revisa tu conexión y vuelve a intentarlo, o consulta directamente el catálogo oficial.</p>
    <div class="actions">${button('Reintentar', 'reload', 'primary')}<a class="button secondary" href="https://www.bancoripley.com.pe/tarjetas/tarjetas.html" rel="noreferrer">Catálogo oficial de Banco Ripley</a></div></section>`;
}

/* ---------- render y animaciones ---------- */

const screens = {
  home, question: questionScreen, analyzing, result: resultScreen, compare: comparison,
  request: () => demoScreen('request'), activate: () => demoScreen('activate'), coupon: () => demoScreen('coupon'),
  rating: () => demoScreen('rating'), error: loadError,
};

function applyMotion() {
  view.querySelectorAll('[data-d]').forEach(element => {
    element.style.setProperty('--d', `${Number(element.dataset.d) * 70}ms`);
  });
  view.querySelectorAll('[data-progress]').forEach(fill => {
    fill.style.setProperty('--from', fill.dataset.progress);
    fill.style.setProperty('--to', fill.dataset.progressTo);
  });
  view.querySelectorAll('[data-ring]').forEach(ring => countUp(ring));
}

function countUp(ring) {
  const target = Number(ring.dataset.ring);
  const number = ring.querySelector('[data-count]');
  if (reduceMotion.matches) {
    ring.style.setProperty('--value', target);
    return;
  }
  const start = performance.now() + 450;
  const duration = 900;
  ring.style.setProperty('--value', 0);
  number.textContent = '0';
  const frame = now => {
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    const eased = 1 - (1 - t) ** 3;
    const value = Math.round(target * eased);
    ring.style.setProperty('--value', value);
    number.textContent = String(value);
    if (t < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function paint(name, moveFocus) {
  view.innerHTML = screens[name]();
  view.dataset.screen = name;
  applyMotion();
  if (moveFocus) {
    view.querySelector('#screen-title')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function render(name, { moveFocus = true, transition = 'slide', direction = 'forward' } = {}) {
  if (transition === 'wipe' && !reduceMotion.matches) {
    wipe.className = 'in';
    window.setTimeout(() => {
      paint(name, moveFocus);
      wipe.className = 'out';
      window.setTimeout(() => { wipe.className = ''; }, 600);
    }, 480);
    return;
  }
  if (transition === 'slide' && document.startViewTransition && !reduceMotion.matches) {
    document.documentElement.dataset.direction = direction;
    document.startViewTransition(() => paint(name, moveFocus));
    return;
  }
  paint(name, moveFocus);
}

/* ---------- lógica del recorrido ---------- */

function goToQuestion(index, direction = 'forward') {
  window.clearTimeout(advanceTimer);
  state.current = index;
  render('question', { direction });
  const pregunta = cuestionario.preguntas[index];
  announce(`Pregunta ${index + 1} de ${cuestionario.preguntas.length}, ${pregunta.bloque}`);
}

function showResult() {
  state.result = recomendar(cuestionario, state.answers);
  state.returnToResult = false;
  render('analyzing', { transition: 'fade' });
  announce('Analizando tus respuestas');
  window.setTimeout(() => {
    render('result', { transition: 'wipe' });
    const { estado, ranking } = state.result;
    const name = index => card(ranking[index].id).nombre;
    announce(estado === 'sin_compatibles' ? 'Resultado listo: no hay tarjetas compatibles con tus condiciones'
      : estado === 'empate' ? `Resultado listo: empate técnico entre ${name(0)} y ${name(1)}`
        : `Resultado listo: te recomendamos ${name(0)}`);
  }, reduceMotion.matches ? 300 : 1500);
}

function advance() {
  if (state.returnToResult || state.current === cuestionario.preguntas.length - 1) {
    showResult();
    return;
  }
  goToQuestion(state.current + 1);
}

function saveCurrent(form) {
  const pregunta = cuestionario.preguntas[state.current];
  const values = new FormData(form).getAll('option');
  if (values.length === 0) {
    delete state.answers[pregunta.id];
    return false;
  }
  state.answers[pregunta.id] = values;
  return true;
}

function beginDemo(id) {
  if (!state.result || !state.result.ranking.some(entry => entry.id === id)) return;
  state.demoCard = id;
  state.rating = 0;
  state.ratingSent = false;
  state.activationCode = '';
  render('request', { transition: 'wipe' });
}

const actions = {
  home() { render('home', { direction: 'back' }); },
  start() {
    const first = cuestionario.preguntas.findIndex(pregunta => !state.answers[pregunta.id]);
    goToQuestion(first === -1 ? 0 : first);
  },
  compare() { render('compare'); },
  back() {
    if (state.returnToResult) { state.returnToResult = false; render('result', { direction: 'back' }); return; }
    if (state.current === 0) { render('home', { direction: 'back' }); return; }
    goToQuestion(state.current - 1, 'back');
  },
  skip() {
    delete state.answers[cuestionario.preguntas[state.current].id];
    advance();
  },
  edit() { state.returnToResult = false; goToQuestion(0, 'back'); },
  'edit-question'(control) {
    state.returnToResult = true;
    goToQuestion(cuestionario.preguntas.findIndex(pregunta => pregunta.id === control.dataset.question), 'back');
  },
  reset() {
    state.answers = {};
    state.rating = 0;
    state.ratingSent = false;
    state.result = null;
    state.current = 0;
    render('home', { direction: 'back' });
  },
  activate(control) { beginDemo(control.dataset.card); },
  'demo-back'() { render('result', { direction: 'back' }); },
  rate() { state.ratingSent = false; render('rating'); },
  finish() { actions.reset(); },
  reload() { window.location.reload(); },
  help() { showInfo('help'); },
  privacy() { showInfo('privacy'); },
  'close-info'() { info.close(); },
};

function showInfo(kind) {
  const privacy = kind === 'privacy';
  info.querySelector('#info-title').textContent = privacy ? 'Tus respuestas, en esta pestaña' : '¿Cómo funciona?';
  info.querySelector('#info-content').innerHTML = privacy
    ? `<p>Las respuestas se procesan dentro de esta pestaña y se borran al cerrar o recargar la página. No se envían a ningún servidor.</p>
       <p>Los datos del registro se validan aquí y se descartan al continuar. Tu calificación y tu comentario se quedan en esta pestaña.</p>`
    : `<p>Cada respuesta suma puntos a las tres tarjetas. La que obtiene más afinidad, con suficiente ventaja, es tu recomendación. Puedes ver el detalle en tu resultado.</p>
       <p>«Todavía no sé» no suma ni resta. Después de recibir la recomendación puedes activar tu tarjeta.</p>
       <p>Para dudas sobre requisitos o atención preferente, visita los ${external('canales oficiales de atención', 'contacto')}.</p>`;
  info.showModal();
}

document.addEventListener('click', event => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  event.preventDefault();
  actions[control.dataset.action]?.(control);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !info.open && window.parent !== window) {
    window.parent.postMessage('ripley:close-demo', '*');
  }
});

let pointerChoice = false;
let advanceTimer = 0;
view.addEventListener('pointerup', event => { if (event.target.closest('.choice')) pointerChoice = true; });

view.addEventListener('input', event => {
  if (event.target.name !== 'comment') return;
  view.querySelector('#comment-count').textContent = `${event.target.value.length} / 300`;
});

view.addEventListener('change', event => {
  if (event.target.name === 'stars') {
    state.rating = Number(event.target.value);
    view.querySelectorAll('.star').forEach((star, index) => star.classList.toggle('on', index < state.rating));
    view.querySelector('.star-label').textContent = ESTRELLAS[state.rating - 1];
    view.querySelector('#rating-error').textContent = '';
    return;
  }
  if (event.target.name !== 'option') return;
  const form = event.target.form;
  const pregunta = cuestionario.preguntas[state.current];
  const maximo = pregunta.maximo ?? 1;
  const error = form.querySelector('#form-error');
  if (maximo > 1) {
    const checked = form.querySelectorAll('input:checked');
    if (checked.length > maximo) {
      event.target.checked = false;
      error.textContent = `Puedes elegir hasta ${maximo} opciones.`;
    } else {
      error.textContent = '';
    }
  }
  saveCurrent(form);
  if (maximo === 1 && pointerChoice) {
    const choice = event.target.closest('.choice');
    choice.classList.add('picked');
    window.clearTimeout(advanceTimer);
    advanceTimer = window.setTimeout(advance, reduceMotion.matches ? 120 : 380);
  }
  pointerChoice = false;
});

view.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'question-form') {
    if (!saveCurrent(form)) {
      form.querySelector('#form-error').textContent = 'Elige una opción o pulsa «Todavía no sé».';
      return;
    }
    advance();
    return;
  }
  if (form.id === 'demo-request-form') {
    if (!form.reportValidity()) return;
    form.reset();
    state.activationCode = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
    render('activate');
    return;
  }
  if (form.id === 'rating-form') {
    const stars = Number(new FormData(form).get('stars'));
    if (!stars) {
      form.querySelector('#rating-error').textContent = 'Elige de 1 a 5 estrellas para enviar tu calificación.';
      form.querySelector('input[name=stars]').focus();
      return;
    }
    state.rating = stars;
    form.reset();
    state.ratingSent = true;
    render('rating', { transition: 'fade' });
    announce('Calificación enviada con éxito');
    return;
  }
  if (form.id === 'activation-form') {
    if (new FormData(form).get('code') !== state.activationCode) {
      view.querySelector('#activation-error').textContent = 'El código no coincide. Revisa los seis dígitos.';
      return;
    }
    state.activationCode = '';
    render('coupon', { transition: 'wipe' });
    announce('Tarjeta activada. Cupón de bienvenida disponible.');
  }
});

async function start() {
  try {
    const [catalogResponse, questionsResponse] = await Promise.all([fetch('data/catalogo.json'), fetch('data/preguntas.json')]);
    if (!catalogResponse.ok || !questionsResponse.ok) throw new Error('No se pudieron cargar los datos');
    [catalogo, cuestionario] = await Promise.all([catalogResponse.json(), questionsResponse.json()]);
  } catch {
    paint('error', false);
    return;
  }
  const initial = new URLSearchParams(window.location.search).get('vista');
  if (initial === 'preguntas') { state.current = 0; paint('question', false); }
  else paint(initial === 'comparar' ? 'compare' : 'home', false);
}

start();
