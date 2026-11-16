# Tastor — Red Social
**Materia:** Programación IV (4° Cuatrimestre) — UTN Avellaneda  
**Evaluación:** Trabajo Práctico #2 / Segundo Parcial  
**Alumno:** Nicolas Rumie Vittar  
**Repositorio:** `Nicolas-Rumie-Vittar-TP2-PROG4-2026-C2`  
**Colaboradores docentes:** `rgplazas`, `ManuQuintanaFra`  

---

## 🌐 Enlaces de Deploy

- **Frontend (Angular):** [https://nicolas-rumie-vittar-tp-2-prog-4-2026-c2.vercel.app/](https://nicolas-rumie-vittar-tp-2-prog-4-2026-c2.vercel.app/)
  - *URL alternativa Vercel:* [https://nicolas-rumie-vittar-tp-2-prog-4-2026-c2-niko-c55f.vercel.app/](https://nicolas-rumie-vittar-tp-2-prog-4-2026-c2-niko-c55f.vercel.app/)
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
│       ├── core/         # Servicios singleton de datos y estado
│       ├── shared/       # Componentes reutilizables (post-card, modal, navbar) y modelos
│       └── pages/        # Vistas (Login, Registro, Publicaciones, Mi Perfil)
└── backend/              # API REST en NestJS
    └── src/
        ├── auth/         # Autenticación, registro con avatar y login
        ├── users/        # Esquema y persistencia de usuarios
        ├── posts/        # Publicaciones, paginación, ordenamiento, likes y baja lógica
        └── cloudinary/   # Almacenamiento de imágenes en la nube
```

---

## 🚀 Resumen por Sprint

### Sprint #1 — Cimientos, Autenticación y Perfil (✓ Completado)
- Configuración de proyectos Frontend (Angular 22 + Tailwind CSS) y Backend (NestJS + MongoDB Atlas).
- Módulo de Autenticación con encriptación de contraseñas mediante Bcrypt, validación de fecha de nacimiento no futura y carga obligatoria de foto de perfil (Multer + Cloudinary).
- Registro público con asignación estricta de rol `usuario`.
- Pantallas funcionales con validaciones reactivas y modales personalizados (cero `window.alert()`).

### Sprint #2 — Feed de Publicaciones, Paginación, Likes y Mi Perfil (✓ Completado)
- Alta de publicaciones con título, descripción e imagen opcional.
- Feed paginado con ordenamiento por **Fecha** (por defecto) o por **Cantidad de Me Gusta** (`likes`).
- Componente modular reutilizable `<app-post-card>` con botón interactivo para dar/quitar "Me Gusta" en tiempo real y baja lógica de publicaciones.
- Vista **Mi Perfil** con todos los datos personales del usuario autenticado y sus últimas 3 publicaciones.
