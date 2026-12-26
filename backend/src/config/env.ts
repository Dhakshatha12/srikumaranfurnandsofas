export type NodeEnv = 'development' | 'test' | 'production';
export type VercelEnv = 'development' | 'preview' | 'production' | null;
export type DataSourceMode = 'stub' | 'supabase';

export interface BackendEnv {
  nodeEnv: NodeEnv;
  vercelEnv: VercelEnv;
  port: number;
  dataSource: DataSourceMode;
  corsAllowedOrigins: string[];
  publicSiteUrl: string;
  whatsappBusinessNumber: string | null;
  enableSwagger: boolean;
  supabaseUrl: string | null;
  supabasePublishableKey: string | null;
  supabaseJwksUrl: string | null;
  supabaseSecretKey: string | null;
}

function parsePositiveInt(raw: string | undefined, fallback: number, name: string): number {
  if (!raw || raw.trim() === '') return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`Invalid ${name}: expected positive integer`);
  }
  return parsed;
}

function parseUrlOrNull(raw: string | undefined, name: string): string | null {
  if (!raw || raw.trim() === '') return null;
  const url = new URL(raw.trim());
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`Invalid ${name}: must use http or https`);
  }
  return url.toString().replace(/\/+$/, '');
}

export function loadBackendEnv(source: Record<string, string | undefined> = process.env): BackendEnv {
  const rawEnv = source.NODE_ENV ?? 'development';
  if (rawEnv !== 'development' && rawEnv !== 'test' && rawEnv !== 'production') {
    throw new Error(`Invalid NODE_ENV: "${rawEnv}"`);
  }

  const rawVercelEnv = source.VERCEL_ENV?.trim() || null;
  if (
    rawVercelEnv !== null &&
    rawVercelEnv !== 'development' &&
    rawVercelEnv !== 'preview' &&
    rawVercelEnv !== 'production'
  ) {
    throw new Error(`Invalid VERCEL_ENV: "${rawVercelEnv}"`);
  }

  const isPreview = rawVercelEnv === 'preview';
  const isStrictProduction = rawEnv === 'production' && !isPreview;

  const rawSource = source.DATA_SOURCE ?? 'stub';
  if (rawSource !== 'stub' && rawSource !== 'supabase') {
    throw new Error(`Invalid DATA_SOURCE: "${rawSource}"`);
  }

  if (
    rawSource === 'supabase' &&
    (!source.SUPABASE_URL?.trim() ||
      !source.SUPABASE_PUBLISHABLE_KEY?.trim() ||
      !source.SUPABASE_SECRET_KEY?.trim())
  ) {
    throw new Error(
      'DATA_SOURCE=supabase requires SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY',
    );
  }
  // Stub mode is strictly forbidden in production; allowed on Vercel Preview (`VERCEL_ENV=preview`)
  // so preview deployments can run before Supabase migrations are approved.
  if (isStrictProduction && rawSource === 'stub') {
    throw new Error(
      'Refusing to start in production with DATA_SOURCE=stub (permitted only when VERCEL_ENV=preview)',
    );
  }

  const vercelOrigin = source.VERCEL_URL?.trim()
    ? parseUrlOrNull(`https://${source.VERCEL_URL.trim().replace(/^https?:\/\//, '')}`, 'VERCEL_URL')
    : null;

  const rawCors = source.CORS_ALLOWED_ORIGINS?.trim();
  if (isStrictProduction && !rawCors) {
    throw new Error('CORS_ALLOWED_ORIGINS must be explicitly set in production');
  }
  const corsAllowedOrigins = (rawCors || vercelOrigin || 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (isStrictProduction && corsAllowedOrigins.includes('*')) {
    throw new Error('CORS_ALLOWED_ORIGINS must not contain "*" in production');
  }

  const parsedPublicUrl = parseUrlOrNull(source.PUBLIC_SITE_URL, 'PUBLIC_SITE_URL');
  if (isStrictProduction && !parsedPublicUrl) {
    throw new Error('PUBLIC_SITE_URL must be explicitly set in production');
  }
  const publicSiteUrl = parsedPublicUrl ?? vercelOrigin ?? 'http://localhost:3000';

  const rawPhone = (source.WHATSAPP_BUSINESS_NUMBER ?? '').replace(/\D/g, '');
  const whatsappBusinessNumber = rawPhone.length >= 8 && rawPhone.length <= 15 ? rawPhone : null;

  const supabaseUrl = parseUrlOrNull(source.SUPABASE_URL, 'SUPABASE_URL');
  const supabasePublishableKey = source.SUPABASE_PUBLISHABLE_KEY?.trim() || null;
  const supabaseJwksUrl = parseUrlOrNull(source.SUPABASE_JWKS_URL, 'SUPABASE_JWKS_URL');
  const supabaseSecretKey = source.SUPABASE_SECRET_KEY?.trim() || null;

  return {
    nodeEnv: rawEnv,
    vercelEnv: rawVercelEnv,
    port: parsePositiveInt(source.PORT, 4000, 'PORT'),
    dataSource: rawSource,
    corsAllowedOrigins,
    publicSiteUrl,
    whatsappBusinessNumber,
    enableSwagger: source.ENABLE_SWAGGER === 'true' || (rawEnv !== 'production' && !isPreview),
    supabaseUrl,
    supabasePublishableKey,
    supabaseJwksUrl,
    supabaseSecretKey,
  };
}
