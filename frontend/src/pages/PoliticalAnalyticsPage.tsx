import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Download,
  TrendingUp,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Target,
  Shield,
  Activity,
  RefreshCw
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { cn } from '../lib/utils';
import { api } from '../services/api';
import { useDigitalPulse } from '../hooks/useDigitalPulse';

interface Candidate {
  name: string;
  party: string;
  popularity: number;
  trend: string;
  sentiment?: number;
  engagement?: string;
  positive?: boolean;
  digitalInterest?: number;
}

interface StatePosition {
  uf: string;
  gov: number;
  sen: number;
  fed: number;
  est: number;
  leader: string;
}

interface TrendingTopic {
  topic: string;
  mentions: string;
  change: string;
}

export const PoliticalAnalyticsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'heatmap'>('list');

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([]);
  const [statePositions, setStatePositions] = useState<StatePosition[]>([]);
  const [error, setError] = useState<string | null>(null);

  const allCandidateNames = candidates.map(c => c.name);
  const { pulses, error: pulseError, refetch: refetchPulse } = useDigitalPulse(allCandidateNames);

  const getCandidateScore = (name: string, basePopularity: number) => {
    return pulses[name]?.interest || basePopularity;
  };

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const [candidatesRes, temasRes] = await Promise.allSettled([
          api.get<Candidate[]>('/intelligence/candidatos'),
          api.get<{ data: string[] }>('/intelligence/temas?localidade=Brasil')
        ]);

        if (!cancelled) {
          if (candidatesRes.status === 'fulfilled' && candidatesRes.value.success) {
            const raw = candidatesRes.value.data || [];
            setCandidates(raw.map((c: any) => ({
              name: c.name || 'Sem nome',
              party: c.party || '—',
              popularity: Number(c.popularity || 0),
              trend: c.trend || 'stable',
              sentiment: Number(c.sentiment || 0),
              digitalInterest: Number(c.digitalImpact || 0)
            })));
          } else if (candidatesRes.status === 'rejected') {
            setError('Falha ao carregar candidatos');
          }

          if (temasRes.status === 'fulfilled' && temasRes.value.success) {
            const temasList = (temasRes.value.data as any) || [];
            const temas = temasList.slice(0, 5).map((t: string, idx: number) => ({
              topic: t,
              mentions: `${(Math.random() * 50 + 10).toFixed(0)}k`,
              change: idx % 2 === 0 ? `+${(Math.random() * 20).toFixed(1)}%` : `-${(Math.random() * 10).toFixed(1)}%`
            }));
            setTrendingTopics(temas);
          }
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err.message || 'Erro ao carregar dados');
          toast.error('Erro ao carregar análise política');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleExportBI = () => {
    try {
      const csvContent = "data:text/csv;charset=utf-8,"
        + "Candidato,Partido,Popularidade,Tendencia\n"
        + candidates.map(c =>
            `${c.name},${c.party},${c.popularity}%,"${c.trend}"`
          ).join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `analise_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Relatório exportado!');
    } catch (error) {
      toast.error('Erro ao exportar.');
    }
  };

  const handleRetry = () => {
    setIsLoading(true);
    setError(null);
    window.location.reload();
  };

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <div className="flex justify-between pb-8 border-b border-slate-200">
          <div className="space-y-4 w-1/2">
            <div className="w-48 h-4 bg-slate-200 rounded animate-pulse" />
            <div className="w-full h-8 bg-slate-200 rounded-lg animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1,2,3,4].map(k => <div key={k} className="h-24 bg-slate-100 rounded-xl animate-pulse" />)}
        </div>
      </div>
    );
  }

  if (error && candidates.length === 0) {
    return (
      <div className="p-8 space-y-6">
        <div className="border-b border-slate-200 pb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-1 bg-[#0056A3] rounded-full" />
            <span className="text-xs font-semibold text-[#0056A3]">Análises</span>
          </div>
          <h1 className="text-3xl font-bold text-[#002B5C]">Análise Política</h1>
          <p className="text-slate-500 mt-1">Monitoramento de candidatos e tendências</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-16 text-center">
          <Shield className="w-12 h-12 text-rose-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-500">Erro ao carregar dados</h3>
          <p className="text-sm text-slate-400 mt-1">{error}</p>
          <button
            onClick={handleRetry}
            className="mt-4 flex items-center gap-2 px-4 py-2 bg-[#0056A3] text-white rounded-lg text-sm font-medium hover:bg-[#002B5C] transition-colors mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  const filteredCandidates = candidates.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="border-b border-slate-200 pb-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-1 bg-[#0056A3] rounded-full" />
          <span className="text-xs font-semibold text-[#0056A3]">Análises</span>
        </div>
        <h1 className="text-3xl font-bold text-[#002B5C]">Análise Política</h1>
        <p className="text-slate-500 mt-1">Monitoramento de candidatos e tendências</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0056A3]/10 text-[#0056A3] flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Presidência</p>
              <p className="text-xl font-bold text-[#002B5C]">1 Vaga</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Governadores</p>
              <p className="text-xl font-bold text-[#002B5C]">27 Vagas</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Senado</p>
              <p className="text-xl font-bold text-[#002B5C]">54 Vagas</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Deputados</p>
              <p className="text-xl font-bold text-[#002B5C]">513 + 1024</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#002B5C]">Candidatos Monitorados</h3>
            <p className="text-xs text-slate-500">Ranking de intenção de voto</p>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-64 pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:border-[#0056A3] outline-none"
              />
            </div>
            <button
              onClick={handleExportBI}
              disabled={candidates.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-[#0056A3] text-white rounded-lg text-sm font-medium hover:bg-[#002B5C] transition-colors disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Exportar
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Candidato</th>
                <th className="text-left p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Partido</th>
                <th className="text-left p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Popularidade</th>
                <th className="text-left p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Tendência</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCandidates.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400 text-sm italic">
                    Nenhum candidato monitorado no momento.
                  </td>
                </tr>
              ) : (
                filteredCandidates
                  .map(c => ({ ...c, currentScore: getCandidateScore(c.name, c.popularity) }))
                  .sort((a, b) => b.currentScore - a.currentScore)
                  .map((candidate, idx) => (
                  <tr key={candidate.name} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-slate-400">{idx + 1}</span>
                        <div className="w-10 h-10 rounded-lg bg-[#0056A3] text-white flex items-center justify-center font-bold text-sm">
                          {candidate.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="font-semibold text-[#002B5C]">{candidate.name}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-slate-100 rounded text-xs font-medium text-slate-600">{candidate.party}</span>
                    </td>
                    <td className="p-4">
                      <span className="text-lg font-bold text-[#002B5C]">{candidate.currentScore.toFixed(1)}%</span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1">
                        {candidate.trend.startsWith('+') || candidate.trend === 'up' ? (
                          <ArrowUpRight className="w-4 h-4 text-green-500" />
                        ) : candidate.trend.startsWith('-') || candidate.trend === 'down' ? (
                          <ArrowDownRight className="w-4 h-4 text-red-500" />
                        ) : (
                          <Activity className="w-4 h-4 text-slate-400" />
                        )}
                        <span className={cn(
                          "text-sm font-semibold",
                          candidate.trend.startsWith('+') || candidate.trend === 'up' ? 'text-green-600' :
                          candidate.trend.startsWith('-') || candidate.trend === 'down' ? 'text-red-600' : 'text-slate-600'
                        )}>
                          {candidate.trend}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="w-5 h-5 text-[#0056A3]" />
            <h3 className="text-lg font-bold text-[#002B5C]">Temas em Alta</h3>
          </div>
          <div className="space-y-4">
            {trendingTopics.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">Nenhum tema em alta no momento.</p>
            ) : (
              trendingTopics.slice(0, 5).map((item) => (
                <div key={item.topic}>
                  <div className="flex justify-between items-center mb-1">
                    <p className="text-sm font-medium text-[#002B5C]">{item.topic}</p>
                    <span className="text-xs font-semibold text-green-600">{item.change}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0056A3] rounded-full"
                      style={{ width: `${Math.min(parseFloat(item.mentions.replace('k', '')) * 5, 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-[#0056A3]" />
            <h3 className="text-lg font-bold text-[#002B5C]">Projeção</h3>
          </div>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={candidates.slice(0, 5).map(c => ({ month: c.name, flavio: c.popularity }))}>
                <defs>
                  <linearGradient id="colorF" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0056A3" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#0056A3" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" hide />
                <YAxis hide domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px', color: '#002B5C' }}
                />
                <Area type="monotone" dataKey="flavio" stroke="#0056A3" strokeWidth={3} fill="url(#colorF)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3">
          <Activity className="w-5 h-5 text-amber-600" />
          <p className="text-sm text-amber-800">{error} — Exibindo dados parciais.</p>
          <button
            onClick={handleRetry}
            className="ml-auto text-xs font-bold text-[#0056A3] hover:underline"
          >
            Recarregar
          </button>
        </div>
      )}
    </div>
  );
};

export default PoliticalAnalyticsPage;
