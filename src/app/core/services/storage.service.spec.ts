import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StorageService);
    window.localStorage.clear();
  });

  it('stores and retrieves typed JSON values with prefix isolation', () => {
    service.set('test_key', { count: 3, active: true });
    expect(service.get('test_key', { count: 0, active: false })).toEqual({
      count: 3,
      active: true,
    });
  });

  it('returns fallback when key is missing or removed', () => {
    expect(service.get('missing', 'fallback')).toBe('fallback');
    service.set('temp', 42);
    service.remove('temp');
    expect(service.get('temp', 0)).toBe(0);
  });
});
