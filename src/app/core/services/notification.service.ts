import { Injectable, signal } from '@angular/core';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  variant: ToastVariant;
  title: string;
  message?: string;
  durationMs: number;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly _toasts = signal<ToastMessage[]>([]);
  readonly toasts = this._toasts.asReadonly();

  show(
    title: string,
    options?: { message?: string; variant?: ToastVariant; durationMs?: number },
  ): string {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const toast: ToastMessage = {
      id,
      title,
      message: options?.message,
      variant: options?.variant ?? 'info',
      durationMs: options?.durationMs ?? 3800,
    };

    this._toasts.update((list) => [...list.slice(-3), toast]);

    if (toast.durationMs > 0) {
      setTimeout(() => this.dismiss(id), toast.durationMs);
    }

    return id;
  }

  success(title: string, message?: string): string {
    return this.show(title, { message, variant: 'success' });
  }

  error(title: string, message?: string): string {
    return this.show(title, { message, variant: 'error', durationMs: 5000 });
  }

  info(title: string, message?: string): string {
    return this.show(title, { message, variant: 'info' });
  }

  warning(title: string, message?: string): string {
    return this.show(title, { message, variant: 'warning', durationMs: 4500 });
  }

  dismiss(id: string): void {
    this._toasts.update((list) => list.filter((item) => item.id !== id));
  }
}
