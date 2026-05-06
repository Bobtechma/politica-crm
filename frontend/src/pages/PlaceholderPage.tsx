import { Logo } from '@/components/Logo'
import { Button } from '@/components/ui/button'
import { useNavigate } from 'react-router-dom'
import { Home } from 'lucide-react'

export function PlaceholderPage({ title }: { title: string }) {
  const navigate = useNavigate()
  
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
      <div className="mb-8 opacity-20">
        <Logo className="scale-150" />
      </div>
      <h1 className="text-3xl font-bold text-[hsl(var(--sovereign-navy))] mb-4">
        {title}
      </h1>
      <p className="text-slate-500 max-w-md mb-8 leading-relaxed">
        Esta funcionalidade está sendo preparada para o ciclo de monitoramento estratégico 2026. Em breve você terá acesso a todas as ferramentas de gestão desta categoria.
      </p>
      <Button 
        onClick={() => navigate('/')}
        className="bg-[hsl(var(--primary))] hover:bg-[hsl(var(--primary)/0.9)] text-white rounded-xl px-8 py-6 h-auto font-bold shadow-lg shadow-blue-500/20 transition-all hover:-translate-y-1"
      >
        <Home className="w-5 h-5 mr-2" />
        Voltar para o Dashboard
      </Button>
    </div>
  )
}
