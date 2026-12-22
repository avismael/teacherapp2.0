# Guía docente por entrega

**E0–E7 están implementadas/verificadas técnicamente; E7 está en `feat/e7-diario` pendiente de merge y de política de retención. E8 sigue pendiente.** La aceptación de uso del centro y la prueba en dispositivo físico siguen pendientes. Las secciones futuras describen uso previsto.

## Inicio y navegación

La dirección de la barra del navegador identifica el módulo: `#/notas`, `#/diario`, `#/contenidos`. Eso significa que **actualizar la página te deja donde estabas**, que los botones **Atrás y Adelante** recorren los módulos visitados y que en el teléfono el gesto de retroceso ya no cierra la aplicación. Si abres un enlace de un módulo que tu rol no permite, la aplicación vuelve a Inicio sin mostrar un error.


Al entrar verás **Inicio**, un resumen del día. En escritorio, usa el **panel lateral** para moverte entre módulos; el botón al pie lo **contrae** a iconos y recuerda tu preferencia. Las opciones administrativas están agrupadas en **Administración académica**, cada una en su propio apartado; para el docente las de docencia van en **Docencia** y las de seguimiento en **Seguimiento**. Abajo está el perfil (avatar con iniciales, nombre y rol) que abre el menú de cuenta con **Mi perfil** y **Cerrar sesión**; el botón de contraer está en la cabecera del panel.

En tableta y móvil la navegación se contrae en un botón **Menú** que abre el **menú lateral desplegable** con todos los módulos, tu perfil y **Cerrar sesión**; el estado activo se marca y **Escape** o **Cerrar menú** lo cierra devolviendo el foco al botón.

**Inicio (docente):** «Resumen del día» muestra el saludo, fecha y turno, y una franja con Estudiantes, Secciones con asistencia registrada y Notas por ingresar. En escritorio hay dos columnas: a la izquierda **Asistencia** (resumen compacto de estados y filas con sección, estudiantes, estado y acción: **Tomar asistencia**, **Continuar** o **Ver registro**; «Ver detalle» despliega materias y desglose por sexo) y debajo **Contenidos en desarrollo** (tema actual, avance y **Abrir contenidos**); a la derecha **Calificaciones** con pestañas **Pendientes (N)** y **Completos (M)**, agrupadas por sección, con «registradas», «Faltan N», **Ingresar notas** (abre la libreta de esa materia y período), y **Ver todos/Mostrar menos** si hay más de cinco pendientes. En móvil el orden es Resumen → Asistencia → Calificaciones → Contenidos. Cambia la fecha o el turno para la asistencia; los contenidos y las calificaciones no se recargan. Cada módulo tiene su propio reintento.

**Inicio (coordinación/registro académico):** totales del centro, una tabla de asistencia por sección con **Total y M/F por estado** (incluida una fila de Total general), alertas de secciones sin registro, un **resumen institucional** por estado con M/F y el botón **Copiar resumen institucional** para el reporte diario.

## E0 — Reconocer la aplicación

Abra la dirección proporcionada por el centro. Identifique TeacherApp 2.0 y el estado del servicio. Si aparece error, reintente; si continúa, comunique hora y mensaje sin enviar datos de estudiantes. E0 no permite todavía registrar información académica.

En el equipo de desarrollo, abra **http://localhost:5173**. Debe aparecer «Servicio conectado» y la versión `0.1.0`. Pulse «Volver a comprobar»; use «Conocer los primeros pasos» para recorrer el inicio. El admin requiere una cuenta y no hay credenciales predeterminadas. El panel comprueba la API, no todos los módulos ni la disponibilidad de la base de datos.

## E1 — Acceder y revisar el grupo

Entre con el usuario y la contraseña que le entregue coordinación. La pantalla de acceso no permite crear cuentas ni recuperar contraseñas; si no funciona, comuníquese con coordinación sin compartir su clave.

