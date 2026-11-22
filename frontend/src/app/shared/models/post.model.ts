import { User } from './user.model';

export interface PostAuthor {
  _id: string;
  nombre: string;
  apellido: string;
  nombreUsuario: string;
  fotoUrl?: string;
}

export interface Post {
  _id: string;
  titulo: string;
  descripcion: string;
  urlImagen?: string;
  usuario: PostAuthor;
  likes: string[];
  commentsCount?: number;
  bajaLogica: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface PostsResponse {
  posts: Post[];
  totalPosts: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}

export interface LikeResponse {
  mensaje: string;
  likesCount: number;
  liked: boolean;
}

export interface CreatePostPayload {
  titulo: string;
  descripcion: string;
  urlImagen?: string;
}

