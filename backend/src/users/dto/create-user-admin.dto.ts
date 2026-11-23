import {
  IsDateString,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';
import { IsNotFutureDate } from '../../auth/dto/register.dto';

/**
 * DTO para la creación de usuarios desde el panel de administración (Sprint 4).
 *
 * Permite a un administrador registrar nuevos usuarios en el sistema definiendo
 * explícitamente su rol ('usuario' o 'administrador').
 */
export class CreateUserAdminDto {
  @IsString({ message: 'El nombre debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  nombre: string;

  @IsString({ message: 'El apellido debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El apellido es obligatorio' })
  apellido: string;

  @IsEmail({}, { message: 'El correo electrónico no tiene un formato válido' })
  @IsNotEmpty({ message: 'El correo electrónico es obligatorio' })
  correo: string;

  @IsString({ message: 'El nombre de usuario debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El nombre de usuario es obligatorio' })
  nombreUsuario: string;

  @IsString({ message: 'La contraseña debe ser una cadena de texto' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @Matches(/^(?=.*[A-Z])(?=.*\d)/, {
    message: 'La contraseña debe contener al menos una mayúscula y un número',
  })
  password: string;

  @IsNotEmpty({ message: 'La fecha de nacimiento es obligatoria' })
  @IsDateString({}, { message: 'La fecha de nacimiento debe tener un formato válido' })
  @IsNotFutureDate({ message: 'La fecha de nacimiento no puede ser una fecha futura' })
  fechaNacimiento: string;

  @IsOptional()
  @IsString({ message: 'La descripción debe ser una cadena de texto' })
  descripcion?: string;

  @IsOptional()
  @IsString({ message: 'La URL de la foto debe ser una cadena de texto' })
  fotoUrl?: string;

  @IsNotEmpty({ message: 'El rol es obligatorio' })
  @IsIn(['usuario', 'administrador'], {
    message: 'El rol debe ser estrictamente "usuario" o "administrador"',
  })
  rol: 'usuario' | 'administrador';
}
