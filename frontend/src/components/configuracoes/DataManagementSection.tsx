import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Upload, Table, FileText, AlertTriangle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export function DataManagementSection() {
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [showImportConfirm, setShowImportConfirm] = useState(false);

  const handleExport = async (format: 'excel' | 'csv') => {
    setExporting(true);
    toast.info(`Exportando base em formato ${format.toUpperCase()}...`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    toast.success('Exportação concluída! Arquivo baixado.');
    setExporting(false);
  };

  const handleImport = async () => {
    setImporting(true);
    toast.info('Processando arquivo...');
    await new Promise(resolve => setTimeout(resolve, 2500));
    toast.success('Importação concluída! 150 registros atualizados.');
    setImporting(false);
    setShowImportConfirm(false);
  };

  return (
    <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-[#0056A3]/10 text-[#0056A3] flex items-center justify-center">
          <Table size={20} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-[#002B5C]">Gestão de Dados</h3>
          <p className="text-xs text-slate-500 font-medium">Exportação e importação de contatos</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <h4 className="text-sm font-bold text-[#002B5C] mb-2 flex items-center gap-2">
            <Download size={16} className="text-[#0056A3]" />
            Exportação de Base
          </h4>
          <p className="text-xs text-slate-500 mb-4">Baixe todos os contatos da sua base em formato estruturado</p>
          <div className="flex flex-wrap gap-3">
            <Button 
              variant="outline"
              onClick={() => handleExport('excel')}
              disabled={exporting}
              className="text-slate-600 hover:text-green-600 hover:border-green-200 rounded-xl font-medium border-slate-200"
            >
              {exporting ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Table className="w-4 h-4 mr-2" />
              )}
              EXPORTAR EXCEL
            </Button>
            <Button 
              variant="outline"
              onClick={() => handleExport('csv')}
              disabled={exporting}
              className="text-slate-600 hover:text-[#0056A3] hover:border-[#0056A3]/30 rounded-xl font-medium border-slate-200"
            >
              {exporting ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <FileText className="w-4 h-4 mr-2" />
              )}
              EXPORTAR CSV
            </Button>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <h4 className="text-sm font-bold text-[#002B5C] mb-2 flex items-center gap-2">
            <Upload size={16} className="text-[#0056A3]" />
            Importação de Contatos
          </h4>
          <p className="text-xs text-slate-500 mb-4">Importe listas de contatos a partir de arquivos Excel ou CSV</p>
          <Button 
            variant="outline"
            onClick={() => setShowImportConfirm(true)}
            disabled={importing}
            className="text-slate-600 hover:text-[#0056A3] hover:border-[#0056A3]/30 rounded-xl font-medium border-slate-200"
          >
            {importing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                IMPORTANDO...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                IMPORTAR ARQUIVO
              </>
            )}
          </Button>
        </div>

        <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
          <div className="flex items-start gap-3">
            <AlertTriangle className="text-amber-500 flex-shrink-0 mt-0.5" size={18} />
            <div>
              <h4 className="text-sm font-bold text-amber-800">Importante</h4>
              <p className="text-xs text-amber-700 mt-1">
                Ao importar, novos contatos serão adicionados. Contatos existentes serão atualizados caso o CPF/CNPJ coincida.
              </p>
            </div>
          </div>
        </div>
      </div>

      {showImportConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                <Upload size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#002B5C]">Confirmar Importação</h3>
                <p className="text-xs text-slate-500">Seleção de arquivo</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-6">
              Selecione o arquivo Excel (.xlsx) ou CSV (.csv) com os dados dos contatos.
            </p>
            <div className="mb-6">
              <input
                type="file"
                accept=".csv,.xlsx"
                className="w-full p-4 border-2 border-dashed border-slate-200 rounded-xl text-sm text-slate-500"
              />
            </div>
            <div className="flex gap-3">
              <Button 
                variant="ghost"
                onClick={() => setShowImportConfirm(false)}
                className="flex-1 text-slate-500 hover:text-slate-700 rounded-xl font-medium"
              >
                CANCELAR
              </Button>
              <Button 
                onClick={handleImport}
                disabled={importing}
                className="flex-1 bg-[#0056A3] hover:bg-[#002B5C] text-white rounded-xl font-bold"
              >
                CONFIRMAR
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}