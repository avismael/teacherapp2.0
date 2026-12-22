# Evidencia — Rediseño de Convivencia escolar

Rediseño de **Deméritos y reconocimientos** según la referencia: encabezado con **Registrar evento**, banner institucional, filtros de Sección/Vista/Estudiante, tarjeta del estudiante con avatar, NIE enmascarado, **Descargar PDF 001** y tres estadísticas (Deméritos, Redenciones, Reconocimientos), e **Historial de eventos** con estado vacío ilustrado.

## Capturas

- [Escritorio 1366×768](convivencia/escritorio-1366.png)
- [Móvil 390×844](convivencia/movil-390.png)

## Comprobaciones

- Navegador: tarjeta de estudiante con avatar «JA», NIE «•••• 2332», tres estadísticas en 0 y estado vacío «Sin eventos activos»; sin desbordamiento horizontal en 1366 y 390; sin errores de consola.
- Vista **Consolidado anual** y **Descargar PDF 002** conservadas (con aviso si falta orientador).
- Pruebas de Convivencia: 2/2; flujos de registro, corrección, anulación y consolidado intactos.

## Notas

- El NIE se muestra enmascarado como en la referencia; la búsqueda sigue disponible por nombre o NIE.
- Se conservó el selector «Eventos activos» (la API carga eventos activos).


## Consolidado anual (Resumen mensual)

Rediseño de la vista **Consolidado anual** según la referencia: botón **Descargar PDF 002** en la barra de filtros; tarjeta **Resumen mensual** con icono de calendario, píldora de sección y año y orientador a la derecha; tabla con cabecera azul e iconos por columna (Mes, Matrícula, Deméritos, Redenciones, Reconocimientos), filas alternas con meses capitalizados, y enlace **Mostrar los 12 meses** (muestra 9 por defecto y alterna con Mostrar menos).

- [Escritorio 1366×768](convivencia/mensual-1366.png), [móvil 390×844](convivencia/mensual-390.png).
- Verificado en navegador: 9 meses visibles y 11 al expandir, sin desbordamiento horizontal en 1366 y 390, sin errores de consola. Pruebas de Convivencia 2/2.
