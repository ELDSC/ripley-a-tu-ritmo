const iconPaths = {
  person: '<circle cx="12" cy="7" r="3"/><path d="M5 21v-3a7 7 0 0 1 14 0v3"/>',
  qr: '<path d="M3 3h6v6H3zm12 0h6v6h-6zM3 15h6v6H3zm12 0v6h6v-3m-3-3h3m-9-3h3v3m-6-3v3m9-3h3"/>',
  form: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M9 7h6M9 11h6m-6 4h4"/>',
  cards: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="m6 4 12-2m-15 10h18m-14 4h4"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v2"/>',
  route: '<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h9a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h9"/>',
  box: '<path d="m3 7 9-4 9 4v10l-9 4-9-4zm0 0 9 4 9-4m-9 4v10"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
  speech: '<path d="M21 5H3v12h5v4l5-4h8Z"/><path d="M7 9h10M7 13h7"/>',
  star: '<path d="m12 3.8 2.5 5.1 5.6.8-4 4 1 5.6-5.1-2.7-5 2.7.9-5.6-4-4 5.6-.8Z"/>',
  truck: '<path d="M3 6.5h11v10H3zM14 10h3.8l3.2 3.5v3H14"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  sparkle: '<path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7Z"/>',
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3m8 0h3a1 1 0 0 1 1 1v3m0 8v3a1 1 0 0 1-1 1h-3m-8 0H5a1 1 0 0 1-1-1v-3M4 12h16"/>',
  leaf: '<path d="M5 20c0-9 5-15 15-15 0 10-6 15-15 15Z"/><path d="m5 20 9-9"/>',
  growth: '<path d="M4 20h16M7 16v-3m5 3V9m5 7V6"/>',
  phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'
};
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${iconPaths[name].replace(/<(path|circle|rect)/g, '<$1 pathLength="1"')}</svg>`;
const illustratedPanels = {
  person: '<path d="M8 52h144M13 14h37v31H13zm0 10h37m-30 0v21m36 0h23m-23 0V25h23v20"/><circle cx="111" cy="14" r="7"/><path d="M97 39v-6a14 14 0 0 1 28 0v6m-22 13V37m16 15V37m14-5h11l4 15h-18z"/>',
  qr: '<path d="M21 52h122m-68 0h30m-15 0V37m-17 0V7h34v30zM80 14h7v7h-7zm14 0h7v7h-7zm-14 11h7v7h-7zm14 0h7v7h-7zM23 22h28v23H23zm0 0v-7h28v7m65 4h23v19h-23z"/>',
  form: '<rect x="59" y="3" width="43" height="53" rx="5"/><path d="M74 10h13m-20 12h26m-26 10h26m-26 10h26m-44-17-8 7 8 7m64-14 8 7-8 7"/><circle cx="73" cy="31" r="2"/><circle cx="73" cy="41" r="2"/>',
  cards: '<rect x="26" y="13" width="54" height="35" rx="4"/><rect x="88" y="13" width="54" height="35" rx="4"/><path d="M26 24h54m8 0h54M36 37h15m47 0h15m-44 0h3m59 0h3M44 6h17m45 0h17"/>',
  speech: '<circle cx="43" cy="28" r="7"/><circle cx="117" cy="28" r="7"/><path d="M29 54v-5a14 14 0 0 1 28 0v5m46 0v-5a14 14 0 0 1 28 0v5M62 5h37v19H80l-9 7v-7h-9zM70 13h21"/>',
  route: '<path d="M43 46h29c13 0 9-29 23-29h13m-36 29c13 0 9 0 23 0h13m-66-2-9-5v10l9-5"/><rect x="111" y="7" width="29" height="20" rx="3"/><rect x="111" y="36" width="29" height="20" rx="3"/><path d="m118 17 4 4 8-8m-9 33h10"/><circle cx="27" cy="44" r="6"/>'
};
const panelArt = (name) => `<svg viewBox="0 0 160 60" aria-hidden="true">${illustratedPanels[name].replace(/<(path|circle|rect)/g, '<$1 pathLength="1"')}</svg>`;
const deckCard = (kind, label) => `<div class="deck-card deck-card--${kind}"><span class="ripley-mark"></span><i class="chip"></i><span class="card-caption">${label}</span><span class="card-rings"></span><span class="card-shine"></span></div>`;
const badge = (glyph, label, extra) => `<span class="float-badge ${extra}">${icon(glyph)}${label}</span>`;
const article = (title, body, className = '') => `<article class="${className}"><h3>${title}</h3><p>${body}</p></article>`;
const empathySection = (title, notes, area = '') => `<article class="${area}"><h3>${title}</h3><ul>${notes.map(note => `<li>${note}</li>`).join('')}</ul></article>`;
const row = (items, className = 'columns') => `<div class="${className}">${items.map(([title, body]) => article(title, body)).join('')}</div>`;
const cards = (items, className = 'sequence') => `<ol class="${className}">${items.map(([glyph, title, body], index) => `
  <li><div class="sequence-art">${className === 'sequence six' ? panelArt(glyph) : icon(glyph)}<span>${String(index + 1).padStart(2, '0')}</span></div><h3>${title}</h3><p>${body}</p></li>`).join('')}</ol>`;
const storyGrid = items => `<div class="story-grid">${items.map(([title, alt], index) => {
  const n = index + 1;
  return `<figure class="story-panel"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/storyboard/vineta-${n}.webp"><img src="assets/storyboard/vineta-${n}.gif" alt="${alt}" width="420" height="421" decoding="async"></picture><figcaption><span>${String(n).padStart(2, '0')}</span>${title}</figcaption></figure>`;
}).join('')}</div><p class="story-note">Ilustración del recorrido propuesto, animada por viñeta. El QR es ilustrativo.</p>`;
const link = (url, label) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}&nbsp;↗</a>`;
const productPage = 'https://www.bancoripley.com.pe/tarjetas/tarjetas.html';
const bankPage = 'https://tarjetas.bancoripley.com.pe/';
const publicFormUrl = 'https://ripley-a-tu-ritmo.vercel.app/demo-ripley/index.html';
const inclusionPage = 'https://home.ripley.com.pe/minisitios/home/artes/pdf/Memoria-Ripley-Corp-2022.pdf#page=81';
const currentInclusion = 'https://s201.q4cdn.com/897468021/files/doc_financials/2025/ar/Memoria-Banco-Per-2025.pdf#page=68';
const preferredService = 'https://www.bancoripley.com.pe/pdf/sistema-atencion-preferencial.pdf';
const sustainability = 'https://inversionistas.ripley.com/Spanish/Sostenibilidad/Estrategia-de-Sostenibilidad/default.aspx';
const report2025 = 'https://s201.q4cdn.com/897468021/files/doc_financials/2025/q4/AR-Ripley-Corp-4T25.pdf';
const peruEnergy = 'https://es.linkedin.com/posts/ripley-peru_d%C3%ADa-del-medio-ambiente-activity-7468763576543997952-eNV4';
const law = 'https://leyes.congreso.gob.pe/DetLeyNume_1p.aspx?xNorma=6&xNumero=29733&xTipoNorma=0';
const regulations = 'https://busquedas.elperuano.pe/dispositivo/SE/2349653-1';
const wcag = 'https://www.w3.org/TR/WCAG22/';
const bmc = 'https://www.strategyzer.com/library/the-business-model-canvas';
const vpc = 'https://www.strategyzer.com/library/the-value-proposition-canvas';
const referenceDeck = 'https://daniel-datashow.vercel.app/slides/databricks-para-todos/';
const referenceVideo = 'https://es.linkedin.com/posts/danielportugalr_spark-apachespark-databricks-activity-7515781126670548992-xmBb';
const referenceRepo = 'https://github.com/DanielEdu/daniel-datashow/blob/main/public/slides/databricks-para-todos/DESIGN.md';
const falabella = 'https://www.bancofalabella.pe/requisitos-para-sacar-tarjeta-de-credito';
const financieraOh = 'https://web.financieraoh.com.pe/';
const sdg = 'https://www.un.org/sustainabledevelopment/es/objetivos-de-desarrollo-sostenible/';
const sphere = ([glyph, name, dimension, actions, indicator, goals]) => `<article class="sphere sphere--${glyph}"><header>${icon(glyph)}<div><h3>${name}</h3><p class="sphere-dimension">${dimension}</p></div></header>
  <ul>${actions.map(action => `<li>${action}</li>`).join('')}</ul>
  <p class="sphere-indicator"><strong>Indicador</strong>${indicator}</p><p class="sphere-goals">${goals}</p></article>`;