**Docente:** después de entrar verá **Inicio**. **Asistencia** muestra el resumen por fecha y turno (estudiantes, secciones registradas y sin registrar), búsqueda por sección, pestañas Todas/Pendientes/Registradas, selección de asignatura por sección, **Tomar asistencia** y **Ver historial de asistencia**. **Mis grupos** agrupa tus secciones del año lectivo elegido: muestra el resumen (secciones, estudiantes, asignaciones), la búsqueda por sección o asignatura, el filtro por grado y la vista de cuadrícula o lista. Cada tarjeta de sección lista sus asignaturas (regulares y modulares); pulsa una asignatura para abrir la nómina de la sección con el total de estudiantes y el conteo por género, o **Tomar asistencia** para abrir la jornada de esa sección. Para notas abre **Notas**: elige el año lectivo, filtra por sección o asignatura y grado, y en cada tarjeta de asignatura pulsa **Abrir notas** en la sección deseada (las tarjetas se pliegan con su cabecera). Solo aparecen estudiantes matriculados en esa sección. Si falta una sección o estudiante, solicite revisión a coordinación: no cree duplicados. Cierre sesión en equipos compartidos. Si la sesión expira, la aplicación vuelve al acceso con un aviso.

**Registro académico:** en **Estudiantes** registre NIE, nombres, apellidos y **género** (Femenino/Masculino, obligatorio). En **Matrículas** use **Matrícula rápida**: busque por NIE o nombre, revise la matrícula activa y elija la sección. Puede **Trasladar** dentro del mismo año desde una ventana con búsqueda de sección; el historial anterior se conserva. La lista permite buscar, filtrar por año/sección/estado y paginar. Si un estudiante antiguo aparece como **No especificado**, use **Guardar** en su editor de género para corregirlo. El NIE no se puede repetir y un estudiante solo puede tener una matrícula activa por año. Si el sistema rechaza un duplicado, revise el registro existente antes de intentar otra alta.

**Dirección/subdirección:** en el panel lateral tienen **Años lectivos**, **Secciones**, **Materias**, **Estudiantes**, **Matrículas**, **Asignaciones**, **Docentes** y **Auditoría de eliminaciones**. Cada opción abre su propia vista; las altas y ediciones se realizan en una ventana que se cierra al guardar. Registro académico solo ve Estudiantes y Matrículas. Una cuenta desactivada no puede iniciar sesión y no debe recibir nuevas asignaciones. Al abrir una sección se ve su **nómina de estudiantes** y el bloque **Materias de la sección** (materia, régimen regular/modular y docente); la lista de secciones indica cuántas materias tiene cada una.

La jerarquía aprobada es **Dirección → Subdirección → Registro académico → Docentes**. Docentes solo consultan su ámbito y reportan discrepancias.

Si la pantalla indica que la cuenta no tiene rol académico, solicite a coordinación la asignación de rol; no use una cuenta técnica para tareas docentes.

## Editar y dar de baja registros

En cada apartado de **Administración académica**, **Editar** precarga los datos; **Guardar cambios** confirma PATCH y **Cancelar edición** descarta el formulario. Al editar docente, deje la nueva contraseña vacía para conservarla. Dirección, Subdirección y Registro académico pueden corregir los datos completos del estudiante, **Retirar/Reactivar matrícula** y crear una nueva para un traslado; coordinación puede **Desactivar/Activar docente**.

**Eliminar** pide confirmación y solo funciona en registros sin dependencias. Si aparece un bloqueo, lea sus motivos y use retiro, desactivación o archivo según el caso. En Notas puede editar períodos y evaluaciones y eliminar solo los vacíos/abiertos; una rúbrica valorada conserva su historia. Eliminar recuperación conserva las notas originales. Tareas permiten eliminación definitiva; contenidos solo si no tienen hijos ni seguimiento en ninguna sección. Los programas completos y la asistencia no se eliminan. Dirección/subdirección consultan **Auditoría de eliminaciones**; tareas y contenidos privados no aparecen allí.

Detalles: [contrato CRUD seguro](api-crud.md).

## E2 — Registrar asistencia

1. Abra **Asistencia** y elija el grupo. El sistema usa la sección de esa asignación para la jornada.
2. Elija fecha y turno. Solo se aceptan fechas no futuras dentro del año lectivo; si el calendario no tiene límites, solicite a coordinación que los complete.
3. Para cada estudiante activo elija **Presente**, **Ausente**, **Permiso**, **Escape** o deje **Pendiente**. Pendiente no equivale a Ausente.
4. El **panel de estadísticas** se actualiza en vivo con el total y el desglose **M/F** de cada estado (y «No especificado» si lo hay). Pulse una tarjeta para **copiar la lista** de ese estado, **Copiar resumen** para el detalle completo o **Copiar para WhatsApp** para un mensaje corto con conteos y ausentes. Si hay cambios sin guardar, el texto copiado lo indica.
5. Revise el contador y pulse **Guardar asistencia**. El guardado es explícito: espere **«Asistencia guardada y confirmada por el servidor»**. El botón queda bloqueado mientras se envía.

