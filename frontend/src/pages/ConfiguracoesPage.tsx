import { useState } from 'react';
import { Settings, Users, FileText, Link2, Image, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  CampaignDataSection,
  TeamManagementSection,
  IntegrationsSection,
  PersonalizationSection,
  DataManagementSection,
} from '@/components/configuracoes';

type ConfigTab = 'campaign' | 'team' | 'integrations' | 'personalization' | 'data';

interface TabConfig {
  id: ConfigTab;
  label: string;
  icon: typeof Settings;
}

const tabs: TabConfig[] = [
  { id: 'campaign', label: 'Campanha', icon: FileText },
  { id: 'team', label: 'Equipe', icon: Users },
  { id: 'integrations', label: 'Integrações', icon: Link2 },
  { id: 'personalization', label: 'Personalização', icon: Image },
  { id: 'data', label: 'Dados', icon: Database },
];

export function ConfiguracoesPage() {
  const [activeTab, setActiveTab] = useState<ConfigTab>('campaign');

  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-1 bg-[#0056A3] rounded-full" />
            <span className="text-xs font-bold text-[#0056A3] uppercase tracking-widest">Administração</span>
          </div>
          <h1 className="text-4xl font-black text-[#002B5C] tracking-tight">Configurações</h1>
          <p className="text-slate-500 mt-2 font-medium">Gestão completa do sistema</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 p-1 bg-slate-50 border border-slate-200 rounded-2xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'campaign' && <CampaignDataSection />}
          {activeTab === 'team' && <TeamManagementSection />}
          {activeTab === 'integrations' && <IntegrationsSection />}
          {activeTab === 'personalization' && <PersonalizationSection />}
          {activeTab === 'data' && <DataManagementSection />}
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
            <h3 className="text-sm font-bold text-[#002B5C] mb-4">Ações Rápidas</h3>
            <div className="space-y-3">
              <Button variant="outline" className="w-full justify-between text-slate-700 hover:text-[#0056A3] hover:bg-slate-50 rounded-xl font-medium border-slate-200">
                Backup do Banco
                <Settings size={16} className="text-slate-400" />
              </Button>
              <Button variant="outline" className="w-full justify-between text-slate-700 hover:text-amber-600 hover:bg-slate-50 rounded-xl font-medium border-slate-200">
                Limpar Cache
                <Settings size={16} className="text-slate-400" />
              </Button>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0056A3]/5 to-purple-50 border border-[#0056A3]/20">
            <h3 className="text-[#002B5C] font-bold mb-4">Informações do Sistema</h3>
            <div className="space-y-3 text-xs font-mono text-slate-600">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span>Versão</span>
                <span className="text-[#0056A3] font-bold">2.0.26</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span>Build ID</span>
                <span className="text-slate-800 font-bold">#4A9F2D</span>
              </div>
              <div className="flex justify-between">
                <span>Último Sync</span>
                <span className="text-slate-800 font-bold">Hoje, 12:45</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
            <h3 className="text-sm font-bold text-[#002B5C] mb-4">Suporte</h3>
            <p className="text-xs text-slate-500 mb-4">
              Precisa de ajuda? Entre em contato com nosso suporte técnico.
            </p>
            <Button variant="outline" className="w-full text-[#0056A3] hover:bg-[#0056A3] hover:text-white rounded-xl font-medium border-[#0056A3]/30">
              CONTATAR SUPORTE
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfiguracoesPage;