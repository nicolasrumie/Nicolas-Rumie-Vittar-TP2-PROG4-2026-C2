export interface User {
  _id: string;
  nombre: string;
  apellido: string;
  correo: string;
  nombreUsuario: string;
  fechaNacimiento: string | Date;
  descripcion?: string;
  fotoUrl?: string;
  rol: 'usuario' | 'administrador';
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  message?: string;
}

