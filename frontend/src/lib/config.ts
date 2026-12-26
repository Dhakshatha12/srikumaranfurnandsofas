/** Sample content is a build-time choice, so labelled stand-ins can never appear by accident. */
export const isSampleContent = () => process.env.NEXT_PUBLIC_USE_SAMPLE_DATA === 'true';

export function resolveBackendUrl(address: string | undefined): string {
  if (!address) {
    throw new Error(
      'BACKEND_URL is not set. On Vercel the service binding provides it. For local work without `vercel dev`, ' +
        'set it in .env.local, or set NEXT_PUBLIC_USE_SAMPLE_DATA=true to show labelled sample content.',
    );
  }
  if (!/^https?:\/\/./.test(address)) {
    throw new Error(`BACKEND_URL must start with http:// or https://, but it is "${address}".`);
  }
  return address.replace(/\/+$/, '');
}
