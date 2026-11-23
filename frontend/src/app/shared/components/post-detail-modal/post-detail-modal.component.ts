import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  ChangeDetectorRef,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Post } from '../../../shared/models/post.model';
import { Comment } from '../../../shared/models/comment.model';
import { User } from '../../../shared/models/user.model';
import { CommentsService } from '../../../core/services/comments.service';
import { PostsService } from '../../../core/services/posts.service';
import { AuthService } from '../../../core/services/auth.service';
import { ModalService } from '../../../core/services/modal.service';
import { environment } from '../../../../environments/environment';

/**
 * Modal Detallado de Publicación con Paginación Acumulativa de Comentarios (Sprint 3).
 * 
 * Requerimientos cumplidos:
 * - Muestra la publicación en tamaño grande (título, descripción, imagen y métricas).
 * - Carga inicialmente los primeros 5 comentarios.
 * - Botón "Cargar más comentarios" que suma 5 comentarios acumulativamente sin borrar los previos.
 * - Caja de texto para agregar nuevos comentarios.
 * - Edición de comentarios propios por el autor (con distintivo "Editado").
 * - Se puede cerrar haciendo clic en el backdrop, en la 'X' o con la tecla Escape.
 */
@Component({
  selector: 'app-post-detail-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './post-detail-modal.component.html',
  styleUrls: ['./post-detail-modal.component.scss'],
})
export class PostDetailModalComponent implements OnInit {
  @Input({ required: true }) post!: Post;
  @Input() currentUserId?: string;
  @Input() isAdmin: boolean = false;

  @Output() close = new EventEmitter<void>();
  @Output() postLiked = new EventEmitter<{ postId: string; liked: boolean; count: number }>();
  @Output() postDeleted = new EventEmitter<string>();

  uploadsUrl = environment.uploadsUrl;
  currentUser: User | null = null;

  // Interacción de Me Gusta
  isLiked = false;
  likesCount = 0;
  isLiking = false;

  // Comentarios y Paginación acumulativa (de a 5)
  comments: Comment[] = [];
  totalComments = 0;
  readonly limit = 5;
  offset = 0;
  hasMore = false;
  isLoadingComments = false;
  isLoadingMore = false;

  // Nuevo comentario
  newCommentText = '';
  isSubmittingComment = false;

  // Edición de comentario
  editingCommentId: string | null = null;
  editingCommentText = '';
  isSavingEdit = false;

  constructor(
    private commentsService: CommentsService,
    private postsService: PostsService,
    private authService: AuthService,
    private modalService: ModalService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getUser();
    this.updateLikeState();
    this.loadComments(true);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.onClose();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }

  onClose(): void {
    this.close.emit();
  }

  private updateLikeState(): void {
    if (!this.post) return;
    this.likesCount = this.post.likes?.length || 0;
    const uid = this.currentUserId || this.currentUser?._id;
    if (uid && this.post.likes) {
      this.isLiked = this.post.likes.some((id: any) => {
        const strId = typeof id === 'object' && id?._id ? id._id.toString() : id?.toString();
        return strId === uid;
      });
    } else {
      this.isLiked = false;
    }
  }

  /**
   * Carga los comentarios de a 5.
   * Si reset es true, carga los primeros 5 desde el offset 0.
   * Si reset es false, suma 5 comentarios más acumulativamente.
   */
  loadComments(reset: boolean = false): void {
    if (!this.post?._id) return;

    if (reset) {
      this.offset = 0;
      this.isLoadingComments = true;
    } else {
      this.isLoadingMore = true;
    }

    this.commentsService
      .getComments(this.post._id, this.limit, this.offset)
      .subscribe({
        next: (res) => {
          if (reset) {
            this.comments = res.comments;
          } else {
            // Paginación acumulativa: anexar sin borrar los anteriores
            this.comments = [...this.comments, ...res.comments];
          }
          this.totalComments = res.totalComments;
          this.hasMore = res.hasMore;
          this.offset += res.comments.length;
          this.isLoadingComments = false;
          this.isLoadingMore = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.isLoadingComments = false;
          this.isLoadingMore = false;
          this.cdr.markForCheck();
        },
      });
  }

  /**
   * Carga la siguiente tanda de 5 comentarios.
   */
  loadMore(): void {
    if (!this.isLoadingMore && this.hasMore) {
      this.loadComments(false);
    }
  }

