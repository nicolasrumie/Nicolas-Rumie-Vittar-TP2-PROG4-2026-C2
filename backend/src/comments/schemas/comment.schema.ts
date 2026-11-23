import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

export type CommentDocument = Comment & Document;

/**
 * Esquema de Mongoose para la colección de comentarios.
 * 
 * ¿Para qué sirve?
 * Modela la estructura y las restricciones de los comentarios en la base de datos MongoDB.
 * Cada comentario queda asociado obligatoriamente a una publicación (postId) y a un usuario autor (usuarioId).
 * 
 * Requerimientos de la Cátedra (Sprint 3):
 * - Vinculado al usuario emisor y fecha actual (timestamps).
 * - Soporta la bandera `modificado` para distinguir si el autor editó el texto original.
 */
@Schema({ timestamps: true })
export class Comment {
  /**
   * Identificador de la publicación a la que pertenece el comentario.
   * Se almacena como ObjectId y referencia al modelo 'Post' para permitir validaciones e índices.
   */
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Post',
    required: true,
    index: true,
  })
  postId: Types.ObjectId;

  /**
   * Identificador del usuario que escribió el comentario.
   * Se almacena como ObjectId y referencia al modelo 'User' para hacer .populate() de su avatar y nombre.
   */
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
  })
  usuarioId: Types.ObjectId;

  /**
   * Contenido textual del comentario.
   * No puede estar vacío y se le aplica trim() para evitar espacios en blanco superfluos.
   */
  @Prop({ required: true, trim: true })
  texto: string;

  /**
   * Indicador booleano de edición.
   * - Nace en `false` al crearse el comentario.
   * - Cambia a `true` cuando el autor original actualiza su contenido vía PUT /comments/:id.
   * Esto permite al frontend mostrar el distintivo dorado "Editado".
   */
  @Prop({ default: false })
  modificado: boolean;

  /**
   * Indicador de baja lógica del comentario (Sprint 4).
   * Cuando se elimina una publicación, todos sus comentarios pasan a `activo: false` en cascada.
   */
  @Prop({ default: true })
  activo: boolean;
}

export const CommentSchema = SchemaFactory.createForClass(Comment);

// Índice compuesto para acelerar las búsquedas de comentarios de un post ordenados por fecha
CommentSchema.index({ postId: 1, createdAt: -1 });
