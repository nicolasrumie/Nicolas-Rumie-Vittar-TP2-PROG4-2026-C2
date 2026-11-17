import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, User } from '../../shared/models/user.model';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private currentUserSubject = new BehaviorSubject<User | null>(this.getStoredUser());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  private normalizeUser(user: any): User {
    const rawRole = (user.rol || user.perfil || 'usuario')
      .toString()
      .toLowerCase()
      .trim();
    const rol =
      rawRole === 'administrador' || rawRole === 'admin'
        ? 'administrador'
        : 'usuario';
    return {
      ...user,
      _id: user._id || user.id,
      rol,
    };
  }

  register(formData: FormData): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, formData).pipe(
      tap((res) => {
        if (res.token) {
          this.saveSession(res);
        }
      }),
    );
  }

  login(credentials: { usuario: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap((res) => {
        this.saveSession(res);
      }),
    );
  }

  /**
   * Guarda los datos de usuario y el token JWT en localStorage.
   */
  saveSession(authData: AuthResponse): void {
    if (authData.token) {
      localStorage.setItem('tastor_token', authData.token);
    }
    if (authData.user) {
      const normalized = this.normalizeUser(authData.user);
      localStorage.setItem('tastor_user', JSON.stringify(normalized));
      this.currentUserSubject.next(normalized);
    }
  }

  /**
   * Obtiene el token JWT actual almacenado en localStorage.
   */
  getToken(): string | null {
    return localStorage.getItem('tastor_token');
  }

  /**
   * Valida el token actual contra el backend (POST /auth/autorizar).
   * Retorna los datos del usuario si el token sigue vigente.
   */
  autorizar(): Observable<{ user: any }> {
    return this.http.post<{ user: any }>(`${this.apiUrl}/autorizar`, {}).pipe(
      tap((res) => {
        if (res.user) {
          const normalized = this.normalizeUser(res.user);
          localStorage.setItem('tastor_user', JSON.stringify(normalized));
          this.currentUserSubject.next(normalized);
        }
      }),
    );
  }

  /**
   * Extiende la sesión emitiendo un nuevo token por otros 15 minutos (POST /auth/refrescar).
   */
  refrescar(): Observable<{ token: string; user?: any }> {
    return this.http.post<{ token: string; user?: any }>(`${this.apiUrl}/refrescar`, {}).pipe(
      tap((res) => {
        if (res.token) {
          localStorage.setItem('tastor_token', res.token);
        }
        if (res.user) {
          const normalized = this.normalizeUser(res.user);
          localStorage.setItem('tastor_user', JSON.stringify(normalized));
          this.currentUserSubject.next(normalized);
        }
      }),
    );
  }

  /**
   * Cierra la sesión activa limpiando el token y redirigiendo a /login.
   */
  logout(): void {
    localStorage.removeItem('tastor_token');
    localStorage.removeItem('tastor_user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  getUser(): User | null {
    return this.currentUserSubject.value || this.getStoredUser();
  }

  isAuthenticated(): boolean {
    return !!this.getToken() && !!this.getUser();
  }

  isAdmin(): boolean {
    const user = this.getUser();
    if (!user) return false;
    const rawRole = ((user as any).rol || (user as any).perfil || '')
      .toString()
      .toLowerCase()
      .trim();
    return rawRole === 'administrador' || rawRole === 'admin';
  }

  private getStoredUser(): User | null {
    const userJson = localStorage.getItem('tastor_user');
    if (!userJson) return null;
    try {
      return this.normalizeUser(JSON.parse(userJson));
    } catch {
      return null;
    }
  }
}
