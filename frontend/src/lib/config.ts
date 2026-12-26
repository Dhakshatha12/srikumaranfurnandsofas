export type DataSource = { kind: 'sample' } | { kind: 'api'; baseUrl: string };

interface DataSourceSettings {
  useSampleData: string | undefined;
  apiBaseUrl: string | undefined;
}

export function resolveDataSource({ useSampleData, apiBaseUrl }: DataSourceSettings): DataSource {
  if (useSampleData === 'true') return { kind: 'sample' };

  if (!apiBaseUrl) {
    throw new Error(
      'No content source. Set NEXT_PUBLIC_API_BASE_URL to the backend address, ' +
        'or set NEXT_PUBLIC_USE_SAMPLE_DATA=true to show labelled sample content.',
    );
  }
  if (!/^https?:\/\/./.test(apiBaseUrl)) {
    throw new Error(`NEXT_PUBLIC_API_BASE_URL must start with http:// or https://, but it is "${apiBaseUrl}".`);
  }
  return { kind: 'api', baseUrl: apiBaseUrl.replace(/\/+$/, '') };
}

// Read by full name: Next.js only inlines NEXT_PUBLIC_ values it can see written out.
export const getDataSource = () =>
  resolveDataSource({
    useSampleData: process.env.NEXT_PUBLIC_USE_SAMPLE_DATA,
    apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
  });

export const isSampleContent = () => getDataSource().kind === 'sample';
