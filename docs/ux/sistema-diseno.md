# Sistema de diseño inicial

Objetivo: una herramienta docente legible y rápida, con densidad moderada y lenguaje cotidiano en español. Las decisiones visuales se implementan con Tailwind y componentes shadcn/ui adaptados, sin presentar esta guía como una interfaz ya construida.

## Fundamentos

- Fondo neutro, superficies claras, texto oscuro y un acento institucional por confirmar; semántica de éxito, advertencia y error separada del acento.
- E0 implementa tinta azul `#18354a`, acción verde petróleo `#176b63`, superficies blancas y fondo gris azulado, con acento oro discreto para desarrollo. Identidad definitiva pendiente de validación docente. Títulos de bienvenida en serif de sistema y controles en sans-serif; sin fuentes remotas.
- Tokens semánticos compartidos: fondo, superficie, texto, texto secundario, borde, foco, acción, peligro y estados. Verificar contraste AA antes de aprobar colores.
- Tipografía de sistema legible; base orientativa 16 px, encabezados jerárquicos y cifras alineadas en tablas.
- Espaciado basado en múltiplos de 4 px; áreas de interacción táctil objetivo 44 × 44 px; foco siempre visible.

## Componentes y patrones

Usar Button, Input, Label, Select, SearchCombobox, Dialog, AlertDialog, Table, Tabs, Badge y mensajes de estado accesibles donde corresponda. Las listas de más de ocho opciones usan combobox con búsqueda; las listas grandes se consultan en servidor. Los formularios administrativos de alta y edición se abren en modal; en móvil ocupan toda la pantalla. Matrícula rápida es la excepción visible por ser un flujo operativo. Cada formulario relaciona etiqueta, ayuda y error; el error no depende solo del color. No usar notificaciones efímeras como única evidencia de un fallo.

Las tablas de asistencia/notas mantienen identificadores de estudiante y cabeceras entendibles. En móvil, limitar desplazamiento al área tabular y ofrecer contexto persistente; no comprimir toda la página ni ocultar acciones esenciales. Acciones destructivas llevan texto explícito.

## Estados y accesibilidad

Toda vista tiene carga, vacío orientador, contenido, error y permisos insuficientes. Navegación y diálogos funcionan con teclado; foco entra y vuelve al disparador; anuncios de guardado usan región de estado sin interrumpir la captura. Kanban ofrece botones o menú para mover tareas, además de arrastrar. Respetar reducción de movimiento; no añadir animación que retrase tareas repetitivas.

Validación por entrega: teclado, zoom al 200 %, móvil, contraste y lector de pantalla en el flujo principal. Registrar evidencia real en su guion de aceptación.
