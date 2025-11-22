import { Controller, Get, Post, Patch, Delete, Query, Param, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(private adminService: AdminService) {}

  // Analytics
  @Get('analytics/overview')
  async getAnalyticsOverview(@Query('period') period: string = '30d') {
    return this.adminService.getAnalyticsOverview(period);
  }

  // Orders
  @Get('orders/recent')
  async getRecentOrders(@Query('limit') limit: string = '10') {
    return this.adminService.getRecentOrders(parseInt(limit));
  }

  @Get('orders')
  async getOrders(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('status') status?: string,
    @Query('search') search?: string
  ) {
    return this.adminService.getOrders(parseInt(page), parseInt(limit), status, search);
  }

  @Get('orders/:id')
  async getOrder(@Param('id') id: string) {
    return this.adminService.getOrder(id);
  }

  @Patch('orders/:id/status')
  async updateOrderStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.adminService.updateOrderStatus(id, body.status);
  }

  // Products
  @Get('products')
  async getProducts(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('vendor') vendor?: string
  ) {
    return this.adminService.getProducts(parseInt(page), parseInt(limit), status, search, vendor);
  }

  @Get('products/:id')
  async getProduct(@Param('id') id: string) {
    return this.adminService.getProduct(id);
  }

  @Patch('products/:id/status')
  async updateProductStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.adminService.updateProductStatus(id, body.status);
  }

  @Post('products/:id/approve')
  async approveProduct(@Param('id') id: string, @Body() body: { adminId: string }) {
    return this.adminService.approveProduct(id, body.adminId);
  }

  @Post('products/:id/reject')
  async rejectProduct(@Param('id') id: string, @Body() body: { reason?: string }) {
    return this.adminService.rejectProduct(id, body.reason);
  }

  @Delete('products/:id')
  async deleteProduct(@Param('id') id: string) {
    return this.adminService.deleteProduct(id);
  }

  // Payments
  @Get('payments')
  async getPayments(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('status') status?: string
  ) {
    return this.adminService.getPayments(parseInt(page), parseInt(limit), status);
  }

  @Get('payments/:id')
  async getPayment(@Param('id') id: string) {
    return this.adminService.getPayment(id);
  }

  @Patch('payments/:id/verify')
  async verifyPayment(
    @Param('id') id: string, 
    @Body() body: { action: 'approve' | 'reject', notes?: string, adminId?: string }
  ) {
    return this.adminService.verifyPayment(id, body.action, body.notes, body.adminId);
  }

  // Reviews
  @Get('reviews')
  async getReviews(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('status') status?: string,
    @Query('flagged') flagged?: string
  ) {
    return this.adminService.getReviews(parseInt(page), parseInt(limit), status, flagged === 'true');
  }

  @Get('reviews/:id')
  async getReview(@Param('id') id: string) {
    return this.adminService.getReview(id);
  }

  @Patch('reviews/:id/moderate')
  async moderateReview(@Param('id') id: string, @Body() body: { action: 'approve' | 'reject' | 'flag', reason?: string }) {
    return this.adminService.moderateReview(id, body.action, body.reason);
  }

  // Security & Audit
  @Get('security/events')
  async getSecurityEvents(@Query('page') page: string = '1', @Query('limit') limit: string = '20') {
    return this.adminService.getSecurityEvents(parseInt(page), parseInt(limit));
  }

  @Get('security/sessions')
  async getActiveSessions() {
    return this.adminService.getActiveSessions();
  }

  // Settings
  @Get('settings')
  async getSettings() {
    return this.adminService.getSettings();
  }

  @Patch('settings')
  async updateSettings(@Body() settings: any) {
    return this.adminService.updateSettings(settings);
  }

  // Reports
  @Get('reports/sales')
  async getSalesReport(@Query('period') period: string = '30d') {
    return this.adminService.getSalesReport(period);
  }

  @Get('reports/vendors')
  async getVendorReport(@Query('period') period: string = '30d') {
    return this.adminService.getVendorReport(period);
  }

  @Get('reports/customers')
  async getCustomerReport(@Query('period') period: string = '30d') {
    return this.adminService.getCustomerReport(period);
  }

  // Commission
  @Get('commissions')
  async getCommissions(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('vendor') vendor?: string,
    @Query('period') period?: string
  ) {
    return this.adminService.getCommissions(parseInt(page), parseInt(limit), vendor, period);
  }

  @Get('commissions/summary')
  async getCommissionSummary(@Query('period') period: string = '30d') {
    return this.adminService.getCommissionSummary(period);
  }
}
