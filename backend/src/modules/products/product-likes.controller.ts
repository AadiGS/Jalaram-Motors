import { Request, Response, NextFunction } from 'express';
import { db } from '../../common/database';
import { successResponse } from '../../common/utils';
import { logger } from '../../common/logger';

export const productLikesController = {
  /**
   * Increment product like count
   */
  async likeProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      // Increment likes count
      const [product] = await db('products')
        .where('id', id)
        .increment('likes_count', 1)
        .returning(['id', 'likes_count']);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      logger.info(`Product ${id} liked. New count: ${product.likes_count}`);

      res.json(successResponse({
        product_id: product.id,
        likes_count: product.likes_count,
      }, 'Product liked successfully'));
    } catch (error: any) {
      logger.error('Error liking product:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to like product',
      });
    }
  },

  /**
   * Decrement product like count
   */
  async unlikeProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      // Get current count first to prevent negative values
      const currentProduct = await db('products')
        .where('id', id)
        .select('likes_count')
        .first();

      if (!currentProduct) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      // Only decrement if count is greater than 0
      if (currentProduct.likes_count > 0) {
        const [product] = await db('products')
          .where('id', id)
          .decrement('likes_count', 1)
          .returning(['id', 'likes_count']);

        logger.info(`Product ${id} unliked. New count: ${product.likes_count}`);

        res.json(successResponse({
          product_id: product.id,
          likes_count: product.likes_count,
        }, 'Product unliked successfully'));
      } else {
        res.json(successResponse({
          product_id: id,
          likes_count: 0,
        }, 'Product already has 0 likes'));
      }
    } catch (error: any) {
      logger.error('Error unliking product:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to unlike product',
      });
    }
  },

  /**
   * Get like count for a product
   */
  async getLikeCount(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const product = await db('products')
        .where('id', id)
        .select('id', 'likes_count')
        .first();

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      res.json(successResponse({
        product_id: product.id,
        likes_count: product.likes_count || 0,
      }));
    } catch (error: any) {
      logger.error('Error getting like count:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get like count',
      });
    }
  },
};


