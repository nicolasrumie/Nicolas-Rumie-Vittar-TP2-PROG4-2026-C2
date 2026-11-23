import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterModule } from '@angular/router';
import {
  AdminService,
  AdminUser,
} from '../../core/services/admin.service';
import { AuthService } from '../../core/services/auth.service';
import { ModalService } from '../../core/services/modal.service';
import { RoleBadgePipe } from '../../shared/pipes/role-badge.pipe';
import { ImgFallbackDirective } from '../../shared/directives/img-fallback.directive';
import { CardHoverDirective } from '../../shared/directives/card-hover.directive';
import { environment } from '../../../environments/environment';

/**
 * Validador para asegurar que la fecha de nacimiento no sea futura.
 */
function notFutureDate(control: any) {
  if (!control.value) return null;
  const selectedDate = new Date(control.value);
  const now = new Date();
  return selectedDate > now ? { futureDate: true } : null;
}

/**
 * Componente del Dashboard de Usuarios (Sprint 4).
 *
 * Exclusivo para administradores:
 * - Lista de usuarios con búsqueda dinámica y badges de estado.
 * - Formulario para creación de nuevo usuario con radio buttons obligatorios de rol.
 * - Alta y baja lógica con confirmación por modal.
 */
@Component({
  selector: 'app-dashboard-usuarios',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    RoleBadgePipe,
    ImgFallbackDirective,
    CardHoverDirective,
  ],
  templateUrl: './dashboard-usuarios.component.html',
  styleUrls: ['./dashboard-usuarios.component.scss'],
})
export class DashboardUsuariosComponent implements OnInit {
  users: AdminUser[] = [];
  filteredUsers: AdminUser[] = [];
  searchTerm = '';
  isLoading = false;
  isSubmitting = false;
  showCreateModal = false;
  currentUserId = '';

  userForm: FormGroup;
  uploadsUrl = environment.uploadsUrl;

  constructor(
    private adminService: AdminService,
    private authService: AuthService,
    private modalService: ModalService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
  ) {
    this.userForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellido: ['', [Validators.required, Validators.minLength(2)]],
      correo: ['', [Validators.required, Validators.email]],
      nombreUsuario: ['', [Validators.required, Validators.minLength(3)]],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(/^(?=.*[A-Z])(?=.*\d)/),
        ],
      ],
      fechaNacimiento: ['', [Validators.required, notFutureDate]],
      descripcion: [''],
      rol: ['usuario', [Validators.required]],
    });
  }

  ngOnInit(): void {
    const user = this.authService.getUser();
    this.currentUserId = user?._id || (user as any)?.id || '';
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.adminService.getUsers().subscribe({
      next: (res) => {
        this.users = res.users || [];
        this.applyFilter();
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.isLoading = false;
        this.modalService.showError(
          'Error al cargar usuarios',
          err.error?.message || 'No se pudo obtener la lista de usuarios.',
        );
        this.cdr.markForCheck();
      },
    });
  }

  onSearch(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value.toLowerCase().trim();
    this.applyFilter();
  }

  applyFilter(): void {
    if (!this.searchTerm) {
      this.filteredUsers = [...this.users];
      return;
    }

    this.filteredUsers = this.users.filter((u) => {
      const matchName = `${u.nombre} ${u.apellido}`.toLowerCase().includes(this.searchTerm);
      const matchUsername = u.nombreUsuario.toLowerCase().includes(this.searchTerm);
      const matchEmail = u.correo.toLowerCase().includes(this.searchTerm);
      return matchName || matchUsername || matchEmail;
    });
  }

  openCreateModal(): void {
    this.userForm.reset({ rol: 'usuario' });
    this.showCreateModal = true;
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
    this.userForm.reset({ rol: 'usuario' });
  }

  submitCreate(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      this.modalService.showWarning(
        'Formulario Incompleto',
        'Por favor completa todos los campos obligatorios con un formato válido.',
      );
      return;
    }

    this.isSubmitting = true;
    const payload = this.userForm.value;

    this.adminService.createUser(payload).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.closeCreateModal();
        this.modalService.showSuccess(
          'Usuario Creado',
          `El usuario @${res.user.nombreUsuario} fue creado exitosamente con rol ${res.user.rol}.`,
        );
        this.loadUsers();
      },
      error: (err) => {
        this.isSubmitting = false;
        this.modalService.showError(
          'Error al crear usuario',
          err.error?.message || 'No se pudo registrar el nuevo usuario.',
        );
        this.cdr.markForCheck();
      },
    });
  }

  async toggleUserStatus(user: AdminUser): Promise<void> {
    if (user._id === this.currentUserId) {
      this.modalService.showWarning(
        'Operación Denegada',
        'No puedes deshabilitar tu propia cuenta de administrador.',
      );
      return;
    }

    const isDeactivating = user.activo;
    const title = isDeactivating ? '¿Deshabilitar usuario?' : '¿Habilitar usuario?';
    const message = isDeactivating
      ? `Esta acción suspenderá el acceso de @${user.nombreUsuario} a la plataforma.`
      : `Esta acción reactivará la cuenta de @${user.nombreUsuario} permitiéndole volver a iniciar sesión.`;
    const confirmBtn = isDeactivating ? 'Deshabilitar' : 'Habilitar';

    const confirmed = await this.modalService.confirm(
      title,
      message,
      confirmBtn,
      'Cancelar',
    );

    if (!confirmed) return;

    const request$ = isDeactivating
      ? this.adminService.deactivateUser(user._id)
      : this.adminService.activateUser(user._id);

    request$.subscribe({
      next: (res) => {
        user.activo = res.user.activo;
        const msg = isDeactivating
          ? `El usuario @${user.nombreUsuario} fue deshabilitado.`
          : `El usuario @${user.nombreUsuario} fue habilitado correctamente.`;
        this.modalService.showSuccess('Estado Actualizado', msg);
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.modalService.showError(
          'Error al actualizar',
          err.error?.message || 'No se pudo modificar el estado del usuario.',
        );
      },
    });
  }

  getAvatarUrl(fotoUrl?: string): string {
    if (!fotoUrl) return '';
    if (fotoUrl.startsWith('http://') || fotoUrl.startsWith('https://')) {
      return fotoUrl;
    }
    return `${this.uploadsUrl}${fotoUrl.startsWith('/') ? '' : '/'}${fotoUrl}`;
  }

  isFieldInvalid(name: string): boolean {
    const field = this.userForm.get(name);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
