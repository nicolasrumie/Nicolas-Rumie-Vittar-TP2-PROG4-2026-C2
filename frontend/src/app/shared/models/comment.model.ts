/**
 * Modelo de datos para Comentarios (Sprint 3).
 */
export interface CommentAuthor {
  _id: string;
  nombre: string;
  apellido: string;
  nombreUsuario: string;
  fotoUrl?: string;
}

export interface Comment {
  _id: string;
  postId: string;
  usuarioId: CommentAuthor | string;
  texto: string;
  modificado: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CommentsResponse {
  comments: Comment[];
  totalComments: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}
