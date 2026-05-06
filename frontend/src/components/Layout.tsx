import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useNotificacaoStore } from '@/stores/notificacaoStore'
import { Button } from '@/components/ui/button'
import {
  LayoutDashboard,
  Users,
  HeartHandshake,
  Calendar,
  Presentation,
  Map,
  MessageSquare,
  BarChart3,
  Settings,
  Bell,
  LogOut,
  Menu,
  X,
  TrendingUp,
  Brain,
  ChevronRight,
  Instagram
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Logo } from './Logo'

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard', tipo: 'ler' },
  { path: '/apoiadores', icon: Users, label: 'Voluntários', id: 'apoiadores', tipo: 'ler' },
  { path: '/doadores', icon: HeartHandshake, label: 'Doadores', id: 'doadores', tipo: 'ler' },
  { path: '/eventos', icon: Calendar, label: 'Atividades', id: 'eventos', tipo: 'ler' },
  { path: '/candidato', icon: Presentation, label: 'Candidato', id: 'politico', tipo: 'ler' },
  { path: '/eleitores', icon: Users, label: 'Eleitores', id: 'eleitores', tipo: 'ler' },
  { path: '/regioes', icon: Map, label: 'Territórios', id: 'regioes', tipo: 'ler' },
  { path: '/pesquisas', icon: BarChart3, label: 'Pesquisas', id: 'pesquisas', tipo: 'ler' },
  { path: '/comunicacao', icon: MessageSquare, label: 'Comunicação', id: 'comunicacao', tipo: 'ler' },
  { path: '/relatorios', icon: BarChart3, label: 'Relatórios', id: 'relatorios', tipo: 'ler' },
  { path: '/configuracoes', icon: Settings, label: 'Configurações', id: 'configuracoes', tipo: 'ler' },
]

