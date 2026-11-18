# Tastor — Red Social
**Materia:** Programación IV (4° Cuatrimestre) — UTN Avellaneda  
**Evaluación:** Trabajo Práctico #2 / Segundo Parcial  
**Alumno:** Nicolas Rumie Vittar  
**Repositorio:** `Nicolas-Rumie-Vittar-TP2-PROG4-2026-C2`  
**Colaboradores docentes:** `rgplazas`, `ManuQuintanaFra`  

---

## 🌐 Enlaces de Deploy

- **Frontend (Angular):** [https://nicolas-rumie-vittar-tp-2-prog-4-20.vercel.app/](https://nicolas-rumie-vittar-tp-2-prog-4-20.vercel.app/)
- **Backend (NestJS):** [https://tastor-backend.onrender.com/api](https://tastor-backend.onrender.com/api)

---

## 🛠️ Tecnologías Utilizadas

- **Frontend:** Angular 22, TypeScript, Tailwind CSS, SCSS, HTML5.
- **Backend:** NestJS, TypeScript, Express, Mongoose, Bcrypt, Multer, Cloudinary.
- **Base de Datos:** MongoDB Atlas.
- **Control de Versiones:** Git & GitHub (flujo de ramas por sprint con Pull Requests).

---

## 📁 Estructura del Repositorio

```text
tastor/
├── docs/                 # Documentación y especificación de requerimientos (SRS)
│   └── design/           # Sistema de diseño, tokens y showroom interactivo
├── frontend/             # Aplicación Frontend en Angular 22 + Tailwind CSS
│   └── src/app/
│       ├── core/         # Servicios singleton (AuthService, PostsService, ModalService)
│       ├── shared/       # Componentes reutilizables (post-card, modal, navbar) y modelos
│       └── pages/        # Vistas (Login, Registro, Publicaciones, Mi Perfil)
└── backend/              # API REST en NestJS
    └── src/
        ├── auth/         # Autenticación, registro con avatar obligatorio y login
        ├── users/        # Esquema y persistencia de usuarios
        ├── posts/        # Publicaciones, paginación (offset/limit), orden, likes y baja lógica
        └── cloudinary/   # Almacenamiento de avatares e imágenes de publicaciones en la nube
```

---

## 🚀 Resumen por Sprint

### Sprint #1 — Cimientos, Autenticación y Perfil (✓ Completado)
- Configuración de proyectos Frontend (Angular 22 + Tailwind CSS) y Backend (NestJS + MongoDB Atlas).
- Sistema de diseño propio con relieve táctil, degradados dorados, fondo con patrón repetible (`bg-pattern.svg`) y mascota propia (*Tastor el Vikingo*).
- Módulo de Autenticación completo con encriptación de contraseñas mediante Bcrypt, validación de fecha de nacimiento no futura, rol forzado a `usuario` en el registro público y carga obligatoria de foto de perfil (Multer + Cloudinary).
- Pantallas funcionales con validaciones reactivas y 0 alerts:
  - **Registro:** Formulario con foto de perfil obligatoria y vista previa instantánea, datos personales y biografía.
  - **Login:** Autenticación por correo o usuario con control de credenciales.
  - **Publicaciones:** Muro principal navegable.
  - **Mi Perfil:** Datos personales, avatar y rol del usuario autenticado.
  - **Modal UI:** Sistema propio de alertas y confirmaciones (cero `window.alert()`).
- Deploys activos en la nube: Vercel (Frontend) y Render (Backend).

### Sprint #2 — Feed de Publicaciones, Paginación, Likes y Gestión de Perfil (✓ Completado)
- **Frontend (Angular):**
  - **Feed de Publicaciones (`/publicaciones`):**
    - Creador de publicaciones con título, descripción e imagen adjunta opcional con previsualización instantánea.
    - Listado ordenado por **Fecha** (`Más recientes`) de forma predeterminada y selector para ordenar por **Cantidad de Me Gusta** (`Más populares`).
    - Paginación tradicional enviando parámetros `offset` y `limit` al backend, dentro de un contenedor con scroll independiente.
  - **Componente Modular Reutilizable (`<app-post-card>`):**
    - Renderiza cada publicación tanto en el muro principal como en la vista de perfil.
    - Botón interactivo para **dar y quitar "Me Gusta"** en tiempo real con actualización del contador.
    - Botón para **eliminar publicación** (baja lógica) con modal de confirmación propio, habilitado para el creador de la publicación o un administrador.
  - **Mi Perfil (`/perfil`):**
    - Muestra todos los datos personales del usuario autenticado, su foto de perfil y sus **últimas 3 publicaciones** activas.
- **Backend (NestJS — `PostsController` / `PostsService`):**
  - `POST /api/posts`: Alta de publicación vinculada al usuario (`titulo`, `descripcion`, `urlImagen` opcional subida a Cloudinary con Multer).
  - `GET /api/posts`: Listado de publicaciones activas (`bajaLogica: false`) con soporte de parámetros `sort` (`fecha` o `likes`), filtro por usuario (`userId` / `usuario`) y paginación mediante `offset` y `limit`.
  - `DELETE /api/posts/:id`: Baja lógica (`bajaLogica: true`) autorizada únicamente para el creador de la publicación o un usuario con rol `administrador`.
  - `POST /api/posts/:id/like`: Registra un "Me Gusta" validando que un usuario solo pueda dar un único like por publicación.
  - `DELETE /api/posts/:id/like`: Elimina el "Me Gusta" validando que el usuario lo haya realizado previamente.
