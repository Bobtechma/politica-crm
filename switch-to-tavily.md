# Plano: Migração para Tavily AI (Busca de Notícias)

Este plano descreve a substituição da Google Custom Search API pela Tavily AI para a funcionalidade de geração de dossiês políticos, resolvendo o problema de faturamento e simplificando a integração.

## 🎯 Critérios de Sucesso
- [ ] Variável `TAVILY_API_KEY` adicionada ao `.env`.
- [ ] `DossieController.ts` atualizado para consumir a API da Tavily.
- [ ] Resultados da busca mapeados corretamente para o formato esperado pelo sistema (DossiePolitico).
- [ ] Funcionalidade de "Buscar Notícias" operando sem depender de Google Cloud Billing.

## 🛠️ Stack Técnica
- **API**: Tavily AI (Search API)
- **HTTP Client**: Axios
- **Backend**: Node.js + Express + TypeScript

## 📋 Lista de Tarefas

### Fase 1: Configuração de Ambiente
- [ ] **Tarefa 1.1**: Adicionar `TAVILY_API_KEY` ao arquivo `backend/.env`.
- [ ] **Tarefa 1.2**: Atualizar o arquivo `.env.example` na raiz do projeto.

### Fase 2: Implementação no Backend
- [ ] **Tarefa 2.1**: Modificar `backend/src/controllers/DossieController.ts`.
    - Substituir a chamada da Google Search API pelo endpoint da Tavily (`https://api.tavily.com/search`).
    - Ajustar o mapeamento dos resultados (campos `title`, `content` -> `snippet`, `url` -> `link`).

### Fase 3: Verificação (Fase X)
- [ ] **Tarefa 3.1**: Validar se o sistema consegue realizar a busca (mesmo que com erro de chave se o usuário ainda não a inseriu).
- [ ] **Tarefa 3.2**: Verificar se o `DossiePolitico` é salvo corretamente no banco após a busca.

---

## 🚀 Próximo Passo
Vou começar atualizando os arquivos de configuração de ambiente.
