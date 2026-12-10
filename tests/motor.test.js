import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { recomendar, maximoDePregunta, normalizarRespuestas, opcionesBloqueadas } from '../demo-ripley/motor.js';

const leer = ruta => JSON.parse(readFileSync(new URL(ruta, import.meta.url), 'utf8'));
const cuestionario = leer('../demo-ripley/data/preguntas.json');
const catalogo = leer('../demo-ripley/data/catalogo.json');

const una = respuestas => Object.fromEntries(Object.entries(respuestas).map(([id, valor]) => [id, [].concat(valor)]));

test('el JSON es coherente con el catálogo', () => {
  assert.deepEqual(cuestionario.tarjetas, catalogo.tarjetas.map(tarjeta => tarjeta.id));
  assert.equal(cuestionario.preguntas.length, 15);
  const ids = new Set();
  for (const pregunta of cuestionario.preguntas) {
    assert.ok(!ids.has(pregunta.id), `id repetido ${pregunta.id}`);
    ids.add(pregunta.id);
    for (const opcion of pregunta.opciones) {
      assert.equal(opcion.puntos.length, 3, `${pregunta.id}/${opcion.id} debe puntuar las tres tarjetas`);
      assert.ok(opcion.motivo, `${pregunta.id}/${opcion.id} necesita un motivo`);
      for (const id of opcion.excluye ?? []) assert.ok(cuestionario.tarjetas.includes(id));
    }
  }
  const total = cuestionario.preguntas.reduce((suma, pregunta) => suma + maximoDePregunta(pregunta), 0);
  assert.equal(total, 155);
});

test('cada opción suma exactamente sus puntos', () => {
  const resultado = recomendar(cuestionario, una({ q1: 'compra-grande' }));
  assert.deepEqual(resultado.desglose[0].puntos, [0, 4, 10]);
  assert.equal(resultado.peso, 10);
  const premium = resultado.ranking.find(tarjeta => tarjeta.id === 'premium');
  assert.equal(premium.afinidad, 100);
});

test('«Todavía no sé» no suma puntos ni peso', () => {
  const resultado = recomendar(cuestionario, { q1: ['respaldo'], q2: [] });
  assert.equal(resultado.respondidas, 1);
  assert.equal(resultado.peso, 10);
});

test('categorías: dos opciones se promedian y tres se rechazan', () => {
  const resultado = recomendar(cuestionario, { q9: ['tecnologia', 'moda'] });
  assert.deepEqual(resultado.desglose[0].puntos, [0, 5.5, 8]);
  assert.throws(() => normalizarRespuestas(cuestionario, { q9: ['tecnologia', 'moda', 'hogar'] }), RangeError);
  assert.throws(() => normalizarRespuestas(cuestionario, { q1: ['diario', 'respaldo'] }), RangeError);
  assert.throws(() => normalizarRespuestas(cuestionario, { q1: ['inventada'] }), RangeError);
});

test('filtros: solo en línea quita Basic, sin condiciones deja solo Basic, ambos no dejan ninguna', () => {
  assert.ok(!recomendar(cuestionario, una({ q11: 'solo-en-linea' })).ranking.some(t => t.id === 'basic'));
  const soloBasic = recomendar(cuestionario, una({ q12: 'sin-condiciones' }));
  assert.deepEqual(soloBasic.ranking.map(t => t.id), ['basic']);
  assert.equal(soloBasic.estado, 'recomendada');
  const ninguna = recomendar(cuestionario, una({ q11: 'solo-en-linea', q12: 'sin-condiciones' }));
  assert.equal(ninguna.estado, 'sin_compatibles');
  assert.equal(ninguna.filtros.length, 2);
});

test('umbrales exactos de certeza', () => {
  const base = {
    preguntas: [{ id: 'a', opciones: [{ id: 'x', puntos: [0, 0, 0], motivo: 'x' }, { id: 'tope', puntos: [100, 0, 0], motivo: 't' }] }],
    tarjetas: ['b', 'm', 'p'],
    umbrales: { alta: { respondidas: 1, afinidad: 60, ventaja: 12 }, media: { respondidas: 1, afinidad: 50, ventaja: 6 } },
  };
  const con = (b, m) => ({ ...base, preguntas: [{ id: 'a', opciones: [{ id: 'x', puntos: [b, m, 0], motivo: 'x' }, base.preguntas[0].opciones[1]] }] });
  assert.equal(recomendar(con(60, 48), { a: ['x'] }).certeza, 'alta');
  assert.equal(recomendar(con(59.99, 40), { a: ['x'] }).certeza, 'media');
  assert.equal(recomendar(con(60, 48.01), { a: ['x'] }).certeza, 'media');
  assert.equal(recomendar(con(60, 55), { a: ['x'] }).estado, 'empate');
});

