import { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: true,
  appName: 'ShopSphere',
  apiUrl: 'https://api.shopsphere.example.com/v1',
  useMockApi: true,
  mockLatencyMs: 180,
  currency: 'USD',
  locale: 'en-US',
  freeShippingThreshold: 120,
  standardShippingFee: 9.99,
  expressShippingFee: 19.99,
  taxRate: 0.08,
};
