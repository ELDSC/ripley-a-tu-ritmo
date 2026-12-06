const official = {
  cards: 'https://www.bancoripley.com.pe/tarjetas/tarjetas.html',
  rates: 'https://www.bancoripley.com.pe/tasas-tarifas-contratos.html',
  requirements: 'https://www.bancoripley.com.pe/tarjetas/requisitos-de-tarjeta-mastercard.html',
  contact: 'https://www.bancoripley.com.pe/te-informa/index.html',
  preferredService: 'https://www.bancoripley.com.pe/pdf/sistema-atencion-preferencial.pdf',
  digital: 'https://tarjetas.bancoripley.com.pe/consultar',
  branches: 'https://www.bancoripley.com.pe/pdf/red-agencias-banco-ripley.pdf',
};

const products = {
  basic: {
    name: 'Ripley Mastercard Basic',
    cardLabel: 'Mastercard Basic',
    membership: 'Sin membresía',
    benefits: 'Compras y opción de tarjetas adicionales',
    channel: 'Solicitud en agencias',
    link: official.branches,
    linkLabel: 'Ver agencias oficiales',
  },
  mastercard: {
    name: 'Ripley Mastercard',
    cardLabel: 'Mastercard',
    membership: 'Membresía con condiciones de exoneración',
    benefits: 'Ripley Puntos Go y promociones según condiciones',
    channel: 'Solicitud por canal digital',
    link: official.digital,
    linkLabel: 'Ir al canal oficial de solicitud',
  },
};

function preference(title, description, labels) {
  return { title, description, options: labels.map((label, index) => ({ value: String(index), title: label, detail: '' })) };
}

const questions = [
  {
    title: '¿Qué priorizas al elegir una tarjeta?',
    description: 'Elige lo que más influye en tu decisión.',
    options: [
      { value: 'membership', title: 'Evitar una membresía', detail: 'Prefiero una opción sin ese cobro.', product: 'basic', weight: 3, reason: 'Priorizas una tarjeta sin membresía' },
      { value: 'points', title: 'Aprovechar puntos y promociones', detail: 'Me interesan los beneficios por mis compras.', product: 'mastercard', weight: 3, reason: 'Te interesan los puntos y las promociones' },
      { value: 'unsure', title: 'Todavía estoy explorando', detail: 'Quiero conocer las diferencias antes de decidir.' },
    ],
  },
  {
    title: '¿Cómo usarías la tarjeta?',
    description: 'Piensa en la forma de compra más cercana a tu día a día.',
    options: [
      { value: 'occasional', title: 'Para compras ocasionales', detail: 'La usaría cuando tenga una compra puntual.', product: 'basic', weight: 1, reason: 'Prevés un uso ocasional' },
      { value: 'frequent', title: 'Para compras frecuentes', detail: 'Me interesa acumular beneficios con el uso.', product: 'mastercard', weight: 1, reason: 'prevés usarla con frecuencia' },
      { value: 'unsure', title: 'Aún no lo sé', detail: 'Primero quiero comparar las opciones.' },
    ],
  },
  {
    title: 'Si decides solicitarla, ¿cómo prefieres seguir?',
    description: 'La solicitud depende del canal oficial de Banco Ripley.',
    options: [
      { value: 'digital', title: 'Por internet', detail: 'Prefiero continuar desde mi celular o computadora.', product: 'mastercard', weight: 2, reason: 'Prefieres continuar por internet' },
      { value: 'branch', title: 'En una agencia', detail: 'Prefiero conversar con un asesor en persona.' },
      { value: 'unsure', title: 'Me da igual el canal', detail: 'Puedo decidirlo después de comparar.' },
    ],
  },
  preference('¿Dónde harías la mayoría de tus compras?', 'Piensa en el lugar que usarías más.', ['En tiendas Ripley', 'En distintos comercios', 'Principalmente en línea']),
  preference('¿Qué compras te gustaría hacer?', 'Elige la categoría que más te interesa.', ['Compras de todos los días', 'Moda, hogar o tecnología', 'Compras puntuales de mayor importe']),
  preference('¿Qué beneficio revisarías primero?', 'Selecciona el que te gustaría comparar.', ['Descuentos en tienda', 'Puntos por compras', 'Condiciones de membresía']),
  preference('¿Cómo prefieres planificar tus compras?', 'Elige lo que más se parece a tus hábitos.', ['Las planifico con anticipación', 'Decido cuando encuentro una oferta', 'Combino las dos formas']),
  preference('¿Qué forma de pago quieres entender mejor?', 'Esta respuesta sirve para preparar tu revisión.', ['Pago total del saldo', 'Pagos en cuotas', 'Ambas formas de pago']),
  preference('¿Qué costo te interesa revisar primero?', 'Verifica el dato vigente en el canal oficial.', ['Tasa de costo efectivo anual (TCEA)', 'Membresía', 'Comisiones y otros cargos']),
  preference('¿Cómo te gustaría revisar tus movimientos?', 'Piensa en el canal que usarías.', ['Desde el celular', 'Con apoyo del banco', 'Por cualquiera de los dos medios']),
  preference('¿Qué formato de tarjeta prefieres conocer?', 'Consulta la disponibilidad del producto antes de solicitar.', ['Digital', 'Física', 'Ambos formatos']),
  preference('¿Qué aspecto de seguridad quieres revisar?', 'Elige el que te generaría más confianza.', ['Controlar las compras en línea', 'Recibir avisos de movimientos', 'Saber cómo bloquear la tarjeta']),
  preference('¿Cómo prefieres aclarar tus dudas?', 'Puedes consultar al banco cuando decidas.', ['Leer la información por mi cuenta', 'Conversar con un asesor', 'Leer primero y preguntar después']),
  preference('¿Qué información podría hacerte cambiar de opción?', 'Elige el criterio que más pesaría.', ['El costo total', 'Los beneficios que usaría', 'El canal disponible para solicitar']),
  preference('¿Qué quieres hacer después de comparar?', 'Tú decides si continúas con el banco.', ['Revisar condiciones con calma', 'Consultar los requisitos', 'Identificar el canal oficial de solicitud']),
];

