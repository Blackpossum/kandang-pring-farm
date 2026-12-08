import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp, setupSwagger } from './app.setup.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  setupSwagger(app);
  
  app.enableShutdownHooks(); // Close Prisma cleanly when Podman stops the container (SIGTERM).
  await app.listen(process.env.PORT ?? 3000);
}

await bootstrap();
