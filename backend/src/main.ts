import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { loadBackendEnv } from './config/env';

async function bootstrap() {
  const env = loadBackendEnv();
  const app = await NestFactory.create(AppModule, { bufferLogs: false });

  // Catch malformed percent-encoding or URLs cleanly with 400 JSON instead of crashing / 500.
  app.use((req: Request, res: Response, next: NextFunction) => {
    try {
      decodeURIComponent(req.path);
      next();
    } catch {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Malformed URL encoding',
          requestId: randomUUID(),
        },
      });
    }
  });

  app.setGlobalPrefix('api');
  app.use(helmet({ contentSecurityPolicy: !env.enableSwagger }));
  app.enableCors({
    origin: env.corsAllowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  if (env.enableSwagger) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Sri Kumaran Furn and Sofas API')
      .setDescription('NestJS REST API aligned with frontend/src/types/api.ts and Supabase RLS.')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  await app.listen(env.port);
}

bootstrap();