const view = document.querySelector('#view');
const info = document.querySelector('#info');
const answers = Array(questions.length).fill(null);
let current = 0;
let demoCard = 'mastercard';
let activationCode = '';

function button(label, action, classes = 'primary', arrow = '') {
  return '<button type="button" class="button ' + classes + '" data-action="' + action + '">' +
    label + (arrow ? ' <span class="button-arrow" aria-hidden="true">' + arrow + '</span>' : '') + '</button>';
}

function external(label, url, classes = 'source-link') {
  return '<a class="' + classes + '" href="' + url + '" target="_blank" rel="noopener noreferrer">' +
    label + ' <span class="external-mark" aria-hidden="true">↗</span><span class="sr-only"> (abre otra pestaña)</span></a>';
}

function cardArt(key, extra = '') {
  return '<div class="card-art card-art--' + key + ' ' + extra + '" aria-hidden="true">' +
    '<img class="card-wordmark" src="ripley-mask.png" alt="" width="751" height="106"><span class="card-chip"></span>' +
    '<span class="card-type">' + products[key].cardLabel + '</span>' +
    '<span class="card-rings"></span></div>';
}

function getSuggestion() {
  const choices = questions.map((question, index) => question.options.find(option => option.value === answers[index]));
  const priority = choices[0]?.product;
  const wantsDigital = answers[2] === 'digital';

  if (priority === 'basic' && wantsDigital) {
    return { preferred: 'basic', message: 'Basic coincide con tu prioridad de evitar la membresía. Se solicita en una agencia. Si prefieres seguir por internet, compara con Mastercard.' };
  }

  const scores = { basic: 0, mastercard: 0 };
  choices.forEach(choice => {
    if (choice?.product) scores[choice.product] += choice.weight;
  });
  if (scores.basic === scores.mastercard) {
    return { preferred: 'basic', message: 'Como aún estás explorando, Basic es un punto de partida para revisar una opción sin membresía. Compara ambas antes de decidir.' };
  }

  const preferred = scores.basic > scores.mastercard ? 'basic' : 'mastercard';
  const reasons = choices.filter(choice => choice?.product === preferred).map(choice => choice.reason.toLocaleLowerCase('es-PE'));
  const explanation = new Intl.ListFormat('es-PE').format(reasons);
  return { preferred, message: 'La destacamos porque ' + explanation + '.' };
}

