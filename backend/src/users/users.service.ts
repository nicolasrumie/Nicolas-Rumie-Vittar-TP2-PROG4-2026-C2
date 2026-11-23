import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserAdminDto } from './dto/create-user-admin.dto';

/**
 * Servicio de Gestión de Usuarios (Sprint 1 a 4)
 *
 * Contiene la lógica de negocio para:
 * - Creación de usuarios estándar (registro).
 * - Búsquedas por ID, correo o username.
 * - Operaciones administrativas del Sprint 4:
 *   1. Listado completo de usuarios registrados.
 *   2. Alta administrativa con asignación de rol ('usuario' o 'administrador').
 *   3. Baja lógica (deshabilitar usuario: activo = false).
 *   4. Alta lógica (habilitar usuario: activo = true).
 */
@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  /**
   * Crea un usuario básico (usado en el registro público).
   */
  async create(userData: Partial<User>): Promise<UserDocument> {
    const createdUser = new this.userModel(userData);
    return createdUser.save();
  }

  /**
   * Busca un usuario por correo electrónico (case-insensitive).
   */
  async findByEmail(correo: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ correo: correo.toLowerCase() }).exec();
  }

  /**
   * Busca un usuario por su nombre de usuario único.
   */
  async findByUsername(nombreUsuario: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ nombreUsuario }).exec();
  }

  /**
   * Busca por correo electrónico o por nombre de usuario.
   */
  async findByEmailOrUsername(identifier: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({
        $or: [
          { correo: identifier.toLowerCase() },
          { nombreUsuario: identifier },
        ],
      })
      .exec();
  }

  /**
   * Busca un usuario por ID excluyendo el hash de contraseña.
   */
  async findById(id: string): Promise<UserDocument | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    return this.userModel.findById(id).select('-password').exec();
  }

  /**
   * Retorna el listado completo de usuarios registrados para el panel de administración.
   * Se ordenan de forma descendente por fecha de creación (más recientes primero).
   */
  async findAll(): Promise<UserDocument[]> {
    return this.userModel
      .find()
      .select('-password')
      .sort({ createdAt: -1 })
      .exec();
  }

  /**
   * Permite al administrador crear un nuevo usuario asignándole rol explícito.
   * Encripta la contraseña con bcrypt y valida unicidad de credenciales.
   */
  async createByAdmin(dto: CreateUserAdminDto): Promise<UserDocument> {
    const emailExists = await this.findByEmail(dto.correo);
    if (emailExists) {
      throw new BadRequestException(
        'El correo electrónico ya se encuentra registrado',
      );
    }

    const usernameExists = await this.findByUsername(dto.nombreUsuario);
    if (usernameExists) {
      throw new BadRequestException(
        'El nombre de usuario ya se encuentra en uso',
      );
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const birthDate = new Date(dto.fechaNacimiento);

    const user = new this.userModel({
      nombre: dto.nombre.trim(),
      apellido: dto.apellido.trim(),
      correo: dto.correo.toLowerCase().trim(),
      nombreUsuario: dto.nombreUsuario.trim(),
      password: hashedPassword,
      fechaNacimiento: birthDate,
      descripcion: dto.descripcion?.trim() || '',
      fotoUrl: dto.fotoUrl?.trim() || '',
      rol: dto.rol || 'usuario',
      perfil: dto.rol || 'usuario',
      activo: true,
    });

    const saved = await user.save();
    const sanitized = await this.findById(saved._id.toString());
    return sanitized as UserDocument;
  }

  /**
   * Realiza la baja lógica de un usuario (`activo: false`).
   * Protege al administrador conectado para que no se deshabilite a sí mismo por error.
   */
  async deactivateUser(
    id: string,
    currentAdminId: string,
  ): Promise<UserDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID de usuario inválido');
    }

    if (id === currentAdminId) {
      throw new BadRequestException(
        'No puedes deshabilitar tu propia cuenta de administrador',
      );
    }

    const user = await this.userModel.findById(id);
    if (!user) {
      throw new NotFoundException('El usuario especificado no existe');
    }

    user.activo = false;
    await user.save();

    const sanitized = await this.findById(id);
    return sanitized as UserDocument;
  }

  /**
   * Realiza el alta lógica de un usuario (`activo: true`), reactivando su acceso al sistema.
   */
  async activateUser(id: string): Promise<UserDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID de usuario inválido');
    }

    const user = await this.userModel.findById(id);
    if (!user) {
      throw new NotFoundException('El usuario especificado no existe');
    }

    user.activo = true;
    await user.save();

    const sanitized = await this.findById(id);
    return sanitized as UserDocument;
  }
}
