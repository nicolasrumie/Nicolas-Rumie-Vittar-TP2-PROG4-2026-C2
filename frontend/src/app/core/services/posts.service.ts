import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Post,
  PostsResponse,
  LikeResponse,
} from '../../shared/models/post.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class PostsService {
  private readonly apiUrl = `${environment.apiUrl}/posts`;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) {}

  private getUserHeaders(): HttpHeaders {
    const userId = this.authService.getUser()?._id || '';
    return userId
      ? new HttpHeaders({ 'x-user-id': userId })
      : new HttpHeaders();
  }

  /**
   * Obtiene publicaciones con soporte de paginación, orden y filtro de usuario.
   */
  getPosts(params?: {
    page?: number;
    limit?: number;
    offset?: number;
    sort?: 'fecha' | 'likes';
    userId?: string;
  }): Observable<PostsResponse> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
      if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
      if (params.offset !== undefined) httpParams = httpParams.set('offset', params.offset.toString());
      if (params.sort) httpParams = httpParams.set('sort', params.sort);
      if (params.userId) httpParams = httpParams.set('userId', params.userId);
    }

    return this.http.get<PostsResponse>(this.apiUrl, { params: httpParams });
  }

  /**
   * Obtiene una publicación por su ID para la vista detallada (Sprint 3).
   */
  getPostById(id: string): Observable<Post> {
    return this.http.get<Post>(`${this.apiUrl}/${id}`);
  }

  /**
   * Crea una nueva publicación (con FormData para soportar imagen opcional).
   */
  createPost(formData: FormData): Observable<Post> {
    const userId = this.authService.getUser()?._id;
    if (userId && !formData.has('userId')) {
      formData.append('userId', userId);
    }
    return this.http.post<Post>(this.apiUrl, formData, {
      headers: this.getUserHeaders(),
    });
  }

  /**
   * Elimina una publicación (Baja lógica).
   */
  deletePost(id: string): Observable<{ mensaje: string; id: string }> {
    const userId = this.authService.getUser()?._id || '';
    const params = userId ? new HttpParams().set('userId', userId) : undefined;
    return this.http.delete<{ mensaje: string; id: string }>(
      `${this.apiUrl}/${id}`,
      {
        headers: this.getUserHeaders(),
        params,
      },
    );
  }

  /**
   * Da Me Gusta a una publicación.
   */
  likePost(id: string): Observable<LikeResponse> {
    const userId = this.authService.getUser()?._id || '';
    return this.http.post<LikeResponse>(
      `${this.apiUrl}/${id}/like`,
      { userId },
      { headers: this.getUserHeaders() },
    );
  }

  /**
   * Quita el Me Gusta de una publicación.
   */
  unlikePost(id: string): Observable<LikeResponse> {
    const userId = this.authService.getUser()?._id || '';
    const params = userId ? new HttpParams().set('userId', userId) : undefined;
    return this.http.delete<LikeResponse>(`${this.apiUrl}/${id}/like`, {
      headers: this.getUserHeaders(),
      params,
    });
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
    return this.getPosts({ userId, limit, offset: 0, sort: 'fecha' });
  }
}
