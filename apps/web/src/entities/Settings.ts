// Define Settings interface
export interface Settings {
  id: string;
  key: string;
  value: any;
  type: SettingType;
  createdAt: Date;
  updatedAt: Date;
}

export enum SettingType {
  STRING = 'string',
  NUMBER = 'number', 
  BOOLEAN = 'boolean',
  JSON = 'json',
  BANK_DETAILS = 'bank_details',
  SYSTEM_CONFIG = 'system_config'
}