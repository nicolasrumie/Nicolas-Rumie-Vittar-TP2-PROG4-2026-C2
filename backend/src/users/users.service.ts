import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(userData: Partial<User>): Promise<UserDocument> {
    const createdUser = new this.userModel(userData);
    return createdUser.save();
  }

  async findByEmail(correo: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ correo: correo.toLowerCase() }).exec();
  }

  async findByUsername(nombreUsuario: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ nombreUsuario }).exec();
  }

  async findByEmailOrUsername(identifier: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({
        $or: [
          { correo: identifier.toLowerCase() },
          { nombreUsuario: identifier },
        ],
      })
      .exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).select('-password').exec();
  }

  async findAll(): Promise<UserDocument[]> {
    return this.userModel.find({ activo: true }).select('-password').exec();
  }
}

