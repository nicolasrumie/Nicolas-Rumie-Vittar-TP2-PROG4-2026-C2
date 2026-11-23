import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Post, PostDocument } from './schemas/post.schema';
import { Comment, CommentDocument } from '../comments/schemas/comment.schema';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreatePostDto } from './dto/create-post.dto';
import { QueryPostsDto } from './dto/query-posts.dto';

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
    @InjectModel(Comment.name) private commentModel: Model<CommentDocument>,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  /**
   * Crea una nueva publicación vinculada al usuario autenticado.
   * Soporta imagen opcional mediante Multer y Cloudinary.
   */
  async create(
    createPostDto: CreatePostDto,
    userId: string,
    file?: Express.Multer.File,
  ): Promise<PostDocument> {
    let urlImagen = createPostDto.urlImagen || '';

    if (file) {
      urlImagen = await this.cloudinaryService.uploadPostImage(file);
    }

    const nuevoPost = new this.postModel({
      titulo: createPostDto.titulo,
      descripcion: createPostDto.descripcion,
      urlImagen,
      usuario: new Types.ObjectId(userId),
      likes: [],
      bajaLogica: false,
    });

    const guardado = await nuevoPost.save();
    return this.postModel
      .findById(guardado._id)
      .populate('usuario', 'nombre apellido nombreUsuario fotoUrl')
      .exec();
  }

  /**
   * Obtiene publicaciones activas con paginación, orden (fecha o likes)
   * y filtro opcional por userId.
   */
  async findAll(query: QueryPostsDto) {
    const limit = Math.max(1, Math.min(50, Number(query.limit) || 10));
    const hasExplicitOffset =
      query.offset !== undefined && query.offset !== null;
    const page = hasExplicitOffset
      ? Math.floor(Math.max(0, Number(query.offset)) / limit) + 1
      : Math.max(1, Number(query.page) || 1);
    const skip = hasExplicitOffset
      ? Math.max(0, Number(query.offset))
      : (page - 1) * limit;
    const sortMode = query.sort || 'fecha';

    const filter: any = { bajaLogica: false };

    const targetUserId = query.userId || query.usuario;
    if (targetUserId) {
      if (!Types.ObjectId.isValid(targetUserId)) {
        throw new BadRequestException('ID de usuario inválido');
      }
      filter.usuario = new Types.ObjectId(targetUserId);
    }

    const countPromise = this.postModel.countDocuments(filter).exec();

    let postsPromise: Promise<any[]>;

    if (sortMode === 'likes') {
      postsPromise = this.postModel
        .aggregate([
          { $match: filter },
          {
            $addFields: {
              likesCount: { $size: { $ifNull: ['$likes', []] } },
            },
          },
          { $sort: { likesCount: -1, createdAt: -1 } },
          { $skip: skip },
          { $limit: limit },
          {
            $lookup: {
              from: 'users',
              localField: 'usuario',
              foreignField: '_id',
              as: 'usuario',
            },
          },
          {
            $unwind: {
              path: '$usuario',
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $project: {
              titulo: 1,
              descripcion: 1,
              urlImagen: 1,
              likes: 1,
              bajaLogica: 1,
              createdAt: 1,
              updatedAt: 1,
              'usuario._id': 1,
              'usuario.nombre': 1,
              'usuario.apellido': 1,
              'usuario.nombreUsuario': 1,
              'usuario.fotoUrl': 1,
            },
          },
        ])
        .exec();
    } else {
      postsPromise = this.postModel
        .find(filter)
        .populate('usuario', 'nombre apellido nombreUsuario fotoUrl')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec();
    }

    const [totalPosts, posts] = await Promise.all([countPromise, postsPromise]);
    const totalPages = Math.ceil(totalPosts / limit) || 1;

    // Calcular la cantidad de comentarios activos para cada publicación
    const postIds = posts.map((p) => p._id);
    const commentCounts = postIds.length
      ? await this.commentModel.aggregate([
          { $match: { postId: { $in: postIds }, activo: { $ne: false } } },
          { $group: { _id: '$postId', count: { $sum: 1 } } },
        ])
      : [];
    const countMap = new Map(
      commentCounts.map((c) => [c._id.toString(), c.count]),
    );

    const postsWithCounts = posts.map((p) => ({
      ...p,
      commentsCount: countMap.get(p._id.toString()) || 0,
    }));

    return {
      posts: postsWithCounts,
      totalPosts,
      totalPages,
      currentPage: page,
      limit,
    };
  }

  /**
   * Obtiene una publicación por su ID con datos del creador para la vista de detalle (Sprint 3).
   */
  async findOne(id: string): Promise<PostDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID de publicación inválido');
    }

    const post = await this.postModel
      .findOne({ _id: id, bajaLogica: false })
      .populate('usuario', 'nombre apellido nombreUsuario fotoUrl')
      .exec();

    if (!post) {
      throw new NotFoundException('Publicación no encontrada');
    }

    const commentsCount = await this.commentModel.countDocuments({
      postId: new Types.ObjectId(id),
      activo: { $ne: false },
    });

    const postObj = (post as any).toObject ? (post as any).toObject() : post;
    return {
      ...postObj,
      commentsCount,
    };
  }

  /**
   * Baja lógica de la publicación. Solo permitida para el autor o un administrador.
   */
  async softDelete(
    id: string,
    user: any,
  ): Promise<{ mensaje: string; id: string }> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID de publicación inválido');
    }

    const post = await this.postModel
      .findOne({ _id: id, bajaLogica: false })
      .exec();

    if (!post) {
      throw new NotFoundException('Publicación no encontrada o ya eliminada');
    }

    const authorId =
      typeof post.usuario === 'object' && post.usuario?._id
        ? post.usuario._id.toString()
        : post.usuario?.toString();
    const currentUserId = user._id ? user._id.toString() : user.id?.toString();
    const rawRole = (user.rol || user.perfil || '').toString().toLowerCase().trim();
    const isAdmin = rawRole === 'administrador' || rawRole === 'admin';

    if (authorId !== currentUserId && !isAdmin) {
      throw new ForbiddenException(
        'No tienes permiso para eliminar esta publicación',
      );
    }

    post.bajaLogica = true;
    await post.save();

    // Cascada de baja lógica (Sprint 4): desactiva también los comentarios asociados al post
    await this.commentModel.updateMany(
      { postId: post._id },
      { $set: { activo: false } },
    );

    return {
      mensaje: 'Publicación eliminada correctamente',
      id: post._id.toString(),
    };
  }

  /**
   * Registra un Me Gusta en la publicación (máximo 1 por usuario).
   */
  async likePost(
    id: string,
    userId: string,
  ): Promise<{ mensaje: string; likesCount: number; liked: boolean }> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID de publicación inválido');
    }

    const post = await this.postModel
      .findOne({ _id: id, bajaLogica: false })
      .exec();

    if (!post) {
      throw new NotFoundException('Publicación no encontrada');
    }

    const userObjId = new Types.ObjectId(userId);
    const alreadyLiked = post.likes.some(
      (likeId) => likeId.toString() === userId,
    );

    if (alreadyLiked) {
      throw new BadRequestException(
        'El usuario ya dio me gusta a esta publicación',
      );
    }

    post.likes.push(userObjId);
    await post.save();

    return {
      mensaje: 'Me gusta registrado',
      likesCount: post.likes.length,
      liked: true,
    };
  }

  /**
   * Quita el Me Gusta previamente otorgado por el usuario.
   */
  async unlikePost(
    id: string,
    userId: string,
  ): Promise<{ mensaje: string; likesCount: number; liked: boolean }> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID de publicación inválido');
    }

    const post = await this.postModel
      .findOne({ _id: id, bajaLogica: false })
      .exec();

    if (!post) {
      throw new NotFoundException('Publicación no encontrada');
    }

    const hadLiked = post.likes.some(
      (likeId) => likeId.toString() === userId,
    );

    if (!hadLiked) {
      throw new BadRequestException(
        'No se puede quitar el me gusta porque el usuario no lo había realizado',
      );
    }

    post.likes = post.likes.filter((likeId) => likeId.toString() !== userId);
    await post.save();

    return {
      mensaje: 'Me gusta eliminado',
      likesCount: post.likes.length,
      liked: false,
    };
  }
}
