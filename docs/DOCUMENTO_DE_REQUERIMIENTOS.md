# Especificación de Requerimientos de Software (SRS)
## Proyecto: "Tastor" (Red Social) — Programación IV (UTN Avellaneda)

---

### 1. Información General y Contexto Académico

- **Institución:** Universidad Tecnológica Nacional – Facultad Regional Avellaneda (UTN-FRA).
- **Carrera:** Tecnicatura Universitaria en Programación.
- **Cátedra:** Programación IV (4° Cuatrimestre).
- **Alumno:** Nicolas Rumie Vittar.
- **Repositorio:** `Nicolas-Rumie-Vittar-TP2-PROG4-2026-C2` (Privado).
- **Instancia de Evaluación:** Trabajo Práctico #2 — Corresponde al Segundo Parcial.
- **Modalidad de Entrega:** Desarrollo incremental por Sprints semanales.
- **Regla de Evaluación:** Cada entrega es acumulativa. No se permite adelantar código de sprints superiores en ramas anteriores.

---

### 1.1. Alcance y Estrategia: Primera Instancia ("Modo Rush")

> [!IMPORTANT]
> **ESTA ES LA PRIMERA INSTANCIA REGULAR (CURSADA / PROMOCIÓN)**.  
> **NO es instancia de recuperatorio ni de examen final.**
>
> 🎯 **Objetivo Inmediato ("Rush" de Sprints Regulares):**
> - **Alcance activo:** **Sprint #1 $\rightarrow$ Sprint #2 $\rightarrow$ Sprint #3 $\rightarrow$ Sprint #4**.
> - Se debe avanzar de manera rápida, sólida y estricta en estos cuatro sprints para asegurar la aprobación y promoción directa en la primera fecha de evaluación.
> - Cumple con la regla anti-desaprobación: *no adelantar código de sprints superiores en ramas previas*.
>
> ⏳ **Instancias Posteriores / Condicionales (EN PAUSA):**
> - **Sprint #5 (Recuperatorio - 2 de Diciembre):** En pausa. Solo se desarrollará si la corrección/devolución docente exige recuperar o subir nota.
> - **Sprint #6 (Examen Final):** En pausa. Solo se abordará en caso de que la materia deba rendirse en instancia de examen final.
> - Todo trabajo sobre los Sprints #5 y #6 queda supeditado a la devolución formal de la primera instancia.

---

### 2. Stack Tecnológico Obligatorio

| Componente | Tecnología | Requisitos de Configuración / Pautas |
| :--- | :--- | :--- |
| **Frontend** | **Angular** (TypeScript) | Diseño trabajado (no HTML plano), sin uso de `alert()`, Favicon propio, PWA, Pipes y Directivas propias. |
| **Backend** | **NestJS** (TypeScript) | Arquitectura modular (Controllers, Services, Modules, DTOs, Guards), API REST estándar. |
| **Base de Datos** | **MongoDB** (con Mongoose) | Persistencia no relacional, contraseñas encriptadas (bcrypt), soporte para bajas lógicas. |
| **Seguridad** | **JWT (JSON Web Token)** | Vencimiento estricto a los **15 minutos**. Validación de rol (`usuario` / `administrador`). |
| **Despliegue** | **Hosting activo** | Frontend (Vercel, Firebase Hosting, Netlify, Render) y Backend (Render, Railway, etc.) con URL pública accesible en cada entrega. |

---

### 3. Reglas Críticas del Repositorio y Git (Pautas Anti-Desaprobación)

> [!CAUTION]
> El incumplimiento de cualquiera de estas reglas puede causar la **desaprobación directa** o descuento masivo de puntos:
> 1. **Nombre del Repositorio:** Debe ser privado en GitHub con el formato exacto: `NOMBRE-APELLIDO-TP2-PROG4-2026-C2` (o el ciclo correspondiente).
> 2. **Colaboradores Obligatorios:**
>    - Profesor: `rgplazas`
>    - Ayudante: `ManuQuintanaFra`
> 3. **Gestión de Ramas y Pull Requests (OBLIGATORIO):**
>    - Cada sprint se desarrolla en su rama dedicada: `rama-sprint-1`, `rama-sprint-2`, `rama-sprint-3`, etc.
>    - La entrega se efectúa mediante un **Pull Request (PR)** hacia la rama principal (`main` o `master`).
>    - El título del PR debe indicar claramente el Sprint evaluado (ej. `Entrega Sprint #1 - [Tu Nombre]`).
>    - **NO fusionar** el PR antes de la corrección si la cátedra exige evaluarlo abierto.
> 4. **PROHIBICIÓN ESTRICTA:** No presentar adelantos de sprints superiores. Cada sprint solo debe contener lo que pide dicho sprint más lo acumulado de los anteriores.
> 5. **No eliminar repositorios** tras la entrega.
> 6. **README.md obligatorio:** Nombre del alumno, enlace al deploy activo, tecnologías usadas y resumen descriptivo de cada sprint.

