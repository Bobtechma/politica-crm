import { create } from 'zustand'
import { api } from '@/services/api'

export interface Notificacao {
  id: string
  tipo: string
  titulo: string
  mensagem: string
  lida: boolean
  link?: string
  tempo: string
}

interface NotificacaoState {
  notificacoes: Notificacao[]
  naoLidas: number
  loading: boolean
  fetchNotificacoes: () => Promise<void>
  marcarLida: (id: string) => Promise<void>
  marcarTodasLidas: () => Promise<void>
  limparTodas: () => void
}

export const useNotificacaoStore = create<NotificacaoState>((set, get) => ({
  notificacoes: [],
  naoLidas: 0,
  loading: false,

  fetchNotificacoes: async () => {
    try {
      set({ loading: true })
      const response = await api.get<Notificacao[]>('/notificacoes')
      if (response.success && Array.isArray(response.data)) {
        const naoLidas = response.data.filter(n => !n.lida).length
        set({ notificacoes: response.data, naoLidas, loading: false })
      } else {
        set({ notificacoes: [], naoLidas: 0, loading: false })
      }
    } catch (error) {
      console.error('Erro ao buscar notificações:', error)
      set({ notificacoes: [], naoLidas: 0, loading: false })
    }
  },

  marcarLida: async (id: string) => {
    try {
      await api.put(`/notificacoes/${id}/lida`)
      const { notificacoes } = get()
      if (!Array.isArray(notificacoes)) return;
      
      const atualizada = notificacoes.map(n => 
        n.id === id ? { ...n, lida: true } : n
      )
      set({ 
        notificacoes: atualizada, 
        naoLidas: atualizada.filter(n => !n.lida).length 
      })
    } catch (error) {
      console.error('Erro ao marcar como lida:', error)
    }
  },

  marcarTodasLidas: async () => {
    try {
      const { notificacoes } = get()
      if (!Array.isArray(notificacoes)) return;

      const naoLidas = notificacoes.filter(n => !n.lida)
      for (const n of naoLidas) {
        await api.put(`/notificacoes/${n.id}/lida`)
      }
      const atualizada = notificacoes.map(n => ({ ...n, lida: true }))
      set({ notificacoes: atualizada, naoLidas: 0 })
    } catch (error) {
      console.error('Erro ao marcar todas como lidas:', error)
    }
  },

  limparTodas: () => {
    set({ notificacoes: [], naoLidas: 0 })
  },
}))