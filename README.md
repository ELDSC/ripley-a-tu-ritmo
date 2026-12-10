# Ripley a tu ritmo

Presentación y orientador académico de Josué Sarango para el curso Diseño de Productos y Servicios. Sin afiliación con Ripley.

- `deck-ripley/`: presentación web.
- `demo-ripley/`: orientador móvil. Quince preguntas suman puntos a Ripley Mastercard Basic, Mastercard y Premium; el resultado recomienda una tarjeta y, desde ahí, se puede simular el registro, la activación y el cupón.

## Orientador

- `demo-ripley/data/catalogo.json`: tarjetas, condiciones y enlaces oficiales, con fecha de revisión.
- `demo-ripley/data/preguntas.json`: preguntas, puntos por tarjeta (`[basic, mastercard, premium]`), filtros, motivos y umbrales.
- `demo-ripley/motor.js`: cálculo de afinidad, certeza, desempate y motivos. No usa el DOM.
- Todo se calcula en el navegador. No hay base de datos ni API, y las respuestas no salen de la pestaña.

## Pruebas

```sh
npm test
```

Ejecuta `node --test` sobre `tests/`: puntos, filtros, umbrales, desempate, perfiles típicos y una prueba de distribución con 100 000 visitas al azar.
