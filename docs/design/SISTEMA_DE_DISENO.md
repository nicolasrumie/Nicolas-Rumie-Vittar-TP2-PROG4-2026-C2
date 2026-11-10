# Sistema de Diseño y Guía de Estilos — Tastor
## Identidad Visual: "Soft Dark & Velvet Gold" (Amarillo, Negro y Gris Oscuro)

---

### 1. Filosofía Visual y Concepto de Experiencia (UX/UI)

El rediseño de **Tastor** busca transmitir la sensación de una red social moderna, atractiva y de alta gama (*premium dark mode*). La combinación de **Negro profundo**, **Gris carbón suave** y acentos en **Amarillo dorado/ámbar cálido** ofrece un contraste elegante que no cansa la vista y destaca de forma inmediata las acciones clave.

#### Principios Clave:
- **Dinámica "Soft" (Suavidad):**
  - Bordes redondeados generosos (`14px` a `24px` y botones en formato *pill* de `9999px`).
  - Sombras difusas y resplandores suaves (*glow* amarillo) en lugar de líneas duras o contrastes agresivos.
  - Micro-interacciones con curvas de aceleración elásticas y naturales (`cubic-bezier(0.16, 1, 0.3, 1)`).
  - Superficies con efecto de cristal esmerilado (*glassmorphism* con `backdrop-filter: blur(16px)`).
- **Jerarquía y Profundidad:**
  - El fondo no es un negro plano al 100%, sino un negro obsidiana mate (`#090A0F` a `#0D0E12`) sobre el cual las tarjetas gris carbón (`#14171E`) flotan con sutileza.
  - El **Amarillo** se reserva para elementos interactivos protagonistas (botones de acción principal, badges destacados, links activos, avatar borders y estados activos).

---

### 2. Paleta Cromática y Tokens de Color

```mermaid
flowchart LR
    subgraph AMARILLO["Acentos Amarillos (Energía y Foco)"]
        Y1["#F59E0B<br/>Ámbar Principal"] --- Y2["#FBBF24<br/>Amarillo Soft"] --- Y3["#FDE047<br/>Highlight"]
    end
    subgraph FONDOS["Fondos y Superficies (Profundidad)"]
        B1["#090A0F<br/>Negro Base"] --- B2["#14171E<br/>Gris Carbón (Cards)"] --- B3["#1C2029<br/>Gris Elevado"]
    end
    subgraph BORDES["Bordes y Detalles"]
        S1["#272C38<br/>Borde Sutil"] --- S2["rgba(245,158,11,0.3)<br/>Borde Glow"]
    end
```

#### Tabla de Variables CSS (Design Tokens):

| Token CSS | Código Hex / RGBA | Uso en la Aplicación |
| :--- | :--- | :--- |
| `--tastor-yellow-primary` | `#FBBF24` | Botones principales, acentos destacados, logo |
| `--tastor-yellow-hover` | `#F59E0B` | Hover de botones primarios y estados activos |
| `--tastor-yellow-light` | `#FEF3C7` | Fondos de tags amarillos con texto oscuro |
| `--tastor-yellow-glow` | `rgba(251, 191, 36, 0.28)` | Sombra y halo suave (*glow*) en botones e inputs focuseados |
| `--tastor-yellow-subtle` | `rgba(251, 191, 36, 0.10)` | Fondos de badges, hover de items de navegación |
| `--tastor-bg-canvas` | `#090A0F` | Fondo general de toda la aplicación (Body) |
| `--tastor-bg-card` | `#14171E` | Fondo de tarjetas, publicaciones y formularios |
| `--tastor-bg-card-hover` | `#1A1E27` | Hover de tarjetas interactivas |
| `--tastor-bg-elevated` | `#202531` | Menús flotantes, modales y dropdowns |
| `--tastor-bg-input` | `#0D0F14` | Fondo de campos de texto e inputs de formularios |
| `--tastor-border-subtle` | `#232733` | Bordes suaves de tarjetas y divisores |
| `--tastor-border-focus` | `#FBBF24` | Borde de input al hacer clic (con glow) |
| `--tastor-text-title` | `#FFFFFF` | Títulos principales y cabeceras |
| `--tastor-text-body` | `#E2E8F0` | Texto de lectura general |
| `--tastor-text-muted` | `#8E98A8` | Subtítulos, fechas, placeholders |
| `--tastor-success` | `#10B981` | Notificaciones de éxito |
| `--tastor-danger` | `#EF4444` | Notificaciones de error y validaciones |

---

### 3. Tipografía y Jerarquía Textual

- **Familia tipográfica:** `'Plus Jakarta Sans', sans-serif` (Google Fonts).
- **Pesos utilizados:**
  - `400 (Regular)`: Párrafos, descripciones, placeholders.
  - `500 (Medium)`: Etiquetas de formularios, items de navegación.
  - `600 (Semi-Bold)`: Subtítulos, nombres de usuario, botones.
  - `700 / 800 (Bold / Extra-Bold)`: Títulos principales, contadores, marca **Tastor**.

