import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { environment } from '../../../../environments/environment';
import { HasRoleDirective } from '../../directives/has-role.directive';
import { ImgFallbackDirective } from '../../directives/img-fallback.directive';
import { RoleBadgePipe } from '../../pipes/role-badge.pipe';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    HasRoleDirective,
    ImgFallbackDirective,
    RoleBadgePipe,
  ],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent {
  uploadsUrl = environment.uploadsUrl;

  constructor(public authService: AuthService) {}

  getAvatarUrl(fotoUrl?: string): string {
    if (!fotoUrl) return '';
    if (fotoUrl.startsWith('http://') || fotoUrl.startsWith('https://')) {
      return fotoUrl;
    }
    return `${this.uploadsUrl}${fotoUrl.startsWith('/') ? '' : '/'}${fotoUrl}`;
  }

  onLogout(): void {
    this.authService.logout();
  }
}

