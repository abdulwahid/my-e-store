import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, Query } from '@nestjs/common';
import { VendorsService } from './vendors.service';
import { CreateVendorDto, UpdateVendorDto } from './dto/vendor.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { VendorScopeGuard } from '../auth/guards/vendor-scope.guard';
import { createSuccessResponse, createMessageResponse } from '../common/utils';

@Controller('vendors')
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  @Post()
  async create(@Body() createVendorDto: CreateVendorDto) {
    return this.vendorsService.create(createVendorDto);
  }

  @Get()
  async findAll() {
    return this.vendorsService.findAll();
  }

  @Get('public')
  async findPublic() {
    return this.vendorsService.findPublic();
  }

  @Get('dashboard/stats')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async getDashboardStats(@Request() req) {
    return this.vendorsService.getDashboardStats(req.user.vendorId || req.user.id);
  }

  @Get('products')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async getVendorProducts(@Request() req, @Query() query: any) {
    return this.vendorsService.getVendorProducts(req.user.vendorId || req.user.id, query);
  }

  @Post('products')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async createProduct(@Request() req, @Body() productData: any) {
    return this.vendorsService.createProduct(req.user.vendorId || req.user.id, productData);
  }

  @Get('products/:id')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async getProduct(@Request() req, @Param('id') id: string) {
    return this.vendorsService.getProduct(req.user.vendorId || req.user.id, id);
  }

  @Patch('products/:id')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async updateProduct(@Request() req, @Param('id') id: string, @Body() updateData: any) {
    return this.vendorsService.updateProduct(req.user.vendorId || req.user.id, id, updateData);
  }

  @Delete('products/:id')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async deleteProduct(@Request() req, @Param('id') id: string) {
    return this.vendorsService.deleteProduct(req.user.vendorId || req.user.id, id);
  }

  @Get('orders')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async getVendorOrders(@Request() req, @Query() query: any) {
    return this.vendorsService.getVendorOrders(req.user.vendorId || req.user.id, query);
  }

  @Get('orders/:id')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async getOrder(@Request() req, @Param('id') id: string) {
    return this.vendorsService.getOrder(req.user.vendorId || req.user.id, id);
  }

  @Patch('orders/:id/status')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async updateOrderStatus(@Request() req, @Param('id') id: string, @Body() statusData: any) {
    return this.vendorsService.updateOrderStatus(req.user.vendorId || req.user.id, id, statusData);
  }

  @Get('customers')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async getVendorCustomers(@Request() req, @Query() query: any) {
    return this.vendorsService.getVendorCustomers(req.user.vendorId || req.user.id, query);
  }

  // Payment Management Endpoints
  @Get('payments/stats')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async getPaymentStats(@Request() req, @Query() query: any) {
    return this.vendorsService.getPaymentStats(req.user.vendorId || req.user.id, query);
  }

  @Get('payments/transactions')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async getPaymentTransactions(@Request() req, @Query() query: any) {
    return this.vendorsService.getPaymentTransactions(req.user.vendorId || req.user.id, query);
  }

  @Get('payments/bank-account')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async getBankAccount(@Request() req) {
    return this.vendorsService.getBankAccount(req.user.vendorId || req.user.id);
  }

  @Patch('payments/bank-account')
  @UseGuards(JwtAuthGuard, VendorScopeGuard)
  async updateBankAccount(@Request() req, @Body() bankData: any) {
    const result = await this.vendorsService.updateBankAccount(req.user.vendorId || req.user.id, bankData);
    
    // Example: Wrap with success message
    return createSuccessResponse(result.bankAccount, result.message);
  }

  // Admin endpoint to get vendor orders
  @Get(':id/orders-admin')
  async getVendorOrdersAdmin(@Param('id') vendorId: string, @Query() query: any) {
    return this.vendorsService.getVendorOrders(vendorId, query);
  }

  // Global Commission Management Endpoints (Admin only)
  @Get('commission/stats')
  @UseGuards(JwtAuthGuard)
  async getGlobalCommissionStats(@Query() query: any) {
    return this.vendorsService.getGlobalCommissionStats(query);
  }

  @Get('commission/records')
  @UseGuards(JwtAuthGuard)
  async getGlobalCommissionRecords(@Query() query: any) {
    return this.vendorsService.getGlobalCommissionRecords(query);
  }

  @Get('commission/breakdown')
  @UseGuards(JwtAuthGuard)
  async getCommissionBreakdownByVendor(@Query() query: any) {
    return this.vendorsService.getCommissionBreakdownByVendor(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.vendorsService.findById(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateVendorDto: UpdateVendorDto) {
    return this.vendorsService.update(id, updateVendorDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.vendorsService.delete(id);
  }
}