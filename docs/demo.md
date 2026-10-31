# Cuentas demo (solo desarrollo)

Referencia para probar la aplicación con datos sintéticos. No usar estas cuentas ni estos datos fuera de desarrollo.

## Crear las cuentas

Con el stack dev levantado y `DEBUG=true`:

```sh
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py seed_demo
```

La contraseña común se toma de `DEMO_PASSWORD`; si la variable está vacía, el comando genera una aleatoria y **la imprime en la salida**. No hay contraseña fija versionada en el repositorio. Para fijarla explícitamente:

```sh
docker compose -f compose.yaml -f compose.dev.yaml exec -T backend python manage.py seed_demo --password 'ClaveDemo2026'
```

El comando es no destructivo: no borra cuentas ni datos ya creados, y completa el calendario del año `YYYY` (por defecto `2026`, del 01-01 al 31-12) si faltaba.

## Usuarios y roles

| Usuario | Nombre mostrado | Rol | Activo | Qué prueba |
|---|---|---|---|---|
| `direccion` | Dirección Demo | `director` | sí | Crear catálogos (años, secciones, materias), docentes y asignaciones; corregir asistencia. |
| `subdireccion` | Subdirección Demo | `subdirector` | sí | Lo mismo que dirección. |
| `secretaria` | Secretaría Demo | `secretary` | sí | Crear estudiantes y matrículas; consulta catálogos y asistencia, pero no crea ni corrige asistencia. |
| `docente.a` | Docente Grupo A | `teacher` | sí | Matemática · 1° A (2026): tomar y corregir asistencia de sus secciones. |
| `docente.b` | Docente Grupo B | `teacher` | sí | Lengua · 1° B (2026): tomar y corregir asistencia de sus secciones. |
| `inactivo` | Cuenta Inactiva | `teacher` | no | Verificar que una cuenta desactivada no inicia sesión. |

Todos los usuarios comparten la misma contraseña de demostración.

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
4. Con `direccion` crear un año/sección, con `secretaria` matricular un estudiante y con `direccion` asignarlo, para recorrer el flujo E1 completo.
5. Probar `inactivo` para confirmar el rechazo de acceso.

La guía completa por rol está en [guia-docente.md](guia-docente.md). La asistencia registrada no afecta notas; los estados aprobados son Presente, Ausente, Permiso y Escape, y dejar a un estudiante Pendiente no equivale a Ausente.
