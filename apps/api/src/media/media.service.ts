import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Media } from '../entities/media.entity';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class MediaService {
  constructor(
    @InjectRepository(Media)
    private mediaRepository: Repository<Media>,
    private configService: ConfigService,
  ) {}

  async saveMedia(vendorId: string, file: Express.Multer.File): Promise<Media> {
    const baseUrl = this.configService.get('APP_URL', 'http://localhost:3001');
    const url = `${baseUrl}/uploads/${file.filename}`;

    const media = this.mediaRepository.create({
      vendorId,
      url,
      filename: file.filename,
      mime: file.mimetype,
      size: file.size,
    });

    return await this.mediaRepository.save(media);
  }

  async getVendorMedia(vendorId: string): Promise<Media[]> {
    return await this.mediaRepository.find({
      where: { vendorId },
      order: { createdAt: 'DESC' },
    });
  }

  async deleteMedia(mediaId: string, vendorId: string): Promise<{ message: string }> {
    const media = await this.mediaRepository.findOne({
      where: { id: mediaId, vendorId },
    });

    if (!media) {
      throw new NotFoundException('Media not found');
    }

    // Delete file from filesystem
    const filePath = path.join('./uploads', media.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await this.mediaRepository.remove(media);

    return { message: 'Media deleted successfully' };
  }

  async attachToProduct(mediaId: string, productId: string, vendorId: string): Promise<Media> {
    const media = await this.mediaRepository.findOne({
      where: { id: mediaId, vendorId },
    });

    if (!media) {
      throw new NotFoundException('Media not found');
    }

    media.productId = productId;
    return await this.mediaRepository.save(media);
  }
}
