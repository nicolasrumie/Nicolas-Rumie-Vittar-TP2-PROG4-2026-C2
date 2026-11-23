import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Post } from '../../models/post.model';
import { PostsService } from '../../../core/services/posts.service';
import { ModalService } from '../../../core/services/modal.service';
import { AuthService } from '../../../core/services/auth.service';
import { environment } from '../../../../environments/environment';
import { TimeAgoPipe } from '../../pipes/time-ago.pipe';
import { TruncatePipe } from '../../pipes/truncate.pipe';
import { ImgFallbackDirective } from '../../directives/img-fallback.directive';
import { CardHoverDirective } from '../../directives/card-hover.directive';

@Component({
  selector: 'app-post-card',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TimeAgoPipe,
    TruncatePipe,
    ImgFallbackDirective,
    CardHoverDirective,
  ],
  templateUrl: './post-card.component.html',
  styleUrls: ['./post-card.component.scss'],
})
export class PostCardComponent implements OnInit, OnChanges {
  @Input({ required: true }) post!: Post;
  @Input() currentUserId?: string;
  @Input() isAdmin: boolean = false;

  @Output() postDeleted = new EventEmitter<string>();
  @Output() postLiked = new EventEmitter<{ postId: string; liked: boolean; count: number }>();
  @Output() openDetail = new EventEmitter<Post>();

  isLiked: boolean = false;
  likesCount: number = 0;
  isLiking: boolean = false;
  isDeleting: boolean = false;

  uploadsUrl = environment.uploadsUrl;

  constructor(
    private postsService: PostsService,
    private modalService: ModalService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.updateLikeState();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['post'] || changes['currentUserId']) {
      this.updateLikeState();
    }
  }

  updateLikeState(): void {
    if (!this.post) return;
    this.likesCount = this.post.likes?.length || 0;
    const activeUserId = this.currentUserId || this.authService.getUser()?._id;
    if (activeUserId && this.post.likes) {
      this.isLiked = this.post.likes.some((id) => {
        const idStr = typeof id === 'string' ? id : (id as any)._id?.toString() || (id as any).toString();
        return idStr === activeUserId;
      });
    } else {
      this.isLiked = false;
    }
  }

  get canDelete(): boolean {
    if (!this.post) return false;
    if (this.isAdmin || this.authService.isAdmin()) return true;
    const activeUserId = this.currentUserId || this.authService.getUser()?._id;
    if (!activeUserId) return false;
    const authorId =
      typeof this.post.usuario === 'string'
        ? this.post.usuario
        : this.post.usuario?._id?.toString() || (this.post.usuario as any)?.id?.toString();
    return authorId === activeUserId;
  }

  getAvatarUrl(fotoUrl?: string): string {
    if (!fotoUrl) return '';
    if (fotoUrl.startsWith('http://') || fotoUrl.startsWith('https://')) {
      return fotoUrl;
    }
    return `${this.uploadsUrl}${fotoUrl.startsWith('/') ? '' : '/'}${fotoUrl}`;
  }

  getImageUrl(url?: string): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return `${this.uploadsUrl}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHours = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSec < 60) return 'Hace un momento';
    if (diffMin < 60) return `Hace ${diffMin} min`;
    if (diffHours < 24) return `Hace ${diffHours} h`;
    if (diffDays === 1) return 'Ayer';
    if (diffDays < 7) return `Hace ${diffDays} días`;

    return date.toLocaleDateString('es-AR', {
      day: 'numeric',
      month: 'short',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  }

  onOpenDetail(event?: MouseEvent): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.openDetail.emit(this.post);
  }

  toggleLike(): void {
    const activeUserId = this.currentUserId || this.authService.getUser()?._id;
    if (!activeUserId) {
      this.modalService.showWarning(
        'Iniciar Sesión',
        'Debes iniciar sesión para reaccionar a esta publicación.',
      );
      return;
    }

    if (this.isLiking) return;
    this.isLiking = true;

    const previousLiked = this.isLiked;
    const previousCount = this.likesCount;

    this.isLiked = !previousLiked;
    this.likesCount += this.isLiked ? 1 : -1;

    this.postsService.toggleLike(this.post._id, previousLiked).subscribe({
      next: (res) => {
        this.likesCount = res.likesCount;
        this.isLiked = res.liked;
        this.isLiking = false;
        this.postLiked.emit({
          postId: this.post._id,
          liked: this.isLiked,
          count: this.likesCount,
        });
      },
      error: (err) => {
        this.isLiked = previousLiked;
        this.likesCount = previousCount;
        this.isLiking = false;
        this.modalService.showError(
          'Error',
          err.error?.message || 'No se pudo actualizar tu reacción.',
        );
      },
    });
  }

  async confirmDelete(): Promise<void> {
    const confirmed = await this.modalService.confirm(
      'Eliminar Publicación',
      '¿Estás seguro de que deseas eliminar esta publicación? No volverá a ser visible en el feed.',
      'Eliminar',
      'Cancelar',
    );

    if (!confirmed) return;

    this.isDeleting = true;
    this.cdr.markForCheck();
    this.postsService.deletePost(this.post._id).subscribe({
      next: () => {
        this.isDeleting = false;
        this.postDeleted.emit(this.post._id);
        this.cdr.markForCheck();
        this.modalService.showSuccess(
          'Publicación Eliminada',
          'La publicación ha sido dada de baja correctamente.',
        );
      },
      error: (err) => {
        this.isDeleting = false;
        this.cdr.markForCheck();
        this.modalService.showError(
          'Error al eliminar',
          err.error?.message || 'No fue posible eliminar la publicación.',
        );
      },
    });
  }
}
