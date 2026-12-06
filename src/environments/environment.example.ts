import { AppEnvironment } from './environment.model';

/**
 * Example environment configuration.
 * Copy to environment.development.ts or environment.ts and customize for your backend.
 */
export const environment: AppEnvironment = {
  production: false,
  appName: 'ShopSphere',
  apiUrl: 'https://your-api-domain.com/api/v1',
  useMockApi: false,
  mockLatencyMs: 0,
  currency: 'USD',
  locale: 'en-US',
  freeShippingThreshold: 120,
  standardShippingFee: 9.99,
  expressShippingFee: 19.99,
  taxRate: 0.08,
};
