import { useState, useEffect } from 'react'
import { api } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { AlertCircle, Clock, CheckCircle, FilePlus, Loader2, Pencil, Trash2, Search, Table, FileText, SlidersHorizontal, ChevronRight, Target, Zap } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { toast } from 'sonner'
import { Pagination } from '@/components/ui/pagination'
import { cn } from '@/lib/utils'

interface Demanda {
  id: string
  titulo: string
  descricao?: string
  categoria: string
  status: string
  prioridade: string
  bairro?: string
  createdAt: string
}

interface FormData {
  titulo: string
  descricao: string
  categoria: string
  prioridade: string
  bairro: string
  status?: string
}

const initialFormData: FormData = {
  titulo: '',
  descricao: '',
  categoria: 'INFRAESTRUTURA',
  prioridade: 'MEDIA',
  bairro: '',
}

const categorias = [
  { value: 'INFRAESTRUTURA', label: 'INFRAESTRUTURA' },
  { value: 'SAUDE', label: 'SAÚDE' },
  { value: 'EDUCACAO', label: 'EDUCAÇÃO' },
  { value: 'SEGURANCA', label: 'SEGURANÇA' },
  { value: 'MEIO_AMBIENTE', label: 'MEIO AMBIENTE' },
  { value: 'SOCIAL', label: 'SOCIAL' },
  { value: 'OUTRO', label: 'OUTRO' },
]

const prioridades = [
  { value: 'ALTA', label: 'ALTA' },
  { value: 'MEDIA', label: 'MÉDIA' },
  { value: 'BAIXA', label: 'BAIXA' },
]

// Statuses is used inside the UI logically but the constant itself might be redundant if not mapped
// Removing for lint compliance


