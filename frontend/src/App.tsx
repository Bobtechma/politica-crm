import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './stores/authStore'
import { Toaster } from 'sonner'
import { Layout } from './components/Layout'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { ApoiadoresPage } from './pages/ApoiadoresPage'
import { DemandasPage } from './pages/DemandasPage'
import { EventosPage } from './pages/EventosPage'
import { TarefasPage } from './pages/TarefasPage'
import { RegioesPage } from './pages/RegioesPage'
import { RelatoriosPage } from './pages/RelatoriosPage'
import { PoliticalAnalyticsPage } from './pages/PoliticalAnalyticsPage'
import { IntelligencePage } from './pages/IntelligencePage'
import { PesquisasPage } from './pages/PesquisasPage'
import { EleitoresPage } from './pages/EleitoresPage'
import { DoadoresPage } from './pages/DoadoresPage'
import { CandidatoPage } from './pages/CandidatoPage'
import { ComunicacaoPage } from './pages/ComunicacaoPage'
import { ConfiguracoesPage } from './pages/ConfiguracoesPage'
import InstagramPage from './pages/InstagramPage'
import React, { useEffect, useState } from 'react'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, initialize, token, hydrated } = useAuthStore()
  const [isReady, setIsReady] = useState(false)
  
  useEffect(() => {
    // Inicializa o ApiClient com o token do storage se existir
    if (hydrated) {
      initialize()
      setIsReady(true)
    }
  }, [hydrated, initialize])
  
  if (!hydrated || !isReady) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#0056A3] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium animate-pulse">Carregando sua sessão...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  return <>{children}</>
}

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="apoiadores" element={<ApoiadoresPage />} />
          <Route path="demandas" element={<DemandasPage />} />
          <Route path="eventos" element={<EventosPage />} />
          <Route path="tarefas" element={<TarefasPage />} />
          <Route path="regioes" element={<RegioesPage />} />
          <Route path="relatorios" element={<RelatoriosPage />} />
          <Route path="doadores" element={<DoadoresPage />} />
          <Route path="candidato" element={<CandidatoPage />} />
          <Route path="eleitores" element={<EleitoresPage />} />
          <Route path="comunicacao" element={<ComunicacaoPage />} />
          <Route path="pesquisas" element={<PesquisasPage />} />
          <Route path="configuracoes" element={<ConfiguracoesPage />} />
          <Route path="analise-2026" element={<PoliticalAnalyticsPage />} />
          <Route path="inteligencia" element={<IntelligencePage />} />
          <Route path="marketing/instagram" element={<InstagramPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App