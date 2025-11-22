import { Controller, Get, Query, Param } from '@nestjs/common';
import { ProductsService } from './products.service';
import { createPaginatedResponse, createPaginationMeta } from '../common/utils';

@Controller()
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('store/products')
  search(
    @Query('q') q?: string,
    @Query('category') category?: string | string[],
    @Query('vendor') vendor?: string,
    @Query('minPrice') minPrice?: number,
    @Query('maxPrice') maxPrice?: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.productsService.search({
      q,
      category,
      vendor,
      minPrice,
      maxPrice,
      page,
      limit,
    });
  }

  @Get('store/products/:id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  // Admin endpoint to get products by vendor
  @Get('products/vendor/:vendorId')
  async getProductsByVendor(
    @Param('vendorId') vendorId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
    @Query('status') status?: string,
  ) {
    const { products, total } = await this.productsService.findByVendor(vendorId, {
      page,
      limit,
      search,
      status,
    });

    const pagination = createPaginationMeta(page, limit, total);

    return {
      products,
      pagination,
    };
  }
}