---

### 4. Tabla de Penalizaciones y Descuentos

| Infracción | Consecuencia |
| :--- | :--- |
| Repositorio eliminado o privado sin acceso a los docentes | **Desaprobación directa** $\rightarrow$ Recuperatorio obligatorio |
| No encriptar contraseñas en Base de Datos | **Desaprobación directa del sprint** |
| Ausencia sin justificación | **Nota 0 (cero)** en el sprint |
| Presentar código de sprints futuros | **Desaprobación del sprint evaluado** |
| No realizar Pull Request | **El sprint no será evaluado** |
| Deploy caído o inaccesible al momento de la corrección | **-2 puntos** en la nota del sprint |
| Uso de `alert()` en lugar de modales | **-1 punto** en la nota del sprint |
| Códigos de estado HTTP incorrectos en la API (ej. 200 en errores o 400 en éxitos) | **-1 punto por cada endpoint** con error |

---

### 5. Requerimientos Funcionales por Sprint

```mermaid
flowchart TD
    subgraph FASE1["FASE 1: PRIMERA INSTANCIA REGULAR (OBJETIVO ACTUAL - EN CURSO)"]
        direction LR
        S1["Sprint #1<br/>Auth, Perfil, Deploy Inicial"] --> S2["Sprint #2<br/>Feed, Paginación, Likes, Baja Lógica"]
        S2 --> S3["Sprint #3<br/>Comentarios, Detalle, JWT, Control Sesión"]
        S3 --> S4["Sprint #4<br/>Panel Admin, Gráficos, PWA, Pipes/Directivas"]
    end

    subgraph FASE2["FASE 2: INSTANCIA CONDICIONAL (EN PAUSA - POST-EVALUACIÓN)"]
        direction LR
        S5["Sprint #5 (Recuperatorio)<br/>Perfil Público, Infinite Scroll, Métricas"]
        S6["Sprint #6 (Examen Final)<br/>Guardados, Compartidos, Nuevos Filtros"]
    end

    FASE1 -.->|Según resultado de evaluación| FASE2
```

---

#### 🟢 SPRINT #1: Estructura Base, Autenticación y Perfil

##### Frontend (Angular):
1. **Inicialización:** Proyecto Angular configurado con rutas, favicon personalizado y estilos globales trabajados (Bootstrap, Tailwind, Angular Material o CSS propio estructurado).
2. **Pantallas requeridas:**
   - `Registro`: Formulario reactivo con validaciones y mensajes de error amigables. Campos:
     - Nombre y Apellido.
     - Correo electrónico (formato válido, único).
     - Nombre de usuario (único).
     - Contraseña (mínimo 8 caracteres, al menos 1 mayúscula y 1 número).
     - Repetir contraseña (validación de coincidencia cruzada).
     - Fecha de nacimiento.
     - Descripción breve.
     - Imagen de perfil (input file).
     - Rol por defecto: `usuario` (modificable a `administrador` desde base de datos o registro si se habilita).
   - `Login`: Formulario con validación. Permite ingreso por correo o nombre de usuario + contraseña.
   - `Publicaciones`: Pantalla vacía o base inicial navegable.
   - `Mi Perfil`: Pantalla base del perfil de usuario logueado.
3. **Navegación:** Barra de navegación accesible y fluida entre componentes.
4. **Deploy:** Aplicación desplegada y accesible en la web.

##### Backend (NestJS):
1. **Inicialización:** Proyecto NestJS conectado a MongoDB mediante `@nestjs/mongoose`.
2. **Módulos obligatorios:**
   - `AuthModule`
   - `UsersModule`
   - `PostsModule` (esqueleto inicial)
