export interface ConversionOption {
  id: string;
  name: string;
  from: string[];
  to: string[];
  icon: string;
  color: string;
  description: string;
  category: string;
}

export interface ConversionResult {
  success: boolean;
  data?: Buffer | string;
  filename: string;
  error?: string;
  metadata?: {
    entries?: number;
    size?: number;
    format?: string;
  };
}

export interface FlatEntry {
  key: string;
  value: string;
}
