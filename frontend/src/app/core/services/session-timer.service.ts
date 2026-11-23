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
   * Inicia el temporizador calculando el aviso y el cierre a partir del timestamp
   * de expiración (`exp`) decodificado del JWT, evitando desincronizaciones con el backend.
   */
  startTimer(): void {
    this.stopTimer();
    this.isModalOpen = false;

    const token = this.authService.getToken();
    if (!token) return;

    const decoded = this.authService.getDecodedToken(token);
    if (!decoded || !decoded.exp) return;

    const expirationDateMs = decoded.exp * 1000;
    const now = Date.now();
    const totalRemainingMs = expirationDateMs - now;

    // Si el token ya venció en el backend, forzar cierre inmediato
    if (totalRemainingMs <= 0) {
      this.authService.logout();
      return;
    }

    // Detección automática del tiempo de gracia:
    // - En modo pruebas (duración total <= 60s, ej. 15s): aviso a los 10s, gracia de 5s.
    // - En producción (duración normal 15m): aviso a los 10m, gracia de 5m.
    const isTestMode = totalRemainingMs <= 60 * 1000;
    const graceTime = isTestMode ? 5 * 1000 : this.GRACE_TIME;

    // El aviso se dispara cuando falte el tiempo de gracia para el vencimiento
    const timeUntilWarning = totalRemainingMs - graceTime;

    console.log(
      `[SessionTimer] Token detectado. Expira en ${(totalRemainingMs / 1000).toFixed(1)}s (a las ${new Date(expirationDateMs).toLocaleTimeString()}). Aviso en ${(Math.max(0, timeUntilWarning) / 1000).toFixed(1)}s.`,
    );

    // 1. Programar SIEMPRE el cierre forzoso al expirar exactamente el tiempo de vida del JWT
    this.ngZone.runOutsideAngular(() => {
      this.expirationTimeout = setTimeout(() => {
        this.ngZone.run(() => {
          console.warn('[SessionTimer] ¡Venció el token JWT! Cerrando sesión automáticamente...');
          this.stopTimer();
          this.authService.logout();
        });
      }, totalRemainingMs);
    });

    // 2. Programar el aviso de advertencia para extender la sesión
    if (timeUntilWarning > 0) {
      this.ngZone.runOutsideAngular(() => {
        this.warningTimeout = setTimeout(() => {
          this.ngZone.run(() => {
            console.log('[SessionTimer] Mostrando modal para extender sesión...');
            this.promptExtendSession(expirationDateMs, graceTime);
          });
        }, timeUntilWarning);
      });
    } else {
      // Ya estamos dentro de los últimos segundos/minutos de gracia: mostrar alerta ya
      this.promptExtendSession(expirationDateMs, graceTime);
    }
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
   * Muestra el modal de confirmación sincrónico con la expiración real del token.
   */
  private promptExtendSession(
    expirationDateMs?: number,
    graceTimeMs: number = this.GRACE_TIME,
  ): void {
    if (this.isModalOpen) return;
    this.isModalOpen = true;

    // Guarda el token actual para verificar que sigue siendo la misma sesión
    const sessionTokenAtPrompt = this.authService.getToken();

    // Calcular el tiempo restante exacto hasta exp para el cierre forzoso
    const tokenExpMs =
      expirationDateMs ??
      (this.authService.getDecodedToken(sessionTokenAtPrompt)?.exp
        ? this.authService.getDecodedToken(sessionTokenAtPrompt).exp * 1000
        : undefined);

    const remainingUntilExp = tokenExpMs
      ? Math.max(0, tokenExpMs - Date.now())
      : graceTimeMs;

    // Si pasan los segundos/minutos de gracia restantes sin respuesta, se fuerza el logout exacto al vencer el token
    this.expirationTimeout = setTimeout(() => {
      if (this.isModalOpen) {
        this.isModalOpen = false;
        this.modalService.close();
        this.authService.logout();
      }
    }, remainingUntilExp);

    // Mensaje adaptado según si estamos en modo prueba (segundos) o estándar (minutos)
    const isShortMode = remainingUntilExp <= 30 * 1000;
    const warningMessage = isShortMode
      ? `Por seguridad, tu sesión vencerá en ${Math.max(1, Math.round(remainingUntilExp / 1000))} segundos. ¿Deseas extenderla?`
      : 'Por seguridad, tu sesión vencerá en 5 minutos. ¿Deseas extenderla por otros 15 minutos?';

    // Modal amigable con temática Tastor
    this.modalService
      .confirm(
        'Tu sesión está por expirar',
        warningMessage,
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
              this.startTimer(); // Reinicia el contador sincronizado con el nuevo exp del JWT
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