const wireScreens = (items) => `<div class="wireframes wire-captures">${items.map(([id, label]) => `<figure><img src="assets/wire-${id}.png" alt="Wireframe en blanco y negro: ${label}"><figcaption>${label}</figcaption></figure>`).join('')}</div>`;
const canvas = [
  ['partners', 'Socios clave', 'Banco Ripley, Tiendas Ripley y Mastercard. Participantes y especialistas en accesibilidad para validar el servicio.'],
  ['activities', 'Actividades clave', 'Actualizar catálogo y señalética. Orientar y probar el flujo con tecnologías de asistencia.'],
  ['resources', 'Recursos clave', 'Catálogo y hojas resumen, sitio móvil, personal capacitado, QR y URL visible.'],
  ['value', 'Propuesta de valor', 'Decidir cuándo explorar, comparar condiciones en privado y elegir cómo pedir ayuda o continuar.'],
  ['relations', 'Relaciones con clientes', 'Autogestión voluntaria y asistencia cuando la persona la solicita.'],
  ['channels', 'Canales', 'Señalética, web móvil, solicitud online o agencia según la tarjeta.'],
  ['segments', 'Segmentación de clientes', 'Compradores en Perú interesados en crédito. Incluir distintos niveles de confianza digital y necesidades de acceso.'],
  ['costs', 'Estructura de costos', 'Desarrollo y mantenimiento, accesibilidad, actualización de contenidos, señalética y capacitación.'],
  ['income', 'Fuentes de ingresos', 'En banca, intereses y comisiones aplicables según contrato. El orientador no cobra por comparar.']
];
const scenes = [
  {
    id: 'portada', section: 'Inicio', title: 'Ripley a tu ritmo', tone: 'ink',
    body: `<div class="hero"><div class="hero-copy"><p class="overline">Josué Sarango / Diseño de Productos y Servicios</p>
      <h1 tabindex="-1">Ripley<br><em>a tu ritmo</em></h1><p class="lead">Una forma voluntaria y privada de elegir una tarjeta de crédito en tienda.</p>
      <button class="action" data-goto="problema">Empezar presentación <span aria-hidden="true">→</span></button></div>
      <div class="hero-art" aria-hidden="true"><div class="art-ring"></div><div class="art-ring secondary-ring"></div>
      ${deckCard('basic', 'MASTERCARD BASIC')}${deckCard('mastercard', 'MASTERCARD')}${deckCard('premium', 'PREMIUM')}
      ${badge('star', 'Puntos Go', 'b1')}${badge('truck', 'Despacho', 'b2')}${badge('calendar', 'Cuotas', 'b3')}</div>
      <div class="hero-foot"><span>Proyecto académico · Perú</span></div></div>`,
  },
  {
    id: 'problema', section: 'Diagnóstico', title: 'La oferta interrumpe la compra', tone: 'paper',
    lead: 'El diagnóstico identifica presión comercial y exposición verbal de datos en el primer contacto.',
    body: `<div class="problem-layout"><blockquote>«Quiero informarme y decidir cuándo continuar»<cite>Síntesis del trabajo del cliente, PDF anterior, p. 28</cite></blockquote>
      ${row([['Oferta fuera de contexto','Un promotor inicia la conversación cuando la persona está comprando.'],['Privacidad en tienda','Dar datos en público puede incomodar y expone información ante terceros.'],['Decisión con poca información','Los beneficios reciben atención primero. Los costos, requisitos y alternativas deben estar disponibles desde el inicio.']], 'rows')}</div>`,
  },
  {
    id: 'empatia', section: 'Diagnóstico', title: 'Mapa de empatía', tone: 'paper',
    lead: 'Protopersona Diego Morales, comprador frecuente que valora la privacidad. Rosa, perfil extremo, evita el contacto comercial.',
    body: `<div class="empathy-wheel">
      ${empathySection('💭 ¿Qué piensa y siente?', ['«Tengo poco tiempo»', '«¿Para qué necesitan mis datos?»', '«Quiero decidir con calma»'], 'thinks')}
      ${empathySection('👂 ¿Qué oye?', ['«¿Desea una tarjeta Ripley?»', '«Solo necesito algunos datos»', 'Comentarios sobre trámites anteriores'], 'hears')}
      <div class="empathy-center">${icon('person')}<strong>Diego</strong></div>
      ${empathySection('👀 ¿Qué ve?', ['Promotores en pasillos y cajas', 'Otros clientes reciben la oferta', 'Beneficios más visibles que los costos'], 'sees')}
      ${empathySection('🗣️ ¿Qué dice y hace?', ['«Lo voy a pensar»', 'Pregunta por los costos', 'Compara después en su celular'], 'does')}
      </div><div class="empathy-outcomes">
      ${empathySection('⚠️ Esfuerzos', ['Responder bajo presión', 'Buscar costos y requisitos', 'Evitar dictar datos en público'])}
      ${empathySection('🎯 Resultados esperados', ['Elegir cuándo empezar', 'Comparar tarjetas en privado', 'Pedir ayuda cuando la necesite'])}
      </div><p class="source-note">Mapa basado en el avance anterior, p. 18. Protopersona de diseño.</p>`,
  },
  {
    id: 'concepto', section: 'Diseño del servicio', title: 'Del cartel al canal del banco', tone: 'ink',
    lead: 'El QR y una URL legible abren un orientador móvil. La comparación está disponible desde el inicio.',
    body: `${cards([
      ['qr','Descubrir','Señalética en un punto visible. El cliente inicia la interacción.'],
      ['form','Orientarse','15 preguntas que suman puntos a Basic, Mastercard y Premium según su uso y sus condiciones.'],
      ['cards','Recibir una recomendación','La tarjeta con mayor afinidad, sus motivos, costos, requisitos y canal oficial.'],
      ['route','Activar','Solo después de la recomendación, la persona completa el registro y activa la tarjeta con un código.']
    ], 'sequence four')}<p class="source-note">Ayuda en tienda a pedido. La evaluación crediticia corresponde a Banco Ripley.</p>`,
  },
  {
    id: 'propuesta', section: 'Diseño del servicio', title: 'Propuesta de valor', tone: 'paper',
    lead: 'Para quien está comprando y quiere decidir a su ritmo, un orientador móvil permite comparar tarjetas en privado y elegir cómo continuar.',
    body: `<div class="value-map">
      <section class="canvas-figure offer" aria-label="Mapa de valor">
        <svg class="map-lines" viewBox="0 0 400 330" preserveAspectRatio="none" aria-hidden="true"><path d="M1 1H399V329H1ZM200 1V170L1 329m199-159 199 159"/></svg>
        ${article('Productos y servicios','QR y URL en tienda.<br>Web móvil y ayuda a pedido.','map-a')}
        ${article('Creadores de alegrías','Comparación rápida.<br>Motivo visible de la sugerencia.','map-b')}
        ${article('Aliviadores de dolores','Preguntas opcionales.<br>Sin dictar datos al personal.','map-c')}
      </section><span class="fit" aria-hidden="true">↔</span>
      <section class="canvas-figure profile" aria-label="Perfil del cliente">
        <svg class="map-lines" viewBox="0 0 400 330" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="200" cy="165" rx="199" ry="164"/><path d="M200 1V165L26 244m174-79 174 79"/></svg>
        ${article('Alegrías','Elegir a su ritmo.<br>Entender costos y beneficios.','map-a')}
        ${article('Trabajos del cliente','Seguir comprando.<br>Comparar tarjetas.','map-b')}
        ${article('Dolores','Presión en tienda.<br>Información dispersa y exposición de datos.','map-c')}
      </section></div>`,
  },
  {
    id: 'storyboard', section: 'Diseño del servicio', title: 'Storyboard de la visita a tienda', tone: 'paper',
    lead: 'Seis momentos desde el descubrimiento hasta una decisión voluntaria.',
    body: cards([
      ['person','Compra en tienda','Diego recorre la tienda y prefiere seguir su compra.'],
      ['qr','Descubre el acceso','Ve un cartel en caja y elige escanear o escribir la URL.'],
      ['form','Explora a su ritmo','Responde 15 preguntas cortas o compara las tres tarjetas directamente.'],
      ['cards','Compara condiciones','Revisa costos, requisitos y los canales de atención.'],
      ['speech','Pide ayuda si quiere','Solicita apoyo para entender una condición. Conserva el control de su pantalla.'],
      ['route','Decide cómo seguir','Recibe su tarjeta recomendada y, si quiere, completa el registro, la activación y califica la experiencia.']
    ], 'sequence six'),
  },
  {
    id: 'storyboard-ilustrado', section: 'Diseño del servicio', title: 'Del abordaje a una elección privada', tone: 'paper',
    lead: 'De la oferta en tienda y la exposición de datos a la alternativa desde el celular.',
    body: storyGrid([
      ['Abordaje', 'La oferta interrumpe: la promotora aborda a Diego con una tarjeta mientras él compra.'],
      ['Exposición', 'Pide datos en público: Diego duda mientras otras personas miran la hoja de registro.'],
      ['Descubre el QR', 'Diego escanea el QR de un cartel con su celular y la cámara lo reconoce.'],
      ['Responde en privado', 'Diego marca opciones de respuesta en su celular, una a la vez.'],
      ['Compara', 'Diego compara dos tarjetas resaltadas en su celular y piensa en pedir ayuda.'],
      ['Decide', 'Diego toca el botón para continuar con el banco y aparece una confirmación.'],
    ]),
  },
  {
    id: 'speech', section: 'Diseño del servicio', title: 'Primer contacto en tienda', tone: 'purple',
    body: `<div class="pitch-layout">${icon('speech')}<blockquote>«Hola, joven. Si desea, puede escanear este QR para ver qué tarjeta Ripley se ajusta a sus preferencias y qué beneficios ofrece. Puede explorar y comparar sin dar sus datos. Si alguna le interesa, usted decide si quiere solicitarla.»</blockquote><p>Invitación del asesor al cliente al mostrarle el QR.</p></div>`,
  },
  {
    id: 'baja-original', section: 'Experiencia digital', title: 'Baja fidelidad del avance anterior', tone: 'paper',
    lead: 'El boceto original ya planteaba descubrir la tarjeta por QR, revisar beneficios y decidir si iniciar una solicitud.',
    body: `<figure class="wire-reference"><img src="assets/baja-original.png" alt="Captura del boceto anterior con las pantallas de entrada, beneficios, simulación, solicitud y resultado"><figcaption>Diseño de Productos y Servicios, avance anterior, p. 50.</figcaption></figure>`,
  },
  {
    id: 'baja', section: 'Experiencia digital', title: 'Baja fidelidad remodelada', tone: 'paper',
    lead: 'Vistas en blanco y negro del orientador actual, desde el inicio hasta la recomendación.',
    body: wireScreens([['inicio','Inicio'],['primera','Primera pregunta'],['cierre','Cierre del cuestionario'],['resultado','Recomendación']]),
  },
  {
    id: 'baja-activacion', section: 'Experiencia digital', title: 'Activación y calificación', tone: 'paper',
    lead: 'Después de la recomendación, el recorrido sigue en la misma aplicación: registro, código, cupón y calificación con estrellas.',
    body: wireScreens([['solicitud','Registro'],['activacion','Código de activación'],['cupon','Confirmación y cupón'],['calificacion','Calificación']]),
  },
  {
    id: 'alta', section: 'Experiencia digital', title: 'El orientador en funcionamiento', tone: 'ink',
    lead: 'Alta fidelidad con interacción real, interfaz móvil y navegación por teclado.',
    body: `<div class="demo-layout"><div>
      ${row([['Cada respuesta suma puntos','Las 15 preguntas reparten puntos entre Basic, Mastercard y Premium. El resultado muestra la afinidad y el desglose.'],['Recomendación con certeza','Destaca una tarjeta solo si supera los umbrales de afinidad y ventaja. Si no, muestra el empate técnico.'],['Activa después de recomendar','El registro, el código de activación y el cupón se abren desde el resultado.']], 'rows')}
      <div class="demo-actions"><button class="action" type="button" data-demo>Abrir orientador <span aria-hidden="true">↗</span></button><a class="text-action" href="../demo-ripley/index.html" target="_blank" rel="noopener">Abrir en otra pestaña ↗</a></div></div>
      <div class="demo-visual"><img src="assets/orientador.webp" alt="Pantalla inicial del orientador con los accesos a preguntas y comparación"></div></div>`,
  },
  {
    id: 'inclusion', section: 'Modelo de negocio', title: '¿Qué hace Ripley por la inclusión?', tone: 'paper',
    lead: 'Ripley Perú documenta acciones de inclusión laboral y atención preferente en tiendas y agencias.',
    body: `<div class="inclusion-layout inclusion-stories">
      <figure><img src="assets/inclusion-ripley.webp" alt="Dos escenas ilustrativas: capacitación entre colegas en tienda y atención de una persona mayor en una agencia"><figcaption>Escenas ilustrativas generadas para esta presentación.</figcaption></figure>
      ${row([['Inclusión laboral: Ripley Premium','El programa promueve la inserción laboral de personas con discapacidad. Ripley reportó subtítulos, locuciones adaptadas y lengua de señas peruana en reclutamiento y capacitación. ' + link(currentInclusion,'Memoria 2025') + ' · ' + link(inclusionPage,'Memoria 2022')],['Atención preferente','La directiva contempla señalización, orientación y capacitación para atender a personas con discapacidad, personas mayores y otros grupos con prioridad. ' + link(preferredService,'Directiva oficial')],['Cómo lo aplica el orientador','Acceso por URL además del QR, navegación por teclado, foco visible y ayuda a pedido.']], 'rows')}
      </div>`,
  },
  {
    id: 'sostenibilidad', section: 'Modelo de negocio', title: 'Sostenibilidad en Ripley', tone: 'paper',
    lead: 'En 2025, Ripley Corp. actualizó su Estrategia de Creación de Valor Sostenible, con cuatro dimensiones de bienestar: personas, comunidades y proveedores, negocio y ambiente.',
    body: `<div class="evidence sustainability-evidence">
      <article><img src="assets/sostenibilidad-energia.webp" alt="Un técnico revisa el consumo de energía en una tienda con iluminación LED"><h3>Eficiencia energética</h3><p>Ripley Perú reportó una reducción del 13 % en su consumo de energía en 2025 frente a 2024.</p><p>${link(peruEnergy,'Reporte de Ripley Perú')}</p></article>
      <article><img src="assets/sostenibilidad-atencion.webp" alt="Una asesora atiende a una persona usuaria de silla de ruedas en un mostrador accesible"><h3>Atención inclusiva</h3><p>Ripley Corp. lanzó un manual de atención inclusiva y preferencial para tiendas y centros de servicio en Chile y Perú en 2025.</p><p>${link(report2025 + '#page=12','Resultados 2025, p. 12')}</p></article>
      <article><img src="assets/sostenibilidad-proveedores.webp" alt="Un equipo revisa prendas y documentación en un taller textil"><h3>Abastecimiento responsable</h3><p>Ripley Corp. reportó auditorías de sostenibilidad a los proveedores activos de marca propia gestionados por su oficina de Hong Kong.</p><p>${link(report2025 + '#page=13','Resultados 2025, p. 13')}</p></article></div>
      <p class="source-note">Imágenes ilustrativas generadas para esta presentación. ${link(sustainability,'Estrategia de Sostenibilidad de Ripley Corp.')}</p>`,
  },
  {
    id: 'esferas', section: 'Modelo de negocio', title: 'Tres esferas de sostenibilidad', tone: 'paper',
    lead: 'Cómo aporta el proyecto en lo ambiental, lo social y lo económico, con la dimensión de Ripley y un indicador por esfera.',
    body: `<div class="spheres">${[
      ['leaf', 'Ambiental', 'Bienestar ambiental', ['Un cartel con QR reemplaza volantes y hojas de registro impresas.', 'Comparación, registro y cupón en el celular, sin papel.', 'Sitio estático y liviano: sin servidor ni base de datos.'], 'Volantes y hojas de registro evitados por tienda al mes.', 'ODS 12 · meta 12.5'],
      ['person', 'Social', 'Bienestar de las personas y de las comunidades', ['La persona decide cuándo empezar, sin presión comercial.', 'No dicta datos en público y sus respuestas no salen del celular.', 'Costos y requisitos visibles antes de solicitar: crédito informado.', 'URL además del QR, teclado y ayuda a pedido.'], 'Calificación de la experiencia y pedidos de ayuda atendidos.', 'ODS 8 · meta 8.10 · ODS 10 · meta 10.2'],
      ['growth', 'Económica', 'Bienestar del negocio', ['La recomendación parte del uso real: busca tarjetas que se usen y se mantengan.', 'El personal pasa de abordar a asistir a quien lo pide.', 'Bajo costo: un cartel y una web que se actualiza editando un catálogo.'], 'Recomendaciones que terminan en registro y tarjetas activadas.', 'ODS 8 · trabajo decente y crecimiento']
    ].map(sphere).join('')}</div>
      <p class="source-note">Esferas: ambiental, social y económica. ${link(sustainability,'Estrategia de Ripley Corp.')} · ${link(sdg,'Objetivos de Desarrollo Sostenible, ONU')}</p>`,
  },
  {
    id: 'canvas', section: 'Modelo de negocio', title: 'Business Model Canvas', tone: 'paper',
    lead: 'El servicio de orientación de tarjetas en el ecosistema de Ripley Perú.',
    body: `<div class="business-canvas">${canvas.map(([area, title, body]) => article(title, body, area)).join('')}</div>
      <div class="data-callout"><span>${icon('lock')}</span><p><strong>Estructura de datos</strong> Preferencias en memoria para orientar. Los datos del registro se validan localmente en un paso separado.</p><button data-goto="datos">Ver flujo ↗</button></div>`,
  },
  {
    id: 'datos', section: 'Modelo de negocio', title: 'Estructura de datos', tone: 'ink',
    lead: 'El orientador usa preferencias de la visita. El registro se inicia después de la recomendación.',
    body: `${cards([
      ['form','En el navegador','Respuestas, paso actual y puntaje. El catálogo y las reglas son archivos JSON; el cálculo ocurre en la pestaña.'],
      ['lock','Antes de salir','Sin campos de identidad ni envío de respuestas. Las preferencias se usan para mostrar la sugerencia.'],
      ['route','En el registro local','El formulario valida los datos en esta pestaña y los descarta al continuar.']
    ], 'sequence three')}<p class="source-note">${link(law,'Ley N.° 29733')} · ${link(regulations,'Reglamento de protección de datos')}</p>`,
  },
  {
    id: 'cierre', section: 'Cierre', title: 'Elegir la tarjeta empieza por comparar', tone: 'ink',
    body: `<div class="confetti" aria-hidden="true">${'<i></i>'.repeat(24)}</div><div class="closing"><h3>La persona elige<br><em>cuándo seguir.</em></h3><p>Desde las preguntas hasta la calificación, cada paso se completa dentro del orientador.</p>
      <div class="demo-actions"><button class="action" data-demo>Probar el orientador ↗</button><button class="text-action" data-goto="fuentes">Ver bibliografía ↗</button></div></div>`,
  },
  {
    id: 'prueba', section: 'Cierre', title: 'Prueba el orientador en tu celular', tone: 'ink',
    lead: 'Escanea el QR con la cámara: en tres minutos tendrás tu tarjeta recomendada.',
    body: `<div class="try-layout">
      <div class="qr-stage"><div class="qr-frame"><img src="assets/qr-orientador.svg" width="320" height="320" alt="Código QR para abrir el orientador de tarjetas"><span class="scan-line" aria-hidden="true"></span><i class="corner tl"></i><i class="corner tr"></i><i class="corner bl"></i><i class="corner br"></i></div>
        <a href="${publicFormUrl}" target="_blank" rel="noopener noreferrer">ripley-a-tu-ritmo.vercel.app ↗</a></div>
      <ol class="try-steps">
        <li>${icon('scan')}<div><h3>Escanea</h3><p>Apunta la cámara al código o escribe la URL.</p></div></li>
        <li>${icon('form')}<div><h3>Responde</h3><p>15 preguntas que suman puntos a cada tarjeta.</p></div></li>
        <li>${icon('cards')}<div><h3>Recibe y activa</h3><p>Tu tarjeta recomendada, su afinidad y la activación.</p></div></li>
      </ol>
      <div class="try-phone" aria-hidden="true"><img src="assets/orientador.webp" alt=""></div>
    </div>`,
  },
  {
    id: 'benchmarking', section: 'Anexo', title: 'Referentes y elección del concepto', tone: 'paper',
    lead: 'La solicitud digital ya existe. El proyecto interviene antes de que la persona decida solicitar.',
    body: `<div class="benchmark"><div>
      ${row([['Banco Ripley', 'Ofrece solicitud digital para Mastercard y Premium, y en agencia para Basic. ' + link(productPage, 'Catálogo oficial')], ['Banco Falabella', 'Describe requisitos y un flujo de solicitud CMR en línea. ' + link(falabella, 'Requisitos y pasos')], ['Financiera oh!', 'Ofrece una entrada digital para solicitar su tarjeta. ' + link(financieraOh, 'Portal oficial')]], 'rows')}
      </div><div class="precedent"><p class="overline">Decisión de diseño</p><h3>QR voluntario con URL</h3><p>Un promotor puede ser útil cuando alguien pide asistencia. Un módulo de autoservicio requiere espacio y soporte. El cartel permite entrar desde el propio teléfono y conserva la opción de pedir ayuda.</p>
      </div></div>`,
  },
  {
    id: 'fuentes', section: 'Anexo', title: 'Bibliografía y referencias', tone: 'paper',
    body: `<div class="bibliography"><section><h3>Proyecto y producto</h3><ul>
      <li>Material de referencia. <cite>Diseño de Productos y Servicios: proyecto Ripley</cite>. Avance de 60 páginas.</li>
      <li>Banco Ripley. ${link(productPage,'Catálogo y condiciones de tarjetas')} y ${link(bankPage,'solicitud en línea')}.</li>
      <li>Sostenibilidad. ${link(sustainability,'Ripley Corp., Estrategia de Sostenibilidad')}, ${link(report2025,'resultados 2025')} y ${link(sdg,'ONU, Objetivos de Desarrollo Sostenible')}.</li>
      <li>Inclusión. ${link(currentInclusion,'Banco Ripley Perú, memoria 2025')}, ${link(inclusionPage,'Ripley Corp., memoria 2022')} y ${link(preferredService,'directiva de atención preferente')}.</li></ul></section>
      <section><h3>Método, acceso y presentación</h3><ul>
      <li>Strategyzer. ${link(bmc,'Business Model Canvas')} y ${link(vpc,'Value Proposition Canvas')}.</li>
      <li>W3C. ${link(wcag,'Web Content Accessibility Guidelines 2.2')}.</li>
      <li>Perú. ${link(law,'Ley N.° 29733')} y ${link(regulations,'D. S. N.° 016-2024-JUS')}.</li>
      <li>Daniel Portugal Revilla. ${link(referenceDeck,'Databricks para todos')}, ${link('https://youtu.be/wcqlBeIW1-I?t=275','webinar')}, ${link(referenceVideo,'técnica de animación')} y ${link(referenceRepo,'guía de diseño en GitHub')}.</li>
      <li>Ripley. ${link('https://home.ripley.cl/minisitios/manual-web/resources.html','Recursos de identidad visual')}.</li></ul></section></div>`,
  }
];








