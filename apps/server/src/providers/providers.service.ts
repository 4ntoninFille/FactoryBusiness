import {
  CaddyReverseProxy,
  DockerContainerRuntime,
  GitHubProvider,
  S3ObjectStorage,
  VercelAiLlmProvider,
  type ContainerRuntime,
  type GitProvider,
  type LlmProvider,
  type ObjectStorage,
  type ReverseProxy,
} from '@factory/adapters';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { SecretsService } from '../secrets/secrets.service.js';

type Capability = 'llm' | 'git' | 'storage' | 'containers' | 'proxy';
type Config = Record<string, unknown>;

const str = (config: Config, key: string, fallback?: string): string => {
  const value = config[key] ?? fallback;
  if (typeof value !== 'string' || !value) throw new BadRequestException(`config.${key} manquant`);
  return value;
};

/**
 * Résout, pour un workspace, l'adaptateur choisi pour chaque capacité.
 * Le choix vient de `ProviderSetting` (en base, par workspace) et les identifiants de
 * `SecretsService` : rien n'est codé en dur, rien ne vient d'un .env global.
 */
@Injectable()
export class ProvidersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly secrets: SecretsService,
  ) {}

  async llm(workspaceId: string): Promise<LlmProvider> {
    const { adapter, config } = await this.setting(workspaceId, 'llm');
    switch (adapter) {
      case 'anthropic':
      case 'openai':
        return new VercelAiLlmProvider({
          vendor: adapter,
          apiKey: await this.secrets.reveal(workspaceId, `llm.${adapter}.apiKey`),
          defaultModel: str(config, 'defaultModel'),
        });
      default:
        throw new BadRequestException(`Adaptateur LLM inconnu : ${adapter}`);
    }
  }

  async git(workspaceId: string): Promise<GitProvider> {
    const { adapter, config } = await this.setting(workspaceId, 'git');
    if (adapter !== 'github') throw new BadRequestException(`Adaptateur Git inconnu : ${adapter}`);
    return new GitHubProvider({
      token: await this.secrets.reveal(workspaceId, 'git.github.token'),
      org: str(config, 'org'),
    });
  }

  async storage(workspaceId: string): Promise<ObjectStorage> {
    const { adapter, config } = await this.setting(workspaceId, 'storage');
    if (adapter !== 's3') throw new BadRequestException(`Adaptateur Storage inconnu : ${adapter}`);
    return new S3ObjectStorage({
      endpoint: str(config, 'endpoint'),
      region: str(config, 'region', 'garage'),
      bucket: str(config, 'bucket'),
      accessKeyId: await this.secrets.reveal(workspaceId, 'storage.s3.accessKeyId'),
      secretAccessKey: await this.secrets.reveal(workspaceId, 'storage.s3.secretAccessKey'),
    });
  }

  async containers(workspaceId: string): Promise<ContainerRuntime> {
    const { adapter, config } = await this.setting(workspaceId, 'containers');
    if (adapter !== 'docker')
      throw new BadRequestException(`Adaptateur conteneurs inconnu : ${adapter}`);
    return new DockerContainerRuntime({
      socketPath: typeof config.socketPath === 'string' ? config.socketPath : undefined,
    });
  }

  async proxy(workspaceId: string): Promise<ReverseProxy> {
    const { adapter, config } = await this.setting(workspaceId, 'proxy');
    if (adapter !== 'caddy') throw new BadRequestException(`Adaptateur proxy inconnu : ${adapter}`);
    return new CaddyReverseProxy({ adminUrl: str(config, 'adminUrl') });
  }

  private async setting(workspaceId: string, capability: Capability) {
    const setting = await this.prisma.providerSetting.findUnique({
      where: { workspaceId_capability: { workspaceId, capability } },
    });
    if (!setting) {
      throw new BadRequestException(
        `Aucun fournisseur "${capability}" configuré pour ce workspace`,
      );
    }
    return { adapter: setting.adapter, config: (setting.config ?? {}) as Config };
  }
}
