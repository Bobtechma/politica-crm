import { Request, Response } from 'express';
import { aiOrchestrator } from '../services/aiOrchestrator.js';
import { cacheService } from '../services/cacheService.js';
import { logger } from '../utils/logger.js';

interface HealthCheckResult {
  status: 'ok' | 'degraded' | 'error';
  provider?: string;
  latencyMs?: number;
  error?: string;
  timestamp: string;
}

interface MetricsSummary {
  totalRequests: number;
  successRate: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  providerBreakdown: Record<string, { requests: number; successes: number; failures: number; avgLatencyMs: number }>;
  cacheHitRate: number;
}

class HealthController {
  private metrics: {
    totalRequests: number;
    successes: number;
    failures: number;
    latencies: number[];
    providerStats: Record<string, { requests: number; successes: number; failures: number; latencies: number[] }>;
  } = {
    totalRequests: 0,
    successes: 0,
    failures: 0,
    latencies: [],
    providerStats: {}
  };

  private readonly MAX_LATENCIES = 1000;

  recordRequest(result: { success: boolean; provider: string; latencyMs: number }) {
    this.metrics.totalRequests++;
    if (result.success) {
      this.metrics.successes++;
    } else {
      this.metrics.failures++;
    }

    this.metrics.latencies.push(result.latencyMs);
    if (this.metrics.latencies.length > this.MAX_LATENCIES) {
      this.metrics.latencies = this.metrics.latencies.slice(-this.MAX_LATENCIES);
    }

    if (!this.metrics.providerStats[result.provider]) {
      this.metrics.providerStats[result.provider] = {
        requests: 0,
        successes: 0,
        failures: 0,
        latencies: []
      };
    }

    const providerStat = this.metrics.providerStats[result.provider];
    providerStat.requests++;
    if (result.success) {
      providerStat.successes++;
    } else {
      providerStat.failures++;
    }
    providerStat.latencies.push(result.latencyMs);
    if (providerStat.latencies.length > this.MAX_LATENCIES) {
      providerStat.latencies = providerStat.latencies.slice(-this.MAX_LATENCIES);
    }
  }

  async checkIAHealth(): Promise<HealthCheckResult> {
    const startTime = Date.now();
    try {
      const result = await aiOrchestrator.ask('Responda apenas: OK', 0.1);
      const latencyMs = Date.now() - startTime;

      this.recordRequest({
        success: result.success,
        provider: result.provider,
        latencyMs
      });

      return {
        status: result.success ? 'ok' : 'degraded',
        provider: result.provider,
        latencyMs,
        error: result.error || undefined,
        timestamp: new Date().toISOString()
      };
    } catch (error: any) {
      const latencyMs = Date.now() - startTime;
      this.recordRequest({
        success: false,
        provider: 'unknown',
        latencyMs
      });

      return {
        status: 'error',
        latencyMs,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async checkTavilyHealth(): Promise<HealthCheckResult> {
    const startTime = Date.now();
    try {
      const TAVILY_API_KEY = process.env.TAVILY_API_KEY;
      if (!TAVILY_API_KEY) {
        return {
          status: 'error',
          error: 'TAVILY_API_KEY não configurada',
          timestamp: new Date().toISOString()
        };
      }

      const axios = (await import('axios')).default;
      const response = await axios.post('https://api.tavily.com/search', {
        api_key: TAVILY_API_KEY,
        query: 'test',
        search_depth: 'basic',
        max_results: 1
      }, { timeout: 10000 });

      const latencyMs = Date.now() - startTime;

      return {
        status: response.data?.results ? 'ok' : 'degraded',
        provider: 'tavily',
        latencyMs,
        timestamp: new Date().toISOString()
      };
    } catch (error: any) {
      const latencyMs = Date.now() - startTime;
      return {
        status: 'error',
        provider: 'tavily',
        latencyMs,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  getMetrics(): MetricsSummary {
    const latencies = this.metrics.latencies;
    const sortedLatencies = [...latencies].sort((a, b) => a - b);
    const p95Index = Math.floor(sortedLatencies.length * 0.95);

    const providerBreakdown: Record<string, { requests: number; successes: number; failures: number; avgLatencyMs: number }> = {};

    for (const [provider, stats] of Object.entries(this.metrics.providerStats)) {
      const avgLatency = stats.latencies.length > 0
        ? stats.latencies.reduce((a, b) => a + b, 0) / stats.latencies.length
        : 0;

      providerBreakdown[provider] = {
        requests: stats.requests,
        successes: stats.successes,
        failures: stats.failures,
        avgLatencyMs: Math.round(avgLatency)
      };
    }

    const cacheStats = cacheService.getStats();
    const cacheTotal = this.metrics.totalRequests || 1;
    const estimatedCacheHits = cacheStats.size;
    const cacheHitRate = Math.min((estimatedCacheHits / cacheTotal) * 100, 100);

    return {
      totalRequests: this.metrics.totalRequests,
      successRate: this.metrics.totalRequests > 0 ? (this.metrics.successes / this.metrics.totalRequests) * 100 : 0,
      avgLatencyMs: latencies.length > 0 ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) : 0,
      p95LatencyMs: sortedLatencies.length > 0 ? Math.round(sortedLatencies[p95Index] || 0) : 0,
      providerBreakdown,
      cacheHitRate: Math.round(cacheHitRate)
    };
  }

  resetMetrics() {
    this.metrics = {
      totalRequests: 0,
      successes: 0,
      failures: 0,
      latencies: [],
      providerStats: {}
    };
  }
}

export const healthController = new HealthController();
