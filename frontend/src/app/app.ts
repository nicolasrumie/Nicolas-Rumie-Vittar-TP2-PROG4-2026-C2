import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { ModalComponent } from './shared/components/modal/modal.component';
import { AuthService } from './core/services/auth.service';
import { SessionTimerService } from './core/services/session-timer.service';

/**
 * Componente Raíz de Tastor.
 * 
 * Responsabilidades en Sprint 3:
 * - Splash / Pantalla de Carga: Valida el token con /auth/autorizar al entrar a la app.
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
  ) {}

  ngOnInit(): void {
    const token = this.authService.getToken();

    // Si no hay token guardado, mostramos brevemente la pantalla de bienvenida y pasamos a la app
    if (!token) {
      setTimeout(() => {
        this.isCheckingAuth = false;
      }, 750);
      return;
    }

    // Si hay token, consultar POST /auth/autorizar contra el backend
    this.authService.autorizar().subscribe({
      next: () => {
        setTimeout(() => {
          this.isCheckingAuth = false;
          // Si el usuario estaba en la raíz o login con sesión válida, navegar al muro
          const path = window.location.pathname;
          if (path === '/' || path === '/login' || path === '/register') {
            this.router.navigate(['/publicaciones']);
          }
        }, 450);
      },
      error: () => {
        // Token expirado o inválido: limpiamos y mostramos login
        this.isCheckingAuth = false;
        this.authService.logout();
      },
    });
  }
}
