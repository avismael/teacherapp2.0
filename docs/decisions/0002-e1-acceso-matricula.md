# ADR 0002 — Base de acceso y matrícula E1

Estado: reglas iniciales confirmadas por el usuario durante la implementación de E1.

- Dirección/subdirección gestionan asignaciones; secretaría gestiona estudiantes y matrículas; docentes consultan sus grupos.
- Catálogos: dirección/subdirección escriben; secretaría los consulta para matricular y docentes para su ámbito. Se aplica mínimo privilegio porque las reglas confirmadas no atribuyeron su escritura a secretaría.
- NIE identifica al estudiante. Una matrícula activa por año, conservando anteriores al trasladarlo.
- La interfaz no otorga roles administrativos por cuenta propia; aprovisionamiento de responsables por comando/admin autorizado.
- Sesión Django y CSRF en mismo origen; login protegido, errores de sesión explícitos y datos académicos filtrados en el backend.
- Acceso LAN habilitado solo para desarrollo de forma explícita, manteniendo producción sin exposición de DB/backend. Se prueba desde el host por su IP; la prueba física desde el móvil corresponde al usuario.

Contrato operativo: [API E1](../api-e1.md). Las reglas de notas y el calendario de evaluación siguen pendientes y no se deducen de estas decisiones.
