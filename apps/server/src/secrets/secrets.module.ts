import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.js';
import { LocalMasterKeyProvider, MASTER_KEY_PROVIDER } from './master-key.provider.js';
import { SecretsService } from './secrets.service.js';

@Global()
@Module({
  providers: [
    {
      provide: MASTER_KEY_PROVIDER,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) =>
        new LocalMasterKeyProvider({
          key: config.get('FACTORY_MASTER_KEY', { infer: true }),
          keyFile: config.get('FACTORY_MASTER_KEY_FILE', { infer: true }),
          version: config.get('FACTORY_MASTER_KEY_VERSION', { infer: true }),
        }),
    },
    SecretsService,
  ],
  exports: [SecretsService],
})
export class SecretsModule {}