export function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { usuario, logout, canAccess, canView } = useAuthStore()
  const { notificacoes, naoLidas, fetchNotificacoes, marcarLida } = useNotificacaoStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)

  useEffect(() => {
    fetchNotificacoes()
    const interval = setInterval(fetchNotificacoes, 30000)
    return () => clearInterval(interval)
  }, [fetchNotificacoes])

  const filteredNavItems = navItems.filter(item => canView(item.id))

  const handleNotificationClick = (notif: any) => {
    if (!notif.lida) {
      marcarLida(notif.id)
    }
    if (notif.link) {
      navigate(notif.link)
    }
    setShowNotifications(false)
  }

  const getNotifIcon = (tipo: string) => {
    switch (tipo) {
      case 'DEMANDA': return '📋'
      case 'TAREFA': return '✅'
      case 'EVENTO': return '📅'
      case 'APOIADOR': return '👤'
      default: return '🔔'
    }
  }

  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  return (
    <div className="min-h-screen bg-slate-50 relative text-[#002B5C] overflow-x-hidden">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#0056A3]/5 rounded-full blur-[120px] opacity-50" />
        <div className="absolute top-1/2 -left-40 w-96 h-96 bg-[#42A5F5]/5 rounded-full blur-[120px] opacity-30" />
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-[#002B5C]/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-72 bg-white border-r border-slate-200 transition-transform duration-300 lg:translate-x-0 flex flex-col shadow-lg",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <Logo />
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
          {filteredNavItems.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                  isActive 
                    ? "bg-[#0056A3] text-white shadow-md shadow-[#0056A3]/20" 
                    : "text-slate-600 hover:bg-slate-100 hover:text-[#0056A3]"
                )}
              >
                <div className={cn(
                  "p-2 rounded-lg transition-all duration-200",
                  isActive 
                    ? "bg-white/20 text-white" 
                    : "bg-slate-100 text-slate-500 group-hover:bg-[#0056A3]/10 group-hover:text-[#0056A3]"
                )}>
                  <item.icon className="w-4 h-4" />
                </div>
                <span className="font-semibold tracking-tight text-sm">
                  {item.label}
                </span>
                {isActive && (
                  <div className="w-1.5 h-1.5 rounded-full bg-[#42A5F5] ml-auto" />
                )}
              </Link>
            )
          })}

          {(canAccess('analise', 'ler') || canAccess('inteligencia', 'ler')) && (
            <div className="pt-4 mt-4 border-t border-slate-100">
              <p className="px-4 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Avançado</p>
              {canAccess('analise', 'ler') && (
                <Link 
                  to="/analise-2026" 
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5 group rounded-xl transition-all",
                    location.pathname === '/analise-2026' ? "bg-[#0056A3] text-white" : "text-slate-500 hover:text-[#0056A3] hover:bg-slate-100"
                  )}
                >
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-sm font-semibold">Análise 2026</span>
                </Link>
              )}
              {canAccess('inteligencia', 'ler') && (
                <Link 
                  to="/inteligencia" 
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5 group rounded-xl transition-all",
                    location.pathname === '/inteligencia' ? "bg-[#0056A3] text-white" : "text-slate-500 hover:text-[#0056A3] hover:bg-slate-100"
                  )}
                >
                  <Brain className="w-4 h-4" />
                  <span className="text-sm font-semibold">Inteligência</span>
                </Link>
              )}
              <Link 
                to="/marketing/instagram" 
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 group rounded-xl transition-all",
                  location.pathname === '/marketing/instagram' ? "bg-[#0056A3] text-white" : "text-slate-500 hover:text-[#0056A3] hover:bg-slate-100"
                )}
              >
                <Instagram className="w-4 h-4" />
                <span className="text-sm font-semibold">Instagram</span>
              </Link>
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3 mb-4 p-3 rounded-xl bg-white border border-slate-100 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-[#0056A3] flex items-center justify-center text-white font-bold shadow-inner">
              {usuario?.nomeCompleto?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#002B5C] truncate">{usuario?.nomeCompleto || 'Usuário'}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest truncate font-bold">{usuario?.role?.nome || 'Gestão Política'}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl font-semibold transition-colors"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </aside>

      <div className="lg:pl-72 relative min-h-screen flex flex-col">
        <header className="sticky top-0 z-30 h-16 lg:h-20 border-b border-slate-200 bg-white/80 backdrop-blur-md shadow-sm">
          <div className="flex items-center justify-between h-full px-4 lg:px-8 max-w-[1600px] mx-auto w-full">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-[#002B5C] transition-colors"
              >
                <Menu className="w-6 h-6" />
              </button>
              
              <div className="lg:hidden">
                <Logo collapsed />
              </div>

              <div className="hidden lg:block">
                <h2 className="text-xl font-bold text-[#002B5C] tracking-tight">
                  {navItems.find((item) => item.path === location.pathname)?.label || 'Painel Principal'}
                </h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest">
                    Sistema de Gestão Política
                  </p>
                  {location.pathname !== '/' && (
                    <>
                      <ChevronRight className="w-3 h-3 text-slate-300" />
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest">
                        {navItems.find((item) => item.path === location.pathname)?.label || ''}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 lg:gap-4">
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative text-slate-500 hover:text-[#0056A3] hover:bg-slate-100 rounded-full transition-all"
                  onClick={() => setShowNotifications(!showNotifications)}
                >
                  <Bell className="w-5 h-5" />
                  {naoLidas > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#0056A3] rounded-full text-[10px] flex items-center justify-center text-white font-bold shadow-lg shadow-[#0056A3]/40">
                      {naoLidas}
                    </span>
                  )}
                </Button>
                {showNotifications && (
                  <div className="absolute right-0 mt-4 w-[calc(100vw-2rem)] sm:w-80 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in slide-in-from-top-2 duration-200">
                    <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/80 backdrop-blur-sm">
                      <h4 className="text-sm font-bold text-[#002B5C]">Notificações</h4>
                      {naoLidas > 0 && (
                        <button 
                          onClick={() => useNotificacaoStore.getState().marcarTodasLidas()}
                          className="text-[10px] font-black text-[#0056A3] uppercase tracking-wider hover:underline"
                        >
                          Limpar tudo
                        </button>
                      )}
                    </div>
                    <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                      {(!notificacoes || !Array.isArray(notificacoes) || notificacoes.length === 0) ? (
                        <div className="p-8 text-center">
                          <Bell className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                          <p className="text-xs text-slate-400 font-medium">Nenhuma notificação por aqui</p>
                        </div>
                      ) : (
                        notificacoes.map((n) => (
                          <div
                            key={n.id}
                            className={cn(
                              "p-4 border-b border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors relative",
                              !n.lida ? 'bg-[#0056A3]/5 after:absolute after:left-0 after:top-0 after:bottom-0 after:w-1 after:bg-[#0056A3]' : ''
                            )}
                            onClick={() => handleNotificationClick(n)}
                          >
                            <div className="flex items-start gap-3">
                              <span className="text-xl flex-shrink-0">{getNotifIcon(n.tipo)}</span>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm text-[#002B5C] font-semibold leading-snug">{n.mensagem}</p>
                                <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-tighter">{n.tempo}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0056A3]/5 border border-[#0056A3]/10">
                <span className="w-2 h-2 rounded-full bg-[#0056A3] animate-pulse" />
                <span className="text-[10px] text-[#0056A3] font-bold uppercase tracking-widest">Ativo</span>
              </div>

              <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-gradient-to-br from-[#0056A3] to-[#42A5F5] flex items-center justify-center text-white font-bold text-sm shadow-md shadow-[#0056A3]/20">
                {usuario?.nomeCompleto?.charAt(0) || 'U'}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden">
          <div className="p-4 lg:p-8 max-w-[1600px] mx-auto w-full">
            <div className="page-enter">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>

  )
}