function home() {
  return '<section class="hero screen" aria-labelledby="screen-title">' +
    '<div class="hero-copy">' +
      '<p class="eyebrow"><span></span> Guía de tarjetas</p>' +
      '<h1 id="screen-title" tabindex="-1">Elige a<br>tu ritmo<span>.</span></h1>' +
      '<p class="lead">Explora dos tarjetas Ripley según lo que valoras al comprar. Tú decides si luego quieres solicitar una.</p>' +
      '<div class="actions">' + button('Empezar la guía', 'start', 'primary', '→') + button('Comparar directamente', 'compare', 'secondary') + '</div>' +
      '<p class="privacy-note"><span class="lock" aria-hidden="true"></span> 15 preguntas sin pedir DNI, teléfono ni correo.</p>' +
    '</div>' +
    '<div class="hero-visual" aria-hidden="true">' +
      '<div class="visual-tracks"></div>' + cardArt('basic', 'card-back') + cardArt('mastercard', 'card-front') +
      '<p>Tarjetas ilustrativas</p>' +
    '</div>' +
  '</section>';
}

function questionScreen() {
  const question = questions[current];
  const step = current + 1;
  return '<section class="question-layout screen" aria-labelledby="screen-title">' +
    '<aside class="question-sidebar">' +
      '<p class="eyebrow"><span></span> Guía de tarjetas</p>' +
      '<p class="step-text"><strong>' + String(step).padStart(2, '0') + '</strong><span> / ' + String(questions.length).padStart(2, '0') + '</span></p>' +
      '<ol class="step-track" aria-label="Pregunta ' + step + ' de ' + questions.length + '">' +
        questions.map((_, index) => '<li class="' + (index <= current ? 'step-filled' : '') + '"' + (index === current ? ' aria-current="step"' : '') + '><span class="sr-only">Paso ' + (index + 1) + '</span></li>').join('') +
      '</ol>' +
      '<p class="sidebar-note">Tus respuestas se quedan en esta pestaña.</p>' +
    '</aside>' +
    '<div class="question-main">' +
      button('‹ Volver', 'back', 'quiet') +
      '<h1 id="screen-title" tabindex="-1">' + question.title + '</h1><p class="lead" id="question-description">' + question.description + '</p>' +
      '<form id="question-form" autocomplete="off">' +
        '<fieldset aria-describedby="question-description">' +
          '<legend class="sr-only">' + question.title + '</legend>' +
          question.options.map(option =>
            '<label class="choice"><input type="radio" name="preference" value="' + option.value + '" required' +
              (answers[current] === option.value ? ' checked' : '') + '>' +
              '<span class="choice-indicator" aria-hidden="true"></span>' +
              '<span><strong>' + option.title + '</strong><small>' + option.detail + '</small></span>' +
            '</label>'
          ).join('') +
        '</fieldset>' +
        '<div class="actions form-actions"><button class="button primary" type="submit">' +
          (step === questions.length ? 'Ver mis opciones' : 'Continuar') +
          ' <span class="button-arrow" aria-hidden="true">→</span></button>' +
          button('Ir a la comparación', 'compare', 'quiet') + '</div>' +
      '</form>' +
    '</div>' +
  '</section>';
}

function productPanel(key, featured) {
  const product = products[key];
  return '<article class="product' + (featured ? ' product--featured' : '') + '">' +
    cardArt(key) +
    '<div class="product-body">' +
      (featured ? '<p class="product-label">Primera opción para revisar</p>' : '') +
      '<h2>' + product.name + '</h2>' +
      '<dl><div><dt>Membresía</dt><dd>' + product.membership + '</dd></div>' +
      '<div><dt>Beneficios</dt><dd>' + product.benefits + '</dd></div>' +
      '<div><dt>Canal</dt><dd>' + product.channel + '</dd></div></dl>' +
      button('Elegir esta tarjeta', 'select-' + key, featured ? 'primary' : 'secondary') +
    '</div>' +
  '</article>';
}

