import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

export type CommentDocument = Comment & Document;

/**
 * Esquema de Mongoose para la colección de comentarios.
 * 
 * ¿Para qué sirve?
 * Modela la estructura y las restricciones de los comentarios en la base de datos MongoDB.
 * Cada comentario queda asociado obligatoriamente a una publicación (postId) y a un usuario autor (usuarioId).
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

  @Prop({ required: true, trim: true })
  texto: string;

  @Prop({ default: false })
  modificado: boolean;
}

export const CommentSchema = SchemaFactory.createForClass(Comment);

// Índice compuesto para acelerar las búsquedas de comentarios de un post ordenados por fecha
CommentSchema.index({ postId: 1, createdAt: -1 });
