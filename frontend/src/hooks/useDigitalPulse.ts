import { useState, useEffect, useCallback } from 'react';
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

  const fetchPulses = useCallback(async () => {
    if (candidateNames.length === 0) return;

    try {
      const names = candidateNames.join(',');
      const response = await api.get<{ data: TrendMetric[] }>(`/trends/pulse?candidates=${encodeURIComponent(names)}`);
      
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
    } catch (err) {
      console.error('Erro ao buscar pulsos digitais:', err);
      setError('Não foi possível carregar os dados reais de monitoramento.');
    } finally {
      setLoading(false);
    }
  }, [candidateNames]);

  useEffect(() => {
    fetchPulses();
    const timer = setInterval(fetchPulses, interval);
    return () => clearInterval(timer);
  }, [fetchPulses, interval]);

  return { pulses, loading, error };
};
