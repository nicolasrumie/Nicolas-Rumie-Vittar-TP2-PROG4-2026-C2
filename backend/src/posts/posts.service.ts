import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Post, PostDocument } from './schemas/post.schema';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async findAll() {
    return this.postModel
      .find({ bajaLogica: false })
      .populate('usuario', 'nombre apellido nombreUsuario fotoUrl')
      .sort({ createdAt: -1 })
      .exec();
  }

  async uploadImage(file: Express.Multer.File): Promise<string> {
    return this.cloudinaryService.uploadPostImage(file);
  }
}

