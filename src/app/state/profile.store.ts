import { inject, Injectable } from '@angular/core';
import { Address, User } from '../core/models';
import { NotificationService } from '../core/services/notification.service';
import { AuthStore } from './auth.store';

@Injectable({ providedIn: 'root' })
export class ProfileStore {
  private readonly authStore = inject(AuthStore);
  private readonly notifications = inject(NotificationService);

  readonly user = this.authStore.user;

  updatePersonalInfo(patch: Pick<User, 'firstName' | 'lastName' | 'phone'>): void {
    const current = this.authStore.user();
    if (!current) return;
    this.authStore.updateCurrentUser({
      ...current,
      firstName: patch.firstName.trim(),
      lastName: patch.lastName.trim(),
      phone: patch.phone?.trim(),
    });
    this.notifications.success('Profile updated', 'Your personal details have been saved.');
  }

  addAddress(address: Omit<Address, 'id'>): void {
    const current = this.authStore.user();
    if (!current) return;

    const newAddress: Address = {
      ...address,
      id: `addr-${Date.now()}`,
      isDefault: address.isDefault || current.addresses.length === 0,
    };

    const existing = newAddress.isDefault
      ? current.addresses.map((a) => ({ ...a, isDefault: false }))
      : current.addresses;

    this.authStore.updateCurrentUser({
      ...current,
      addresses: [...existing, newAddress],
    });
    this.notifications.success('Address saved', `${newAddress.label} has been added.`);
  }

  setDefaultAddress(addressId: string): void {
    const current = this.authStore.user();
    if (!current) return;

    this.authStore.updateCurrentUser({
      ...current,
      addresses: current.addresses.map((a) => ({ ...a, isDefault: a.id === addressId })),
    });
    this.notifications.info('Default address updated');
  }

  deleteAddress(addressId: string): void {
    const current = this.authStore.user();
    if (!current) return;

    const remaining = current.addresses.filter((a) => a.id !== addressId);
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }

    this.authStore.updateCurrentUser({ ...current, addresses: remaining });
    this.notifications.info('Address removed');
  }
}
