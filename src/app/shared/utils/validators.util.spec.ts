import { FormControl, FormGroup } from '@angular/forms';
import { passwordMatchValidator, strongPasswordValidator } from './validators.util';

describe('Form Validators', () => {
  it('validates strong passwords requiring 8+ chars with letters and numbers', () => {
    const validator = strongPasswordValidator();
    expect(validator(new FormControl('short1'))).toEqual({ weakPassword: true });
    expect(validator(new FormControl('allletters'))).toEqual({ weakPassword: true });
    expect(validator(new FormControl('12345678'))).toEqual({ weakPassword: true });
    expect(validator(new FormControl('ShopSphere2026'))).toBeNull();
  });

  it('validates matching password and confirmPassword fields', () => {
    const group = new FormGroup(
      {
        password: new FormControl('StrongPass1'),
        confirmPassword: new FormControl('Different1'),
      },
      { validators: [passwordMatchValidator()] },
    );

    expect(group.hasError('passwordMismatch')).toBe(true);

    group.controls.confirmPassword.setValue('StrongPass1');
    expect(group.hasError('passwordMismatch')).toBe(false);
  });
});
