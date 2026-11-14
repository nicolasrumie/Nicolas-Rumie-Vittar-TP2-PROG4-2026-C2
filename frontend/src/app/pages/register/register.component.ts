import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ModalService } from '../../core/services/modal.service';

export function passwordMatchValidator(
  control: AbstractControl,
): ValidationErrors | null {
  const password = control.get('password');
  const repetir = control.get('repetirPassword');
  if (password && repetir && password.value !== repetir.value) {
    repetir.setErrors({ passwordMismatch: true });
    return { passwordMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent {
  registerForm: FormGroup;
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  isLoading = false;
  showPassword = false;
  showRepeatPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private modalService: ModalService,
    private router: Router,
  ) {
    this.registerForm = this.fb.group(
      {
        nombre: ['', [Validators.required, Validators.minLength(2)]],
        apellido: ['', [Validators.required, Validators.minLength(2)]],
        correo: ['', [Validators.required, Validators.email]],
        nombreUsuario: [
          '',
          [
            Validators.required,
            Validators.minLength(3),
            Validators.pattern(/^[a-zA-Z0-9_]+$/),
          ],
        ],
        password: [
          '',
          [
            Validators.required,
            Validators.minLength(8),
            Validators.pattern(/^(?=.*[A-Z])(?=.*\d).{8,}$/),
          ],
        ],
        repetirPassword: ['', [Validators.required]],
        fechaNacimiento: ['', [Validators.required]],
        descripcion: [''],
        rol: ['usuario', [Validators.required]],
      },
      { validators: passwordMatchValidator },
    );
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];

      if (!file.type.match(/image\/(jpeg|jpg|png|webp)/)) {
        this.modalService.showError(
          'Formato no permitido',
          'Por favor selecciona una imagen válida (JPG, PNG o WEBP)',
        );
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        this.modalService.showError(
          'Archivo muy grande',
          'La imagen no debe superar los 5 MB',
        );
        return;
      }

      this.selectedFile = file;

      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.selectedFile = null;
    this.imagePreview = null;
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      this.modalService.showWarning(
        'Formulario incompleto',
        'Por favor verifica los campos marcados en rojo antes de continuar.',
      );
      return;
    }

    this.isLoading = true;
    const formValues = this.registerForm.value;
    const formData = new FormData();

    Object.keys(formValues).forEach((key) => {
      formData.append(key, formValues[key]);
    });

    if (this.selectedFile) {
      formData.append('foto', this.selectedFile);
    }

    this.authService.register(formData).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.modalService.showSuccess(
          '¡Cuenta creada con éxito!',
          `Bienvenido a Tastor, ${res.user.nombre}. Ahora podés iniciar sesión con tus credenciales.`,
        );
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.isLoading = false;
        const msg =
          err.error?.message ||
          'Ocurrió un error al registrar el usuario. Intenta nuevamente.';
        this.modalService.showError('Error en el Registro', msg);
      },
    });
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleRepeatPassword(): void {
    this.showRepeatPassword = !this.showRepeatPassword;
  }

  getPasswordStrength(): { score: number; label: string; color: string; width: string } {
    const pwd = this.registerForm.get('password')?.value || '';
    if (!pwd) return { score: 0, label: 'Sin ingresar', color: 'bg-slate-700', width: 'w-0' };
    
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd) || pwd.length >= 12) score++;

    if (score === 1) return { score: 1, label: 'Débil', color: 'bg-rose-500', width: 'w-1/4' };
    if (score === 2) return { score: 2, label: 'Regular', color: 'bg-amber-500', width: 'w-2/4' };
    if (score === 3) return { score: 3, label: 'Buena', color: 'bg-yellow-400', width: 'w-3/4' };
    return { score: 4, label: 'Excelente', color: 'bg-emerald-400', width: 'w-full' };
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}

