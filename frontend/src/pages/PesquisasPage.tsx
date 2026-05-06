import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { 
  BarChart3, Plus, Calendar, Target, Info, Trash2, 
  Send, Mail, Phone, User, ChevronDown, ChevronUp,
  Settings, BarChart, PieChart, TrendingUp, Filter,
  Download, MessageSquare, Edit, Check, X, GripVertical
} from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/services/api'
import { useAuthStore } from '@/stores/authStore'
import { 
  BarChart as RechartsBar, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart as RechartsPie, Pie, Cell, LineChart, Line
} from 'recharts'

interface Questao {
  id: number;
  pergunta: string;
  tipo: 'unica' | 'multipla' | 'escala' | 'texto';
  opcoes?: string[];
}

interface ModeloPesquisa {
  id: number;
  titulo: string;
  descricao?: string;
  tipo: 'WHATSAPP' | 'EMAIL' | 'PRESENCIAL';
  questoes: Questao[];
  ativo: boolean;
}

interface RespostaPesquisa {
  id: number;
  respondenteNome: string;
  telefone?: string;
  email?: string;
  regiao?: string;
  respostas: { questaoId: number; resposta: string | string[] | number }[];
  dataResposta: string;
}

interface Estatisticas {
  modelo: ModeloPesquisa;
  totalRespostas: number;
  estatisticas: Record<string, any>;
  porRegiao?: Record<string, number>;
}

const COLORS = ['#0056A3', '#42A5F5', '#002B5C', '#7C93C3', '#E8B4B8', '#F4A261', '#2A9D8F'];

