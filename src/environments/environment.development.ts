import { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: false,
  appName: 'ShopSphere',
  apiUrl: 'http://localhost:3000/api/v1',
  useMockApi: true,
  mockLatencyMs: 150,
  currency: 'USD',
  locale: 'en-US',
  freeShippingThreshold: 120,
  standardShippingFee: 9.99,
  expressShippingFee: 19.99,
  taxRate: 0.08,
};
