import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';

/**
 * Guard de Autorización Basada en Roles (RBAC - Role-Based Access Control)
 *
 * ¿Qué hace?
 * Intercepta las solicitudes HTTP hacia endpoints protegidos y determina si el usuario
 * autenticado posee los privilegios suficientes para ejecutar la acción solicitada.
 *
 * ¿Cómo funciona?
 * 1. Mediante el `Reflector` de NestJS, consulta si el método o el controlador tienen
 *    metadatos asociados mediante el decorador `@Roles()`.
 * 2. Si la ruta no especifica ningún rol requerido, permite el paso (`return true`).
 * 3. Si la ruta sí requiere roles específicos, inspecciona el objeto `req.user`
 *    (previamente validado e inyectado por el `JwtAuthGuard`).
 * 4. Si el rol del usuario (`user.rol`) coincide con al menos uno de los roles autorizados,
 *    la petición continúa normalmente.
 * 5. Si el usuario no posee el rol requerido, bloquea la petición inmediatamente
 *    lanzando una excepción `ForbiddenException` (Código HTTP 403 Forbidden), cumpliendo
 *    estrictamente con las pautas de códigos HTTP de la cátedra.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Obtiene los roles exigidos en el endpoint o en la clase del controlador
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // 2. Si la ruta no requiere ningún rol en particular, continúa
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // 3. Obtiene el usuario autenticado desde el contexto HTTP (inyectado por JwtStrategy)
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Si no hay usuario autenticado en la petición, rechaza el acceso
    if (!user) {
      throw new ForbiddenException(
        'Acceso restringido: no se pudo verificar la identidad del usuario.',
      );
    }

    // 4. Comprueba si el rol del usuario figura en la lista de roles permitidos
    const hasRole = requiredRoles.includes(user.rol);
    if (!hasRole) {
      throw new ForbiddenException(
        `Acceso restringido: esta acción requiere rol [${requiredRoles.join(', ')}]. Tu rol actual es [${user.rol}].`,
      );
    }

    return true;
  }
}
