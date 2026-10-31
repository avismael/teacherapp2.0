# ADR 0003 — Jerarquía institucional y matrícula

Estado: **aprobada por el usuario el 2026-10-31**. Refina el [ADR 0002](0002-e1-acceso-matricula.md) en lo relativo a quién gestiona estudiantes y matrículas.

## Decisión

- La jerarquía operativa es **Dirección → Subdirección → Registro académico → Docentes**.
- **Dirección y Subdirección** tienen el mismo CRUD de estudiantes y matrículas que Registro académico: crear, editar, matricular, retirar, reactivar y eliminar registros vacíos.
- **Registro académico** conserva esas funciones.
- **Docentes** solo consultan estudiantes y matrículas activas de sus secciones asignadas.
- «Inscribir» significa **matrícula académica** en una sección y año. No implica crear cuentas de acceso para estudiantes; no existe portal de estudiantes/familias en E0–E8.
- La etiqueta visible del rol pasa de **Secretaría** a **Registro académico**. El grupo interno sigue siendo `secretary`; el usuario demo sigue siendo `secretaria`.

## Invariantes

- Una matrícula activa por estudiante/año. El traslado se realiza retirando la matrícula anterior y creando una nueva; se conserva el historial.
- No se cambia el estudiante/sección de una matrícula con historial; se retira y se crea otra.
- El borrado solo procede sin dependencias; las dependencias devuelven `409 cannot_delete` con motivos.
- Los borrados aceptados quedan en la auditoría con el actor correspondiente.
- Dirección/Subdirección no obtienen por esta decisión acceso a tareas o contenidos privados de otras cuentas.

## Consecuencias

- `EnrollmentPermission.write_roles` incluye dirección, subdirección y secretaría.
- `manage_enrollments` de sesión habilita el formulario de estudiantes/matrículas para los tres roles.
- Se actualizan pruebas de E1/CRUD, guía, contratos y evidencia. No hay migración de base de datos.
- El reparto anterior del ADR 0002 queda sustituido solo en esta materia; sus demás reglas siguen vigentes.
