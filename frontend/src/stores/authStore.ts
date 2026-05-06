import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Usuario } from '@/services/auth'
import { api } from '@/services/api'

interface AuthState {
  usuario: Usuario | null
  token: string | null
  isAuthenticated: boolean
  hydrated: boolean
  setAuth: (usuario: Usuario, token: string) => void
  logout: () => void
  initialize: () => void
  canAccess: (pageId: string, tipo: 'ler' | 'escrever') => boolean
  canView: (pageId: string) => boolean
}

const normalizePermissao = (p: string) => {
  const map: Record<string, string> = { 'ler': 'read', 'escrever': 'write', 'read': 'ler', 'write': 'escrever' }
  return map[p] || p
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      usuario: null,
      token: null,
      isAuthenticated: false,
      hydrated: false,
      setAuth: (usuario, token) => {
        api.setToken(token)
        set({ usuario, token, isAuthenticated: true })
      },
      logout: () => {
        api.setToken(null)
        set({ usuario: null, token: null, isAuthenticated: false })
      },
      initialize: () => {
        const state = get()
        if (state.token) {
          api.setToken(state.token)
        }
      },
      canAccess: (pageId: string, tipo: 'ler' | 'escrever') => {
        const { usuario } = get()
        if (!usuario?.role?.permissoes) return false
        const permissoes = usuario.role.permissoes
        if (permissoes.includes('*')) return true
        return permissoes.includes(`${pageId}:${tipo}`) || permissoes.includes(`${pageId}:${normalizePermissao(tipo)}`)
      },
      canView: (pageId: string) => {
        const { usuario } = get()
        if (!usuario?.role?.permissoes) return false
        const permissoes = usuario.role.permissoes
        if (permissoes.includes('*')) return true
        return permissoes.includes(`${pageId}:ler`) || permissoes.includes(`${pageId}:read`) ||
               permissoes.includes(`${pageId}:escrever`) || permissoes.includes(`${pageId}:write`)
      },
    }),
    {
      name: 'auth-storage',
      // Não persistir o estado de hidratação, pois queremos que ele comece sempre como false
      partialize: (state) => {
        const { hydrated, ...rest } = state
        return rest
      },
      onRehydrateStorage: () => (state, error) => {
        // Quando a reidratação termina, definimos hydrated como true incondicionalmente
        setTimeout(() => {
          useAuthStore.setState({ 
            hydrated: true,
            isAuthenticated: state ? !!state.token : false
          })
          if (state && state.token) {
            api.setToken(state.token)
          }
        }, 0)
      }
    }
  )
)