export function DemandasPage() {
  const [demandas, setDemandas] = useState<Demanda[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('')
  const [exporting, setExporting] = useState(false)

  const [showModal, setShowModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [editingDemanda, setEditingDemanda] = useState<Demanda | null>(null)
  const [deletingDemanda, setDeletingDemanda] = useState<Demanda | null>(null)
  const [formData, setFormData] = useState<FormData>(initialFormData)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    loadDemandas()
  }, [currentPage])

  const loadDemandas = async () => {
    setLoading(true)
    const limit = 10
    const statusParam = filtroStatus ? `&status=${filtroStatus}` : ''
    const searchParam = search ? `&busca=${encodeURIComponent(search)}` : ''
    const response = await api.get<{ items: Demanda[]; total: number; totalPages: number }>(
      `/demandas?page=${currentPage}&limit=${limit}${statusParam}${searchParam}`
    )
    if (response.success && response.data) {
      setDemandas(response.data.items || [])
      setTotalPages(response.data.totalPages || 1)
    }
    setLoading(false)
  }

  useEffect(() => {
    setCurrentPage(1)
    loadDemandas()
  }, [filtroStatus])

  useEffect(() => {
    const debounce = setTimeout(() => {
      setCurrentPage(1)
      loadDemandas()
    }, 500)
    return () => clearTimeout(debounce)
  }, [search])

  const handleExport = async (format: 'excel' | 'pdf') => {
    setExporting(true)
    const searchParam = search ? `&busca=${encodeURIComponent(search)}` : ''
    const statusParam = filtroStatus ? `&status=${filtroStatus}` : ''
    
    const date = new Date().toISOString().split('T')[0]
    const ext = format === 'excel' ? 'xlsx' : 'pdf'
    const filename = `demandas_${date}.${ext}`

    const response = await api.downloadBlob(
      `/demandas/export?format=${format}${statusParam}${searchParam}`,
      filename
    )

    if (!response.success) {
      toast.error(response.error || 'Erro ao exportar arquivo')
    } else {
      toast.success('Exportação concluída com sucesso')
    }
    setExporting(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.titulo) {
      toast.error('Título é obrigatório')
      return
    }

    setSaving(true)
    
    let response
    if (editingDemanda) {
      response = await api.put<Demanda>(`/demandas/${editingDemanda.id}`, formData)
    } else {
      response = await api.post<Demanda>('/demandas', {
        ...formData,
        status: 'ABERTA',
      })
    }
    
    if (response.success) {
      toast.success(editingDemanda ? 'Demanda atualizada!' : 'Demanda protocolada!')
      setShowModal(false)
      setFormData(initialFormData)
      setEditingDemanda(null)
      loadDemandas()
    } else {
      toast.error(response.error || 'Erro ao salvar demanda')
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!deletingDemanda) return
    
    setSaving(true)
    const response = await api.delete(`/demandas/${deletingDemanda.id}`)
    
    if (response.success) {
      toast.success('Demanda rejeitada e arquivada.')
      setShowDeleteConfirm(false)
      setDeletingDemanda(null)
      loadDemandas()
    } else {
      toast.error(response.error || 'Erro ao rejeitar demanda')
    }
    setSaving(false)
  }

  const openEditModal = (demanda: Demanda) => {
    setEditingDemanda(demanda)
    setFormData({
      titulo: demanda.titulo,
      descricao: demanda.descricao || '',
      categoria: demanda.categoria,
      prioridade: demanda.prioridade,
      bairro: demanda.bairro || '',
      status: demanda.status,
    })
    setShowModal(true)
  }

  const openCreateModal = () => {
    setEditingDemanda(null)
    setFormData(initialFormData)
    setShowModal(true)
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'ABERTA': return 'text-rose-600 border-rose-200 bg-rose-50'
      case 'EM_ANALISE': return 'text-amber-600 border-amber-200 bg-amber-50'
      case 'EM_ANDAMENTO': return 'text-cyan-600 border-cyan-200 bg-cyan-50'
      case 'RESOLVIDA': return 'text-[#0056A3] border-[#0056A3]/20 bg-[#0056A3]/5'
      default: return 'text-slate-500 border-slate-200 bg-slate-50'
    }
  }

  const getPrioridadeColor = (prioridade: string) => {
    switch (prioridade) {
      case 'ALTA': return 'text-rose-600'
      case 'MEDIA': return 'text-amber-600'
      case 'BAIXA': return 'text-[#0056A3]'
      default: return 'text-slate-500'
    }
  }

  return (
    <div className="space-y-10 selection:bg-blue-500/30">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-1 bg-rose-500 rounded-full" />
            <span className="text-xs font-bold text-rose-600 uppercase tracking-widest">Gestão de Crises e Necessidades</span>
          </div>
          <h1 className="text-4xl font-black text-[#002B5C] tracking-tight">Demandas Comunitárias</h1>
          <p className="text-slate-500 mt-2 font-medium">Protocolos de infraestrutura, saúde e bem-estar social</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <Button 
            variant="outline"
            className="text-slate-600 hover:text-[#0056A3] hover:bg-slate-50 px-4 h-12 rounded-xl font-medium border-slate-200"
            onClick={() => handleExport('excel')}
            disabled={exporting}
          >
            {exporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Table className="w-4 h-4 mr-2" />}
            EXCEL
          </Button>
          <Button 
            variant="outline"
            className="text-slate-600 hover:text-rose-600 hover:bg-slate-50 px-4 h-12 rounded-xl font-medium border-slate-200"
            onClick={() => handleExport('pdf')}
            disabled={exporting}
          >
            {exporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />}
            PDF
          </Button>
          <Button 
            className="bg-rose-600 hover:bg-rose-700 text-white px-6 h-12 rounded-xl font-bold"
            onClick={openCreateModal}
          >
            <FilePlus className="w-5 h-5 mr-2" />
            NOVA DEMANDA
          </Button>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input
            placeholder="VARREDURA DE PROTOCOLOS POR TÍTULO OU CONTEXTO..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-12 h-14 bg-slate-50 border-slate-200 rounded-xl focus:bg-white focus:border-rose-500/30 text-slate-900 font-medium"
          />
        </div>
        
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="h-14 px-8 rounded-xl border-slate-200 text-slate-600 font-medium hover:text-rose-600 hover:bg-slate-50">
              <SlidersHorizontal className="w-4 h-4 mr-3" />
              STATUS DE OPERAÇÃO
              {filtroStatus && <div className="ml-3 w-2 h-2 rounded-full bg-rose-500" />}
            </Button>
          </SheetTrigger>
          <SheetContent className="bg-white border-l border-slate-200 text-[#002B5C]">
            <SheetHeader className="border-b border-slate-100 pb-6">
              <SheetTitle className="text-[#002B5C] font-bold uppercase">Status da Demanda</SheetTitle>
              <SheetDescription className="text-slate-500 font-medium">Filtrar por estágio de resolução</SheetDescription>
            </SheetHeader>
            <div className="py-8 space-y-4">
              {[
                { id: '', label: 'TODAS AS DEMANDAS' },
                { id: 'ABERTA', label: 'PROTOCOLOS EM ABERTO' },
                { id: 'EM_ANALISE', label: 'SOB ANÁLISE TÉCNICA' },
                { id: 'EM_ANDAMENTO', label: 'EXECUÇÃO DE TERRENO' },
                { id: 'RESOLVIDA', label: 'OPERATIVO RESOLVIDO' },
              ].map((status) => (
                <button
                  key={status.id}
                  onClick={() => setFiltroStatus(status.id)}
                  className={cn(
                    "w-full text-left px-4 py-4 rounded-xl border font-medium text-xs uppercase tracking-widest transition-all",
                    filtroStatus === status.id 
                      ? "bg-rose-600 border-transparent text-white" 
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-[#002B5C]"
                  )}
                >
                  {status.label}
                </button>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Inventory List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-16 h-16 border-4 border-rose-100 border-t-rose-500 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid gap-4">
            {demandas.map((demanda, index) => (
              <div 
                key={demanda.id} 
                className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:border-rose-200 hover:shadow-md transition-all duration-300"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex items-start gap-6">
                    <div className={cn(
                      "w-14 h-14 rounded-xl border flex items-center justify-center flex-shrink-0",
                      getStatusStyle(demanda.status).split(' ')[1],
                      getStatusStyle(demanda.status).split(' ')[2]
                    )}>
                      {demanda.status === 'ABERTA' && <AlertCircle className="w-6 h-6" />}
                      {(demanda.status === 'EM_ANALISE' || demanda.status === 'EM_ANDAMENTO') && <Clock className="w-6 h-6" />}
                      {demanda.status === 'RESOLVIDA' && <CheckCircle className="w-6 h-6" />}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-bold text-lg text-[#002B5C]">{demanda.titulo}</h3>
                        <span className="text-xs font-medium text-slate-500 uppercase">• {demanda.categoria}</span>
                      </div>
                      <p className="text-sm font-medium text-slate-500 line-clamp-1">{demanda.descricao}</p>
                      <div className="flex items-center gap-4 pt-1">
                        <span className={cn(
                          "text-xs font-medium px-2 py-0.5 rounded border uppercase",
                          getStatusStyle(demanda.status).split(' ')[0]
                        )}>
                          {demanda.status.replace('_', ' ')}
                        </span>
                        <span className={cn(
                          "text-xs font-medium uppercase flex items-center gap-1",
                          getPrioridadeColor(demanda.prioridade)
                        )}>
                          <Zap className="w-2.5 h-2.5" />
                          PRIORIDADE {demanda.prioridade}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-8 justify-between lg:justify-end border-t border-slate-100 pt-4 lg:pt-0">
                    <div className="flex flex-col items-end pr-6 lg:border-r border-slate-100">
                      <span className="text-sm font-bold text-[#002B5C] uppercase">{demanda.bairro || 'GLOBAL'}</span>
                      <span className="text-xs font-medium text-slate-400 uppercase">{new Date(demanda.createdAt).toLocaleDateString('pt-BR')}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                       <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditModal(demanda)}
                        className="text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-xl w-10 h-10 border border-white/5"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setDeletingDemanda(demanda)
                          setShowDeleteConfirm(true)
                        }}
                        className="text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl w-10 h-10 border border-white/5"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-slate-500 hover:text-white rounded-xl w-10 h-10 border border-white/5"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && demandas.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm py-20 text-center">
            <Target className="w-12 h-12 text-slate-300 mx-auto mb-6" />
            <h4 className="text-xl font-bold text-slate-600 uppercase">Espaço Geográfico Estável</h4>
            <p className="text-slate-500 font-medium uppercase text-xs mt-2">Nenhuma anomalia ou demanda registrada</p>
          </div>
        )}
      </div>

      <Pagination 
        currentPage={currentPage} 
        totalPages={totalPages} 
        onPageChange={setCurrentPage} 
      />

      {/* Protocol Modals */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="p-0 overflow-hidden bg-white border-slate-200 text-[#002B5C] max-w-2xl rounded-2xl">
          <div className="h-2 bg-gradient-to-r from-rose-500 to-orange-500" />
          <DialogHeader className="p-8 pb-0">
            <DialogTitle className="text-2xl font-bold uppercase">
              {editingDemanda ? 'Ajustar Protocolo' : 'Abertura de Chamado'}
            </DialogTitle>
            <DialogDescription className="text-slate-500 font-medium uppercase text-xs mt-2">
              Registre a ocorrência com máximo detalhamento
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Título do Protocolo</Label>
                <Input
                  className="bg-slate-50 border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
                  value={formData.titulo}
                  onChange={(e) => handleInputChange('titulo', e.target.value)}
                  placeholder="EX: FALTA DE ILUMINAÇÃO RUA X"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Descrição Detalhada</Label>
                <textarea
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-900 font-medium h-32 focus:bg-white focus:ring-1 focus:ring-rose-500 transition-all resize-none"
                  value={formData.descricao}
                  onChange={(e) => handleInputChange('descricao', e.target.value)}
                  placeholder="RELATÓRIO DE CAMPO..."
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Categoria</Label>
                  <select
                    value={formData.categoria}
                    onChange={(e) => handleInputChange('categoria', e.target.value)}
                    className="w-full h-12 bg-slate-50 border border-slate-200 rounded-xl px-4 font-medium text-slate-900"
                  >
                    {categorias.map(cat => <option key={cat.value} value={cat.value}>{cat.label}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Nível de Prioridade</Label>
                  <select
                    value={formData.prioridade}
                    onChange={(e) => handleInputChange('prioridade', e.target.value)}
                    className="w-full h-12 bg-slate-50 border border-slate-200 rounded-xl px-4 font-medium text-slate-900"
                  >
                    {prioridades.map(pri => <option key={pri.value} value={pri.value}>{pri.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Território (Bairro)</Label>
                <Input
                  className="bg-slate-50 border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
                  value={formData.bairro}
                  onChange={(e) => handleInputChange('bairro', e.target.value)}
                  placeholder="LOCAL DA OCORRÊNCIA"
                />
              </div>
            </div>

            <DialogFooter className="pt-6 border-t border-slate-100 gap-3">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => setShowModal(false)}
                className="rounded-xl font-medium text-xs uppercase text-slate-500 hover:text-slate-700"
              >
                CANCELAR
              </Button>
              <Button 
                type="submit" 
                disabled={saving}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold uppercase text-xs px-8 rounded-xl h-12"
              >
                {saving ? 'PROCESSANDO...' : 'SALVAR PROTOCOLO'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal de Confirmação de Exclusão */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="bg-slate-900 border-white/10 text-white rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase italic italic text-rose-500">Rejeitar Demanda</DialogTitle>
            <DialogDescription className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-2">
              Esta ação arquivará permanentemente este protocolo.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-white font-bold uppercase tracking-tight">
              Deseja realmente arquivar <span className="text-rose-400">{deletingDemanda?.titulo}</span>?
            </p>
          </div>
          <DialogFooter className="gap-3">
            <Button 
              variant="ghost" 
              onClick={() => setShowDeleteConfirm(false)}
              className="text-slate-500 hover:text-white rounded-xl font-black text-[10px] uppercase tracking-widest"
            >
              CANCELAR
            </Button>
            <Button 
              onClick={handleDelete}
              disabled={saving}
              className="bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-black text-[10px] uppercase tracking-widest px-8 shadow-lg shadow-rose-900/20"
            >
              {saving ? 'ARQUIVANDO...' : 'CONFIRMAR ARQUIVAMENTO'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default DemandasPage;
