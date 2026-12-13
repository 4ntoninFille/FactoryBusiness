import Docker from 'dockerode';
import {
  siteContainerName,
  type ContainerHealth,
  type ContainerRuntime,
  type SiteContainer,
  type SiteContainerSpec,
} from './container-runtime.port.js';

export interface DockerRuntimeConfig {
  /** Socket local par défaut ; un hôte distant (VPS) est possible via host/port. */
  socketPath?: string;
  host?: string;
  port?: number;
}

const LABEL_PREFIX = 'factory';

export class DockerContainerRuntime implements ContainerRuntime {
  readonly id = 'docker';
  private readonly docker: Docker;

  constructor(config: DockerRuntimeConfig = {}) {
    this.docker = new Docker(
      config.host
        ? { host: config.host, port: config.port }
        : { socketPath: config.socketPath ?? '/var/run/docker.sock' },
    );
  }

  async run(spec: SiteContainerSpec): Promise<SiteContainer> {
    const name = siteContainerName(spec.workspaceId, spec.businessId);
    const existing = await this.inspect(name);
    if (existing) await this.remove(name);

    const container = await this.docker.createContainer({
      name,
      Image: spec.image,
      Env: Object.entries(spec.env ?? {}).map(([k, v]) => `${k}=${v}`),
      ExposedPorts: { [`${spec.internalPort}/tcp`]: {} },
      Labels: {
        [`${LABEL_PREFIX}.workspace`]: spec.workspaceId,
        [`${LABEL_PREFIX}.business`]: spec.businessId,
        [`${LABEL_PREFIX}.port`]: String(spec.internalPort),
      },
      HostConfig: {
        NetworkMode: spec.network,
        RestartPolicy: { Name: 'unless-stopped' },
        Memory: spec.memoryMb ? spec.memoryMb * 1024 * 1024 : undefined,
        NanoCpus: spec.cpus ? Math.round(spec.cpus * 1e9) : undefined,
        ReadonlyRootfs: false,
        SecurityOpt: ['no-new-privileges:true'],
      },
    });
    await container.start();
    const started = await this.inspect(name);
    if (!started) throw new Error(`Conteneur ${name} introuvable après démarrage`);
    return started;
  }

  async inspect(name: string): Promise<SiteContainer | null> {
    try {
      const info = await this.docker.getContainer(name).inspect();
      const port = info.Config.Labels?.[`${LABEL_PREFIX}.port`] ?? '80';
      const health = (info.State.Health?.Status ?? 'none') as ContainerHealth;
      return {
        id: info.Id,
        name,
        running: info.State.Running,
        health,
        upstream: `${name}:${port}`,
      };
    } catch (error) {
      if ((error as { statusCode?: number }).statusCode === 404) return null;
      throw error;
    }
  }

  async stop(name: string): Promise<void> {
    await this.docker.getContainer(name).stop();
  }

  async remove(name: string): Promise<void> {
    await this.docker.getContainer(name).remove({ force: true });
  }
}
