import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async register(registerDto: RegisterDto, file?: Express.Multer.File) {
    if (registerDto.password !== registerDto.repetirPassword) {
      throw new BadRequestException('Las contraseñas no coinciden');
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

    let fotoUrl = '';
    if (file) {
      fotoUrl = await this.cloudinaryService.uploadAvatar(file);
    }

    const isRoleAdmin =
      (registerDto.rol || '').toLowerCase().trim() === 'administrador' ||
      (registerDto.rol || '').toLowerCase().trim() === 'admin';

    const newUser = await this.usersService.create({
      nombre: registerDto.nombre,
      apellido: registerDto.apellido,
      correo: registerDto.correo,
      nombreUsuario: registerDto.nombreUsuario,
      password: hashedPassword,
      fechaNacimiento: new Date(registerDto.fechaNacimiento),
      descripcion: registerDto.descripcion || '',
      fotoUrl,
      rol: isRoleAdmin ? 'administrador' : 'usuario',
      perfil: isRoleAdmin ? 'administrador' : 'usuario',
      activo: true,
    });

    const userObj = newUser.toObject();
    delete userObj.password;

    return {
      message: 'Usuario registrado exitosamente',
      user: userObj,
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

    const rawRole = (user.rol || (user as any).perfil || 'usuario')
      .toString()
      .toLowerCase()
      .trim();
    const normalizedRol =
      rawRole === 'administrador' || rawRole === 'admin'
        ? 'administrador'
        : 'usuario';

    const payload: JwtPayload = {
      sub: user._id.toString(),
      correo: user.correo,
      nombreUsuario: user.nombreUsuario,
      rol: normalizedRol,
    };

    const token = this.jwtService.sign(payload);

    const userObj = user.toObject();
    userObj.rol = normalizedRol;
    delete userObj.password;

    return {
      token,
      user: userObj,
    };
  }
}

