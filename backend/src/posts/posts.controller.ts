import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  Headers,
  Req,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { QueryPostsDto } from './dto/query-posts.dto';
import { UsersService } from '../users/users.service';

@Controller('posts')
export class PostsController {
  constructor(
    private readonly postsService: PostsService,
    private readonly usersService: UsersService,
  ) {}

  private async resolveActiveUser(
    reqUser?: any,
    headerUserId?: string,
    bodyUserId?: string,
    queryUserId?: string,
  ) {
    if (reqUser && (reqUser.id || reqUser._id)) {
      const user = await this.usersService.findById(reqUser.id || reqUser._id);
      if (user && user.activo) return user;
    }

    const userId = (headerUserId || bodyUserId || queryUserId || '').trim();
    if (!userId) {
      throw new UnauthorizedException(
        'Debes iniciar sesión para realizar esta acción',
      );
    }
    const user = await this.usersService.findById(userId);
    if (!user || !user.activo) {
      throw new UnauthorizedException(
        'Usuario no válido o cuenta deshabilitada',
      );
    }
    return user;
  }

  /**
   * Crea una nueva publicación con imagen opcional.
   */
  @Post()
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
    @Req() req?: any,
    @Headers('x-user-id') headerUserId?: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const user = await this.resolveActiveUser(
      req?.user,
      headerUserId,
      createPostDto.userId,
    );
    return this.postsService.create(
      createPostDto,
      user._id.toString(),
      file,
    );
  }

  /**
   * Obtiene el listado de publicaciones activas con paginación y ordenamiento.
   */
  @Get()
  async findAll(@Query() query: QueryPostsDto) {
    return this.postsService.findAll(query);
  }

  /**
   * Obtiene una publicación por su ID para la vista detallada.
   */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }

  /**
   * Baja lógica de la publicación. Solo permitida para el autor o administrador.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async softDelete(
    @Param('id') id: string,
    @Req() req?: any,
    @Headers('x-user-id') headerUserId?: string,
    @Body('userId') bodyUserId?: string,
    @Query('userId') queryUserId?: string,
  ) {
    const user = await this.resolveActiveUser(
      req?.user,
      headerUserId,
      bodyUserId,
      queryUserId,
    );
    return this.postsService.softDelete(id, user);
  }

  /**
   * Da "Me Gusta" a una publicación.
   */
  @Post(':id/like')
  @HttpCode(HttpStatus.OK)
  async likePost(
    @Param('id') id: string,
    @Req() req?: any,
    @Headers('x-user-id') headerUserId?: string,
    @Body('userId') bodyUserId?: string,
    @Query('userId') queryUserId?: string,
  ) {
    const user = await this.resolveActiveUser(
      req?.user,
      headerUserId,
      bodyUserId,
      queryUserId,
    );
    return this.postsService.likePost(id, user._id.toString());
  }

  /**
   * Quita el "Me Gusta" de una publicación.
   */
  @Delete(':id/like')
  @HttpCode(HttpStatus.OK)
  async unlikePost(
    @Param('id') id: string,
    @Req() req?: any,
    @Headers('x-user-id') headerUserId?: string,
    @Body('userId') bodyUserId?: string,
    @Query('userId') queryUserId?: string,
  ) {
    const user = await this.resolveActiveUser(
      req?.user,
      headerUserId,
      bodyUserId,
      queryUserId,
    );
    return this.postsService.unlikePost(id, user._id.toString());
  }
}
