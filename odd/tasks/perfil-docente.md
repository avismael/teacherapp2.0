# Perfil del docente y ficha para Dirección

Objetivo: que cada docente complete sus datos institucionales en un perfil propio y que Dirección pueda consultarlos e imprimirlos como ficha.
Rama: `feat/perfil-docente`. Runner: Compose dev (PostgreSQL, Vitest). Entrega: PR a `main`; el merge lo aprueba el usuario.

## Specs

- S1: campos requeridos por el usuario, literal: «Nombre, Apellidos, fecha de ingreso al MINEDUCYT, Cargo, NIP (Numero de identificacion profesional), DUI, Datos de identidad, Sexo, Estado civil, Nacionalidad, Fecha de nacimiento, Departamento de nacimiento, Telf. Mobil, Direccion de residencia, Municipio».
- S2: «Datos de identidad» = DUI y NIP. No se agrega un campo adicional con ese nombre.
- S3: «el director podra obtener esta informacion como una fica docente» — Dirección consulta e imprime; **no edita** datos del docente.
- S4: el docente edita su propio perfil; ningún docente puede leer el perfil de otro.
- S5: la ficha de Dirección es una **vista imprimible** desde el navegador, con el mismo criterio de la rúbrica: encabezado institucional, datos en tabla y firmas.
- S6: Departamento de nacimiento y Municipio son **texto libre**; no se valida contra catálogo.
- Datos sensibles: DUI y NIP se muestran solo al propio docente y a Dirección. Ni coordinación ni Registro académico los consultan desde esta vista.

## Tasks

- [ ] T1 · S1–S2 · backend · modelo `TeacherProfile`, migración, serializer con validaciones y endpoint propio por docente
- [ ] T2 · S3–S4 · backend · consulta de Dirección (listado y detalle) con permiso restringido
- [ ] T3 · S1 · frontend · apartado **Mi perfil** con formulario por secciones y guardado explícito
- [ ] T4 · S3, S5 · frontend · ficha imprimible de Dirección desde Docentes
- [ ] T5 · pruebas backend y frontend, documentación y ADR

## Log

- L1: «vamos tener una feat. mira la idea es que el odocente tenga un apartado de perfil, ya que va a ser necesario tener datos que la adiraccion maneja de cada docente y son datos que el docente tienen que tener en su perfil. te doy unos campos que son requeridos. Nombre, Apellidos,fecha de ingreso al MINEDUCYT, Cargo, NIP (Numero de identificacion profesional), DUI, Datos de identidad, Sexo, Estado civil, Nacionalidad, Fecha de nacimiento, Departamento de nacimiento, Telf. Mobil,Direccion de residencia, Municipio. esto estara como perfil del docente. y el director podra obtener esta informacion como una fica docente.»
- L2: decisiones del usuario: «Datos de identidad» = DUI y NIP; el docente edita y Dirección solo lee; la ficha es vista imprimible; departamento y municipio como texto libre.
