export interface EmiSettings {
  id: number;
  is_enabled: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface EmiBank {
  id: number;
  name: string;
  is_active: boolean;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

export interface EmiBankConfig {
  id: number;
  bank_id: number;
  months: number;
  interest_rate: number; // Annual percentage
  one_time_charge: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface EmiBankWithConfigs extends EmiBank {
  configs: EmiBankConfig[];
}

export interface EmiCalculation {
  months: number;
  interest_rate: number;
  monthly_emi: number;
  total_amount: number;
  one_time_charge: number;
}
