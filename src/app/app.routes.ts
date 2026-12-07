import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/guards/auth.guards';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: '',
        title: 'Home',
        loadComponent: () =>
          import('./features/home/home-page.component').then((m) => m.HomePageComponent),
      },
      {
        path: 'products',
        title: 'Shop Catalog',
        loadComponent: () =>
          import('./features/products/products-page.component').then(
            (m) => m.ProductsPageComponent,
          ),
      },
      {
        path: 'products/:slug',
        title: 'Product Details',
        loadComponent: () =>
          import('./features/product-details/product-details-page.component').then(
            (m) => m.ProductDetailsPageComponent,
          ),
      },
      {
        path: 'cart',
        title: 'Shopping Cart',
        loadComponent: () =>
          import('./features/cart/cart-page.component').then((m) => m.CartPageComponent),
      },
      {
        path: 'wishlist',
        title: 'My Wishlist',
        loadComponent: () =>
          import('./features/wishlist/wishlist-page.component').then(
            (m) => m.WishlistPageComponent,
          ),
      },
      {
        path: 'checkout',
        title: 'Checkout',
        loadComponent: () =>
          import('./features/checkout/checkout-page.component').then(
            (m) => m.CheckoutPageComponent,
          ),
      },
      {
        path: 'auth',
        loadChildren: () =>
          import('./features/authentication/auth.routes').then((m) => m.AUTH_ROUTES),
      },
      {
        path: 'profile',
        title: 'My Profile',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/profile/profile-page.component').then((m) => m.ProfilePageComponent),
      },
      {
        path: 'orders',
        title: 'Order History',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/orders/orders-page.component').then((m) => m.OrdersPageComponent),
      },
      {
        path: 'orders/:id',
        title: 'Order Details',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/orders/order-details-page.component').then(
            (m) => m.OrderDetailsPageComponent,
          ),
      },
      {
        path: '**',
        title: 'Page Not Found',
        loadComponent: () =>
          import('./shared/components/not-found/not-found.component').then(
            (m) => m.NotFoundComponent,
          ),
      },
    ],
  },
];
