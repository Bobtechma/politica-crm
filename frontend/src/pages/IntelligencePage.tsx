import { useState, useMemo } from 'react'
import { api } from '@/services/api'
import { toast } from 'sonner'
import {
  Brain,
  Search,
  Building2,
  Newspaper,
  Sparkles,
  RefreshCcw,
  BarChart2,
  MapPin,
  Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import ReactMarkdown from 'react-markdown'

interface BemDeclarado {
  tipo: string
  valor: number
  descricao?: string
  ano?: string | number
}

interface Noticia {
  title: string
  snippet: string
  isPositive?: boolean
}

interface DossieState {
  id?: string
  nomePolitico: string
  bensDeclarados: BemDeclarado[]
  noticiasPositivas: Noticia[]
  noticiasNegativas: Noticia[]
  resumoIA: string | null
  updatedAt?: string
}

interface PropostaIAItem {
  titulo: string
  descricao: string
  impacto: string
}

interface PropostaState {
  nomeCidade: string
  dadosEstatisticos: Record<string, any>
  propostasIA: PropostaIAItem[] | string | null | any
}

export function IntelligencePage() {
  const [activeTab, setActiveTab] = useState<'dossie' | 'propostas'>('dossie')

  const [searchName, setSearchName] = useState('')
  const [dossie, setDossie] = useState<DossieState | null>(null)
  const [loadingPatrimonio, setLoadingPatrimonio] = useState(false)
  const [loadingNoticias, setLoadingNoticias] = useState(false)
  const [loadingResumo, setLoadingResumo] = useState(false)

  const [cargoCandidato, setCargoCandidato] = useState('')
  const [localidadeInput, setLocalidadeInput] = useState('')
  const [partidoSituacao, setPartidoSituacao] = useState('')

  const [cidade, setCidade] = useState('')
  const [estado, setEstado] = useState('')
  const [proposta, setProposta] = useState<PropostaState | null>(null)
  const [loadingProposta, setLoadingProposta] = useState(false)
  const [dossieError, setDossieError] = useState<string | null>(null)
  const [propostaError, setPropostaError] = useState<string | null>(null)

  const handleBuscarPatrimonio = async (force: boolean = false) => {
    if (!searchName.trim()) return toast.error('Nome é obrigatório.')
    setLoadingPatrimonio(true)
    setDossieError(null)
    try {
      const query = new URLSearchParams({
        nome: searchName,
        cargo: cargoCandidato,
        localidade: localidadeInput,
        refresh: force ? 'true' : 'false'
      }).toString()

      const res = await api.get<{ bens: BemDeclarado[], updatedAt: string }>(`/dossies/patrimonio?${query}`)
      if (res.success && res.data) {
        setDossie({
          nomePolitico: searchName,
          bensDeclarados: res.data.bens || [],
          noticiasPositivas: dossie?.noticiasPositivas || [],
          noticiasNegativas: dossie?.noticiasNegativas || [],
          resumoIA: dossie?.resumoIA || null,
          updatedAt: res.data.updatedAt
        })

        const backendMessage = (res as any).message;
        if (res.data.bens && res.data.bens.length > 0) {
          toast.success(backendMessage || 'Patrimônio localizado com sucesso.');
        } else {
          toast.info(backendMessage || 'Nenhum patrimônio foi localizado para este candidato.');
        }
      } else {
        const errorMsg = res.error || 'Erro na busca de patrimônio.'
        setDossieError(errorMsg)
        toast.error(errorMsg)
      }
    } finally {
      setLoadingPatrimonio(false)
    }
  }

  const handleBuscarNoticias = async () => {
    if (!dossie?.nomePolitico) return toast.error('Execute a busca primária primeiro.')
    setLoadingNoticias(true)
    try {
      const res = await api.get<{ positivas: Noticia[]; negativas: Noticia[] }>(
        `/dossies/noticias?nome=${encodeURIComponent(dossie.nomePolitico)}`
      )
      if (res.success && res.data) {
        setDossie(prev => prev ? {
          ...prev,
          noticiasPositivas: res.data?.positivas || [],
          noticiasNegativas: res.data?.negativas || [],
        } : null)
        toast.success('Notícias atualizadas.')
      } else {
        toast.error(res.error || 'Erro.')
      }
    } finally {
      setLoadingNoticias(false)
    }
  }

  const handleSintetizar = async () => {
    if (!dossie?.nomePolitico) return toast.error('Dados insuficientes.')
    setLoadingResumo(true)
    try {
      const res = await api.post<string>('/dossies/sintetizar', { 
        nome: dossie?.nomePolitico,
        cargo: cargoCandidato,
        localidade: localidadeInput,
        partidoSituacao: partidoSituacao
      })
      if (res.success) {
        setDossie(prev => prev ? { ...prev, resumoIA: res.data || '' } : null)
        toast.success('Dossiê estruturado gerado com sucesso.')
      } else {
        toast.error(res.error || 'Erro.')
      }
    } finally {
      setLoadingResumo(false)
    }
  }

  const handleGerarPropostas = async () => {
    if (!cidade.trim()) return toast.error('Informe a cidade.')
    setLoadingProposta(true)
    setPropostaError(null)
    try {
      const query = estado ? `?cidade=${encodeURIComponent(cidade)}&estado=${encodeURIComponent(estado)}` : `?cidade=${encodeURIComponent(cidade)}`
      const res = await api.get<PropostaState>(`/propostas/gerar${query}`)
      if (res.success && res.data) {
        setProposta(res.data)
        toast.success('Propostas geradas.')
      } else {
        const errorMsg = res.error || 'Erro.'
        setPropostaError(errorMsg)
        toast.error(errorMsg)
      }
    } finally {
      setLoadingProposta(false)
    }
  }

  const totalPatrimonio = useMemo(() => {
    if (!dossie?.bensDeclarados || dossie.bensDeclarados.length === 0) return 0;
    
    const anos = dossie.bensDeclarados
      .map(b => parseInt(String(b.ano || '0')))
      .filter(a => a > 0);
    const anoMaisRecente = anos.length > 0 ? Math.max(...anos) : null;

    const bensFiltrados = anoMaisRecente 
      ? dossie.bensDeclarados.filter(b => parseInt(String(b.ano || anoMaisRecente)) === anoMaisRecente)
      : dossie.bensDeclarados;

    // Priorizamos o item que contém "Total Oficial" ou similar, pois é o valor mais estável reportado
    const officialTotalItem = bensFiltrados.find(b => 
      b.tipo.toLowerCase().includes('total oficial') ||
      b.tipo.toLowerCase().includes('patrimônio total oficial')
    );

    if (officialTotalItem) {
      return officialTotalItem.valor;
    }

    // Fallback para outros itens que mencionem total
    const genericTotalItem = bensFiltrados.find(b => 
      b.tipo.toLowerCase().includes('total') || 
      (b.descricao && b.descricao.toLowerCase().includes('patrimônio total'))
    );
    
    const individualItems = bensFiltrados.filter(b => 
      !b.tipo.toLowerCase().includes('total') && 
      !(b.descricao && b.descricao.toLowerCase().includes('patrimônio total'))
    );

    // Se houver itens individuais, somamos eles
    if (individualItems.length > 0) {
      const sum = individualItems.reduce((acc, b) => acc + b.valor, 0);
      // Se houver um total genérico e a soma for muito diferente, o total genérico pode ser mais confiável
      if (genericTotalItem && genericTotalItem.valor > sum) {
        return genericTotalItem.valor;
      }
      return sum;
    }
    
    // Se houver apenas o item de total
    return genericTotalItem ? genericTotalItem.valor : 0;
  }, [dossie?.bensDeclarados]);

  const formatBRL = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)
  const formatDateTime = (dateStr?: string) => {
    if (!dateStr) return '';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateStr));
  }

  const renderProvenanceBadge = (meta?: { versao?: number; gerado_em?: string; confidence_score?: number }) => {
    if (!meta) return null;
    return (
      <div className="flex items-center gap-2 mt-2 flex-wrap">
        {meta.versao && (
          <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            v{meta.versao}
          </span>
        )}
        {meta.gerado_em && (
          <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            {formatDateTime(meta.gerado_em)}
          </span>
        )}
        {meta.confidence_score !== undefined && meta.confidence_score !== null && (
          <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            Confiança: {Math.round(meta.confidence_score * 100)}%
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-1 bg-[#0056A3] rounded-full" />
          <span className="text-xs font-semibold text-[#0056A3]">Inteligência</span>
        </div>
        <h1 className="text-3xl font-bold text-[#002B5C]">Inteligência Política</h1>
        <p className="text-slate-500 mt-1">Análise de candidatos e propostas</p>
      </div>

      <div className="flex gap-2 p-1 bg-slate-100 rounded-xl w-fit">
        {[
          { key: 'dossie', label: 'Dossiê', icon: Brain },
          { key: 'propostas', label: 'Propostas', icon: Sparkles },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={cn(
              "flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all",
              activeTab === tab.key
                ? "bg-[#0056A3] text-white shadow-md"
                : "text-slate-600 hover:text-[#0056A3] hover:bg-white"
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'dossie' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  placeholder="Nome completo do candidato..."
                  value={searchName}
                  onChange={e => setSearchName(e.target.value)}
                  className="pl-12 h-12 bg-slate-50 border-slate-200 rounded-xl text-[#002B5C]"
                  onKeyDown={e => e.key === 'Enter' && handleBuscarPatrimonio()}
                />
              </div>
              <Button
                onClick={() => handleBuscarPatrimonio()}
                disabled={loadingPatrimonio}
                className="h-12 bg-[#0056A3] hover:bg-[#002B5C] text-white px-8 rounded-xl font-bold"
              >
                {loadingPatrimonio ? <Loader2 className="w-4 h-4 animate-spin" /> : '1. Localizar Patrimônio'}
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <Input
                placeholder="Cargo (ex: Prefeito)"
                value={cargoCandidato}
                onChange={e => setCargoCandidato(e.target.value)}
                className="h-10 bg-slate-50 border-slate-200 rounded-xl text-[#002B5C]"
              />
              <Input
                placeholder="Localidade (ex: São Paulo - SP)"
                value={localidadeInput}
                onChange={e => setLocalidadeInput(e.target.value)}
                className="h-10 bg-slate-50 border-slate-200 rounded-xl text-[#002B5C]"
              />
              <Input
                placeholder="Partido/Grupo Situação"
                value={partidoSituacao}
                onChange={e => setPartidoSituacao(e.target.value)}
                className="h-10 bg-slate-50 border-slate-200 rounded-xl text-[#002B5C]"
              />
            </div>
          </div>

          {dossie && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#0056A3]/10 text-[#0056A3] flex items-center justify-center">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Total Patrimônio</p>
                      <p className="text-lg font-bold text-[#002B5C]">{formatBRL(totalPatrimonio)}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleBuscarPatrimonio(true)}
                    disabled={loadingPatrimonio}
                    title="Forçar atualização dos dados"
                    className="text-slate-400 hover:text-[#0056A3]"
                  >
                    <RefreshCcw className={cn("w-4 h-4", loadingPatrimonio && "animate-spin")} />
                  </Button>
                </div>
                
                 {dossie.updatedAt && (
                   <p className="text-[10px] text-slate-400 mb-4 flex items-center gap-1 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                     <Loader2 className="w-2.5 h-2.5" />
                     Atualizado em: {formatDateTime(dossie.updatedAt)}
                   </p>
                 )}
                 {renderProvenanceBadge({
                   versao: (dossie as any).versao,
                   gerado_em: (dossie as any).gerado_em,
                   confidence_score: (dossie as any).confidence_score
                 })}
                <div className="space-y-3 max-h-[300px] overflow-y-auto">
                  {(!dossie.bensDeclarados || dossie.bensDeclarados.length === 0) ? (
                    <p className="text-sm text-slate-400">Nenhum registro.</p>
                  ) : (
                    dossie.bensDeclarados.map((bem, i) => (
                      <div key={i} className="p-3 rounded-xl bg-white border border-slate-100 shadow-sm hover:border-[#0056A3]/30 transition-colors">
                        <div className="flex justify-between items-start gap-2 mb-1">
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold text-slate-700">{bem.tipo}</span>
                            {bem.ano && (
                              <span className="text-[10px] font-bold text-[#0056A3] uppercase tracking-wider">Ano: {bem.ano}</span>
                            )}
                          </div>
                          <span className="text-sm font-bold text-[#0056A3] whitespace-nowrap">{formatBRL(bem.valor)}</span>
                        </div>
                        {bem.descricao && (
                          <p className="text-xs text-slate-500 leading-relaxed italic mt-1">{bem.descricao}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Newspaper className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-semibold text-[#002B5C]">Notícias</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleBuscarNoticias}
                    disabled={loadingNoticias}
                    className="text-xs text-[#0056A3]"
                  >
                    {loadingNoticias ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCcw className="w-3 h-3 mr-1" />}
                    Atualizar
                  </Button>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-green-600 mb-2">Positivas</p>
                    {(!dossie.noticiasPositivas || dossie.noticiasPositivas.length === 0) ? (
                      <p className="text-xs text-slate-400">Nenhuma</p>
                    ) : (
                      dossie.noticiasPositivas.slice(0, 3).map((n, i) => (
                        <div key={i} className="p-3 rounded-lg bg-green-50 border border-green-100 mb-2">
                          <p className="text-sm font-medium text-[#002B5C]">{n.title}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-red-600 mb-2">Negativas</p>
                    {(!dossie.noticiasNegativas || dossie.noticiasNegativas.length === 0) ? (
                      <p className="text-xs text-slate-400">Nenhuma</p>
                    ) : (
                      dossie.noticiasNegativas.slice(0, 3).map((n, i) => (
                        <div key={i} className="p-3 rounded-lg bg-red-50 border border-red-100 mb-2">
                          <p className="text-sm font-medium text-[#002B5C]">{n.title}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-[#0056A3]/5 rounded-2xl border border-[#0056A3]/20 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-[#0056A3] text-white flex items-center justify-center">
                    <Brain className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#002B5C]">Análise IA</p>
                </div>
                {dossie.resumoIA ? (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-bold text-[#0056A3] bg-[#0056A3]/10 px-2 py-0.5 rounded-full uppercase tracking-wider">
                        Gerado por IA
                      </span>
                    </div>
                    {renderProvenanceBadge({
                      versao: (dossie as any).versao,
                      gerado_em: (dossie as any).gerado_em,
                      confidence_score: (dossie as any).confidence_score
                    })}
                    <div className="text-sm text-slate-600 leading-relaxed mt-3 prose prose-slate max-w-none">
                      <ReactMarkdown>{dossie.resumoIA}</ReactMarkdown>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-xs text-slate-400 mb-3">Aguardando síntese</p>
                    <Button
                      onClick={handleSintetizar}
                      disabled={loadingResumo}
                      size="sm"
                      className="bg-[#0056A3] hover:bg-[#002B5C] text-white"
                    >
                      {loadingResumo ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                      Gerar Análise
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {!dossie && !dossieError && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-16 text-center">
              <Brain className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-500">Buscar Candidato</h3>
              <p className="text-sm text-slate-400 mt-1">Digite um nome para iniciar a análise</p>
            </div>
          )}

          {dossieError && !dossie && (
            <div className="bg-white rounded-2xl border border-rose-200 shadow-sm p-16 text-center">
              <Brain className="w-12 h-12 text-rose-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-500">Erro ao carregar dossiê</h3>
              <p className="text-sm text-slate-400 mt-1">{dossieError}</p>
              <Button
                onClick={() => handleBuscarPatrimonio()}
                disabled={loadingPatrimonio}
                className="mt-4 bg-[#0056A3] hover:bg-[#002B5C] text-white"
              >
                {loadingPatrimonio ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Tentar novamente'}
              </Button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'propostas' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  value={cidade}
                  onChange={e => setCidade(e.target.value)}
                  placeholder="Cidade..."
                  className="pl-12 h-12 bg-slate-50 border-slate-200 rounded-xl text-[#002B5C]"
                />
              </div>
              <Input
                value={estado}
                onChange={e => setEstado(e.target.value)}
                placeholder="UF"
                className="w-20 h-12 bg-slate-50 border-slate-200 rounded-xl text-center"
                maxLength={2}
              />
              <Button
                onClick={handleGerarPropostas}
                disabled={loadingProposta}
                className="h-12 bg-[#0056A3] hover:bg-[#002B5C] text-white px-6 rounded-xl"
              >
                {loadingProposta ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                Gerar
              </Button>
            </div>
          </div>

          {proposta && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
                <div className="w-12 h-12 rounded-xl bg-[#0056A3] text-white flex items-center justify-center">
                  <BarChart2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#002B5C]">Propostas: {proposta.nomeCidade}</h3>
                  <p className="text-xs text-slate-500">Estratégias baseadas em dados</p>
                </div>
              </div>
              <div className="text-sm text-slate-600 space-y-4">
                {Array.isArray(proposta.propostasIA) ? (
                  proposta.propostasIA.map((p: any, idx: number) => (
                    <div key={idx} className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                      <h4 className="font-bold text-[#002B5C] mb-2">{p.titulo}</h4>
                      <p className="mb-2 text-slate-600">{p.descricao}</p>
                      <div className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 bg-green-100 text-green-700 rounded-md">
                        <Sparkles className="w-3 h-3" />
                        Impacto: {p.impacto}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="whitespace-pre-wrap">
                    {typeof proposta.propostasIA === 'string' 
                      ? proposta.propostasIA 
                      : JSON.stringify(proposta.propostasIA, null, 2)}
                  </div>
                )}
              </div>
            </div>
          )}

          {!proposta && !propostaError && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-16 text-center">
              <Sparkles className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-500">Gerar Propostas</h3>
              <p className="text-sm text-slate-400 mt-1">Informe cidade e estado</p>
            </div>
          )}

          {propostaError && !proposta && (
            <div className="bg-white rounded-2xl border border-rose-200 shadow-sm p-16 text-center">
              <Sparkles className="w-12 h-12 text-rose-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-500">Erro ao gerar propostas</h3>
              <p className="text-sm text-slate-400 mt-1">{propostaError}</p>
              <Button
                onClick={handleGerarPropostas}
                disabled={loadingProposta}
                className="mt-4 bg-[#0056A3] hover:bg-[#002B5C] text-white"
              >
                {loadingProposta ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Tentar novamente'}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default IntelligencePage;