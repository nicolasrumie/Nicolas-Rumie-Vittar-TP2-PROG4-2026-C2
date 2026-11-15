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
  ) {
    if (this.getToken()) {
      this.refreshProfile();
    }
  }

  refreshProfile(): void {
    this.http.get<User>(`${this.apiUrl}/profile`).subscribe({
      next: (user) => {
        if (user) {
          const normalized = this.normalizeUser(user);
          localStorage.setItem('tastor_user', JSON.stringify(normalized));
          this.currentUserSubject.next(normalized);
        }
      },
      error: () => {
        // Si falla silenciosamente (ej. backend sin /profile aún), conservar sesión local
      },
    });
  }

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

  register(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, formData);
  }

  login(credentials: { usuario: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap((res) => {
        this.saveSession(res);
      }),
    );
  }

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

  logout(): void {
    localStorage.removeItem('tastor_token');
    localStorage.removeItem('tastor_user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('tastor_token');
  }

  getUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  private getStoredUser(): User | null {
    const userJson = localStorage.getItem('tastor_user');
    if (!userJson) return null;
    try {
      return JSON.parse(userJson) as User;
    } catch {
      return null;
    }
  }
}

