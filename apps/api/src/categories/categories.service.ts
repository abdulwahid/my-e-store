import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  async findAll() {
    return this.categoryRepository.find({
      where: { isActive: true },
      relations: ['children'],
      order: { name: 'ASC' },
    });
  }

  async findTree() {
    const categories = await this.categoryRepository.find({
      where: { isActive: true, parentId: null },
      relations: ['children', 'children.children'],
      order: { name: 'ASC' },
    });

    return categories;
  }

  async findWithSubcategories() {
    return await this.categoryRepository.find({
      where: { isActive: true },
      relations: ['children'],
      order: { name: 'ASC' },
    });
  }

  // Additional CRUD methods would go here...
}