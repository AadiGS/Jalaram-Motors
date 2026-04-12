import express from 'express';
import pool from '../config/database';
import { authenticate, authorize } from '../common/middleware/auth';
import { UserRole } from '../common/types';
import { EmiSettings, EmiBank, EmiBankConfig, EmiBankWithConfigs, EmiCalculation } from '../models/EmiSettings';

const router = express.Router();

// Get EMI settings (public)
router.get('/settings', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM emi_settings LIMIT 1');
    const settings = result.rows[0] || { is_enabled: false };
    res.json(settings);
  } catch (error) {
    console.error('Error fetching EMI settings:', error);
    res.status(500).json({ error: 'Failed to fetch EMI settings' });
  }
});

// Update EMI settings (admin only)
router.put('/settings', authenticate, authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN), async (req, res) => {
  try {
    const { is_enabled } = req.body;
    
    const result = await pool.query(
      `UPDATE emi_settings SET is_enabled = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = (SELECT id FROM emi_settings LIMIT 1)
       RETURNING *`,
      [is_enabled]
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating EMI settings:', error);
    res.status(500).json({ error: 'Failed to update EMI settings' });
  }
});

// Get all banks with their configurations (public - only active ones)
router.get('/banks', async (req, res) => {
  try {
    const { includeInactive } = req.query;
    const isAdmin = req.query.admin === 'true';
    
    let banksQuery = 'SELECT * FROM emi_banks';
    if (!isAdmin && !includeInactive) {
      banksQuery += ' WHERE is_active = true';
    }
    banksQuery += ' ORDER BY sort_order, name';
    
    const banksResult = await pool.query(banksQuery);
    const banks: EmiBankWithConfigs[] = [];
    
    for (const bank of banksResult.rows) {
      let configsQuery = 'SELECT * FROM emi_bank_configs WHERE bank_id = $1';
      if (!isAdmin && !includeInactive) {
        configsQuery += ' AND is_active = true';
      }
      configsQuery += ' ORDER BY months';
      
      const configsResult = await pool.query(configsQuery, [bank.id]);
      
      banks.push({
        ...bank,
        configs: configsResult.rows
      });
    }
    
    res.json(banks);
  } catch (error) {
    console.error('Error fetching EMI banks:', error);
    res.status(500).json({ error: 'Failed to fetch EMI banks' });
  }
});

// Get single bank with configurations
router.get('/banks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const bankResult = await pool.query('SELECT * FROM emi_banks WHERE id = $1', [id]);
    if (bankResult.rows.length === 0) {
      return res.status(404).json({ error: 'Bank not found' });
    }
    
    const configsResult = await pool.query(
      'SELECT * FROM emi_bank_configs WHERE bank_id = $1 ORDER BY months',
      [id]
    );
    
    const bank: EmiBankWithConfigs = {
      ...bankResult.rows[0],
      configs: configsResult.rows
    };
    
    res.json(bank);
  } catch (error) {
    console.error('Error fetching EMI bank:', error);
    res.status(500).json({ error: 'Failed to fetch EMI bank' });
  }
});

// Create new bank (admin only)
router.post('/banks', authenticate, authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN), async (req, res) => {
  try {
    const { name, logo_url, is_active = true, sort_order = 0 } = req.body;
    
    const result = await pool.query(
      'INSERT INTO emi_banks (name, logo_url, is_active, sort_order) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, logo_url || null, is_active, sort_order]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating EMI bank:', error);
    res.status(500).json({ error: 'Failed to create EMI bank' });
  }
});

