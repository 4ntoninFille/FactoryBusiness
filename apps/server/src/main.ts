import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module.js';
import type { Env } from './config/env.js';

async function bootstrap() {
  // Better Auth lit le corps brut de ses routes ; le module réactive le parseur pour les autres.
  const app = await NestFactory.create(AppModule, { bodyParser: false, bufferLogs: true });
  app.useLogger(app.get(Logger));
  app.enableShutdownHooks();
  // Toute l'API vit sous /api (Better Auth sous /api/auth) : le dashboard la sert en même origine.
  app.setGlobalPrefix('api');

  const config = app.get<ConfigService<Env, true>>(ConfigService);
  app.enableCors({ origin: config.get('DASHBOARD_URL', { infer: true }), credentials: true });
  await app.listen(config.get('PORT', { infer: true }));
}

void bootstrap();
