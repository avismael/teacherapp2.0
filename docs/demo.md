# Cuentas demo (solo desarrollo)

Referencia para probar la aplicación con datos sintéticos. No usar estas cuentas ni estos datos fuera de desarrollo.

## Crear las cuentas

Con el stack dev levantado y `DEBUG=true`:

```sh
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py seed_demo
```

La contraseña común por defecto es **`demo2026`** (fija de forma temporal, solo desarrollo). El orden de precedencia es: `--password` > `DEMO_PASSWORD` > `demo2026`. Para fijarla explícitamente:

```sh
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py seed_demo --password 'ClaveDemo2026'
```

Esta contraseña fija es temporal por decisión del usuario para facilitar la prueba; revertir a generación aleatoria antes de producción.

El comando es no destructivo: no borra cuentas ni datos ya creados, y completa el calendario del año `YYYY` (por defecto `2026`, del 01-01 al 31-12) si faltaba.

## Usuarios y roles

| Usuario | Nombre mostrado | Rol | Activo | Qué prueba |
|---|---|---|---|---|
| `direccion` | Dirección Demo | `director` | sí | Crear catálogos, docentes, asignaciones, estudiantes y matrículas; corregir asistencia. |
| `subdireccion` | Subdirección Demo | `subdirector` | sí | Lo mismo que dirección. |
| `secretaria` | Registro académico Demo | `secretary` | sí | Crear estudiantes y matrículas; consulta catálogos y asistencia, pero no crea ni corrige asistencia. |
| `docente.a` | Docente Grupo A | `teacher` | sí | Matemática · 1° A (2026): tomar y corregir asistencia de sus secciones. |
| `docente.b` | Docente Grupo B | `teacher` | sí | Lengua · 1° B (2026): tomar y corregir asistencia de sus secciones. |
| `inactivo` | Cuenta Inactiva | `teacher` | no | Verificar que una cuenta desactivada no inicia sesión. |

Todos los usuarios comparten la misma contraseña de demostración (`demo2026` por defecto).

## Datos sintéticos creados

- Año lectivo `2026` (calendario 01-01 a 31-12 si no estaba definido).
- Secciones `1° A` y `1° B`.
- Materias `Matemática` y `Lengua`.
- Estudiantes: `900000001` Ana Martínez y `900000002` Luis Ramírez en `1° A`; `900000003` Carla Hernández y `900000004` José Pérez en `1° B`.
- Asignaciones: `docente.a` → Matemática · `1° A`; `docente.b` → Lengua · `1° B`.

## Recorrido mínimo de prueba

1. Entrar con `docente.a` → ver «Tus grupos» con Matemática · 1° A (2026).
2. Abrir la asignación, elegir fecha y turno, marcar estados y **Guardar asistencia**.
3. Reabrir la misma jornada para confirmar persistencia, o **Guardar corrección** para corregir.
4. Con **Abrir notas**, crear un período y evaluaciones con pesos (suma 100%), ingresar notas dejando celdas vacías como pendiente, y **Guardar notas**; revisar resultados (subtotal, final y Aprobado). Opcional: crear una **rúbrica**, valorar, registrar **recuperación** (solo con subtotal < 6.00) e importar/exportar **CSV** con previsualización.
5. Con **Reporte** de una asignación (o el **Consolidado de la sección** dentro de notas), revisar notas finales y pendientes, y probar **Imprimir**/**Exportar CSV**. Con **Cerrar período** verificar el bloqueo de edición y reabrir con un **motivo**.
6. Con `direccion` crear un año/sección, matricular un estudiante (también puede usar `subdireccion` o `secretaria`) y asignarlo, para recorrer el flujo E1 completo.
7. Probar `inactivo` para confirmar el rechazo de acceso.

La guía completa por rol está en [guia-docente.md](guia-docente.md). Las notas usan escala 0–10 con 2 decimales y aprobación 6.00; pendiente no equivale a cero. La asistencia registrada no afecta notas.

## Probar el desarrollo de contenidos (E6 adaptada)

Entre como `docente.a` y abra **Contenidos**. Verá una tarjeta por materia, grado y año; ábrala (o pulse **Preparar programa** si no existe) y todas sus secciones quedarán incluidas automáticamente. Añada Unidad → Tema → Subtemas; cambie entre las fichas de sección y consulte **Comparar secciones** para comprobar que el avance es independiente. En **Seguimiento** registre una anotación y próximo paso; recargue para verificar persistencia. En **Avance por sección**, arrastre una tarjeta por su asa entre columnas o dentro de una columna: el tablero se reordena y **Programa** conserva la secuencia. También puede mover con el selector o con teclado (asa + Espacio + flechas + Espacio). **Tareas personales** ofrece un tablero privado arrastrable (Pendiente / En curso / Hecho) con asa, teclado y selector como alternativa.

En el entorno dev de verificación se añadió una asignación sintética de Matemática `1° E6 B (2026)` al mismo docente y el programa único «Matemática · 1° · 2026» incluye `1° A` y `1° E6 B`, para mostrar estados distintos entre secciones. Son datos del recorrido local, no parte de `seed_demo`; para reproducir desde una base nueva, dirección puede preparar una segunda asignación compatible del mismo docente.
