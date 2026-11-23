# 🗺️ Procedimiento y Hoja de Ruta — Sprint #4: Panel Administrador, Dashboard de Estadísticas, PWA, Pipes y Directivas

**Materia:** Programación IV — UTN Avellaneda (2026 C2)  
**Proyecto:** Tastor (Red Social)  
**Instancia:** Evaluación Regular — Sprint #4 (Rama: `rama-sprint-4`)  
**Alumno:** Nicolas Rumie Vittar  

---

## 📌 Contexto y Reglas de la Cátedra para el Sprint #4

1. **Cierre de la Primera Instancia Regular (Promoción Directa):**
   - El **Sprint #4** es la última entrega de la cursada regular. Su aprobación completa garantiza la regularidad y habilita la promoción directa de la materia.
   - **Regla anti-desaprobación:** No adelantar código de instancias posteriores (Sprint #5 Recuperatorio o Sprint #6 Examen Final).
2. **Alcance Exclusivo del Sprint #4:**
   - **SÍ incluye:**
     1. Rol Administrador con capacidades completas de moderación (baja lógica de cualquier publicación ajena y baja en cascada de sus comentarios asociados).
     2. Dashboard de Gestión de Usuarios (`/dashboard/usuarios`) exclusivo para administradores, con listado, creación de usuarios con rol (`usuario` / `administrador`), baja y alta lógica.
     3. Bloqueo de login a usuarios inactivos con mensaje descriptivo y sin uso de `alert()`.
     4. Dashboard de Estadísticas (`/dashboard/estadisticas`) con selector de rango de fechas y 3 gráficos interactivos (Chart.js) alimentados por agregaciones en MongoDB.
     5. 3 Pipes personalizadas propias en Angular.
     6. 3 Directivas personalizadas propias en Angular.
     7. Conversión a Progressive Web App (PWA) instalable (manifest, service worker e iconos).
   - **NO incluye (Sprint #5 / #6):**
     - Perfiles públicos de terceros al hacer clic en sus nombres.
     - Scroll infinito (`cdk-virtual-scroll`).
     - Publicaciones guardadas o compartidas.
     - Métricas de visitas a perfil o ingresos por usuario.

---

## 🧭 Diagrama de Flujo General del Sprint #4

```mermaid
flowchart TD
    subgraph FASE_1["Fase 1: Backend — Seguridad RBAC y Gestión de Usuarios"]
        P1A["1.1 Decorador @Roles() y RolesGuard"]
        P1B["1.2 UsersController: GET /users (Listar todos los usuarios)"]
        P1C["1.3 UsersController: POST /users (Crear usuario con rol)"]
        P1D["1.4 UsersController: DELETE /users/:id (Baja lógica) y POST /users/:id/enable (Alta lógica)"]
        P1E["1.5 PostsService: Baja en cascada (desactivar post + comentarios asociados)"]
        P1F["1.6 AuthService: Rechazo con 401 a usuarios con activo = false"]
    end

    subgraph FASE_2["Fase 2: Backend — Módulo de Estadísticas y Agregaciones"]
        P2A["2.1 Crear StatsModule, StatsController y StatsService"]
        P2B["2.2 GET /stats/posts-by-user (Agregación $match + $group + $lookup)"]
        P2C["2.3 GET /stats/comments-total (Conteo total en rango)"]
        P2D["2.4 GET /stats/comments-by-post (Agregación $match + $group + $lookup)"]
    end

    subgraph FASE_3["Fase 3: Frontend — 3 Pipes y 3 Directivas Propias"]
        P3A["3.1 Pipe: TimeAgoPipe (formato relativo en español)"]
        P3B["3.2 Pipe: TruncatePipe (recorte de texto con elipsis)"]
        P3C["3.3 Pipe: RoleBadgePipe (icono y estilo por rol)"]
        P3D["3.4 Directiva: HasRoleDirective (*appHasRole='['administrador']')"]
        P3E["3.5 Directiva: ImgFallbackDirective (appImgFallback)"]
        P3F["3.6 Directiva: CardHoverDirective (appCardHover)"]
    end

    subgraph FASE_4["Fase 4: Frontend — Dashboards de Administración"]
        P4A["4.1 AdminGuard (canActivate) y enlace en Navbar"]
        P4B["4.2 DashboardUsuariosComponent (/dashboard/usuarios)"]
        P4C["4.3 Formulario de creación con radio buttons (rol)"]
        P4D["4.4 Toggle de alta/baja lógica de usuarios vía modal"]
        P4E["4.5 DashboardEstadisticasComponent (/dashboard/estadisticas)"]
        P4F["4.6 Integración Chart.js: Gráficos de Barras, KPI y Torta"]
    end

    subgraph FASE_5["Fase 5: Frontend — Progressive Web App (PWA)"]
        P5A["5.1 manifest.webmanifest configurado"]
        P5B["5.2 Service Worker para cache de assets"]
        P5C["5.3 Iconos PWA y meta-tags en index.html"]
    end

    subgraph FASE_6["Fase 6: Verificación y Despliegue"]
        P6A["6.1 Build backend y frontend (0 errores)"]
        P6C["6.2 Checklist anti-desaprobación"]
        P6D["6.3 Commit, Push y Pull Request hacia deploy"]
    end

    FASE_1 --> FASE_2
    FASE_2 --> FASE_3
    FASE_3 --> FASE_4
    FASE_4 --> FASE_5
    FASE_5 --> FASE_6
```

---

## 🛠️ Detalle Paso a Paso de Cada Fase

---

### 🟢 FASE 1: Backend — Seguridad RBAC y Gestión de Usuarios

#### ¿Qué es y por qué se hace?
El control de acceso basado en roles (*Role-Based Access Control* - RBAC) garantiza que únicamente los usuarios autenticados cuyo JWT contenga `rol: 'administrador'` puedan acceder a la administración del sistema.

#### Tareas Técnicas:
1. **Decorador `@Roles()` y `RolesGuard` (`backend/src/auth/`):**
   - Crear el decorador personalizado `@Roles(...roles: string[])` utilizando `SetMetadata('roles', roles)`.
   - Implementar `RolesGuard` implementando `CanActivate`:
     - Obtiene los roles requeridos con `this.reflector.getAllAndOverride<string[]>('roles', [context.getHandler(), context.getClass()])`.
     - Si no se definieron roles, permite el paso (`true`).
     - Extrae el usuario de `req.user` (inyectado previamente por `JwtAuthGuard`).
     - Valida si `user.rol` coincide con alguno de los roles requeridos. Si no coincide, lanza `ForbiddenException('Acceso restringido a administradores')`.
2. **Endpoints en `UsersController` (`backend/src/users/users.controller.ts`):**
   - `@UseGuards(JwtAuthGuard, RolesGuard)`
   - `@Roles('administrador')`
   - `GET /users`: Retorna todos los usuarios registrados con `_id, nombre, apellido, correo, nombreUsuario, fotoUrl, rol, activo, createdAt`.
   - `POST /users`: Recibe `CreateUserAdminDto` (nombre, apellido, correo, nombreUsuario, password, fechaNacimiento, rol: `'usuario'` | `'administrador'`). Hashea contraseña con `bcrypt`, valida unicidad y crea el documento.
   - `DELETE /users/:id`: Ejecuta baja lógica actualizando `activo: false`.
   - `POST /users/:id/enable`: Ejecuta alta lógica actualizando `activo: true`.
3. **Baja en Cascada de Posts y Comentarios (`backend/src/posts/posts.service.ts`):**
   - Al marcar una publicación con `activo: false`, invocar:
     ```typescript
     await this.commentModel.updateMany({ postId: id }, { activo: false });
     ```
   - De esta forma, ni el post ni sus comentarios quedan visibles en los feeds y listados.
4. **Validación en Login:**
   - `auth.service.ts` ya valida `if (!user.activo)`. Se asegura respuesta HTTP `401 Unauthorized` con mensaje: `"Tu cuenta ha sido deshabilitada. Contacta al administrador."`.

---

### 🟢 FASE 2: Backend — Módulo de Estadísticas y Agregaciones

#### ¿Qué es y por qué se hace?
El requerimiento de analítica exige procesar volúmenes de datos con agregaciones nativas en MongoDB (`aggregate`) filtrando por un rango dinámico de fechas (`from` y `to`).

#### Tareas Técnicas:
1. **Crear `StatsModule`, `StatsController` y `StatsService` (`backend/src/stats/`):**
   - Registrar en `app.module.ts`.
   - Proteger todas las rutas con `@UseGuards(JwtAuthGuard, RolesGuard)` y `@Roles('administrador')`.
2. **Endpoint 1: Publicaciones por Usuario (`GET /stats/posts-by-user`):**
   - Parámetros query: `from` y `to` (fechas en formato `YYYY-MM-DD`).
   - Pipeline de agregación en `Post`:
     ```typescript
     [
       {
         $match: {
           createdAt: { $gte: new Date(from), $lte: new Date(to) },
           activo: true,
         },
       },
       {
         $group: {
           _id: '$userId',
           totalPosts: { $sum: 1 },
         },
       },
       {
         $lookup: {
           from: 'users',
           localField: '_id',
           foreignField: '_id',
           as: 'user',
         },
       },
       { $unwind: '$user' },
       {
         $project: {
           userId: '$_id',
           nombreUsuario: '$user.nombreUsuario',
           nombreCompleto: { $concat: ['$user.nombre', ' ', '$user.apellido'] },
           total: '$totalPosts',
         },
       },
       { $sort: { total: -1 } },
     ]
     ```
3. **Endpoint 2: Comentarios Totales en el Rango (`GET /stats/comments-total`):**
   - Conteo de documentos en `Comment` con `createdAt: { $gte: from, $lte: to }` y `activo: true`.
4. **Endpoint 3: Comentarios por Publicación (`GET /stats/comments-by-post`):**
   - Pipeline en `Comment`:
     ```typescript
     [
       {
         $match: {
           createdAt: { $gte: new Date(from), $lte: new Date(to) },
           activo: true,
         },
       },
       {
         $group: {
           _id: '$postId',
           totalComments: { $sum: 1 },
         },
       },
       {
         $lookup: {
           from: 'posts',
           localField: '_id',
           foreignField: '_id',
           as: 'post',
         },
       },
       { $unwind: '$post' },
       {
         $project: {
           postId: '$_id',
           titulo: '$post.titulo',
           total: '$totalComments',
         },
       },
       { $sort: { total: -1 } },
       { $limit: 10 },
     ]
     ```

---

### 🟢 FASE 3: Frontend — 3 Pipes y 3 Directivas Propias

#### ¿Qué es y por qué se hace?
La cátedra exige expresamente que el alumno demuestre dominio en la creación de componentes modulares y reutilizables de Angular mediante Pipes y Directivas propias (no librerías externas para estas utilidades).

#### 1. Tres Pipes Personalizadas:
1. **`TimeAgoPipe` (`frontend/src/app/shared/pipes/time-ago.pipe.ts`):**
   - Transforma fechas ISO a tiempo transcurrido en español ("hace unos momentos", "hace 15 minutos", "hace 2 horas", "ayer a las ...", "hace X días").
   - Uso: `{{ post.createdAt | timeAgo }}`.
2. **`TruncatePipe` (`frontend/src/app/shared/pipes/truncate.pipe.ts`):**
   - Recorta textos largos con un límite configurable y sufijo `...` sin cortar palabras a la mitad.
   - Uso: `{{ post.descripcion | truncate:100:'...' }}`.
3. **`RoleBadgePipe` (`frontend/src/app/shared/pipes/role-badge.pipe.ts`):**
   - Formatea el texto del rol (`administrador` $\rightarrow$ `"🛡️ Administrador"`, `usuario` $\rightarrow$ `"👤 Usuario"`).
   - Uso: `{{ user.rol | roleBadge }}`.

#### 2. Tres Directivas Personalizadas:
1. **`HasRoleDirective` (`frontend/src/app/shared/directives/has-role.directive.ts`):**
   - Directiva estructural (`*appHasRole="['administrador']"`).
   - Inyecta `TemplateRef`, `ViewContainerRef` y `AuthService`.
   - Evalúa en tiempo real si el usuario tiene el rol necesario. Si no lo tiene, limpia el contenedor del DOM.
2. **`ImgFallbackDirective` (`frontend/src/app/shared/directives/img-fallback.directive.ts`):**
   - Directiva de atributo (`appImgFallback`).
   - Escucha `@HostListener('error')` en el elemento `<img>` y reemplaza automáticamente la URL rota por un avatar por defecto de Tastor.
3. **`CardHoverDirective` (`frontend/src/app/shared/directives/card-hover.directive.ts`):**
   - Directiva de atributo (`appCardHover`).
   - Escucha `mouseenter` y `mouseleave` y aplica dinámicamente estilos de elevación (`translateY(-4px)`), sombra difusa y resplandor dorado vikingo.

---

### 🟢 FASE 4: Frontend — Dashboards de Administración y Gráficos

#### Tareas Técnicas:
1. **`AdminGuard` (`frontend/src/app/core/guards/admin.guard.ts`):**
   - `canActivate` funcional.
   - Verifica que el usuario esté logueado y que `user.rol === 'administrador'`.
   - Si no cumple, redirige a `/publicaciones` y muestra aviso con `ModalService`.
2. **Actualización de `NavbarComponent`:**
   - Botón o menú desplegable con opciones *"Panel de Usuarios"* y *"Estadísticas"*, condicionado con `*appHasRole="['administrador']"`.
3. **Página: Dashboard de Usuarios (`/dashboard/usuarios`):**
   - Tabla estilizada con lista de usuarios (Avatar con `appImgFallback`, Nombre, Correo, Rol con `roleBadge`, Estado activo/inactivo).
   - Botón *"Nuevo Usuario"* que despliega formulario con radio buttons para seleccionar el rol.
   - Botón *"Deshabilitar"* / *"Habilitar"* con confirmación previa vía `ModalService.confirm()`.
4. **Página: Dashboard de Estadísticas (`/dashboard/estadisticas`):**
   - Instalar `chart.js` (`npm --prefix frontend install chart.js`).
   - Controles de selección de rango de fechas: fecha desde (`from`) y fecha hasta (`to`), con botones de acceso rápido (*"Últimos 7 días"*, *"Último mes"*, *"Todo"*).
   - **Gráfico 1 (Barras):** Publicaciones por usuario.
   - **Gráfico 2 (KPI + Líneas):** Total de comentarios y evolución.
   - **Gráfico 3 (Torta / Donut):** Distribución de comentarios por publicación.

---

### 🟢 FASE 5: Frontend — Progressive Web App (PWA)

#### ¿Qué es y por qué se hace?
Una PWA permite que Tastor sea instalable como aplicación nativa en dispositivos móviles (Android/iOS) y sistemas de escritorio (Windows/Mac/Linux), funcionando con cache de assets y manifest web.

#### Tareas Técnicas:
1. **`manifest.webmanifest` (`frontend/public/manifest.webmanifest`):**
   - `name`: "Tastor — Red Social Vikinga"
   - `short_name`: "Tastor"
   - `start_url`: "/"
   - `display`: "standalone"
   - `background_color`: "#0f172a"
   - `theme_color`: "#0f172a"
   - `icons`: Iconos en 192x192 y 512x512 maskable y standard.
2. **Service Worker (`frontend/public/sw.js`):**
   - Cache de recursos estáticos críticos (HTML, CSS, JS, SVGs, favicon).
   - Estrategia *Network-first with cache fallback* para navegación y *Cache-first* para assets estáticos.
3. **Registro en `index.html` / `app.config.ts`:**
   - Link al manifest: `<link rel="manifest" href="/manifest.webmanifest">`.
   - Meta tags para `apple-mobile-web-app-capable` y `theme-color`.
   - Registro del service worker si `'serviceWorker' in navigator`.

---

### 🟢 FASE 6: Verificación, Builds y Despliegue

1. **Compilación estricta:**
   ```bash
   npm --prefix backend run build
   npm --prefix frontend run build
   ```
2. **Revisión del Checklist Anti-Desaprobación:**
   - [x] Repositorio privado con docentes invitados (`rgplazas`, `ManuQuintanaFra`).
   - [x] Sin adelanto de Sprint 5 (sin perfiles de terceros, sin scroll infinito).
   - [x] Cero llamadas a `window.alert()`.
   - [x] Códigos HTTP correctos (`200`, `201`, `400`, `401`, `403`).
   - [x] Expiración de JWT en 15m con refresco.
   - [x] Deploy web funcional.
3. **Git y Pull Request:**
   - Commits descriptivos en `rama-sprint-4`.
   - Push a `origin/rama-sprint-4`.
   - Creación de Pull Request hacia `deploy` (o `main`).