#### Gradientes de Títulos:
```css
.title-tastor-gradient {
  background: linear-gradient(135deg, #FFFBEB 0%, #FDE047 50%, #F59E0B 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
```

---

### 4. Componentes Clave y su Guía de Estilo

#### 4.1. Barra de Navegación (`NavbarComponent`)
- **Fondo:** `rgba(15, 17, 23, 0.85)` con `backdrop-filter: blur(16px)` para que las publicaciones pasen por debajo con suavidad.
- **Logo Tastor:** Icono en amarillo dorado brillante con sombra cálida.
- **Botón Registrarse:** Amarillo (`#FBBF24`) con texto oscuro/negro (`#090A0F`), bordes redondeados tipo *pill*.
- **Píldora de Usuario:** Fondo gris carbón con borde fino, avatar circular con borde amarillo y badge de rol.

#### 4.2. Botones (Buttons)
- **Botón Primario (`.btn-primary`):**
  - Fondo: Degradado de `#FBBF24` a `#F59E0B`.
  - Texto: `#090A0F` (negro carbón profundo para máximo contraste y legibilidad).
  - Hover: Leve elevación (`translateY(-2px)`) con resplandor dorado suave (`box-shadow: 0 0 20px rgba(251, 191, 36, 0.35)`).
- **Botón Secundario (`.btn-secondary`):**
  - Fondo: `#14171E` con borde sutil `#272C38`.
  - Texto: `#E2E8F0`.
  - Hover: Borde amarillo sutil y fondo `#1A1E27`.
- **Botón Outline (`.btn-outline`):**
  - Fondo: Transparente con borde `#FBBF24` y texto `#FBBF24`.
  - Hover: Fondo amarillo sutil al 10%.

#### 4.3. Tarjetas (`.card`) y Formularios en Relieve Táctil
- **Bordes:** `border-radius: 24px` (`1.5rem`).
- **Relieve Táctil (Bisel Superior):** `border: 1px solid rgba(255, 255, 255, 0.07)` y `border-top: 1px solid rgba(251, 191, 36, 0.28)` que emula una superficie iluminada en 3D.
- **Inputs (`.form-control` / `.input-tastor`):**
  - Fondo: Gradiente cóncavo de `#090B0F` a `#0D1017` con sombra interior `inset 0 2px 4px 0 rgba(0, 0, 0, 0.6)`.
  - Borde al hacer foco: Iluminación en amarillo `#FBBF24` con halo suave `0 0 16px rgba(251, 191, 36, 0.18)`.
  - Esquinas: `14px` de radio.

#### 4.4. Estructura de Registro en 3 Columnas (Tri-Grid)
El formulario de registro se distribuye en 3 tarjetas independientes y armónicas:
1. **Columna 1 — Foto de Perfil:** Contenedor táctil con preview en gran tamaño, soporte para selección y remoción de avatar, más especificaciones de formato (PNG, JPG, WEBP).
2. **Columna 2 — Datos Personales & Acceso:** Campos ordenados en sub-grillas para Nombre, Apellido, Correo, Usuario, Contraseñas con requisitos visuales, Fecha de Nacimiento y selector interactivo de Perfil (Usuario / Administrador).
3. **Columna 3 — Biografía & Finalizar:** Área espaciosa para la descripción breve (Bio), checklist de seguridad académica (bcryptjs, JWT 15m, UI sin alerts) y botón de confirmación de acción con resplandor dorado.

#### 4.4. Sistema de Modales (`<app-modal>`)
- **Backdrop:** Fondo negro translúcido al 75% con desenfoque de 8px.
- **Ventana:** Gris carbón profundo con borde superior suave.
- **Iconos:**
  - Éxito / Warning: Círculo con halo amarillo/dorado suave.
  - Botón de confirmación: Amarillo Tastor con texto negro.

#### 4.5. Insignias de Roles (Badges)
- **Administrador:**
  - `background: rgba(245, 158, 11, 0.15)`
  - `color: #FBBF24`
  - `border: 1px solid rgba(245, 158, 11, 0.4)`
- **Usuario:**
  - `background: rgba(255, 255, 255, 0.06)`
  - `color: #CBD5E1`
  - `border: 1px solid rgba(255, 255, 255, 0.15)`

---

### 5. Resumen de Valores para la Implementación en SCSS

```scss
// Paleta Principal
$tastor-yellow: #fbbf24;
$tastor-yellow-hover: #f59e0b;
$tastor-yellow-dark: #d97706;
$tastor-yellow-glow: rgba(251, 191, 36, 0.3);

// Fondos
$tastor-bg-canvas: #090a0f;
$tastor-bg-card: #14171e;
$tastor-bg-hover: #1a1e27;
$tastor-bg-input: #0d0f14;

// Bordes y Textos
$tastor-border: #232733;
$tastor-text-title: #ffffff;
$tastor-text-body: #e2e8f0;
$tastor-text-muted: #8e98a8;

// Radios y Sombras
$radius-soft-sm: 8px;
$radius-soft-md: 14px;
$radius-soft-lg: 20px;
$radius-pill: 9999px;
$transition-soft: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
```

