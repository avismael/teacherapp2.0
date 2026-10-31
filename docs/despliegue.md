# Despliegue: Compose y Dokploy

Objetivo pendiente de verificación; completar nombres de servicios, puertos, dominio y rutas reales cuando existan manifiestos.

## Producción prevista

El usuario crea `.env` desde `.env.example`, configura credenciales PostgreSQL, clave Django, hosts permitidos, orígenes CSRF y parámetros que efectivamente exponga la implementación. No publicar ejemplos con secretos utilizables ni subir `.env` al repositorio.

```sh
docker compose --env-file .env -f compose.yaml -f compose.prod.yaml config --quiet
docker compose --env-file .env -f compose.yaml -f compose.prod.yaml up -d --build
```

Estos comandos son planificados, no verificados. El permiso del daemon Docker sigue bloqueado hasta actualización del coordinador. La composición de producción debe servir frontend compilado, ejecutar Django con servidor de producción, desactivar depuración y mantener PostgreSQL fuera del acceso público.

## Secuencia de publicación

1. Identificar versión e imágenes, revisar migraciones y tomar respaldo recuperable.
2. Validar configuración sin imprimir secretos; construir y comprobar imágenes.
3. Ejecutar migraciones una sola vez mediante el mecanismo que defina E0; no inventar nombres de servicio ni comandos de contenedor.
4. Levantar servicios, esperar healthchecks y comprobar HTTPS, acceso, datos y recursos estáticos.
5. Registrar evidencia y versión. Si falla, aplicar el plan de reversión compatible con el esquema; no revertir migraciones automáticamente.

## Dokploy

Configurar un proyecto Compose con `compose.yaml` y `compose.prod.yaml` combinados mediante el mecanismo soportado por la instalación. Confirmar esa capacidad en el entorno antes de publicar. Cargar secretos con la gestión de entorno de Dokploy, sin incluirlos en imágenes. Conectar dominio y TLS al servicio web expuesto; verificar encabezados de proxy y confianza HTTPS de Django.

Persistir PostgreSQL y cualquier archivo autorizado en volúmenes; evitar exposición pública de la base. Definir healthchecks, política de reinicio, límites y acceso a logs. Validar respaldo fuera del volumen activo y restauración en entorno aislado. E8 exige ensayo de reversión y responsable de publicación identificado.
