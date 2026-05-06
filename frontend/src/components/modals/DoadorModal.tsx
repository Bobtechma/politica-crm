import { useState, useEffect } from 'react';
import { X, Loader2, Save, User, FileText, DollarSign, Briefcase, MapPin, Smartphone } from 'lucide-react';
import { api } from '@/services/api';
import { toast } from 'sonner';

interface DoadorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface Apoiador {
  id: string;
  nomeCompleto: string;
}

// Helpers for masking
const maskCPF = (value: string) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})/, '$1-$2')
    .replace(/(-\d{2})\d+?$/, '$1');
};

const maskWhatsApp = (value: string) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .replace(/(-\d{4})\d+?$/, '$1');
};

const maskCEP = (value: string) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .replace(/(-\d{3})\d+?$/, '$1');
};

export function DoadorModal({ isOpen, onClose, onSuccess }: DoadorModalProps) {
  const [loading, setLoading] = useState(false);
  const [apoiadores, setApoiadores] = useState<Apoiador[]>([]);
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    email: '',
    whatsapp: '',
    dataNascimento: '',
    profissao: '',
    genero: '',
    origemRecurso: 'Recursos Próprios',
    naturezaDoacao: 'Financeira',
    classificacao: 'Bronze',
    intencaoDoacao: 'Provável',
    endereco: '',
    bairro: '',
    cidade: '',
    estado: 'SP',
    cep: '',
    valorInicial: '',
    metodoInicial: 'Pix',
    apoiadorId: ''
  });

  const [isSearchingCep, setIsSearchingCep] = useState(false);


  useEffect(() => {
    if (isOpen) {
      fetchApoiadores();
    }
  }, [isOpen]);

  const fetchApoiadores = async () => {
    try {
      const res = await api.get<any>('/apoiadores?limit=1000');
      if (res.success) {
        setApoiadores(res.data.items || []);
      }
    } catch (err) {
      console.error('Erro ao buscar apoiadores:', err);
    }
  };
  const handleCEPBlur = async () => {
    const cep = formData.cep.replace(/\D/g, '');
    if (cep.length === 8) {
      setIsSearchingCep(true);
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();
        
        if (!data.erro) {
          setFormData(prev => ({
            ...prev,
            endereco: data.logradouro || prev.endereco,
            bairro: data.bairro || prev.bairro,
            cidade: data.localidade || prev.cidade,
            estado: data.uf || prev.estado
          }));
          toast.success('Endereço localizado!');
        } else {
          toast.error('CEP não encontrado');
        }
      } catch (error) {
        console.error('Erro ao buscar CEP:', error);
        toast.error('Erro ao buscar endereço pelo CEP');
      } finally {
        setIsSearchingCep(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação de endereço completo (mínimo para TSE)
    if (!formData.endereco || !formData.bairro || !formData.cep) {
      toast.error('Endereço, Bairro e CEP são obrigatórios para doadores (Conformidade TSE).');
      return;
    }

    setLoading(true);

    try {
      const res = await api.post('/doadores', formData);
      if (res.success) {
        if (res.warning) {
          toast.warning(res.warning);
        } else {
          toast.success('Doador cadastrado com sucesso!');
        }
        onSuccess();
        onClose();
      } else {
        toast.error(res.error || 'Erro ao cadastrar doador');
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || 'Falha ao processar cadastro';
      if (errorMsg.includes('CPF')) {
        toast.warning('Atenção: Este CPF já existe na base de doadores!');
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
            <h2 className="text-2xl font-bold text-[#002B5C]">Novo Doador</h2>
            <p className="text-sm text-slate-500">Cadastro de doadores com conformidade eleitoral e vínculo de voluntário.</p>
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
              <User size={16} /> Identificação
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
                <label className="text-sm font-medium text-slate-700">Data de Nascimento</label>
                <input 
                  type="date" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.dataNascimento}
                  onChange={e => setFormData({...formData, dataNascimento: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Gênero</label>
                <select 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.genero}
                  onChange={e => setFormData({...formData, genero: e.target.value})}
                >
                  <option value="">Selecione...</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Feminino">Feminino</option>
                  <option value="Outro">Outro</option>
                  <option value="Prefiro não dizer">Prefiro não dizer</option>
                </select>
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
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">E-mail</label>
                <input 
                  type="email" 
                  placeholder="exemplo@email.com"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* Seção 2: Vínculo e Ocupação */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[#0056A3] uppercase tracking-wider flex items-center gap-2">
              <Smartphone size={16} /> Vínculo e Atividade
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Voluntário Responsável (Quem trouxe?)</label>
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
                <label className="text-sm font-medium text-slate-700">Profissão / Ocupação *</label>
                <input 
                  required
                  type="text" 
                  placeholder="Ex: Engenheiro, Professor, Autônomo"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.profissao}
                  onChange={e => setFormData({...formData, profissao: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Intenção de Doação</label>
                <select 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.intencaoDoacao}
                  onChange={e => setFormData({...formData, intencaoDoacao: e.target.value})}
                >
                  <option value="Altamente Provável">Altamente Provável</option>
                  <option value="Provável">Provável</option>
                  <option value="Improvável">Improvável</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 font-bold text-[#0056A3]">Origem dos Recursos (Compliance TSE) *</label>
                <select 
                  required
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.origemRecurso}
                  onChange={e => setFormData({...formData, origemRecurso: e.target.value})}
                >
                  <option value="Recursos Próprios">Recursos Próprios</option>
                  <option value="Doação de Terceiros">Doação de Terceiros</option>
                  <option value="Atividade Comercial">Atividade Comercial</option>
                  <option value="Rendimentos de Aplicações">Rendimentos de Aplicações</option>
                  <option value="Sobras de Campanha">Sobras de Campanha</option>
                  <option value="Outros">Outros</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 font-bold text-[#0056A3]">Natureza da Doação (TSE) *</label>
                <select 
                  required
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.naturezaDoacao}
                  onChange={e => setFormData({...formData, naturezaDoacao: e.target.value})}
                >
                  <option value="Financeira">Financeira (Dinheiro/Pix/Cartão)</option>
                  <option value="Bens/Serviços">Bens/Serviços (Estimável em Dinheiro)</option>
                  <option value="Cessão Temporária">Cessão Temporária de Bens</option>
                </select>
              </div>
            </div>
          </div>

          {/* Seção 3: Endereço (Compliance) */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[#0056A3] uppercase tracking-wider flex items-center gap-2">
              <MapPin size={16} /> Endereço de Residência (Obrigatório TSE)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Rua/Avenida *</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.endereco}
                  onChange={e => setFormData({...formData, endereco: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Bairro *</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.bairro}
                  onChange={e => setFormData({...formData, bairro: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">CEP *</label>
                <div className="relative">
                  <input 
                    required
                    type="text" 
                    placeholder="00000-000"
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                    value={formData.cep}
                    onChange={e => setFormData({...formData, cep: maskCEP(e.target.value)})}
                    onBlur={handleCEPBlur}
                  />
                  {isSearchingCep && (
                    <div className="absolute right-3 top-2.5">
                      <Loader2 size={16} className="animate-spin text-[#0056A3]" />
                    </div>
                  )}
                </div>

              </div>
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Cidade</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.cidade}
                  onChange={e => setFormData({...formData, cidade: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Estado</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.estado}
                  onChange={e => setFormData({...formData, estado: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* Seção 4: Doação Inicial (Automação Financeira) */}
          <div className="space-y-4 p-6 bg-blue-50/50 rounded-2xl border border-blue-100">
            <h3 className="text-sm font-semibold text-[#0056A3] uppercase tracking-wider flex items-center gap-2">
              <DollarSign size={16} /> Lançamento Automático de Contribuição
            </h3>
            <p className="text-xs text-blue-600 mb-4">Ao preencher o valor, um lançamento financeiro "Confirmado" será gerado no fluxo de caixa do doador.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Valor da Doação (R$)</label>
                <input 
                  type="number" 
                  step="0.01"
                  placeholder="0,00"
                  className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.valorInicial}
                  onChange={e => setFormData({...formData, valorInicial: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Método de Pagamento</label>
                <select 
                  className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0056A3]/20 outline-none"
                  value={formData.metodoInicial}
                  onChange={e => setFormData({...formData, metodoInicial: e.target.value})}
                >
                  <option value="Pix">Pix</option>
                  <option value="Transferência">Transferência</option>
                  <option value="Espécie">Espécie</option>
                  <option value="Cartão de Crédito">Cartão de Crédito</option>
                  <option value="Outros">Outros</option>
                </select>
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
            Salvar Doador
          </button>
        </div>
      </div>
    </div>
  );
}
