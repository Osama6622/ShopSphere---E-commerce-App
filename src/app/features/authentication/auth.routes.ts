import { Routes } from '@angular/router';
import { guestGuard } from '../../core/guards/auth.guards';

export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    title: 'Sign In',
    canActivate: [guestGuard],
    loadComponent: () => import('./login-page.component').then((m) => m.LoginPageComponent),
  },
  {
    path: 'register',
    title: 'Create Account',
    canActivate: [guestGuard],
    loadComponent: () => import('./register-page.component').then((m) => m.RegisterPageComponent),
  },
  {
    path: 'forgot-password',
    title: 'Forgot Password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./forgot-password-page.component').then((m) => m.ForgotPasswordPageComponent),
  },
  {
    path: 'reset-password',
    title: 'Reset Password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./reset-password-page.component').then((m) => m.ResetPasswordPageComponent),
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login',
  },
];
