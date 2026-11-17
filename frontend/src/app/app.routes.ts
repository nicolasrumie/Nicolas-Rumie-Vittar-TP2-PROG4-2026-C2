import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { PublicacionesComponent } from './pages/publicaciones/publicaciones.component';
import { PublicacionDetalleComponent } from './pages/publicacion-detalle/publicacion-detalle.component';
import { PerfilComponent } from './pages/perfil/perfil.component';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'publicaciones', pathMatch: 'full' },
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [guestGuard],
    title: 'Tastor — Iniciar Sesión',
  },
  {
    path: 'register',
    component: RegisterComponent,
    canActivate: [guestGuard],
    title: 'Tastor — Registro',
  },
  {
    path: 'publicaciones',
    component: PublicacionesComponent,
    canActivate: [authGuard],
    title: 'Tastor — Publicaciones',
  },
  {
    path: 'publicaciones/:id',
    component: PublicacionDetalleComponent,
    canActivate: [authGuard],
    title: 'Tastor — Publicación',
  },
  {
    path: 'perfil',
    component: PerfilComponent,
    canActivate: [authGuard],
    title: 'Tastor — Mi Perfil',
  },
  { path: '**', redirectTo: 'publicaciones' },
];
