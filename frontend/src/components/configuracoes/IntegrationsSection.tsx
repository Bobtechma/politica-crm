import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link2, Key, MessageSquare, Mail, Phone, Loader2, Eye, EyeOff } from 'lucide-react';

interface Integration {
  id: string;
  name: string;
  icon: 'whatsapp' | 'sms' | 'email' | 'webhook';
  status: 'Conectado' | 'Pendente' | 'Desconectado';
  apiKey?: string;
  webhookUrl?: string;
}

export function IntegrationsSection() {
  const [integrations, setIntegrations] = useState<Integration[]>([
    { id: '1', name: 'WhatsApp Business API', icon: 'whatsapp', status: 'Conectado', apiKey: 'wa_****8569' },
    { id: '2', name: 'Gateway SMS', icon: 'sms', status: 'Pendente' },
    { id: '3', name: 'Disparador de E-mail', icon: 'email', status: 'Conectado', apiKey: 'em_****1234' },
    { id: '4', name: 'Webhooks Personalizados', icon: 'webhook', status: 'Pendente' },
  ]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [saving, setSaving] = useState(false);

  const getIcon = (icon: Integration['icon']) => {
    switch (icon) {
      case 'whatsapp': return <MessageSquare size={20} />;
      case 'sms': return <Phone size={20} />;
      case 'email': return <Mail size={20} />;
      case 'webhook': return <Link2 size={20} />;
    }
  };

  const getStatusColor = (status: Integration['status']) => {
    switch (status) {
      case 'Conectado': return 'text-green-600 bg-green-50 border-green-200';
      case 'Pendente': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'Desconectado': return 'text-slate-500 bg-slate-50 border-slate-200';
    }
  };

  const handleEdit = (integration: Integration) => {
    setEditingId(integration.id);
    setEditValue(integration.apiKey || integration.webhookUrl || '');
  };

  const handleSave = async (id: string) => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIntegrations(prev => prev.map(int => 
      int.id === id 
        ? { ...int, apiKey: editValue, status: editValue ? 'Conectado' : 'Pendente' as Integration['status'] }
        : int
    ));
    setEditingId(null);
    setSaving(false);
  };

  return (
    <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-[#0056A3]/10 text-[#0056A3] flex items-center justify-center">
          <Link2 size={20} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-[#002B5C]">Integrações de Comunicação</h3>
          <p className="text-xs text-slate-500 font-medium">Webhooks e chaves de API</p>
        </div>
      </div>

      <div className="space-y-4">
        {integrations.map((integration) => (
          <div 
            key={integration.id}
            className="p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-[#0056A3]/20 transition-all"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  integration.status === 'Conectado' ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'
                }`}>
                  {getIcon(integration.icon)}
                </div>
                <div>
                  <h4 className="text-[#002B5C] font-medium text-sm">{integration.name}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${getStatusColor(integration.status)}`}>
                      {integration.status}
                    </span>
                    {integration.apiKey && (
                      <span className="text-[10px] text-slate-500 font-mono">{integration.apiKey}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setShowKey(!showKey)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                >
                  {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
                <Button 
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEdit(integration)}
                  className="text-xs text-[#0056A3] hover:text-[#002B5C] font-medium"
                >
                  {integration.apiKey || integration.webhookUrl ? 'EDITAR' : 'CONFIGURAR'}
                </Button>
              </div>
            </div>

            {editingId === integration.id && (
              <div className="mt-4 pt-4 border-t border-slate-200">
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                      {integration.icon === 'webhook' ? 'URL do Webhook' : 'Chave de API'}
                    </Label>
                    <div className="relative">
                      <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <Input
                        placeholder={integration.icon === 'webhook' ? 'https://exemplo.com/webhook' : 'Cole sua chave de API aqui'}
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="pl-10 bg-white border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3">
                    <Button 
                      variant="ghost"
                      onClick={() => setEditingId(null)}
                      className="text-xs text-slate-500 hover:text-slate-700 rounded-xl font-medium"
                    >
                      CANCELAR
                    </Button>
                    <Button 
                      onClick={() => handleSave(integration.id)}
                      disabled={saving}
                      size="sm"
                      className="bg-[#0056A3] hover:bg-[#002B5C] text-white rounded-xl font-medium text-xs"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                          SALVANDO...
                        </>
                      ) : 'SALVAR'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}