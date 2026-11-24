import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guard de autenticación JWT.
 * Se aplica en los controladores con @UseGuards(JwtAuthGuard).
 * Si la petición no tiene token o ya expiró (más de 15 minutos),
 * bloquea el acceso y responde automáticamente con 401 Unauthorized.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      throw (
        err ||
        new UnauthorizedException(
          'Acceso no autorizado: token inválido, expirado o ausente.',
        )
      );
    }
    return user;
  }
}
