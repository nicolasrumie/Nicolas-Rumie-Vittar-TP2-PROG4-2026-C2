import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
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
  ) {}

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

    return {
      message: 'Usuario registrado exitosamente',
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

    return {
      user: this.sanitizeUser(user),
    };
  }
}
