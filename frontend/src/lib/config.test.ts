import { describe, expect, it } from 'vitest';
import { resolveDataSource } from './config';

describe('resolveDataSource', () => {
  it('uses sample data when the flag is true, even if an API address is set', () => {
    expect(resolveDataSource({ useSampleData: 'true', apiBaseUrl: undefined })).toEqual({ kind: 'sample' });
    expect(resolveDataSource({ useSampleData: 'true', apiBaseUrl: 'https://api.test' })).toEqual({ kind: 'sample' });
  });

  it('uses the API address without a trailing slash', () => {
    expect(resolveDataSource({ useSampleData: '', apiBaseUrl: 'https://api.test/' })).toEqual({
      kind: 'api',
      baseUrl: 'https://api.test',
    });
  });

  it('refuses to start with neither, naming both settings', () => {
    const missing = () => resolveDataSource({ useSampleData: undefined, apiBaseUrl: '' });
    expect(missing).toThrow(/NEXT_PUBLIC_API_BASE_URL/);
    expect(missing).toThrow(/NEXT_PUBLIC_USE_SAMPLE_DATA/);
  });

  it.each(['localhost:4000', 'ftp://api.test', 'not a url'])('rejects %s as an API address', (apiBaseUrl) => {
    expect(() => resolveDataSource({ useSampleData: 'false', apiBaseUrl })).toThrow(/http/);
  });
});
