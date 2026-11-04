# Flujos de usuario

Diseño previsto en español, con contexto de año/sección/materia visible. Mostrar solo módulos entregados; identificar explícitamente funciones pendientes.

## Estructura de navegación

- **Escritorio:** panel lateral plegable con Inicio; Docencia (Mis grupos, Asistencia, Notas, Reportes, Contenidos, Tareas personales); y Administración académica (Años lectivos, Secciones, Materias, Estudiantes, Matrículas, Asignaciones, Docentes y Auditoría de eliminaciones) según permisos. Cada opción abre una vista independiente y el estado plegado se recuerda.
- **Móvil:** barra inferior con hasta cuatro accesos rápidos y **Más**, iconos y etiqueta corta, área táctil mínima de 44 px y respeto al área segura; máximo cinco destinos. **Más** lista los destinos ocultos, agrupados y con estado activo.
- **Inicio:** resumen accionable del día (asistencia, contenidos, notas y, para coordinación, totales y alertas).

| Entrega | Recorrido usable | Estado alternativo obligatorio |
|---|---|---|
| E0 | Abrir inicio → reconocer TeacherApp y estado → consultar ayuda. | API no disponible con reintento; sin simular conexión exitosa. |
| E1 | Iniciar sesión → ver tarjetas de grupos → abrir nómina con total y conteo por género → Asistencia/Notas; coordinación crea estructura. | Sin asignaciones, acceso inválido/expirado y recurso no autorizado. |
| E2 | Asistencia → elegir grupo/fecha → registrar → guardar → reabrir registro. | Pendientes sin marcar, doble envío y fallo conservando edición local mientras la pantalla siga abierta. |
| E3 | Notas → elegir grupo/período/evaluación → ingresar notas → guardar → revisar cálculo explicado. | Regla no configurada, nota inválida y resultado pendiente. |
| E4 | Crear rúbrica/aplicar valoración; registrar recuperación; importar CSV → previsualizar → confirmar. | Errores por fila y repetición de importación. |
| E5 | Reportes o Notas → seleccionar reporte → contrastar → cerrar → consultar versión cerrada. | Cierre bloqueado por pendientes; reapertura con permiso y motivo. |
| E6 | Contenidos → programa único de materia/grado/año (secciones automáticas) → Unidad/Tema/Subtema → elegir sección → programa/tablero/comparativo → arrastrar tarjeta. Tareas personales: arrastrar entre Pendiente/En curso/Hecho y ordenar. | Padres derivados, orden curricular estable, archivo reversible; vacío/carga/reintento y conflicto 409 sin sobrescritura; borrador conservado; alternativa por selector/teclado y arrastre táctil. |
| E7 | Elegir apartado anecdótico o diario reflexivo → redactar → guardar → consultar historial → exportar PDF individual. | Solo autor; identidad oculta explícita, archivo reversible, error/conflicto sin falso guardado. |
| E8 | Revisar datos migrados → ejecutar jornada piloto → reportar incidencia → validar adopción. | Discrepancia visible, soporte y reversión acordada. |

## Guardado y recuperación

Usar mensajes «Guardando», «Guardado» y «No se pudo guardar» basados en respuesta real. Advertir antes de abandonar cambios sin guardar. Ante sesión expirada, pedir acceso de nuevo sin afirmar que el contenido está persistido. La estrategia de conflictos concurrentes debe definirse antes de permitir sobrescrituras; rechazar o pedir revisión cuando otra versión ya cambió.

No llenar registros vacíos con valores académicos supuestos. Confirmar operaciones de alto impacto como importación, cierre y reapertura con resumen del ámbito afectado.
