# Tastor — Red Social
**Materia:** Programación IV (4° Cuatrimestre) — UTN Avellaneda  
**Evaluación:** Trabajo Práctico #2 / Segundo Parcial  
**Alumno:** Nicolas Rumie Vittar  
**Repositorio:** `Nicolas-Rumie-Vittar-TP2-PROG4-2026-C2`  
**Colaboradores docentes:** `rgplazas`, `ManuQuintanaFra`  

---

## 🌐 Enlaces de Deploy

- **Frontend (Angular):** [https://nicolas-rumie-vittar-tp-2-prog-4-2026-c2-git-develop-niko-c55f.vercel.app/](https://nicolas-rumie-vittar-tp-2-prog-4-2026-c2-git-develop-niko-c55f.vercel.app/)
- **Backend (NestJS):** [https://tastor-backend.onrender.com/api](https://tastor-backend.onrender.com/api)

---

## 🛠️ Tecnologías Utilizadas

- **Frontend:** Angular, TypeScript, SCSS, HTML5, PWA, Chart.js.
- **Backend:** NestJS, TypeScript, Express, Mongoose, Passport, JWT, Bcrypt.
- **Base de Datos:** MongoDB.
- **Control de Versiones:** Git & GitHub (flujo de ramas por sprint con Pull Requests).

---

## 📁 Estructura del Repositorio

```text
tastor/
├── docs/                 # Documentación y especificación de requerimientos (SRS)
├── frontend/             # Aplicación Frontend en Angular
│   └── src/app/
│       ├── core/         # Guards, interceptores y servicios singleton
│       ├── shared/       # Componentes comunes, pipes, directivas y modelos
│       └── pages/        # Vistas (Login, Registro, Feed, Mi Perfil, Dashboard)
└── backend/              # API REST en NestJS
    └── src/
        ├── auth/         # Autenticación, JWT, registro y login
        ├── users/        # Gestión y administración de usuarios
        ├── posts/        # Publicaciones y me gusta
        ├── comments/     # Comentarios
        ├── stats/        # Métricas y estadísticas
        └── common/       # Decoradores, filtros y guards compartidos
```

---

## 🚀 Resumen por Sprint

### Sprint #1 — Cimientos, Autenticación y Perfil (En progreso)
- Configuración de proyectos Frontend (Angular) y Backend (NestJS).
- Módulo de Autenticación con contraseñas encriptadas mediante Bcrypt y carga de foto de perfil.
- Pantallas iniciales: Registro, Login, Feed y Mi Perfil con navegación y Favicon propio.
- Deploy activo de la base del sistema.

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