3. **Endpoints de Autenticación:**
   - `POST /auth/register`:
     - Recibe datos del usuario y archivo de imagen (usar Multer o Cloudinary/S3/almacenamiento estático servido apropiadamente).
     - Valida unicidad de usuario y correo.
     - Encripta la contraseña con `bcrypt` (mínimo 10 salt rounds).
     - Guarda la URL de la imagen en el documento de usuario en MongoDB.
     - Retorna status `201 Created` con los datos del usuario (sin exponer el hash del password).
   - `POST /auth/login`:
     - Recibe credenciales sin encriptar (`usuario/correo` y `contraseña`).
     - Compara contraseña encriptada.
     - Retorna datos del usuario y genera el acceso correspondiente.

---

#### 🟢 SPRINT #2: Publicaciones, Paginación, Likes y Gestión de Perfil

##### Frontend (Angular):
1. **Feed de Publicaciones:**
   - Listado ordenado por **Fecha** de forma predeterminada.
   - Opción para cambiar el orden por **Cantidad de Me Gusta**.
   - Paginación tradicional de publicaciones (cargar una cantidad limitada por página).
   - Cada publicación renderizada como un componente modular reutilizable (`<app-post-card>`).
   - Botón interactivo para **dar y quitar "Me Gusta"** en tiempo real.
   - Botón para **eliminar publicación** visible únicamente si pertenece al usuario conectado.
2. **Componente Mi Perfil:**
   - Muestra todos los datos personales del usuario autenticado + foto de perfil.
   - Muestra sus **últimas 3 publicaciones** junto con sus respectivos comentarios.

##### Backend (NestJS):
1. **Controlador de Publicaciones (`PostsController`):**
   - `POST /posts`: Alta de publicación relacionada al usuario autenticado. Campos: `titulo`, `descripcion`, `urlImagen` (opcional). Manejo de archivo y persistencia.
   - `GET /posts`: Listado con soporte de queries:
     - `sort`: por `fecha` (default) o `likes`.
     - `userId`: filtro opcional por publicaciones de un usuario específico.
     - `limit` y `offset` (o `page`): paginación requerida.
     - Retorna solo publicaciones activas (`bajaLogica: false`).
   - `DELETE /posts/:id`: **Baja lógica** (`isDeleted: true` o `activo: false`). Solo autorizada para el creador del post o un administrador. Status `200` o `204`.
   - `POST /posts/:id/like`: Da like a la publicación. Restricción: un solo like por usuario por post.
   - `DELETE /posts/:id/like`: Quita el like previamente asignado por ese usuario.

---

#### 🟢 SPRINT #3: Detalle de Post, Comentarios, Token JWT y Control de Sesión

##### Frontend (Angular):
1. **Vista Detallada de Publicación:**
   - Pantalla dedicada para visualizar la publicación en tamaño grande.
   - Caja de texto para agregar nuevos comentarios.
   - Listado de comentarios ordenados uno debajo de otro.
   - Paginación de comentarios con botón **"Cargar más"** (acumulativo, sin borrar los anteriores).
   - Edición de comentarios: el autor puede editar su propio comentario. Los modificados deben mostrar el distintivo **"Editado"**.
2. **Manejo de Sesión y Token:**
   - Guardar token JWT en `localStorage` o Cookies al iniciar sesión / registrarse.
   - **Splash / Pantalla de Carga:** Al entrar a la app, mostrar pantalla de loading con spinner mientras se valida el token contra `/auth/autorizar`.
     - Si es válido $\rightarrow$ redirige a `/publicaciones`.
     - Si es inválido/expirado $\rightarrow$ redirige a `/login`.
3. **Temporizador de Sesión (Regla de los 10/15 minutos):**
   - Token vence a los 15 minutos.
   - A los **10 minutos** de iniciada la sesión, mostrar un **modal de advertencia**: avisar que quedan 5 minutos y preguntar si desea extender la sesión.
   - Si acepta $\rightarrow$ invocar `/auth/refrescar` y reiniciar el contador.
4. **Interceptor HTTP:** Si cualquier petición devuelve código `401 Unauthorized`, limpiar sesión y redirigir inmediatamente a `/login`.

##### Backend (NestJS):
1. **Módulo de Comentarios (`CommentsController`):**
   - `POST /posts/:id/comments`: Agrega comentario vinculado al usuario emisor y fecha actual.
   - `PUT /comments/:id`: Edita el texto del comentario. Añade propiedad `modificado: true`. Solo permitido al autor.
   - `GET /posts/:id/comments`: Obtiene comentarios paginados ordenados por los más recientes primero.
