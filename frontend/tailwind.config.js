/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts,scss}",
  ],
  theme: {
    extend: {
      colors: {
        tastor: {
          yellow: {
            50: '#FFFBEB',
            100: '#FEF3C7',
            200: '#FDE68A',
            300: '#FCD34D',
            400: '#FBBF24', // Primario Soft
            500: '#F59E0B', // Ámbar Foco / Hover
            600: '#D97706',
            glow: 'rgba(251, 191, 36, 0.28)',
            subtle: 'rgba(251, 191, 36, 0.10)',
          },
          dark: {
            canvas: '#090A0F',     // Negro Base
            card: '#14171E',       // Gris Carbón suave
            hover: '#1A1E27',      // Card hover
            elevated: '#202531',   // Modales / Dropdowns
            input: '#0D0F14',      // Inputs
            border: '#232733',     // Bordes sutiles
            borderLight: '#2E3445'
          },
          text: {
            main: '#FFFFFF',
            body: '#E2E8F0',
            muted: '#8E98A8',
            dim: '#64748B'
          }
        }
      },
      boxShadow: {
        'soft-card': '0 10px 30px -10px rgba(0, 0, 0, 0.6), 0 0 1px 1px rgba(255, 255, 255, 0.05)',
        'soft-card-hover': '0 20px 40px -15px rgba(0, 0, 0, 0.8), 0 0 1px 1px rgba(251, 191, 36, 0.25)',
        'glow-yellow': '0 0 25px rgba(251, 191, 36, 0.35)',
        'glow-yellow-sm': '0 0 14px rgba(251, 191, 36, 0.22)',
        'glow-yellow-lg': '0 0 40px rgba(251, 191, 36, 0.45)',
        'soft-input': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.4)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        'pill': '9999px',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      }
    },
  },
  plugins: [],
}

