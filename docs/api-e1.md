# Contrato E1 — sesión y organización académica

Contrato coordinado antes de paralelizar backend/frontend. Campos JSON en inglés, interfaz y errores en español. Base `/api/`, barra final obligatoria. Nuevas capacidades no disponibles hasta verificar E1.

## Sesión

- `GET auth/csrf/` → `{csrfToken}` y cookie CSRF.
- `GET auth/session/` → `{authenticated, user: null | {id, username, full_name, roles: string[], permissions: {manage_catalogs, manage_enrollments, manage_assignments, manage_teachers}}, csrfToken}`.
- `POST auth/login/` JSON `{username,password}` → mismo envelope de sesión, token CSRF renovado. Credenciales inválidas/inactivo: 401 genérico. Login también exige CSRF.
- `POST auth/logout/` → envelope anónimo. No GET con efectos.
- Enviar cookies same-origin y `X-CSRFToken` en escrituras. Sesión ausente en API académica: 401 con `code:not_authenticated`. Fallo CSRF: 403 con `code:csrf_failed`; cuenta autenticada sin permiso: 403. El frontend diferencia estos errores.

## Recursos paginados

Listas GET → `{count,next,previous,results}`. `?page=`, `?page_size=100` máximo 100; `?search=` para nombres/NIE/usuario. Detalle GET y PATCH por `/<id>/`. El [incremento CRUD](api-crud.md) añade DELETE de registros sin dependencias y edición precargada en la interfaz.

| Ruta | Campos de escritura | Campos extra de lectura |
|---|---|---|
| `academic-years/` | `name,start_date?,end_date?` | `id` |
| `sections/` | `name,grade,academic_year` | `id,academic_year_name` |
| `subjects/` | `name` | `id` |
| `students/` | `nie,first_name,last_name,gender` (M/F obligatorio al crear) | `id,gender,gender_label` |
| `enrollments/` | `student,section,status` (active/withdrawn) | `id,academic_year,student_name,student_nie,section_name` |

`enrollments/` admite filtros `student`, `section`, `academic_year` y `status`; la lista sigue paginada. `POST enrollments/<id>/transfer/` con `{section}` traslada dentro del mismo año: retira la matrícula origen y crea o reactiva la destino en una transacción. Conserva historial, rechaza mismo destino/otro año/destino activo y mantiene los permisos de matrícula.
| `assignments/` | `teacher,subject,section` | `id,teacher_name,subject_name,section_name,grade,academic_year,academic_year_name` |
| `teachers/` | `username,first_name,last_name,password` al crear; `is_active` en cambios | `id,full_name,is_active`; nunca password |

`GET assignments/<id>/roster/` → lista paginada de matrículas activas con el mismo esquema de enrollments, incluyendo `student_gender` para estadísticas M/F. `academic_year` de matrícula/asignación se deriva de sección, no se confía en un año enviado por cliente. El detalle y roster de una asignación ajena devuelven 404 sin revelar existencia.

## Permisos confirmados por el usuario

Grupos técnicos estables: `director`, `subdirector`, `secretary`, `teacher`. Una persona puede tener varios. Dirección/Subdirección gestionan catálogos, docentes, asignaciones, estudiantes y matrículas; Registro académico gestiona estudiantes y matrículas, y consulta catálogos/asignaciones/docentes. Docente solo consulta su ámbito. La jerarquía aprobada es Dirección → Subdirección → Registro académico → Docentes. Administración técnica/superusuario no recibe permisos académicos automáticamente por esa condición. No se permite asignarse roles superiores mediante API. La etiqueta visible es **Registro académico**; el grupo interno sigue siendo `secretary`.

## Integridad y decisiones

- NIE textual único, sin convertir a entero ni perder ceros iniciales.
- Género `male`/`female` obligatorio al crear estudiantes; `unspecified` solo para datos heredados. Dirección/Subdirección y Registro académico pueden corregirlo con PATCH.
- Una matrícula activa por estudiante/año. Un traslado requiere retirar la matrícula anterior y crear la nueva; conserva historial. Rechazar duplicados y fechas invertidas.
- Sección única por año/grado/nombre. Asignación única por docente/materia/sección. Solo usuarios activos con rol teacher pueden recibir nuevas asignaciones.
- Campos de relación restringidos y validaciones transaccionales; errores de campo en esquema DRF y `detail` para errores generales. El frontend conserva el formulario ante fallo.
- La semilla de demostración solo funciona con DEBUG, es explícita y no destructiva. Contraseña por variable de entorno; nunca credenciales fijas en código/imagen/producción.
- Rúbricas, notas, períodos evaluativos, asistencia y cierres no forman parte de E1.

## Importación de matrículas por sección

`POST /api/sections/{id}/import-enrollments/` recibe exactamente un archivo multipart en el campo `file`. Utiliza los mismos permisos de escritura que la matrícula manual. En la interfaz se accede desde **Secciones** o seleccionando una sección en **Matrículas → Ver nómina e importar CSV**.

CSV UTF-8 (se admite BOM), separado por comas, de hasta 1 MB y 1000 filas:

```csv
nie,first_name,last_name,gender
00012345,Ana,Pérez,F
00067890,,,
```

Conserva el NIE como texto para no perder ceros iniciales. Si ya existe, se reutiliza el estudiante sin modificar sus datos; si no existe, nombres, apellidos y sexo (`M`/`F`) son obligatorios. Una matrícula activa en la sección se omite sin duplicarla. Una matrícula activa en otra sección del mismo año, una matrícula retirada en la sección destino, un NIE repetido en el CSV o una fila inválida rechaza el archivo completo sin guardar cambios. No se efectúan traslados ni reactivaciones automáticas.

La respuesta exitosa incluye `students_created`, `enrolled` y `already_enrolled`. Los errores de fila identifican su número en `detail`.

## Orden de la nómina

En **Secciones → Configurar orden**, Dirección guarda un criterio por sección: automático por apellidos y nombres (predeterminado), automático por NIE o manual. El orden se conserva al navegar o filtrar la nómina y se reutiliza en asistencia, notas, reportes y exportaciones por sección. Las búsquedas institucionales conservan su orden propio. Los clientes de la API que envíen un parámetro `ordering` válido a `/api/enrollments/` pueden solicitar otro orden para esa consulta, sin modificar el de la sección.

Solo Dirección puede consultar o cambiar la configuración mediante `GET` y `PATCH /api/sections/{id}/roster-order/`. `GET` devuelve `{mode, version, students: [{id, name, nie}]}`; `id` identifica la matrícula, no al estudiante. `PATCH` requiere `mode` (`name`, `nie` o `manual`) y `version`. Para `manual`, también requiere `enrollments`, con cada matrícula activa de la sección exactamente una vez. Un orden concurrente devuelve `409` para evitar sobrescrituras. Las matrículas sin una posición guardada aparecen al final en orden alfabético.
