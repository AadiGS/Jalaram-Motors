-- EMI Settings Table
CREATE TABLE IF NOT EXISTS emi_settings (
  id SERIAL PRIMARY KEY,
  is_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default settings
INSERT INTO emi_settings (is_enabled) VALUES (false) ON CONFLICT DO NOTHING;

-- EMI Banks Table
CREATE TABLE IF NOT EXISTS emi_banks (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- EMI Bank Month Configurations Table
CREATE TABLE IF NOT EXISTS emi_bank_configs (
  id SERIAL PRIMARY KEY,
  bank_id INTEGER NOT NULL REFERENCES emi_banks(id) ON DELETE CASCADE,
  months INTEGER NOT NULL,
  interest_rate DECIMAL(5,2) NOT NULL, -- Annual interest rate in percentage
  one_time_charge DECIMAL(10,2) DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(bank_id, months)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_emi_banks_active ON emi_banks(is_active);
CREATE INDEX IF NOT EXISTS idx_emi_bank_configs_bank_id ON emi_bank_configs(bank_id);
CREATE INDEX IF NOT EXISTS idx_emi_bank_configs_active ON emi_bank_configs(is_active);
