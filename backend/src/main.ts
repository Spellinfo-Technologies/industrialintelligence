import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { Logger } from 'nestjs-pino';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  // Use Pino logger for all NestJS logs
  app.useLogger(app.get(Logger));

  // Security headers via Helmet
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "fonts.googleapis.com"],
        fontSrc: ["'self'", "fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:"],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'", process.env.CORS_ORIGIN || 'http://localhost:8080'],
      },
    },
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
      preload: true,
    },
    frameguard: { action: 'deny' },
    noSniff: true,
    xssFilter: true,
  }));

  // CORS for React frontend - allow multiple origins
  const allowedOrigins = [
    'http://localhost:8080',
    'http://localhost:5173',
    'https://www.industrialintelligence.in',
    'https://industrialintelligence.in',
    process.env.CORS_ORIGIN,
  ].filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  // Global API prefix
  app.setGlobalPrefix('api');

  // Global validation pipe with security settings
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,           // Strip unknown properties
      forbidNonWhitelisted: true, // Reject requests with unknown properties
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      disableErrorMessages: process.env.NODE_ENV === 'production', // Hide error details in production
    }),
  );

  // Swagger API documentation - always enabled for API transparency
  {
    const config = new DocumentBuilder()
      .setTitle('Industrial Intelligence API')
      .setDescription('Multi-tenant SaaS API for Industrial Management')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('auth', 'Authentication endpoints')
      .addTag('dashboard', 'Real-time dashboard')
      .addTag('batch', 'Production batches')
      .addTag('machines', 'Machine OEE')
      .addTag('qc', 'Quality Control')
      .addTag('staff', 'Staff management')
      .addTag('crm', 'Customer Relationship Management')
      .addTag('finance', 'Finance & Invoicing')
      .addTag('proforma', 'Proforma Invoices')
      .addTag('health', 'Health check endpoints')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document);
  }

  const port = process.env.PORT || 3000;
  await app.listen(port);

  const logger = app.get(Logger);
  logger.log(`🚀 Industrial Intelligence API running on port ${port}`);
  logger.log(`🔒 Security: Helmet headers, rate limiting, JWT auth`);
  logger.log(`📚 Swagger docs available at /docs`);
}

bootstrap();


