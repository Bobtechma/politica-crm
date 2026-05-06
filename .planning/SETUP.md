# Configuração do Banco de Dados

## Opção 1: PostgreSQL Local

```bash
# 1. Criar banco de dados
psql -U postgres -c "CREATE DATABASE politica_crm;"

# 2. Executar DDL
psql -U postgres -d politica_crm -f .planning/reports/DDL_PostgreSQL_Politica.sql
```

## Opção 2: Docker

```bash
# Criar container PostgreSQL
docker run -d \
  --name politica-db \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=politica_crm \
  -p 5432:5432 \
  postgres:15

# Aguardar iniciar e executar DDL
sleep 5
docker exec -i politica-db psql -U postgres -d politica_crm < .planning/reports/DDL_PostgreSQL_Politica.sql
```

## Configuração do Backend

Crie o arquivo `backend/.env`:

```env
NODE_ENV=development
PORT=3000

# Banco de Dados
DB_HOST=localhost
DB_PORT=5432
DB_NAME=politica_crm
DB_USER=postgres
DB_PASSWORD=postgres

# JWT
JWT_SECRET=politica-crm-secret-key
JWT_EXPIRES_IN=24h

# Frontend URL
FRONTEND_URL=http://localhost:5173
```

## Usuário Admin Padrão

O DDL cria automaticamente:
- **Email**: admin@campanha.com
- **Senha**: Admin@123

⚠️ **Mude a senha em produção!**