2. **Módulo de Autenticación (`AuthModule`):**
   - JWT con payload: `id` (o `uuid`), `email`, `nombreUsuario`, `rol` (`usuario` / `administrador`).
   - Vencimiento estricto: `expiresIn: '15m'`.
   - `POST /auth/autorizar`: Valida firma y vencimiento del token recibido. Si falla $\rightarrow$ status `401`. Si es válido $\rightarrow$ devuelve datos del usuario.
   - `POST /auth/refrescar`: Valida token no expirado y emite uno nuevo con el mismo payload por otros 15 minutos.

---

#### 🟢 SPRINT #4: Perfil Administrador, Dashboard, PWA, Pipes y Directivas

##### Frontend (Angular):
1. **Capacidades de Administrador en el Feed:**
   - Si el usuario logueado tiene rol `administrador`, se habilitan botones para dar de baja cualquier publicación ajena.
   - La baja oculta tanto la publicación como todos sus comentarios asociados.
2. **Dashboard de Usuarios (`/dashboard/usuarios`):**
   - Protegido por Guard exclusivo para administradores.
   - Listado completo de usuarios registrados.
   - Formulario para crear nuevos usuarios con radio buttons para definir rol (`usuario` o `administrador`).
   - Botones para dar de baja lógica (deshabilitar) o alta lógica (habilitar) a usuarios.
   - Si un usuario deshabilitado intenta loguearse, el sistema debe bloquear el acceso y notificar con un modal claro.
3. **Dashboard de Estadísticas (`/dashboard/estadisticas`):**
   - Gráficos interactivos variados (Torta / Barras / Líneas, usando Chart.js u similar).
   - Selector de lapso / rango de fechas (fecha desde / hasta).
   - Métricas obligatorias:
     1. Cantidad de publicaciones por usuario en el lapso elegido.
     2. Cantidad de comentarios totales en el lapso elegido.
     3. Cantidad de comentarios por cada publicación en el lapso elegido.
4. **Requisitos de Arquitectura Frontend:**
   - **PWA (Progressive Web App):** Instalable, con `manifest.webmanifest`, service worker e iconos configurados.
   - **3 Pipes PROPIAS** (ej. formateo de fechas relativas, truncado de texto, sanitización o badge de rol).
   - **3 Directivas PROPIAS** (ej. directiva de permisos/roles `appHasRole`, directiva para placeholder de imagen rota `appImgFallback`, directiva de resaltado/estilo hover).

##### Backend (NestJS):
1. **Controlador de Usuarios (`UsersController`):**
   - Protegido con `RolesGuard` (solo token de administrador).
   - `GET /users`: Listado de todos los usuarios.
   - `POST /users`: Creación de usuario por parte del admin asignando rol.
   - `DELETE /users/:id`: Deshabilitar usuario (baja lógica).
   - `POST /users/:id/enable`: Habilitar usuario (alta lógica).
   - Lógica en login para rechazar con mensaje informativo a usuarios deshabilitados.
2. **Controlador de Estadísticas (`StatsController`):**
   - Endpoints `GET` que reciben parámetros de fecha (`from`, `to`) y realizan agregaciones en MongoDB para alimentar los gráficos. Validar token de administrador.

---

#### ⏸️ SPRINT #5: Recuperatorio — Perfiles Públicos, Scroll Infinito y Nuevas Métricas (EN PAUSA)

> [!NOTE]
> **Instancia Condicional (No evaluada en primera instancia):**
> Este sprint pertenece a la fecha de **Recuperatorio (Miércoles 2 de diciembre)**. No debe implementarse durante la primera instancia para evitar mezclar alcances o incurrir en faltas por adelantar código. Se abordará únicamente si la evaluación de los Sprints 1 a 4 lo requiere.

##### Frontend (Angular):
1. **Perfil de otros usuarios:**
   - Al hacer clic en el nombre o foto de cualquier usuario en el feed o comentarios, redirige a su perfil público.
   - Muestra sus datos y sus últimas 3 publicaciones.
   - Los administradores mantienen la posibilidad de dar de baja publicaciones desde esta pantalla.
