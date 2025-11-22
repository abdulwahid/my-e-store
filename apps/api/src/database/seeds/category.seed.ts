import { AppDataSource } from '../data-source';
import { Category } from '../../entities/category.entity';

export async function seedCategories() {
  const categoryRepository = AppDataSource.getRepository(Category);

  // Create Electronics category
  let electronics = await categoryRepository.findOne({ where: { slug: 'electronics' } });
  if (!electronics) {
    electronics = categoryRepository.create({
      name: 'Electronics',
      slug: 'electronics',
      isActive: true,
    });
    await categoryRepository.save(electronics);
  }

  // Create Smartphones subcategory
  let smartphones = await categoryRepository.findOne({ where: { slug: 'smartphones' } });
  if (!smartphones) {
    smartphones = categoryRepository.create({
      name: 'Smartphones',
      slug: 'smartphones',
      parentId: electronics.id,
      isActive: true,
    });
    await categoryRepository.save(smartphones);
  }

  // Create Clothing category
  let clothing = await categoryRepository.findOne({ where: { slug: 'clothing' } });
  if (!clothing) {
    clothing = categoryRepository.create({
      name: 'Clothing',
      slug: 'clothing',
      isActive: true,
    });
    await categoryRepository.save(clothing);
  }

  console.log('✅ Created Categories');
}
