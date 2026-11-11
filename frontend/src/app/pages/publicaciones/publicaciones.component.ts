import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ModalService } from '../../core/services/modal.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-publicaciones',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './publicaciones.component.html',
  styleUrls: ['./publicaciones.component.scss'],
})
export class PublicacionesComponent implements OnInit {
  uploadsUrl = environment.uploadsUrl;

  liked = false;
  likesCount = 14;
  selectedCategory = 'Todas';

  categories = [
    'Todas',
    '✨ Novedades',
    '🎓 Vida Universitaria',
    '☕ Charlas',
    '💡 Ideas & Proyectos',
  ];

  constructor(
    public authService: AuthService,
    private modalService: ModalService,
  ) {}

  ngOnInit(): void {}

  toggleLike(): void {
    this.liked = !this.liked;
    this.likesCount += this.liked ? 1 : -1;
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
  }

  onSprint2Feature(feature: string): void {
    this.modalService.showInfo(
      'Próximamente',
      `Estamos terminando los últimos detalles para "${feature}". ¡Muy pronto vas a poder usarlo en el muro!`,
    );
  }

  getAvatarUrl(fotoUrl?: string): string {
    if (!fotoUrl) return '';
    if (fotoUrl.startsWith('http://') || fotoUrl.startsWith('https://')) {
      return fotoUrl;
    }
    return `${this.uploadsUrl}${fotoUrl.startsWith('/') ? '' : '/'}${fotoUrl}`;
  }
}
