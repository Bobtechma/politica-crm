import { Calendar, ArrowUpRight, ArrowDownRight, Users, TrendingUp, Search, Activity, Target, Shield, Map, DollarSign, Brain, Sparkles, Presentation, Instagram, Heart, MessageCircle, Eye, BarChart2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '@/services/api'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import ConcentracaoMap from '@/components/ConcentracaoMap'

interface HeatData {
  lat: number
  lng: number
  intensity: number
}


interface Stats {
  apoiadores: number
  demandas: number
  eventos: number
  tarefas: number
}

interface RecentItem {
  id: string
  titulo?: string
  nome?: string
  descricao?: string
  status: string
  createdAt?: string
  data?: string
  dataInicio?: string
  tipo?: string
}

interface Candidate {
  id: string
  name: string
  party: string
  popularity: number
  trend: 'up' | 'down' | 'stable'
  sentiment: number
  successProbability: number
  mencoes: number
  digitalImpact: number
}

interface InstagramMetrics {
  connected: boolean
  username?: string
  profilePicture?: string
  metrics?: {
    followers: number
    postsLast30Days: number
    totalEngagements: number
    matchedEngagements: number
    engagementRate: number
  }
}

interface SocialMetrics {
  instagram: number
  twitter: number
  tiktok: number
  youtube: number
}

interface CandidateMetric {
  name: string
  party: string
  successProbability: number
  mencoes: number // Porcentagem de menções
  mentionsCount?: number // Total bruto de menções
  socialMetrics?: SocialMetrics
  topContender?: {
    name: string
    mencoes: number
  }
  notes?: string
}

interface HierarquiaRegional {
  presidente: CandidateMetric[]
  governadores: CandidateMetric[]
  senadores: CandidateMetric[]
  deputadosFederais: CandidateMetric[]
  deputadosEstaduais: CandidateMetric[]
}

interface EleitorStats {
  total: number
  sentimentos: {
    [key: string]: number
  }
  topBairros: {
    bairro: string
    total: number
  }[]
}

interface RegionalData {
  estado: string
  analiseCenario: string
  hierarquia: HierarquiaRegional
}

// Reusable Candidate Card with hierarchy-based sizing
function CandidateItem({ candidate, size = 'md' }: { candidate: CandidateMetric, size?: 'lg' | 'md' | 'sm' }) {
  // Guard against null/undefined candidate passed from IA response
  if (!candidate || typeof candidate !== 'object') return null

  const isLg = size === 'lg'
  const isMd = size === 'md'
  const isSm = size === 'sm'

  return (
    <div className={cn(
      "bg-white border border-slate-100 rounded-2xl transition-all duration-300 hover:shadow-xl hover:border-[#0056A3]/30 overflow-hidden group relative",
      isLg ? "p-6" : isMd ? "p-5" : "p-4"
    )}>
      {/* Decorative gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0056A3]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      
      <div className="flex items-start justify-between mb-4 relative">
        <div className="flex items-center gap-4">
          <div className={cn(
            "rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center font-bold text-[#002B5C] shadow-inner",
            isLg ? "w-16 h-16 text-2xl" : isMd ? "w-12 h-12 text-lg" : "w-10 h-10 text-base"
          )}>
            {typeof candidate.name === 'string' && candidate.name.trim() ? (
              candidate.name.trim().split(' ').filter(Boolean).map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
            ) : (
              '??'
            )}
          </div>
          <div>
            <h4 className={cn(
              "font-bold text-[#002B5C] group-hover:text-[#0056A3] transition-colors leading-tight",
              isLg ? "text-xl" : isMd ? "text-lg" : "text-base"
            )}>
              {candidate?.name || 'Candidato Desconhecido'}
            </h4>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-bold text-[#0056A3] bg-[#0056A3]/5 px-2 py-0.5 rounded-md uppercase tracking-wider">{candidate?.party || 'S/P'}</span>
              {isLg && <span className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter italic">Liderança Nacional</span>}
            </div>
          </div>
        </div>
        
        <div className="text-right">
          <div className="flex items-center gap-1.5 justify-end text-green-600">
            <Sparkles className="w-4 h-4 fill-current" />
            <span className={cn("font-black", isLg ? "text-xl" : "text-lg")}>{candidate?.successProbability || 0}%</span>
          </div>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Êxito</p>
        </div>
      </div>

      <div className="space-y-4 relative">
        {/* Mencoes Analytics (Same as News logic but quantified) */}
        <div className="bg-slate-50/50 rounded-xl p-3 border border-slate-100/50">
          <div className="flex justify-between items-center text-[10px] mb-2">
            <div className="flex items-center gap-2">
              <Activity className="w-3 h-3 text-[#0056A3]" />
              <span className="text-slate-500 font-bold uppercase tracking-wider">Share de Menções Digital</span>
            </div>
            <span className="text-[#0056A3] font-black text-xs">{candidate?.mencoes || 0}%</span>
          </div>
          <div className="h-2 w-full bg-slate-200/50 rounded-full overflow-hidden flex">
            <div 
              className="h-full bg-gradient-to-r from-[#0056A3] to-[#00A3FF] rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(0,86,163,0.3)]"
              style={{ width: `${candidate?.mencoes || 0}%` }}
            />
          </div>
          {isLg && candidate.topContender && (
            <div className="mt-2 flex items-center justify-between text-[9px]">
              <span className="text-slate-400 italic">Vs. {candidate.topContender.name}</span>
              <span className="text-slate-500 font-medium">Delta: {(candidate.mencoes - candidate.topContender.mencoes).toFixed(1)}%</span>
            </div>
          )}
        </div>

        {/* Social Impact Grid - Only for high hierarchy */}
        {(isLg || isMd) && candidate.socialMetrics && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Instagram', val: candidate?.socialMetrics?.instagram || 0, color: 'hover:text-[#E4405F]' },
              { label: 'Twitter/X', val: candidate?.socialMetrics?.twitter || 0, color: 'hover:text-black' },
              { label: 'TikTok', val: candidate?.socialMetrics?.tiktok || 0, color: 'hover:text-[#000000]' },
              { label: 'YouTube', val: candidate?.socialMetrics?.youtube || 0, color: 'hover:text-[#FF0000]' },
            ].map((s, i) => (
              <div key={i} className="group/icon text-center p-2 rounded-lg hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-100 transition-all">
                <p className={cn("text-xs font-black text-[#002B5C] transition-colors", s.color)}>
                  {s.val >= 1000 ? `${(s.val/1000).toFixed(1)}k` : s.val}
                </p>
                <p className="text-[8px] text-slate-400 font-bold uppercase mt-0.5">{s.label.split('/')[0]}</p>
              </div>
            ))}
          </div>
        )}

        {isLg && candidate.notes && (
          <div className="pt-2 border-t border-slate-100">
            <p className="text-[11px] text-slate-500 leading-relaxed italic">
              <Brain className="w-3 h-3 inline mr-1 text-[#0056A3]" />
              {candidate.notes}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export function DashboardPage() {
  const [stats, setStats] = useState<Stats & { arrecadacao: number }>({
    apoiadores: 0,
    demandas: 0,
    eventos: 0,
    tarefas: 0,
    arrecadacao: 0
  })
  const [recentDemandas, setRecentDemandas] = useState<RecentItem[]>([])
  const [recentEventos, setRecentEventos] = useState<RecentItem[]>([])
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [temas, setTemas] = useState<string[]>([])
  const [isExpanded, setIsExpanded] = useState(false)
  const [showRegional, setShowRegional] = useState(false)
  const [selectedEstado, setSelectedEstado] = useState('DF')
  const [regionalData, setRegionalData] = useState<RegionalData | null>(null)
  const [eleitorStats, setEleitorStats] = useState<EleitorStats | null>(null)
  const [heatmapData, setHeatmapData] = useState<HeatData[]>([])
  const [instagramMetrics, setInstagramMetrics] = useState<InstagramMetrics | null>(null)
  const [loadingRegional, setLoadingRegional] = useState(false)

  const [loading, setLoading] = useState(true)
  
  const estados = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 
    'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 
    'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
  ]
  const navigate = useNavigate()

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      const fetchWithCatch = async <T,>(promise: Promise<any>) => {
        try {
          return await promise;
        } catch (err) {
          console.error('Erro em requisição do dashboard:', err);
          return { success: false, data: null };
        }
      };

      const [
        apoiadoresRes, 
        demandasRes, 
        eventosRes, 
        tarefasRes, 
        candidatesRes, 
        temasRes, 
        doadoresRes, 
        eleitoresStatsRes, 
        heatmapDataRes,
        instagramMetricsRes
      ] = await Promise.all([
        fetchWithCatch(api.get<{ items: any[]; total: number }>('/apoiadores?page=1&limit=1')),
        fetchWithCatch(api.get<{ items: RecentItem[]; total: number }>('/demandas?page=1&limit=10')),
        fetchWithCatch(api.get<{ items: RecentItem[]; total: number }>('/eventos?page=1&limit=10')),
        fetchWithCatch(api.get<{ items: RecentItem[]; total: number }>('/tarefas?page=1&limit=10')),
        fetchWithCatch(api.get<Candidate[]>('/analise/candidatos')),
        fetchWithCatch(api.get<string[]>('/analise/temas')),
        fetchWithCatch(api.get<{ totalArrecadado: number }>('/doadores/stats')),
        fetchWithCatch(api.get<EleitorStats>('/eleitores/dashboard/estatisticas')),
        fetchWithCatch(api.get<HeatData[]>('/eleitores/heatmap')),
        fetchWithCatch(api.get<any>('/instagram/metrics'))
      ])

      const demandasData = demandasRes?.data?.items || []
      const eventosData = eventosRes?.data?.items || []
      
      setStats({
        apoiadores: apoiadoresRes?.data?.total || 0,
        demandas: demandasRes?.data?.total || demandasData.length,
        eventos: eventosRes?.data?.total || eventosData.length,
        tarefas: tarefasRes?.data?.total || 0,
        arrecadacao: doadoresRes?.data?.totalArrecadado || 0,
      })

      setRecentDemandas(Array.isArray(demandasData) ? demandasData.slice(0, 5) : [])
      setRecentEventos(Array.isArray(eventosData) ? [...eventosData].sort((a: RecentItem, b: RecentItem) => {
        const dateA = a.dataInicio || a.data || ''
        const dateB = b.dataInicio || b.data || ''
        return new Date(dateB).getTime() - new Date(dateA).getTime()
      }).slice(0, 5) : [])

      if (candidatesRes?.success && candidatesRes.data) {
        setCandidates(candidatesRes.data)
      }
      
      if (temasRes?.success && temasRes.data) {
        setTemas(temasRes.data)
      }

      if (eleitoresStatsRes?.success && eleitoresStatsRes.data) {
        setEleitorStats(eleitoresStatsRes.data)
      }

      if (heatmapDataRes?.success && heatmapDataRes.data) {
        setHeatmapData(heatmapDataRes.data)
      }

      if (instagramMetricsRes?.success && instagramMetricsRes.data) {
        setInstagramMetrics(instagramMetricsRes.data)
      }
    } catch (error) {
      console.error('Erro crítico ao carregar dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadRegionalData = async (estado: string) => {
    setLoadingRegional(true)
    setRegionalData(null) // Reset ao trocar de estado
    try {
      const res = await api.get<RegionalData>(`/analise/regional?estado=${estado}`)
      if (res.success && res.data && res.data.hierarquia) {
        // Garante que todos os campos da hierarquia são arrays (defesa dupla no frontend)
        const hierarquia = res.data.hierarquia as any
        const safeHierarquia: HierarquiaRegional = {
          presidente: Array.isArray(hierarquia.presidente) ? hierarquia.presidente.filter(Boolean) : [],
          governadores: Array.isArray(hierarquia.governadores) ? hierarquia.governadores.filter(Boolean) : [],
          senadores: Array.isArray(hierarquia.senadores) ? hierarquia.senadores.filter(Boolean) : [],
          deputadosFederais: Array.isArray(hierarquia.deputadosFederais) ? hierarquia.deputadosFederais.filter(Boolean) : [],
          deputadosEstaduais: Array.isArray(hierarquia.deputadosEstaduais) ? hierarquia.deputadosEstaduais.filter(Boolean) : [],
        }
        setRegionalData({ ...res.data, hierarquia: safeHierarquia })
      } else {
        console.warn('Resposta regional inválida ou sem hierarquia:', res)
      }
    } catch (error) {
      console.error('Erro ao carregar regional:', error)
    }
    setLoadingRegional(false)
  }

  const formatDate = (date: string | undefined) => {
    if (!date) return ''
    const d = new Date(date)
    return d.toLocaleDateString('pt-BR') + ' • ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  }

  const formatTimeAgo = (date: string) => {
    const now = new Date()
    const diff = now.getTime() - new Date(date).getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(hours / 24)
    if (days > 0) return `${days}d atrás`
    if (hours > 0) return `${hours}h atrás`
    return 'Agora'
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-1 bg-[#0056A3] rounded-full" />
            <span className="text-xs font-bold text-[#0056A3] uppercase tracking-wider">Painel Executivo</span>
          </div>
          <h1 className="text-4xl font-black text-[#002B5C] tracking-tight">Inteligência Estratégica</h1>
          <p className="text-slate-500 mt-1 font-medium">Monitoramento unificado de cenário • Eleições 2026</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button 
            className={cn(
              "rounded-xl font-bold transition-all px-4 sm:px-6 text-[10px] sm:text-xs uppercase tracking-widest flex-1 sm:flex-none",
              !showRegional ? "bg-[#0056A3] text-white shadow-lg shadow-[#0056A3]/20" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            )}
            onClick={() => setShowRegional(false)}
          >
            Monitor Nacional
          </Button>
          <Button 
            className={cn(
              "rounded-xl font-bold transition-all px-4 sm:px-6 text-[10px] sm:text-xs uppercase tracking-widest flex-1 sm:flex-none",
              showRegional ? "bg-[#0056A3] text-white shadow-lg shadow-[#0056A3]/20" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            )}
            onClick={() => {
              setShowRegional(true)
              if (!regionalData) loadRegionalData(selectedEstado)
            }}
          >
            Expansão Regional
          </Button>
          <Button 
            className="bg-white text-[#0056A3] border border-[#0056A3]/20 hover:bg-[#0056A3]/5 rounded-xl font-bold transition-all px-4 sm:px-6 text-[10px] sm:text-xs uppercase tracking-widest flex items-center gap-2 flex-1 sm:flex-none"
            onClick={() => navigate('/candidato')}
          >
            <Presentation className="w-4 h-4" />
            <span className="hidden xs:inline">Dossiê</span>
            <span className="inline xs:hidden">Dossiê</span>
          </Button>
          <Button 
            className="bg-white text-[#0056A3] border border-[#0056A3]/20 hover:bg-[#0056A3]/5 rounded-xl font-bold transition-all px-4 sm:px-6 text-[10px] sm:text-xs uppercase tracking-widest flex items-center gap-2 flex-1 sm:flex-none"
            onClick={() => navigate('/inteligencia')}
          >
            <Search className="w-4 h-4" />
            <span className="hidden xs:inline">Busca</span>
            <span className="inline xs:hidden">Busca</span>
          </Button>

          {showRegional && (
            <select 
              value={selectedEstado}
              onChange={(e) => {
                const uf = e.target.value
                setSelectedEstado(uf)
                loadRegionalData(uf)
              }}
              className="bg-white border border-slate-200 rounded-xl px-4 h-10 text-[10px] font-black text-[#002B5C] outline-none focus:ring-2 focus:ring-[#0056A3]/20 transition-all cursor-pointer uppercase tracking-widest w-full sm:w-auto"
            >
              {estados.map(uf => <option key={uf} value={uf}>{uf}</option>)}
            </select>
          )}
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Apoiadores', value: stats.apoiadores, icon: Users, color: 'blue', path: '/apoiadores' },
          { label: 'Demandas', value: stats.demandas, icon: Target, color: 'orange', path: '/demandas' },
          { label: 'Eventos', value: stats.eventos, icon: Activity, color: 'cyan', path: '/eventos' },
          { label: 'Arrecadação', value: stats.arrecadacao, isCurrency: true, icon: DollarSign, color: 'amber', path: '/doadores' },
          { label: 'Missões', value: stats.tarefas, icon: Map, color: 'indigo', path: '/tarefas' },
        ].map((kpi, idx) => (
          <div 
            key={idx} 
            className="group bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:border-[#0056A3]/20 transition-all cursor-pointer relative overflow-hidden"
            onClick={() => navigate(kpi.path)}
          >
            <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <ArrowUpRight className="w-4 h-4 text-[#0056A3]" />
            </div>
            <div className="flex items-center gap-4">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110",
                kpi.color === 'blue' ? "bg-[#0056A3]/10 text-[#0056A3]" :
                kpi.color === 'orange' ? "bg-orange-100 text-orange-600" :
                kpi.color === 'cyan' ? "bg-cyan-100 text-cyan-600" :
                kpi.color === 'amber' ? "bg-amber-100 text-amber-600" :
                "bg-indigo-100 text-indigo-600"
              )}>
                <kpi.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{kpi.label}</p>
                <p className="text-xl font-black text-[#002B5C]">
                  {kpi.isCurrency 
                    ? `R$ ${(kpi.value as number).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}` 
                    : (kpi.value as number).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Intelligence View */}
        <div className="lg:col-span-3 space-y-8">
          {!showRegional ? (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden border-t-4 border-t-[#0056A3]">
                <div className="px-8 py-6 flex items-center justify-between bg-slate-50/50">
                  <div>
                    <h3 className="text-xl font-black text-[#002B5C] flex items-center gap-2">
                      <Brain className="w-6 h-6 text-[#0056A3]" />
                      Ranking Presidencial 2026
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">Análise ponderada de menções e viabilidade eleitoral</p>
                  </div>
                  <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm">
                    <div className="text-right">
                      <p className="text-[9px] font-black text-slate-400 uppercase">Volume Total</p>
                      <p className="text-xs font-bold text-[#0056A3]">1.2M menções/dia</p>
                    </div>
                    <div className="w-px h-6 bg-slate-200" />
                    <Activity className="w-4 h-4 text-green-500 animate-pulse" />
                  </div>
                </div>
                
                <div className="p-8 grid grid-cols-1 gap-6">
                  {(isExpanded ? (candidates || []) : (candidates || []).slice(0, 3)).map((candidate, idx) => (
                    <CandidateItem 
                      key={candidate?.id || idx} 
                      candidate={{
                        name: candidate?.name || 'Candidato',
                        party: candidate?.party || 'S/P',
                        successProbability: candidate?.successProbability || 0,
                        mencoes: candidate?.mencoes || 0,
                        socialMetrics: {
                          instagram: Math.floor((candidate?.digitalImpact || 0) * 1250),
                          twitter: Math.floor((candidate?.digitalImpact || 0) * 800),
                          tiktok: Math.floor((candidate?.digitalImpact || 0) * 2100),
                          youtube: Math.floor((candidate?.digitalImpact || 0) * 450)
                        },
                        topContender: (candidates || [])[idx === 0 ? 1 : 0] ? {
                          name: (candidates || [])[idx === 0 ? 1 : 0].name,
                          mencoes: (candidates || [])[idx === 0 ? 1 : 0].mencoes
                        } : undefined,
                        notes: candidate?.sentiment ? `Sentimento positivo estimado em ${Math.round((candidate.sentiment > 1 ? candidate.sentiment / 100 : candidate.sentiment) * 100)}% nas notícias e redes.` : 'Análise de menções em acompanhamento contínuo.'
                      }} 
                      size={idx === 0 ? 'lg' : 'md'} 
                    />
                  ))}
                </div>
                
                <button 
                  className="w-full py-5 text-xs font-black text-[#0056A3] hover:bg-slate-50 uppercase tracking-[0.2em] transition-all border-t border-slate-100 flex items-center justify-center gap-2"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? (
                    <>Recolher Análise <TrendingUp className="w-3 h-3 rotate-180" /></>
                  ) : (
                    <>Expandir Ranking Completo <TrendingUp className="w-3 h-3" /></>
                  )}
                </button>
              </div>

              {/* Instagram Monitoring Section */}
              {instagramMetrics?.connected && (
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden border-t-4 border-t-pink-500">
                  <div className="px-8 py-6 flex items-center justify-between bg-gradient-to-r from-pink-50/50 to-orange-50/50">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <img 
                          src={instagramMetrics.profilePicture || "https://images.unsplash.com/photo-1611262588024-d12430b98920?w=100&h=100&fit=crop"} 
                          alt={instagramMetrics.username}
                          className="w-12 h-12 rounded-full border-2 border-white shadow-md object-cover"
                        />
                        <div className="absolute -bottom-1 -right-1 bg-gradient-to-tr from-[#f09433] via-[#e6683c] to-[#bc1888] p-1 rounded-full text-white">
                          <Instagram className="w-2.5 h-2.5" />
                        </div>
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-[#002B5C] flex items-center gap-2">
                          @{instagramMetrics.username}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">Métricas em tempo real da conta oficial</p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-pink-600 hover:text-pink-700 hover:bg-pink-50 font-black text-[10px] uppercase tracking-widest"
                      onClick={() => navigate('/instagram')}
                    >
                      Ver Detalhes
                    </Button>
                  </div>
                  
                  <div className="p-8 grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center">
                      <Users className="w-5 h-5 text-pink-500 mb-2" />
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Seguidores</p>
                      <p className="text-2xl font-black text-[#002B5C]">
                        {instagramMetrics.metrics?.followers.toLocaleString() || 0}
                      </p>
                    </div>
                    
                    <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center">
                      <BarChart2 className="w-5 h-5 text-orange-500 mb-2" />
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Taxa de Engajamento</p>
                      <p className="text-2xl font-black text-[#002B5C]">
                        {instagramMetrics.metrics?.engagementRate || 0}%
                      </p>
                    </div>

                    <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center">
                      <Heart className="w-5 h-5 text-red-500 mb-2" />
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Interações (30d)</p>
                      <p className="text-2xl font-black text-[#002B5C]">
                        {instagramMetrics.metrics?.totalEngagements.toLocaleString() || 0}
                      </p>
                    </div>

                    <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center">
                      <Users className="w-5 h-5 text-indigo-500 mb-2" />
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Engajamento Base</p>
                      <p className="text-2xl font-black text-[#002B5C]">
                        {instagramMetrics.metrics?.matchedEngagements.toLocaleString() || 0}
                      </p>
                      <p className="text-[9px] font-bold text-slate-400 mt-1">Lideranças/Eleitores</p>
                    </div>
                  </div>
                </div>
              )}

              {/* High Level Metrics Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                  <h3 className="text-sm font-black text-[#002B5C] mb-6 flex items-center gap-2 uppercase tracking-widest">
                    <Map className="w-4 h-4 text-[#0056A3]" />
                    Fidelidade por Bairro
                  </h3>
                  <div className="space-y-4">
                    {eleitorStats?.topBairros && eleitorStats.topBairros.length > 0 ? (
                      eleitorStats.topBairros.map((b, i) => (
                        <div key={b.bairro} className="space-y-1.5">
                          <div className="flex justify-between text-[10px] font-bold">
                            <span className="text-slate-600">{b.bairro}</span>
                            <span className="text-[#0056A3]">{b.total} eleitores</span>
                          </div>
                          <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-[#0056A3] to-[#00A3FF] rounded-full" 
                              style={{ width: `${(b.total / (eleitorStats.topBairros[0]?.total || 1)) * 100}%` }} 
                            />
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-[10px] text-slate-400 italic">Nenhum dado geográfico disponível.</p>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#0056A3]/5 rounded-full -mr-16 -mt-16" />
                  <h3 className="text-sm font-black text-[#002B5C] mb-4 uppercase tracking-widest">Sentimento do Eleitorado</h3>
                  <div className="flex items-center gap-8">
                    <div className="relative w-24 h-24">
                      {eleitorStats ? (
                        <>
                          <svg className="w-full h-full transform -rotate-90">
                            <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                            <circle 
                              cx="48" 
                              cy="48" 
                              r="40" 
                              stroke="currentColor" 
                              strokeWidth="8" 
                              fill="transparent" 
                              strokeDasharray={251} 
                              strokeDashoffset={251 * (1 - (eleitorStats.sentimentos['Positivo'] || 0) / (eleitorStats.total || 1))} 
                              className="text-[#0056A3]" 
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-xl font-black text-[#002B5C]">
                              {eleitorStats.total > 0 ? Math.round(((eleitorStats.sentimentos['Positivo'] || 0) / eleitorStats.total) * 100) : 0}%
                            </span>
                            <span className="text-[8px] text-slate-400 font-bold uppercase">Favorável</span>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full bg-slate-100 rounded-full animate-pulse" />
                      )}
                    </div>
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-[#0056A3]" />
                        <div className="flex justify-between w-full">
                          <p className="text-[10px] font-bold text-slate-600">Positivo</p>
                          <p className="text-[10px] font-black text-[#002B5C]">{eleitorStats?.sentimentos['Positivo'] || 0}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-cyan-400" />
                        <div className="flex justify-between w-full">
                          <p className="text-[10px] font-bold text-slate-600">Neutro</p>
                          <p className="text-[10px] font-black text-[#002B5C]">{eleitorStats?.sentimentos['Neutro'] || 0}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-orange-400" />
                        <div className="flex justify-between w-full">
                          <p className="text-[10px] font-bold text-slate-600">Negativo</p>
                          <p className="text-[10px] font-black text-[#002B5C]">{eleitorStats?.sentimentos['Negativo'] || 0}</p>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-400 italic mt-2">Dados baseados em {eleitorStats?.total || 0} eleitores cadastrados.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mapa de Concentração Eleitoral */}
              <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm border-t-4 border-t-[#0056A3]">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-xl font-black text-[#002B5C] flex items-center gap-2">
                      <Activity className="w-6 h-6 text-[#0056A3]" />
                      Mapa de Calor do Eleitorado
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-1">Visualização em tempo real da densidade e apoio geográfico</p>
                  </div>
                  <div className="flex gap-2">
                    <div className="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      <span className="text-[10px] font-bold text-slate-600 uppercase">Live Intelligence</span>
                    </div>
                  </div>
                </div>
                
                <div className="relative h-[450px] w-full rounded-2xl overflow-hidden border border-slate-100 shadow-inner group">
                  <ConcentracaoMap data={heatmapData} height="450px" />
                  
                  {/* Map Overlay Controls */}
                  <div className="absolute top-4 right-4 z-[1000] space-y-2">
                    <div className="bg-white/90 backdrop-blur-md p-2 rounded-xl shadow-xl border border-white/20 flex flex-col gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-[#0056A3] hover:text-white transition-all">
                        <Sparkles className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-[#0056A3] hover:text-white transition-all">
                        <Target className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="absolute bottom-6 left-6 z-[1000] bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-white/20 shadow-2xl min-w-[200px]">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-[10px] font-black text-[#002B5C] uppercase tracking-wider">Densidade de Apoio</p>
                      <div className="w-1.5 h-1.5 rounded-full bg-[#0056A3]" />
                    </div>
                    <div className="space-y-3">
                      <div className="h-2.5 w-full bg-gradient-to-r from-[#00A3FF] via-[#0056A3] via-[#FFD700] to-[#FF0000] rounded-full shadow-inner" />
                      <div className="flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                        <span>Frio</span>
                        <span>Morno</span>
                        <span>Crítico</span>
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-500 font-bold">Total Mapeado</span>
                        <span className="text-[#0056A3] font-black">{heatmapData.length} pontos</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="animate-in slide-in-from-bottom-4 duration-500 space-y-12">
              {loadingRegional ? (
                <div className="flex flex-col items-center justify-center py-24 gap-4">
                  <div className="w-12 h-12 border-4 border-[#0056A3]/20 border-t-[#0056A3] rounded-full animate-spin" />
                  <p className="text-sm font-bold text-slate-400 animate-pulse">Sincronizando Inteligência Regional...</p>
                </div>
              ) : regionalData ? (
                <div className="space-y-12">
                  {/* President View in Regional Context */}
                  <section>
                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-10 h-10 bg-[#0056A3] rounded-xl flex items-center justify-center shadow-lg shadow-[#0056A3]/20">
                        <Shield className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h5 className="text-lg font-black text-[#002B5C]">Cenário Presidencial ({regionalData.estado})</h5>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Impacto Federal no Estado</p>
                      </div>
                      <div className="h-px flex-1 bg-slate-100" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {(regionalData?.hierarquia?.presidente || []).map((c, i) => (
                        <CandidateItem key={i} candidate={c} size="lg" />
                      ))}
                    </div>
                  </section>

                  {/* Governadores */}
                  <section>
                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center shadow-lg shadow-black/10">
                        <Users className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h5 className="text-lg font-black text-[#002B5C]">Sucessão Estadual</h5>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Governo do Estado</p>
                      </div>
                      <div className="h-px flex-1 bg-slate-100" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {(regionalData?.hierarquia?.governadores || []).map((c, i) => (
                        <CandidateItem key={i} candidate={c} size="md" />
                      ))}
                    </div>
                  </section>

                  {/* Senadores */}
                  <section>
                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center border border-slate-200">
                        <Target className="w-5 h-5 text-[#002B5C]" />
                      </div>
                      <div>
                        <h5 className="text-lg font-black text-[#002B5C]">Senado Federal</h5>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Vagas em Disputa</p>
                      </div>
                      <div className="h-px flex-1 bg-slate-100" />
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      {(regionalData?.hierarquia?.senadores || []).map((c, i) => (
                        <CandidateItem key={i} candidate={c} size="sm" />
                      ))}
                    </div>
                  </section>

                  {/* Proporcional View */}
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                    <section>
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-2 h-6 bg-slate-200 rounded-full" />
                        <h5 className="text-sm font-black text-[#002B5C] uppercase tracking-tighter">Câmara Federal</h5>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        {(regionalData?.hierarquia?.deputadosFederais || []).map((c, i) => (
                          <CandidateItem key={i} candidate={c} size="sm" />
                        ))}
                      </div>
                    </section>
                    <section>
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-2 h-6 bg-slate-200 rounded-full" />
                        <h5 className="text-sm font-black text-[#002B5C] uppercase tracking-tighter">Assembleia Legislativa</h5>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        {(regionalData?.hierarquia?.deputadosEstaduais || []).map((c, i) => (
                          <CandidateItem key={i} candidate={c} size="sm" />
                        ))}
                      </div>
                    </section>
                  </div>
                </div>
              ) : (
                <div className="text-center py-24 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                  <Map className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-slate-500">Selecione um estado para expandir a análise</h3>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar / Secondary Info */}
        <div className="space-y-6">
          {/* Recent Demandas */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm border-l-4 border-l-orange-500">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xs font-black text-[#002B5C] uppercase tracking-widest">Demandas Críticas</h3>
              <Button variant="ghost" size="sm" className="h-6 text-[10px] font-bold text-[#0056A3]" onClick={() => navigate('/demandas')}>VER TODAS</Button>
            </div>
            <div className="space-y-5">
              {recentDemandas.length > 0 ? recentDemandas.map(demanda => (
                <div key={demanda.id} className="group cursor-pointer">
                  <p className="text-xs font-bold text-[#002B5C] group-hover:text-[#0056A3] transition-colors line-clamp-1">{demanda.titulo}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[9px] font-black text-orange-500 uppercase tracking-tighter">{demanda.status}</span>
                    <span className="text-[9px] text-slate-400 font-medium italic">{formatTimeAgo(demanda.createdAt || '')}</span>
                  </div>
                </div>
              )) : <p className="text-[10px] text-slate-400 italic">Sem alertas pendentes</p>}
            </div>
          </div>

          {/* Agenda / Upcoming Events */}
          <div className="bg-[#002B5C] rounded-2xl p-6 text-white shadow-xl shadow-[#002B5C]/20">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xs font-black uppercase tracking-widest text-white/70">Agenda Estratégica</h3>
              <Calendar className="w-4 h-4 text-[#0056A3]" />
            </div>
            <div className="space-y-4">
              {recentEventos.length > 0 ? recentEventos.map(evento => (
                <div key={evento.id} className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                  <p className="text-xs font-bold leading-snug">{evento.nome || evento.titulo}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00A3FF]" />
                    <span className="text-[10px] text-white/50 font-bold">{formatDate(evento.dataInicio || evento.data).split('•')[0]}</span>
                  </div>
                </div>
              )) : <p className="text-[10px] text-white/30 italic">Sem eventos próximos</p>}
            </div>
            <Button className="w-full mt-6 bg-[#0056A3] hover:bg-[#00A3FF] text-white rounded-xl text-[10px] font-black tracking-widest transition-all" onClick={() => navigate('/eventos')}>
              CALENDÁRIO COMPLETO
            </Button>
          </div>

          {/* Support / Quick Action */}
          <div className="bg-gradient-to-br from-slate-50 to-white rounded-2xl p-6 border border-slate-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center">
                <Shield className="w-4 h-4 text-[#0056A3]" />
              </div>
              <h4 className="text-xs font-black text-[#002B5C] uppercase tracking-wider">Centro de Operações</h4>
            </div>
            <p className="text-[11px] text-slate-500 font-medium mb-4 leading-relaxed">Suporte técnico e operacional disponível 24/7 para coordenadores de campo.</p>
            <Button className="w-full bg-white border border-slate-200 text-[#002B5C] hover:bg-slate-50 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
              Abrir Chamado
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
