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
│       ├── core/         # Servicios singleton de autenticación y modales
│       ├── shared/       # Componentes comunes, modal personalizado, navbar y modelos
│       └── pages/        # Vistas (Login, Registro, Publicaciones, Mi Perfil)
└── backend/              # API REST en NestJS
    └── src/
        ├── auth/         # Autenticación, registro con avatar y login
        ├── users/        # Esquema y persistencia de usuarios
        ├── posts/        # Esqueleto inicial de publicaciones
        └── cloudinary/   # Almacenamiento de imágenes en la nube
```

---

## 🚀 Resumen por Sprint

### Sprint #1 — Cimientos, Autenticación y Perfil (✓ Completado)
- Configuración de proyectos Frontend (Angular 22 + Tailwind CSS) y Backend (NestJS + MongoDB Atlas).
- Sistema de diseño propio con relieve táctil, degradados dorados y tarjetas carbón.
- Módulo de Autenticación completo con encriptación de contraseñas mediante Bcrypt, validación de fecha de nacimiento no futura, rol `usuario` y carga obligatoria de foto de perfil (Multer + Cloudinary).
- Pantallas funcionales con validaciones reactivas y 0 alerts:
  - **Registro:** Formulario con foto de perfil obligatoria y vista previa, datos personales y biografía.
  - **Login:** Autenticación por correo o usuario con control de credenciales.
  - **Publicaciones:** Pantalla base navegable.
  - **Mi Perfil:** Datos personales, avatar y rol del usuario autenticado.
  - **Modal UI:** Sistema propio de alertas y confirmaciones (cero `window.alert()`).
- Deploys activos en la nube: Vercel (Frontend) y Render (Backend).
