import { Octokit } from '@octokit/rest';
import type {
  CreatePullRequestInput,
  CreateRepositoryInput,
  GitProvider,
  PullRequest,
  Repository,
} from './git.port.js';

export interface GitHubConfig {
  /** Token (PAT ou installation d'App) déchiffré au moment de l'appel. */
  token: string;
  /** Organisation GitHub dédiée aux boutiques du workspace. */
  org: string;
  baseUrl?: string;
}

interface GitHubRepoLike {
  owner: { login: string };
  name: string;
  full_name: string;
  html_url: string;
  clone_url: string;
  default_branch: string;
}

interface GitHubPullLike {
  number: number;
  html_url: string;
  state: string;
  merged?: boolean | null;
  merged_at?: string | null;
}

const toRepository = (r: GitHubRepoLike): Repository => ({
  owner: r.owner.login,
  name: r.name,
  fullName: r.full_name,
  url: r.html_url,
  cloneUrl: r.clone_url,
  defaultBranch: r.default_branch,
});

const toPullRequest = (p: GitHubPullLike): PullRequest => ({
  number: p.number,
  url: p.html_url,
  state: p.state === 'open' ? 'open' : 'closed',
  merged: Boolean(p.merged ?? p.merged_at),
});

export class GitHubProvider implements GitProvider {
  readonly id = 'github';
  private readonly octokit: Octokit;

  constructor(private readonly config: GitHubConfig) {
    this.octokit = new Octokit({ auth: config.token, baseUrl: config.baseUrl });
  }

  async createRepository(input: CreateRepositoryInput): Promise<Repository> {
    const { data } = await this.octokit.repos.createInOrg({
      org: this.config.org,
      name: input.name,
      description: input.description,
      private: input.private ?? true,
      auto_init: true,
    });
    return toRepository(data);
  }

  async getRepository(name: string): Promise<Repository | null> {
    try {
      const { data } = await this.octokit.repos.get({ owner: this.config.org, repo: name });
      return toRepository(data);
    } catch (error) {
      if ((error as { status?: number }).status === 404) return null;
      throw error;
    }
  }

  async createPullRequest(input: CreatePullRequestInput): Promise<PullRequest> {
    const base = input.base ?? (await this.getRepository(input.repo))?.defaultBranch ?? 'main';
    const { data } = await this.octokit.pulls.create({
      owner: this.config.org,
      repo: input.repo,
      title: input.title,
      body: input.body,
      head: input.head,
      base,
    });
    return toPullRequest(data);
  }

  async getPullRequest(repo: string, number: number): Promise<PullRequest> {
    const { data } = await this.octokit.pulls.get({
      owner: this.config.org,
      repo,
      pull_number: number,
    });
    return toPullRequest(data);
  }
}