function comparison(guided) {
  const suggestion = guided ? getSuggestion() : null;
  const order = suggestion?.preferred === 'basic' ? ['basic', 'mastercard'] : ['mastercard', 'basic'];
  return '<section class="comparison screen" aria-labelledby="screen-title">' +
    '<div class="comparison-heading">' +
      '<div>' + button('‹ Volver', guided ? 'back-to-last' : 'home', 'quiet') +
      '<p class="eyebrow"><span></span> ' + (guided ? 'Tu resultado' : 'Comparación directa') + '</p>' +
      '<h1 id="screen-title" tabindex="-1">' + (guided ? 'Tus opciones de tarjeta' : 'Compara dos tarjetas Ripley') + '</h1>' +
      '<p class="lead">' + (guided ? 'Revisa la tarjeta sugerida y compárala con la otra opción.' : 'Revisa las diferencias en membresía, beneficios y dónde puedes solicitarlas.') + '</p></div>' +
      '<div class="comparison-actions">' +
        (guided ? button('Editar respuestas', 'back-to-last', 'quiet') + button('Borrar respuestas', 'reset', 'quiet') :
          button(answers.some(answer => answer !== null) ? 'Retomar la guía' : 'Hacer la guía', 'start', 'secondary')) +
      '</div>' +
    '</div>' +
    (guided ? '<section class="demo-feature" aria-label="Tarjeta sugerida">' +
      cardArt(suggestion.preferred) + '<h2>' + products[suggestion.preferred].name + '</h2><p>' + suggestion.message + '</p>' +
      '<div class="fit-stats">' + fitStats(suggestion.preferred) + '</div>' +
      button('Elegir esta tarjeta', 'demo-request', 'primary', '→') + '</section>' : '') +
    '<div class="product-grid">' + order.map(key => productPanel(key, key === suggestion?.preferred)).join('') + '</div>' +
    (guided ? '<details class="conditions"><summary>Tus preferencias para revisar</summary><ul>' +
      questions.slice(3).map((question, offset) => {
        const option = question.options.find(item => item.value === answers[offset + 3]);
        return option ? '<li><strong>' + question.title + '</strong> ' + option.title + '</li>' : '';
      }).join('') + '</ul></details>' : '') +
    '<aside class="conditions" aria-label="Condiciones del banco">' +
      '<div><strong>Antes de solicitar</strong><p>Revisa la TCEA (Tasa de Costo Efectivo Anual), comisiones y requisitos vigentes. El registro y la activación de esta experiencia se completan aquí.</p></div>' +
      '<div class="conditions-links">' + external('Tasas y tarifas', official.rates) +
      external('Requisitos', official.requirements) + external('Hoja resumen en el catálogo', official.cards) + '</div>' +
    '</aside>' +
    (guided ? '<p class="result-note">La orientación usa tus preferencias de compra. La decisión crediticia corresponde al banco.</p>' : '') +
  '</section>';
}

function fitStats(key) {
  const criteria = questions.map((question, index) => question.options.find(option => option.value === answers[index])).filter(option => option?.product);
  const matches = criteria.filter(option => option.product === key).length;
  return (criteria.length ? '<div><strong>' + matches + '/' + criteria.length + '</strong><span>preferencias decisivas a favor</span></div>' : '') +
    '<div><strong>2</strong><span>tarjetas comparadas</span></div><div><strong>0</strong><span>datos de identidad pedidos en la guía</span></div>';
}

function beginRequest(key) {
  demoCard = key;
  activationCode = '';
  render('request');
}

function demoScreen(step) {
  const name = products[demoCard].name;
  const headings = { request: 'Completa tu solicitud', activate: 'Activa tu tarjeta', coupon: 'Tarjeta activada correctamente' };
  const content = {
    request: '<p>Proyecto académico. Los datos se validan en esta pestaña y se descartan al continuar.</p><form id="demo-request-form" autocomplete="off">' +
      '<label>Nombres<input name="name" required minlength="2" maxlength="80" pattern="[\\p{L}\\p{M} .’\x27\\-]+" title="Escribe tus nombres usando letras"></label>' +
      '<label>Apellidos<input name="surname" required minlength="2" maxlength="80" pattern="[\\p{L}\\p{M} .’\x27\\-]+" title="Escribe tus apellidos usando letras"></label>' +
      '<label>DNI<input name="dni" inputmode="numeric" required maxlength="8" pattern="[0-9]{8}" aria-describedby="dni-hint"><small id="dni-hint">8 dígitos</small></label>' +
      '<label>Celular<input name="phone" type="tel" inputmode="numeric" required maxlength="9" pattern="9[0-9]{8}" aria-describedby="phone-hint"><small id="phone-hint">9 dígitos, empezando por 9</small></label>' +
      '<label>Correo electrónico<input name="email" type="email" required maxlength="120"></label><button type="submit" class="button primary">Enviar datos</button></form>',
    activate: '<p>Tu código de activación para esta sesión es <strong id="issued-code">' + activationCode + '</strong>.</p><form id="activation-form"><label>Código de activación<input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off"></label><p id="activation-error" role="alert"></p><button type="submit" class="button primary">Activar mi tarjeta</button></form>',
    coupon: '<article class="coupon-demo"><h2>Cupón de bienvenida</h2><strong>RIPLEY-BIENVENIDA</strong><p>Cupón ilustrativo sin valor comercial.</p><svg class="coupon-barcode" viewBox="0 0 235 56" role="img" aria-label="Código de barras ilustrativo"><rect width="235" height="56" fill="#fff"/><path stroke="#1c1221" stroke-width="2" d="M12 5v46m6-46v46m6-46v46m12-46v46m6-46v46m5-46v46m11-46v46m6-46v46m7-46v46m12-46v46m6-46v46m5-46v46m11-46v46m6-46v46m5-46v46m12-46v46m7-46v46m6-46v46m11-46v46m6-46v46m6-46v46m12-46v46m5-46v46m7-46v46m12-46v46m7-46v46m6-46v46"/><path stroke="#1c1221" stroke-width="4" d="M29 5v46m23-46v46m25-46v46m22-46v46m23-46v46m25-46v46m24-46v46m24-46v46"/></svg></article>'
  };
  return '<section class="demo-feature screen" aria-labelledby="screen-title"><p class="eyebrow">Mi tarjeta</p><h1 id="screen-title" tabindex="-1">' + headings[step] + '</h1>' +
    cardArt(demoCard) + '<p><strong>' + name + '</strong></p>' + content[step] +
    '<p class="result-note">Proyecto académico. La activación corresponde a esta sesión.</p>' + button('Volver a mis opciones', 'demo-back', 'quiet') + '</section>';
}

