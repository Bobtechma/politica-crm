import { useState, useEffect } from 'react';
import { 
  Search, Users, DollarSign, TrendingUp, Target, Filter, Plus, PieChart, Info, MoreHorizontal, ShieldCheck, Loader2
} from 'lucide-react';
import { api } from '../services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface Contribuicao {
  id: string;
  valor: number;
  data: string;
  metodo: string;
}

interface Doador {
  id: string;
  nome: string;
  valorAcumulado: number;
  classificacao: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  intencaoDoacao: string;
  cidade?: string;
  estado?: string;
  contribuicoes?: Contribuicao[];
}

import { DoadorModal } from '@/components/modals/DoadorModal';

export function DoadoresPage() {
  const [doadores, setDoadores] = useState<Doador[]>([]);
  const [stats, setStats] = useState({
    totalArrecadado: 0,
    totalDoadores: 0,
    platinumDoadores: 0
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchDoadores();
  }, []);

  const fetchDoadores = async () => {
    setLoading(true);
    try {
      const [doadoresRes, statsRes] = await Promise.all([
        api.get<Doador[]>('/doadores'),
        api.get<any>('/doadores/stats')
      ]);

      if (doadoresRes.success && doadoresRes.data) {
        setDoadores(doadoresRes.data);
      }
      
      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
      }
    } catch (error) {
      console.error('Erro ao buscar doadores', error);
      setDoadores([]);
    } finally {
      setLoading(false);
    }
  };

  const getClassStyle = (cls: string) => {
    switch (cls) {
      case 'Platinum': return 'text-indigo-600 border-indigo-200 bg-indigo-50';
      case 'Gold': return 'text-amber-600 border-amber-200 bg-amber-50';
      case 'Silver': return 'text-slate-500 border-slate-200 bg-slate-50';
      default: return 'text-orange-600 border-orange-200 bg-orange-50';
    }
  };

  const filteredDoadores = doadores.filter(d => 
    d.nome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-1 bg-[#0056A3] rounded-full" />
            <span className="text-xs font-bold text-[#0056A3] uppercase tracking-widest">Inteligência Financeira</span>
          </div>
          <h1 className="text-4xl font-bold text-[#002B5C]">Captação de Recursos</h1>
          <p className="text-slate-500 mt-2 font-medium">Monitoramento de arrecadação e doadores</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <Button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[#0056A3] hover:bg-[#002B5C] text-white px-6 h-12 rounded-xl font-medium"
          >
            <Plus className="w-5 h-5 mr-2" />
            NOVA DOAÇÃO
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Arrecadado', value: `R$ ${stats.totalArrecadado.toLocaleString()}`, icon: DollarSign, color: 'text-[#0056A3]', bg: 'bg-[#0056A3]/10' },
          { label: 'Ticket Médio', value: `R$ ${(stats.totalDoadores > 0 ? stats.totalArrecadado / stats.totalDoadores : 0).toLocaleString()}`, icon: TrendingUp, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Base de Doadores', value: stats.totalDoadores, icon: Users, color: 'text-cyan-600', bg: 'bg-cyan-50' },
          { label: 'Atingimento Meta', value: '0%', icon: Target, color: 'text-amber-600', bg: 'bg-amber-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center mb-4 ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-widest">{stat.label}</p>
            <h3 className="text-2xl font-bold text-[#002B5C] mt-1">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="relative flex-1 group w-full">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <Input 
                    placeholder="LOCALIZAR DOADOR POR NOME..." 
                    className="pl-12 h-12 bg-slate-50 border-slate-200 rounded-xl text-slate-900 font-medium"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button variant="outline" className="h-12 w-12 p-0 border-slate-200 hover:bg-slate-50 rounded-xl">
                  <Filter size={20} />
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto min-h-[300px]">
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-12 h-12 text-[#0056A3] animate-spin" />
                </div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs font-medium uppercase text-slate-500 border-b border-slate-100">
                      <th className="px-8 py-5">Doador</th>
                      <th className="px-6 py-5">Localização</th>
                      <th className="px-6 py-5">Classificação</th>
                      <th className="px-6 py-5">Valor Acumulado</th>
                      <th className="px-6 py-5">Intenção</th>
                      <th className="px-8 py-5 text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredDoadores.length > 0 ? (
                      filteredDoadores.map((doador) => (
                        <tr key={doador.id} className="hover:bg-slate-50 transition-colors cursor-pointer">
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-4">
                              <div className={cn(
                                "w-10 h-10 rounded-xl flex items-center justify-center font-medium text-sm border",
                                getClassStyle(doador.classificacao)
                              )}>
                                {doador.nome.charAt(0)}
                              </div>
                              <span className="font-medium text-[#002B5C]">{doador.nome}</span>
                            </div>
                          </td>
                          <td className="px-6 py-5">
                            <span className="text-[10px] font-bold text-slate-500 uppercase">
                              {doador.cidade ? `${doador.cidade} - ${doador.estado}` : 'Não informado'}
                            </span>
                          </td>
                          <td className="px-6 py-5">
                            <span className={cn(
                              "px-2.5 py-1 rounded-lg text-xs font-medium uppercase border",
                              getClassStyle(doador.classificacao)
                            )}>
                              {doador.classificacao}
                            </span>
                          </td>
                          <td className="px-6 py-5">
                            <span className="font-medium">R$ {doador.valorAcumulado.toLocaleString()}</span>
                          </td>
                          <td className="px-6 py-5">
                            <span className="text-slate-500 text-xs font-medium uppercase">{doador.intencaoDoacao}</span>
                          </td>
                          <td className="px-8 py-5 text-right">
                            <Button variant="ghost" size="icon" className="text-slate-500 hover:text-[#002B5C] hover:bg-slate-50 rounded-xl">
                              <MoreHorizontal size={18} />
                            </Button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-20 text-center text-slate-500 font-medium">
                          Nenhum doador encontrado
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <DollarSign size={80} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-[#0056A3] mb-3">
                <ShieldCheck size={18} />
                <span className="text-xs font-bold uppercase tracking-widest">Saldo Operacional</span>
              </div>
              <h2 className="text-4xl font-bold text-[#002B5C] mb-2">R$ {stats.totalArrecadado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
              <p className="text-slate-500 text-xs font-medium uppercase tracking-widest mb-8">
                Incremento Q4: <span className="text-[#0056A3]">+R$ 0</span>
              </p>
              <Button className="w-full h-14 bg-[#0056A3] hover:bg-[#002B5C] text-white rounded-xl font-medium uppercase text-xs tracking-widest">
                SOLICITAR REPASSE
              </Button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-[#002B5C]">Fluxo de Captação</h3>
              <PieChart size={18} className="text-slate-400" />
            </div>
            <div className="space-y-4">
              {[
                { label: 'DOADORES PF', value: stats.totalDoadores > 0 ? 100 : 0, color: 'bg-[#0056A3]' },
                { label: 'FUNDO PARTIDÁRIO', value: 0, color: 'bg-indigo-500' },
                { label: 'EVENTOS', value: 0, color: 'bg-amber-500' },
              ].map((origin, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between text-xs font-medium uppercase">
                    <span className="text-slate-500">{origin.label}</span>
                    <span className="text-[#002B5C]">{origin.value}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className={cn("h-full rounded-full", origin.color)} style={{ width: `${origin.value}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-indigo-50 rounded-2xl border border-indigo-100 p-4 flex gap-4">
            <div className="p-3 rounded-xl bg-indigo-100 text-indigo-600 h-fit">
              <Info size={20} />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Aviso Legal TSE</span>
              <p className="text-xs text-slate-500 leading-relaxed">
                Transferências acima de R$ 1.064,10 requerem identificação bancária.
              </p>
            </div>
          </div>
        </div>
      </div>
      <DoadorModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchDoadores} 
      />
    </div>
  );
}

export default DoadoresPage;