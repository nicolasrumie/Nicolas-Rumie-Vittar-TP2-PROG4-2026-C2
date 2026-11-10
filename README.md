# Tastor — Red Social
**Materia:** Programación IV (4° Cuatrimestre) — UTN Avellaneda  
**Evaluación:** Trabajo Práctico #2 / Segundo Parcial  
**Alumno:** Nicolas Rumie Vittar  
**Repositorio:** `Nicolas-Rumie-Vittar-TP2-PROG4-2026-C2`  
**Colaboradores docentes:** `rgplazas`, `ManuQuintanaFra`  

---

## 🌐 Enlaces de Deploy

- **Frontend (Angular):** [https://nicolas-rumie-vittar-tp-2-prog-4-2026-c2-niko-c55f.vercel.app/](https://nicolas-rumie-vittar-tp-2-prog-4-2026-c2-niko-c55f.vercel.app/)
  - *Mirror / Preview Branch:* [https://nicolas-rumie-vittar-tp-2-prog-4-2026-c2-git-develop-niko-c55f.vercel.app/](https://nicolas-rumie-vittar-tp-2-prog-4-2026-c2-git-develop-niko-c55f.vercel.app/)
- **Backend (NestJS):** [https://tastor-backend.onrender.com/api](https://tastor-backend.onrender.com/api)

---

## 🛠️ Tecnologías Utilizadas

- **Frontend:** Angular 22, TypeScript, Tailwind CSS, SCSS, HTML5, PWA, Chart.js.
- **Backend:** NestJS, TypeScript, Express, Mongoose, Passport, JWT, Bcrypt.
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
│       ├── core/         # Guards, interceptores y servicios singleton
│       ├── shared/       # Componentes comunes, modal personalizado, navbar y modelos
│       └── pages/        # Vistas (Login, Registro, Publicaciones, Mi Perfil)
└── backend/              # API REST en NestJS
    └── src/
        ├── auth/         # Autenticación, JWT, registro con avatar y login
        ├── users/        # Gestión y administración de usuarios
        ├── posts/        # Publicaciones y me gusta (esqueleto para Sprint 2)
        ├── comments/     # Comentarios
        ├── stats/        # Métricas y estadísticas
        └── common/       # Decoradores, filtros y guards compartidos
```

---

## 🚀 Resumen por Sprint

### Sprint #1 — Cimientos, Autenticación y Perfil (✓ Completado)
- Configuración de proyectos Frontend (Angular 22 + Tailwind CSS) y Backend (NestJS + MongoDB Atlas).
- Sistema de diseño propio "Soft Dark & Velvet Gold" con relieve táctil, degradados dorados y tarjetas carbón.
- Módulo de Autenticación completo con encriptación de contraseñas mediante Bcrypt y carga de foto de perfil (Multer).
- Pantallas funcionales con validaciones reactivas y 0 alerts:
  - **Registro:** Formulario organizado en 3 grillas (Foto de perfil con preview, Datos personales y Bio con confirmación).
  - **Login:** Autenticación por correo o usuario con control de credenciales.
  - **Publicaciones:** Feed base navegable con roadmap.
  - **Mi Perfil:** Identidad, badges de rol (Usuario / Admin) y metadatos.
  - **Modal UI:** Sistema propio de alertas y confirmaciones (cero `window.alert()`).
- Deploys activos en la nube: Vercel (Frontend) y Render (Backend).

### Sprint #2 — Feed de Publicaciones y Reacciones (Próximamente)
- Publicaciones con paginación y ordenamiento por fecha o likes.
- Componente modular de post, dar/quitar "Me Gusta" y baja lógica de publicaciones propias.
- Vista de Mi Perfil con últimas 3 publicaciones y sus comentarios.

### Sprint #3 — Comentarios y Ciclo de Vida de Sesión (Próximamente)
- Vista detallada de publicación con comentarios paginados ("Cargar más").
- Edición de comentarios propios con indicador "Editado".
- Control de sesión: Token JWT con vencimiento de 15 min y modal de renovación a los 10 min.
- Pantalla de carga (Splash) con validación de token.

### Sprint #4 — Panel Administrador, Métricas y PWA (Próximamente)
- Dashboard de administración de usuarios (altas y bajas lógicas, asignación de roles).
- Dashboard de estadísticas con gráficos interactivos y filtro de fechas.
- Implementación de PWA, 3 pipes y 3 directivas propias.

