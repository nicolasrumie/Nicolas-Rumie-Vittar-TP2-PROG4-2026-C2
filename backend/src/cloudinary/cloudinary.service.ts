import { Injectable, Logger } from '@nestjs/common';
import { v2 as cloudinary, UploadApiResponse, UploadApiErrorResponse } from 'cloudinary';
import { ConfigService } from '@nestjs/config';
import * as streamifier from 'streamifier';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  private isConfigured: boolean;

  constructor(private readonly configService: ConfigService) {
    const cloudName = this.configService.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.configService.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.configService.get<string>('CLOUDINARY_API_SECRET');
    this.isConfigured = !!(cloudName && apiKey && apiSecret);

    if (!this.isConfigured) {
      this.logger.warn(
        'Cloudinary no está completamente configurado en las variables de entorno. Se usará almacenamiento local como respaldo.',
      );
    } else {
      this.logger.log(
        `Cloudinary inicializado correctamente para el cloud: "${cloudName}".`,
      );
    }
  }

  /**
   * Sube cualquier archivo a Cloudinary (o disco local si faltan credenciales)
   */
  async uploadFile(
    file: Express.Multer.File,
    folder: string = 'tastor',
  ): Promise<string> {
    if (this.isConfigured) {
      return new Promise<string>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder,
            resource_type: 'image',
          },
          (error: UploadApiErrorResponse, result: UploadApiResponse) => {
            if (error) {
              this.logger.error('Error al subir imagen a Cloudinary:', error);
              return reject(error);
            }
            resolve(result.secure_url);
          },
        );

        streamifier.createReadStream(file.buffer).pipe(uploadStream);
      });
    }

    // Respaldo en disco local
    return this.saveToLocalDisk(file, folder);
  }

  /**
   * Sube foto de perfil (Avatar) a la carpeta 'tastor/avatars'
   */
  async uploadAvatar(file: Express.Multer.File): Promise<string> {
    return this.uploadFile(file, 'tastor/avatars');
  }

  /**
   * Sube imagen de publicación al folder 'tastor/posts'
   */
  async uploadPostImage(file: Express.Multer.File): Promise<string> {
    return this.uploadFile(file, 'tastor/posts');
  }

  /**
   * Elimina un recurso de Cloudinary mediante su publicId
   */
  async deleteImage(publicId: string): Promise<any> {
    if (!this.isConfigured) return;
    return cloudinary.uploader.destroy(publicId);
  }

  private saveToLocalDisk(file: Express.Multer.File, folder: string): string {
    const subfolder = folder.includes('post') ? 'posts' : 'avatars';
    const uploadDir = path.join(__dirname, '..', '..', 'uploads', subfolder);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const filename = `${subfolder}-${uniqueSuffix}${ext}`;
    const filePath = path.join(uploadDir, filename);

    fs.writeFileSync(filePath, file.buffer);
    return `/uploads/${subfolder}/${filename}`;
  }
}

