# Instrucciones del proyecto

- Lee `docs/context/STATE.md` para el estado vigente del coordinador y `docs/INDEX.md` para las fuentes de producto y arquitectura. Si STATE aún no existe, no deduzcas avances.
- Trabaja desde las fichas `docs/tasks/`; respeta dependencias, responsables, alcance por archivo y criterios de aceptación.
- `../teacherApp` es el MVP de referencia: no modificar, migrar ni ejecutar escrituras sobre sus datos.
- Stack acordado: React + TypeScript + Vite + Tailwind + shadcn/ui; Django + DRF; PostgreSQL; uv; Docker Compose; Dokploy.
- Entrega incrementos utilizables; no inventes reglas académicas ni declares pruebas sin evidencia. Registra bloqueos y decisiones pendientes.
- El estado operativo vive en `docs/context/STATE.md`; Docker fue habilitado, E0 está verificada técnicamente y E1 implementada/verificada técnicamente (aceptación de uso pendiente). No confundir validación local de producción ni acceso LAN de desarrollo con despliegue HTTPS en Dokploy.
- El usuario autorizó commits por incremento después de verificar funcionamiento; registrar alcance y bloqueos, sin push salvo instrucción expresa. Respetar la propiedad de archivos asignada; `docs/context/**` y `docs/graph.md` son del coordinador/agente de grafo.
- Verificaciones y comandos efectivos: `docs/desarrollo.md`. Compose dev requiere ambos archivos `compose.yaml` y `compose.dev.yaml`; producción usa `compose.prod.yaml`.
