import { User } from '../models';

/**
 * Demo users for authentication simulation only.
 * Passwords are NEVER stored in localStorage or user objects.
 */
export const SEED_USERS: User[] = [
  {
    id: 'usr-customer-1',
    firstName: 'Alex',
    lastName: 'Morgan',
    email: 'customer@shopsphere.demo',
    phone: '+1 (415) 555-0192',
    role: 'customer',
    createdAt: '2026-01-15T10:30:00Z',
    addresses: [
      {
        id: 'addr-1',
        label: 'Home',
        fullName: 'Alex Morgan',
        phone: '+1 (415) 555-0192',
        street: '742 Market Street',
        apartment: 'Apt 14B',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94103',
        country: 'United States',
        isDefault: true,
      },
      {
        id: 'addr-2',
        label: 'Office',
        fullName: 'Alex Morgan',
        phone: '+1 (415) 555-0198',
        street: '500 Howard Street',
        apartment: 'Floor 6',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94105',
        country: 'United States',
        isDefault: false,
      },
    ],
  },
  {
    id: 'usr-admin-1',
    firstName: 'Elena',
    lastName: 'Vance',
    email: 'admin@shopsphere.demo',
    phone: '+1 (415) 555-0140',
    role: 'admin',
    createdAt: '2025-11-01T08:00:00Z',
    addresses: [
      {
        id: 'addr-admin-1',
        label: 'HQ',
        fullName: 'Elena Vance',
        phone: '+1 (415) 555-0140',
        street: '100 Spear Street',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94105',
        country: 'United States',
        isDefault: true,
      },
    ],
  },
  {
    id: 'usr-customer-2',
    firstName: 'Jordan',
    lastName: 'Lee',
    email: 'jordan.lee@example.com',
    phone: '+1 (212) 555-0174',
    role: 'customer',
    createdAt: '2026-04-22T14:15:00Z',
    addresses: [
      {
        id: 'addr-3',
        label: 'Home',
        fullName: 'Jordan Lee',
        phone: '+1 (212) 555-0174',
        street: '215 Mercer Street',
        city: 'New York',
        state: 'NY',
        postalCode: '10012',
        country: 'United States',
        isDefault: true,
      },
    ],
  },
  {
    id: 'usr-customer-3',
    firstName: 'Priya',
    lastName: 'Patel',
    email: 'priya.patel@example.com',
    phone: '+1 (312) 555-0128',
    role: 'customer',
    createdAt: '2026-06-10T09:45:00Z',
    addresses: [
      {
        id: 'addr-4',
        label: 'Home',
        fullName: 'Priya Patel',
        phone: '+1 (312) 555-0128',
        street: '350 N Michigan Ave',
        city: 'Chicago',
        state: 'IL',
        postalCode: '60601',
        country: 'United States',
        isDefault: true,
      },
    ],
  },
];

export const DEMO_CREDENTIALS = {
  customer: {
    email: 'customer@shopsphere.demo',
    passwordHint: 'Customer123!',
  },
  admin: {
    email: 'admin@shopsphere.demo',
    passwordHint: 'Admin123!',
  },
} as const;