  submitComment(): void {
    const text = this.newCommentText.trim();
    if (!text) {
      this.modalService.showWarning(
        'Comentario vacío',
        'Escribe un texto antes de enviar tu comentario.',
      );
      return;
    }

    if (!this.currentUser) {
      this.modalService.showWarning(
        'Sesión requerida',
        'Debes iniciar sesión para comentar en esta publicación.',
      );
      return;
    }

    this.isSubmittingComment = true;
    this.commentsService.createComment(this.post._id, text).subscribe({
      next: (created) => {
        this.isSubmittingComment = false;
        this.newCommentText = '';
        this.comments.unshift(created);
        this.totalComments++;
        this.offset++;
        this.post.commentsCount = (this.post.commentsCount || 0) + 1;
        this.modalService.showSuccess(
          'Comentario publicado',
          'Tu comentario ya es visible para toda la comunidad.',
        );
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.isSubmittingComment = false;
        this.modalService.showError(
          'Error al comentar',
          err.error?.message || 'No se pudo publicar tu comentario.',
        );
        this.cdr.markForCheck();
      },
    });
  }

  startEditing(comment: Comment): void {
    this.editingCommentId = comment._id;
    this.editingCommentText = comment.texto;
  }

  cancelEditing(): void {
    this.editingCommentId = null;
    this.editingCommentText = '';
  }

  saveEdit(comment: Comment): void {
    const text = this.editingCommentText.trim();
    if (!text) {
      this.modalService.showWarning(
        'Comentario vacío',
        'El comentario no puede quedar en blanco.',
      );
      return;
    }

    if (text === comment.texto) {
      this.cancelEditing();
      return;
    }

    this.isSavingEdit = true;
    this.commentsService.updateComment(comment._id, text).subscribe({
      next: (updated) => {
        comment.texto = updated.texto;
        comment.modificado = true;
        this.isSavingEdit = false;
        this.cancelEditing();
        this.modalService.showSuccess(
          'Comentario actualizado',
          'Los cambios en tu comentario fueron guardados con éxito.',
        );
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.isSavingEdit = false;
        this.modalService.showError(
          'Error al editar',
          err.error?.message || 'No se pudo actualizar el comentario.',
        );
        this.cdr.markForCheck();
      },
    });
  }

  toggleLike(): void {
    if (this.isLiking) return;
    const uid = this.currentUserId || this.currentUser?._id;
    if (!uid) {
      this.modalService.showWarning(
        'Sesión Requerida',
        'Iniciá sesión para dar Me Gusta a esta publicación.',
      );
      return;
    }

    this.isLiking = true;
    const nextState = !this.isLiked;

    this.postsService.toggleLike(this.post._id, this.isLiked).subscribe({
      next: (res) => {
        this.isLiked = res.liked;
        this.likesCount = res.likesCount;
        this.isLiking = false;
        this.postLiked.emit({
          postId: this.post._id,
          liked: this.isLiked,
          count: this.likesCount,
        });
        this.cdr.markForCheck();
      },
      error: () => {
        this.isLiking = false;
        this.cdr.markForCheck();
      },
    });
  }

  async deletePost(): Promise<void> {
    const confirmed = await this.modalService.confirm(
      '¿Eliminar publicación?',
      'Esta acción dará de baja la publicación del muro de Tastor.',
      'Eliminar',
      'Cancelar',
    );

    if (!confirmed) return;

    this.postsService.deletePost(this.post._id).subscribe({
      next: () => {
        this.modalService.showSuccess(
          'Publicación eliminada',
          'La publicación fue dada de baja correctamente.',
        );
        this.postDeleted.emit(this.post._id);
        this.onClose();
      },
      error: (err) => {
        this.modalService.showError(
          'Error al eliminar',
          err.error?.message || 'No se pudo eliminar la publicación.',
        );
      },
    });
  }

  isAuthor(comment: Comment): boolean {
    // Regla de la cátedra: El rol administrador NO puede editar comentarios, solo dar de alta y baja publicaciones
    if (this.isAdmin || this.currentUser?.rol === 'administrador') {
      return false;
    }
    const uid = this.currentUserId || this.currentUser?._id;
    if (!uid || !comment.usuarioId) return false;
    const authorId =
      typeof comment.usuarioId === 'object' && comment.usuarioId?._id
        ? comment.usuarioId._id.toString()
        : comment.usuarioId?.toString();
    return authorId === uid;
  }

  get canDeletePost(): boolean {
    const uid = this.currentUserId || this.currentUser?._id;
    if (!uid || !this.post) return false;
    const authorId =
      typeof this.post.usuario === 'object' && this.post.usuario?._id
        ? this.post.usuario._id.toString()
        : this.post.usuario?.toString();
    return authorId === uid || this.isAdmin;
  }

  getAvatarUrl(fotoUrl?: string): string {
    if (!fotoUrl) return '';
    if (fotoUrl.startsWith('http://') || fotoUrl.startsWith('https://')) {
      return fotoUrl;
    }
    return `${this.uploadsUrl}${fotoUrl.startsWith('/') ? '' : '/'}${fotoUrl}`;
  }

  getPostImageUrl(url?: string): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return `${this.uploadsUrl}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  formatDate(date?: string | Date): string {
    if (!date) return '';
    const d = new Date(date);
    return isNaN(d.getTime()) ? '' : d.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
