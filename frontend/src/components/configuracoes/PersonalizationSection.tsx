import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Upload, Image, Sun, Moon, Loader2, Check } from 'lucide-react';
import { toast } from 'sonner';

export function PersonalizationSection() {
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<'light' | 'dark'>('light');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Por favor, selecione um arquivo de imagem');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('A imagem deve ter no máximo 2MB');
      return;
    }

    setUploadingLogo(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setLogoPreview(reader.result as string);
      toast.success('Logotipo atualizado com sucesso!');
    };
    reader.readAsDataURL(file);
    
    setUploadingLogo(false);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-[#0056A3]/10 text-[#0056A3] flex items-center justify-center">
          <Image size={20} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-[#002B5C]">Personalização</h3>
          <p className="text-xs text-slate-500 font-medium">Logo, tema e aparência</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="space-y-4">
          <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Logotipo da Campanha</Label>
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-2xl bg-slate-100 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                {logoPreview ? (
                  <img 
                    src={logoPreview} 
                    alt="Logo da campanha" 
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Image className="text-slate-400" size={32} />
                )}
              </div>
              {uploadingLogo && (
                <div className="absolute inset-0 bg-white/80 rounded-2xl flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-[#0056A3] animate-spin" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <p className="text-sm text-slate-600 mb-3">Upload de logotipo para relatórios e painel</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <Button 
                variant="outline"
                onClick={triggerFileInput}
                disabled={uploadingLogo}
                className="text-slate-600 hover:text-[#0056A3] hover:bg-slate-50 rounded-xl font-medium border-slate-200"
              >
                <Upload className="w-4 h-4 mr-2" />
                {uploadingLogo ? 'ENVIANDO...' : 'ENVIAR LOGOTIPO'}
              </Button>
              <p className="text-[10px] text-slate-400 mt-2">PNG, JPG ou SVG • Máx 2MB</p>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 space-y-4">
          <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Tema do Sistema</Label>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setSelectedTheme('light')}
              className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 ${
                selectedTheme === 'light' 
                  ? 'border-[#0056A3] bg-[#0056A3]/5' 
                  : 'border-slate-100 bg-slate-50 hover:border-slate-200'
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center">
                <Sun className={`${selectedTheme === 'light' ? 'text-[#0056A3]' : 'text-slate-400'}`} size={24} />
              </div>
              <div className="text-center">
                <h4 className={`text-sm font-bold ${selectedTheme === 'light' ? 'text-[#002B5C]' : 'text-slate-600'}`}>
                  Tema Claro
                </h4>
                <p className="text-[10px] text-slate-500 mt-1">Padrão</p>
              </div>
              {selectedTheme === 'light' && (
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#0056A3] text-white flex items-center justify-center">
                  <Check size={14} />
                </div>
              )}
            </button>

            <button
              onClick={() => setSelectedTheme('dark')}
              className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 relative ${
                selectedTheme === 'dark' 
                  ? 'border-[#0056A3] bg-[#0056A3]/5' 
                  : 'border-slate-100 bg-slate-50 hover:border-slate-200'
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center">
                <Moon className={`${selectedTheme === 'dark' ? 'text-[#42A5F5]' : 'text-slate-500'}`} size={24} />
              </div>
              <div className="text-center">
                <h4 className={`text-sm font-bold ${selectedTheme === 'dark' ? 'text-[#002B5C]' : 'text-slate-600'}`}>
                  Tema Escuro
                </h4>
                <p className="text-[10px] text-slate-500 mt-1">Em breve</p>
              </div>
              {selectedTheme === 'dark' && (
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#0056A3] text-white flex items-center justify-center">
                  <Check size={14} />
                </div>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}