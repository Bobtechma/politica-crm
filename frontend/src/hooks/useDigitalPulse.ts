import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../services/api';

interface TrendMetric {
  name: string;
  interest: number;
  sentiment: number;
  change: number;
  timestamp: string;
}

export const useDigitalPulse = (candidateNames: string[], interval = 5000) => {
  const [pulses, setPulses] = useState<Record<string, TrendMetric>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchPulses = useCallback(async () => {
    if (candidateNames.length === 0) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const names = candidateNames.join(',');
      const response = await api.get<{ data: TrendMetric[] }>(`/trends/pulse?candidates=${encodeURIComponent(names)}`, {
        signal: controller.signal
      });

      if (response.success && response.data) {
        const newPulses: Record<string, TrendMetric> = {};
        response.data.data.forEach((p) => {
          newPulses[p.name] = p;
        });
        setPulses(prev => ({ ...prev, ...newPulses }));
        setError(null);
      } else {
        throw new Error('API Response Unsuccessful');
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      console.error('Erro ao buscar pulsos digitais:', err);
      setError('Não foi possível carregar os dados reais de monitoramento.');
    } finally {
      setLoading(false);
    }
  }, [candidateNames]);

  useEffect(() => {
    fetchPulses();
    intervalRef.current = setInterval(fetchPulses, interval);

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchPulses, interval]);

  const refetch = useCallback(() => {
    fetchPulses();
  }, [fetchPulses]);

  return { pulses, loading, error, refetch };
};
