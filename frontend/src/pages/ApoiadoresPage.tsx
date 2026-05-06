import { useState, useEffect } from 'react'
import { api } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Search, UserPlus, Users, Loader2, Pencil, Trash2, Table, FileText, SlidersHorizontal, Activity, Star, Upload, MapPin, Phone, Award, ChevronRight } from 'lucide-react'
import { Pagination } from '@/components/ui/pagination'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface Apoiador {
  id: string
  nomeCompleto: string
  cpf?: string
  telefonePrincipal?: string
  email?: string
  tipoPessoa: string
  bairro?: string
  cidade?: string
  uf?: string
  pontuacao: number
  ativo: boolean
  fotoUrl?: string | null
  instagramUsername?: string
}

interface FormData {
  nomeCompleto: string
  cpf: string
  telefonePrincipal: string
  email: string
  tipoPessoa: string
  bairro: string
  cidade: string
  uf: string
  instagramUsername: string
}

const initialFormData: FormData = {
  nomeCompleto: '',
  cpf: '',
  telefonePrincipal: '',
  email: '',
  tipoPessoa: 'ELEITOR',
  bairro: '',
  cidade: '',
  uf: '',
  instagramUsername: '',
}

export function ApoiadoresPage() {
  const [apoiadores, setApoiadores] = useState<Apoiador[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [filtroTipo, setFiltroTipo] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingApoiador, setEditingApoiador] = useState<Apoiador | null>(null)
  const [formData, setFormData] = useState<FormData>(initialFormData)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [exporting, setExporting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deletingApoiador, setDeletingApoiador] = useState<Apoiador | null>(null)

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleDelete = async () => {
    if (!deletingApoiador) return
    
    setSaving(true)
    const response = await api.delete(`/apoiadores/${deletingApoiador.id}`)
    
    if (response.success) {
      toast.success('Apoiador removido com sucesso.')
      setShowDeleteConfirm(false)
      setDeletingApoiador(null)
      loadApoiadores()
    } else {
      toast.error(response.error || 'Erro ao remover apoiador')
    }
    setSaving(false)
  }

  useEffect(() => {
    loadApoiadores()
  }, [currentPage, filtroTipo])

  const loadApoiadores = async () => {
    setLoading(true)
    const limit = 10
    const searchParam = search ? `&busca=${encodeURIComponent(search)}` : ''
    const tipoParam = filtroTipo ? `&tipo_pessoa=${filtroTipo}` : ''
    const response = await api.get<{ items: Apoiador[]; total: number; totalPages: number }>(
      `/apoiadores?page=${currentPage}&limit=${limit}${tipoParam}${searchParam}`
    )
    if (response.success && response.data) {
      setApoiadores(response.data.items || [])
      setTotalPages(response.data.totalPages || 1)
    }
    setLoading(false)
  }

  useEffect(() => {
    const debounce = setTimeout(() => {
      setCurrentPage(1)
      loadApoiadores()
    }, 500)
    return () => clearTimeout(debounce)
  }, [search])

  const handleExport = async (format: 'excel' | 'pdf') => {
    setExporting(true)
    const searchParam = search ? `&busca=${encodeURIComponent(search)}` : ''
    const tipoParam = filtroTipo ? `&tipo_pessoa=${filtroTipo}` : ''
    
    const date = new Date().toISOString().split('T')[0]
    const ext = format === 'excel' ? 'xlsx' : 'pdf'
    const filename = `apoiadores_${date}.${ext}`

    const response = await api.downloadBlob(
      `/apoiadores/export?format=${format}${tipoParam}${searchParam}`,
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
    
    if (!formData.nomeCompleto || !formData.telefonePrincipal) {
      toast.error('Nome e telefone são obrigatórios')
      return
    }

    setSaving(true)
    
    // Sanitize data: convert empty strings to null for optional fields
    const sanitizedData = {
      ...formData,
      cpf: formData.cpf.trim() || null,
      email: formData.email.trim() || null,
      bairro: formData.bairro.trim() || null,
      cidade: formData.cidade.trim() || null,
      uf: formData.uf.trim() || null,
      instagramUsername: formData.instagramUsername.trim() || null,
    }

    let response
    if (editingApoiador) {
      response = await api.put<Apoiador>(`/apoiadores/${editingApoiador.id}`, sanitizedData)
    } else {
      response = await api.post<Apoiador>('/apoiadores', sanitizedData)
    }
    
    if (response.success) {
      toast.success(editingApoiador ? 'Voluntário atualizado com sucesso!' : 'Voluntário criado com sucesso!')
      setShowModal(false)
      setFormData(initialFormData)
      setEditingApoiador(null)
      loadApoiadores()
    } else {
      toast.error(response.error || 'Erro ao salvar voluntário')
    }
    setSaving(false)
  }

  const openEditModal = (apoiador: Apoiador) => {
    setEditingApoiador(apoiador)
    setFormData({
      nomeCompleto: apoiador.nomeCompleto,
      cpf: apoiador.cpf || '',
      telefonePrincipal: apoiador.telefonePrincipal || '',
      email: apoiador.email || '',
      tipoPessoa: apoiador.tipoPessoa,
      bairro: apoiador.bairro || '',
      cidade: apoiador.cidade || '',
      uf: apoiador.uf || '',
      instagramUsername: apoiador.instagramUsername || '',
    })
    setShowModal(true)
  }

  const openCreateModal = () => {
    setEditingApoiador(null)
    setFormData(initialFormData)
    setShowModal(true)
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handlePhotoUpload = async (apoiadorId: string, file: File) => {
    const formData = new FormData()
    formData.append('foto', file)
    
    const response = await api.postMultipart<{ fotoUrl: string }>(
      `/apoiadores/${apoiadorId}/foto`,
      formData
    )
    
    if (response.success && response.data) {
      toast.success('Foto atualizada!')
      const newFotoUrl = response.data.fotoUrl
      setApoiadores(prev => prev.map(a => 
        a.id === apoiadorId ? { ...a, fotoUrl: newFotoUrl } : a
      ))
    } else {
      toast.error(response.error || 'Erro ao fazer upload')
    }
  }

  const getInitials = (name: string) => {
    const parts = name.split(' ')
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    }
    return name.charAt(0).toUpperCase()
  }

  const getTipoColor = (tipo: string) => {
    switch (tipo) {
      case 'LIDERANCA': return 'text-amber-600 border-amber-200 bg-amber-50'
      case 'CANDIDATO': return 'text-indigo-600 border-indigo-200 bg-indigo-50'
      case 'APOIADOR': return 'text-[#0056A3] border-[#0056A3]/20 bg-[#0056A3]/5'
      default: return 'text-slate-500 border-slate-200 bg-slate-50'
    }
  }

  const totalVoluntarios = apoiadores.length
  const topEngajamento = apoiadores.filter(a => a.pontuacao > 80).length

  return (
    <div className="space-y-10 selection:bg-blue-500/30">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-1 bg-[#0056A3] rounded-full" />
            <span className="text-xs font-bold text-[#0056A3] uppercase tracking-widest">Gestão de Capital Humano</span>
          </div>
          <h1 className="text-4xl font-black text-[#002B5C] tracking-tight">Base de Voluntários</h1>
          <p className="text-slate-500 mt-2 font-medium">Controle tático de lideranças e apoiadores estratégicos</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <Button 
            variant="outline"
            className="text-slate-600 hover:text-[#0056A3] hover:bg-slate-50 px-4 h-12 rounded-xl font-bold border-slate-200"
            onClick={() => handleExport('excel')}
            disabled={exporting}
          >
            {exporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Table className="w-4 h-4 mr-2" />}
            EXCEL
          </Button>
          <Button 
            variant="outline"
            className="text-slate-600 hover:text-rose-600 hover:bg-slate-50 px-4 h-12 rounded-xl font-bold border-slate-200"
            onClick={() => handleExport('pdf')}
            disabled={exporting}
          >
            {exporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />}
            PDF
          </Button>
          <Button 
            className="bg-[#0056A3] hover:bg-[#002B5C] text-white px-6 h-12 rounded-xl font-bold"
            onClick={openCreateModal}
          >
            <UserPlus className="w-5 h-5 mr-2" />
            NOVO CADASTRO
          </Button>
        </div>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#0056A3]/10 text-[#0056A3] flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Efetivo Total</p>
              <h3 className="text-2xl font-black text-[#002B5C]">{totalVoluntarios} <span className="text-sm font-bold text-slate-500 font-mono">UNIDADES</span></h3>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Star className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Alto Engajamento</p>
              <h3 className="text-2xl font-black text-[#002B5C]">{topEngajamento} <span className="text-sm font-bold text-slate-500 font-mono">ELITE</span></h3>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Mobilização 24h</p>
              <h3 className="text-2xl font-black text-[#002B5C]">85% <span className="text-sm font-bold text-slate-500 font-mono">OPERANTE</span></h3>
            </div>
          </div>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input
            placeholder="LOCALIZAR VOLUNTÁRIO POR NOME, CPF OU CONTATO..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-12 h-14 bg-slate-50 border-slate-200 rounded-xl focus:bg-white focus:border-[#0056A3]/30 text-slate-900 font-medium"
          />
        </div>
        
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="h-14 px-8 rounded-xl border-slate-200 text-slate-600 font-medium hover:text-[#0056A3] hover:bg-slate-50">
              <SlidersHorizontal className="w-4 h-4 mr-3" />
              FILTROS TÁTICOS
              {filtroTipo && <div className="ml-3 w-2 h-2 rounded-full bg-[#0056A3]" />}
            </Button>
          </SheetTrigger>
          <SheetContent className="bg-white border-l border-slate-200 text-[#002B5C]">
            <SheetHeader className="border-b border-slate-100 pb-6">
              <SheetTitle className="text-[#002B5C] font-bold uppercase">Parâmetros de Refino</SheetTitle>
              <SheetDescription className="text-slate-500 font-medium">Configuração de busca avançada</SheetDescription>
            </SheetHeader>
            <div className="py-8 space-y-8">
              <div className="space-y-4">
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Patente / Categoria</Label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { id: '', label: 'TODAS AS UNIDADES' },
                    { id: 'ELEITOR', label: 'ELEITOR' },
                    { id: 'LIDERANCA', label: 'LIDERANÇA' },
                    { id: 'APOIADOR', label: 'APOIADOR' },
                    { id: 'CANDIDATO', label: 'COORDENAÇÃO' },
                  ].map((tipo) => (
                    <button
                      key={tipo.id}
                      onClick={() => setFiltroTipo(tipo.id)}
                      className={cn(
                        "text-left px-4 py-3 rounded-xl border font-medium text-xs uppercase tracking-widest transition-all",
                        filtroTipo === tipo.id 
                          ? "bg-[#0056A3] border-transparent text-white" 
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-[#002B5C]"
                      )}
                    >
                      {tipo.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Intelligence List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-16 h-16 border-4 border-slate-200 border-t-[#0056A3] rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid gap-4">
            {apoiadores.map((apoiador, index) => (
              <div 
                key={apoiador.id} 
                className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:border-[#0056A3]/20 hover:shadow-md transition-all duration-300"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex items-center gap-6">
                    <div className="relative flex-shrink-0">
                      {apoiador.fotoUrl ? (
                        <img 
                          src={`${import.meta.env.VITE_API_URL || ''}${apoiador.fotoUrl}?t=${Date.now()}`} 
                          alt={apoiador.nomeCompleto}
                          className="w-16 h-16 rounded-2xl object-cover ring-2 ring-slate-100"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center font-bold text-xl text-slate-500">
                          {getInitials(apoiador.nomeCompleto)}
                        </div>
                      )}
                      <label className="absolute -bottom-2 -right-2 p-2 bg-[#0056A3] text-white rounded-lg opacity-0 hover:opacity-100 cursor-pointer transition-all">
                        <Upload className="w-3 h-3" />
                        <input 
                          type="file" 
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) handlePhotoUpload(apoiador.id, file)
                          }}
                        />
                      </label>
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-bold text-lg text-[#002B5C] uppercase">{apoiador.nomeCompleto}</h3>
                        <span className={cn(
                          "text-xs font-medium px-2 py-0.5 rounded border uppercase",
                          getTipoColor(apoiador.tipoPessoa)
                        )}>
                          {apoiador.tipoPessoa}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-slate-500">
                        <span className="text-xs font-medium flex items-center gap-1.5">
                          <MapPin className="w-3 h-3" />
                          {apoiador.bairro || 'SEM DISTRITO'}
                        </span>
                        <span className="text-xs font-medium flex items-center gap-1.5">
                          <Phone className="w-3 h-3" />
                          {apoiador.telefonePrincipal}
                        </span>
                        {apoiador.instagramUsername && (
                          <span className="text-xs font-medium flex items-center gap-1.5 text-indigo-600">
                            <Activity className="w-3 h-3" />
                            @{apoiador.instagramUsername}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-8 justify-between lg:justify-end border-t border-slate-100 pt-4 lg:pt-0">
                    <div className="flex items-center gap-6 pr-6 lg:border-r border-slate-100">
                      <div className="text-right">
                        <div className="text-2xl font-bold text-[#002B5C]">{apoiador.pontuacao}</div>
                        <div className="text-xs font-medium text-slate-400 uppercase">Power Ranking</div>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center p-2">
                        <Award className={cn(
                          "w-6 h-6",
                          apoiador.pontuacao > 80 ? "text-amber-500" : "text-slate-400"
                        )} />
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditModal(apoiador)}
                        className="text-slate-500 hover:text-[#0056A3] hover:bg-slate-50 rounded-xl w-10 h-10 border border-slate-200"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setDeletingApoiador(apoiador)
                          setShowDeleteConfirm(true)
                        }}
                        className="text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl w-10 h-10 border border-slate-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-slate-500 hover:text-[#002B5C] rounded-xl w-10 h-10 border border-slate-200"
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

        {!loading && apoiadores.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm py-20 text-center">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-6" />
            <h4 className="text-xl font-bold text-slate-600 uppercase">Nenhuma Unidade Encontrada</h4>
            <p className="text-slate-500 font-medium uppercase text-xs mt-2">Ajuste os filtros de varredura</p>
          </div>
        )}
      </div>

      <Pagination 
        currentPage={currentPage} 
        totalPages={totalPages} 
        onPageChange={handlePageChange} 
      />

      {/* Modais de Persistência */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="p-0 overflow-hidden bg-white border-slate-200 text-[#002B5C] max-w-2xl rounded-2xl">
          <div className="h-2 bg-gradient-to-r from-[#0056A3] to-[#42A5F5]" />
          <DialogHeader className="p-8 pb-0">
            <DialogTitle className="text-2xl font-bold uppercase">
              {editingApoiador ? 'Atualizar Unidade' : 'Novo Cadastro Operacional'}
            </DialogTitle>
            <DialogDescription className="text-slate-500 font-medium uppercase text-xs mt-2">
              Preencha os dados estratégicos com precisão
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Nome Completo</Label>
                <Input
                  className="bg-slate-50 border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
                  value={formData.nomeCompleto}
                  onChange={(e) => handleInputChange('nomeCompleto', e.target.value)}
                  placeholder="IDENTIFICAÇÃO CIVIL"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Contato Telefone</Label>
                <Input
                  className="bg-slate-50 border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
                  value={formData.telefonePrincipal}
                  onChange={(e) => handleInputChange('telefonePrincipal', e.target.value)}
                  placeholder="(00) 00000-0000"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Usuário Instagram</Label>
                <Input
                  className="bg-slate-50 border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
                  value={formData.instagramUsername}
                  onChange={(e) => handleInputChange('instagramUsername', e.target.value)}
                  placeholder="@usuario"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Patente Operacional</Label>
                <select
                  value={formData.tipoPessoa}
                  onChange={(e) => handleInputChange('tipoPessoa', e.target.value)}
                  className="w-full h-12 bg-slate-50 border border-slate-200 rounded-xl px-4 font-medium text-slate-900"
                >
                  <option value="ELEITOR">ELEITOR</option>
                  <option value="LIDERANCA">LIDERANÇA</option>
                  <option value="APOIADOR">APOIADOR</option>
                  <option value="COORDENADOR">COORDENADOR</option>
                  <option value="CANDIDATO">CANDIDATO</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Localidade (Bairro)</Label>
                <Input
                  className="bg-slate-50 border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
                  value={formData.bairro}
                  onChange={(e) => handleInputChange('bairro', e.target.value)}
                  placeholder="DISTRITO / SETOR"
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
                ABORTAR
              </Button>
              <Button 
                type="submit" 
                disabled={saving}
                className="bg-[#0056A3] hover:bg-[#002B5C] text-white font-bold uppercase text-xs px-8 rounded-xl h-12"
              >
                {saving ? 'PROCESSANDO...' : 'CONFIRMAR CADASTRO'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal de Confirmação de Exclusão */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="bg-white border-slate-200 text-[#002B5C] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold uppercase text-rose-600">Confirmar Exclusão</DialogTitle>
            <DialogDescription className="text-slate-500 font-medium uppercase text-xs mt-2">
              Esta ação é irreversível. O voluntário será removido permanentemente da base.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-[#002B5C] font-medium uppercase">
              Deseja realmente excluir <span className="text-rose-600 font-bold">{deletingApoiador?.nomeCompleto}</span>?
            </p>
          </div>
          <DialogFooter className="gap-3">
            <Button 
              variant="ghost" 
              onClick={() => setShowDeleteConfirm(false)}
              className="text-slate-500 hover:text-slate-700 rounded-xl font-medium text-xs uppercase"
            >
              CANCELAR
            </Button>
            <Button 
              onClick={handleDelete}
              disabled={saving}
              className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs uppercase px-8"
            >
              {saving ? 'EXCLUINDO...' : 'CONFIRMAR EXCLUSÃO'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ApoiadoresPage;
