import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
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

export function noFutureDateValidator(
  control: AbstractControl,
): ValidationErrors | null {
  if (!control.value) return null;
  const inputDate = new Date(control.value);
  if (isNaN(inputDate.getTime())) {
    return { invalidDate: true };
  }
  if (inputDate.getTime() > Date.now()) {
    return { futureDate: true };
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
export class RegisterComponent implements OnInit {
  registerForm: FormGroup;
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  photoTouched = false;
  maxDate: string = new Date().toISOString().split('T')[0];
  isLoading = false;
  showPassword = false;
  showRepeatPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private modalService: ModalService,
    private router: Router,
    private cdr: ChangeDetectorRef,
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
        fechaNacimiento: ['', [Validators.required, noFutureDateValidator]],
        descripcion: [''],
      },
      { validators: passwordMatchValidator },
    );
  }

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/publicaciones']);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.photoTouched = true;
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
        this.cdr.markForCheck();
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.selectedFile = null;
    this.imagePreview = null;
    this.photoTouched = true;
    this.cdr.markForCheck();
  }

  onSubmit(): void {
    this.photoTouched = true;

    if (!this.selectedFile) {
      this.registerForm.markAllAsTouched();
      this.modalService.showWarning(
        'Foto de perfil obligatoria',
        'Por favor seleccioná una imagen de perfil antes de crear tu cuenta.',
      );
      return;
    }

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      if (this.registerForm.get('fechaNacimiento')?.hasError('futureDate')) {
        this.modalService.showWarning(
          'Fecha de nacimiento inválida',
          'La fecha de nacimiento no puede ser una fecha futura.',
        );
        return;
      }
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

    formData.append('foto', this.selectedFile);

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
        const rawMsg = err.error?.message;
        const msg = Array.isArray(rawMsg)
          ? rawMsg[0]
          : rawMsg ||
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
