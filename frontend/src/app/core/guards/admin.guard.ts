import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ModalService } from '../services/modal.service';

/**
 * Guard de Ruta para Administradores (Sprint 4).
 *
 * ¿Qué hace?
 * Protege las rutas administrativas (`/dashboard/usuarios` y `/dashboard/estadisticas`).
 *
 * ¿Cómo funciona?
 * 1. Verifica si existe una sesión activa y si el rol del usuario conectado es `'administrador'`.
 * 2. Si es administrador, permite la activación de la ruta (`return true`).
 * 3. Si no es administrador (o no está autenticado), bloquea la navegación, muestra un
 *    modal descriptivo informando la restricción de privilegios y redirige a `/publicaciones`.
 */
export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const modalService = inject(ModalService);

  const user = authService.getUser();
  const rawRole = (user?.rol || (user as any)?.perfil || '')
    .toString()
    .toLowerCase()
    .trim();

  if (rawRole === 'administrador' || rawRole === 'admin') {
    return true;
  }

  modalService.showError(
    'Acceso Restringido',
    'Esta sección está reservada exclusivamente para usuarios con rol de Administrador.',
  );

  router.navigate(['/publicaciones']);
  return false;
};