Si marca **Permiso**, puede adjuntar una imagen del justificante después de guardar la jornada y validarla. Sin documento queda como **permiso provisional**; los reportes lo marcan como información pendiente.
6. Reabra la misma fecha y turno para comprobar lo persistido. La jornada es única para la sección, aunque exista más de una asignatura.
7. Para corregir su historial, cambie los estados y pulse **Guardar corrección**. La pantalla muestra quién creó/actualizó, cuándo y la versión.

Si aparece **«No se pudo guardar»**, no suponga que se guardó: restablezca la conexión y reintente. Si aparece **«Necesitas recargar»**, otra pestaña o persona guardó primero; pulse **Recargar registro**, revise la versión actual y repita solo los cambios necesarios. El sistema no sobrescribe automáticamente el cambio ajeno.

No existe eliminación de jornadas. Dirección/subdirección pueden corregir y registro académico puede consultar, pero no crear ni corregir. Si falta alguien o aparece una matrícula incorrecta, informe a coordinación/registro académico; no cree duplicados ni use otra sección. La asistencia no altera notas en E2.

## E3 — Registrar notas

1. Abra **Notas** y elija el grupo cuyas calificaciones quiere gestionar.
2. El apartado **Períodos evaluativos** es un acordeón: pulsa su título para desplegarlo y ver los períodos; plegado muestra cuántos hay y cuál está seleccionado. Los períodos de las materias **regulares** los define la **Dirección** en el calendario institucional, así que no los crea el docente: dentro de cada período cree **evaluaciones** con su **peso**. En una materia **modular** el apartado se llama **Módulos** y ahí el docente crea cada **módulo** (nombre y fechas opcionales) con sus actividades; cada módulo promedia a su nota final. La suma de pesos debe llegar a 100% para publicar totales; hasta entonces aparece como «Configuración incompleta».
3. En la cuadrícula, escriba la nota de cada estudiante en cada evaluación (escala 0.00–10.00, 2 decimales). Deje la celda **vacía** para que quede **Pendiente**: pendiente no equivale a 0.00, y escribir 0.00 sí es una nota real de cero.
4. Revise y pulse **Guardar notas**. Espere la confirmación del servidor; el botón queda bloqueado mientras se envía y no se repite el envío por error.
5. En **Resultados** verá, por estudiante, el subtotal de cada período y el **PF (Promedio Final)**. Un período pendiente se muestra y cuenta como **0.00**; la columna Pendientes indica cuál falta. El estado Aprobado exige PF >= 6.00. Si todavía no hay períodos, PF queda pendiente. En una materia **modular** no hay PF: cada módulo reporta su propia nota final.

**Valorar con rúbrica:** si la evaluación tiene una rúbrica cargada, cada celda de nota muestra un icono de lista. Al pulsarlo se abre la rúbrica **de ese estudiante** con el peso de cada criterio, los niveles con sus puntos y la descripción de cada nivel. Elige un nivel por criterio: la nota se calcula en vivo y, al pulsar **Aplicar rúbrica**, queda registrada en la evaluación y en la celda. La valoración conserva la versión de la rúbrica con la que se emitió. Sin rúbrica cargada el icono no aparece.

**CSV de una evaluación:** el icono de hoja abre el panel con dos pestañas, **Notas** y **Rúbrica**. Ahí puedes **Exportar** el CSV actual, **descargar una plantilla de ejemplo** y elegir el archivo para importar. La plantilla de notas trae `NIE,nota` con una fila por estudiante activo; la de rúbrica trae `criterio,peso,nivel,puntos,descripcion` con criterios de ejemplo cuyos pesos suman 100. Los archivos se leen y generan en UTF-8 con coma. Si aparece «No se pudo guardar», no suponga que se guardó: revise la conexión y reintente. Si aparece «Necesitas recargar», otra sesión guardó primero; recargue y repita solo lo necesario. No corrija una nota alterando otra para compensar. Los totales de E3 son informativos; la publicación oficial y el cierre llegan en E5. Si no puede registrar por falta de período/evaluación, contacte a coordinación.

