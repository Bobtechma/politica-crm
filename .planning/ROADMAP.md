# RoadMap: CRM Político - Sys Politica

## Current Milestone: V1.3.1 - Robustez da Inteligência Eleitoral

### Progresso Geral: 90%

---

## Milestones

### ✅ Milestone 1: Base System (Completado - v1.0.0)
- [x] Setup do projeto (React + Vite + Express)
- [x] Database PostgreSQL (Neon.tech)
- [x] Sistema de autenticação JWT
- [x] CRUDs principais (Apoiadores, Demandas, Eventos, Tarefas)
- [x] Exportação (Excel/PDF)
- [x] Deploy Vercel

### ✅ Milestone 2: UI/UX Base (Completado - v1.1.0)
- [x] Layout com sidebar e header
- [x] Dashboard com KPIs
- [x] Páginas de listagem com filtros
- [x] Formulários de cadastro
- [x] Sistema de notificações

### ✅ Milestone 3: Identity Visual & UI Polish (Completado - v1.2.0)
- [x] Definição de paleta de cores (#0056A3, #002B5C, #42A5F5, #FFFFFF)
- [x] Migração do tema escuro para claro
- [x] Login page redesenhada (card 16:9 bipartido)
- [x] Layout e sidebar migrados
- [x] Dashboard migrado
- [x] Candidato page migrado
- [x] Intelligence page migrado
- [x] Political Analytics migrado
- [x] Apoiadores/Demandas migrados
- [x] Deploy Vercel corrigido e estabilizado
- [x] Header admin: layout grid simétrico e dropdown user corrigido (z-index/position)
- [x] Folha de ponto (timesheet) A4 de uma página — margens e altura balanceadas

### 🔄 Milestone 4: Intelligence & Stability (Em Progresso - 90%)

#### ✅ Concluídos (V1.3 original)
- [x] Integração de Marketing do Instagram
- [x] Integração OSINT com Tavily AI (SearchService)
- [x] Módulo de Inteligência Eleitoral (IntelligencePage)
- [x] Dashboard - Expansão Regional
- [x] Otimização de Performance - Dashboard
- [x] Calendário Paroquial
- [x] Correção z-index menus
- [x] Servidor de Licença de Ausência fix

#### ✅ Fase V1.3.1: Robustez da Inteligência Eleitoral (Concluída)
- [x] AIOrchestrator com fallback Mistral → Gemini → mock seguro
- [x] Retry com exponential backoff e timeout de 30s
- [x] Refatorar limparEParsearJSON com validação Zod
- [x] Corrigir chamadas erradas no IntelligenceController
- [x] Campos de provenance nos modelos (versao, confidence_score, fontes, gerado_em)
- [x] Versionamento de dossiês e propostas
- [x] CacheService com TTL e stale-while-revalidate
- [x] DataValidationPipeline para pesquisas e dossiês
- [x] `PesquisaController` com endpoint `analise` e validação automática
- [x] `PoliticalAnalyticsPage` com dados reais da API
- [x] `useDigitalPulse` com AbortController e retry
- [x] Scoring de credibilidade de fontes Tavily
- [x] Health check de dependências de IA
- [x] Métricas estruturadas de qualidade
- [x] Endpoint de versionamento de dossiês (`GET /api/dossies/:id/versoes`)
- [x] ReactMarkdown padronizado em conteúdo IA
- [x] Retry e estado de erro em todas as chamadas de inteligência do frontend

#### 🔲 Pendentes (V1.3 original)
- [ ] Varredura patrimonial (TSE)
- [ ] Mapa interativo de zonas eleitorais (Leaflet — em progresso parcial)
- [ ] Temas em alta por região (getTemasEmAlta integrado ao Dashboard)

### ⏳ Milestone 5: Quality & Polish (Pendente)
- [ ] Loading skeletons em todas as tabelas
- [ ] Testes unitários (Jest)
- [ ] Testes E2E (Playwright)
- [ ] Monitoramento (Sentry)
- [ ] Animações de transição
- [ ] Responsividade mobile completa

### ⏳ Milestone 6: Advanced Features (Pendente)
- [ ] Autenticação multi-fator (2FA)
- [ ] Relatórios analíticos avançados por candidato
- [ ] Exportação de inteligência regional em PDF
- [ ] Notificações push (Service Worker)

---

## Notas de Release

### v1.3.1 (Concluído)
- AIOrchestrator: fallback Mistral → Gemini, retry 3x com backoff, timeout 30s
- Provenance em dossiês e propostas: versão, confidence, fontes, timestamp
- Validação Zod em saídas de IA via askStructured
- Correção de bugs críticos no IntelligenceController (métodos errados corrigidos)
- PoliticalAnalyticsPage com dados reais da API (não mais arrays vazios)
- useDigitalPulse com AbortController e retry
- Cache TTL (6h inteligência, 24h dossiês/propostas)
- DataValidationPipeline e endpoint de análise de pesquisas
- Health check `/api/health/inteligencia` com status de Gemini e Tavily
- Métricas de qualidade de IA (taxa de sucesso, latency p95, cache hit/miss)
- Scoring de credibilidade de fontes Tavily
- Endpoint de versionamento de dossiês (`GET /api/dossies/:id/versoes`)
- ReactMarkdown padronizado em todo conteúdo IA
- Retry e estado de erro em todas as páginas de inteligência

### v1.3.0
- Módulo de Inteligência Eleitoral completo (candidatos, regional, temas)
- Fix crash Dashboard Expansão Regional (TypeError .map() em dados IA)
- Buscas paralelas por cargo com cobertura ampliada de candidatos
- Otimização de memória (debounce + paginação + pipeline melhorado)
- Fix 500 licença de ausência, fix header admin, fix z-index menus

### v1.2.0
- Migração completa de identidade visual (tema claro azul)
- Redesign da tela de login com card 16:9
- Correção de legibilidade em todas as páginas
- Calendário paroquial com grade mensal

### v1.1.0
- Sistema de login/registro funcional
- CRUD completo de Apoiadores
- Dashboard com métricas em tempo real
- Deploy em produção

### v1.0.0
- Setup inicial do projeto
- Database configurado (Neon.tech)
- Arquitetura base

---

*Last updated: 2026-07-21*
*Updated by Kilo (Kilo AI)*
