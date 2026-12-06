# ADR 0006 — Aceptación por autorización del propietario, sin actas

Estado: **aprobada por el usuario el 2026-12-06**. Reemplaza al [ADR 0004](0004-aceptacion-de-uso.md).

## Contexto

El [ADR 0004](0004-aceptacion-de-uso.md) exigía que la Dirección del centro firmara un acta única para habilitar el uso con datos reales y el arranque de E8. El usuario, propietario del producto, decidió el 2026-12-06 que **no habrá actas**: no se emitirán documentos firmados de aceptación.

El acta aportaba trazabilidad institucional, pero también introducía una dependencia externa que no se va a satisfacer. Sin un reemplazo explícito, la regla quedaría en un estado ambiguo: la decisión anterior seguiría vigente en la documentación y ningún módulo podría habilitarse nunca.

## Decisión

1. **No se emiten actas.** Se retira el documento [acta de aceptación de uso](../acceptance/acta-aceptacion-uso.md) como requisito. La plantilla se conserva como material histórico y no debe completarse ni firmarse.
2. **Quién autoriza:** el **propietario del producto**, es decir el usuario que dirige este desarrollo. No se requiere intervención de la Dirección del centro para habilitar el uso.
3. **Cómo se autoriza:** por **instrucción explícita del propietario**, registrada en Engram y en [STATE](../context/STATE.md) con fecha, alcance y commit vigente. La instrucción en la conversación es suficiente; no hay firma ni documento anexo.
4. **Alcance de cada autorización:** el propietario indica qué módulos y qué uso quedan habilitados. Puede ser por módulo, por bloque de módulos o total. Una autorización no habilita módulos distintos de los que nombra.
5. **Datos reales:** se permiten cuando exista una autorización registrada para el módulo correspondiente. Sin esa autorización, el trabajo sigue con datos sintéticos de `seed_demo`.
6. **E8:** su condición de entrada pasa a ser la autorización registrada del propietario sobre E1–E7 y Convivencia, más las reglas académicas que cada flujo necesite. Ya no depende de un acta.

## Invariantes

- La autorización se refiere a una **versión concreta**: se registra el commit vigente al autorizar. Un cambio posterior que altere un flujo autorizado requiere una autorización nueva para ese flujo.
- La autorización **no** autoriza despliegue productivo por sí sola: Dokploy, TLS y operación real se acreditan aparte en E8-03, con su propia evidencia.
- La autorización **no** resuelve las decisiones académicas pendientes (reapertura masiva y consecuencias histórico-legales, efecto de la asistencia sobre las notas, calendario de períodos) ni la **política de retención del anecdótico** de E7. Siguen abiertas.
- La evidencia técnica no cambia: pruebas, CI y recorridos con `seed_demo` siguen siendo la prueba de que un módulo funciona. Lo que cambia es quién lo habilita y cómo se registra.
- Nadie puede autorizar en nombre del propietario. Un subagente, un agente o un colaborador no generan autorización.

## Consecuencias

- Ningún módulo queda bloqueado esperando una firma externa.
- La habilitación de datos reales depende de una instrucción rastreable, no de una ceremonia.
- Se pierde la constancia institucional: la documentación ya no puede afirmar que el centro aprobó el uso. La responsabilidad sobre los datos reales recae en el propietario del producto.
- **Riesgo asumido y aprobado:** el uso con datos de estudiantes reales no tendrá respaldo documental del centro. Las obligaciones de protección de datos personales y la política de retención del anecdótico siguen siendo responsabilidad de quien opera la aplicación.
- Las fichas de E1–E8, Convivencia y CRUD dejan de citar el acta y pasan a citar este ADR.
