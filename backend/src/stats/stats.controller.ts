import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { StatsService } from './stats.service';
import { QueryStatsDto } from './dto/query-stats.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

/**
 * Controlador de Estadísticas y Analítica de la Red Social (Sprint 4)
 *
 * ¿Qué hace?
 * Provee los endpoints de consulta analítica para alimentar los gráficos del
 * Dashboard de Estadísticas (`/dashboard/estadisticas`).
 *
 * ¿Cómo está protegido?
 * Aplica la doble barrera RBAC obligatoria:
 * 1. `@UseGuards(JwtAuthGuard, RolesGuard)`
 * 2. `@Roles('administrador')`
 * Cualquier usuario no administrador que intente invocar estos endpoints
 * recibirá un código HTTP 403 Forbidden.
 */
@Controller('stats')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('administrador')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  /**
   * Métrica 1: Cantidad de publicaciones por usuario en el lapso elegido.
   * Ruta: GET /stats/posts-by-user?from=YYYY-MM-DD&to=YYYY-MM-DD
   */
  @Get('posts-by-user')
  async getPostsByUser(@Query() query: QueryStatsDto) {
    return this.statsService.getPostsByUser(query);
  }

  /**
   * Métrica 2: Cantidad total de comentarios emitidos en el lapso elegido.
   * Ruta: GET /stats/comments-total?from=YYYY-MM-DD&to=YYYY-MM-DD
   */
  @Get('comments-total')
  async getCommentsTotal(@Query() query: QueryStatsDto) {
    return this.statsService.getCommentsTotal(query);
  }

  /**
   * Métrica 3: Cantidad de comentarios por cada publicación en el lapso elegido.
   * Ruta: GET /stats/comments-by-post?from=YYYY-MM-DD&to=YYYY-MM-DD
   */
  @Get('comments-by-post')
  async getCommentsByPost(@Query() query: QueryStatsDto) {
    return this.statsService.getCommentsByPost(query);
  }

  /**
   * Resumen integral consolidado (retorna las 3 métricas en una única petición).
   * Ruta: GET /stats/summary?from=YYYY-MM-DD&to=YYYY-MM-DD
   */
  @Get('summary')
  async getSummary(@Query() query: QueryStatsDto) {
    return this.statsService.getSummary(query);
  }
}
