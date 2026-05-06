import { useState, useEffect } from 'react'
import { api } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { MapPin, Globe, Loader2, Pencil, Trash2, Search, Plus, Layers, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'

interface Regiao {
  id: string
  nome: string
  tipo: string
  descricao?: string | null
  populacao?: number | null
  latitude?: number | null
  longitude?: number | null
  cor?: string | null
  responsavel?: {
    nomeCompleto: string
  }
}

interface FormData {
  nome: string
  tipo: string
  descricao: string
  populacao: number
}

const initialFormData: FormData = {
  nome: '',
  tipo: 'BAIRRO',
  descricao: '',
  populacao: 0,
}

const tiposRegiao = [
  { value: 'MUNICIPIO', label: 'Município' },
  { value: 'BAIRRO', label: 'Bairro' },
  { value: 'DISTRITO', label: 'Distrito' },
  { value: 'ZONA', label: 'Zona' },
  { value: 'SETOR', label: 'Setor' },
]

export function RegioesPage() {
  const [regioes, setRegioes] = useState<Regiao[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [editingRegiao, setEditingRegiao] = useState<Regiao | null>(null)
  const [deletingRegiao, setDeletingRegiao] = useState<Regiao | null>(null)
  const [formData, setFormData] = useState<FormData>(initialFormData)
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500)
    return () => clearTimeout(timer)
  }, [searchTerm])

  useEffect(() => {
    loadRegioes()
  }, [debouncedSearch])

  const loadRegioes = async () => {
    setLoading(true)
    let url = '/regioes'
    if (debouncedSearch) url += `?search=${encodeURIComponent(debouncedSearch)}`

    const response = await api.get<Regiao[]>(url)
    if (response.success && response.data) {
      setRegioes(response.data)
    }
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.nome || !formData.tipo) {
      toast.error('Nome e tipo são obrigatórios')
      return
    }

    setSaving(true)
    
    let response
    if (editingRegiao) {
      response = await api.put<Regiao>(`/regioes/${editingRegiao.id}`, formData)
    } else {
      response = await api.post<Regiao>('/regioes', formData)
    }
    
    if (response.success) {
      toast.success(editingRegiao ? 'Região atualizada com sucesso!' : 'Região criada com sucesso!')
      setShowModal(false)
      setFormData(initialFormData)
      setEditingRegiao(null)
      loadRegioes()
    } else {
      toast.error(response.error || 'Erro ao salvar região')
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!deletingRegiao) return
    
    setSaving(true)
    const response = await api.delete(`/regioes/${deletingRegiao.id}`)
    
    if (response.success) {
      toast.success('Região removida com sucesso!')
      setShowDeleteConfirm(false)
      setDeletingRegiao(null)
      loadRegioes()
    } else {
      toast.error(response.error || 'Erro ao remover região')
    }
    setSaving(false)
  }

  const openEditModal = (regiao: Regiao) => {
    setEditingRegiao(regiao)
    setFormData({
      nome: regiao.nome,
      tipo: regiao.tipo,
      descricao: regiao.descricao || '',
      populacao: regiao.populacao || 0,
    })
    setShowModal(true)
  }

  const openCreateModal = () => {
    setEditingRegiao(null)
    setFormData(initialFormData)
    setShowModal(true)
  }

  const handleInputChange = (field: keyof FormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const getTipoLabel = (tipo: string) => {
    switch (tipo) {
      case 'BAIRRO': return 'Bairro'
      case 'DISTRITO': return 'Distrito'
      case 'SETOR': return 'Setor'
      case 'ZONA': return 'Zona'
      case 'MUNICIPIO': return 'Município'
      default: return tipo
    }
  }

  const getTipoBadge = (tipo: string) => {
    switch (tipo) {
      case 'BAIRRO': return 'bg-slate-100/50 text-slate-700 border-slate-200/50'
      case 'DISTRITO': return 'bg-blue-100/50 text-blue-700 border-blue-200/50'
      case 'SETOR': return 'bg-amber-100/50 text-amber-700 border-amber-200/50'
      case 'ZONA': return 'bg-indigo-100/50 text-indigo-700 border-indigo-200/50'
      case 'MUNICIPIO': return 'bg-emerald-100/50 text-emerald-700 border-emerald-200/50'
      default: return 'bg-slate-100 text-slate-700'
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold tracking-tight text-[hsl(var(--sovereign-navy))]">
            Malha <span className="italic font-extrabold">Geopolítica</span>
          </h1>
          <p className="text-slate-500 font-medium">Gestão de territórios, distritos e setores estratégicos</p>
        </div>
        <Button 
          className="bg-[#0056A3] hover:scale-[1.02] active:scale-[0.98] transition-all rounded-xl px-8 py-6 shadow-xl shadow-navy-200/30 font-bold"
          onClick={openCreateModal}
        >
          <Plus className="w-5 h-5 mr-2" />
          Mapear Território
        </Button>
      </div>

      {/* Control Map Filter */}
      <div className="flex flex-col md:flex-row gap-4 items-center bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input
            placeholder="Pesquisar por nome ou descrição do território..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 h-12 border-none bg-transparent focus-visible:ring-0 text-slate-900 placeholder:text-slate-400 font-semibold text-lg"
          />
        </div>
        <div className="h-8 w-px bg-slate-100 hidden md:block" />
        <div className="flex items-center gap-2 px-4 text-slate-400 text-sm font-bold uppercase tracking-widest">
          <Layers className="w-4 h-4" />
          {regioes.length} Áreas Mapeadas
        </div>
      </div>

      {/* Regional Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <Loader2 className="w-12 h-12 text-[hsl(var(--sovereign-navy))] animate-spin opacity-20" />
          <span className="text-slate-400 font-black uppercase tracking-[0.2em] animate-pulse">Sincronizando Malha...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {regioes.length > 0 ? (
            regioes.map((regiao, index) => (
              <div 
                key={regiao.id}
                className="editorial-card group hover:scale-[1.02] transition-all duration-500 overflow-hidden"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.07] group-hover:scale-110 transition-all duration-700 pointer-events-none">
                  <MapPin className="w-32 h-32 text-[hsl(var(--sovereign-navy))]" />
                </div>

                <div className="relative z-10 space-y-6">
                  <div className="flex justify-between items-start">
                    <span className={`px-3 py-1 rounded-lg border text-[10px] font-black uppercase tracking-[0.15em] ${getTipoBadge(regiao.tipo)}`}>
                      {getTipoLabel(regiao.tipo)}
                    </span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-[-4px] group-hover:translate-y-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditModal(regiao)}
                        className="rounded-lg h-8 w-8 text-slate-400 hover:text-[hsl(var(--sovereign-navy))] hover:bg-slate-50"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setDeletingRegiao(regiao)
                          setShowDeleteConfirm(true)
                        }}
                        className="rounded-lg h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-2xl font-black text-slate-900 group-hover:text-[hsl(var(--sovereign-navy))] transition-colors tracking-tight">
                      {regiao.nome}
                    </h3>
                    <p className="text-slate-500 font-medium mt-2 line-clamp-2 min-h-[3rem] text-sm leading-relaxed">
                      {regiao.descricao || "Nenhuma diretriz estratégica definida para este território."}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Demografia</span>
                      <span className="text-lg font-black text-slate-800 tracking-tighter">
                        {regiao.populacao?.toLocaleString('pt-BR') || "—"} <span className="text-[10px] text-slate-400 ml-1">Hab.</span>
                      </span>
                    </div>
                    <Button 
                      variant="ghost"
                      className="rounded-xl text-[hsl(var(--sovereign-navy))] font-bold hover:bg-slate-100/50 group/btn"
                    >
                      Analise Tática
                      <ChevronRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-32 text-center editorial-card bg-slate-50/50 border-dashed border-2 border-slate-200">
              <Globe className="w-16 h-16 text-slate-200 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-slate-400">Território não explorado</h3>
              <p className="text-slate-400 mt-2 font-medium max-w-sm mx-auto">Comece mapeando os distritos e bairros chave para sua operação.</p>
              <Button 
                variant="outline" 
                className="mt-8 rounded-xl border-slate-200 hover:bg-white"
                onClick={openCreateModal}
              >
                Novo Mapeamento
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Modern Modal Overhaul */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-xl p-0 overflow-hidden border-none shadow-3xl rounded-[2.5rem]">
          <div className="bg-[#0056A3] px-10 py-12 text-white relative">
            <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none">
              <MapPin className="w-32 h-32" />
            </div>
            <DialogTitle className="text-4xl font-black tracking-tighter mb-2">
              {editingRegiao ? 'Refinar Território' : 'Mapear Área'}
            </DialogTitle>
            <DialogDescription className="text-blue-100/60 font-medium text-lg italic">
              Expansão da rede de influência geopolítica.
            </DialogDescription>
          </div>

          <form onSubmit={handleSubmit} className="p-10 space-y-8 bg-white">
            <div className="grid gap-8">
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Identificação do Território</Label>
                <Input
                  placeholder="Ex: Zona Oeste - Distrito Industrial"
                  value={formData.nome}
                  onChange={(e) => handleInputChange('nome', e.target.value)}
                  className="h-14 rounded-2xl bg-slate-50 border-none focus:bg-white focus:ring-2 focus:ring-navy-500/10 transition-all text-slate-900 font-bold text-xl shadow-inner-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Tipo Administrativo</Label>
                  <select
                    value={formData.tipo}
                    onChange={(e) => handleInputChange('tipo', e.target.value)}
                    className="w-full h-14 px-5 rounded-2xl bg-slate-50 border-none text-slate-900 font-black text-sm uppercase tracking-widest focus:ring-2 focus:ring-navy-500/10 shadow-inner-sm"
                  >
                    {tiposRegiao.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Potencial Demográfico</Label>
                  <Input
                    type="number"
                    placeholder="População estimada"
                    value={formData.populacao}
                    onChange={(e) => handleInputChange('populacao', parseInt(e.target.value) || 0)}
                    className="h-14 rounded-2xl bg-slate-50 border-none text-slate-900 font-black shadow-inner-sm"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Diretrizes Estratégicas</Label>
                <textarea
                  placeholder="Defina o perfil socioeconômico e objetivos nesta região..."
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
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sincronizar Malha'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Regional Deletion Control */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="max-w-md rounded-[2rem] p-10 text-center border-none shadow-3xl">
          <div className="w-24 h-24 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner-sm rotate-3 transition-transform">
            <Globe className="w-12 h-12" />
          </div>
          <DialogTitle className="text-3xl font-black text-slate-900 mb-2 tracking-tighter">Desativar Território?</DialogTitle>
          <DialogDescription className="text-slate-500 font-medium text-lg leading-relaxed mb-10">
            Você está prestes a remover <span className="text-red-600 font-black">{deletingRegiao?.nome}</span> da inteligência geopolítica. Todos os dados demográficos serão arquivados.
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

export default RegioesPage
