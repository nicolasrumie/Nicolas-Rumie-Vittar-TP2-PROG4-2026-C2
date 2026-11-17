import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guard para rutas exclusivas de invitados (login, registro).
 * Si el usuario ya cuenta con una sesión activa, lo redirige automáticamente
 * al muro de publicaciones para no volver a mostrarle la pantalla de login.
 */
export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    router.navigate(['/publicaciones']);
    return false;
  }

  return true;
};