export function PesquisasPage() {
  const { canAccess } = useAuthStore();
  const [modelos, setModelos] = useState<ModeloPesquisa[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'modelos' | 'resultados' | 'disparos' | 'graficos'>('modelos');
  
  const [showModelModal, setShowModelModal] = useState(false);
  const [editingModel, setEditingModel] = useState<ModeloPesquisa | null>(null);
  const [modelForm, setModelForm] = useState({
    titulo: '',
    descricao: '',
    tipo: 'PRESENCIAL' as 'WHATSAPP' | 'EMAIL' | 'PRESENCIAL',
    questoes: [] as Questao[]
  });

  const [selectedModel, setSelectedModel] = useState<ModeloPesquisa | null>(null);
  const [estatisticas, setEstatisticas] = useState<Estatisticas | null>(null);
  const [respostas, setRespostas] = useState<RespostaPesquisa[]>([]);
  
  const [filtros, setFiltros] = useState({
    regiao: '',
    dataInicio: '',
    dataFim: '',
    pesquisador: ''
  });

  const canEdit = canAccess('pesquisas', 'escrever');

  useEffect(() => {
    loadModelos();
  }, []);

  useEffect(() => {
    if (selectedModel) {
      loadEstatisticas(selectedModel.id);
      loadRespostas(selectedModel.id);
    }
  }, [selectedModel, filtros]);

  const loadModelos = async () => {
    try {
      const response = await api.get('/modelos-pesquisa');
      if (response.success) {
        setModelos((response.data as ModeloPesquisa[]) || []);
      }
    } catch (error) {
      console.error('Erro ao carregar modelos', error);
    } finally {
      setLoading(false);
    }
  };

  const loadEstatisticas = async (id: number) => {
    try {
      const params = new URLSearchParams();
      if (filtros.regiao) params.append('regiao', filtros.regiao);
      if (filtros.dataInicio) params.append('dataInicio', filtros.dataInicio);
      if (filtros.dataFim) params.append('dataFim', filtros.dataFim);
      
      const response = await api.get(`/modelos-pesquisa/${id}/estatisticas?${params}`);
      if (response.success) {
        setEstatisticas(response.data as Estatisticas);
      }
    } catch (error) {
      console.error('Erro ao carregar estatísticas', error);
    }
  };

  const loadRespostas = async (id: number) => {
    try {
      const params = new URLSearchParams();
      if (filtros.regiao) params.append('regiao', filtros.regiao);
      if (filtros.dataInicio) params.append('dataInicio', filtros.dataInicio);
      if (filtros.dataFim) params.append('dataFim', filtros.dataFim);
      
      const response = await api.get(`/modelos-pesquisa/${id}/respostas?${params}`);
      if (response.success) {
        setRespostas((response.data as RespostaPesquisa[]) || []);
      }
    } catch (error) {
      console.error('Erro ao carregar respostas', error);
    }
  };

  const handleSaveModel = async () => {
    if (!modelForm.titulo || modelForm.questoes.length === 0) {
      toast.error('Título e pelo menos uma questão são obrigatórios');
      return;
    }

    try {
      const payload = {
        ...modelForm,
        questoes: modelForm.questoes.map((q, i) => ({ ...q, id: i + 1 }))
      };

      let response;
      if (editingModel) {
        response = await api.put(`/modelos-pesquisa/${editingModel.id}`, payload);
      } else {
        response = await api.post('/modelos-pesquisa', payload);
      }

      if (response.success) {
        toast.success(editingModel ? 'Modelo atualizado' : 'Modelo criado');
        setShowModelModal(false);
        resetForm();
        loadModelos();
      } else {
        toast.error(response.error || 'Erro ao salvar modelo');
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao salvar modelo');
    }
  };

  const handleDeleteModel = async (id: number) => {
    if (!confirm('Deseja excluir este modelo?')) return;
    try {
      const response = await api.delete(`/modelos-pesquisa/${Number(id)}`);
      if (response.success) {
        toast.success('Modelo removido');
        loadModelos();
      }
    } catch (error) {
      toast.error('Erro ao remover modelo');
    }
  };

  const handleDisparar = async (tipo: 'WHATSAPP' | 'EMAIL' | 'PRESENCIAL') => {
    if (!selectedModel) return;
    toast.info(`Disparo via ${tipo} iniciado...`);
  };

  const resetForm = () => {
    setModelForm({ titulo: '', descricao: '', tipo: 'PRESENCIAL', questoes: [] });
    setEditingModel(null);
  };

  const addQuestao = () => {
    setModelForm(prev => ({
      ...prev,
      questoes: [...prev.questoes, { id: prev.questoes.length + 1, pergunta: '', tipo: 'unica', opcoes: [] }]
    }));
  };

  const updateQuestao = (index: number, updates: Partial<Questao>) => {
    setModelForm(prev => ({
      ...prev,
      questoes: prev.questoes.map((q, i) => i === index ? { ...q, ...updates } : q)
    }));
  };

  const removeQuestao = (index: number) => {
    setModelForm(prev => ({
      ...prev,
      questoes: prev.questoes.filter((_, i) => i !== index)
    }));
  };

  const addOpcao = (questaoIndex: number) => {
    const novaOpcao = `Opção ${(modelForm.questoes[questaoIndex].opcoes?.length || 0) + 1}`;
    updateQuestao(questaoIndex, { opcoes: [...(modelForm.questoes[questaoIndex].opcoes || []), novaOpcao] });
  };

  const updateOpcao = (questaoIndex: number, opcaoIndex: number, valor: string) => {
    const opcoes = [...(modelForm.questoes[questaoIndex].opcoes || [])];
    opcoes[opcaoIndex] = valor;
    updateQuestao(questaoIndex, { opcoes });
  };

  const getTipoIcon = (tipo: string) => {
    switch (tipo) {
      case 'WHATSAPP': return <Phone className="w-4 h-4" />;
      case 'EMAIL': return <Mail className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };

  const prepareChartData = () => {
    if (!estatisticas?.estatisticas) return [];
    
    return Object.entries(estatisticas.estatisticas).map(([id, stats]: [string, any]) => {
      const questao = estatisticas.modelo.questoes.find((q: Questao) => q.id === Number(id));
      if (!questao) return null;
      
      if (questao.tipo === 'escala') {
        return {
          nome: questao.pergunta.substring(0, 30) + '...',
          media: parseFloat(stats.media || 0)
        };
      }
      
return {
          nome: questao.pergunta.substring(0, 30) + '...',
          ...Object.entries(stats.respostas || {}).reduce<Record<string, number>>((acc, [key, value]) => {
            acc[key] = Number(value);
            return acc;
          }, {})
        };
    }).filter(Boolean);
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-1 bg-[#0056A3] rounded-full" />
            <span className="text-xs font-bold text-[#0056A3] uppercase tracking-widest">Inteligência</span>
          </div>
          <h1 className="text-4xl font-black text-[#002B5C] tracking-tight">Pesquisas de Campanha</h1>
          <p className="text-slate-500 mt-2 font-medium">Modele questionários, realice disparos e analise resultados</p>
        </div>
        {canEdit && (
          <Button 
            onClick={() => { resetForm(); setShowModelModal(true); }}
            className="bg-[#0056A3] hover:bg-[#002B5C] text-white rounded-xl px-6 py-6 h-auto font-bold shadow-lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Novo Modelo
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 p-1 bg-slate-50 border border-slate-200 rounded-2xl w-fit">
        {[
          { id: 'modelos', label: 'Modelos', icon: Settings },
          { id: 'resultados', label: 'Resultados', icon: BarChart },
          { id: 'disparos', label: 'Disparos', icon: Send },
          { id: 'graficos', label: 'Gráficos', icon: PieChart },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === tab.id 
                ? 'bg-[#0056A3] text-white shadow-md' 
                : 'text-slate-600 hover:text-[#002B5C] hover:bg-white'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'modelos' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="h-48 bg-slate-100 animate-pulse rounded-2xl" />
              ))
            ) : modelos.length === 0 ? (
              <Card className="md:col-span-3 border-dashed border-2 bg-slate-50/50">
                <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                  <BarChart3 className="w-12 h-12 text-slate-300 mb-4" />
                  <h3 className="text-xl font-bold text-slate-600">Nenhum modelo criado</h3>
                  <p className="text-slate-500 mt-2 max-w-sm">
                    Crie modelos de pesquisa para começar a coletar dados da campanha
                  </p>
                </CardContent>
              </Card>
            ) : (
              modelos.map((modelo) => (
                <Card key={modelo.id} className="border border-slate-100 shadow-sm hover:shadow-md transition-all">
                  <CardHeader className="bg-gradient-to-r from-[#0056A3]/10 to-transparent p-6 pb-4">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        {getTipoIcon(modelo.tipo)}
                        <span className="text-xs font-medium text-slate-500 uppercase">{modelo.tipo}</span>
                      </div>
                      {canEdit && (
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={() => { setEditingModel(modelo); setModelForm({ titulo: modelo.titulo, descricao: modelo.descricao || '', tipo: modelo.tipo, questoes: modelo.questoes }); setShowModelModal(true); }}
                          >
                            <Edit className="w-4 h-4 text-slate-400" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={() => handleDeleteModel(modelo.id)}
                          >
                            <Trash2 className="w-4 h-4 text-rose-400" />
                          </Button>
                        </div>
                      )}
                    </div>
                    <CardTitle className="text-lg font-bold text-[#002B5C] mt-2">{modelo.titulo}</CardTitle>
                    {modelo.descricao && (
                      <CardDescription className="text-slate-500 mt-1">{modelo.descricao}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="p-6 pt-4">
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                          <Target className="w-4 h-4 text-slate-500" />
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase">Questões</p>
                          <p className="font-bold text-[#002B5C]">{modelo.questoes?.length || 0}</p>
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="ml-auto text-xs font-medium"
                        onClick={() => { setSelectedModel(modelo); setActiveTab('resultados'); }}
                      >
                        Ver Detalhes
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'resultados' && (
        <div className="space-y-6">
          {!selectedModel ? (
            <Card className="border-dashed border-2 bg-slate-50/50">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <Target className="w-12 h-12 text-slate-300 mb-4" />
                <h3 className="text-xl font-bold text-slate-600">Selecione um modelo</h3>
                <p className="text-slate-500 mt-2">Escolha um modelo acima para ver seus resultados</p>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card className="border border-slate-100 shadow-sm">
                <CardHeader className="bg-slate-50 border-b border-slate-100">
                  <CardTitle className="text-[#002B5C]">{selectedModel.titulo}</CardTitle>
                  <CardDescription>{selectedModel.questoes?.length || 0} questões configuradas</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-[#0056A3]/5 border border-[#0056A3]/10">
                      <div className="w-12 h-12 rounded-xl bg-[#0056A3] flex items-center justify-center text-white font-bold text-lg">
                        {estatisticas?.totalRespostas || 0}
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase">Total Respostas</p>
                        <p className="text-sm font-semibold text-[#002B5C]">_questionários</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50 border border-green-100">
                      <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center text-white">
                        <Check className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase">WhatsApp</p>
                        <p className="text-sm font-semibold text-green-600">Disponível</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-blue-50 border border-blue-100">
                      <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center text-white">
                        <Mail className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase">Email</p>
                        <p className="text-sm font-semibold text-blue-600">Configurado</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-purple-50 border border-purple-100">
                      <div className="w-12 h-12 rounded-xl bg-purple-500 flex items-center justify-center text-white">
                        <User className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase">Presencial</p>
                        <p className="text-sm font-semibold text-purple-600">Ativo</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border border-slate-100 shadow-sm">
                <CardHeader className="bg-slate-50 border-b border-slate-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-[#002B5C]">Filtros</CardTitle>
                      <CardDescription>Refine os resultados por região ou período</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Filter size={16} />
                      Aplicar
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-slate-500 uppercase">Região</Label>
                      <select 
                        value={filtros.regiao}
                        onChange={(e) => setFiltros(prev => ({ ...prev, regiao: e.target.value }))}
                        className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-4 font-medium text-slate-900"
                      >
                        <option value="">Todas</option>
                        <option value="Zona Norte">Zona Norte</option>
                        <option value="Zona Sul">Zona Sul</option>
                        <option value="Centro">Centro</option>
                        <option value="Interior">Interior</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-slate-500 uppercase">Data Início</Label>
                      <Input 
                        type="date" 
                        value={filtros.dataInicio}
                        onChange={(e) => setFiltros(prev => ({ ...prev, dataInicio: e.target.value }))}
                        className="h-11 bg-slate-50 border-slate-200 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-slate-500 uppercase">Data Fim</Label>
                      <Input 
                        type="date" 
                        value={filtros.dataFim}
                        onChange={(e) => setFiltros(prev => ({ ...prev, dataFim: e.target.value }))}
                        className="h-11 bg-slate-50 border-slate-200 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-slate-500 uppercase">Pesquisador</Label>
                      <Input 
                        placeholder="Nome do pesquisador"
                        value={filtros.pesquisador}
                        onChange={(e) => setFiltros(prev => ({ ...prev, pesquisador: e.target.value }))}
                        className="h-11 bg-slate-50 border-slate-200 rounded-xl"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      )}

      {activeTab === 'disparos' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group" onClick={() => handleDisparar('WHATSAPP')}>
            <CardContent className="p-8 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <MessageSquare className="w-8 h-8" />
              </div>
              <CardTitle className="text-[#002B5C] mb-2">Disparo via WhatsApp</CardTitle>
              <CardDescription>Envie o questionário diretamente pelo WhatsApp para sua base de contatos</CardDescription>
              <Button variant="outline" className="mt-6 gap-2">
                <Send className="w-4 h-4" />
                Iniciar Disparo
              </Button>
            </CardContent>
          </Card>

          <Card className="border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group" onClick={() => handleDisparar('EMAIL')}>
            <CardContent className="p-8 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Mail className="w-8 h-8" />
              </div>
              <CardTitle className="text-[#002B5C] mb-2">Disparo via E-mail</CardTitle>
              <CardDescription>Envie o link da pesquisa por e-mail para sua lista de contatos</CardDescription>
              <Button variant="outline" className="mt-6 gap-2">
                <Send className="w-4 h-4" />
                Iniciar Disparo
              </Button>
            </CardContent>
          </Card>

          <Card className="border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group" onClick={() => handleDisparar('PRESENCIAL')}>
            <CardContent className="p-8 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <User className="w-8 h-8" />
              </div>
              <CardTitle className="text-[#002B5C] mb-2">Pesquisa Presencial</CardTitle>
              <CardDescription>Colete respostas offline e sincronize depois com o sistema</CardDescription>
              <Button variant="outline" className="mt-6 gap-2">
                <BarChart3 className="w-4 h-4" />
                Modo Presencial
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'graficos' && (
        <div className="space-y-6">
          {estatisticas && Object.keys(estatisticas.estatisticas || {}).length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border border-slate-100 shadow-sm p-6">
                <CardHeader className="p-0 mb-6">
                  <CardTitle className="text-lg font-bold text-[#002B5C]">Médias por Questão</CardTitle>
                </CardHeader>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsBar data={prepareChartData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="nome" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="media" fill="#0056A3" radius={[4, 4, 0, 0]} />
                    </RechartsBar>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="border border-slate-100 shadow-sm p-6">
                <CardHeader className="p-0 mb-6">
                  <CardTitle className="text-lg font-bold text-[#002B5C]">Respostas por Região</CardTitle>
                </CardHeader>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPie>
                      <Pie
                        data={Object.entries(estatisticas.porRegiao || {}).map(([name, value]) => ({ name, value }))}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {Object.keys(estatisticas.porRegiao || {}).map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </RechartsPie>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="border border-slate-100 shadow-sm p-6 lg:col-span-2">
                <CardHeader className="p-0 mb-6">
                  <CardTitle className="text-lg font-bold text-[#002B5C]">Evolução das Respostas</CardTitle>
                </CardHeader>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={respostas.map((r, i) => ({ data: new Date(r.dataResposta).toLocaleDateString(), respostas: i + 1 }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="data" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="respostas" stroke="#0056A3" strokeWidth={2} dot={{ fill: '#0056A3' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          ) : (
            <Card className="border-dashed border-2 bg-slate-50/50">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <PieChart className="w-12 h-12 text-slate-300 mb-4" />
                <h3 className="text-xl font-bold text-slate-600">Sem dados para exibir</h3>
                <p className="text-slate-500 mt-2 max-w-sm">
                  Realize pesquisas e colete respostas para visualizar gráficos e análises
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <Dialog open={showModelModal} onOpenChange={setShowModelModal}>
        <DialogContent className="p-0 overflow-hidden bg-white border-slate-200 text-[#002B5C] max-w-2xl rounded-2xl">
          <div className="h-2 bg-gradient-to-r from-[#0056A3] to-[#42A5F5]" />
          <DialogHeader className="p-8 pb-0">
            <DialogTitle className="text-2xl font-bold uppercase">
              {editingModel ? 'Editar Modelo' : 'Novo Modelo de Pesquisa'}
            </DialogTitle>
            <DialogDescription className="text-slate-500 font-medium uppercase text-xs mt-2">
              Configure as perguntas e o tipo de coleta
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-8 space-y-6 max-h-96 overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-500 uppercase">Título</Label>
                <Input 
                  placeholder="Nome do modelo"
                  value={modelForm.titulo}
                  onChange={(e) => setModelForm(prev => ({ ...prev, titulo: e.target.value }))}
                  className="bg-slate-50 border-slate-200 rounded-xl h-12"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-500 uppercase">Tipo de Disparo</Label>
                <select 
                  value={modelForm.tipo}
                  onChange={(e) => setModelForm(prev => ({ ...prev, tipo: e.target.value as any }))}
                  className="w-full h-12 bg-slate-50 border border-slate-200 rounded-xl px-4 font-medium"
                >
                  <option value="PRESENCIAL">Presencial</option>
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="EMAIL">E-mail</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-500 uppercase">Descrição (opcional)</Label>
              <Input 
                placeholder="Descreva o objetivo da pesquisa"
                value={modelForm.descricao}
                onChange={(e) => setModelForm(prev => ({ ...prev, descricao: e.target.value }))}
                className="bg-slate-50 border-slate-200 rounded-xl h-12"
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold text-slate-500 uppercase">Questões</Label>
                <Button variant="outline" size="sm" onClick={addQuestao} className="gap-1">
                  <Plus size={14} />
                  Adicionar
                </Button>
              </div>

              {modelForm.questoes.map((questao, index) => (
                <div key={index} className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-3">
                  <div className="flex items-center gap-2">
                    <GripVertical className="w-4 h-4 text-slate-400 cursor-grab" />
                    <Input 
                      placeholder={`Pergunta ${index + 1}`}
                      value={questao.pergunta}
                      onChange={(e) => updateQuestao(index, { pergunta: e.target.value })}
                      className="flex-1 bg-white border-slate-200 rounded-lg h-10"
                    />
                    <select 
                      value={questao.tipo}
                      onChange={(e) => updateQuestao(index, { tipo: e.target.value as any })}
                      className="h-10 bg-white border border-slate-200 rounded-lg px-3 text-xs"
                    >
                      <option value="unica">Única escolha</option>
                      <option value="multipla">Múltipla escolha</option>
                      <option value="escala">Escala 1-10</option>
                      <option value="texto">Texto livre</option>
                    </select>
                    <Button variant="ghost" size="icon" onClick={() => removeQuestao(index)} className="h-10 w-10 text-rose-400">
                      <X size={16} />
                    </Button>
                  </div>
                  
                  {(questao.tipo === 'unica' || questao.tipo === 'multipla') && (
                    <div className="pl-6 space-y-2">
                      <p className="text-[10px] font-medium text-slate-400 uppercase">Opções</p>
                      {questao.opcoes?.map((opcao, opIndex) => (
                        <div key={opIndex} className="flex items-center gap-2">
                          <Input 
                            value={opcao}
                            onChange={(e) => updateOpcao(index, opIndex, e.target.value)}
                            className="h-8 bg-white border-slate-200 rounded-lg text-sm"
                            placeholder={`Opção ${opIndex + 1}`}
                          />
                        </div>
                      ))}
                      <Button variant="ghost" size="sm" onClick={() => addOpcao(index)} className="text-xs text-[#0056A3]">
                        + Adicionar opção
                      </Button>
                    </div>
                  )}
                </div>
              ))}

              {modelForm.questoes.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-sm border-2 border-dashed border-slate-100 rounded-xl">
                  Nenhuma questão adicionada. Clique em "Adicionar" para criar.
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="p-8 pt-0 gap-3">
            <Button 
              variant="ghost" 
              onClick={() => { setShowModelModal(false); resetForm(); }}
              className="rounded-xl font-medium text-xs uppercase"
            >
              CANCELAR
            </Button>
            <Button 
              onClick={handleSaveModel}
              className="bg-[#0056A3] hover:bg-[#002B5C] text-white font-bold uppercase text-xs rounded-xl px-8"
            >
              {editingModel ? 'ATUALIZAR' : 'CRIAR MODELO'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}