## E4 — Rúbricas, recuperación y CSV

**Rúbrica:** en una evaluación abra «Rúbrica» y defina criterios (nombre y peso, suma 100%) y niveles (puntaje 0–10). La nota se calcula como la suma de `nivel × peso` entre 100. En «Valoraciones» elija un nivel por criterio para cada estudiante y guarde; la nota calculada se guarda como la nota de la evaluación. Al editar la definición se crea una versión nueva y las valoraciones ya emitidas conservan la suya.

**Recuperación:** solo aparecen elegibles los estudiantes con subtotal menor que 6.00. Registre la nota de recuperación (se topa a 6.00 y solo reemplaza al subtotal si es mayor); la nota original no se borra y los intentos son ilimitados. Revise el resultado en «Resultados».

**CSV:** puede exportar/importar notas (`NIE,nota`) o rúbricas. La importación es atómica: revise la previsualización y los errores por fila antes de confirmar; si hay cualquier error no se aplica nada. Use UTF-8 y coma; no repita una importación sin revisar su resumen.

Si no aparece la opción de rúbrica o recuperación, o el CSV reporta errores, contacte a coordinación. No compense una nota alterando otra ni importe archivos de origen desconocido.

## E5 — Reportar y cerrar

En **Reportes académicos** elija año lectivo, asignatura, **Tipo de reporte** (Notas o Asistencia), **Alcance** (Sección o Individual) y **Formato de descarga** (PDF, Excel o Markdown); la **Vista previa** se genera automáticamente con controles de zoom y luego pulse **Descargar**. Para individual busque al estudiante por NIE o nombre; para asistencia puede acotar fechas, turno e incluir retirados. En notas, los períodos pendientes se muestran como 0.00 y se identifican en la columna Pendientes; los permisos provisionales de asistencia se identifican por separado.

En los reportes de notas, descargue el PDF para imprimir el informe grupal o la boleta individual con encabezado institucional, año lectivo, sección, fecha de emisión y páginas numeradas. Desde **Notas**, use **Descargar PDF académico** en lugar de imprimir la pantalla. El consolidado docente solo incluye las materias que tiene asignadas.

La boleta consolidada del estudiante (desde administración) presenta una fila por asignatura, los períodos como columnas, el **FINAL** por asignatura y el resumen de **Resultado de ciclo** y **Materias aprobadas**.

El **informe por asignatura** (una materia en una sección) lista a los estudiantes con una columna por período, el **PF**, el estado y el resumen del grupo: promedio de PF, aprobados, reprobados y pendientes. Las materias modulares muestran sus módulos como columnas, sin PF.

**Configuración institucional:** en **Plantillas de reportes**, pulsa el icono de configuración para abrir un modal con identidad, marca y estructura; la vista previa WYSIWYG se actualiza al cambiar los valores. El **PF** de la materia promedia todos los períodos creados y cada período pendiente aporta 0.00. Hay un único promedio y un único estado: Aprobado si PF >= 6.00, No aprobado en caso contrario. La columna Pendientes indica qué período todavía no tiene total.

**Editor de plantillas:** escribe directamente sobre la hoja, como en un procesador de textos. La barra permite deshacer, rehacer, negrita, cursiva, subrayado, alineación y estilos de párrafo; el panel **Insertar datos** coloca campos como sección, estudiante o tabla de calificaciones en el cursor. El orden y el formato que veas en la hoja se conservan en la vista previa y el PDF; el editor muestra esa vista previa con datos de ejemplo mientras escribes. En **Plantillas de reportes**, Dirección define institución, color, logotipo, bloques permitidos/obligatorios y orientaciones, y publica plantillas institucionales. Los docentes pueden duplicar una plantilla institucional y personalizarla dentro de esos límites. Las plantillas anteriores conservan su diseño y se convierten al abrirlas con el editor nuevo; el texto libre se conserva y los ajustes finos de tamaño o espaciado del diseñador anterior se normalizan al guardar.

**Estudiantes:** la lista muestra NIE, género y la **sección de la matrícula activa** con su año lectivo; si el estudiante no tiene matrícula activa dice «Sin matrícula activa». El campo de búsqueda consulta al servidor por **nombre o NIE** y espera una pausa breve entre teclas, así no consulta en cada pulsación.

