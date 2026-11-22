import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { PostsService } from '../../core/services/posts.service';
import { ModalService } from '../../core/services/modal.service';
import { Post } from '../../shared/models/post.model';
import { User } from '../../shared/models/user.model';
import { PostCardComponent } from '../../shared/components/post-card/post-card.component';
import { PostDetailModalComponent } from '../../shared/components/post-detail-modal/post-detail-modal.component';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-publicaciones',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    PostCardComponent,
    PostDetailModalComponent,
  ],
  templateUrl: './publicaciones.component.html',
  styleUrls: ['./publicaciones.component.scss'],
})
export class PublicacionesComponent implements OnInit, OnDestroy {
  uploadsUrl = environment.uploadsUrl;

  currentUser: User | null = null;
  private authSub?: Subscription;

  // Lista de publicaciones
  posts: Post[] = [];
  isLoading = false;

  // Modal de Detalle de Publicación con Comentarios (Sprint 3)
  selectedPostForModal: Post | null = null;

  // Paginación, orden y filtro de autor
  sortBy: 'fecha' | 'likes' = 'fecha';
  filterMode: 'todos' | 'mis-posts' = 'todos';
  myTotalLikes = 0;
  currentPage = 1;
  totalPages = 1;
  totalPosts = 0;
  limit = 8;

  // Formulario de creación de posts
  newPostTitle = '';
  newPostDescription = '';
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  isSubmitting = false;

  // Categorías de filtro visual
  selectedCategory = 'Todas';
  categories = [
    'Todas',
    'Novedades',
    'Comunidad',
    'Debates',
    'Tendencias',
  ];

  constructor(
    public authService: AuthService,
    private postsService: PostsService,
    private modalService: ModalService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.authSub = this.authService.currentUser$.subscribe((user) => {
      this.currentUser = user;
    });
    this.loadPosts(1);
  }

  ngOnDestroy(): void {
    this.authSub?.unsubscribe();
  }

  get currentUserId(): string | undefined {
    return this.currentUser?._id || (this.currentUser as any)?.id;
  }

  get isAdmin(): boolean {
    const rawRole = (
      this.currentUser?.rol ||
      (this.currentUser as any)?.perfil ||
      ''
    )
      .toString()
      .toLowerCase()
      .trim();
    return rawRole === 'administrador' || rawRole === 'admin';
  }

  loadPosts(page: number = 1): void {
    this.isLoading = true;
    this.currentPage = page;

    const queryParams: any = {
      offset: (this.currentPage - 1) * this.limit,
      limit: this.limit,
      sort: this.sortBy,
    };

    // Si está en la pestaña "Mis publicaciones", filtrar por el usuario autenticado
    if (this.filterMode === 'mis-posts' && this.currentUserId) {
      queryParams.userId = this.currentUserId;
    }

    this.postsService
      .getPosts(queryParams)
      .subscribe({
        next: (res) => {
          this.posts = res?.posts || [];
          this.totalPosts = res?.totalPosts || 0;
          this.totalPages = res?.totalPages || 1;
          this.currentPage = res?.currentPage || 1;

          // Calcular métrica de Me Gusta acumulados en sus publicaciones
          if (this.filterMode === 'mis-posts') {
            this.myTotalLikes = this.posts.reduce(
              (acc, p) => acc + (p.likes?.length || 0),
              0,
            );
          }

          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          this.isLoading = false;
          this.cdr.markForCheck();
          console.error('Error al cargar publicaciones:', err);
        },
      });
  }

  setFeedFilter(filter: 'todos' | 'mis-posts', sort?: 'fecha' | 'likes'): void {
    this.filterMode = filter;
    if (sort) {
      this.sortBy = sort;
    }
    this.loadPosts(1);
  }

  setSort(sort: 'fecha' | 'likes'): void {
    if (this.sortBy === sort) return;
    this.sortBy = sort;
    this.loadPosts(1);
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.currentPage) return;
    this.loadPosts(page);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  }

  get pagesArray(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  onFileSelected(event: any): void {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.match(/image\/(jpeg|jpg|png|webp)/)) {
      this.modalService.showError(
        'Formato no permitido',
        'Solo se permiten imágenes en formato JPG, PNG o WEBP.',
      );
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.modalService.showError(
        'Archivo demasiado pesado',
        'La imagen no debe superar los 5 MB.',
      );
      event.target.value = '';
      return;
    }

    this.selectedFile = file;

    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  removeSelectedImage(): void {
    this.selectedFile = null;
    this.imagePreview = null;
  }

  onSubmitPost(): void {
    if (!this.currentUser) {
      this.modalService.showWarning(
        'Sesión Requerida',
        'Debes iniciar sesión para poder publicar en el muro.',
      );
      return;
    }

    const titleTrimmed = this.newPostTitle.trim();
    const descTrimmed = this.newPostDescription.trim();

    if (titleTrimmed.length < 3) {
      this.modalService.showWarning(
        'Título Incompleto',
        'El título debe tener al menos 3 caracteres.',
      );
      return;
    }

    if (descTrimmed.length < 5) {
      this.modalService.showWarning(
        'Descripción Incompleta',
        'Escribe al menos 5 caracteres en la descripción de tu publicación.',
      );
      return;
    }

    this.isSubmitting = true;
    const formData = new FormData();
    formData.append('titulo', titleTrimmed);
    formData.append('descripcion', descTrimmed);

    if (this.selectedFile) {
      formData.append('imagen', this.selectedFile);
    }

    this.postsService.createPost(formData).subscribe({
      next: (createdPost) => {
        this.isSubmitting = false;
        this.newPostTitle = '';
        this.newPostDescription = '';
        this.removeSelectedImage();

        this.modalService.showSuccess(
          '¡Publicado!',
          'Tu publicación ya está disponible en el muro de Tastor.',
        );

        // Recargar el feed desde la página 1 para ver el post de inmediato
        this.loadPosts(1);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.modalService.showError(
          'Error al publicar',
          err.error?.message || 'No se pudo crear la publicación.',
        );
      },
    });
  }

  openPostDetail(post: Post): void {
    this.selectedPostForModal = post;
  }

  closePostDetail(): void {
    this.selectedPostForModal = null;
  }

  onPostDeleted(deletedPostId: string): void {
    if (this.selectedPostForModal?._id === deletedPostId) {
      this.selectedPostForModal = null;
    }
    this.posts = this.posts.filter((p) => p._id !== deletedPostId);
    this.totalPosts = Math.max(0, this.totalPosts - 1);
    this.totalPages = Math.ceil(this.totalPosts / this.limit) || 1;
    this.cdr.markForCheck();
    if (this.posts.length === 0 && this.currentPage > 1) {
      this.loadPosts(this.currentPage - 1);
    }
  }

  onPostLiked(event: { postId: string; liked: boolean; count: number }): void {
    const post = this.posts.find((p) => p._id === event.postId);
    if (post && this.currentUserId) {
      if (event.liked) {
        if (!post.likes.includes(this.currentUserId)) {
          post.likes.push(this.currentUserId);
        }
      } else {
        post.likes = post.likes.filter((id) => id !== this.currentUserId);
      }
    }
  }

  getAvatarUrl(fotoUrl?: string): string {
    if (!fotoUrl) return '';
    if (fotoUrl.startsWith('http://') || fotoUrl.startsWith('https://')) {
      return fotoUrl;
    }
    return `${this.uploadsUrl}${fotoUrl.startsWith('/') ? '' : '/'}${fotoUrl}`;
  }
}
