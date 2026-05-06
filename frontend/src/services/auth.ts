import { api } from './api'

export interface Usuario {
  id: string
  email: string
  nomeCompleto: string
  telefone?: string
  fotoUrl?: string
  role?: {
    nome: string
    permissoes: string[]
  }
}

export interface LoginResponse {
  token: string
  usuario: Usuario
}

export const authService = {
  async login(email: string, senha: string): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>('/auth/login', { email, senha })
    if (!response.success) {
      throw new Error(response.error || 'Falha no login')
    }
    return response.data!
  },

  async me(): Promise<Usuario> {
    const response = await api.get<Usuario>('/auth/me')
    if (!response.success) {
      throw new Error(response.error || 'Falha ao buscar usuário')
    }
    return response.data!
  },

  async registrar(data: {
    email: string
    senha: string
    nomeCompleto: string
    cpf?: string
    telefone?: string
  }): Promise<{ id: string; email: string; nomeCompleto: string }> {
    const response = await api.post<{ id: string; email: string; nomeCompleto: string }>('/auth/registrar', data)
    if (!response.success) {
      throw new Error(response.error || 'Falha no cadastro')
    }
    return response.data!
  },

  logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    api.setToken(null)
  },
}