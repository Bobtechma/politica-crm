import axios from 'axios';
import dotenv from 'dotenv';
import { z } from 'zod';
import { logger } from '../utils/logger.js';
import { healthController } from '../utils/healthController.js';

dotenv.config();

interface AIProviderConfig {
  name: string;
  timeout: number;
}

interface AIResponse<T = any> {
  success: boolean;
  data: T | null;
  error: string | null;
  provider: string;
  latencyMs: number;
  attempt: number;
}

const DEFAULT_TIMEOUT = 30000;
const MAX_RETRIES = 3;
const RETRY_DELAYS = [1000, 2000, 4000];

class AIOrchestrator {
  private providers: AIProviderConfig[] = [];
  private mistralKey: string | undefined;
  private geminiKey: string | undefined;

  constructor() {
    this.mistralKey = process.env.MISTRAL_API_KEY;
    this.geminiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY;

    if (this.mistralKey) {
      this.providers.push({ name: 'mistral', timeout: DEFAULT_TIMEOUT });
    }
    if (this.geminiKey) {
      this.providers.push({ name: 'gemini', timeout: DEFAULT_TIMEOUT });
    }
  }

  get availableProviders(): string[] {
    return this.providers.map(p => p.name);
  }

  async ask(prompt: string, temperature: number = 0.1, preferredProvider?: string): Promise<AIResponse<string>> {
    const providers = this.buildProviderChain(preferredProvider);

    for (let i = 0; i < providers.length; i++) {
      const provider = providers[i];
      const result = await this.attemptWithRetry(provider, prompt, temperature, i + 1);

      if (result.success) {
        healthController.recordRequest({
          success: true,
          provider: result.provider,
          latencyMs: result.latencyMs
        });
        return result;
      }

      logger.warn(`AI provider ${provider.name} failed`, {
        attempt: result.attempt,
        error: result.error,
        latencyMs: result.latencyMs
      });
    }

    const fallback = this.safeFallback(prompt, temperature);
    healthController.recordRequest({
      success: fallback.success,
      provider: fallback.provider,
      latencyMs: fallback.latencyMs
    });
    return fallback;
  }

  async askStructured<T>(
    prompt: string,
    schema: z.ZodSchema<T>,
    temperature: number = 0.1,
    preferredProvider?: string
  ): Promise<AIResponse<T>> {
    const raw = await this.ask(prompt, temperature, preferredProvider);

    if (!raw.success || !raw.data) {
      return {
        success: false,
        data: null,
        error: raw.error || 'IA retornou resposta vazia',
        provider: raw.provider,
        latencyMs: raw.latencyMs,
        attempt: raw.attempt
      };
    }

    try {
      const parsed = schema.parse(JSON.parse(this.extractJson(raw.data)));
      return {
        success: true,
        data: parsed,
        error: null,
        provider: raw.provider,
        latencyMs: raw.latencyMs,
        attempt: raw.attempt
      };
    } catch (parseError: any) {
      logger.error('AI structured parse failed', {
        error: parseError.message,
        rawPreview: raw.data.substring(0, 500)
      });

      healthController.recordRequest({
        success: false,
        provider: raw.provider,
        latencyMs: raw.latencyMs
      });

      return {
        success: false,
        data: null,
        error: `Falha ao validar estrutura da resposta: ${parseError.message}`,
        provider: raw.provider,
        latencyMs: raw.latencyMs,
        attempt: raw.attempt
      };
    }
  }

  private buildProviderChain(preferred?: string): AIProviderConfig[] {
    if (preferred && this.providers.some(p => p.name === preferred)) {
      return this.providers.filter(p => p.name !== preferred).concat({ name: preferred, timeout: DEFAULT_TIMEOUT });
    }
    return [...this.providers];
  }

