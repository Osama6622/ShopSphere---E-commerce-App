import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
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
