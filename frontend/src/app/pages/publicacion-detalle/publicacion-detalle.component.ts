import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PostsService } from '../../core/services/posts.service';
import { CommentsService } from '../../core/services/comments.service';
import { AuthService } from '../../core/services/auth.service';
import { ModalService } from '../../core/services/modal.service';
import { Post } from '../../shared/models/post.model';
import { Comment } from '../../shared/models/comment.model';
import { User } from '../../shared/models/user.model';
import { environment } from '../../../environments/environment';

/**
 * Componente de Vista Detallada de Publicación (Sprint 3).
 * 
 * Requerimientos de la Cátedra:
 * 1. Pantalla dedicada para visualizar la publicación en tamaño grande.
 * 2. Caja de texto para agregar nuevos comentarios.
 * 3. Listado de comentarios ordenados uno debajo de otro (más recientes primero).
 * 4. Paginación de comentarios con botón "Cargar más" (acumulativo, sin borrar los anteriores).
 * 5. Edición de comentarios: el autor puede editar su propio comentario.
 *    Los modificados muestran el distintivo "Editado".
 */
@Component({
  selector: 'app-publicacion-detalle',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './publicacion-detalle.component.html',
  styleUrls: ['./publicacion-detalle.component.scss'],
})
export class PublicacionDetalleComponent implements OnInit {
  postId = '';
  post: Post | null = null;
  currentUser: User | null = null;

  isLoadingPost = true;
  postNotFound = false;

  // Interacción de Me Gusta
  isLiked = false;
  likesCount = 0;
  isLiking = false;

  // Comentarios
  comments: Comment[] = [];
  totalComments = 0;
  limit = 5;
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
    private route: ActivatedRoute,
    private router: Router,
    private postsService: PostsService,
    private commentsService: CommentsService,
    private authService: AuthService,
    private modalService: ModalService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getUser();
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.postId = id;
        this.loadPost();
        this.loadComments(true);
      } else {
        this.router.navigate(['/publicaciones']);
      }
    });
  }

  /**
   * Carga los datos de la publicación individual desde el backend.
   */
  loadPost(): void {
    this.isLoadingPost = true;
    this.postNotFound = false;

    this.postsService.getPostById(this.postId).subscribe({
      next: (post) => {
        this.post = post;
        this.isLoadingPost = false;
        this.likesCount = post.likes?.length || 0;
        const currentUserId = this.currentUser?._id;
        this.isLiked = currentUserId
          ? (post.likes || []).some((uid) => uid.toString() === currentUserId)
          : false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.isLoadingPost = false;
        this.postNotFound = true;
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Carga los comentarios de la publicación con soporte de paginación acumulativa.
   */
  loadComments(reset: boolean = false): void {
    if (reset) {
      this.offset = 0;
      this.isLoadingComments = true;
    } else {
      this.isLoadingMore = true;
    }

    this.commentsService
      .getComments(this.postId, this.limit, this.offset)
      .subscribe({
        next: (res) => {
          if (reset) {
            this.comments = res.comments;
          } else {
            // Paginación acumulativa: anexamos los nuevos sin borrar los existentes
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
   * Cargar más comentarios (botón acumulativo).
   */
  loadMore(): void {
    if (!this.isLoadingMore && this.hasMore) {
      this.loadComments(false);
    }
  }

  /**
   * Publica un nuevo comentario vinculado al usuario activo.
   */
  submitComment(): void {
    const text = this.newCommentText.trim();
    if (!text) {
      this.modalService.showWarning(
        'Comentario vacío',
        'Por favor, ingresá un comentario antes de publicar.',
      );
      return;
    }

    this.isSubmittingComment = true;
    this.commentsService.createComment(this.postId, text).subscribe({
      next: (created) => {
        // Se coloca al principio (los más recientes primero)
        this.comments.unshift(created);
        this.totalComments++;
        this.newCommentText = '';
        this.isSubmittingComment = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.isSubmittingComment = false;
        const msg = err.error?.message || 'No se pudo publicar el comentario.';
        this.modalService.showError('Error al comentar', msg);
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Determina si el comentario pertenece al usuario actualmente logueado.
   */
  isAuthor(comment: Comment): boolean {
    if (!this.currentUser) return false;
    // Regla de la cátedra: El rol administrador NO puede editar comentarios, solo dar de alta y baja publicaciones
    if (this.currentUser.rol === 'administrador') {
      return false;
    }
    const authorId =
      typeof comment.usuarioId === 'object' && comment.usuarioId?._id
        ? comment.usuarioId._id
        : comment.usuarioId;
    return authorId === this.currentUser._id;
  }

  /**
   * Inicia el modo de edición en un comentario propio.
   * Regla de la cátedra: solo el autor puede editar.
   */
  startEditing(comment: Comment): void {
    if (!this.isAuthor(comment)) return;
    this.editingCommentId = comment._id;
    this.editingCommentText = comment.texto;
  }

  /**
   * Cancela la edición activa.
   */
  cancelEditing(): void {
    this.editingCommentId = null;
    this.editingCommentText = '';
  }

  /**
   * Guarda el comentario editado en el backend y activa el badge 'Editado'.
   */
  saveEdit(comment: Comment): void {
    if (!this.isAuthor(comment)) return;
    const text = this.editingCommentText.trim();
    if (!text) {
      this.modalService.showWarning(
        'Texto requerido',
        'El comentario editado no puede estar vacío.',
      );
      return;
    }

    this.isSavingEdit = true;
    this.commentsService.updateComment(comment._id, text).subscribe({
      next: (updated) => {
        comment.texto = updated.texto;
        comment.modificado = true; // Activa el distintivo "Editado"
        this.cancelEditing();
        this.isSavingEdit = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.isSavingEdit = false;
        const msg = err.error?.message || 'No se pudo editar el comentario.';
        this.modalService.showError('Error al editar', msg);
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Toggle interactivo de Me Gusta en la publicación.
   */
  toggleLike(): void {
    if (!this.post || this.isLiking) return;

    this.isLiking = true;
    this.postsService.toggleLike(this.post._id, this.isLiked).subscribe({
      next: (res) => {
        this.isLiked = res.liked;
        this.likesCount = res.likesCount;
        this.isLiking = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.isLiking = false;
        this.cdr.markForCheck();
      },
    });
  }

  getAvatarUrl(fotoUrl?: string): string {
    if (!fotoUrl) return '';
    if (fotoUrl.startsWith('http://') || fotoUrl.startsWith('https://')) {
      return fotoUrl;
    }
    return `${environment.uploadsUrl}/${fotoUrl}`;
  }

  getImageUrl(url?: string): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return `${environment.uploadsUrl}/${url}`;
  }

  formatDate(dateStr?: string | Date): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
