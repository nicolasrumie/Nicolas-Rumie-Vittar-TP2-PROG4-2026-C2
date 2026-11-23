import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Comment, CommentDocument } from './schemas/comment.schema';
import { Post, PostDocument } from '../posts/schemas/post.schema';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { QueryCommentsDto } from './dto/query-comments.dto';

/**
 * Servicio encargado de la lógica de negocio de los comentarios (Sprint 3).
 * Maneja la persistencia en MongoDB, validación de pertenencia (autoría)
 * y paginación acumulativa.
 */
@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name) private commentModel: Model<CommentDocument>,
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
  ) {}

  /**
   * Crea un nuevo comentario vinculado a una publicación y a un usuario autenticado.
   * 
   * @param postId ID de la publicación en la que se comenta
   * @param userId ID del usuario extraído del token JWT (req.user.id)
   * @param createCommentDto Contenido validado del comentario
   * @returns El comentario creado y poblado con los datos de perfil del autor
   */
  async create(
    postId: string,
    userId: string,
    createCommentDto: CreateCommentDto,
  ): Promise<CommentDocument> {
    // 1. Validar que el ID de la publicación tenga un formato hexadecimal válido de MongoDB
    if (!Types.ObjectId.isValid(postId)) {
      throw new BadRequestException('ID de publicación inválido');
    }

    // 2. Verificar que la publicación exista y no haya sufrido baja lógica
    const post = await this.postModel
      .findOne({ _id: postId, bajaLogica: false })
      .exec();

    if (!post) {
      throw new NotFoundException('Publicación no encontrada o eliminada');
    }

    // 3. Crear y guardar el nuevo comentario
    const nuevoComentario = new this.commentModel({
      postId: new Types.ObjectId(postId),
      usuarioId: new Types.ObjectId(userId),
      texto: createCommentDto.texto.trim(),
      modificado: false, // Nace en false, solo pasará a true si el autor lo edita
    });

    const guardado = await nuevoComentario.save();

    // 4. Retornar el comentario incluyendo nombre, apellido, usuario y foto del autor
    return this.commentModel
      .findById(guardado._id)
      .populate('usuarioId', 'nombre apellido nombreUsuario fotoUrl')
      .exec();
  }

  /**
   * Obtiene los comentarios de una publicación con paginación acumulativa y orden descendente.
   * 
   * @param postId ID de la publicación
   * @param query Opciones de paginación (limit y offset)
   * @returns Objeto con los comentarios, total de comentarios y si existen más páginas
   */
  async findByPost(postId: string, query: QueryCommentsDto) {
    if (!Types.ObjectId.isValid(postId)) {
      throw new BadRequestException('ID de publicación inválido');
    }

    // 1. Verificar que la publicación exista y no esté dada de baja
    const post = await this.postModel
      .findOne({ _id: postId, bajaLogica: false })
      .exec();

    if (!post) {
      throw new NotFoundException('Publicación no encontrada o eliminada');
    }

    const limit = query.limit || 5;
    const offset = query.offset || 0;

    // 2. Ejecutar conteo total y consulta paginada en paralelo para máxima eficiencia
    const [totalComments, comments] = await Promise.all([
      this.commentModel.countDocuments({
        postId: new Types.ObjectId(postId),
        activo: { $ne: false },
      }),
      this.commentModel
        .find({
          postId: new Types.ObjectId(postId),
          activo: { $ne: false },
        })
        .sort({ createdAt: -1 }) // Los más recientes primero según requerimientos
        .skip(offset)
        .limit(limit)
        .populate('usuarioId', 'nombre apellido nombreUsuario fotoUrl')
        .lean()
        .exec(),
    ]);

    return {
      comments,
      totalComments,
      limit,
      offset,
      hasMore: offset + comments.length < totalComments,
    };
  }

  /**
   * Modifica el texto de un comentario existente.
   * 
   * Regla de Oro de la Cátedra:
   * Solo el autor original del comentario tiene autorización para editarlo.
   * Si otro usuario lo intenta, se rechaza de inmediato con 403 Forbidden.
   * Al modificarse, se establece `modificado: true` para mostrar el badge "Editado" en la UI.
   * 
   * @param commentId ID del comentario a editar
   * @param userId ID del usuario que intenta realizar la edición (desde el JWT)
   * @param updateCommentDto Nuevo texto validado
   * @returns El comentario actualizado con `modificado: true`
   */
  async update(
    commentId: string,
    userId: string,
    updateCommentDto: UpdateCommentDto,
    userRole?: string,
  ): Promise<CommentDocument> {
    if (!Types.ObjectId.isValid(commentId)) {
      throw new BadRequestException('ID de comentario inválido');
    }

    // Regla de la cátedra: El administrador NO puede editar comentarios, solo dar de alta y baja publicaciones
    const normalizedRole = (userRole || '').toLowerCase().trim();
    if (normalizedRole === 'administrador' || normalizedRole === 'admin') {
      throw new ForbiddenException(
        'Los administradores no tienen permitido editar comentarios. Su rol solo permite dar de alta y baja publicaciones.',
      );
    }

    // 1. Buscar el comentario existente
    const comentario = await this.commentModel.findById(commentId).exec();

    if (!comentario) {
      throw new NotFoundException('Comentario no encontrado');
    }

    // 2. Comprobar que el usuario logueado sea el creador original
    const autorOriginalId = comentario.usuarioId.toString();
    if (autorOriginalId !== userId) {
      throw new ForbiddenException(
        'Acceso denegado: solo el autor original puede editar este comentario',
      );
    }

    // 3. Aplicar los cambios y activar el flag "modificado"
    comentario.texto = updateCommentDto.texto.trim();
    comentario.modificado = true; // Activa el badge "Editado" para el frontend

    await comentario.save();

    // 4. Retornar el comentario actualizado con los datos del usuario poblados
    return this.commentModel
      .findById(comentario._id)
      .populate('usuarioId', 'nombre apellido nombreUsuario fotoUrl')
      .exec();
  }
}
