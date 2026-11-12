import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { PostsService } from '../../core/services/posts.service';
import { Post } from '../../shared/models/post.model';
import { User } from '../../shared/models/user.model';
import { PostCardComponent } from '../../shared/components/post-card/post-card.component';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, RouterModule, PostCardComponent],
  templateUrl: './perfil.component.html',
  styleUrls: ['./perfil.component.scss'],
})
export class PerfilComponent implements OnInit, OnDestroy {
  uploadsUrl = environment.uploadsUrl;
  activeTab: 'info' | 'publicaciones' | 'actividad' = 'info';

  currentUser: User | null = null;
  private authSub?: Subscription;

  userPosts: Post[] = [];
  isLoadingPosts = false;
  totalLikesReceived = 0;

  stats = {
    publicaciones: 0,
    seguidores: 18,
    siguiendo: 12,
  };

  constructor(
    public authService: AuthService,
    private postsService: PostsService,
  ) {}

  ngOnInit(): void {
    this.authSub = this.authService.currentUser$.subscribe((user) => {
      this.currentUser = user;
      if (user?._id) {
        this.loadUserPosts(user._id);
      }
    });
  }

  ngOnDestroy(): void {
    this.authSub?.unsubscribe();
  }

  setActiveTab(tab: 'info' | 'publicaciones' | 'actividad'): void {
    this.activeTab = tab;
    if (tab === 'publicaciones' && this.currentUser?._id && this.userPosts.length === 0) {
      this.loadUserPosts(this.currentUser._id);
    }
  }

  loadUserPosts(userId: string): void {
    this.isLoadingPosts = true;
    this.postsService.getUserRecentPosts(userId, 3).subscribe({
      next: (res) => {
        this.userPosts = res.posts;
        this.stats.publicaciones = res.totalPosts;
        this.totalLikesReceived = res.posts.reduce(
          (acc, p) => acc + (p.likes?.length || 0),
          0,
        );
        this.isLoadingPosts = false;
      },
      error: (err) => {
        this.isLoadingPosts = false;
        console.error('Error al cargar publicaciones del perfil:', err);
      },
    });
  }

  onPostDeleted(deletedPostId: string): void {
    this.userPosts = this.userPosts.filter((p) => p._id !== deletedPostId);
    this.stats.publicaciones = Math.max(0, this.stats.publicaciones - 1);
    this.totalLikesReceived = this.userPosts.reduce(
      (acc, p) => acc + (p.likes?.length || 0),
      0,
    );
  }

  onPostLiked(event: { postId: string; liked: boolean; count: number }): void {
    const post = this.userPosts.find((p) => p._id === event.postId);
    if (post && this.currentUser?._id) {
      if (event.liked) {
        if (!post.likes.includes(this.currentUser._id)) {
          post.likes.push(this.currentUser._id);
        }
      } else {
        post.likes = post.likes.filter((id) => id !== this.currentUser?._id);
      }
      this.totalLikesReceived = this.userPosts.reduce(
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
