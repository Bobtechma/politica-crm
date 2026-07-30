# Project State: CRM Político - Sistema de Gestão de Campanha

**Project Name**: CRM Político / Sys Politica
**URL Produção**: https://sys-politica.vercel.app

**Current Milestone**: v1.3.1 — Robustez da Inteligência Eleitoral
**Status**: Concluído

---

## Build Status

| Component                          | Status                       |
| ---------------------------------- | ---------------------------- |
| Frontend (React + Vite)            | ✅ Build OK                  |
| Backend (Express + TS)             | ✅ Build OK                  |
| PostgreSQL (Neon.tech)             | ✅ Conectado (Produção)      |
| Auth JWT                           | ✅ Funcionando               |
| CRUDs (Apoiadores, Demandas, etc.) | ✅ Completos                 |
| Sistema de Notificações            | ✅ Implementado              |
| Relatórios & Gráficos              | ✅ Implementado              |
| Exportação (Excel/PDF)             | ✅ Implementado              |
| Folha de Ponto (A4 1 página)       | ✅ Implementado              |
| AIOrchestrator                     | ✅ Implementado               |
| Intelligence Module                | ✅ Robusto e auditável        |
| Deployment (Vercel)                | ✅ Produção ativa            |

---

## Identidade Visual

### Paleta de Cores
- **Primary**: `#0056A3` (Azul escuro)
- **Secondary**: `#002B5C` (Navy)
- **Accent**: `#42A5F5` / `#00A3FF` (Azul claro)
- **Background**: `#FFFFFF` (Branco)
- **Text Primary**: `#002B5C` (Navy)
- **Text Secondary**: `#64748B` (Slate-500)

### Páginas Migradas para Tema Claro
- [x] LoginPage
- [x] Layout.tsx (sidebar + header)
- [x] DashboardPage
- [x] CandidatoPage
- [x] IntelligencePage
- [x] PoliticalAnalyticsPage
- [x] ApoiadoresPage
- [x] DemandasPage
- [x] Logo.tsx

---

## Módulo de Inteligência (v1.3 + v1.3.1)

### Infraestrutura de IA
- `AIOrchestrator` com fallback Mistral → Gemini → mock seguro
- Retry com exponential backoff (3 tentativas, delays 1s/2s/4s)
- Timeout global de 30s por chamada
- Métricas de qualidade (taxa de sucesso, latency p95, cache hit/miss)
- Health check: `GET /api/health/inteligencia`

### Provenance e Versionamento
- Campos nos modelos: `versao`, `confidence_score`, `fontes`, `gerado_em`, `prompt_utilizado`
- Versionamento automático de dossiês e propostas
- Endpoint `GET /api/dossies/:id/versoes` para histórico

### Cache
- TTL: 6h inteligência, 24h dossiês/propostas
- Stale-while-revalidate implementado via `CacheService`

### Validação
- `DataValidationPipeline`: valida pesquisas (soma 100%, sanidade)
- `PesquisaController.obterAnalise`: análise automática (líder, margem, indecisos, resumo IA)
- Validação Zod em todas as saídas estruturadas de IA

### Frontend
- ReactMarkdown padronizado em todo conteúdo IA
- Badges de proveniência (versão, timestamp, confiança)
- Retry e estado de erro em todas as páginas de inteligência
- `useDigitalPulse` com AbortController e retry

---

## Correções Recentes (desde 2026-04-27)

| Data       | Componente                        | Correção                                                   |
| ---------- | --------------------------------- | ---------------------------------------------------------- |
| 2026-04-27 | Dashboard - Geral                 | Debounce nos inputs, paginação, pipeline otimizado         |
| 2026-04-28 | Licença de Ausência               | Fix 500 erro — parsing de datas inválidas                  |
| 2026-04-28 | PoliticalAnalytics / Calendário   | Grade mensal paroquial; fix z-index menus                  |
| 2026-04-29 | IntelligencePage                  | Fix React error #31 — propostasIA mal renderizada          |
| 2026-04-30 | Header Admin                      | Layout grid simétrico; dropdown user position:absolute     |
| 2026-04-30 | Folha de Ponto                    | Relatório A4 de uma página — margens e altura balanceadas  |
| 2026-05-04 | Dashboard - Expansão Regional     | Fix crash TypeError .map() em dados nulos da IA            |
| 2026-05-04 | IntelligenceController.Regional   | Buscas paralelas + prompt aprimorado para mais candidatos  |
| 2026-05-05 | ROADMAP & STATE                   | Atualização completa do planejamento GSD                   |
| 2026-05-08 | Produção / Banco de Dados         | Fix 500 erro (Sincronização do schema para Instagram)      |
| 2026-07-21 | Fase V1.3.1 Inteligência Robusta  | AIOrchestrator, fallback Gemini, provenance, validação, cache, health check |

---

## Próximas Etapas (Milestone v1.3 — Restantes)

### Alta Prioridade
- [ ] **Temas em alta** no Dashboard (integrar `getTemasEmAlta` como widget)
- [ ] **Mapa de zonas eleitorais** — expandir Leaflet além do heatmap atual

### Média Prioridade
- [ ] **Varredura patrimonial** — integração com dados TSE
- [ ] **Loading skeletons** em todas as tabelas (UX polish)
- [ ] **Responsividade mobile** — auditoria e ajustes

### Futura (Milestone v1.4+)
- [ ] Testes unitários (Jest)
- [ ] Testes E2E (Playwright)
- [ ] Monitoramento (Sentry)
- [ ] Exportação de inteligência regional em PDF

---

## Stack Atual

- **Frontend**: React 18 + Vite + Tailwind CSS + Zustand + Radix UI
- **Backend**: Express + TypeScript + Sequelize ORM
- **Database**: PostgreSQL (Neon.tech)
- **IA/OSINT**: Tavily AI (SearchService) + Mistral/Gemini (AIOrchestrator)
- **Mapas**: Leaflet + leaflet.heat
- **Deployment**: Vercel (Serverless Functions)
- **UI/Components**: Lucide React + Sonner + Recharts
- **Exports**: ExcelJS + PdfMake

---

## Acesso ao Sistema

**URL**: https://sys-politica.vercel.app
**Usuário**: `admin@campanha.com`
**Senha**: `admin123`

---

## Decisões de Arquitetura

- **Buscas regionais paralelas**: 3 queries simultâneas (gov, senado, deputados) → melhor cobertura
- **Sanitização dupla**: backend filtra nulos + frontend faz filter(Boolean) → zero crashes por dados da IA
- **Temperatura IA = 0.2**: mais consistência factual nos dados políticos regionais
- **Vercel Serverless**: backend Express roda como função serverless no mesmo projeto
- **Fallback IA**: Mistral → Gemini → mock seguro → nunca retorna erro 500
- **Cache stale-while-revalidate**: retorna dado antigo enquanto atualiza em background
- **Provenance obrigatória**: toda geração de IA registra versão, timestamp, confidence e fontes

---

*Last updated: 2026-07-21*
*Updated by Kilo (Kilo AI)*
