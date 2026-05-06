import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { authService } from '@/services/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Logo } from '@/components/Logo'
import { Loader2, Eye, EyeOff } from 'lucide-react'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await authService.login(email, senha)
      localStorage.setItem('token', response.token)
      localStorage.setItem('usuario', JSON.stringify(response.usuario))
      setAuth(response.usuario, response.token)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha na autenticação. Verifique os dados.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-slate-50 p-4 relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#0056A3]/5 rounded-full blur-[120px] opacity-50" />
        <div className="absolute top-1/2 -left-40 w-96 h-96 bg-[#42A5F5]/5 rounded-full blur-[120px] opacity-30" />
        
        {/* Decorative Grid */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#0056A3 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
      </div>

      <div className="w-full max-w-[420px] z-10 animate-fade-in-up">
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-6 sm:mb-8">
          <div className="bg-white p-3 sm:p-4 rounded-[1.5rem] sm:rounded-3xl mb-4 shadow-xl border border-slate-100">
            <Logo className="w-10 h-10 sm:w-12 sm:h-12" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#002B5C] tracking-tight">SYS POLÍTICA</h1>
          <p className="text-[#0056A3] text-[10px] sm:text-xs font-black uppercase tracking-[0.3em] mt-1">
            Inteligência Eleitoral
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.1)] overflow-hidden border border-slate-200">
          <div className="h-1.5 bg-gradient-to-r from-[#0056A3] via-[#42A5F5] to-[#0056A3]" />
          
          <div className="p-6 sm:p-10">
            <div className="mb-6 sm:mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-[#002B5C] mb-1">Bem-vindo</h2>
              <p className="text-slate-500 text-xs sm:text-sm font-medium">Acesse sua conta para gerenciar a campanha.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              {error && (
                <div className="bg-red-50 text-red-600 p-3 sm:p-4 rounded-xl sm:rounded-2xl text-xs sm:text-sm border border-red-100 flex items-center gap-3 animate-shake">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  {error}
                </div>
              )}
              
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="email" className="text-[10px] sm:text-xs font-bold text-[#002B5C] uppercase tracking-wider ml-1">
                  E-mail
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 sm:h-14 bg-slate-50 border-slate-200 rounded-xl sm:rounded-2xl focus:border-[#0056A3] focus:ring-[#0056A3]/20 text-base text-[#002B5C] transition-all placeholder:text-slate-400"
                  required
                  autoComplete="email"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <div className="flex justify-between items-center px-1">
                  <Label htmlFor="senha" className="text-[10px] sm:text-xs font-bold text-[#002B5C] uppercase tracking-wider">
                    Senha
                  </Label>
                  <button type="button" className="text-[9px] sm:text-[10px] font-bold text-[#42A5F5] uppercase tracking-wider hover:text-[#0056A3] transition-colors">
                    Esqueceu?
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="senha"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    className="h-12 sm:h-14 bg-slate-50 border-slate-200 rounded-xl sm:rounded-2xl focus:border-[#0056A3] focus:ring-[#0056A3]/20 pr-12 text-base text-[#002B5C] transition-all placeholder:text-slate-400"
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0056A3] transition-colors p-2"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
                  </button>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 sm:h-14 bg-[#0056A3] hover:bg-[#002B5C] text-white rounded-xl sm:rounded-2xl font-bold text-sm sm:text-base shadow-xl shadow-[#0056A3]/20 transition-all active:scale-[0.98] mt-2 sm:mt-4"
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                    <span>Autenticando...</span>
                  </div>
                ) : 'Acessar Sistema'}
              </Button>
            </form>

            <div className="mt-6 sm:mt-8 pt-6 border-t border-slate-100 text-center">
              <p className="text-[9px] sm:text-[10px] text-slate-400 font-medium uppercase tracking-widest leading-relaxed">
                Plataforma de Alta Performance<br />
                © 2026 SYS POLÍTICA
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
export default LoginPage;