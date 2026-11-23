import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { UserDocument } from '../users/schemas/user.schema';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Genera el token JWT firmado con duración dinámica o por defecto (Sprint 3 y 4).
   */
  private generateToken(user: UserDocument | any): string {
    const rawRole = (user.rol || user.perfil || 'usuario')
      .toString()
      .toLowerCase()
      .trim();
    const rol =
      rawRole === 'administrador' || rawRole === 'admin'
        ? 'administrador'
        : 'usuario';

    const payload = {
      sub: (user._id || user.id).toString(),
      correo: user.correo || user.email,
      email: user.correo || user.email,
      nombreUsuario: user.nombreUsuario,
      rol,
    };

    const expiresIn =
      this.configService.get<string>('JWT_EXPIRES_IN') || '15m';

    return this.jwtService.sign(payload, { expiresIn: expiresIn as any });
  }

  private sanitizeUser(user: UserDocument) {
    const rawRole = (user.rol || (user as any).perfil || 'usuario')
      .toString()
      .toLowerCase()
      .trim();
    const rol =
      rawRole === 'administrador' || rawRole === 'admin'
        ? 'administrador'
        : 'usuario';

    return {
      _id: user._id,
      nombre: user.nombre,
      apellido: user.apellido,
      correo: user.correo,
      nombreUsuario: user.nombreUsuario,
      fechaNacimiento: user.fechaNacimiento,
      descripcion: user.descripcion || '',
      fotoUrl: user.fotoUrl,
      rol,
      createdAt: (user as any).createdAt,
    };
  }

  async register(registerDto: RegisterDto, file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('La foto de perfil es obligatoria');
    }

    if (registerDto.password !== registerDto.repetirPassword) {
      throw new BadRequestException('Las contraseñas no coinciden');
    }

    const birthDate = new Date(registerDto.fechaNacimiento);
    if (isNaN(birthDate.getTime())) {
      throw new BadRequestException('La fecha de nacimiento no es válida');
    }

    const now = new Date();
    if (birthDate.getTime() > now.getTime()) {
      throw new BadRequestException(
        'La fecha de nacimiento no puede ser una fecha futura',
      );
    }

    const emailExists = await this.usersService.findByEmail(registerDto.correo);
    if (emailExists) {
      throw new BadRequestException('El correo ya se encuentra registrado');
    }

    const usernameExists = await this.usersService.findByUsername(
      registerDto.nombreUsuario,
    );
    if (usernameExists) {
      throw new BadRequestException(
        'El nombre de usuario ya se encuentra en uso',
      );
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const fotoUrl = await this.cloudinaryService.uploadAvatar(file);

    const newUser = await this.usersService.create({
      nombre: registerDto.nombre.trim(),
      apellido: registerDto.apellido.trim(),
      correo: registerDto.correo.toLowerCase().trim(),
      nombreUsuario: registerDto.nombreUsuario.trim(),
      password: hashedPassword,
      fechaNacimiento: birthDate,
      descripcion: registerDto.descripcion?.trim() || '',
      fotoUrl,
      rol: 'usuario',
      perfil: 'usuario',
      activo: true,
    });

    const token = this.generateToken(newUser);

    return {
      message: 'Usuario registrado exitosamente',
      token,
      user: this.sanitizeUser(newUser),
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmailOrUsername(
      loginDto.usuario,
    );
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (!user.activo) {
      throw new UnauthorizedException(
        'Tu cuenta ha sido deshabilitada. Contacta al administrador.',
      );
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const token = this.generateToken(user);

    return {
      token,
      user: this.sanitizeUser(user),
    };
  }

  /**
   * Valida la sesión activa y retorna los datos del usuario autenticado.
   */
  async autorizar(user: any) {
    if (!user) {
      throw new UnauthorizedException('Sesión no autorizada');
    }
    return {
      user,
    };
  }

  /**
   * Emite un nuevo token por otros 15 minutos para extender la sesión (Sprint 3).
   */
  async refrescar(user: any) {
    if (!user) {
      throw new UnauthorizedException('Sesión no autorizada');
    }
    const dbUser = await this.usersService.findById(user.id || user._id);
    if (!dbUser || !dbUser.activo) {
      throw new UnauthorizedException('Usuario no válido o deshabilitado');
    }

    const token = this.generateToken(dbUser);
    return {
      token,
      user: this.sanitizeUser(dbUser),
    };
  }
}
