import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { ModalComponent } from './shared/components/modal/modal.component';
import { AuthService } from './core/services/auth.service';
import { SessionTimerService } from './core/services/session-timer.service';
import { timeout, catchError, of } from 'rxjs';

/**
 * Componente Raíz de Tastor.
 * 
 * Responsabilidades en Sprint 3:
 * - Splash / Pantalla de Carga y Bienvenida: Valida el token con /auth/autorizar al entrar a la app.
 * - Conecta el SessionTimerService para el control de los 10/15 minutos de sesión.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, ModalComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  title = 'Tastor';
  isCheckingAuth = true;

  constructor(
    private authService: AuthService,
    private sessionTimer: SessionTimerService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const token = this.authService.getToken();

    // Temporizador de seguridad máximo: jamás quedarse trabado más de 1.2s bajo ninguna circunstancia
    const safetyTimer = setTimeout(() => {
      this.closeSplash();
    }, 1200);

    // Si no hay token guardado, mostramos brevemente la bienvenida y damos paso a la app
    if (!token) {
      setTimeout(() => {
        clearTimeout(safetyTimer);
        this.closeSplash();
      }, 700);
      return;
    }

    // Si hay token, consultar POST /auth/autorizar con timeout de 1 segundo
    this.authService
      .autorizar()
      .pipe(
        timeout(1000),
        catchError(() => of(null)),
      )
      .subscribe({
        next: (res: { user?: any } | null) => {
          clearTimeout(safetyTimer);
          if (res && res.user) {
            // Sesión válida: navegar directamente a publicaciones si estaba en la raíz, login o registro
            const path = window.location.pathname;
            if (path === '/' || path === '/login' || path === '/register' || path === '') {
              this.router.navigate(['/publicaciones']);
            }
          } else {
            // Token inválido o backend inalcanzable
            this.authService.logout();
          }
          this.closeSplash();
        },
      });
  }

  private closeSplash(): void {
    if (this.isCheckingAuth) {
      this.isCheckingAuth = false;
      this.cdr.detectChanges();
    }
  }
}
