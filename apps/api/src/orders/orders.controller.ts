import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Request, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  async create(@Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(@Query() query: any, @Request() req: any) {
    // Only allow admins to see all orders, customers should use findByEmail
    if (req.user.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Access denied. Use order lookup instead.');
    }
    return this.ordersService.findAll(query);
  }

  @Get('by-email')
  async findByEmail(@Query('email') email: string) {
    if (!email) {
      throw new ForbiddenException('Email is required');
    }
    const orders = await this.ordersService.findByEmail(email);
    
    // Return in standard format - skip interceptor transformation
    return {
      ok: true,
      data: orders,
      meta: {
        total: orders.length
      }
    };
  }

  @Get('lookup/:orderNumber')
  async findByOrderNumber(@Param('orderNumber') orderNumber: string, @Query('email') email: string) {
    if (!email) {
      throw new ForbiddenException('Email is required for order lookup');
    }
    return this.ordersService.findByOrderNumberAndEmail(orderNumber, email);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string, @Request() req: any) {
    const order = await this.ordersService.findOne(id);
    
    // Check if user has permission to view this order
    if (req.user.role !== 'SUPER_ADMIN' && order.customerId !== req.user.id) {
      throw new ForbiddenException('You can only view your own orders');
    }
    
    return order;
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.ordersService.update(id, updateOrderDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.ordersService.remove(id);
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body() statusData: { status: string }) {
    return this.ordersService.updateStatus(id, statusData.status);
  }
}
