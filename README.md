# Task Manager API

> API REST para gerenciamento de tarefas com autenticação JWT

## Tecnologias

Node.js · Express · PostgreSQL · Docker · Swagger · Jest

## Como rodar localmente

```bash
# Clonar e entrar na pasta
git clone <url> && cd task-manager-api

# Subir tudo com Docker (banco + API)
docker compose up --build
```

- API disponível em: `http://localhost:3000`
- Documentação interativa: `http://localhost:3000/api/docs`
- Health check: `http://localhost:3000/health`

## Endpoints

### Autenticação

| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| POST | `/api/auth/register` | Criar conta | Não |
| POST | `/api/auth/login` | Login e receber token | Não |
| GET | `/api/auth/me` | Dados do usuário logado | Sim |

### Tarefas

| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| GET | `/api/tasks` | Listar tarefas (com filtros e paginação) | Sim |
| GET | `/api/tasks/:id` | Buscar tarefa por ID | Sim |
| POST | `/api/tasks` | Criar tarefa | Sim |
| PUT | `/api/tasks/:id` | Atualizar tarefa | Sim |
| PATCH | `/api/tasks/:id/status` | Atualizar apenas status | Sim |
| DELETE | `/api/tasks/:id` | Deletar tarefa | Sim |

### Query params — GET /api/tasks

| Parâmetro | Tipo | Exemplo |
|-----------|------|---------|
| `status` | `pending` \| `in_progress` \| `done` | `?status=pending` |
| `priority` | `low` \| `medium` \| `high` | `?priority=high` |
| `sort` | `created_at`, `due_date`, `title`... | `?sort=due_date` |
| `order` | `asc` \| `desc` | `?order=asc` |
| `page` | número | `?page=2` |
| `limit` | número | `?limit=5` |

## Variáveis de ambiente

Copie `.env.example` para `.env` e ajuste os valores:

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `PORT` | Porta da API | `3000` |
| `DATABASE_URL` | Connection string do PostgreSQL | — |
| `JWT_SECRET` | Segredo para assinar tokens JWT | — |
| `JWT_EXPIRES_IN` | Expiração do token | `7d` |
| `NODE_ENV` | Ambiente (`development` / `production`) | `development` |

## Testes

```bash
npm test          # roda testes com relatório de cobertura
```

Cobertura atual: **~78%** · 16 testes (auth + CRUD de tarefas)

## Estrutura do projeto

```
src/
├── config/        # conexão com banco e migrations SQL
├── controllers/   # lógica das rotas (auth e tasks)
├── middleware/    # autenticação JWT e validação de inputs
├── models/        # queries ao banco de dados
├── routes/        # definição das rotas com JSDoc Swagger
├── swagger/       # configuração da documentação
└── app.js         # instância do Express

server.js          # ponto de entrada
docker-compose.yml # orquestra API + PostgreSQL
Dockerfile
```
