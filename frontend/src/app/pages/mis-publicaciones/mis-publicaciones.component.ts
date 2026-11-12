import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { PostsService } from '../../core/services/posts.service';
import { ModalService } from '../../core/services/modal.service';
import { Post } from '../../shared/models/post.model';
import { User } from '../../shared/models/user.model';
import { PostCardComponent } from '../../shared/components/post-card/post-card.component';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-mis-publicaciones',
  standalone: true,
  imports: [CommonModule, RouterModule, PostCardComponent],
  templateUrl: './mis-publicaciones.component.html',
  styleUrls: ['./mis-publicaciones.component.scss'],
})
export class MisPublicacionesComponent implements OnInit, OnDestroy {
  uploadsUrl = environment.uploadsUrl;

  currentUser: User | null = null;
  private authSub?: Subscription;

  posts: Post[] = [];
  isLoading = false;

  sortBy: 'fecha' | 'likes' = 'fecha';
  currentPage = 1;
  totalPages = 1;
  totalPosts = 0;
  totalLikesReceived = 0;
  limit = 5;

  constructor(
    public authService: AuthService,
    private postsService: PostsService,
    private modalService: ModalService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.authSub = this.authService.currentUser$.subscribe((user) => {
      this.currentUser = user;
      if (user?._id) {
        this.loadMyPosts(1);
      }
    });
  }

  ngOnDestroy(): void {
    this.authSub?.unsubscribe();
  }

  get currentUserId(): string | undefined {
    return this.currentUser?._id;
  }

  get isAdmin(): boolean {
    return this.currentUser?.rol === 'administrador';
  }

  loadMyPosts(page: number = 1): void {
    if (!this.currentUserId) return;

    this.isLoading = true;
    this.currentPage = page;

    this.postsService
      .getPosts({
        userId: this.currentUserId,
        page: this.currentPage,
        limit: this.limit,
        sort: this.sortBy,
      })
      .subscribe({
        next: (res) => {
          this.posts = res?.posts || [];
          this.totalPosts = res?.totalPosts || 0;
          this.totalPages = res?.totalPages || 1;
          this.currentPage = res?.currentPage || 1;
          this.totalLikesReceived = this.posts.reduce(
            (acc, p) => acc + (p.likes?.length || 0),
            0,
          );
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          this.isLoading = false;
          this.cdr.markForCheck();
          console.error('Error al cargar mis publicaciones:', err);
        },
      });
  }

  setSort(sort: 'fecha' | 'likes'): void {
    if (this.sortBy === sort) return;
    this.sortBy = sort;
    this.loadMyPosts(1);
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.currentPage) return;
    this.loadMyPosts(page);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  }

  get pagesArray(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  onPostDeleted(deletedPostId: string): void {
    this.posts = this.posts.filter((p) => p._id !== deletedPostId);
    this.totalPosts = Math.max(0, this.totalPosts - 1);
    this.totalPages = Math.ceil(this.totalPosts / this.limit) || 1;
    this.totalLikesReceived = this.posts.reduce(
      (acc, p) => acc + (p.likes?.length || 0),
      0,
    );
    if (this.posts.length === 0 && this.currentPage > 1) {
      this.loadMyPosts(this.currentPage - 1);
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
      this.totalLikesReceived = this.posts.reduce(
        (acc, p) => acc + (p.likes?.length || 0),
        0,
      );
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
