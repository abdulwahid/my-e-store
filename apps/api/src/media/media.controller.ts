import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  Request,
  Get,
  Param,
  Delete,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { MediaService } from './media.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { VendorScopeGuard } from '../auth/guards/vendor-scope.guard';

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          const filename = `${file.fieldname}-${uniqueSuffix}${ext}`;
          callback(null, filename);
        },
      }),
      fileFilter: (req, file, callback) => {
        if (!file.originalname.match(/\.(jpg|jpeg|png|gif|webp)$/)) {
          return callback(new Error('Only image files are allowed!'), false);
        }
        callback(null, true);
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
      },
    }),
  )
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Request() req) {
    return this.mediaService.saveMedia(req.user.vendorId || req.user.id, file);
  }

  @Get('vendor')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async getVendorMedia(@Request() req) {
    return this.mediaService.getVendorMedia(req.user.vendorId || req.user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async deleteMedia(@Param('id') id: string, @Request() req) {
    return this.mediaService.deleteMedia(id, req.user.vendorId || req.user.id);
  }
}
