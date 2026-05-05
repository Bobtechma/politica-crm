# RoadMap: CRM Político - Sys Politica

## Current Milestone: V1.3 - Intelligence & Stability

### Progresso Geral: 78%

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

### 🔄 Milestone 4: Intelligence & Stability (Em Progresso - 70%)

#### ✅ Concluídos
- [x] Integração OSINT com Tavily AI (SearchService)
- [x] Módulo de Inteligência Eleitoral (IntelligencePage)
  - [x] Propostas via IA (PropostasController)
  - [x] Fix React error #31 em propostasIA (array de objetos mal renderizado)
- [x] Dashboard - Expansão Regional
  - [x] IntelligenceController.getIntelligenceRegional implementado
  - [x] Fix crash TypeError .map() em dados regionais (elementos null da IA)
  - [x] Frontend CandidateItem com guard clause defensivo
  - [x] loadRegionalData com sanitização dupla (filter(Boolean) em todos os arrays)
  - [x] Buscas paralelas por cargo (governador, senado, deputados)
  - [x] Prompt aprimorado: IA usa conhecimento próprio + dados de busca
  - [x] Cobertura de candidatos regionais ampliada (ex: Eduardo Braide/MA)
- [x] Otimização de Performance - Dashboard
  - [x] Debounce em inputs de busca (memória 2-3GB → estável)
  - [x] Paginação em listas grandes (férias, apoiadores)
  - [x] Backend: pipeline $unwind substituído por aggregation otimizada
- [x] Calendário Paroquial — visualização mensal em grade premium
- [x] Correção z-index menus (notificação e usuário) — sobreposição indevida
- [x] Servidor de Licença de Ausência — fix 500 erro (parsing de datas inválidas)

#### 🔲 Pendentes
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

### v1.3.0 (Em desenvolvimento)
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

*Last updated: 2026-05-05*
*Updated by Antigravity AI*