import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserAdminDto } from './dto/create-user-admin.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

/**
 * Controlador de Gestión de Usuarios (Sprint 4)
 *
 * ¿Qué hace?
 * Centraliza la administración integral de cuentas de usuario en Tastor.
 *
 * ¿Cómo está protegido?
 * Aplica una doble barrera de seguridad:
 * 1. `@UseGuards(JwtAuthGuard, RolesGuard)`: valida token válido y rol autorizado.
 * 2. `@Roles('administrador')`: restringe estrictamente el acceso a administradores.
 *    Cualquier intento por parte de un usuario regular devolverá HTTP 403 Forbidden.
 */
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('administrador')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Obtiene la lista completa de usuarios registrados (activos e inactivos).
   * Ruta: GET /users
   */
  @Get()
  async findAll() {
    const users = await this.usersService.findAll();
    return {
      message: 'Usuarios obtenidos exitosamente',
      total: users.length,
      users,
    };
  }

  /**
   * Crea un nuevo usuario directamente desde el panel de administración,
   * asignándole un rol explícito ('usuario' o 'administrador').
   * Ruta: POST /users
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createUserDto: CreateUserAdminDto) {
    const user = await this.usersService.createByAdmin(createUserDto);
    return {
      message: 'Usuario creado exitosamente por el administrador',
      user,
    };
  }

  /**
   * Deshabilita la cuenta de un usuario (baja lógica: activo = false).
   * El usuario ya no podrá iniciar sesión en la plataforma.
   * Ruta: DELETE /users/:id
   */
  @Delete(':id')
  async deactivate(@Param('id') id: string, @Req() req: any) {
    const adminId = req.user?.id || req.user?._id;
    const user = await this.usersService.deactivateUser(id, adminId);
    return {
      message: 'Usuario deshabilitado exitosamente (baja lógica)',
      user,
    };
  }

  /**
   * Reactiva la cuenta de un usuario (alta lógica: activo = true),
   * permitiéndole volver a autenticarse y operar en Tastor.
   * Ruta: POST /users/:id/enable
   */
  @Post(':id/enable')
  @HttpCode(HttpStatus.OK)
  async activate(@Param('id') id: string) {
    const user = await this.usersService.activateUser(id);
    return {
      message: 'Usuario habilitado exitosamente (alta lógica)',
      user,
    };
  }
}
