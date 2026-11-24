import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * Interceptor HTTP de Autenticación para el Sprint 3.
 * 
 * Funciones clave exigidas por la cátedra:
 * 1. Inyecta automáticamente el encabezado `Authorization: Bearer <token>`
 *    en cada petición saliente si existe un token en la sesión.
 * 2. Si cualquier petición recibe una respuesta 401 Unauthorized (token expirado o inválido),
 *    limpia la sesión del usuario y lo redirige automáticamente a /login.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  // 1. Clonar la petición y adjuntar el token si existe
  let authReq = req;
  if (token) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  // 2. Manejo de errores 401 en peticiones protegidas
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Ignoramos el 401 propio del endpoint de login (credenciales incorrectas)
      const isLoginOrRegister =
        req.url.includes('/auth/login') || req.url.includes('/auth/register');

      if (error.status === 401 && !isLoginOrRegister) {
        // Token expirado o inválido: limpiamos sesión y volvemos al login
        authService.logout();
      }

      return throwError(() => error);
    }),
  );
};
