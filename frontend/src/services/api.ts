const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  warning?: string
  sentimento?: string
}

class ApiClient {
  private token: string | null = null

  setToken(token: string | null) {
    this.token = token
  }

  private handleApiError(response: Response, data: any): { success: boolean; error: string } {
    if (response.status === 401) {
      console.warn('401 Unauthorized detectado:', data)
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/login?expired=true'
      }
      return { success: false, error: 'Sessão expirada. Faça login novamente.' }
    }
    
    if (response.status === 403) {
      return { success: false, error: 'Acesso negado. Você não tem permissão para esta ação.' }
    }
    
    if (response.status === 404) {
      return { success: false, error: 'Recurso não encontrado.' }
    }
    
    // Prioriza a mensagem de erro enviada pelo servidor, se existir
    const serverMessage = data?.error || data?.message
    
    if (response.status >= 500) {
      return { 
        success: false, 
        error: serverMessage || 'Erro do servidor. Tente novamente mais tarde.' 
      }
    }
    
    return {
      success: false,
      error: serverMessage || `Erro ${response.status}: ${response.statusText}`
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    let headers: HeadersInit = {
      ...options.headers,
    }

    if (!this.token) {
      const storedToken = localStorage.getItem('token')
      if (storedToken) {
        this.token = storedToken
      } else {
        try {
          const authStorage = localStorage.getItem('auth-storage')
          if (authStorage) {
            const parsed = JSON.parse(authStorage)
            if (parsed.state?.token) {
              this.token = parsed.state.token
            }
          }
        } catch (e) {
          // ignore
        }
      }
    }

    if (this.token) {
      ;(headers as Record<string, string>)['Authorization'] = `Bearer ${this.token}`
    }

    if (!(options.body instanceof FormData)) {
      headers = {
        ...headers,
        'Content-Type': 'application/json',
      }
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      })

      // Se a resposta for vazia (ex: 204 No Content), retorna sucesso sem data
      if (response.status === 204) {
        return { success: true } as any
      }

      let data: any
      try {
        data = await response.json()
      } catch (e) {
        data = null
      }

      if (!response.ok) {
        return this.handleApiError(response, data)
      }

      if (data && data.success && data.data !== undefined) {
        return { success: true, data: data.data }
      }
      
      return { success: true, data }
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        return {
          success: false,
          error: 'Erro de conexão. Verifique sua internet.',
        }
      }
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro inesperado',
      }
    }
  }

  get<T>(endpoint: string, options?: RequestInit) {
    return this.request<T>(endpoint, { method: 'GET', ...options })
  }

  post<T>(endpoint: string, body?: unknown, options: RequestInit = {}) {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    })
  }

  postMultipart<T>(endpoint: string, body: FormData) {
    const headers: HeadersInit = {}
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`
    }
    return this.request<T>(endpoint, {
      method: 'POST',
      body,
      headers,
    })
  }

  put<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  patch<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  delete<T>(endpoint: string) {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }

  async downloadBlob(
    endpoint: string,
    filename: string,
    options: RequestInit = {}
  ): Promise<{ success: boolean; error?: string }> {
    const headers: HeadersInit = {
      ...options.headers,
    }

    if (this.token) {
      ;(headers as Record<string, string>)['Authorization'] = `Bearer ${this.token}`
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'GET',
        ...options,
        headers,
      })

      if (!response.ok) {
        let errorMsg = `Erro ${response.status}: ${response.statusText}`
        try {
          const errData = await response.json()
          errorMsg = errData.error || errorMsg
        } catch (e) {
          // ignore
        }
        return { success: false, error: errorMsg }
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro inesperado ao baixar arquivo',
      }
    }
  }
}

export const api = new ApiClient()