import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiResponse, AuthSession, LoginPayload, RegisterPayload } from '../models';
import { ApiClientService } from '../services/api-client.service';

/**
 * Authentication API service.
 * NOTE: In demo mode (`environment.useMockApi = true`), requests are handled by
 * `mockApiInterceptor` for demonstration only. Never store real passwords in localStorage.
 */
@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly api = inject(ApiClientService);

  login(payload: LoginPayload): Observable<AuthSession> {
    return this.api
      .post<ApiResponse<AuthSession>>('/auth/login', payload)
      .pipe(map((res) => res.data));
  }

  register(payload: RegisterPayload): Observable<AuthSession> {
    return this.api
      .post<ApiResponse<AuthSession>>('/auth/register', payload)
      .pipe(map((res) => res.data));
  }

  forgotPassword(email: string): Observable<{ sent: boolean }> {
    return this.api
      .post<ApiResponse<{ sent: boolean }>>('/auth/forgot-password', { email })
      .pipe(map((res) => res.data));
  }

  resetPassword(token: string, newPassword: string): Observable<{ reset: boolean }> {
    return this.api
      .post<ApiResponse<{ reset: boolean }>>('/auth/reset-password', { token, newPassword })
      .pipe(map((res) => res.data));
  }
}
