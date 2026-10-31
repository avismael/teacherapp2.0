---
description: Preparar, generar o consultar el grafo documental persistente con Graphify local.
---

Carga la skill local `.opencode/skills/graphify/SKILL.md` y sigue sus instrucciones.
Solicitud: $ARGUMENTS
Sin argumentos: prepara inventario, lee las fuentes disponibles y genera el grafo si la documentación ya está lista. Si hay un coordinador esperando documentación, respeta esa espera.
No ejecutes el instalador global ni el entrypoint `graphify`; usa `python3 scripts/graphify.py` y la librería instalada. No modifiques AGENTS.md ni STATE del coordinador.
