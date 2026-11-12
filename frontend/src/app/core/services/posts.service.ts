import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Post,
  PostsResponse,
  LikeResponse,
} from '../../shared/models/post.model';

@Injectable({
  providedIn: 'root',
})
export class PostsService {
  private readonly apiUrl = `${environment.apiUrl}/posts`;

  constructor(private http: HttpClient) {}

  /**
   * Obtiene publicaciones con soporte de paginación, orden y filtro de usuario.
   */
  getPosts(params?: {
    page?: number;
    limit?: number;
    sort?: 'fecha' | 'likes';
    userId?: string;
  }): Observable<PostsResponse> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
      if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
      if (params.sort) httpParams = httpParams.set('sort', params.sort);
      if (params.userId) httpParams = httpParams.set('userId', params.userId);
    }

    return this.http.get<PostsResponse>(this.apiUrl, { params: httpParams });
  }

  /**
   * Obtiene el detalle de una publicación por ID.
   */
  getPostById(id: string): Observable<Post> {
    return this.http.get<Post>(`${this.apiUrl}/${id}`);
  }

  /**
   * Crea una nueva publicación (con FormData para soportar imagen opcional).
   */
  createPost(formData: FormData): Observable<Post> {
    return this.http.post<Post>(this.apiUrl, formData);
  }

  /**
   * Elimina una publicación (Baja lógica).
   */
  deletePost(id: string): Observable<{ mensaje: string; id: string }> {
    return this.http.delete<{ mensaje: string; id: string }>(
      `${this.apiUrl}/${id}`,
    );
  }

  /**
   * Da Me Gusta a una publicación.
   */
  likePost(id: string): Observable<LikeResponse> {
    return this.http.post<LikeResponse>(`${this.apiUrl}/${id}/like`, {});
  }

  /**
   * Quita el Me Gusta de una publicación.
   */
  unlikePost(id: string): Observable<LikeResponse> {
    return this.http.delete<LikeResponse>(`${this.apiUrl}/${id}/like`);
  }

  /**
   * Helper toggle: da o quita like según el estado actual.
   */
  toggleLike(id: string, currentlyLiked: boolean): Observable<LikeResponse> {
    return currentlyLiked ? this.unlikePost(id) : this.likePost(id);
  }

  /**
   * Obtiene las últimas 3 publicaciones de un usuario específico (para el perfil).
   */
  getUserRecentPosts(userId: string, limit: number = 3): Observable<PostsResponse> {
    return this.getPosts({ userId, limit, page: 1, sort: 'fecha' });
  }
}