test('desempate: pregunta 2, luego 12, luego menor costo', () => {
  const empate = recomendar(cuestionario, una({ q1: 'ripley', q2: 'puntos' }));
  // q1 da 8 a Mastercard y 9 a Premium; q2 da 15 y 9: gana Mastercard por puntos totales.
  assert.equal(empate.ganadora, 'mastercard');
  const mismo = {
    ...cuestionario,
    preguntas: [
      { id: 'q2', opciones: [{ id: 'a', puntos: [0, 5, 10], motivo: 'a' }] },
      { id: 'q9', opciones: [{ id: 'b', puntos: [0, 10, 5], motivo: 'b' }] },
    ],
  };
  assert.equal(recomendar(mismo, { q2: ['a'], q9: ['b'] }).ganadora, 'premium');
  const sinDatos = recomendar(cuestionario, {});
  assert.equal(sinDatos.ranking[0].id, 'basic');
  assert.equal(sinDatos.estado, 'empate');
});

test('motivos: las tres respuestas que más favorecen a la ganadora', () => {
  const resultado = recomendar(cuestionario, una({ q2: 'cuotas-sin-intereses', q8: 'si', q14: 'tecnologia-hogar', q6: 'seguido' }));
  assert.equal(resultado.ganadora, 'premium');
  assert.equal(resultado.motivos.length, 3);
  assert.equal(resultado.motivos[0].pregunta, 'q2');
});

const perfiles = {
  basic: { q1: 'respaldo', q2: 'sin-membresia', q3: 'bajo', q4: 'puntual', q5: 'otros', q6: 'casi-nunca', q7: 'total', q8: 'no', q9: 'farmacia', q10: 'simple', q11: 'agencia', q12: 'consumo-minimo', q13: 'primera', q14: 'no', q15: 'no' },
  mastercard: { q1: 'diario', q2: 'puntos', q3: 'medio', q4: 'semanal', q5: 'ambos', q6: 'a-veces', q7: 'total', q8: 'quiza', q9: ['supermercado', 'restaurantes'], q10: 'puntos', q11: 'en-linea', q12: 'consumo-minimo', q13: 'una', q14: 'otra', q15: 'activamente' },
  premium: { q1: 'compra-grande', q2: 'cuotas-sin-intereses', q3: 'alto', q4: 'mensual', q5: 'ripley', q6: 'seguido', q7: 'cuotas', q8: 'si', q9: 'tecnologia', q10: 'despacho', q11: 'en-linea', q12: 'pagaria', q13: 'varias', q14: 'tecnologia-hogar', q15: 'activamente' },
};

for (const [esperada, perfil] of Object.entries(perfiles)) {
  test(`perfil típico de ${esperada} obtiene certeza alta`, () => {
    const resultado = recomendar(cuestionario, una(perfil));
    assert.equal(resultado.ganadora, esperada);
    assert.equal(resultado.certeza, 'alta');
  });
}

test('distribución con 100 000 visitas al azar', () => {
  let semilla = 20261210;
  const azar = () => { // mulberry32: aleatorio reproducible
    semilla = (semilla + 0x6D2B79F5) | 0;
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const victorias = { basic: 0, mastercard: 0, premium: 0 };
  let empates = 0;
  const visitas = 100000;
  for (let i = 0; i < visitas; i += 1) {
    const respuestas = {};
    for (const pregunta of cuestionario.preguntas) {
      if (azar() < 0.1) continue;
      const opciones = [...pregunta.opciones];
      const cuantas = pregunta.maximo && azar() < 0.5 ? 2 : 1;
      respuestas[pregunta.id] = Array.from({ length: cuantas }, () => opciones.splice(Math.floor(azar() * opciones.length), 1)[0].id);
    }
    const resultado = recomendar(cuestionario, respuestas);
    if (resultado.ganadora) victorias[resultado.ganadora] += 1;
    if (resultado.estado === 'empate') empates += 1;
  }
  const total = Object.values(victorias).reduce((a, b) => a + b, 0);
  for (const [id, cantidad] of Object.entries(victorias)) {
    assert.ok(cantidad / total <= 0.45, `${id} gana ${(100 * cantidad / total).toFixed(1)} %`);
    assert.ok(cantidad / total >= 0.15, `${id} gana solo ${(100 * cantidad / total).toFixed(1)} %`);
  }
  assert.ok(empates / visitas < 0.3, `empates ${(100 * empates / visitas).toFixed(1)} %`);
});

test('las opciones incompatibles se bloquean en ambos sentidos', () => {
  assert.deepEqual([...opcionesBloqueadas(cuestionario, { q11: ['solo-en-linea'] }, 'q12').keys()], ['sin-condiciones']);
  assert.deepEqual([...opcionesBloqueadas(cuestionario, { q12: ['sin-condiciones'] }, 'q11').keys()], ['solo-en-linea']);
  assert.equal(opcionesBloqueadas(cuestionario, { q11: ['en-linea'] }, 'q12').size, 0);
  assert.equal(opcionesBloqueadas(cuestionario, { q12: ['sin-condiciones'] }, 'q12').size, 0);
  for (const pregunta of cuestionario.preguntas) {
    for (const opcion of pregunta.opciones) {
      for (const [idOtra, ids] of Object.entries(opcion.incompatible ?? {})) {
        const otra = cuestionario.preguntas.find(item => item.id === idOtra);
        for (const id of ids) {
          assert.ok(otra.opciones.find(item => item.id === id)?.incompatible?.[pregunta.id]?.includes(opcion.id), `${pregunta.id}/${opcion.id} y ${idOtra}/${id} deben bloquearse entre sí`);
        }
      }
    }
  }
});
