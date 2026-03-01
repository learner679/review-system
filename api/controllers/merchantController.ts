import { Request, Response } from 'express';
import * as merchantModel from '../models/merchantModel.js';

export const getMerchants = async (req: Request, res: Response) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    
    const merchants = await merchantModel.getMerchants({
      category: category as string,
      search: search as string,
      limit: Number(limit),
      offset
    });
    
    res.json({ success: true, data: merchants });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMerchantById = async (req: Request, res: Response) => {
  try {
    const merchant = await merchantModel.getMerchantById(req.params.id);
    if (!merchant) {
      return res.status(404).json({ success: false, message: 'Merchant not found' });
    }
    res.json({ success: true, data: merchant });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createMerchant = async (req: Request, res: Response) => {
  try {
    const merchantData = req.body;
    // Basic validation
    if (!merchantData.name || !merchantData.category) {
      return res.status(400).json({ success: false, message: 'Name and Category are required' });
    }
    
    // Convert images array to string if present
    if (Array.isArray(merchantData.images)) {
      merchantData.images = JSON.stringify(merchantData.images);
    }

    const merchant = await merchantModel.createMerchant({
      ...merchantData,
      owner_id: (req as any).user?.id // Assuming auth middleware sets req.user
    });
    
    res.status(201).json({ success: true, data: merchant });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
