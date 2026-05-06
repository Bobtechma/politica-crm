import { useEffect, useState } from 'react'
import { api } from '@/services/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Users, 
  FileText, 
  Calendar, 
  TrendingUp,
  BarChart3
} from 'lucide-react'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts'

interface ApiListData {
  items: any[]
  total: number
}

interface Stats {
  totalApoiadores: number
  totalDemandas: number
  totalEventos: number
  demandasPorStatus: { status: string; total: number }[]
  demandasPorCategoria: { categoria: string; total: number }[]
  apoiadoresPorTipo: { tipo: string; total: number }[]
  demandasPorMes: { mes: string; total: number }[]
  eventosPorMes: { mes: string; total: number }[]
}

const COLORS = ['#1E3A8A', '#0F172A', '#334155', '#475569', '#64748B', '#94A3B8']

export function RelatoriosPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    setLoading(true)
    try {
      const [apo, dem, evt] = await Promise.all([
        api.get<ApiListData>('/apoiadores?limit=0'),
        api.get<ApiListData>('/demandas?limit=100'),
        api.get<ApiListData>('/eventos?limit=100'),
      ])

      const demandas = dem.data?.items || []
      const eventos = evt.data?.items || []

      const porStatus = demandas.reduce((acc: any, d: any) => {
        acc[d.status] = (acc[d.status] || 0) + 1
        return acc
      }, {})
      const demandasPorStatus = Object.entries(porStatus).map(([status, total]) => ({ 
        status: status.replace('_', ' '), 
        total: total as number
      }))

      const porCategoria = demandas.reduce((acc: any, d: any) => {
        acc[d.categoria || 'Sem Categoria'] = (acc[d.categoria] || 0) + 1
        return acc
      }, {})
      const demandasPorCategoria = Object.entries(porCategoria).map(([categoria, total]) => ({ 
        categoria, 
        total: total as number
      }))

      const porTipo = (apo.data?.items || []).reduce((acc: any, a: any) => {
        acc[a.tipoPessoa] = (acc[a.tipoPessoa] || 0) + 1
        return acc
      }, {})
      const apoiadoresPorTipo = Object.entries(porTipo).map(([tipo, total]) => ({ 
        tipo: tipo.replace('_', ' '), 
        total: total as number
      }))

      const porMesD = demandas.reduce((acc: any, d: any) => {
        const mes = new Date(d.createdAt).toLocaleDateString('pt-BR', { month: 'short' })
        acc[mes] = (acc[mes] || 0) + 1
        return acc
      }, {})
      const demandasPorMes = Object.entries(porMesD).map(([mes, total]) => ({ mes, total: total as number }))

      const porMesE = eventos.reduce((acc: any, e: any) => {
        const mes = new Date(e.dataInicio).toLocaleDateString('pt-BR', { month: 'short' })
        acc[mes] = (acc[mes] || 0) + 1
        return acc
      }, {})
      const eventosPorMes = Object.entries(porMesE).map(([mes, total]) => ({ mes, total: total as number }))

      setStats({
        totalApoiadores: apo.data?.total || 0,
        totalDemandas: demandas.length,
        totalEventos: eventos.length,
        demandasPorStatus,
        demandasPorCategoria,
        apoiadoresPorTipo,
        demandasPorMes,
        eventosPorMes,
      })
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error)
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="space-y-6 p-8">
        <div className="h-8 w-48 bg-white/10 animate-pulse rounded" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-white/5 animate-pulse rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Relatórios</h1>
        <p className="text-slate-500 mt-1">Estatísticas e análises do sistema</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-slate-200 bg-white shadow-sm editorial-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium">Total Apoiadores</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.totalApoiadores}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[hsl(var(--sovereign-navy))] flex items-center justify-center shadow-lg">
                <Users className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-sm editorial-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium">Total Demandas</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.totalDemandas}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg">
                <FileText className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-sm editorial-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium">Total Eventos</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.totalEventos}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-green-600 flex items-center justify-center shadow-lg">
                <Calendar className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="demandas" className="space-y-4">
        <TabsList className="bg-slate-100 border border-slate-200 p-1">
          <TabsTrigger value="demandas" className="data-[state=active]:bg-[hsl(var(--sovereign-navy))] data-[state=active]:text-white text-slate-600 font-semibold">
            <BarChart3 className="w-4 h-4 mr-2" />
            Demandas
          </TabsTrigger>
          <TabsTrigger value="apoiadores" className="data-[state=active]:bg-[hsl(var(--sovereign-navy))] data-[state=active]:text-white text-slate-600 font-semibold">
            <Users className="w-4 h-4 mr-2" />
            Apoiadores
          </TabsTrigger>
          <TabsTrigger value="tendencia" className="data-[state=active]:bg-[hsl(var(--sovereign-navy))] data-[state=active]:text-white text-slate-600 font-semibold">
            <TrendingUp className="w-4 h-4 mr-2" />
            Tendências
          </TabsTrigger>
        </TabsList>

        <TabsContent value="demandas" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-slate-200 bg-white shadow-sm editorial-card overflow-hidden">
              <CardHeader className="bg-slate-50 border-b border-slate-100">
                <CardTitle className="text-slate-800 text-sm font-semibold">Por Status</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={stats?.demandasPorStatus || []}
                      dataKey="total"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ status, total }) => `${status}: ${total}`}
                    >
                      {(stats?.demandasPorStatus || []).map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                    />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="border-slate-200 bg-white shadow-sm editorial-card overflow-hidden">
              <CardHeader className="bg-slate-50 border-b border-slate-100">
                <CardTitle className="text-slate-800 text-sm font-semibold">Por Categoria</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats?.demandasPorCategoria || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="categoria" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                    />
                    <Bar dataKey="total" fill="hsl(var(--sovereign-navy))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="apoiadores" className="space-y-6">
          <Card className="border-slate-200 bg-white shadow-sm editorial-card overflow-hidden">
            <CardHeader className="bg-slate-50 border-b border-slate-100">
              <CardTitle className="text-slate-800 text-sm font-semibold">Por Tipo</CardTitle>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={stats?.apoiadoresPorTipo || []}
                    dataKey="total"
                    nameKey="tipo"
                    cx="50%"
                    cy="50%"
                    outerRadius={120}
                    label={({ tipo, total }) => `${tipo}: ${total}`}
                  >
                    {(stats?.apoiadoresPorTipo || []).map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                  />
                  <Legend />
                </RechartsPieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tendencia" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-slate-200 bg-white shadow-sm editorial-card overflow-hidden">
              <CardHeader className="bg-slate-50 border-b border-slate-100">
                <CardTitle className="text-slate-800 text-sm font-semibold">Demandas por Mês</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats?.demandasPorMes || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="mes" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                    />
                    <Line type="monotone" dataKey="total" stroke="#1E3A8A" strokeWidth={3} dot={{ r: 4, fill: '#1E3A8A' }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="border-slate-200 bg-white shadow-sm editorial-card overflow-hidden">
              <CardHeader className="bg-slate-50 border-b border-slate-100">
                <CardTitle className="text-slate-800 text-sm font-semibold">Eventos por Mês</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats?.eventosPorMes || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="mes" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                    />
                    <Line type="monotone" dataKey="total" stroke="#334155" strokeWidth={3} dot={{ r: 4, fill: '#334155' }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default RelatoriosPage;
