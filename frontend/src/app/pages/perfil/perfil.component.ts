import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './perfil.component.html',
  styleUrls: ['./perfil.component.scss'],
})
export class PerfilComponent {
  uploadsUrl = environment.uploadsUrl;
  activeTab: 'info' | 'publicaciones' | 'actividad' = 'info';

  stats = {
    publicaciones: 0,
    seguidores: 18,
    siguiendo: 12,
  };

  constructor(public authService: AuthService) {}

  setActiveTab(tab: 'info' | 'publicaciones' | 'actividad'): void {
    this.activeTab = tab;
  }

  getAvatarUrl(fotoUrl?: string): string {
    if (!fotoUrl) return '';
    if (fotoUrl.startsWith('http://') || fotoUrl.startsWith('https://')) {
      return fotoUrl;
    }
    return `${this.uploadsUrl}${fotoUrl.startsWith('/') ? '' : '/'}${fotoUrl}`;
  }
}

