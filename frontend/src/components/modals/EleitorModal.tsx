import { useState, useEffect } from 'react';
import { X, Loader2, Save, MapPin, User, FileText, Smartphone, Sparkles } from 'lucide-react';
import { api } from '@/services/api';
import { toast } from 'sonner';

interface EleitorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  eleitor?: any; // Add this prop for editing
}

interface Apoiador {
  id: string;
  nomeCompleto: string;
}

// Helpers for masking
const maskCPF = (value: string) => {
  if (!value) return '';
  return value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})/, '$1-$2')
    .replace(/(-\d{2})\d+?$/, '$1');
};

const maskWhatsApp = (value: string) => {
  if (!value) return '';
  return value
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .replace(/(-\d{4})\d+?$/, '$1');
};

const maskCEP = (value: string) => {
  if (!value) return '';
  return value
    .replace(/\D/g, '')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .replace(/(-\d{3})\d+?$/, '$1');
};

export function EleitorModal({ isOpen, onClose, onSuccess, eleitor }: EleitorModalProps) {
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [isAiSuggested, setIsAiSuggested] = useState(false);
  const [apoiadores, setApoiadores] = useState<Apoiador[]>([]);
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    whatsapp: '',
    apoiadorId: '',
    interessePrincipal: 'Saúde',
    sentimento: 'Indeciso' as 'Apoiador' | 'Indeciso' | 'Opositor',
    endereco: '',
    bairro: '',
    cidade: '',
    estado: 'SP',
    cep: '',
    tituloEleitor: '',
    zona: '',
    secao: '',
    observacoes: ''
  });

  useEffect(() => {
    if (isOpen) {
      fetchApoiadores();
      if (eleitor) {
        setFormData({
          nome: eleitor.nome || '',
          cpf: maskCPF(eleitor.cpf || ''),
          whatsapp: maskWhatsApp(eleitor.whatsapp || ''),
          apoiadorId: eleitor.apoiadorId || '',
          interessePrincipal: eleitor.interessePrincipal || 'Saúde',
          sentimento: eleitor.sentimento || 'Indeciso',
          endereco: eleitor.endereco || '',
          bairro: eleitor.bairro || '',
          cidade: eleitor.cidade || '',
          estado: eleitor.estado || 'SP',
          cep: maskCEP(eleitor.cep || ''),
          tituloEleitor: eleitor.tituloEleitor || '',
          zona: eleitor.zona || '',
          secao: eleitor.secao || '',
          observacoes: eleitor.observacoes || ''
        });
      } else {
        setFormData({
          nome: '',
          cpf: '',
          whatsapp: '',
          apoiadorId: '',
          interessePrincipal: 'Saúde',
          sentimento: 'Indeciso',
          endereco: '',
          bairro: '',
          cidade: '',
          estado: 'SP',
          cep: '',
          tituloEleitor: '',
          zona: '',
          secao: '',
          observacoes: ''
        });
      }
    }
  }, [isOpen, eleitor]);

  const fetchApoiadores = async () => {
    try {
      // O usuário solicitou listar todos os Apoiadores (da tabela Apoiadores)
      const res = await api.get<any>('/apoiadores?limit=1000');
      if (res.success) {
        setApoiadores(res.data.items || []);
      }
    } catch (err) {
      console.error('Erro ao buscar apoiadores:', err);
    }
  };

  const handleSuggestSentiment = async () => {
    if (!formData.observacoes || formData.observacoes.length < 10) {
      toast.error('Escreva um relato mais detalhado para a IA analisar.');
      return;
    }

    setAiLoading(true);
    try {
      const res = await api.post('/eleitores/suggest-sentiment', { 
        observacoes: formData.observacoes 
      });
      
      if (res.success && res.sentimento) {
        setFormData(prev => ({ ...prev, sentimento: res.sentimento as "Indeciso" | "Apoiador" | "Opositor" }));
        setIsAiSuggested(true);
        toast.success(`IA sugere: ${res.sentimento}`);
      }
    } catch (err) {
      toast.error('Erro ao consultar IA de sentimento.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const isAddressStarted = formData.endereco || formData.bairro || formData.cep;
    const isAddressComplete = formData.endereco && formData.bairro && formData.cep && formData.cidade && formData.estado;
    const hasVoterCard = formData.tituloEleitor;

    // Must prevent saving if address is partially filled, even if they have Voter Card, to avoid incomplete heatmap data.
    if (isAddressStarted && !isAddressComplete) {
      toast.error('Para usar o endereço como base eleitoral, preencha Rua, Bairro, CEP, Cidade e Estado completos.');
      return;
    }

    if (!hasVoterCard && !isAddressComplete) {
      toast.error('Informe o Título de Eleitor OU o Endereço Completo para conformidade TSE.');
      return;
    }

    setLoading(true);

    try {
      // Sanitize data: unmask and convert empty strings to null
      const sanitizedData = {
        ...formData,
        cpf: formData.cpf.replace(/\D/g, '') || null,
        whatsapp: formData.whatsapp.replace(/\D/g, '') || null,
        cep: formData.cep.replace(/\D/g, '') || null,
        apoiadorId: formData.apoiadorId || null,
        endereco: formData.endereco.trim() || null,
        bairro: formData.bairro.trim() || null,
        cidade: formData.cidade.trim() || null,
        estado: formData.estado.trim() || null,
        tituloEleitor: formData.tituloEleitor.trim() || null,
        zona: formData.zona.trim() || null,
        secao: formData.secao.trim() || null,
        observacoes: formData.observacoes.trim() || null,
      };

      const res = eleitor 
        ? await api.put(`/eleitores/${eleitor.id}`, sanitizedData)
        : await api.post('/eleitores', sanitizedData);

      if (res.success) {
        toast.success(eleitor ? 'Eleitor atualizado com sucesso!' : 'Eleitor cadastrado com sucesso!');
        onSuccess();
        onClose();
      } else {
        toast.error(res.error || `Erro ao ${eleitor ? 'atualizar' : 'cadastrar'} eleitor`);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || 'Falha ao processar cadastro';
      if (errorMsg.includes('CPF')) {
        toast.warning('Atenção: Este CPF já existe na base!');
      } else {
        toast.error(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 text-[#333]">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-2xl font-bold text-[#002B5C]">{eleitor ? 'Editar Eleitor' : 'Novo Eleitor'}</h2>
            <p className="text-sm text-slate-500">{eleitor ? 'Atualize os dados do eleitor.' : 'Cadastre um novo eleitor.'} Informe **Título** OU **Endereço Completo**.</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X size={24} className="text-slate-400" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8">
          {/* Seção 1: Dados Pessoais */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[#0056A3] uppercase tracking-wider flex items-center gap-2">
              <User size={16} /> Dados Pessoais
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5 lg:col-span-1">
                <label className="text-sm font-medium text-slate-700">Nome Completo *</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.nome}
                  onChange={e => setFormData({...formData, nome: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">CPF *</label>
                <input 
                  required
                  type="text" 
                  placeholder="000.000.000-00"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.cpf}
                  onChange={e => setFormData({...formData, cpf: maskCPF(e.target.value)})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">WhatsApp</label>
                <input 
                  type="text" 
                  placeholder="(00) 00000-0000"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.whatsapp}
                  onChange={e => setFormData({...formData, whatsapp: maskWhatsApp(e.target.value)})}
                />
              </div>
            </div>
          </div>

          {/* Seção 2: Vínculo e Sentimento */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[#0056A3] uppercase tracking-wider flex items-center gap-2">
              <Smartphone size={16} /> Vínculo e Inteligência
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Voluntário Responsável (Apoiador)</label>
                <select 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.apoiadorId}
                  onChange={e => setFormData({...formData, apoiadorId: e.target.value})}
                >
                  <option value="">Selecione um apoiador...</option>
                  {apoiadores.map(a => (
                    <option key={a.id} value={a.id}>{a.nomeCompleto}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Interesse Principal</label>
                <select 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.interessePrincipal}
                  onChange={e => setFormData({...formData, interessePrincipal: e.target.value})}
                >
                  <option value="Saúde">Saúde</option>
                  <option value="Educação">Educação</option>
                  <option value="Segurança">Segurança</option>
                  <option value="Emprego">Emprego</option>
                  <option value="Infraestrutura">Infraestrutura</option>
                  <option value="Geral">Geral</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-slate-700">Sentimento</label>
                  {isAiSuggested && (
                    <span className="text-[10px] flex items-center gap-1 text-purple-600 font-bold bg-purple-50 px-1.5 py-0.5 rounded-full border border-purple-100">
                      <Sparkles size={10} /> IA SUGERIU
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <select 
                    className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                    value={formData.sentimento}
                    onChange={e => {
                      setFormData({...formData, sentimento: e.target.value as any});
                      setIsAiSuggested(false);
                    }}
                  >
                    <option value="Indeciso">Indeciso</option>
                    <option value="Apoiador">Apoiador</option>
                    <option value="Opositor">Opositor</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleSuggestSentiment}
                    disabled={aiLoading || !formData.observacoes}
                    className="px-3 py-2 bg-purple-50 text-purple-600 rounded-xl border border-purple-100 hover:bg-purple-100 transition-colors disabled:opacity-50 group relative"
                  >
                    {aiLoading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                      Analisar Relato
                    </span>
                  </button>
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 italic flex items-center gap-2">
                Relato do Contato (Base para IA de Sentimento)
              </label>
              <textarea 
                rows={3}
                placeholder="Ex: Demonstrou preocupação com o asfalto da rua, mas elogiou o atendimento no posto de saúde..."
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none resize-none"
                value={formData.observacoes}
                onChange={e => setFormData({...formData, observacoes: e.target.value})}
              />
            </div>
          </div>

          {/* Seção 3: Endereço (Mapa de Calor) */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[#0056A3] uppercase tracking-wider flex items-center gap-2">
              <MapPin size={16} /> Endereço e Localização
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-sm font-medium text-slate-700 flex justify-between">
                  Rua/Avenida 
                  {(!formData.tituloEleitor || formData.endereco) && <span className="text-[10px] text-rose-500 font-bold uppercase">* Obrigatório</span>}
                </label>
                <input 
                  type="text" 
                  placeholder="Rua, Número, etc."
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.endereco}
                  onChange={e => setFormData({...formData, endereco: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 flex justify-between">
                  Bairro
                  {(!formData.tituloEleitor || formData.endereco) && <span className="text-[10px] text-rose-500 font-bold uppercase">*</span>}
                </label>
                <input 
                  type="text" 
                  placeholder="Ex: Centro"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.bairro}
                  onChange={e => setFormData({...formData, bairro: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 flex justify-between">
                  CEP
                  {(!formData.tituloEleitor || formData.endereco) && <span className="text-[10px] text-rose-500 font-bold uppercase">*</span>}
                </label>
                <input 
                  type="text" 
                  placeholder="00000-000"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.cep}
                  onChange={e => setFormData({...formData, cep: maskCEP(e.target.value)})}
                />
              </div>
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Cidade *</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.cidade}
                  onChange={e => setFormData({...formData, cidade: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Estado *</label>
                <input 
                  type="text" 
                  maxLength={2}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none uppercase"
                  value={formData.estado}
                  onChange={e => setFormData({...formData, estado: e.target.value.toUpperCase()})}
                />
              </div>
            </div>
          </div>

          {/* Seção 4: Dados Eleitorais */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[#0056A3] uppercase tracking-wider flex items-center gap-2">
              <FileText size={16} /> Conformidade Eleitoral
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 flex justify-between">
                  Título de Eleitor 
                  {!formData.endereco && <span className="text-[10px] text-rose-500 font-bold uppercase">* Necessário se sem endereço</span>}
                </label>
                <input 
                  type="text" 
                  placeholder="Inscrição eleitoral"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.tituloEleitor}
                  onChange={e => setFormData({...formData, tituloEleitor: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Zona</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.zona}
                  onChange={e => setFormData({...formData, zona: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Seção</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.secao}
                  onChange={e => setFormData({...formData, secao: e.target.value})}
                />
              </div>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-4">
          <button 
            type="button"
            onClick={onClose}
            className="px-6 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition-all"
          >
            Cancelar
          </button>
          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 px-8 py-2 bg-[#0056A3] hover:bg-[#002B5C] text-white rounded-xl font-bold transition-all shadow-lg shadow-[#0056A3]/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            Salvar Eleitor
          </button>
        </div>
      </div>
    </div>
  );
}
