import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { API_KEY_HEADER } from './common/api-key.guard.js';
import { HttpExceptionFilter } from './common/http-exception.filter.js';
import { AppConfigService } from './config/app-config.service.js';

/**
 * Global behavior shared by main.ts and the e2e tests, so tests run the app
 * exactly as production does.
 */
export function configureApp(app: INestApplication): void {
  app.use(helmet()); // security headers (CSP, HSTS, nosniff, frame denial)
  app.enableCors({
    origin: app.get(AppConfigService).corsOrigins,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip properties without validation decorators
      forbidNonWhitelisted: true, // and reject the request if any were sent
      transform: true, // turn payloads into DTO class instances
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
}

/** Swagger UI at /docs; admins use it instead of an admin web app. */
export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Kandang Pring Farm API')
    .setDescription(
      'Catalog, checkout and Midtrans sandbox payments for Kandang Pring Farm.',
    )
    .setVersion('0.1.0')
    .addApiKey({ type: 'apiKey', in: 'header', name: API_KEY_HEADER }, 'admin')
    .build();
  SwaggerModule.setup('docs', app, () =>
    SwaggerModule.createDocument(app, config),
  );
}