// Update bank (admin only)
router.put('/banks/:id', authenticate, authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, logo_url, is_active, sort_order } = req.body;
    
    const result = await pool.query(
      `UPDATE emi_banks 
       SET name = COALESCE($1, name),
           logo_url = COALESCE($2, logo_url),
           is_active = COALESCE($3, is_active),
           sort_order = COALESCE($4, sort_order),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [name, logo_url, is_active, sort_order, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Bank not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating EMI bank:', error);
    res.status(500).json({ error: 'Failed to update EMI bank' });
  }
});

// Delete bank (admin only)
router.delete('/banks/:id', authenticate, authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN), async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM emi_banks WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Bank not found' });
    }
    
    res.json({ message: 'Bank deleted successfully' });
  } catch (error) {
    console.error('Error deleting EMI bank:', error);
    res.status(500).json({ error: 'Failed to delete EMI bank' });
  }
});

// Add bank configuration (admin only)
router.post('/banks/:bankId/configs', authenticate, authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN), async (req, res) => {
  try {
    const { bankId } = req.params;
    const { months, interest_rate, one_time_charge = 0, charge_type = 'flat', is_active = true } = req.body;
    
    const result = await pool.query(
      `INSERT INTO emi_bank_configs (bank_id, months, interest_rate, one_time_charge, charge_type, is_active)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [bankId, months, interest_rate, one_time_charge, charge_type, is_active]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    console.error('Error creating EMI bank config:', error);
    if (error.code === '23505') { // Unique violation
      res.status(400).json({ error: 'Configuration for this month already exists for this bank' });
    } else {
      res.status(500).json({ error: 'Failed to create EMI bank configuration' });
    }
  }
});

// Update bank configuration (admin only)
router.put('/configs/:id', authenticate, authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN), async (req, res) => {
  try {
    const { id } = req.params;
    const { months, interest_rate, one_time_charge, charge_type, is_active } = req.body;
    
    const result = await pool.query(
      `UPDATE emi_bank_configs
       SET months = COALESCE($1, months),
           interest_rate = COALESCE($2, interest_rate),
           one_time_charge = COALESCE($3, one_time_charge),
           charge_type = COALESCE($4, charge_type),
           is_active = COALESCE($5, is_active),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING *`,
      [months, interest_rate, one_time_charge, charge_type, is_active, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Configuration not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating EMI bank config:', error);
    res.status(500).json({ error: 'Failed to update EMI bank configuration' });
  }
});

// Delete bank configuration (admin only)
router.delete('/configs/:id', authenticate, authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN), async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM emi_bank_configs WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Configuration not found' });
    }
    
    res.json({ message: 'Configuration deleted successfully' });
  } catch (error) {
    console.error('Error deleting EMI bank config:', error);
    res.status(500).json({ error: 'Failed to delete EMI bank configuration' });
  }
});

// Calculate EMI for a product (public)
router.post('/calculate', async (req, res) => {
  try {
    const { principal, bankId, configId } = req.body;
    
    if (!principal || !configId) {
      return res.status(400).json({ error: 'Principal and config ID are required' });
    }
    
    const configResult = await pool.query(
      'SELECT * FROM emi_bank_configs WHERE id = $1 AND is_active = true',
      [configId]
    );
    
    if (configResult.rows.length === 0) {
      return res.status(404).json({ error: 'Configuration not found or inactive' });
    }
    
    const config = configResult.rows[0];
    const monthlyRate = config.interest_rate / 12 / 100; // Convert annual to monthly rate
    const { months, one_time_charge } = config;
    
    // EMI calculation using reducing balance method
    // EMI = [P x R x (1+R)^N] / [(1+R)^N-1]
    const emi = monthlyRate > 0
      ? (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / 
        (Math.pow(1 + monthlyRate, months) - 1)
      : principal / months;
    
    const totalAmount = (emi * months) + one_time_charge;
    
    const calculation: EmiCalculation = {
      months: config.months,
      interest_rate: config.interest_rate,
      monthly_emi: Math.round(emi * 100) / 100,
      total_amount: Math.round(totalAmount * 100) / 100,
      one_time_charge: config.one_time_charge
    };
    
    res.json(calculation);
  } catch (error) {
    console.error('Error calculating EMI:', error);
    res.status(500).json({ error: 'Failed to calculate EMI' });
  }
});

export default router;
