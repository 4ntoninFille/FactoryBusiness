import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { LoggerModule } from 'nestjs-pino';
import { createAuth } from './auth/auth.factory.js';
import { validateEnv, type Env } from './config/env.js';
import { HealthController } from './health/health.controller.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { PrismaService } from './prisma/prisma.service.js';
import { ProvidersModule } from './providers/providers.module.js';
import { SecretsModule } from './secrets/secrets.module.js';
import { WorkflowsModule } from './workflows/workflows.module.js';
import { BusinessesModule } from './businesses/businesses.module.js';
import { WorkspaceModule } from './workspace/workspace.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [new URL('../../../.env', import.meta.url).pathname],
      validate: validateEnv,
    }),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        pinoHttp: {
          level: config.get('LOG_LEVEL', { infer: true }),
          transport:
            config.get('NODE_ENV', { infer: true }) === 'development'
              ? { target: 'pino-pretty', options: { singleLine: true } }
              : undefined,
          redact: ['req.headers.authorization', 'req.headers.cookie'],
        },
      }),
    }),
    PrismaModule,
    AuthModule.forRootAsync({
      inject: [PrismaService, ConfigService],
      useFactory: (prisma: PrismaService, config: ConfigService<Env, true>) => {
        const githubId = config.get('GITHUB_CLIENT_ID', { infer: true });
        const githubSecret = config.get('GITHUB_CLIENT_SECRET', { infer: true });
        return {
          auth: createAuth(prisma, {
            baseURL: config.get('BETTER_AUTH_URL', { infer: true }),
            secret: config.get('BETTER_AUTH_SECRET', { infer: true }),
            dashboardUrl: config.get('DASHBOARD_URL', { infer: true }),
            github:
              githubId && githubSecret
                ? { clientId: githubId, clientSecret: githubSecret }
                : undefined,
          }),
        };
      },
    }),
    SecretsModule,
    ProvidersModule,
    WorkflowsModule,
    WorkspaceModule,
    BusinessesModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