**Reportes institucionales:** Registro académico, Subdirección y Dirección abren **Reportes institucionales** para generar el consolidado de una sección con todas sus materias, además de notas y asistencia individuales.

Para **cerrar**, el período debe tener al menos una evaluación, pesos que sumen 100% y ninguna nota pendiente. Pulse **Cerrar período** y confirme: mientras esté cerrado no se podrán modificar notas, rúbricas, recuperaciones ni importar CSV. Si necesita corregir, pulse **Reabrir período**, escriba el **motivo** (obligatorio) y confirme; queda registrado en el historial con su nombre y la fecha. No busque rutas alternativas de edición con el período cerrado.

## E6 — Seguir el desarrollo de contenidos

1. Abra **Contenidos** y elija el programa de la materia (por ejemplo, «Matemática · 1° · 2026»). Si aún no existe, pulse **Preparar programa**: se crea uno solo por materia, grado y año, e incluye automáticamente **todas tus secciones** de ese contexto. No se crea un programa por sección ni se eligen secciones a mano.
2. **Programa** muestra las **unidades** como filas: pulsa una para ver sus **temas** en tarjetas y pulsa una tarjeta para abrir sus **subtemas**. La barra de ubicación indica dónde estás y permite volver. Cada nivel ofrece el alta que le corresponde —**Nueva unidad** arriba, **Nuevo tema** dentro de una unidad y **Nuevo subtema** dentro de un tema— y, en cada fila o tarjeta, **Editar**, **Subir/Bajar**, **Archivar** o eliminar. Los contenidos se comparten con todas las secciones: no hay que volver a escribirlos.
3. Elija una **sección** en las fichas de arriba (muestran su avance, por ejemplo 1/2). En **Programa** verá la secuencia completa; en **Avance por sección**, los temas sin subtemas y subtemas se distribuyen en **Pendiente**, **En desarrollo** y **Finalizado**. Finalizado significa que terminó de desarrollar ese contenido, no una evaluación del dominio del grupo.
4. Cambie el estado de un tema sin hijos o de un subtema. Cada sección guarda su propio avance. **Arrastre la tarjeta** por su asa (los puntos a la izquierda) a otra columna, o suéltela sobre otra tarjeta para ubicarla en ese lugar. También puede usar el selector de estado y los botones: arrastrar no es obligatorio. Con teclado, enfoque el asa, pulse **Espacio**, mueva con las **flechas** y suelte con **Espacio**. El estado de temas con hijos y de unidades se calcula automáticamente: todas sus hojas finalizadas → Finalizado; alguna iniciada/finalizada → En desarrollo; ninguna iniciada → Pendiente.
5. El arrastre reordena el **tablero**, no el programa: **Programa** conserva la secuencia curricular. Use **Subir/Bajar** en el mapa si necesita cambiar el orden del programa.
6. Pulse **Seguimiento** para registrar una anotación y el próximo paso. Se conservan inicio, finalización, autor, fecha e historial de cambios. Retomar un contenido conserva la historia y limpia su fecha final actual.
7. Abra **Comparar secciones** para ver en qué punto está cada sección sobre el mismo programa. Finalizar en A no cambia B.

**Archivo:** archivar una unidad o tema oculta sus descendientes del programa/avance activo, sin borrar historia. En **Ver contenidos archivados**, restaure primero el superior; un hijo archivado individualmente mantiene ese estado. Un tema ya seguido no se puede convertir en padre ocultando su avance: consérvelo y cree otro tema para ampliar la planificación.

**Guardado:** espere la confirmación del servidor. Mientras se guarda, la tarjeta se muestra de forma provisional; si falla la red, vuelve a su último estado confirmado y puede reintentar. Ante conflicto, **Recargar planificación** permite revisar lo guardado por otra sesión; conserva su borrador local mientras siga en la pantalla. Las planificaciones son privadas y solo permiten seguimiento de asignaciones propias vinculadas. No cambian notas, asistencia ni cierres.

**Tareas personales:** abre **Tareas personales** para tu tablero privado. Arrastra una tarjeta por su asa entre Pendiente, En curso y Hecho, o dentro de una columna para reordenarla; también puedes usar el selector de estado y los botones Subir/Bajar. Con teclado: asa + Espacio + flechas + Espacio. Archivar y restaurar conservan el contenido y no convierten la tarea en contenido curricular.

## Perfil del docente y ficha

