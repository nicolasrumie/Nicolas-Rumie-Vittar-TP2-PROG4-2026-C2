import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';

/**
 * Payload que viaja dentro del token JWT
 */
export interface JwtPayload {
  sub: string;
  correo: string;
  email?: string;
  nombreUsuario: string;
  rol: string;
}

/**
 * Estrategia de Passport para validar tokens JWT
 * Se encarga de:
 * 1. Extraer el token del header Authorization: Bearer <token>
 * 2. Comprobar la firma y que no hayan pasado más de 15 minutos (ignoreExpiration: false)
 * 3. Inyectar los datos del usuario en req.user
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // Busca el token en la cabecera Authorization: Bearer <token>
      ignoreExpiration: false, // Regla estricta: si expiró (15m), rechaza con 401
      secretOrKey:
        configService.get<string>('JWT_SECRET'),
    });
  }

  /**
   * Se ejecuta automáticamente tras verificar la firma y expiración del JWT.
   * Lo que retorne este método queda disponible en `req.user`.
   */
  async validate(payload: JwtPayload) {
    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException(
        'El usuario asociado al token no existe o ha sido dado de baja',
      );
    }

    // Si el usuario fue deshabilitado por un administrador (activo: false), bloquea la petición
    if (!user.activo) {
      throw new UnauthorizedException(
        'Tu cuenta ha sido deshabilitada. Contacta al administrador.',
      );
    }

    return {
      id: user._id.toString(),
      _id: user._id.toString(),
      nombre: user.nombre,
      apellido: user.apellido,
      correo: user.correo,
      email: user.correo,
      nombreUsuario: user.nombreUsuario,
      rol: user.rol,
      activo: user.activo,
      fotoUrl: user.fotoUrl,
    };
  }
}
