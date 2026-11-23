import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AdminUser {
  _id: string;
  nombre: string;
  apellido: string;
  correo: string;
  nombreUsuario: string;
  rol: 'usuario' | 'administrador';
  activo: boolean;
  fotoUrl?: string;
  descripcion?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateUserPayload {
  nombre: string;
  apellido: string;
  correo: string;
  nombreUsuario: string;
  password: string;
  fechaNacimiento: string;
  descripcion?: string;
  rol: 'usuario' | 'administrador';
  fotoUrl?: string;
}

export interface StatsSummary {
  message: string;
  postsByUser: {
    userId: string;
    nombreUsuario: string;
    nombreCompleto: string;
    fotoUrl?: string;
    total: number;
  }[];
  commentsTotal: number;
  commentsByPost: {
    postId: string;
    titulo: string;
    autor: string;
    total: number;
  }[];
  from?: string | null;
  to?: string | null;
}

/**
 * Servicio de Operaciones Administrativas y Analíticas (Sprint 4)
 *
 * Centraliza la comunicación con los endpoints protegidos:
 * - CRUD de usuarios admin (`/users`).
 * - Métricas de estadísticas y agregaciones (`/stats`).
 */
@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Obtiene todos los usuarios registrados en el sistema.
   * GET /users
   */
  getUsers(): Observable<{ message: string; total: number; users: AdminUser[] }> {
    return this.http.get<{ message: string; total: number; users: AdminUser[] }>(
      `${this.apiUrl}/users`,
    );
  }

  /**
   * Crea un nuevo usuario definiendo su rol con radio buttons.
   * POST /users
   */
  createUser(
    payload: CreateUserPayload,
  ): Observable<{ message: string; user: AdminUser }> {
    return this.http.post<{ message: string; user: AdminUser }>(
      `${this.apiUrl}/users`,
      payload,
    );
  }

  /**
   * Deshabilita la cuenta de un usuario (baja lógica).
   * DELETE /users/:id
   */
  deactivateUser(id: string): Observable<{ message: string; user: AdminUser }> {
    return this.http.delete<{ message: string; user: AdminUser }>(
      `${this.apiUrl}/users/${id}`,
    );
  }

  /**
   * Habilita la cuenta de un usuario (alta lógica).
   * POST /users/:id/enable
   */
  activateUser(id: string): Observable<{ message: string; user: AdminUser }> {
    return this.http.post<{ message: string; user: AdminUser }>(
      `${this.apiUrl}/users/${id}/enable`,
      {},
    );
  }

  /**
   * Obtiene el resumen de las 3 métricas analíticas filtradas por fecha.
   * GET /stats/summary?from=YYYY-MM-DD&to=YYYY-MM-DD
   */
  getStatsSummary(from?: string, to?: string): Observable<StatsSummary> {
    let params = new HttpParams();
    if (from) params = params.set('from', from);
    if (to) params = params.set('to', to);

    return this.http.get<StatsSummary>(`${this.apiUrl}/stats/summary`, {
      params,
    });
  }
}
