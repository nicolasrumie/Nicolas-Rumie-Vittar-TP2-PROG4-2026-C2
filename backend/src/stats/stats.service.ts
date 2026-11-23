import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Post, PostDocument } from '../posts/schemas/post.schema';
import { Comment, CommentDocument } from '../comments/schemas/comment.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { QueryStatsDto } from './dto/query-stats.dto';

/**
 * Servicio de Estadísticas Analíticas para Administradores (Sprint 4)
 *
 * ¿Qué hace?
 * Ejecuta agregaciones nativas de MongoDB (`aggregate`) para calcular las tres métricas
 * requeridas por la cátedra dentro de un lapso de fechas configurable:
 * 1. Cantidad de publicaciones por usuario (`postsByUser`).
 * 2. Total de comentarios emitidos (`commentsTotal`).
 * 3. Cantidad de comentarios por cada publicación (`commentsByPost`).
 */
@Injectable()
export class StatsService {
  constructor(
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
    @InjectModel(Comment.name)
    private readonly commentModel: Model<CommentDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  /**
   * Helper privado para parsear y normalizar el rango de fechas [from, to].
   * - `startDate`: inicia a las 00:00:00.000 UTC del día especificado.
   * - `endDate`: finaliza a las 23:59:59.999 UTC del día especificado.
   */
  private parseDateRange(query: QueryStatsDto): {
    startDate?: Date;
    endDate?: Date;
  } {
    let startDate: Date | undefined;
    let endDate: Date | undefined;

    if (query.from) {
      const d = new Date(query.from);
      if (!isNaN(d.getTime())) {
        d.setUTCHours(0, 0, 0, 0);
        startDate = d;
      }
    }

    if (query.to) {
      const d = new Date(query.to);
      if (!isNaN(d.getTime())) {
        d.setUTCHours(23, 59, 59, 999);
        endDate = d;
      }
    }

    return { startDate, endDate };
  }

  /**
   * Construye el filtro `$match` para fechas en base a la propiedad `createdAt`.
   */
  private buildDateFilter(
    startDate?: Date,
    endDate?: Date,
    baseFilter: Record<string, any> = {},
  ): Record<string, any> {
    const filter: Record<string, any> = { ...baseFilter };

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = startDate;
      if (endDate) filter.createdAt.$lte = endDate;
    }

    return filter;
  }

  /**
   * Métrica 1: Cantidad de publicaciones por usuario en el lapso elegido.
   *
   * Pipeline de agregación:
   * 1. `$match`: filtra publicaciones no borradas (`bajaLogica: false`) dentro del rango de fechas.
   * 2. `$group`: agrupa por el campo `usuario` y suma las publicaciones con `$sum: 1`.
   * 3. `$lookup`: une con la colección `users` para obtener nombre, apellido, usuario y foto.
   * 4. `$unwind`: aplana el documento de usuario.
   * 5. `$project`: formatea la respuesta final limpia.
   * 6. `$sort`: ordena descendentemente por cantidad de publicaciones.
   */
  async getPostsByUser(query: QueryStatsDto) {
    const { startDate, endDate } = this.parseDateRange(query);
    const matchFilter = this.buildDateFilter(startDate, endDate, {
      bajaLogica: false,
    });

    const data = await this.postModel.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: '$usuario',
          total: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          nombreUsuario: '$user.nombreUsuario',
          nombreCompleto: {
            $concat: ['$user.nombre', ' ', '$user.apellido'],
          },
          fotoUrl: '$user.fotoUrl',
          total: 1,
        },
      },
      { $sort: { total: -1 } },
    ]);

    return {
      message:
        'Estadísticas de publicaciones por usuario calculadas exitosamente',
      from: startDate ? startDate.toISOString() : null,
      to: endDate ? endDate.toISOString() : null,
      totalUsuariosConPosts: data.length,
      data,
    };
  }

  /**
   * Métrica 2: Cantidad de comentarios totales en el lapso elegido.
   * Cuenta los comentarios activos dentro del rango de fechas especificado.
   */
  async getCommentsTotal(query: QueryStatsDto) {
    const { startDate, endDate } = this.parseDateRange(query);
    const matchFilter = this.buildDateFilter(startDate, endDate, {
      activo: { $ne: false },
    });

    const total = await this.commentModel.countDocuments(matchFilter);

    return {
      message: 'Total de comentarios en el período calculado exitosamente',
      from: startDate ? startDate.toISOString() : null,
      to: endDate ? endDate.toISOString() : null,
      total,
    };
  }

  /**
   * Métrica 3: Cantidad de comentarios por cada publicación en el lapso elegido.
   *
   * Pipeline de agregación:
   * 1. `$match`: filtra comentarios activos en el rango de fechas.
   * 2. `$group`: agrupa por `postId` y cuenta los comentarios (`$sum: 1`).
   * 3. `$lookup`: une con la colección `posts` para obtener el título del post.
   * 4. `$unwind`: aplana el post.
   * 5. `$lookup`: une con `users` para incluir el creador de la publicación.
   * 6. `$project`: proyecta `postId`, `titulo`, `autor` y `total`.
   * 7. `$sort`: ordena de mayor a menor cantidad de comentarios.
   */
  async getCommentsByPost(query: QueryStatsDto) {
    const { startDate, endDate } = this.parseDateRange(query);
    const matchFilter = this.buildDateFilter(startDate, endDate, {
      activo: { $ne: false },
    });

    const data = await this.commentModel.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: '$postId',
          total: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'posts',
          localField: '_id',
          foreignField: '_id',
          as: 'post',
        },
      },
      { $unwind: '$post' },
      {
        $lookup: {
          from: 'users',
          localField: 'post.usuario',
          foreignField: '_id',
          as: 'author',
        },
      },
      {
        $project: {
          _id: 0,
          postId: '$_id',
          titulo: '$post.titulo',
          autor: {
            $ifNull: [
              { $arrayElemAt: ['$author.nombreUsuario', 0] },
              'Comunidad',
            ],
          },
          total: 1,
        },
      },
      { $sort: { total: -1 } },
      { $limit: 15 }, // Top 15 publicaciones más comentadas para legibilidad en gráficos
    ]);

    return {
      message:
        'Estadísticas de comentarios por publicación calculadas exitosamente',
      from: startDate ? startDate.toISOString() : null,
      to: endDate ? endDate.toISOString() : null,
      totalPublicacionesConComentarios: data.length,
      data,
    };
  }

  /**
   * Resumen analítico consolidado (KPIs y datos para los 3 gráficos en una sola llamada).
   */
  async getSummary(query: QueryStatsDto) {
    const [postsByUser, commentsTotal, commentsByPost] = await Promise.all([
      this.getPostsByUser(query),
      this.getCommentsTotal(query),
      this.getCommentsByPost(query),
    ]);

    return {
      message: 'Resumen estadístico integral obtenido exitosamente',
      postsByUser: postsByUser.data,
      commentsTotal: commentsTotal.total,
      commentsByPost: commentsByPost.data,
      from: postsByUser.from,
      to: postsByUser.to,
    };
  }
}