function render(name, moveFocus = true) {
  const screens = { home, question: questionScreen, compare: () => comparison(false), result: () => comparison(true),
    request: () => demoScreen('request'), activate: () => demoScreen('activate'), coupon: () => demoScreen('coupon') };
  view.innerHTML = screens[name]();
  if (moveFocus) {
    view.querySelector('#screen-title').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function showInfo(kind) {
  const privacy = kind === 'privacy';
  info.querySelector('#info-title').textContent = privacy ? 'Tus respuestas, en esta pestaña' : '¿Necesitas ayuda?';
  info.querySelector('#info-content').innerHTML = privacy
    ? '<p>La guía usa tus preferencias para ordenar las opciones. Las respuestas se procesan dentro de esta pestaña y se borran al cerrar o recargar la página.</p>' +
      '<p>Al abrir un canal de Banco Ripley, empieza un recorrido independiente. Tus respuestas de la guía no se envían al banco.</p>'
    : '<p>Puedes ir a la comparación, regresar a una pregunta o dejar la guía en cualquier momento.</p>' +
      '<p>Para consultar requisitos, solicitar atención preferencial o resolver una duda del banco, visita sus ' +
      external('canales oficiales de atención', official.contact) + '.</p>' +
      '<p>' + external('Directiva de atención preferente', official.preferredService) + '</p>';

  info.showModal();
}

const actions = {
  home() { render('home'); },
  start() { render('question'); },
  compare() { render('compare'); },
  'demo-request'() { beginRequest(getSuggestion().preferred); },
  'select-basic'() { beginRequest('basic'); },
  'select-mastercard'() { beginRequest('mastercard'); },
  'demo-back'() { render(answers.every(answer => answer !== null) ? 'result' : 'compare'); },
  back() {
    if (current === 0) {
      render('home');
      return;
    }
    current -= 1;
    render('question');
  },
  'back-to-last'() {
    current = questions.length - 1;
    render('question');
  },
  reset() {
    answers.fill(null);
    current = 0;
    render('home');
  },
  help() { showInfo('help'); },
  privacy() { showInfo('privacy'); },
  'close-info'() { info.close(); },
};

document.addEventListener('click', event => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  event.preventDefault();
  actions[control.dataset.action]();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !info.open && window.parent !== window) {
    window.parent.postMessage('ripley:close-demo', '*');
  }
});

view.addEventListener('change', event => {
  if (event.target.name === 'preference') answers[current] = event.target.value;
});

view.addEventListener('submit', event => {
  if (event.target.id === 'demo-request-form') {
    event.preventDefault();
    activationCode = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
    render('activate');
    return;
  }
  if (event.target.id === 'activation-form') {
    event.preventDefault();
    if (new FormData(event.target).get('code') !== activationCode) {
      view.querySelector('#activation-error').textContent = 'El código no coincide. Revisa los seis dígitos.';
      return;
    }
    activationCode = '';
    render('coupon');
    return;
  }
  if (event.target.id !== 'question-form') return;
  event.preventDefault();

  const choice = new FormData(event.target).get('preference');
  if (!questions[current].options.some(option => option.value === choice)) return;
  answers[current] = choice;

  if (current === questions.length - 1) {
    render('result');
    return;
  }
  current += 1;
  render('question');
});

const initialView = new URLSearchParams(window.location.search).get('vista');
render(initialView === 'comparar' ? 'compare' : initialView === 'preguntas' ? 'question' : 'home', false);


