import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Comment, CommentsResponse } from '../../shared/models/comment.model';

/**
 * Servicio de Comentarios para el Frontend (Sprint 3).
 * Maneja la obtención paginada acumulativa, creación y edición de comentarios.
 */
@Injectable({
  providedIn: 'root',
})
export class CommentsService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Obtiene comentarios de una publicación con paginación acumulativa (limit/offset).
   */
  getComments(
    postId: string,
    limit: number = 10,
    offset: number = 0,
  ): Observable<CommentsResponse> {
    const params = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString());

    return this.http.get<CommentsResponse>(
      `${this.baseUrl}/posts/${postId}/comments`,
      { params },
    );
  }

  /**
   * Agrega un nuevo comentario vinculado al usuario emisor autenticado.
   */
  createComment(postId: string, texto: string): Observable<Comment> {
    return this.http.post<Comment>(`${this.baseUrl}/posts/${postId}/comments`, {
      texto,
    });
  }

  /**
   * Edita el texto de un comentario propio. Solo permitido al autor original.
   * El backend setea modificado: true.
   */
  updateComment(commentId: string, texto: string): Observable<Comment> {
    return this.http.put<Comment>(`${this.baseUrl}/comments/${commentId}`, {
      texto,
    });
  }
}