2. **Scroll Infinito:**
   - Reemplazar la paginación tradicional del feed por scroll infinito (`cdk-virtual-scroll` o directiva de scroll infinito que detecte el fondo de pantalla y cargue más posts automáticamente).
3. **Nuevos Gráficos en Dashboard de Estadísticas:**
   - Cantidad de ingresos (`login`) por usuario.
   - Cantidad de visitas a mi perfil (por parte de terceros).
   - Cantidad de "Me Gusta" otorgados por día.

##### Backend (NestJS):
- Registrar fecha y usuario en cada login.
- Registrar visitas a perfil excluyendo cuando el dueño visita su propio perfil.
- Endpoints de agregación para estas 3 nuevas métricas.

---

#### ⏸️ SPRINT #6: Fecha de Final — Guardados, Compartir y Filtros Avanzados (EN PAUSA)

> [!NOTE]
> **Instancia Condicional (Examen Final):**
> Este sprint solo entra en juego en caso de tener que presentarse a rendir el **Examen Final** de la asignatura. Queda en pausa durante toda la cursada regular.

##### Frontend (Angular):
1. **Publicaciones Guardadas:**
   - Botón en cada post para "Guardar" / "Quitar de guardados" con indicador visual de estado.
   - Pantalla `/guardados` para ver e interactuar con las publicaciones almacenadas.
2. **Compartir Publicaciones:**
   - Botón "Compartir" en cada post que abre un modal para seleccionar el usuario destinatario.
   - Pantalla `/compartidos` para ver las publicaciones que otros usuarios compartieron conmigo, indicando quién la compartió.
3. **Nuevos Criterios de Ordenamiento en el Feed:**
   - Ordenar por "Cantidad de veces guardada".
   - Ordenar por "Cantidad de veces compartida".

##### Backend (NestJS):
- `POST /posts/:id/save`: Guarda publicación en la lista del usuario.
- `POST /posts/:id/unsave`: Quita de la lista de guardados.
- `POST /posts/:id/share`: Registra el envío de un post hacia otro usuario (`destinatarioId`).
- `GET /posts/shared`: Lista publicaciones compartidas con el usuario que hace la petición.
- Actualizar lógica del query de ordenamiento del feed.

---

### 6. Pautas Obligatorias de UX/UI y Buenas Prácticas

1. **Diseño Uniforme y Cuidado:**
   - No usar estilos por defecto del navegador ni HTML en bruto.
   - Paleta de colores consistente, tipografía legible y diseño responsive (desktop y mobile).
2. **Feedback al Usuario:**
   - **Prohibido el uso de `window.alert()`**.
   - Toda notificación, confirmación (ej. al borrar) y aviso debe implementarse con **Modales propios o librerías elegantes** (SweetAlert2, Angular Material Dialog, Toasts/Snackbars).
3. **Consistencia de Respuestas de API:**
   - `200 OK`: Peticiones exitosas generales.
   - `201 Created`: Recursos creados (registro, post, comentario).
   - `400 Bad Request`: Datos incompletos o errores de validación.
   - `401 Unauthorized`: Token ausente, inválido, expirado o credenciales erróneas.
   - `403 Forbidden`: Usuario intentando acceder a una función reservada a administradores.
   - `404 Not Found`: Recurso no encontrado.
   - **Bajo ninguna circunstancia devolver status 200 en caso de error**.

---

### 7. Checklist Pre-Entrega de Sprints

Antes de solicitar la evaluación de cualquier sprint, verificar:

- [ ] Repositorio privado en GitHub con el nombre `NOMBRE-APELLIDO-TP2-PROG4-2026-C2`.
- [ ] Invitados como colaboradores `rgplazas` y `ManuQuintanaFra`.
- [ ] Código desarrollado en su rama correspondiente (`rama-sprint-X`).
- [ ] Pull Request abierto hacia `main` con el título del sprint correspondiente.
- [ ] No contiene código de sprints futuros.
- [ ] Deploy web funcionando tanto en Frontend como en Backend.
- [ ] Enlace al deploy y resumen documentados en el `README.md`.
- [ ] Contraseñas encriptadas en la base de datos (verificado en MongoDB).
- [ ] Favicon propio visible en la pestaña del navegador.
- [ ] Cero llamadas a `alert()` en todo el código fuente.
- [ ] Códigos de estado HTTP correctos para éxito y error en todos los endpoints evaluados.
- [ ] Validaciones de token y expiración de 15 minutos en regla.

