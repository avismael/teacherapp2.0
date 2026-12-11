# Despliegue: Compose y Dokploy

Builds y ejecución local dev/prod verificados con Docker y PostgreSQL. Producción se ensayó en los proyectos aislados `teacherapp-e0-prod` y `teacherapp-e1-prod`, detenidos al terminar. No hay despliegue Dokploy ni TLS real acreditados.

## Producción prevista

El usuario crea `.env` desde `.env.example`, configura credenciales PostgreSQL, clave Django, hosts permitidos, orígenes CSRF y parámetros que efectivamente exponga la implementación. No publicar ejemplos con secretos utilizables ni subir `.env` al repositorio.

```sh
docker compose --env-file .env -f compose.yaml -f compose.prod.yaml config --quiet
docker compose --env-file .env -f compose.yaml -f compose.prod.yaml up -d --build
```

Ambos comandos se comprobaron con `.env.example` ficticio y nombre de proyecto aislado para el ensayo. Antes de producción reemplazar clave Django y contraseña de desarrollo por valores únicos. Configurar `ALLOWED_HOSTS` con el dominio y `CSRF_TRUSTED_ORIGINS=https://dominio`. Nunca usar el archivo de ejemplo como credenciales reales.

Servicios: `db` (PostgreSQL 17, volumen persistente), `migrate` (trabajo único), `backend` (Gunicorn, usuario no root), `frontend` (React compilado y Nginx). `migrate` espera PostgreSQL, aplica migraciones y ejecuta `collectstatic`; backend espera su finalización exitosa. Frontend espera readiness del backend. La sonda usa un Host permitido tomado de configuración.

Solo `frontend` publica `127.0.0.1:${WEB_PORT:-8080}:80`; DB/backend permanecen internos. El HTTP local sirve para smoke técnico; el acceso autenticado de producción requiere HTTPS por las cookies seguras. El volumen `staticfiles` se llena desde `migrate`; Nginx lo monta en solo lectura. `private_media` no tiene una ruta pública.

## Ensayo local reproducible de producción

Usa datos ficticios y un proyecto separado de desarrollo:

```sh
docker compose -p teacherapp-e1-prod --env-file .env.example -f compose.yaml -f compose.prod.yaml up -d --build --wait --wait-timeout 240
python scripts/smoke-production.py
docker compose -p teacherapp-e1-prod --env-file .env.example -f compose.yaml -f compose.prod.yaml down
```

El smoke comprueba interfaz, assets, admin/estáticos, readiness, sesión anónima, cookie CSRF, rechazo CSRF, 401 sin sesión, Host inválido y redirects relativos sin escribir datos. El `down` conserva los volúmenes; no agregar `-v` si contienen información que deba conservarse. Para una URL distinta usar `--base-url`. El ensayo E1 se ejecutó en `127.0.0.1:8081`.

Durante E0 se verificaron también marcadores sintéticos en PostgreSQL/medios/estáticos tras recreación, DB caída con readiness 503 y recuperación 200, usuario no root y DNS con IP backend distinta sin reiniciar Nginx. Las rutas `/admin` y `/api` redirigen relativamente, conservando esquema y puerto del navegador.

`/healthz` solo acredita Nginx; `/api/health/` acredita proceso Django; `/api/ready/` comprueba conexión DB. Liveness no implica disponibilidad completa. Pruebas CSRF con esquema HTTPS simulado rechazaron origen ajeno y ausencia de token; no equivalen a TLS real ni a una sesión de usuario autenticada.

## Secuencia de publicación

1. Identificar versión e imágenes, revisar migraciones y tomar respaldo recuperable.
2. Validar configuración sin imprimir secretos; construir y comprobar imágenes.
3. Levantar la composición; el servicio `migrate` realiza migraciones y estáticos antes de Gunicorn. No ejecutarlas desde cada worker. Si falla, revisar logs de `migrate` y no publicar la nueva versión.
4. Levantar servicios, esperar healthchecks y comprobar HTTPS, acceso, datos y recursos estáticos.
5. Registrar evidencia y versión. Si falla, aplicar el plan de reversión compatible con el esquema; no revertir migraciones automáticamente.

## Aplicación instalable (PWA)

La compilación incluye `manifest.webmanifest`, iconos (192, 512 y uno *maskable*) y un service worker propio (`public/sw.js`), sin dependencias nuevas.

