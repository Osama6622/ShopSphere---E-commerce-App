export interface AppEnvironment {
  production: boolean;
  appName: string;
  apiUrl: string;
  useMockApi: boolean;
  mockLatencyMs: number;
  currency: string;
  locale: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  expressShippingFee: number;
  taxRate: number;
}
