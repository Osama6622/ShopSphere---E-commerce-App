import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    title: 'Admin Dashboard',
    loadComponent: () =>
      import('./admin-dashboard.component').then((m) => m.AdminDashboardComponent),
  },
  {
    path: 'products',
    title: 'Admin — Products',
    loadComponent: () =>
      import('./admin-products.component').then((m) => m.AdminProductsComponent),
  },
  {
    path: 'categories',
    title: 'Admin — Categories',
    loadComponent: () =>
      import('./admin-categories.component').then((m) => m.AdminCategoriesComponent),
  },
  {
    path: 'orders',
    title: 'Admin — Orders',
    loadComponent: () => import('./admin-orders.component').then((m) => m.AdminOrdersComponent),
  },
  {
    path: 'customers',
    title: 'Admin — Customers',
    loadComponent: () =>
      import('./admin-customers.component').then((m) => m.AdminCustomersComponent),
  },
];
