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

El comando normal es no destructivo: no borra cuentas ni datos ya creados y completa el calendario del año `YYYY` (por defecto `2026`, del 01-01 al 31-12) si faltaba. Para reiniciar la demostración desde cero usa `--reset`; solo funciona con `DEBUG=true` y elimina todos los datos de la base de desarrollo antes de recrearlos.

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

- Año lectivo `2026`.
- Secciones `1° A`, `1° B` y `2° A`.
- Materias Matemática, Lengua, Ciencias Naturales y Estudios Sociales.
- 13 estudiantes con género M/F: cinco en `1° A`, cuatro en `1° B` y cuatro en `2° A`.
- Asignaciones de `docente.a` y `docente.b` en varias secciones y materias.
- Períodos Trimestre 1 y 2 con evaluaciones, notas completas y pendientes.
- Jornadas de asistencia de los últimos días, estados variados y un justificante validado.
- Programas de contenidos para Matemática 1° y Lengua 1°, con avance por sección.
- Tareas personales en los tableros de ambos docentes.
- Logotipo institucional y cuatro plantillas de reportes institucionales.

## Recorrido mínimo de prueba

1. Entrar con `docente.a` → ver «Mis grupos» con sus asignaciones y abrir la nómina de una sección.
2. Abrir **Asistencia**, elegir grupo/fecha/turno, marcar estados y **Guardar asistencia**.
3. Reabrir la misma jornada para confirmar persistencia, o **Guardar corrección** para corregir.
4. Abrir **Notas**, elegir grupo y revisar períodos, evaluaciones y notas. Puede editar, explicar pendientes, crear rúbricas, recuperaciones y exportar CSV.
5. Abrir **Reportes**, probar notas/asistencia de sección e individuales, configurar fechas, previsualizar y descargar PDF/Markdown/Excel. Con **Cerrar período** verificar el bloqueo y la reapertura con motivo.
6. Con `direccion` crear un año/sección, matricular un estudiante (también puede usar `subdireccion` o `secretaria`) y asignarlo, para recorrer el flujo E1 completo.
7. Probar `inactivo` para confirmar el rechazo de acceso.

La guía completa por rol está en [guia-docente.md](guia-docente.md). Las notas usan escala 0–10 con 2 decimales y aprobación 6.00; pendiente no equivale a cero. La asistencia registrada no afecta notas.

## Probar el desarrollo de contenidos (E6 adaptada)

Entre como `docente.a` y abra **Contenidos**. Verá una tarjeta por materia, grado y año; ábrala (o pulse **Preparar programa** si no existe) y todas sus secciones quedarán incluidas automáticamente. Añada Unidad → Tema → Subtemas; cambie entre las fichas de sección y consulte **Comparar secciones** para comprobar que el avance es independiente. En **Seguimiento** registre una anotación y próximo paso; recargue para verificar persistencia. En **Avance por sección**, arrastre una tarjeta por su asa entre columnas o dentro de una columna: el tablero se reordena y **Programa** conserva la secuencia. También puede mover con el selector o con teclado (asa + Espacio + flechas + Espacio). **Tareas personales** ofrece un tablero privado arrastrable (Pendiente / En curso / Hecho) con asa, teclado y selector como alternativa.

La semilla crea el programa «Matemática · 1°» para `docente.a` y «Lengua · 1°» para `docente.b`, con avance inicial por sección. Los detalles adicionales del recorrido de aceptación son sintéticos y se conservan en la evidencia correspondiente.
