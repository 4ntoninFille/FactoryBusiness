import { DBOS } from '@dbos-inc/dbos-sdk';
import {
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.js';
import { exampleWorkflow, type ExampleInput } from './example.workflow.js';

/** Branche DBOS (workflows durables sur PostgreSQL) au cycle de vie de Nest. */
@Injectable()
export class DbosService implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(DbosService.name);

  constructor(private readonly config: ConfigService<Env, true>) {}

  async onApplicationBootstrap(): Promise<void> {
    DBOS.setConfig({
      name: 'factory',
      systemDatabaseUrl: this.config.get('DBOS_SYSTEM_DATABASE_URL', { infer: true }),
    });
    await DBOS.launch();
    this.logger.log('DBOS lancé');
  }

  async onApplicationShutdown(): Promise<void> {
    await DBOS.shutdown();
  }

  async startExample(input: ExampleInput): Promise<string> {
    const handle = await DBOS.startWorkflow(exampleWorkflow)(input);
    return handle.workflowID;
  }
}
