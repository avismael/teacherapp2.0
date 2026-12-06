# Fichas de trabajo

| Ficha | Estado inicial | Responsable principal (rol por asignar) |
|---|---|---|
| [E0](E0.md) | Lista para prueba docente; técnica verificada | Infraestructura + frontend/backend |
| [E1](E1.md) | Implementada/verificada técnicamente; uso pendiente | Backend + frontend |
| [E2](E2.md) | Implementada/verificada técnicamente; uso docente pendiente | Backend + frontend |
| [E3](E3.md) | Implementada/verificada técnicamente; uso pendiente | Backend + frontend + referente académico |
| [E4](E4.md) | Aprobada por usuario e integrada; uso del centro pendiente | Backend + frontend + referente académico |
| [E5](E5.md) | Aprobada por usuario e integrada; uso del centro pendiente | Backend + frontend + coordinación académica |
| [E6](E6.md) | Integrada en `main`; autorización del propietario pendiente (ADR 0006) | Coordinador + docente referente |
| [CRUD](CRUD.md) | Integrado en `main`; autorización del propietario pendiente (ADR 0006) | Coordinador |
| [E7](E7.md) | Integrada en `main`; retención y uso pendientes | Backend + frontend + referente de privacidad |
| [E8](E8.md) | Pendiente; depende de E7 aceptada | Coordinación + operaciones + docentes piloto |
| [Convivencia](convivencia.md) | Verificada técnicamente en `feat/convivencia`; uso pendiente | Backend/frontend + Dirección/Subdirección |

Incrementos transversales sin ficha E: [matrícula ágil](../acceptance/matricula-agil.md) y [formularios UI](../acceptance/formularios-ui.md), integrados en `main` con `10352c2`.

## Contrato de ejecución y propiedad

Los IDs identifican subtareas accionables. El coordinador asigna personas y archivos concretos antes de ejecutar; los directorios de código son **alcance propuesto**, no reserva sobre trabajo ajeno. Cuando un archivo compartido ya tenga dueño, solicitar integración a ese dueño en vez de editarlo en paralelo.

- Documentación: propietario exclusivo de `README.md`, `AGENTS.md` y `docs/**`, excepto `docs/context/**` y `docs/graph.md`.
- Coordinador/agente de grafo: `docs/context/**` y `docs/graph.md`; solicitar actualización del estado y decisiones, no escribir en esas rutas.
- Backend, frontend e infraestructura: responsables de sus archivos de implementación según asignación expresa del coordinador.
- Referente académico y docente: validan reglas y uso; no se presume su aprobación.

Todas las fichas requieren actualizar su guion y la [guía docente](../guia-docente.md) mediante el responsable documental. El usuario autorizó commits por incremento tras verificar funcionamiento; el coordinador integra y registra alcance/bloqueos. No push ni escrituras en `../teacherApp`.

Perfiles locales creados en `.opencode/agents/`: `backend`, `frontend`, `infra`, `qa` y `graph`. Reiniciar OpenCode para descubrirlos. El agente `qa` tiene edición denegada; los demás solo trabajan en el alcance delegado. Las sesiones ya abiertas siguen usando los agentes cargados inicialmente.

## Evidencia y finalización

En la aceptación registrar por criterio: ID, fecha, ejecutor, entorno/versión, pasos o comando, resultado y referencia de evidencia anonimizada. Estados posibles: no ejecutado, bloqueado, fallido, aprobado. No convertir «pendiente» en «aprobado» sin evidencia. Las fichas describen criterios de salida; el estado operativo vive en `../context/STATE.md` cuando lo publique el coordinador.
