/** Port Git : hébergement des repos des boutiques (un repo par business). */
export interface CreateRepositoryInput {
  name: string;
  description?: string;
  private?: boolean;
}

export interface Repository {
  owner: string;
  name: string;
  fullName: string;
  url: string;
  cloneUrl: string;
  defaultBranch: string;
}

export interface CreatePullRequestInput {
  repo: string;
  title: string;
  body?: string;
  head: string;
  base?: string;
}

export interface PullRequest {
  number: number;
  url: string;
  state: 'open' | 'closed';
  merged: boolean;
}

export interface GitProvider {
  readonly id: string;
  createRepository(input: CreateRepositoryInput): Promise<Repository>;
  getRepository(name: string): Promise<Repository | null>;
  createPullRequest(input: CreatePullRequestInput): Promise<PullRequest>;
  getPullRequest(repo: string, number: number): Promise<PullRequest>;
}
