'use client';

import { useState, useEffect } from 'react';
import { X, ChevronDown, ChevronUp } from 'lucide-react';
import api, { getApiUrl } from '@/lib/api';

const API_URL = getApiUrl();

interface EmiBankConfig {
  id: number;
  bank_id: number;
  months: number;
  interest_rate: number;
  one_time_charge: number;
  charge_type: 'flat' | 'percentage';
  is_active: boolean;
}

interface EmiBank {
  id: number;
  name: string;
  logo_url?: string;
  is_active: boolean;
  sort_order: number;
  configs: EmiBankConfig[];
}

interface EmiCalculationResult {
  months: number;
  interest_rate: number;
  monthly_emi: number;
  total_amount: number;
  one_time_charge: number;
  charge_display: string;
}

interface EmiCalculatorPopupProps {
  productPrice: number;
  productName: string;
  onClose: () => void;
}

export default function EmiCalculatorPopup({ productPrice, productName, onClose }: EmiCalculatorPopupProps) {
  const [banks, setBanks] = useState<EmiBank[]>([]);
  const [expandedBanks, setExpandedBanks] = useState<Set<number>>(new Set());
  const [calculations, setCalculations] = useState<Map<number, EmiCalculationResult>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBanks();
  }, []);

  const fetchBanks = async () => {
    try {
      const response = await api.get('/emi/banks');
      const activeBanks = response.data.filter((bank: EmiBank) => 
        bank.is_active && bank.configs.some((config: EmiBankConfig) => config.is_active)
      );
      setBanks(activeBanks);
      
      // Don't auto-expand any bank - all collapsed by default
      setExpandedBanks(new Set());
      
      // Calculate EMI for all configurations
      await calculateAllEmis(activeBanks);
    } catch (error) {
      console.error('Error fetching EMI banks:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAllEmis = async (banksData: EmiBank[]) => {
    const newCalculations = new Map<number, EmiCalculationResult>();
    
    for (const bank of banksData) {
      for (const config of bank.configs) {
        if (config.is_active) {
          const calculation = calculateEmi(productPrice, config);
          newCalculations.set(config.id, calculation);
        }
      }
    }
    
    setCalculations(newCalculations);
  };

  const calculateEmi = (principal: number, config: EmiBankConfig): EmiCalculationResult => {
    // Convert string values to numbers (in case they come from DB as strings)
    const interestRate = Number(config.interest_rate);
    const oneTimeChargeValue = Number(config.one_time_charge);
    const months = Number(config.months);
    const chargeType = config.charge_type || 'flat';
    
    // Calculate actual one-time charge based on type
    const actualOneTimeCharge = chargeType === 'percentage' 
      ? Math.round((principal * oneTimeChargeValue) / 100)
      : oneTimeChargeValue;
    
    const monthlyRate = interestRate / 12 / 100; // Convert annual to monthly rate
    
    // EMI calculation using reducing balance method
    // EMI = [P x R x (1+R)^N] / [(1+R)^N-1]
    const emi = monthlyRate > 0
      ? (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / 
        (Math.pow(1 + monthlyRate, months) - 1)
      : principal / months;
    
    // Round EMI to nearest rupee (no decimals)
    const roundedEmi = Math.round(emi);
    
    // Calculate total using the rounded EMI
    const totalAmount = (roundedEmi * months) + actualOneTimeCharge;
    
    // Create display string for charge
    const chargeDisplay = chargeType === 'percentage'
      ? `${oneTimeChargeValue}% (₹${actualOneTimeCharge.toLocaleString()})`
      : `₹${actualOneTimeCharge.toLocaleString()}`;
    
    return {
      months: months,
      interest_rate: interestRate,
      monthly_emi: roundedEmi,
      total_amount: totalAmount,
      one_time_charge: actualOneTimeCharge,
      charge_display: chargeDisplay
    };
  };

  const toggleBankExpand = (bankId: number) => {
    setExpandedBanks(prev => {
      const wasExpanded = prev.has(bankId);
      if (wasExpanded) {
        // If clicking on expanded bank, collapse it
        return new Set();
      } else {
        // If clicking on collapsed bank, expand only this one
        return new Set([bankId]);
      }
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-full sm:max-w-2xl lg:max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-blue-600 text-white p-4 sm:p-6 flex justify-between items-start">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold mb-2">EMI Calculator</h2>
            <p className="text-blue-100 text-sm sm:text-base">{productName}</p>
            <p className="text-lg sm:text-xl font-semibold mt-2">Price: {formatCurrency(productPrice)}</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors"
            aria-label="Close"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-gray-600">Loading EMI options...</div>
            </div>
          ) : banks.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <p className="text-gray-600 text-lg">No EMI options available</p>
                <p className="text-gray-500 text-sm mt-2">Please check back later</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {banks.map(bank => (
                <div key={bank.id} className="border rounded-lg overflow-hidden shadow-sm">
                  {/* Bank Header */}
                  <button
                    onClick={() => toggleBankExpand(bank.id)}
                    className="w-full bg-gray-50 hover:bg-gray-100 p-4 flex justify-between items-center transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {bank.logo_url ? (
                        <div className="w-12 h-12 flex items-center justify-center bg-white rounded-lg overflow-hidden border border-gray-200">
                          <img 
                            src={bank.logo_url} 
                            alt={`${bank.name} logo`}
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                      )}
                      <div className="text-left">
                        <h3 className="font-semibold text-lg">{bank.name}</h3>
                        <p className="text-sm text-gray-600">
                          {bank.configs.filter(c => c.is_active).length} EMI option{bank.configs.filter(c => c.is_active).length !== 1 ? 's' : ''} available
                        </p>
                      </div>
                    </div>
                    {expandedBanks.has(bank.id) ? (
                      <ChevronUp className="text-gray-600" size={20} />
                    ) : (
                      <ChevronDown className="text-gray-600" size={20} />
                    )}
                  </button>

                  {/* Bank EMI Options */}
                  {expandedBanks.has(bank.id) && (
                    <div className="p-4 bg-white">
                      <div className="grid gap-3">
                        {bank.configs
                          .filter(config => config.is_active)
                          .sort((a, b) => a.months - b.months)
                          .map(config => {
                            const calculation = calculations.get(config.id);
                            if (!calculation) return null;

                            return (
                              <div
                                key={config.id}
                                className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition-all"
                              >
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 sm:gap-4">
                                  <div>
                                    <p className="text-xs text-gray-500 uppercase mb-1">Tenure</p>
                                    <p className="font-semibold text-lg">{calculation.months} months</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-500 uppercase mb-1">Interest Rate</p>
                                    <p className="font-semibold text-lg">{calculation.interest_rate}% p.a.</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-500 uppercase mb-1">One-Time Fee</p>
                                    <p className="font-semibold text-lg text-gray-600">
                                      {calculation.charge_display}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-500 uppercase mb-1">Monthly EMI</p>
                                    <p className="font-semibold text-lg text-blue-600">
                                      {formatCurrency(calculation.monthly_emi)}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-500 uppercase mb-1">Total Amount</p>
                                    <p className="font-semibold text-lg text-gray-800">
                                      {formatCurrency(calculation.total_amount)}
                                    </p>
                                  </div>
                                </div>
                                <div className="mt-3 pt-3 border-t border-gray-200">
                                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2 sm:gap-4 text-sm">
                                    <div className="col-span-2">
                                      <span className="text-gray-600">Interest payable:</span>
                                      <span className="font-medium text-gray-800 ml-2">
                                        {formatCurrency(calculation.total_amount - productPrice - calculation.one_time_charge)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 p-4 border-t">
          <p className="text-xs text-gray-500 text-center">
            EMI calculations are indicative. Actual EMI may vary. Please contact the bank for final terms.
          </p>
        </div>
      </div>
    </div>
  );
}
