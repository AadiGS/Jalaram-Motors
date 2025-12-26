import { Response, NextFunction } from 'express';
import { CategoryService } from './category.service';
import { AuthRequest } from '../../common/types';
import { successResponse } from '../../common/utils';
import { AppError } from '../../common/middleware/error-handler';

const categoryService = new CategoryService();

export class CategoryController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // Check if request is authenticated (admin sees all, public sees only active)
      const isAuthenticated = !!req.user;
      const includeInactive = isAuthenticated || req.query.includeInactive === 'true';
      
      const categories = await categoryService.findAll(includeInactive);
      res.json(successResponse(categories));
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const category = await categoryService.findById(id);
      res.json(successResponse(category));
    } catch (error) {
      next(error);
    }
  }

  async getBySlug(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { slug } = req.params;
      const category = await categoryService.findBySlug(slug);
      res.json(successResponse(category));
    } catch (error) {
      next(error);
    }
  }

  async getWithChildren(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const category = await categoryService.getWithChildren(id);
      res.json(successResponse(category));
    } catch (error) {
      next(error);
    }
  }

  async getHierarchy(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const hierarchy = await categoryService.getHierarchy(id);
      res.json(successResponse(hierarchy));
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const category = await categoryService.create(req.body);
      res.status(201).json(successResponse(category, 'Category created successfully'));
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const category = await categoryService.update(id, req.body);
      res.json(successResponse(category, 'Category updated successfully'));
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await categoryService.delete(id);
      res.json(successResponse(null, 'Category deleted successfully'));
    } catch (error) {
      next(error);
    }
  }
}