- **Qué cachea:** solo archivos estáticos del propio origen y la cáscara de la aplicación. En navegación usa red primero, con la copia guardada como respaldo.
- **Qué nunca cachea:** `/api/`, `/admin/`, `/static/` y `/healthz`. Son datos de estudiantes: no deben quedar en el almacenamiento del navegador después de cerrar sesión.
- **Registro:** solo en la compilación de producción (`import.meta.env.PROD`). En desarrollo no se registra para no cachear módulos intermedios.
- **HTTPS obligatorio:** el service worker solo funciona en contexto seguro. Por `http://192.168.1.7:5173` la app funciona, pero **no se instala** en el teléfono. La instalación queda habilitada cuando exista TLS en Dokploy.
- **Caché de Nginx:** `sw.js` y `manifest.webmanifest` se sirven con `Cache-Control: no-cache` para que una versión nueva se detecte; los archivos de `/assets/` siguen inmutables porque llevan hash.
- **No es modo offline de datos:** la asistencia, las notas o el anecdótico siguen requiriendo conexión. Guardar datos sin señal y sincronizar después es un proyecto aparte.

## Lista previa al despliegue

Variables obligatorias (el compose de producción falla sin ellas, y es a propósito):

| Variable | Qué debe llevar |
| --- | --- |
| `SECRET_KEY` | Clave larga y única del despliegue; nunca la de desarrollo |
| `ALLOWED_HOSTS` | Dominio real, sin esquema |
| `CSRF_TRUSTED_ORIGINS` | `https://` + dominio real |
| `POSTGRES_PASSWORD` | Contraseña de la base; el volumen persiste, no se regenera sola |

`POSTGRES_DB` y `POSTGRES_USER` tienen valor por defecto (`teacherapp`) y solo se cambian si el centro lo requiere.

Comprobación del archivo antes de desplegar:

```bash
ALLOWED_HOSTS=example.org CSRF_TRUSTED_ORIGINS=https://example.org \
POSTGRES_PASSWORD=... SECRET_KEY=... \
docker compose -f compose.yaml -f compose.prod.yaml config --quiet
```

Estado de la interfaz: el acceso institucional no muestra etiquetas de etapa ni avisos de datos sintéticos; el pie dice «Acceso institucional · solo personal autorizado».

Lo que queda fuera del código y debe resolverse en papel en el centro: autorización de uso con datos reales y política de retención ([ADR 0008](decisions/0008-gestion-fisica-institucional.md)).

## Dokploy

Usar modalidad **Docker Compose**, no Stack/Swarm: este proyecto utiliza `build` y condiciones de dependencia. Configurar origen Git cuando el usuario autorice publicar el repositorio; no se ha creado remoto ni hecho push.

La documentación oficial de Dokploy permite reemplazar su comando en Advanced. Mantener el nombre de proyecto estable mostrado por la instalación y adaptar el comando completo (Dokploy antepone `docker`):

```text
compose -p <nombre-estable-de-Dokploy> --env-file .env -f compose.yaml -f compose.prod.yaml up -d --build --remove-orphans
```

Configurar dominio y TLS hacia **frontend, puerto de contenedor 80**. Las variables de Environment se guardan en `.env` y la interpolación de Compose las inyecta explícitamente donde se requieren. No basta con definirlas en la UI si no se referencian en el manifiesto. Los archivos Nginx van incluidos en la imagen, no montados desde el checkout.

Nginx preserva Host/puerto y HTTPS enviado por el proxy de Dokploy; Django habilita `TRUST_PROXY_HEADERS` solo en producción. El proxy exterior debe sobrescribir `X-Forwarded-Proto`, y el backend debe seguir privado. Comprobar inicio de sesión/CSRF, estáticos del admin y HTTPS en el destino real. Nginx usa DNS de Docker para reencontrar backend cuando se recrea.

Fuente consultada: https://docs.dokploy.com/docs/core/docker-compose (secciones Environment y Advanced). Esta lectura no acredita una publicación real.

Persistir PostgreSQL y cualquier archivo autorizado en volúmenes; evitar exposición pública de la base. Definir healthchecks, política de reinicio, límites y acceso a logs. Validar respaldo fuera del volumen activo y restauración en entorno aislado. E8 exige ensayo de reversión y responsable de publicación identificado.
