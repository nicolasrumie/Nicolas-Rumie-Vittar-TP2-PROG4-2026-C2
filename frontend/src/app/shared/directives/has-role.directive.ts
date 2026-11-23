import {
  Directive,
  Input,
  TemplateRef,
  ViewContainerRef,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

/**
 * Directiva Estructural Personalizada: HasRoleDirective (`*appHasRole`)
 *
 * ¿Qué hace?
 * Muestra u oculta condicionalmente elementos del DOM en base al rol
 * del usuario actualmente autenticado en la sesión.
 *
 * ¿Cómo funciona?
 * 1. Recibe un arreglo de roles o un string con el rol requerido (ej. `['administrador']`).
 * 2. Se suscribe a `currentUser$` del `AuthService` para reaccionar a cambios de sesión.
 * 3. Si el rol del usuario coincide con alguno de los permitidos, renderiza la vista
 *    usando `ViewContainerRef.createEmbeddedView()`.
 * 4. Si el rol no coincide (o no hay usuario logueado), destruye el elemento del DOM
 *    usando `ViewContainerRef.clear()`, impidiendo que el HTML se exponga en el navegador.
 *
 * Ejemplos de uso:
 * ```html
 * <!-- Solo visible para administradores -->
 * <button *appHasRole="['administrador']" (click)="openAdminPanel()">
 *   Panel de Control
 * </button>
 *
 * <!-- Visible para usuario o administrador -->
 * <div *appHasRole="['usuario', 'administrador']">
 *   Contenido general
 * </div>
 * ```
 */
@Directive({
  selector: '[appHasRole]',
  standalone: true,
})
export class HasRoleDirective implements OnInit, OnDestroy {
  private allowedRoles: string[] = [];
  private isViewCreated = false;
  private authSubscription?: Subscription;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private authService: AuthService,
  ) {}

  @Input('appHasRole') set roles(value: string[] | string) {
    if (Array.isArray(value)) {
      this.allowedRoles = value.map((r) => r.toLowerCase().trim());
    } else if (typeof value === 'string') {
      this.allowedRoles = [value.toLowerCase().trim()];
    } else {
      this.allowedRoles = [];
    }
    this.updateView();
  }

  ngOnInit(): void {
    this.authSubscription = this.authService.currentUser$.subscribe(() => {
      this.updateView();
    });
  }

  ngOnDestroy(): void {
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
  }

  private updateView(): void {
    const user = this.authService.getUser();
    const rawRole = (user?.rol || (user as any)?.perfil || '')
      .toString()
      .toLowerCase()
      .trim();

    const hasPermission =
      this.allowedRoles.length === 0 || this.allowedRoles.includes(rawRole);

    if (hasPermission && !this.isViewCreated) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.isViewCreated = true;
    } else if (!hasPermission && this.isViewCreated) {
      this.viewContainer.clear();
      this.isViewCreated = false;
    }
  }
}
