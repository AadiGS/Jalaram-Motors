import { Request, Response } from 'express';
import { logger } from '../../common/logger';
import path from 'path';
import fs from 'fs';

export const uploadController = {
  /**
   * Upload a file (logo, carousel image, etc.)
   */
  async uploadFile(req: Request, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded',
        });
      }

      const file = req.file;
      const fileUrl = `/media/${file.filename}`;

      logger.info(`File uploaded successfully: ${fileUrl}`);

      res.json({
        success: true,
        data: {
          url: fileUrl,
          filename: file.filename,
          originalName: file.originalname,
          size: file.size,
          mimeType: file.mimetype,
        },
        message: 'File uploaded successfully',
      });
    } catch (error: any) {
      logger.error('Error uploading file:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to upload file',
      });
    }
  },
};

