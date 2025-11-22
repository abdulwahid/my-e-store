'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface BankDetails {
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban: string;
  branch: string;
  jazzCash: string;
  easyPaisa: string;
}

interface SystemSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  supportPhone: string;
  address: string;
  orderProcessingTime: string;
  shippingFee: string;
  freeShippingThreshold: string;
}

interface SettingsContextType {
  bankDetails: BankDetails;
  systemSettings: SystemSettings;
  updateBankDetails: (details: BankDetails) => Promise<void>;
  updateSystemSettings: (settings: SystemSettings) => Promise<void>;
  loading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

// Default settings (in real app, these would come from API/database)
const defaultBankDetails: BankDetails = {
  bankName: 'Habib Bank Limited (HBL)',
  accountTitle: 'MyStore Pakistan',
  accountNumber: '1234-5678-9012-3456',
  iban: 'PK36HABB0012345678901234',
  branch: 'Main Branch, Karachi',
  jazzCash: '03XX-XXXXXXX',
  easyPaisa: '03XX-XXXXXXX'
};

const defaultSystemSettings: SystemSettings = {
  siteName: 'MyStore Pakistan',
  siteDescription: 'Your trusted online marketplace',
  contactEmail: 'support@mystore.pk',
  supportPhone: '+92-XXX-XXXXXXX',
  address: '123 Business District, Karachi, Pakistan',
  orderProcessingTime: '1-2 business days',
  shippingFee: '200',
  freeShippingThreshold: '5000'
};

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [bankDetails, setBankDetails] = useState<BankDetails>(defaultBankDetails);
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(defaultSystemSettings);
  const [loading, setLoading] = useState(true);
  const [hasFetched, setHasFetched] = useState(false);

  // Fetch settings from API on mount (with caching)
  useEffect(() => {
    // Only fetch if we haven't fetched yet
    if (!hasFetched) {
      fetchSettings();
    }
  }, [hasFetched]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      
      // Check if we have cached data (valid for 5 minutes)
      const cachedData = localStorage.getItem('app_settings');
      const cachedTimestamp = localStorage.getItem('app_settings_timestamp');
      
      if (cachedData && cachedTimestamp) {
        const cacheAge = Date.now() - parseInt(cachedTimestamp);
        const FIVE_MINUTES = 5 * 60 * 1000;
        
        // Use cache if less than 5 minutes old
        if (cacheAge < FIVE_MINUTES) {
          const parsed = JSON.parse(cachedData);
          setBankDetails(parsed.bankDetails || defaultBankDetails);
          setSystemSettings(parsed.systemSettings || defaultSystemSettings);
          setLoading(false);
          setHasFetched(true);
          return;
        }
      }
      
      // Fetch bank details
      const bankResponse = await fetch('/api/settings/bank-details');
      let fetchedBankDetails = defaultBankDetails;
      if (bankResponse.ok) {
        const bankData = await bankResponse.json();
        if (bankData.success && bankData.data) {
          fetchedBankDetails = bankData.data;
          setBankDetails(bankData.data);
        }
      }

      // Fetch system settings
      const systemResponse = await fetch('/api/admin/settings?type=system_config');
      let fetchedSystemSettings = defaultSystemSettings;
      if (systemResponse.ok) {
        const systemData = await systemResponse.json();
        if (systemData.success && systemData.data?.value) {
          fetchedSystemSettings = systemData.data.value;
          setSystemSettings(systemData.data.value);
        }
      }
      
      // Cache the results
      localStorage.setItem('app_settings', JSON.stringify({
        bankDetails: fetchedBankDetails,
        systemSettings: fetchedSystemSettings
      }));
      localStorage.setItem('app_settings_timestamp', Date.now().toString());
      
      setHasFetched(true);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateBankDetails = async (details: BankDetails) => {
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'bank_details',
          value: details,
          description: 'Bank details for payments',
        }),
      });

      if (response.ok) {
        setBankDetails(details);
        // Clear cache to force refetch on next load
        localStorage.removeItem('app_settings');
        localStorage.removeItem('app_settings_timestamp');
      } else {
        throw new Error('Failed to update bank details');
      }
    } catch (error) {
      console.error('Failed to update bank details:', error);
      throw error;
    }
  };

  const updateSystemSettings = async (settings: SystemSettings) => {
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'system_config',
          value: settings,
          description: 'System configuration settings',
        }),
      });

      if (response.ok) {
        setSystemSettings(settings);
        // Clear cache to force refetch on next load
        localStorage.removeItem('app_settings');
        localStorage.removeItem('app_settings_timestamp');
      } else {
        throw new Error('Failed to update system settings');
      }
    } catch (error) {
      console.error('Failed to update system settings:', error);
      throw error;
    }
  };

  return (
    <SettingsContext.Provider value={{
      bankDetails,
      systemSettings,
      updateBankDetails,
      updateSystemSettings,
      loading
    }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
