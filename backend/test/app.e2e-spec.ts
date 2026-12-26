import 'reflect-metadata';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import helmet from 'helmet';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import type { AuthUserContext } from '../src/common/interfaces/api.interfaces';
import { loadBackendEnv } from '../src/config/env';
import { TOKEN_VERIFIER } from '../src/modules/supabase/repository.interface';

const TOKENS: Record<string, AuthUserContext> = {
  'user-token': {
    userId: '80000000-0000-4000-8000-000000000001',
    email: 'user@example.invalid',
    fullName: 'Standard User',
    role: 'user',
    isActive: true,
  },
  'inactive-admin-token': {
    userId: '80000000-0000-4000-8000-000000000002',
    email: 'inactive@example.invalid',
    fullName: 'Inactive Admin',
    role: 'admin',
    isActive: false,
  },
  'admin-token': {
    userId: '80000000-0000-4000-8000-000000000003',
    email: 'admin@example.invalid',
    fullName: 'Admin User',
    role: 'admin',
    isActive: true,
  },
};

describe('Sri Kumaran Furn and Sofas NestJS API (Preview Integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.DATA_SOURCE = 'stub';
    process.env.WHATSAPP_BUSINESS_NUMBER = '910000000000';
    process.env.PUBLIC_SITE_URL = 'https://example-test.invalid';

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(TOKEN_VERIFIER)
      .useValue(async (token: string) => TOKENS[token] ?? null)
      .compile();

    app = moduleRef.createNestApplication();
    app.use((req: Request, res: Response, next: NextFunction) => {
      try {
        decodeURIComponent(req.path);
        next();
      } catch {
        res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: 'Malformed URL encoding', requestId: randomUUID() },
        });
      }
    });
    app.setGlobalPrefix('api');
    app.use(helmet());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('allows DATA_SOURCE=stub ONLY when VERCEL_ENV=preview under NODE_ENV=production', () => {
    expect(() =>
      loadBackendEnv({ NODE_ENV: 'production', DATA_SOURCE: 'stub', VERCEL_ENV: 'production' }),
    ).toThrow(/VERCEL_ENV=preview/);

    expect(() =>
      loadBackendEnv({ NODE_ENV: 'production', DATA_SOURCE: 'stub' }),
    ).toThrow(/VERCEL_ENV=preview/);

    const previewEnv = loadBackendEnv({
      NODE_ENV: 'production',
      VERCEL_ENV: 'preview',
      VERCEL_URL: 'preview-example.vercel.app',
      DATA_SOURCE: 'stub',
    });
    expect(previewEnv.dataSource).toBe('stub');
    expect(previewEnv.publicSiteUrl).toBe('https://preview-example.vercel.app');
    expect(previewEnv.corsAllowedOrigins).toEqual(['https://preview-example.vercel.app']);
    expect(previewEnv.enableSwagger).toBe(false);
  });

  it('requires SUPABASE_PUBLISHABLE_KEY in supabase mode so public reads enforce RLS', () => {
    expect(() =>
      loadBackendEnv({
        NODE_ENV: 'production',
        VERCEL_ENV: 'production',
        DATA_SOURCE: 'supabase',
        SUPABASE_URL: 'https://proj.supabase.co',
        SUPABASE_SECRET_KEY: 'placeholder',
        CORS_ALLOWED_ORIGINS: 'https://example.invalid',
        PUBLIC_SITE_URL: 'https://example.invalid',
      }),
    ).toThrow(/SUPABASE_PUBLISHABLE_KEY/);
  });

  it('rejects missing prod origins/site URL and wildcard CORS in production', () => {
    expect(() =>
      loadBackendEnv({
        NODE_ENV: 'production',
        VERCEL_ENV: 'production',
        DATA_SOURCE: 'supabase',
        SUPABASE_URL: 'https://proj.supabase.co',
        SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
        SUPABASE_SECRET_KEY: 'placeholder',
      }),
    ).toThrow(/CORS_ALLOWED_ORIGINS/);

    expect(() =>
      loadBackendEnv({
        NODE_ENV: 'production',
        VERCEL_ENV: 'production',
        DATA_SOURCE: 'supabase',
        SUPABASE_URL: 'https://proj.supabase.co',
        SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
        SUPABASE_SECRET_KEY: 'placeholder',
        CORS_ALLOWED_ORIGINS: 'https://example.invalid',
      }),
    ).toThrow(/PUBLIC_SITE_URL/);

    expect(() =>
      loadBackendEnv({
        NODE_ENV: 'production',
        VERCEL_ENV: 'production',
        DATA_SOURCE: 'supabase',
        SUPABASE_URL: 'https://proj.supabase.co',
        SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
        SUPABASE_SECRET_KEY: 'placeholder',
        CORS_ALLOWED_ORIGINS: '*',
        PUBLIC_SITE_URL: 'https://example.invalid',
      }),
    ).toThrow(/must not contain "\*"/);
  });

  it('serves /api/health and /api/v1/health with security headers', async () => {
    const res = await request(app.getHttpServer()).get('/api/health').expect(200);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.body.data.framework).toBe('nestjs');
    await request(app.getHttpServer()).get('/api/v1/health').expect(200);
  });

  it('returns 400 (never 500) on malformed percent-encoded URLs', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/products/%E0%A4%A').expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('serves all 7 frontend API endpoints matching origin/main (0882d15) DTOs', async () => {
    // 1. /site-settings
    const settings = await request(app.getHttpServer()).get('/api/v1/site-settings').expect(200);
    expect(Array.isArray(settings.body.data)).toBe(true);
    expect(settings.body.data[0]).toHaveProperty('key');
    expect(settings.body.data[0]).toHaveProperty('value');

    // 2. /categories
    const cats = await request(app.getHttpServer()).get('/api/v1/categories').expect(200);
    expect(cats.body.data[0].sortOrder).toBeDefined();
    expect(cats.body.data[0].availabilityStatus).toBe('available');

    // 3. /products & /products/:slug
    const products = await request(app.getHttpServer()).get('/api/v1/products?pageSize=48').expect(200);
    expect(products.body.meta.total).toBeGreaterThanOrEqual(1);
    expect(products.body.data[0].isCustomizable).toBe(true);
    const detail = await request(app.getHttpServer())
      .get('/api/v1/products/dev-example-modular-l-shape')
      .expect(200);
    expect(Array.isArray(detail.body.data.compatibleMaterials)).toBe(true);

    // 4. /materials
    const mats = await request(app.getHttpServer()).get('/api/v1/materials').expect(200);
    expect(Array.isArray(mats.body.data[0].colors)).toBe(true);
    expect(Array.isArray(mats.body.data[0].images)).toBe(true);

    // 5. /projects
    const projects = await request(app.getHttpServer()).get('/api/v1/projects?pageSize=48').expect(200);
    expect(Array.isArray(projects.body.data)).toBe(true);
    expect(projects.body.meta).toBeDefined();

    // 6. /testimonials
    const testimonials = await request(app.getHttpServer()).get('/api/v1/testimonials?featured=true').expect(200);
    expect(testimonials.body.data).toEqual([]);

    // 7. /enquiries — accepts exact payload sent by frontend/src/components/enquiry/enquiry-dialog.tsx
    const enquiry = await request(app.getHttpServer())
      .post('/api/v1/enquiries')
      .send({
        productId: '20000000-0000-4000-8000-000000000001',
        referenceCode: 'DEV-L-001',
        modelName: 'Modular L-Shape Model',
        configurationSummary: 'Shape: L-shaped; Colour: Warm Taupe',
        sourcePath: '/visualiser',
        enquiryChannel: 'whatsapp',
      })
      .expect(201);
    expect(enquiry.body.data.enquiryId).toBeDefined();
    expect(enquiry.body.data.whatsappUrl).toMatch(/^https:\/\/wa\.me\/910000000000\?text=/);
  });

  it('enforces AuthGuard & RolesGuard strictly on admin routes', async () => {
    await request(app.getHttpServer()).get('/api/v1/admin/enquiries').expect(401);
    await request(app.getHttpServer())
      .get('/api/v1/admin/enquiries')
      .set('Authorization', 'Bearer user-token')
      .expect(403);
    await request(app.getHttpServer())
      .get('/api/v1/admin/enquiries')
      .set('Authorization', 'Bearer inactive-admin-token')
      .expect(403);
    const admin = await request(app.getHttpServer())
      .get('/api/v1/admin/enquiries')
      .set('Authorization', 'Bearer admin-token')
      .expect(200);
    expect(admin.body.data.length).toBeGreaterThanOrEqual(1);
    expect(admin.body.data[0].enquiryChannel).toBe('whatsapp');
  });

  it('rejects repeated query parameters, nonexistent enquiry FKs, and control chars in upload filenames', async () => {
    await request(app.getHttpServer()).get('/api/v1/products?q=a&q=b').expect(400);
    await request(app.getHttpServer()).get('/api/v1/site-settings?keys=a&keys=b').expect(400);
    await request(app.getHttpServer()).get('/api/v1/materials?type=a&type=b').expect(400);
    await request(app.getHttpServer()).get('/api/v1/testimonials?featured=true&featured=false').expect(400);

    await request(app.getHttpServer())
      .post('/api/v1/enquiries')
      .send({
        productId: '99999999-9999-4999-8999-999999999999',
        customerMessage: 'Checking nonexistent product reference',
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/api/v1/admin/uploads/plan')
      .set('Authorization', 'Bearer admin-token')
      .send({
        bucket: 'product-images',
        entityId: '20000000-0000-4000-8000-000000000001',
        filename: 'sofa\u0000.jpg',
        mimeType: 'image/jpeg',
        fileSizeBytes: 1024,
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/api/v1/admin/uploads/plan')
      .set('Authorization', 'Bearer admin-token')
      .send({
        bucket: 'product-images',
        entityId: '20000000-0000-4000-8000-000000000001',
        filename: 'sofa\n.jpg',
        mimeType: 'image/jpeg',
        fileSizeBytes: 1024,
      })
      .expect(400);
  });
});
