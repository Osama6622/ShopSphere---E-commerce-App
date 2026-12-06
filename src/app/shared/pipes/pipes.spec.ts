import { CurrencyFormatPipe } from './currency-format.pipe';
import { TruncatePipe } from './truncate.pipe';

describe('Shared Pipes', () => {
  it('formats numeric values as USD currency', () => {
    const pipe = new CurrencyFormatPipe();
    expect(pipe.transform(149.5)).toBe('$149.50');
    expect(pipe.transform(0)).toBe('$0.00');
    expect(pipe.transform(null)).toBe('$0.00');
  });

  it('truncates strings longer than the limit and preserves shorter ones', () => {
    const pipe = new TruncatePipe();
    expect(pipe.transform('Short text', 20)).toBe('Short text');
    expect(pipe.transform('Hello world from ShopSphere', 11)).toBe('Hello world…');
    expect(pipe.transform(undefined, 10)).toBe('');
  });
});
