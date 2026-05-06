import { useState, useEffect } from 'react'
import { api } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Search, Table, Calendar, MapPin, Clock, CalendarPlus, Loader2, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Pagination } from '@/components/ui/pagination'

interface Evento {
  id: string
  nome: string
  descricao?: string
  tipoEvento: string
  dataInicio: string
  horaInicio: string
  localNome?: string
  status: string
  importancia: string
}

interface FormData {
  nome: string
  descricao: string
  tipoEvento: string
  dataInicio: string
  horaInicio: string
  localNome: string
  importancia: string
  status?: string
}

const initialFormData: FormData = {
  nome: '',
  descricao: '',
  tipoEvento: 'REUNIAO',
  dataInicio: '',
  horaInicio: '19:00',
  localNome: '',
  importancia: 'MEDIA',
}

const tiposEvento = [
  { value: 'COMICIO', label: 'Comício' },
  { value: 'CARREATA', label: 'Carreata' },
  { value: 'VISITA', label: 'Visita' },
  { value: 'REUNIAO', label: 'Reunião' },
  { value: 'MUTIRAO', label: 'Mutirão' },
  { value: 'OUTRO', label: 'Outro' },
]

const importancias = [
  { value: 'ALTA', label: 'Alta' },
  { value: 'MEDIA', label: 'Média' },
  { value: 'BAIXA', label: 'Baixa' },
]

