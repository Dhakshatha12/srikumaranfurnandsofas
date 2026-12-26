import 'reflect-metadata';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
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

describe('Sri Kumaran Furn and Sofas NestJS API', () => {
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
    app.setGlobalPrefix('api');
    app.use(helmet());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('refuses production stub mode and wildcard CORS in env loader', () => {
    expect(() => loadBackendEnv({ NODE_ENV: 'production', DATA_SOURCE: 'stub' })).toThrow();
    expect(() =>
      loadBackendEnv({
        NODE_ENV: 'production',
        DATA_SOURCE: 'supabase',
        SUPABASE_URL: 'https://proj.supabase.co',
        SUPABASE_SECRET_KEY: 'placeholder',
        CORS_ALLOWED_ORIGINS: '*',
      }),
    ).toThrow();
  });

  it('serves /api/health and /api/v1/health with security headers', async () => {
    const res = await request(app.getHttpServer()).get('/api/health').expect(200);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.body.data.framework).toBe('nestjs');
    expect(res.body.data.supabaseConnected).toBe(false);

    await request(app.getHttpServer()).get('/api/v1/health').expect(200);
  });

  it('matches Elango frontend contracts (all lists wrapped in { data })', async () => {
    const site = await request(app.getHttpServer()).get('/api/v1/site-content').expect(200);
    expect(site.body.data.foundedYear).toBeNull();
    expect(site.body.data.whatsappNumber).toBeNull();
    expect(site.body.data.contact.addressLines).toEqual([]);

    const cats = await request(app.getHttpServer()).get('/api/v1/categories').expect(200);
    expect(Array.isArray(cats.body.data)).toBe(true);
    expect(cats.body.data[0].displayOrder).toBeDefined();

    const models = await request(app.getHttpServer())
      .get('/api/v1/models?featured=true&pageSize=4')
      .expect(200);
    expect(Array.isArray(models.body.data)).toBe(true);
    expect(models.body.meta.pageSize).toBe(4);
    expect(models.body.data[0].isCustomisable).toBe(true);

    const materials = await request(app.getHttpServer())
      .get('/api/v1/materials?availability=available')
      .expect(200);
    expect(Array.isArray(materials.body.data)).toBe(true);
    expect(materials.body.data[0].variants[0].swatchHex).toBe('#8B7D6B');

    const creations = await request(app.getHttpServer()).get('/api/v1/creations').expect(200);
    expect(creations.body.data).toEqual([]);

    const testimonials = await request(app.getHttpServer()).get('/api/v1/testimonials').expect(200);
    expect(testimonials.body.data).toEqual([]);

    const visualizer = await request(app.getHttpServer()).get('/api/v1/visualizer').expect(200);
    expect(visualizer.body.data).toEqual([]);
  });

  it('validates enquiry input and returns encoded WhatsApp URL', async () => {
    await request(app.getHttpServer()).post('/api/v1/enquiries').send({}).expect(400);
    await request(app.getHttpServer())
      .post('/api/v1/enquiries')
      .send({ productPath: 'https://evil.invalid', customerMessage: 'Hi' })
      .expect(400);

    const res = await request(app.getHttpServer())
      .post('/api/v1/enquiries')
      .send({
        productId: '20000000-0000-4000-8000-000000000001',
        materialId: '30000000-0000-4000-8000-000000000001',
        materialColorId: '40000000-0000-4000-8000-000000000001',
        productPath: '/sofas/dev-example-modular-l-shape',
        customerMessage: 'Need custom width & soft cushions',
      })
      .expect(201);

    expect(res.body.data.enquiryId).toBeDefined();
    expect(res.body.data.whatsappUrl).toMatch(/^https:\/\/wa\.me\/910000000000\?text=/);
    expect(res.body.data.whatsappUrl).toContain('%26');
    expect(res.body.data.previewMessage).toContain('DEV-L-001');
  });

  it('enforces AuthGuard & RolesGuard strictly on admin routes', async () => {
    const unauth = await request(app.getHttpServer()).get('/api/v1/admin/enquiries').expect(401);
    expect(unauth.body.error.code).toBe('UNAUTHENTICATED');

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
    expect(admin.body.data.length).toBe(1);

    // Unconsented testimonial publish rejected
    await request(app.getHttpServer())
      .post('/api/v1/admin/testimonials')
      .set('Authorization', 'Bearer admin-token')
      .send({ quote: 'Unconsented review', verifiedConsent: false, status: 'published' })
      .expect(400);

    // Unsafe SVG upload rejected
    await request(app.getHttpServer())
      .post('/api/v1/admin/uploads/plan')
      .set('Authorization', 'Bearer admin-token')
      .send({
        bucket: 'product-images',
        entityId: '20000000-0000-4000-8000-000000000001',
        filename: 'evil.svg',
        mimeType: 'image/svg+xml',
        fileSizeBytes: 500,
      })
      .expect(400);
  });
});
