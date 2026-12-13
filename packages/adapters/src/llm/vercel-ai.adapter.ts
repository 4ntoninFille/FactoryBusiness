import { createAnthropic } from '@ai-sdk/anthropic';
import { createOpenAI } from '@ai-sdk/openai';
import { generateText, type LanguageModel } from 'ai';
import type { LlmGenerateRequest, LlmGenerateResult, LlmProvider } from './llm.port.js';

export type VercelAiVendor = 'anthropic' | 'openai';

export interface VercelAiLlmConfig {
  vendor: VercelAiVendor;
  /** Clé déchiffrée en mémoire par le serveur au moment de l'appel. Jamais exposée à l'IA. */
  apiKey: string;
  defaultModel: string;
  baseURL?: string;
}

/** Adaptateur LLM basé sur le Vercel AI SDK (un seul code pour Anthropic et OpenAI). */
export class VercelAiLlmProvider implements LlmProvider {
  readonly id: string;
  private readonly modelFor: (modelId: string) => LanguageModel;

  constructor(private readonly config: VercelAiLlmConfig) {
    this.id = `vercel-ai:${config.vendor}`;
    const options = { apiKey: config.apiKey, baseURL: config.baseURL };
    if (config.vendor === 'anthropic') {
      const anthropic = createAnthropic(options);
      this.modelFor = (modelId) => anthropic(modelId);
    } else {
      const openai = createOpenAI(options);
      this.modelFor = (modelId) => openai(modelId);
    }
  }

  async generateText(request: LlmGenerateRequest): Promise<LlmGenerateResult> {
    const model = request.model ?? this.config.defaultModel;
    const result = await generateText({
      model: this.modelFor(model),
      system: request.system,
      messages: request.messages.filter((m) => m.role !== 'system'),
      maxOutputTokens: request.maxOutputTokens,
      temperature: request.temperature,
    });
    return {
      text: result.text,
      provider: this.config.vendor,
      model,
      usage: {
        inputTokens: result.usage.inputTokens,
        outputTokens: result.usage.outputTokens,
      },
    };
  }
}