export function EventosPage() {
  const [eventos, setEventos] = useState<Evento[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [editingEvento, setEditingEvento] = useState<Evento | null>(null)
  const [deletingEvento, setDeletingEvento] = useState<Evento | null>(null)
  const [formData, setFormData] = useState<FormData>(initialFormData)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [exportingExcel, setExportingExcel] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500)
    return () => clearTimeout(timer)
  }, [searchTerm])

  useEffect(() => {
    loadEventos()
  }, [currentPage, debouncedSearch, statusFilter])

  const loadEventos = async () => {
    setLoading(true)
    const limit = 10
    
    let url = `/eventos?page=${currentPage}&limit=${limit}`
    if (debouncedSearch) url += `&search=${encodeURIComponent(debouncedSearch)}`
    if (statusFilter !== 'ALL') url += `&status=${statusFilter}`

    const response = await api.get<{ items: Evento[]; total: number; totalPages: number }>(url)
    if (response.success && response.data) {
      setEventos(response.data.items || [])
      setTotalPages(response.data.totalPages || 1)
    }
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.nome || !formData.dataInicio) {
      toast.error('Nome e data são obrigatórios')
      return
    }

    setSaving(true)
    
    let response
    if (editingEvento) {
      response = await api.put<Evento>(`/eventos/${editingEvento.id}`, formData)
    } else {
      response = await api.post<Evento>('/eventos', {
        ...formData,
        status: 'AGENDADO',
      })
    }
    
    if (response.success) {
      toast.success(editingEvento ? 'Evento atualizado com sucesso!' : 'Evento criado com sucesso!')
      setShowModal(false)
      setFormData(initialFormData)
      setEditingEvento(null)
      loadEventos()
    } else {
      toast.error(response.error || 'Erro ao salvar evento')
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!deletingEvento) return
    
    setSaving(true)
    const response = await api.delete(`/eventos/${deletingEvento.id}`)
    
    if (response.success) {
      toast.success('Evento cancelado com sucesso!')
      setShowDeleteConfirm(false)
      setDeletingEvento(null)
      loadEventos()
    } else {
      toast.error(response.error || 'Erro ao cancelar evento')
    }
    setSaving(false)
  }

  const handleExportExcel = async () => {
    try {
      setExportingExcel(true)
      let url = '/eventos/export?format=excel'
      if (debouncedSearch) url += `&search=${encodeURIComponent(debouncedSearch)}`
      if (statusFilter !== 'ALL') url += `&status=${statusFilter}`
      await api.downloadBlob(url, 'eventos.xlsx')
      toast.success('Excel exportado com sucesso!')
    } catch (error) {
      toast.error('Erro ao exportar planilha')
    } finally {
      setExportingExcel(false)
    }
  }

  const openEditModal = (evento: Evento) => {
    setEditingEvento(evento)
    setFormData({
      nome: evento.nome,
      descricao: evento.descricao || '',
      tipoEvento: evento.tipoEvento,
      dataInicio: evento.dataInicio.split('T')[0],
      horaInicio: evento.horaInicio,
      localNome: evento.localNome || '',
      importancia: evento.importancia,
      status: evento.status,
    })
    setShowModal(true)
  }

  const openCreateModal = () => {
    setEditingEvento(null)
    setFormData(initialFormData)
    setShowModal(true)
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const getTipoColor = (tipo: string) => {
    switch (tipo) {
      case 'COMICIO': return 'bg-blue-100/50 text-blue-700 border-blue-200/50 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800/50'
      case 'CARREATA': return 'bg-indigo-100/50 text-indigo-700 border-indigo-200/50 dark:bg-indigo-900/30 dark:text-indigo-400 dark:border-indigo-800/50'
      case 'VISITA': return 'bg-emerald-100/50 text-emerald-700 border-emerald-200/50 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/50'
      case 'REUNIAO': return 'bg-amber-100/50 text-amber-700 border-amber-200/50 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800/50'
      default: return 'bg-slate-100/50 text-slate-700 border-slate-200/50 dark:bg-slate-800/30 dark:text-slate-400 dark:border-slate-700/50'
    }
  }

  const getImportanciaSymbol = (importancia: string) => {
    switch (importancia) {
      case 'ALTA': return <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
      case 'MEDIA': return <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
      case 'BAIXA': return <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
      default: return <div className="w-2.5 h-2.5 rounded-full bg-slate-500" />
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">
            Agenda <span className="text-[hsl(var(--sovereign-navy))] italic">Tática</span>
          </h1>
          <p className="text-slate-500 mt-2 font-medium">Cronograma de mobilização e eventos de campo</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            className="rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50"
            onClick={handleExportExcel}
            disabled={exportingExcel}
          >
            {exportingExcel ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Table className="w-4 h-4 mr-2" />}
            Exportar XLS
          </Button>
          <Button 
            className="bg-[#0056A3] hover:scale-[1.02] active:scale-[0.98] transition-all rounded-xl px-6 py-6 shadow-lg shadow-navy-200/30"
            onClick={openCreateModal}
          >
            <CalendarPlus className="w-5 h-5 mr-2" />
            <span className="font-semibold">Agendar Evento</span>
          </Button>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input
            placeholder="Filtrar por nome, local ou descrição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 h-12 border-none bg-transparent focus-visible:ring-0 text-slate-900 placeholder:text-slate-400 font-medium"
          />
        </div>
        
        <div className="h-8 w-px bg-slate-100 hidden md:block" />

        <div className="flex items-center gap-2 p-1 bg-slate-50 rounded-xl w-full md:w-auto">
          {['ALL', 'AGENDADO', 'CONCLUIDO'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase tracking-wider ${
                statusFilter === status 
                ? 'bg-white text-[hsl(var(--sovereign-navy))] shadow-sm' 
                : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {status === 'ALL' ? 'Todos' : status}
            </button>
          ))}
        </div>
      </div>

      {/* Events Stream */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-10 h-10 text-[hsl(var(--sovereign-navy))] animate-spin opacity-20" />
          <span className="text-slate-400 font-medium animate-pulse">Sincronizando agenda...</span>
        </div>
      ) : (
        <div className="grid gap-6">
          {eventos.length > 0 ? (
            eventos.map((evento, index) => (
              <div 
                key={evento.id}
                className="editorial-card group hover:scale-[1.005] transition-all duration-300"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Date Badge */}
                  <div className="flex lg:flex-col items-center justify-center bg-slate-50 px-6 py-4 rounded-xl border border-slate-100 lg:w-32">
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-tighter">
                      {new Date(evento.dataInicio).toLocaleDateString('pt-BR', { month: 'short' })}
                    </span>
                    <span className="text-3xl font-black text-[hsl(var(--sovereign-navy))] leading-none">
                      {new Date(evento.dataInicio).getDate()}
                    </span>
                    <span className="text-xs font-bold text-slate-400 mt-1">
                      {evento.horaInicio}
                    </span>
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-2">
                        {getImportanciaSymbol(evento.importancia)}
                        <h3 className="text-xl font-bold text-slate-900 group-hover:text-[hsl(var(--sovereign-navy))] transition-colors">
                          {evento.nome}
                        </h3>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border uppercase tracking-widest ${getTipoColor(evento.tipoEvento)}`}>
                        {evento.tipoEvento}
                      </span>
                    </div>

                    <p className="text-slate-500 font-medium leading-relaxed max-w-2xl">
                      {evento.descricao || "Sem descrição adicional detalhada para este evento."}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-400">
                        <MapPin className="w-4 h-4 text-blue-500" />
                        {evento.localNome || "Local a definir"}
                      </div>
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-400">
                        <Clock className="w-4 h-4 text-amber-500" />
                        {evento.status}
                      </div>
                    </div>
                  </div>

                  <div className="flex lg:flex-col gap-2 justify-end items-center lg:border-l lg:border-slate-100 lg:pl-6">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditModal(evento)}
                      className="rounded-xl text-slate-400 hover:text-[hsl(var(--sovereign-navy))] hover:bg-slate-50"
                    >
                      <Pencil className="w-5 h-5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setDeletingEvento(evento)
                        setShowDeleteConfirm(true)
                      }}
                      className="rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="editorial-card py-24 text-center bg-slate-50/50 border-dashed border-2">
              <Calendar className="w-16 h-16 text-slate-200 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-slate-400">Nenhum evento tático</h3>
              <p className="text-slate-400 mt-2 font-medium">A agenda de mobilização está limpa para este período.</p>
              <Button 
                variant="outline" 
                className="mt-8 rounded-xl border-slate-200 hover:bg-white"
                onClick={openCreateModal}
              >
                Agendar Primeiro Evento
              </Button>
            </div>
          )}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center pt-8">
          <Pagination 
            currentPage={currentPage} 
            totalPages={totalPages} 
            onPageChange={setCurrentPage} 
          />
        </div>
      )}

      {/* Modal Overhaul */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-3xl">
          <div className="bg-[#0056A3] p-8 text-white relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Calendar className="w-24 h-24" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight mb-2">
              {editingEvento ? 'Ajustar Planejamento' : 'Novo Evento Tático'}
            </DialogTitle>
            <DialogDescription className="text-blue-100/70 font-medium">
              Defina os parâmetros estratégicos para esta mobilização.
            </DialogDescription>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Assunto Estratégico</Label>
                <Input
                  placeholder="Ex: Reunião de Lideranças - Setor Norte"
                  value={formData.nome}
                  onChange={(e) => handleInputChange('nome', e.target.value)}
                  className="h-12 rounded-xl bg-slate-50 border-slate-100 focus:bg-white transition-all text-slate-900 font-bold text-lg"
                  required
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Detalhamento</Label>
                <textarea
                  placeholder="Objetivos, meta de público, materiais necessários..."
                  value={formData.descricao}
                  onChange={(e) => handleInputChange('descricao', e.target.value)}
                  className="w-full min-h-[100px] p-4 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white transition-all text-slate-900 font-medium resize-none"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Tipo de Operação</Label>
                <select
                  value={formData.tipoEvento}
                  onChange={(e) => handleInputChange('tipoEvento', e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-slate-50 border-slate-100 text-slate-900 font-bold focus:ring-2 focus:ring-blue-500/20"
                >
                  {tiposEvento.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Nível de Prioridade</Label>
                <select
                  value={formData.importancia}
                  onChange={(e) => handleInputChange('importancia', e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-slate-50 border-slate-100 text-slate-900 font-bold focus:ring-2 focus:ring-blue-500/20"
                >
                  {importancias.map(i => <option key={i.value} value={i.value}>{i.label}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Data da Operação</Label>
                <Input
                  type="date"
                  value={formData.dataInicio}
                  onChange={(e) => handleInputChange('dataInicio', e.target.value)}
                  className="h-12 rounded-xl bg-slate-50 border-slate-100 text-slate-900 font-bold"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Horário</Label>
                <Input
                  type="time"
                  value={formData.horaInicio}
                  onChange={(e) => handleInputChange('horaInicio', e.target.value)}
                  className="h-12 rounded-xl bg-slate-50 border-slate-100 text-slate-900 font-bold"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Localização</Label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input
                    placeholder="Endereço ou nome do local"
                    value={formData.localNome}
                    onChange={(e) => handleInputChange('localNome', e.target.value)}
                    className="pl-12 h-12 rounded-xl bg-slate-50 border-slate-100 text-slate-900 font-bold"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-6">
              <Button 
                type="button" 
                variant="ghost" 
                className="flex-1 h-14 rounded-2xl text-slate-400 font-bold hover:bg-slate-50"
                onClick={() => setShowModal(false)}
              >
                Descartar
              </Button>
              <Button 
                type="submit" 
                disabled={saving}
                className="flex-[2] h-14 rounded-2xl bg-[#0056A3] shadow-xl shadow-navy-200/40 text-white font-black tracking-wide"
              >
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirmar Agenda'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="max-w-md rounded-3xl p-8 text-center">
          <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trash2 className="w-10 h-10" />
          </div>
          <DialogTitle className="text-2xl font-black text-slate-900 mb-2">Cancelar Mobilização?</DialogTitle>
          <DialogDescription className="text-slate-500 font-medium text-lg leading-relaxed mb-8">
            Você está prestes a remover <span className="text-red-600 font-bold">{deletingEvento?.nome}</span> do cronograma tático. Esta ação é irreversível.
          </DialogDescription>
          <div className="flex gap-4">
            <Button 
              variant="ghost" 
              className="flex-1 h-12 rounded-xl font-bold"
              onClick={() => setShowDeleteConfirm(false)}
            >
              Manter
            </Button>
            <Button 
              className="flex-1 h-12 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold"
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