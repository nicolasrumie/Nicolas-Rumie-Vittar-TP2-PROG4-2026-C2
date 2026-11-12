import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Request,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { QueryPostsDto } from './dto/query-posts.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  /**
   * Crea una nueva publicación con imagen opcional.
   * Requiere autenticación JWT.
   */
  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FileInterceptor('imagen', {
      storage: memoryStorage(),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
          return cb(
            new BadRequestException(
              'Solo se permiten imágenes con formato JPG, JPEG, PNG o WEBP',
            ),
            false,
          );
        }
        cb(null, true);
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB máximo
      },
    }),
  )
  async create(
    @Body() createPostDto: CreatePostDto,
    @Request() req: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const userId = req.user._id || req.user.id;
    return this.postsService.create(createPostDto, userId, file);
  }

  /**
   * Obtiene el listado de publicaciones activas con paginación y ordenamiento.
   */
  @Get()
  async findAll(@Query() query: QueryPostsDto) {
    return this.postsService.findAll(query);
  }

  /**
   * Obtiene una publicación por su ID.
   */
  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.postsService.findById(id);
  }

  /**
   * Baja lógica de la publicación. Solo permitida para el autor o admin.
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async softDelete(@Param('id') id: string, @Request() req: any) {
    return this.postsService.softDelete(id, req.user);
  }

  /**
   * Da "Me Gusta" a una publicación.
   */
  @Post(':id/like')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async likePost(@Param('id') id: string, @Request() req: any) {
    const userId = (req.user._id || req.user.id).toString();
    return this.postsService.likePost(id, userId);
  }

  /**
   * Quita el "Me Gusta" de una publicación.
   */
  @Delete(':id/like')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async unlikePost(@Param('id') id: string, @Request() req: any) {
    const userId = (req.user._id || req.user.id).toString();
    return this.postsService.unlikePost(id, userId);
  }
}
