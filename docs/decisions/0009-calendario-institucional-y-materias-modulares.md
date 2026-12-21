# ADR 0009 — Calendario institucional de períodos y materias modulares

Estado: **aprobada por el usuario el 2026-12-21**.

## Contexto

El modelo de calificación heredado ataba cada `Period` (período de evaluación) a una asignación y permitía crearlo tanto a la Dirección como al docente, lo que producía calendarios duplicados y «Período 1» con significados distintos según la materia.

El usuario aclaró que la institución convive con **dos regímenes de calificación**:

- **Materias básicas (regulares):** se rigen por una **calendarización global por períodos** que define la Dirección. Su resultado final es el **PF**, promedio de todos los períodos (los pendientes aportan 0.00, según el ADR 0005).
- **Asignaturas o temas modulares:** no se rigen por el calendario global. Cada **módulo** tiene nombre propio (ej. «Mod.3.6 — Documentación técnica en inglés»), un tiempo de cumplimiento propio y una **nota final por módulo** (promedio de sus actividades evaluadas). No se promedian entre sí: cada módulo reporta su propio promedio. Hay docentes que trabajan de ambas maneras.

## Decisión

- **La Dirección define el calendario institucional** (`AcademicPeriod`): nombre, fechas, orden y año lectivo. Los períodos son únicos para todo el centro.
- **Las materias básicas** reciben automáticamente los períodos del calendario. El docente crea actividades evaluadas dentro de cada período, no los períodos mismos.
- **Las materias modulares** (`Subject.kind = modular`) no reciben períodos del calendario. El docente crea sus propios **módulos** (contenedores equivalentes a un período, con nombre libre y actividades evaluadas). La nota final de cada módulo es su promedio; no existe PF de la materia modular.
- **El cierre de notas sigue siendo por asignación**: la Dirección define el calendario; cada docente cierra sus propias notas como hasta ahora. Un candado global de la Dirección queda como mejora posterior.
- **Los módulos se muestran en un apartado propio** del Informe de calificaciones, separado de la matriz de materias básicas.

## Invariantes

- El PF (promedio de períodos con pendientes en 0.00) solo aplica a materias regulares y no cambia su fórmula.
- Un módulo reutiliza la mecánica de `Period` (evaluaciones con peso, promedio, cierre), pero nunca se enlaza al calendario institucional ni se promedia con otros módulos.
- La Dirección sigue teniendo permiso de lectura sobre los datos académicos; su rol de escritura se limita al calendario institucional y al catálogo, no a crear períodos por asignación regular.
- No se eliminan datos: la migración clasifica los períodos existentes según el tipo de materia, sin pérdida.

## Consecuencias

- Las boletas y el consolidado quedan coherentes entre secciones: «Período 1» significa lo mismo en toda la institución.
- El docente pierde la potestad de crear períodos en materias regulares; conserva el control total de las actividades evaluadas y, en materias modulares, de sus módulos.
- Hay una superficie nueva (calendario institucional) que la Dirección debe mantener a tiempo; si no hay calendario, las materias regulares no tienen períodos y el PF queda sin valores.
