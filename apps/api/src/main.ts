import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import * as express from 'express';
import * as path from 'path';

import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Serve uploads statically for local development
  app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

  // Security Headers
  app.use(
    helmet({
      contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
    }),
  );

  // CORS (strict allowlist in production; localhost allowed in development)
  const allowedOrigins = (
    process.env.ALLOWED_ORIGINS ||
    'https://www.erasmusmobility.com,https://erasmusmobility.com'
  )
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);

  if (process.env.FRONTEND_URL) {
    allowedOrigins.push(process.env.FRONTEND_URL.trim().replace(/\/$/, ''));
  }

  app.enableCors({
    origin: (origin, callback) => {
      // Allow server-to-server / curl / healthcheck requests without Origin header
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, '');
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      if (
        process.env.NODE_ENV !== 'production' &&
        (normalized.startsWith('http://localhost:') || normalized.startsWith('http://127.0.0.1:'))
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS origin not allowed: ${origin}`), false);
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Global Prefix: /api/v1
  app.setGlobalPrefix('api/v1');

  // Global Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Global Exception Filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // OpenAPI / Swagger Documentation (disabled in production unless explicitly opted in)
  const enableSwagger =
    process.env.NODE_ENV !== 'production' || process.env.ENABLE_SWAGGER === 'true';

  if (enableSwagger) {
    const config = new DocumentBuilder()
      .setTitle('ErasmusMobility API')
      .setDescription(
        'Erasmus Mobility Management as a Service (EMaaS) REST API (/api/v1). Multi-tenant, OIDC/OAuth2 & RBAC enabled.',
      )
      .setVersion('1.0.0')
      .addTag('Health & Diagnostics')
      .addTag('Organisations (Tenants)')
      .addTag('Members & Invitations')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document, {
      customSiteTitle: 'ErasmusMobility API Docs',
    });
  }

  const port = process.env.PORT || 3001;
  await app.listen(port, '0.0.0.0');

  logger.log(`🚀 ErasmusMobility API is running on: http://localhost:${port}/api/v1`);
  if (enableSwagger) {
    logger.log(`📚 Swagger Documentation is available at: http://localhost:${port}/api/docs`);
  }
}

bootstrap();
