import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { AdminService, StatsSummary } from '../../core/services/admin.service';
import { ModalService } from '../../core/services/modal.service';
import { CardHoverDirective } from '../../shared/directives/card-hover.directive';

// Registra todos los componentes interactivos de Chart.js
Chart.register(...registerables);

/**
 * Componente del Dashboard de Estadísticas (Sprint 4).
 *
 * Exclusivo para administradores:
 * - Filtro interactivo por rango de fechas (desde / hasta) con accesos rápidos.
 * - 3 Métricas obligatorias:
 *   1. Gráfico de Barras: Cantidad de publicaciones por usuario.
 *   2. Tarjeta KPI con total y progreso: Cantidad total de comentarios.
 *   3. Gráfico de Torta / Donut: Cantidad de comentarios por cada publicación.
 */
@Component({
  selector: 'app-dashboard-estadisticas',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, CardHoverDirective],
  templateUrl: './dashboard-estadisticas.component.html',
  styleUrls: ['./dashboard-estadisticas.component.scss'],
})
export class DashboardEstadisticasComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChild('postsChartCanvas')
  postsChartCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('commentsChartCanvas')
  commentsChartCanvas?: ElementRef<HTMLCanvasElement>;

  fromDate = '';
  toDate = '';
  selectedPreset: '7d' | '30d' | 'all' = 'all';
  isLoading = false;

  summary: StatsSummary | null = null;
  private postsChart: Chart | null = null;
  private commentsChart: Chart | null = null;

  constructor(
    private adminService: AdminService,
    private modalService: ModalService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    // Por defecto cargamos todo el historial
    this.setPreset('all');
  }

  ngAfterViewInit(): void {
    this.loadStats();
  }

  ngOnDestroy(): void {
    this.destroyCharts();
  }

  setPreset(preset: '7d' | '30d' | 'all'): void {
    this.selectedPreset = preset;
    const now = new Date();
    const toStr = now.toISOString().split('T')[0];

    if (preset === '7d') {
      const from = new Date();
      from.setDate(now.getDate() - 7);
      this.fromDate = from.toISOString().split('T')[0];
      this.toDate = toStr;
    } else if (preset === '30d') {
      const from = new Date();
      from.setDate(now.getDate() - 30);
      this.fromDate = from.toISOString().split('T')[0];
      this.toDate = toStr;
    } else {
      this.fromDate = '';
      this.toDate = '';
    }

    if (this.postsChartCanvas) {
      this.loadStats();
    }
  }

  onFilterSubmit(): void {
    this.selectedPreset = 'all';
    this.loadStats();
  }

  loadStats(): void {
    this.isLoading = true;
    this.adminService
      .getStatsSummary(this.fromDate || undefined, this.toDate || undefined)
      .subscribe({
        next: (data) => {
          this.summary = data;
          this.isLoading = false;
          this.cdr.detectChanges();
          // Renderiza los gráficos una vez que el DOM está actualizado
          setTimeout(() => this.renderCharts(), 50);
        },
        error: (err) => {
          this.isLoading = false;
          this.modalService.showError(
            'Error de Analítica',
            err.error?.message || 'No se pudieron calcular las estadísticas.',
          );
          this.cdr.markForCheck();
        },
      });
  }

  private destroyCharts(): void {
    if (this.postsChart) {
      this.postsChart.destroy();
      this.postsChart = null;
    }
    if (this.commentsChart) {
      this.commentsChart.destroy();
      this.commentsChart = null;
    }
  }

  private renderCharts(): void {
    if (!this.summary) return;
    this.destroyCharts();

    // 1. Gráfico de Barras: Publicaciones por Usuario
    if (this.postsChartCanvas?.nativeElement) {
      const ctx = this.postsChartCanvas.nativeElement.getContext('2d');
      if (ctx) {
        const postsData = this.summary.postsByUser || [];
        const labels = postsData.map(
          (p) => `@${p.nombreUsuario}` || p.nombreCompleto,
        );
        const counts = postsData.map((p) => p.total);

        this.postsChart = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: labels.length ? labels : ['Sin publicaciones'],
            datasets: [
              {
                label: 'Publicaciones Creadas',
                data: counts.length ? counts : [0],
                backgroundColor: 'rgba(245, 158, 11, 0.75)',
                borderColor: '#f59e0b',
                borderWidth: 2,
                borderRadius: 8,
                hoverBackgroundColor: 'rgba(251, 191, 36, 0.95)',
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                labels: { color: '#e2e8f0', font: { family: 'sans-serif' } },
              },
            },
            scales: {
              x: {
                ticks: { color: '#94a3b8' },
                grid: { color: 'rgba(255, 255, 255, 0.05)' },
              },
              y: {
                beginAtZero: true,
                ticks: { color: '#94a3b8', stepSize: 1 },
                grid: { color: 'rgba(255, 255, 255, 0.05)' },
              },
            },
          },
        });
      }
    }

    // 3. Gráfico de Torta / Donut: Comentarios por Publicación
    if (this.commentsChartCanvas?.nativeElement) {
      const ctx = this.commentsChartCanvas.nativeElement.getContext('2d');
      if (ctx) {
        const commentsByPost = this.summary.commentsByPost || [];
        const labels = commentsByPost.map((c) =>
          c.titulo.length > 20 ? c.titulo.substring(0, 20) + '...' : c.titulo,
        );
        const counts = commentsByPost.map((c) => c.total);

        const palette = [
          'rgba(245, 158, 11, 0.85)',
          'rgba(16, 185, 129, 0.85)',
          'rgba(14, 165, 233, 0.85)',
          'rgba(168, 85, 247, 0.85)',
          'rgba(244, 63, 94, 0.85)',
          'rgba(234, 179, 8, 0.85)',
          'rgba(99, 102, 241, 0.85)',
          'rgba(20, 184, 166, 0.85)',
        ];

        this.commentsChart = new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: labels.length ? labels : ['Sin comentarios'],
            datasets: [
              {
                data: counts.length ? counts : [0],
                backgroundColor: palette.slice(
                  0,
                  Math.max(1, counts.length),
                ),
                borderColor: '#0f172a',
                borderWidth: 2,
                hoverOffset: 6,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom',
                labels: {
                  color: '#cbd5e1',
                  boxWidth: 12,
                  font: { size: 11 },
                },
              },
            },
          },
        });
      }
    }
  }
}
