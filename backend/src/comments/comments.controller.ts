import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { QueryCommentsDto } from './dto/query-comments.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

/**
 * Controlador de Comentarios para el Sprint 3.
 * 
 * Expone los endpoints REST requeridos por la cátedra:
 * - POST /posts/:id/comments (requiere JWT)
 * - GET /posts/:id/comments (público / paginado)
 * - PUT /comments/:id (requiere JWT, solo autor)
 */
@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  /**
   * Agrega un nuevo comentario a una publicación.
   * Requiere sesión activa mediante Bearer token JWT.
   * 
   * Ruta: POST /posts/:id/comments
   */
  @Post('posts/:id/comments')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard)
  async create(
    @Param('id') postId: string,
    @Body() createCommentDto: CreateCommentDto,
    @Req() req: any,
  ) {
    // req.user fue inyectado por JwtStrategy al validar el token JWT
    return this.commentsService.create(postId, req.user.id, createCommentDto);
  }

  /**
   * Obtiene los comentarios de una publicación con paginación acumulativa.
   * Ordenados por los más recientes primero.
   * 
   * Ruta: GET /posts/:id/comments?limit=10&offset=0
   */
  @Get('posts/:id/comments')
  @HttpCode(HttpStatus.OK)
  async findByPost(
    @Param('id') postId: string,
    @Query() query: QueryCommentsDto,
  ) {
    return this.commentsService.findByPost(postId, query);
  }

  /**
   * Edita el texto de un comentario previamente publicado.
   * Requiere sesión activa mediante token JWT.
   * El servicio verifica que el usuario autenticado sea el autor original (403 si no lo es)
   * y activa modificado: true.
   * 
   * Ruta: PUT /comments/:id
   */
  @Put('comments/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') commentId: string,
    @Body() updateCommentDto: UpdateCommentDto,
    @Req() req: any,
  ) {
    const userId = req.user?.id || req.user?._id;
    const userRole = req.user?.rol;
    return this.commentsService.update(
      commentId,
      userId,
      updateCommentDto,
      userRole,
    );
  }
}
