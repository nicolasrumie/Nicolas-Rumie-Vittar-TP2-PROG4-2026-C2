import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { PublicacionesComponent } from './pages/publicaciones/publicaciones.component';
import { PerfilComponent } from './pages/perfil/perfil.component';
import { MisPublicacionesComponent } from './pages/mis-publicaciones/mis-publicaciones.component';

export const routes: Routes = [
  { path: '', redirectTo: 'publicaciones', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'publicaciones', component: PublicacionesComponent },
  { path: 'mis-publicaciones', component: MisPublicacionesComponent },
  { path: 'perfil', component: PerfilComponent },
  { path: '**', redirectTo: 'publicaciones' },
];

