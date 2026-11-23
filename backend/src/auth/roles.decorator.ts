import { SetMetadata } from '@nestjs/common';

/**
 * Clave única con la que se registran los metadatos de roles en el contexto de NestJS.
 */
export const ROLES_KEY = 'roles';

/**
 * Decorador personalizado `@Roles(...roles: string[])`
 *
 * ¿Qué hace?
 * Asocia a un controlador o a un endpoint específico los roles autorizados para consumirlo
 * (por ejemplo: `@Roles('administrador')`).
 *
 * ¿Cómo funciona?
 * Utiliza `SetMetadata` de NestJS para almacenar un arreglo de roles bajo la clave `'roles'`.
 * Posteriormente, el `RolesGuard` utilizará el servicio `Reflector` para leer estos metadatos
 * y compararlos con el rol del usuario que emite la petición (`req.user.rol`).
 *
 * Ejemplo de uso:
 * ```typescript
 * @UseGuards(JwtAuthGuard, RolesGuard)
 * @Roles('administrador')
 * @Get('users')
 * findAll() { ... }
 * ```
 */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
