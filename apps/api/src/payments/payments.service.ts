import { Injectable, BadRequestException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { mkdir } from 'fs/promises';
import { join } from 'path';
import { Payment } from '../entities/payment.entity';
import { Order, OrderStatus } from '../entities/order.entity';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {}

  async uploadPaymentProof(
    file: Express.Multer.File,
    body: { orderId: string; amount: string; notes?: string; method?: string; referenceNumber?: string }
  ) {
    try {
      if (!file) {
        throw new BadRequestException('Payment proof file is required');
      }

      const { orderId, amount, notes, method, referenceNumber } = body;

      if (!orderId || !amount) {
        throw new BadRequestException('Order ID and amount are required');
      }

      // Verify order exists
      const order = await this.orderRepository.findOne({ where: { id: orderId } });
      if (!order) {
        throw new NotFoundException('Order not found');
      }

      // Ensure uploads directory exists
      const uploadPath = join(process.cwd(), 'uploads', 'payment-proofs');
      try {
        await mkdir(uploadPath, { recursive: true });
      } catch (error) {
        console.error('Failed to create upload directory:', error);
        // Directory might already exist, which is fine
      }

      // Save payment record to database
      const payment = this.paymentRepository.create({
        orderId,
        amount: parseFloat(amount),
        currency: 'PKR',
        provider: method || 'manual',
        method: method || 'bank_transfer',
        status: 'PENDING', // Payment status - pending verification
        screenshot: `/uploads/payment-proofs/${file.filename}`,
        referenceNumber: referenceNumber || '',
        notes: notes || '',
        raw: {
          filename: file.filename,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
        }
      });

      const savedPayment = await this.paymentRepository.save(payment);

      // Update order status to indicate payment is submitted
      if (!order.status || order.status === OrderStatus.PENDING) {
        order.status = OrderStatus.PENDING; // Order status - waiting for admin verification
        await this.orderRepository.save(order);
      }

      console.log('Payment proof saved to database:', savedPayment);

      return {
        data: {
          id: savedPayment.id,
          orderId: savedPayment.orderId,
          amount: savedPayment.amount,
          screenshot: savedPayment.screenshot,
          status: savedPayment.status,
          uploadedAt: savedPayment.createdAt,
        },
        message: 'Payment proof uploaded successfully. Your order is being processed.'
      };
    } catch (error) {
      console.error('Payment proof upload error:', error);
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(`Failed to upload payment proof: ${error.message}`);
    }
  }
}
