# Project State: CRM Político - Sistema de Gestão de Campanha

**Project Name**: CRM Político / Sys Politica
**URL Produção**: https://sys-politica.vercel.app

**Current Milestone**: v1.3 - Intelligence & Stability
**Status**: Em desenvolvimento — 70% concluído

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
| Intelligence Module                | ✅ Funcional (em expansão)   |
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

## Módulo de Inteligência (v1.3)

### IntelligenceController
- `getCandidatosOposicao`: ranking presidencial ponderado por IA
- `getIntelligenceRegional`: hierarquia regional por estado
  - Buscas paralelas por cargo (governador, senado, deputados)
  - Prompt aprimorado — IA usa conhecimento próprio + dados de busca
  - Sanitização dupla de arrays (backend + frontend)
- `getTemasEmAlta`: temas em alta por localidade

### DashboardPage — Expansão Regional
- Visualização hierárquica: Presidente → Governadores → Senadores → Deputados
- CandidateItem com guard clause defensivo (null-safe)
- loadRegionalData com reset de estado ao trocar de UF
- ConcentracaoMap (Leaflet + heatmap) integrado

---

## Correções Recentes (desde 2026-04-27)

| Data       | Componente                        | Correção                                                   |
| ---------- | --------------------------------- | ---------------------------------------------------------- |
| 2026-04-27 | Dashboard - Geral                 | Debounce nos inputs, paginação, pipeline otimizado         |
| 2026-04-28 | Licença de Ausência               | Fix 500 erro — parsing de datas inválidas com Mongoose     |
| 2026-04-28 | PoliticalAnalytics / Calendário   | Grade mensal paroquial; fix z-index menus                  |
| 2026-04-29 | IntelligencePage                  | Fix React error #31 — propostasIA mal renderizada          |
| 2026-04-30 | Header Admin                      | Layout grid simétrico; dropdown user position:absolute     |
| 2026-04-30 | Folha de Ponto                    | Relatório A4 de uma página — margens e altura balanceadas  |
| 2026-05-04 | Dashboard - Expansão Regional     | Fix crash TypeError .map() em dados nulos da IA            |
| 2026-05-04 | IntelligenceController.Regional   | Buscas paralelas + prompt aprimorado para mais candidatos  |
| 2026-05-05 | ROADMAP & STATE                   | Atualização completa do planejamento GSD                   |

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
- **IA/OSINT**: Tavily AI (SearchService) + OpenAI/Gemini (IAService)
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

---

*Last updated: 2026-05-05*
*Updated by Antigravity AI*