  private async attemptWithRetry(
    provider: AIProviderConfig,
    prompt: string,
    temperature: number,
    attemptNumber: number
  ): Promise<AIResponse<string>> {
    const startTime = Date.now();

    for (let retry = 0; retry < MAX_RETRIES; retry++) {
      try {
        const data = await this.callProvider(provider.name, prompt, temperature, provider.timeout);
        const latencyMs = Date.now() - startTime;

        return {
          success: true,
          data,
          error: null,
          provider: provider.name,
          latencyMs,
          attempt: attemptNumber
        };
      } catch (error: any) {
        const latencyMs = Date.now() - startTime;
        const isLastRetry = retry === MAX_RETRIES - 1;

        logger.warn(`AI provider ${provider.name} attempt ${retry + 1} failed`, {
          error: error.message,
          status: error.response?.status,
          latencyMs
        });

        if (isLastRetry) {
          return {
            success: false,
            data: null,
            error: error.message,
            provider: provider.name,
            latencyMs,
            attempt: attemptNumber
          };
        }

        await this.delay(RETRY_DELAYS[retry]);
      }
    }

    return {
      success: false,
      data: null,
      error: 'Max retries exceeded',
      provider: provider.name,
      latencyMs: Date.now() - startTime,
      attempt: attemptNumber
    };
  }

  private async callProvider(provider: string, prompt: string, temperature: number, timeout: number): Promise<string> {
    switch (provider) {
      case 'mistral':
        return this.callMistral(prompt, temperature, timeout);
      case 'gemini':
        return this.callGemini(prompt, temperature, timeout);
      default:
        throw new Error(`Provider desconhecido: ${provider}`);
    }
  }

  private async callMistral(prompt: string, temperature: number, timeout: number): Promise<string> {
    if (!this.mistralKey) {
      throw new Error('MISTRAL_API_KEY não configurada');
    }

    const response = await axios.post(
      'https://api.mistral.ai/v1/chat/completions',
      {
        model: 'mistral-small-latest',
        messages: [{ role: 'user', content: prompt }],
        temperature
      },
      {
        headers: {
          'Authorization': `Bearer ${this.mistralKey}`,
          'Content-Type': 'application/json'
        },
        timeout
      }
    );

    const text = response.data.choices?.[0]?.message?.content;
    if (!text) {
      throw new Error('Resposta vazia da API Mistral');
    }

    return text;
  }

  private async callGemini(prompt: string, temperature: number, timeout: number): Promise<string> {
    if (!this.geminiKey) {
      throw new Error('GOOGLE_GENERATIVE_AI_API_KEY não configurada');
    }

    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(this.geminiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const result = await Promise.race([
      model.generateContent(prompt),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout na chamada Gemini')), timeout))
    ]);

    const text = (result as any).response.text();
    if (!text) {
      throw new Error('Resposta vazia da API Gemini');
    }

    return text;
  }

  public extractJson(text: string): string {
    let cleaned = text.trim();

    if (cleaned.includes('```')) {
      const match = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (match) {
        cleaned = match[1];
      }
    }

    const firstBracket = cleaned.indexOf('[');
    const lastBracket = cleaned.lastIndexOf(']');
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');

    if (firstBracket !== -1 && lastBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) {
      return cleaned.substring(firstBracket, lastBracket + 1);
    }
    if (firstBrace !== -1 && lastBrace !== -1) {
      return cleaned.substring(firstBrace, lastBrace + 1);
    }

    return cleaned;
  }

  private safeFallback(prompt: string, temperature: number): AIResponse<string> {
    const fallbackMessage = 'Erro: Sistema de IA temporariamente indisponível. Nenhum provedor de IA configurado ou acessível no momento.';

    logger.error('All AI providers failed', { promptPreview: prompt.substring(0, 200) });

    return {
      success: false,
      data: null,
      error: fallbackMessage,
      provider: 'fallback',
      latencyMs: 0,
      attempt: 0
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const aiOrchestrator = new AIOrchestrator();
export type { AIResponse };
