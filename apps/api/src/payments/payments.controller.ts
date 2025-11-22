import { Controller, Post, UseInterceptors, UploadedFile, Body } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('upload-proof')
  @UseInterceptors(
    FileInterceptor('paymentProof', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const uploadPath = join(process.cwd(), 'uploads', 'payment-proofs');
          cb(null, uploadPath);
        },
        filename: (req, file, cb) => {
          const timestamp = Date.now();
          const orderId = req.body.orderId || 'unknown';
          const fileExtension = extname(file.originalname) || '.jpg';
          const filename = `payment-${orderId}-${timestamp}${fileExtension}`;
          cb(null, filename);
        },
      }),
      fileFilter: (req, file, cb) => {
        // Accept images (including webp) and PDFs
        const allowedMimeTypes = [
          'image/jpeg',
          'image/jpg', 
          'image/png',
          'image/gif',
          'image/webp',
          'application/pdf'
        ];
        
        // Also check file extension as fallback
        const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf'];
        const fileExtension = (file.originalname || '').toLowerCase();
        const hasValidExtension = allowedExtensions.some(ext => fileExtension.endsWith(ext));
        
        if (allowedMimeTypes.includes(file.mimetype) || hasValidExtension) {
          cb(null, true);
        } else {
          cb(new Error(`File type not allowed. Allowed types: JPG, PNG, GIF, WebP, PDF. Received: ${file.mimetype}`), false);
        }
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
      },
    })
  )
  async uploadPaymentProof(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { orderId: string; amount: string; notes?: string }
  ) {
    return this.paymentsService.uploadPaymentProof(file, body);
  }
}
