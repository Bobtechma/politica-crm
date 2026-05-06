import { useState, useEffect } from 'react'
import { api } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { CheckCircle, Clock, AlertCircle, ListTodo, UserCheck, Loader2, Pencil, Trash2, Search, Table, SlidersHorizontal, ChevronRight, Hash } from 'lucide-react'
import { toast } from 'sonner'
import { Pagination } from '@/components/ui/pagination'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

interface Tarefa {
  id: string
  titulo: string
  descricao?: string
  status: string
  prioridade: string
  dataLimite?: string
  responsavel?: {
    nomeCompleto: string
  }
}

interface FormData {
  titulo: string
  descricao: string
  prioridade: string
  dataLimite: string
  status?: string
}

const initialFormData: FormData = {
  titulo: '',
  descricao: '',
  prioridade: 'MEDIA',
  dataLimite: '',
}

const prioridades = [
  { value: 'ALTA', label: 'Crítica', color: 'text-red-500 bg-red-50 border-red-100' },
  { value: 'MEDIA', label: 'Estratégica', color: 'text-amber-500 bg-amber-50 border-amber-100' },
  { value: 'BAIXA', label: 'Operacional', color: 'text-emerald-500 bg-emerald-50 border-emerald-100' },
]

export function TarefasPage() {
  const [tarefas, setTarefas] = useState<Tarefa[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [filtroStatus, setFiltroStatus] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [editingTarefa, setEditingTarefa] = useState<Tarefa | null>(null)
  const [deletingTarefa, setDeletingTarefa] = useState<Tarefa | null>(null)
  const [formData, setFormData] = useState<FormData>(initialFormData)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [exportingExcel, setExportingExcel] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500)
    return () => clearTimeout(timer)
  }, [searchTerm])

  useEffect(() => {
    loadTarefas()
  }, [currentPage, debouncedSearch, filtroStatus])

  const loadTarefas = async () => {
    setLoading(true)
    const limit = 10
    
    let url = `/tarefas?page=${currentPage}&limit=${limit}`
    if (debouncedSearch) url += `&search=${encodeURIComponent(debouncedSearch)}`
    if (filtroStatus) url += `&status=${filtroStatus}`

    const response = await api.get<{ items: Tarefa[]; total: number; totalPages: number }>(url)
    if (response.success && response.data) {
      setTarefas(response.data.items || [])
      setTotalPages(response.data.totalPages || 1)
    }
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.titulo) {
      toast.error('Título é obrigatório')
      return
    }

    setSaving(true)
    
    let response
    if (editingTarefa) {
      response = await api.put<Tarefa>(`/tarefas/${editingTarefa.id}`, formData)
    } else {
      response = await api.post<Tarefa>('/tarefas', {
        ...formData,
        status: 'PENDENTE',
      })
    }
    
    if (response.success) {
      toast.success(editingTarefa ? 'Tarefa atualizada com sucesso!' : 'Tarefa criada com sucesso!')
      setShowModal(false)
      setFormData(initialFormData)
      setEditingTarefa(null)
      loadTarefas()
    } else {
      toast.error(response.error || 'Erro ao salvar tarefa')
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!deletingTarefa) return
    
    setSaving(true)
    const response = await api.delete(`/tarefas/${deletingTarefa.id}`)
    
    if (response.success) {
      toast.success('Tarefa excluída com sucesso!')
      setShowDeleteConfirm(false)
      setDeletingTarefa(null)
      loadTarefas()
    } else {
      toast.error(response.error || 'Erro ao excluir tarefa')
    }
    setSaving(false)
  }

  const handleExportExcel = async () => {
    try {
      setExportingExcel(true)
      let url = '/tarefas/export?format=excel'
      if (debouncedSearch) url += `&search=${encodeURIComponent(debouncedSearch)}`
      if (filtroStatus) url += `&status=${filtroStatus}`
      await api.downloadBlob(url, 'tarefas.xlsx')
      toast.success('Matriz tática exportada!')
    } catch (error) {
      toast.error('Erro ao exportar dados')
    } finally {
      setExportingExcel(false)
    }
  }

  const openEditModal = (tarefa: Tarefa) => {
    setEditingTarefa(tarefa)
    setFormData({
      titulo: tarefa.titulo,
      descricao: tarefa.descricao || '',
      prioridade: tarefa.prioridade,
      dataLimite: tarefa.dataLimite ? tarefa.dataLimite.split('T')[0] : '',
      status: tarefa.status,
    })
    setShowModal(true)
  }

  const openCreateModal = () => {
    setEditingTarefa(null)
    setFormData(initialFormData)
    setShowModal(true)
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'PENDENTE': return 'bg-amber-100 text-amber-700 border-amber-200'
      case 'EM_ANDAMENTO': return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'CONCLUIDA': return 'bg-emerald-100 text-emerald-700 border-emerald-200'
      case 'CANCELADA': return 'bg-slate-100 text-slate-400 border-slate-200'
      default: return 'bg-slate-100 text-slate-700 border-slate-200'
    }
  }

  const getPrioridadeStyle = (prioridade: string) => {
    const p = prioridades.find(item => item.value === prioridade)
    return p?.color || 'text-slate-400 bg-slate-50 border-slate-100'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDENTE': return <AlertCircle className="w-4 h-4" />
      case 'EM_ANDAMENTO': return <Clock className="w-4 h-4" />
      case 'CONCLUIDA': return <CheckCircle className="w-4 h-4" />
      default: return <Hash className="w-4 h-4" />
    }
  }

  const stats = {
    total: tarefas.length,
    pendentes: tarefas.filter(t => t.status === 'PENDENTE').length,
    emAndamento: tarefas.filter(t => t.status === 'EM_ANDAMENTO').length,
    concluidas: tarefas.filter(t => t.status === 'CONCLUIDA').length,
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">
            Logística de <span className="italic font-black text-[hsl(var(--sovereign-navy))]">Missões</span>
          </h1>
          <p className="text-slate-500 font-medium text-lg">Distribuição estratégica de tarefas e objetivos operacionais</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            className="rounded-xl border-slate-200 text-slate-600 hover:bg-white hover:border-slate-300 transition-all shadow-sm"
            onClick={handleExportExcel}
            disabled={exportingExcel}
          >
            {exportingExcel ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Table className="w-4 h-4 mr-2 text-emerald-600" />}
            Exportar Matriz
          </Button>
          <Button 
            className="bg-[#0056A3] hover:scale-[1.02] active:scale-[0.98] transition-all rounded-xl px-8 py-6 shadow-xl shadow-navy-200/30 font-bold"
            onClick={openCreateModal}
          >
            <ListTodo className="w-5 h-5 mr-2" />
            Nova Missão
          </Button>
        </div>
      </div>

      {/* Modern Control & Stats Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              placeholder="Pesquisar por missão, responsável ou metadados..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 h-14 border-none bg-white shadow-sm rounded-2xl text-slate-900 font-medium text-lg placeholder:text-slate-400"
            />
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="h-14 px-8 rounded-2xl border-none shadow-sm bg-white text-slate-600 font-bold hover:bg-slate-50">
                <SlidersHorizontal className="w-5 h-5 mr-2 text-[hsl(var(--sovereign-navy))]" />
                Protocolos
                {filtroStatus && <span className="ml-2 w-2 h-2 rounded-full bg-blue-500 animate-pulse" />}
              </Button>
            </SheetTrigger>
            <SheetContent className="bg-slate-50 border-none w-full sm:max-w-md p-8">
              <SheetHeader className="mb-10">
                <SheetTitle className="text-3xl font-black tracking-tight text-slate-900">Protocolos de Filtro</SheetTitle>
                <SheetDescription className="text-slate-500 text-lg font-medium">Refine sua visão operacional</SheetDescription>
              </SheetHeader>

              <div className="space-y-8">
                <div className="space-y-4">
                  <Label className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Status da Execução</Label>
                  <div className="grid grid-cols-1 gap-3">
                    {['', 'PENDENTE', 'EM_ANDAMENTO', 'CONCLUIDA'].map((status) => (
                      <Button
                        key={status}
                        variant={filtroStatus === status ? 'default' : 'outline'}
                        onClick={() => setFiltroStatus(status)}
                        className={`h-14 rounded-2xl justify-start px-6 font-bold text-sm uppercase tracking-widest ${
                          filtroStatus === status 
                          ? 'bg-[#0056A3] text-white border-none shadow-lg' 
                          : 'bg-white hover:bg-slate-50 border-slate-100 text-slate-500'
                        }`}
                      >
                        {status === '' ? 'Todas as Missões' : status.replace('_', ' ')}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="absolute bottom-8 left-8 right-8">
                <Button 
                  variant="ghost" 
                  className="w-full h-14 rounded-2xl text-slate-400 font-bold uppercase tracking-widest text-xs hover:bg-white"
                  onClick={() => {
                    setFiltroStatus('')
                    setSearchTerm('')
                  }}
                >
                  Resetar Comando
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <div className="lg:col-span-4 flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
          <div className="flex-1 min-w-[100px] h-14 bg-white rounded-2xl shadow-sm border border-slate-50 flex flex-col justify-center items-center">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Pendentes</span>
            <span className="text-xl font-black text-amber-600">{stats.pendentes}</span>
          </div>
          <div className="flex-1 min-w-[100px] h-14 bg-white rounded-2xl shadow-sm border border-slate-50 flex flex-col justify-center items-center">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Em Fluxo</span>
            <span className="text-xl font-black text-blue-600">{stats.emAndamento}</span>
          </div>
          <div className="flex-1 min-w-[100px] h-14 bg-white rounded-2xl shadow-sm border border-slate-50 flex flex-col justify-center items-center">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Finalizadas</span>
            <span className="text-xl font-black text-emerald-600">{stats.concluidas}</span>
          </div>
        </div>
      </div>

      {/* Task Matrix List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <Loader2 className="w-12 h-12 text-[hsl(var(--sovereign-navy))] animate-spin opacity-20" />
          <span className="text-slate-400 font-black uppercase tracking-[0.2em] animate-pulse">Sincronizando Matriz...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {tarefas && Array.isArray(tarefas) && tarefas.length > 0 ? (
            tarefas.map((tarefa, index) => (
              <div 
                key={tarefa.id}
                className="editorial-card group hover:translate-x-1 transition-all duration-300"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-inner-sm transition-transform duration-500 group-hover:rotate-6 ${getStatusStyle(tarefa.status)}`}>
                    {getStatusIcon(tarefa.status)}
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-xl font-black text-slate-900 group-hover:text-[hsl(var(--sovereign-navy))] transition-colors tracking-tight">
                        {tarefa.titulo}
                      </h3>
                      <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-black uppercase tracking-[0.1em] ${getPrioridadeStyle(tarefa.prioridade)}`}>
                        {tarefa.prioridade}
                      </span>
                    </div>
                    <p className="text-slate-500 font-medium line-clamp-1 max-w-2xl text-sm leading-relaxed">
                      {tarefa.descricao || "Sem detalhamento estratégico registrado."}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 lg:gap-8">
                    {tarefa.responsavel && (
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Executor</span>
                        <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 border border-slate-100 rounded-lg">
                          <UserCheck className="w-3.5 h-3.5 text-blue-500" />
                          <span className="text-sm font-black text-slate-700 tracking-tight">{tarefa.responsavel.nomeCompleto}</span>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col items-end">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Prazo</span>
                      <span className="text-sm font-black text-slate-800 tabular-nums">
                        {tarefa.dataLimite ? new Date(tarefa.dataLimite).toLocaleDateString('pt-BR') : "INDETERMINADO"}
                      </span>
                    </div>

                    <div className="h-10 w-px bg-slate-100 hidden lg:block" />

                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditModal(tarefa)}
                        className="rounded-xl h-10 w-10 text-slate-400 hover:text-[hsl(var(--sovereign-navy))] hover:bg-slate-50"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setDeletingTarefa(tarefa)
                          setShowDeleteConfirm(true)
                        }}
                        className="rounded-xl h-10 w-10 text-slate-400 hover:text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-xl h-10 w-10 text-slate-400 hover:text-blue-500 hover:bg-blue-50 ml-2"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="py-32 text-center editorial-card bg-slate-50/50 border-dashed border-2 border-slate-200">
              <ListTodo className="w-16 h-16 text-slate-200 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-slate-400 tracking-tight">Fila tática vazia</h3>
              <p className="text-slate-400 mt-2 font-medium max-w-sm mx-auto">Não há missões urgentes pendentes de processamento.</p>
              <Button 
                variant="outline" 
                className="mt-8 rounded-xl border-slate-200 hover:bg-white"
                onClick={openCreateModal}
              >
                Inaugurar Fluxo
              </Button>
            </div>
          )}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center pt-10">
          <Pagination 
            currentPage={currentPage} 
            totalPages={totalPages} 
            onPageChange={setCurrentPage} 
          />
        </div>
      )}

      {/* Modern Modal Overhaul */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-xl p-0 overflow-hidden border-none shadow-3xl rounded-[2.5rem]">
          <div className="bg-[#0056A3] px-10 py-12 text-white relative">
            <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none">
              <ListTodo className="w-32 h-32" />
            </div>
            <DialogTitle className="text-4xl font-black tracking-tighter mb-2">
              {editingTarefa ? 'Ajustar Missão' : 'Instanciar Missão'}
            </DialogTitle>
            <DialogDescription className="text-blue-100/60 font-medium text-lg italic">
              Definição de objetivos operacionais táticos.
            </DialogDescription>
          </div>

          <form onSubmit={handleSubmit} className="p-10 space-y-8 bg-white">
            <div className="grid gap-8">
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Objetivo Central</Label>
                <Input
                  placeholder="Ex: Reforço de engajamento no Setor Leste"
                  value={formData.titulo}
                  onChange={(e) => handleInputChange('titulo', e.target.value)}
                  className="h-14 rounded-2xl bg-slate-50 border-none focus:bg-white focus:ring-2 focus:ring-navy-500/10 transition-all text-slate-900 font-bold text-xl shadow-inner-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Nível de Resposta</Label>
                  <select
                    value={formData.prioridade}
                    onChange={(e) => handleInputChange('prioridade', e.target.value)}
                    className="w-full h-14 px-5 rounded-2xl bg-slate-50 border-none text-slate-900 font-black text-sm uppercase tracking-widest focus:ring-2 focus:ring-navy-500/10 shadow-inner-sm appearance-none"
                  >
                    {prioridades.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                  </select>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Deadline Operacional</Label>
                  <Input
                    type="date"
                    value={formData.dataLimite}
                    onChange={(e) => handleInputChange('dataLimite', e.target.value)}
                    className="h-14 rounded-2xl bg-slate-50 border-none text-slate-900 font-black shadow-inner-sm"
                  />
                </div>
              </div>

              {editingTarefa && (
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Fase da Execução</Label>
                  <select
                    value={formData.status || 'PENDENTE'}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                    className="w-full h-14 px-5 rounded-2xl bg-slate-50 border-none text-slate-900 font-black text-sm uppercase tracking-widest appearance-none shadow-inner-sm"
                  >
                    <option value="PENDENTE">Aguardando Início</option>
                    <option value="EM_ANDAMENTO">Em Processamento</option>
                    <option value="CONCLUIDA">Objetivo Alcançado</option>
                  </select>
                </div>
              )}

              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Briefing Detalhado</Label>
                <textarea
                  placeholder="Instruções específicas para o executor da missão..."
                  value={formData.descricao}
                  onChange={(e) => handleInputChange('descricao', e.target.value)}
                  className="w-full min-h-[120px] p-5 rounded-2xl bg-slate-50 border-none focus:bg-white transition-all text-slate-900 font-medium text-sm leading-relaxed shadow-inner-sm resize-none"
                />
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button 
                type="button" 
                variant="ghost" 
                className="flex-1 h-14 rounded-2xl text-slate-400 font-black uppercase tracking-widest text-xs hover:bg-slate-50"
                onClick={() => setShowModal(false)}
              >
                Abortar
              </Button>
              <Button 
                type="submit" 
                disabled={saving}
                className="flex-[2] h-14 rounded-2xl bg-[#0056A3] shadow-2xl shadow-navy-200/40 text-white font-black uppercase tracking-[0.15em] text-xs hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : editingTarefa ? 'Atualizar Protocolo' : 'Instanciar Missão'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Overhaul */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="max-w-md rounded-[2rem] p-10 text-center border-none shadow-3xl">
          <div className="w-24 h-24 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner-sm rotate-6 transition-transform">
            <Trash2 className="w-12 h-12" />
          </div>
          <DialogTitle className="text-3xl font-black text-slate-900 mb-2 tracking-tighter">Deletar Registro?</DialogTitle>
          <DialogDescription className="text-slate-500 font-medium text-lg leading-relaxed mb-10">
            Você está prestes a remover <span className="text-red-600 font-black">{deletingTarefa?.titulo}</span>. Esta ação limpará permanentemente os logs desta missão.
          </DialogDescription>
          <div className="flex gap-4">
            <Button 
              variant="ghost" 
              className="flex-1 h-14 rounded-2xl font-black text-xs uppercase tracking-widest"
              onClick={() => setShowDeleteConfirm(false)}
            >
              Manter
            </Button>
            <Button 
              className="flex-1 h-14 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-red-200"
              onClick={handleDelete}
              disabled={saving}
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirmar'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default TarefasPage
