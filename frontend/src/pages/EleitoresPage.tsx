import { useState, useEffect, useMemo } from 'react';
import { 
  Users, Search, Filter, Map, Heart, TrendingUp, 
  MapPin, Plus, MoreHorizontal, MessageSquare, AlertCircle, Loader2,
  Shield, FileText
} from 'lucide-react';
import { api } from '@/services/api';
import { toast } from 'sonner';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ReactMarkdown from 'react-markdown';

// Fix Leaflet icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface HeatmapData {
  lat: number;
  lng: number;
  weight: number;
  info: { sentiment: string; interest: string };
}

interface Eleitor {
  id: string;
  nome: string;
  sentimento: 'Apoiador' | 'Indeciso' | 'Opositor';
  interessePrincipal: string;
  whatsapp: string;
  regiao?: { nome: string };
  voluntario: boolean;
  createdAt?: string;
}

import { EleitorModal } from '@/components/modals/EleitorModal';

export function EleitoresPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [eleitores, setEleitores] = useState<Eleitor[]>([]);
  const [heatmapData, setHeatmapData] = useState<HeatmapData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [sentimentSummary, setSentimentSummary] = useState<any>(null);

  const [heatmapMode, setHeatmapMode] = useState<'individual' | 'bairro'>('individual');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportContent, setReportContent] = useState('');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [selectedEleitor, setSelectedEleitor] = useState<any>(null);

  useEffect(() => {
    fetchEleitores();
    fetchHeatmap();
    fetchSentimentSummary();
  }, [heatmapMode]);

  const handleOpenModal = (eleitor?: any) => {
    setSelectedEleitor(eleitor || null);
    setIsModalOpen(true);
  };

  const fetchSentimentSummary = async () => {
    try {
      const res = await api.get<any>('/eleitores/sentiment-summary');
      if (res.success) {
        setSentimentSummary(res.data);
      }
    } catch (err) {
      console.error('Erro ao buscar resumo de sentimento:', err);
    }
  };

  const fetchHeatmap = async () => {
    try {
      const endpoint = heatmapMode === 'individual' ? '/eleitores/heatmap' : '/eleitores/heatmap-bairro';
      const res = await api.get<HeatmapData[]>(endpoint);
      if (res.success) {
        const validData = (res.data || []).filter(p => {
          const lat = Number(p?.lat);
          const lng = Number(p?.lng);
          return !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0;
        });
        setHeatmapData(validData);
      }
    } catch (err) {
      console.error('Erro ao carregar mapa:', err);
    }
  };

  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    setReportError(null);
    try {
      const res = await api.get<string>('/eleitores/report');
      if (res.success) {
        setReportContent(res.data);
        setIsReportModalOpen(true);
      } else {
        const errorMsg = res.error || 'Erro ao gerar relatório';
        setReportError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (err) {
      const errorMsg = 'Erro ao gerar relatório com IA';
      setReportError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const fetchEleitores = async () => {
    setLoading(true);
    try {
      const res = await api.get<any[]>('/eleitores');
      if (res.success) {
        setEleitores(res.data || []);
      } else {
        toast.error('Erro ao carregar eleitores');
      }
    } catch (err) {
      console.error(err);
      toast.error('Falha na comunicação com o servidor');
    } finally {
      setLoading(false);
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'Apoiador': return 'text-[#0056A3] bg-[#0056A3]/10 border-[#0056A3]/20';
      case 'Indeciso': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'Opositor': return 'text-rose-600 bg-rose-50 border-rose-200';
      default: return 'text-slate-500 bg-slate-50 border-slate-200';
    }
  };

  const filteredEleitores = useMemo(() => {
    return eleitores.filter((e: any) => 
      e.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.interessePrincipal || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [eleitores, searchTerm]);

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold text-[#002B5C]">Base de Eleitores</h1>
          <div className="flex items-center gap-2 mt-2">
            <p className="text-slate-500">Inteligência geográfica e segmentação eleitoral</p>
            <span className="w-1 h-1 rounded-full bg-slate-300"></span>
            <div className="flex items-center gap-1.5 text-[#0056A3] font-medium text-sm">
              <Shield size={14} /> Conformidade TSE 2024
            </div>
          </div>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-6 py-3 bg-[#0056A3] hover:bg-[#002B5C] text-white rounded-xl font-medium transition-all shadow-lg shadow-[#0056A3]/20"
        >
          <Plus size={20} />
          Novo Eleitor
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Base', value: eleitores.length, icon: Users, color: 'text-[#0056A3]', bg: 'bg-[#0056A3]/10' },
          { label: 'Apoiadores', value: eleitores.filter((e: any) => e.sentimento === 'Apoiador').length, icon: Heart, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Indecisos', value: eleitores.filter((e: any) => e.sentimento === 'Indeciso').length, icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Opositores', value: eleitores.filter((e: any) => e.sentimento === 'Opositor').length, icon: Shield, color: 'text-rose-600', bg: 'bg-rose-50' },
        ].map((stat, i) => (
          <div key={i} className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2 rounded-lg ${stat.bg} ${stat.color}`}>
                <stat.icon size={20} />
              </div>
            </div>
            <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
            <h3 className="text-3xl font-bold text-[#002B5C] mt-1 tracking-tight">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-100 space-y-6 shadow-sm">
            <div className="flex flex-col md:flex-row gap-4 justify-between">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Buscar por nome ou interesse..." 
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0056A3]/20"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <button className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-100 font-medium text-sm">
                  <Filter size={18} />
                  Filtros
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-slate-400 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                    <th className="pb-4 font-bold">Eleitor / Sentimento</th>
                    <th className="pb-4 font-bold">Vínculo (Apoiador)</th>
                    <th className="pb-4 font-bold">Região / Local</th>
                    <th className="pb-4 font-bold">Status TSE</th>
                    <th className="pb-4 font-bold text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-12">
                        <div className="flex flex-col items-center justify-center gap-3 text-slate-400">
                          <Loader2 className="w-8 h-8 animate-spin text-[#0056A3]" />
                          <p className="text-sm font-medium">Sincronizando base de dados...</p>
                        </div>
                      </td>
                    </tr>
                  ) : filteredEleitores.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400 text-sm italic">
                        Nenhum eleitor encontrado na base de dados.
                      </td>
                    </tr>
                  ) : (
                    filteredEleitores.map((eleitor: any) => (
                      <tr key={eleitor.id} className="group hover:bg-slate-50/80 transition-all cursor-default">
                        <td className="py-5">
                          <div className="flex items-center gap-4">
                            <div className="relative">
                              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center text-[#0056A3] font-bold text-lg shadow-sm border border-slate-200 group-hover:border-[#0056A3]/30 transition-all">
                                {eleitor.nome.charAt(0)}
                              </div>
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="text-[#002B5C] font-bold text-base">{eleitor.nome}</p>
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase border shadow-sm ${getSentimentColor(eleitor.sentimento)}`}>
                                  {eleitor.sentimento}
                                </span>
                                <span className="text-xs text-slate-400 font-medium">{eleitor.whatsapp}</span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-5">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-[#0056A3]"></div>
                            <span className="text-slate-700 text-sm font-bold">
                              {eleitor.voluntario?.nomeCompleto || 'Cadastro Direto'}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 font-medium mt-1 uppercase tracking-tighter">Responsável pela Indicação</p>
                        </td>
                        <td className="py-5">
                          <div className="flex flex-col gap-1">
                            <span className="text-[#002B5C] text-sm font-semibold flex items-center gap-1.5">
                              <MapPin size={14} className="text-[#0056A3]" />
                              {eleitor.bairro || 'Sem Bairro'}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium px-5">{eleitor.cidade} - {eleitor.estado}</span>
                          </div>
                        </td>
                        <td className="py-5">
                          <div className="flex gap-1.5">
                            {(eleitor.tituloEleitor) ? (
                              <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg border border-blue-100 group-hover:scale-110 transition-transform" title="Título de Eleitor Cadastrado">
                                <FileText size={16} />
                              </div>
                            ) : null}
                            {(eleitor.endereco && eleitor.cep) ? (
                              <div className="p-1.5 bg-green-50 text-green-600 rounded-lg border border-green-100 group-hover:scale-110 transition-transform" title="Endereço Completo (Heatmap)">
                                <MapPin size={16} />
                              </div>
                            ) : null}
                          </div>
                        </td>
                        <td className="py-5 text-right">
                          <button 
                            onClick={() => handleOpenModal(eleitor)}
                            className="p-2.5 text-slate-400 hover:text-[#0056A3] hover:bg-white rounded-xl transition-all shadow-sm border border-transparent hover:border-slate-200"
                          >
                            <MoreHorizontal size={20} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-[#002B5C]">Inteligência Geográfica</h3>
              <div className="flex bg-slate-100 p-1 rounded-lg">
                <button 
                  onClick={() => setHeatmapMode('individual')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${heatmapMode === 'individual' ? 'bg-white text-[#0056A3] shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Individual
                </button>
                <button 
                  onClick={() => setHeatmapMode('bairro')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${heatmapMode === 'bairro' ? 'bg-white text-[#0056A3] shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Por Bairro
                </button>
              </div>
            </div>
            
            <div className="aspect-square rounded-xl overflow-hidden border border-slate-200 z-0">
              <MapContainer 
                center={heatmapData.length > 0 && !isNaN(Number(heatmapData[0]?.lat)) ? [Number(heatmapData[0].lat), Number(heatmapData[0].lng)] : [-23.5505, -46.6333]} 
                zoom={heatmapMode === 'bairro' ? 12 : 14} 
                style={{ height: '100%', width: '100%' }}
                scrollWheelZoom={false}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {heatmapData.map((point: any, i) => (
                  <CircleMarker 
                    key={i}
                    center={[point.lat, point.lng]}
                    radius={heatmapMode === 'bairro' ? 15 + (Math.sqrt(point.count || 0) * 5) : 8 + ((point.weight || 0) * 10)}
                    fillColor={
                      heatmapMode === 'bairro' ? '#0056A3' :
                      point.info?.sentiment === 'Apoiador' ? '#10b981' : 
                      point.info?.sentiment === 'Opositor' ? '#f43f5e' : '#f59e0b'
                    }
                    color="white"
                    weight={2}
                    fillOpacity={heatmapMode === 'bairro' ? 0.4 : 0.6}
                  >
                    <Popup>
                      <div className="text-xs font-sans">
                        {heatmapMode === 'bairro' ? (
                          <>
                            <p className="font-bold text-[#002B5C] uppercase">{point.bairro}</p>
                            <p className="text-slate-500 mt-1">{point.count} eleitores mapeados</p>
                            <p className="text-[#0056A3] font-bold mt-1">Peso de Influência: {point.weight.toFixed(1)}</p>
                          </>
                        ) : (
                          <>
                            <p className="font-bold text-[#002B5C] uppercase">{point.info?.sentiment}</p>
                            <p className="text-slate-500 mt-1">Interesse: {point.info?.interest || 'Geral'}</p>
                          </>
                        )}
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}
              </MapContainer>
            </div>
            
            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between items-center text-slate-600">
                <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500"></div> Densidade Positiva</span>
                <span className="font-medium text-[#002B5C]">Centro, Vila Nova</span>
              </div>
              <div className="flex justify-between items-center text-slate-600">
                <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-rose-500"></div> Pontos de Atrito</span>
                <span className="font-medium text-[#002B5C]">Bairro Industrial</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0056A3]/10 to-purple-50 border border-[#0056A3]/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-[#0056A3]/20 text-[#0056A3]">
                <MessageSquare size={18} />
              </div>
              <h3 className="text-[#002B5C] font-bold">IA de Sentimento</h3>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-3xl font-bold text-[#002B5C]">{sentimentSummary?.sentimentScore || 0}%</span>
                <span className="text-[10px] font-bold text-[#0056A3] uppercase tracking-widest">Favorabilidade</span>
              </div>
              <p className="text-slate-600 text-xs leading-relaxed">
                Top Interesse: <strong className="uppercase">{sentimentSummary?.topInteresse || '---'}</strong>.
                Base composta por {sentimentSummary?.counts?.apoiadores || 0} apoiadores e {sentimentSummary?.counts?.indecisos || 0} indecisos.
              </p>
              <button
                onClick={handleGenerateReport}
                disabled={isGeneratingReport}
                className="w-full py-3 bg-[#0056A3] hover:bg-[#002B5C] text-white text-xs font-bold rounded-lg transition-all shadow-md shadow-[#0056A3]/10 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isGeneratingReport ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    ANALISANDO BASE...
                  </>
                ) : (
                  <>
                    <TrendingUp size={14} />
                    GERAR RELATÓRIO ANALÍTICO IA
                  </>
                )}
              </button>
              {reportError && (
                <button
                  onClick={handleGenerateReport}
                  disabled={isGeneratingReport}
                  className="w-full py-2 text-xs font-bold text-[#0056A3] hover:underline disabled:opacity-50"
                >
                  Tentar novamente
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <EleitorModal 
        isOpen={isModalOpen} 
        eleitor={selectedEleitor}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedEleitor(null);
        }} 
        onSuccess={() => {
          fetchEleitores();
          fetchHeatmap();
          fetchSentimentSummary();
        }} 
      />

      <Dialog open={isReportModalOpen} onOpenChange={setIsReportModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-[#002B5C] flex items-center gap-2">
              <Shield className="text-[#0056A3]" />
              Relatório Analítico de Inteligência
            </DialogTitle>
          </DialogHeader>
          <div className="prose prose-slate max-w-none mt-4">
            <ReactMarkdown>{reportContent}</ReactMarkdown>
          </div>
          <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end">
            <button 
              onClick={() => setIsReportModalOpen(false)}
              className="px-6 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-sm transition-all"
            >
              FECHAR
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default EleitoresPage;