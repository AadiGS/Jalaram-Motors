import { Request, Response } from 'express';
import { productMediaService } from './product-media.service';
import { logger } from '../../common/logger';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const productId = req.params.id;
    const uploadDir = productMediaService.ensureMediaDirectory(productId);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Accept images and videos only
  const allowedMimes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'video/mp4',
    'video/mpeg',
    'video/quicktime',
    'video/webm'
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images and videos are allowed.'));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB max file size
  },
});

export const productMediaController = {
  async uploadMedia(req: Request, res: Response) {
    try {
      const productId = req.params.id;
      const files = req.files as Express.Multer.File[];

      if (!files || files.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No files uploaded',
        });
      }

      const mediaRecords = [];

      for (const file of files) {
        const fileType = file.mimetype.startsWith('image/') ? 'image' : 'video';
        const relativePath = `/media/products/${productId}/${file.filename}`;

        const media = await productMediaService.createMedia({
          product_id: productId,
          file_name: file.originalname,
          file_path: relativePath,
          file_type: fileType,
          mime_type: file.mimetype,
          file_size: file.size,
          is_default: mediaRecords.length === 0, // First file is default
        });

        mediaRecords.push(media);
      }

      res.status(201).json({
        success: true,
        message: 'Media uploaded successfully',
        data: mediaRecords,
      });
    } catch (error: any) {
      logger.error('Error uploading media:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to upload media',
      });
    }
  },

  async getProductMedia(req: Request, res: Response) {
    try {
      const productId = req.params.id;
      const activeOnly = req.query.active === 'true';

      const media = await productMediaService.getProductMedia(productId, activeOnly);

      res.json({
        success: true,
        data: media,
      });
    } catch (error: any) {
      logger.error('Error fetching product media:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch product media',
      });
    }
  },

  async updateMedia(req: Request, res: Response) {
    try {
      const mediaId = req.params.mediaId;
      const updates = req.body;

      const media = await productMediaService.updateMedia(mediaId, updates);

      res.json({
        success: true,
        message: 'Media updated successfully',
        data: media,
      });
    } catch (error: any) {
      logger.error('Error updating media:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update media',
      });
    }
  },

  async updateMediaOrder(req: Request, res: Response) {
    try {
      const productId = req.params.id;
      const { mediaIds } = req.body;

      if (!Array.isArray(mediaIds)) {
        return res.status(400).json({
          success: false,
          message: 'mediaIds must be an array',
        });
      }

      await productMediaService.updateMediaOrder(productId, mediaIds);

      res.json({
        success: true,
        message: 'Media order updated successfully',
      });
    } catch (error: any) {
      logger.error('Error updating media order:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update media order',
      });
    }
  },

  async deleteMedia(req: Request, res: Response) {
    try {
      const mediaId = req.params.mediaId;

      await productMediaService.deleteMedia(mediaId);

      res.json({
        success: true,
        message: 'Media deleted successfully',
      });
    } catch (error: any) {
      logger.error('Error deleting media:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to delete media',
      });
    }
  },
};

