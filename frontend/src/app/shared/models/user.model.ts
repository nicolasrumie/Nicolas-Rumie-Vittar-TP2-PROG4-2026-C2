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
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  token?: string;
  message?: string;
}
