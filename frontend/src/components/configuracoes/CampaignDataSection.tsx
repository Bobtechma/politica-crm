import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Users, Building, Hash, FileText, Loader2, Save } from 'lucide-react';

interface CampaignDataProps {
  initialData?: {
    nomeCandidato: string;
    cargo: string;
    numero: string;
    partido: string;
    coligacao: string;
    cnpj: string;
  };
}

export function CampaignDataSection({ initialData }: CampaignDataProps) {
  const [formData, setFormData] = useState(initialData || {
    nomeCandidato: '',
    cargo: '',
    numero: '',
    partido: '',
    coligacao: '',
    cnpj: '',
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSaving(false);
  };

  return (
    <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-[#0056A3]/10 text-[#0056A3] flex items-center justify-center">
          <Users size={20} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-[#002B5C]">Dados da Campanha</h3>
          <p className="text-xs text-slate-500 font-medium">Informações do candidato ou mandato</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Nome do Candidato / Político</Label>
          <div className="relative">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <Input
              placeholder="Nome completo"
              value={formData.nomeCandidato}
              onChange={(e) => handleChange('nomeCandidato', e.target.value)}
              className="pl-10 bg-slate-50 border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Cargo Pretendido</Label>
          <div className="relative">
            <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <Input
              placeholder="Ex: Prefeito, Vereador, Deputado"
              value={formData.cargo}
              onChange={(e) => handleChange('cargo', e.target.value)}
              className="pl-10 bg-slate-50 border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Número Electoral</Label>
          <div className="relative">
            <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <Input
              placeholder="00"
              value={formData.numero}
              onChange={(e) => handleChange('numero', e.target.value)}
              className="pl-10 bg-slate-50 border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Partido</Label>
          <div className="relative">
            <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <Input
              placeholder="Sigla do partido"
              value={formData.partido}
              onChange={(e) => handleChange('partido', e.target.value)}
              className="pl-10 bg-slate-50 border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Coligação</Label>
          <Input
            placeholder="Nome da coligação"
            value={formData.coligacao}
            onChange={(e) => handleChange('coligacao', e.target.value)}
            className="bg-slate-50 border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">CNPJ</Label>
          <Input
            placeholder="00.000.000/0000-00"
            value={formData.cnpj}
            onChange={(e) => handleChange('cnpj', e.target.value)}
            className="bg-slate-50 border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
          />
        </div>
      </div>

      <div className="flex justify-end mt-6 pt-6 border-t border-slate-100">
        <Button 
          onClick={handleSave}
          disabled={saving}
          className="bg-[#0056A3] hover:bg-[#002B5C] text-white rounded-xl font-bold"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              SALVANDO...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              SALVAR ALTERAÇÕES
            </>
          )}
        </Button>
      </div>
    </div>
  );
}