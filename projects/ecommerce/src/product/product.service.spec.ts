import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CategoryService } from '../category/category.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { ProductService } from './product.service.js';

describe('ProductService', () => {
  let productService: ProductService;
  let categoryService: CategoryService;
  let testingModule: TestingModule;

  beforeEach(async () => {
    testingModule = await Test.createTestingModule({
      providers: [ProductService, CategoryService],
    }).compile();

    productService = testingModule.get<ProductService>(ProductService);
    categoryService = testingModule.get<CategoryService>(CategoryService);
  });

  afterEach(async () => {
    await testingModule.close();
  });

  describe('findOne', () => {
    it('returns a product by ID', () => {
      expect(productService.findOne(1)).toEqual({
        id: 1,
        name: 'Product 1',
        price: 100,
        categoryId: 1,
      });
    });

    it('throws NotFoundException when the product does not exist', () => {
      expect(() => productService.findOne(999)).toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    const dto = {
      name: 'Phone case',
      price: 19.99,
      categoryId: 1,
    } satisfies CreateProductDto;

    it('validates the category and adds the new product', () => {
      const findCategory = vi.spyOn(categoryService, 'findOne');

      expect(productService.create(dto)).toEqual({ id: 4, ...dto });
      expect(findCategory).toHaveBeenCalledWith(dto.categoryId);
      expect(productService.findAll()).toContainEqual({ id: 4, ...dto });
    });

    it('does not add a product when its category does not exist', () => {
      expect(() =>
        productService.create({ ...dto, categoryId: 999 }),
      ).toThrow(NotFoundException);
      expect(productService.findAll()).toHaveLength(3);
    });
  });

  describe('update', () => {
    it('updates an existing product', () => {
      const dto = {
        name: 'Updated product',
        price: 150,
        categoryId: 2,
      } satisfies CreateProductDto;

      expect(productService.update(1, dto)).toEqual({ id: 1, ...dto });
    });

    it('throws NotFoundException when updating a missing product', () => {
      expect(() =>
        productService.update(999, {
          name: 'Missing product',
          price: 1,
          categoryId: 1,
        }),
      ).toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('removes an existing product', () => {
      expect(productService.remove(1)).toEqual({ removed: true });
      expect(() => productService.findOne(1)).toThrow(NotFoundException);
    });

    it('throws NotFoundException when removing a missing product', () => {
      expect(() => productService.remove(999)).toThrow(NotFoundException);
    });
  });
});
