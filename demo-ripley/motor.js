// Motor de puntaje del orientador. Módulo puro: no toca el DOM ni la red,
// para poder probarlo con `node --test`.

/** Puntos máximos que puede aportar una pregunta a cualquier tarjeta. */
export function maximoDePregunta(pregunta) {
  return Math.max(...pregunta.opciones.flatMap(opcion => opcion.puntos));
}

/**
 * Valida y normaliza las respuestas: { idPregunta: [idOpcion, ...] }.
 * Las preguntas sin opciones elegidas («Todavía no sé») se omiten.
 */
export function normalizarRespuestas(cuestionario, respuestas) {
  const limpias = {};
  for (const pregunta of cuestionario.preguntas) {
    const elegidas = respuestas[pregunta.id];
    if (!Array.isArray(elegidas) || elegidas.length === 0) continue;
    const maximo = pregunta.maximo ?? 1;
    if (elegidas.length > maximo) {
      throw new RangeError(`La pregunta ${pregunta.id} admite hasta ${maximo} opciones`);
    }
    const opciones = elegidas.map(id => {
      const opcion = pregunta.opciones.find(item => item.id === id);
      if (!opcion) throw new RangeError(`Opción desconocida ${id} en ${pregunta.id}`);
      return opcion;
    });
    if (new Set(elegidas).size !== elegidas.length) {
      throw new RangeError(`Opción repetida en ${pregunta.id}`);
    }
    limpias[pregunta.id] = opciones;
  }
  return limpias;
}

/**
 * Opciones de `idPregunta` que no se pueden elegir porque chocan con otra respuesta.
 * Devuelve un Map idOpcion -> { pregunta, opcion } con la respuesta que la bloquea.
 */
export function opcionesBloqueadas(cuestionario, respuestas, idPregunta) {
  const bloqueadas = new Map();
  const pregunta = cuestionario.preguntas.find(item => item.id === idPregunta);
  for (const otra of cuestionario.preguntas) {
    if (otra.id === idPregunta) continue;
    for (const idElegida of respuestas[otra.id] ?? []) {
      const elegida = otra.opciones.find(opcion => opcion.id === idElegida);
      for (const id of elegida?.incompatible?.[idPregunta] ?? []) bloqueadas.set(id, { pregunta: otra, opcion: elegida });
    }
  }
  for (const opcion of pregunta.opciones) {
    for (const [idOtra, ids] of Object.entries(opcion.incompatible ?? {})) {
      const otra = cuestionario.preguntas.find(item => item.id === idOtra);
      const elegida = (respuestas[idOtra] ?? []).find(id => ids.includes(id));
      if (elegida) bloqueadas.set(opcion.id, { pregunta: otra, opcion: otra.opciones.find(item => item.id === elegida) });
    }
  }
  return bloqueadas;
}

/** Puntos de una respuesta para la tarjeta en la posición `indice` (promedio si hay varias opciones). */
function puntosDeRespuesta(opciones, indice) {
  return opciones.reduce((suma, opcion) => suma + opcion.puntos[indice], 0) / opciones.length;
}

/**
 * Calcula la recomendación.
 * Devuelve { estado, certeza, ranking, ganadora, alternativa, motivos, desglose, respondidas, filtros, excluidas }.
 * estado: 'recomendada' | 'empate' | 'sin_compatibles'
 */
export function recomendar(cuestionario, respuestas) {
  const tarjetas = cuestionario.tarjetas;
  const elegidas = normalizarRespuestas(cuestionario, respuestas);
  const respondidas = Object.keys(elegidas).length;

  const excluidas = new Set();
  const filtros = [];
  for (const pregunta of cuestionario.preguntas) {
    for (const opcion of elegidas[pregunta.id] ?? []) {
      if (!opcion.excluye) continue;
      opcion.excluye.forEach(id => excluidas.add(id));
      filtros.push({ pregunta: pregunta.id, opcion: opcion.id, texto: opcion.filtro ?? opcion.texto });
    }
  }

  let peso = 0;
  const totales = tarjetas.map(() => 0);
  const desglose = [];
  for (const pregunta of cuestionario.preguntas) {
    const opciones = elegidas[pregunta.id];
    if (!opciones) continue;
    const maximo = maximoDePregunta(pregunta);
    peso += maximo;
    const puntos = tarjetas.map((_, indice) => puntosDeRespuesta(opciones, indice));
    puntos.forEach((valor, indice) => { totales[indice] += valor; });
    desglose.push({ pregunta: pregunta.id, opciones: opciones.map(opcion => opcion.id), maximo, puntos });
  }

  const puntosEn = (idPregunta, indice) => desglose.find(fila => fila.pregunta === idPregunta)?.puntos[indice] ?? 0;
  const ranking = tarjetas
    .map((id, indice) => ({ id, indice, puntos: totales[indice], afinidad: peso ? 100 * totales[indice] / peso : 0 }))
    .filter(tarjeta => !excluidas.has(tarjeta.id))
    .sort((a, b) => {
      if (b.afinidad !== a.afinidad) return b.afinidad - a.afinidad;
      for (const idPregunta of cuestionario.desempate ?? []) {
        const diferencia = puntosEn(idPregunta, b.indice) - puntosEn(idPregunta, a.indice);
        if (diferencia !== 0) return diferencia;
      }
      return a.indice - b.indice; // menor costo fijo primero, según el orden del catálogo
    });

  const base = { ranking, respondidas, filtros, excluidas: [...excluidas], desglose, peso };
  if (ranking.length === 0) {
    return { ...base, estado: 'sin_compatibles', certeza: null, ganadora: null, alternativa: null, motivos: [] };
  }

  const [primera, segunda] = ranking;
  const ventaja = segunda ? primera.afinidad - segunda.afinidad : Infinity;
  const { alta, media } = cuestionario.umbrales;
  let certeza = null;
  if (respondidas >= alta.respondidas && primera.afinidad >= alta.afinidad && ventaja >= alta.ventaja) certeza = 'alta';
  else if (respondidas >= media.respondidas && primera.afinidad >= media.afinidad && ventaja >= media.ventaja) certeza = 'media';
  else if (!segunda) certeza = 'media';

  const motivos = motivosDe(cuestionario, elegidas, primera.indice, segunda?.indice);
  return {
    ...base,
    estado: certeza ? 'recomendada' : 'empate',
    certeza,
    ventaja,
    ganadora: primera.id,
    alternativa: segunda?.id ?? null,
    motivos,
  };
}

/** Las tres respuestas que más inclinan la balanza a favor de la ganadora. */
function motivosDe(cuestionario, elegidas, ganadora, rival) {
  const candidatos = [];
  for (const pregunta of cuestionario.preguntas) {
    const opciones = elegidas[pregunta.id];
    if (!opciones) continue;
    const mejor = opciones.reduce((a, b) => (b.puntos[ganadora] > a.puntos[ganadora] ? b : a));
    const aFavor = puntosDeRespuesta(opciones, ganadora);
    const enContra = rival === undefined ? 0 : puntosDeRespuesta(opciones, rival);
    const diferencia = aFavor - enContra;
    if (diferencia > 0 && aFavor > 0) candidatos.push({ pregunta: pregunta.id, texto: mejor.motivo, diferencia });
  }
  return candidatos
    .sort((a, b) => b.diferencia - a.diferencia)
    .slice(0, 3)
    .map(({ pregunta, texto }) => ({ pregunta, texto }));
}
