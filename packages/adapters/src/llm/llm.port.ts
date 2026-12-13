/**
 * Port LLM : la factory ne parle jamais directement à un fournisseur d'IA.
 * Chaque fournisseur (Claude, ChatGPT, ...) est un adaptateur qui implémente ce contrat,
 * choisi par configuration et par workspace.
 */
export type LlmRole = 'system' | 'user' | 'assistant';

export interface LlmMessage {
  role: LlmRole;
  content: string;
}

export interface LlmGenerateRequest {
  /** Identifiant du modèle chez le fournisseur ; défaut de l'adaptateur sinon. */
  model?: string;
  system?: string;
  messages: LlmMessage[];
  maxOutputTokens?: number;
  temperature?: number;
}

export interface LlmUsage {
  inputTokens?: number;
  outputTokens?: number;
}

export interface LlmGenerateResult {
  text: string;
  provider: string;
  model: string;
  usage: LlmUsage;
}

export interface LlmProvider {
  readonly id: string;
  generateText(request: LlmGenerateRequest): Promise<LlmGenerateResult>;
}