**Mi perfil** (solo personal docente): completa tus datos institucionales en tres secciones —identificación (nombre, apellidos, DUI, NIP, cargo, fecha de ingreso al MINEDUCYT), datos personales (sexo, estado civil, nacionalidad, fecha y departamento de nacimiento) y contacto (teléfono móvil, dirección, municipio)—. Solo vos podés editar tu perfil; guardá con **Guardar perfil** y esperá la confirmación del servidor. El DUI se escribe con guion (`12345678-9`) y las fechas no pueden ser futuras.

**Ficha docente** (solo Dirección): en **Administración académica → Docentes**, el botón **Ver ficha** abre los datos del docente y sus asignaciones, con **Imprimir** para generar el documento con encabezado institucional y las firmas de Docente y Dirección. Dirección **consulta, no edita**: si un dato está mal, el docente lo corrige en su perfil.

## E7 — Diario y anecdótico

Abra **Diario y anecdótico** desde Docencia o desde **Más** en móvil. Solo tú puedes ver tus entradas: coordinación y Registro académico no tienen acceso.

1. Pulse **Nueva entrada**.
2. Elija **Diario** para una reflexión de clase o **Anecdótico** para una observación de un estudiante. En el anecdótico, busque al estudiante por nombre o NIE entre la nómina activa de la sección.
3. Elija la asignación, la fecha y, si lo necesita, un contenido relacionado de E6. Registre el contenido, las medidas adoptadas y el seguimiento. Evite detalles innecesarios.
4. Guarde y espere la confirmación. Si falla la red o hay un conflicto, el borrador permanece en la ventana; no se muestra como guardado.
5. Use **Historial** para revisar versiones, **Archivar** para ocultarla de la lista activa y **Restaurar** para recuperarla. No hay borrado físico.

En **Anecdótico**, use **Exportar PDF → Identificada** para el expediente o **Identidad oculta (seudonimizada)** para análisis. La identidad oculta sustituye nombre y NIE por un código, pero **no elimina nombres ni detalles escritos en el texto libre**; revise el texto antes de compartirlo. **Diario reflexivo** no lleva estudiante y permite descargar la reflexión en PDF.

**Editar una entrada:** el botón **Editar** abre la entrada con su contexto original en solo lectura —asignación, estudiante y contenido no cambian— y permite corregir fecha, contenido, medidas y seguimiento. La cabecera indica la versión y avisa que guardar agrega una revisión nueva conservando las anteriores. **Borrar una entrada:** en cada entrada del anecdótico o del diario aparece **Borrar**. La confirmación exige marcar que entendés la consecuencia y no se puede deshacer: se destruyen el contenido y **todo su historial**, y el sistema no conserva constancia. Nadie más puede borrar, ni coordinación ni soporte; si perdés el acceso, la entrada queda archivada. No hay vencimiento automático: la conservación depende de tu decisión ([ADR 0007](decisions/0007-retencion-anecdotico.md)). No uses datos reales hasta que la autorización quede registrada ([ADR 0006](decisions/0006-aceptacion-por-autorizacion.md)).

## Convivencia escolar

En **Convivencia** puedes registrar deméritos, redenciones y reconocimientos de estudiantes de tus secciones. Registra el evento cuando ocurra la causa; no es necesario crear filas vacías si no hubo incidencia.

- **Tarjeta individual (001):** elige sección y estudiante, registra el evento y descarga el PDF para el expediente. El nombre de quien registra queda impreso y auditado.
- **Consolidado anual (002):** se calcula por sección sumando los eventos de todos los docentes. En el encabezado solo aparece el orientador del grupo; si no está asignado, no se puede imprimir.
- Dirección/Subdirección pueden corregir o anular con motivo. Toda modificación conserva el registro original.
- Los 15 deméritos generan una alerta para revisión de Dirección; no significan no-promoción automática.

## E8 — Participar en el piloto

Contraste nómina y muestra de resultados con su fuente autorizada, complete una jornada y reporte discrepancias con referencias mínimas. Use la fuente oficial que indique coordinación para evitar doble captura. No envíe expedientes por canales de soporte no autorizados.

## Ayuda

El centro debe publicar dirección, contacto de soporte y horario antes del piloto. En un incidente indique entrega/pantalla, hora, acción y mensaje; nunca contraseña ni exportaciones completas. «Guardando» no significa «Guardado». Esta versión no promete trabajo offline.
