import { Injectable, NgZone } from '@angular/core';
import { AuthService } from './auth.service';
import { ModalService } from './modal.service';

/**
 * Servicio del Temporizador de Sesión (Regla de los 10/15 minutos - Sprint 3).
 * 
 * Requisitos de la cátedra:
 * - El token JWT vence a los 15 minutos en el backend.
 * - A los 10 minutos de sesión activa, muestra un modal de advertencia avisando
 *   que quedan 5 minutos y pregunta si desea extender la sesión.
 * - Si el usuario acepta, invoca a /auth/refrescar y reinicia el contador.
 * - Si rechaza o transcurren los 5 minutos restantes, cierra la sesión automáticamente.
 */
@Injectable({
  providedIn: 'root',
})
export class SessionTimerService {
  // 10 minutos en milisegundos (aviso previo)
  private readonly WARNING_TIME = 10 * 60 * 1000;
  // 5 minutos de gracia restantes (tiempo total de vida: 15 minutos)
  private readonly GRACE_TIME = 5 * 60 * 1000;

  private warningTimeout: any = null;
  private expirationTimeout: any = null;
  private isModalOpen = false;

  constructor(
    private authService: AuthService,
    private modalService: ModalService,
    private ngZone: NgZone,
  ) {
    // Inicia o detiene el temporizador según el estado de la sesión
    this.authService.currentUser$.subscribe((user) => {
      if (user && this.authService.getToken()) {
        this.startTimer();
      } else {
        this.stopTimer();
      }
    });
  }

  /**
   * Inicia el temporizador de 10 minutos.
   */
  startTimer(): void {
    this.stopTimer();
    this.isModalOpen = false;

    // Se corre por fuera de la zona de Angular para no disparar ciclos de detección innecesarios
    this.ngZone.runOutsideAngular(() => {
      this.warningTimeout = setTimeout(() => {
        this.ngZone.run(() => {
          this.promptExtendSession();
        });
      }, this.WARNING_TIME);
    });
  }

  /**
   * Detiene y limpia todos los timers en ejecución.
   */
  stopTimer(): void {
    if (this.warningTimeout) {
      clearTimeout(this.warningTimeout);
      this.warningTimeout = null;
    }
    if (this.expirationTimeout) {
      clearTimeout(this.expirationTimeout);
      this.expirationTimeout = null;
    }
    if (this.isModalOpen) {
      this.modalService.close();
      this.isModalOpen = false;
    }
  }

  /**
   * Muestra el modal de confirmación a los 10 minutos (o al tiempo configurado).
   */
  private promptExtendSession(): void {
    if (this.isModalOpen) return;
    this.isModalOpen = true;

    // Guarda el token actual para verificar que sigue siendo la misma sesión
    const sessionTokenAtPrompt = this.authService.getToken();

    // Si pasan los minutos de gracia restantes sin respuesta, se fuerza el logout
    this.expirationTimeout = setTimeout(() => {
      if (this.isModalOpen) {
        this.isModalOpen = false;
        this.modalService.close();
        this.authService.logout();
      }
    }, this.GRACE_TIME);

    // Modal amigable con temática Tastor
    this.modalService
      .confirm(
        'Tu sesión está por expirar',
        'Por seguridad, tu sesión vencerá en 5 minutos. ¿Deseas extenderla por otros 15 minutos?',
        'Extender Sesión',
        'Cerrar Sesión',
      )
      .then((accepted) => {
        this.isModalOpen = false;
        if (this.expirationTimeout) {
          clearTimeout(this.expirationTimeout);
          this.expirationTimeout = null;
        }

        // Si la sesión ya expiró, fue cerrada o el usuario inició otra sesión, descartar
        const currentToken = this.authService.getToken();
        if (!currentToken || currentToken !== sessionTokenAtPrompt) {
          return;
        }

        if (accepted) {
          // El usuario eligió extender: llamamos a /auth/refrescar
          this.authService.refrescar().subscribe({
            next: () => {
              this.modalService.showSuccess(
                'Sesión Extendida',
                'Tu sesión ha sido renovada exitosamente por 15 minutos más.',
              );
              this.startTimer(); // Reinicia el contador de 10 minutos
            },
            error: () => {
              this.authService.logout();
            },
          });
        } else {
          // El usuario canceló o eligió salir
          this.authService.logout();
        }
      });
  }
}
