# Documentação Técnica — Sistema de Gestão de Oficina Mecânica

## 1. Visão Geral da Arquitetura

O sistema segue uma arquitetura **cliente-servidor** dividida em dois projetos independentes:

- **Backend**: API REST em Node.js, responsável pela lógica de negócio, persistência e autenticação
- **Frontend**: SPA (Single Page Application) em React, responsável pela interface do usuário

```
┌─────────────────────────────────────┐
│           Navegador (SPA)           │
│         React + TypeScript          │
│           Vite (dev/build)          │
└────────────────┬────────────────────┘
                 │ HTTP (REST/JSON)
                 │ JWT no header Authorization
┌────────────────▼────────────────────┐
│            API REST                 │
│       Node.js + Express             │
│   Helmet | CORS | Rate Limit        │
└────────────────┬────────────────────┘
                 │ Sequelize ORM
┌────────────────▼────────────────────┐
│           PostgreSQL                │
└─────────────────────────────────────┘
```

---

## 2. Tecnologias Utilizadas

### Backend

| Tecnologia | Versão | Função |
|---|---|---|
| Node.js | 18+ | Runtime JavaScript |
| Express | latest | Framework HTTP |
| Sequelize | latest | ORM para PostgreSQL |
| pg / pg-hstore | latest | Driver PostgreSQL |
| bcryptjs | latest | Hash de senhas |
| jsonwebtoken | latest | Geração e validação de JWT |
| helmet | latest | Headers de segurança HTTP |
| cors | latest | Controle de origens permitidas |
| express-rate-limit | latest | Proteção contra brute force |
| dotenv | latest | Carregamento de variáveis de ambiente |

### Frontend

| Tecnologia | Versão | Função |
|---|---|---|
| React | 18 | Biblioteca de UI |
| TypeScript | latest | Tipagem estática |
| Vite | latest | Bundler e servidor de desenvolvimento |
| Context API | — | Gerenciamento de estado de autenticação |

---

## 3. Estrutura de Diretórios

```
oficina/
│
├── src/                          # Código fonte do backend
│   ├── config/
│   │   └── database.js           # Configuração da conexão Sequelize
│   ├── controllers/              # Lógica de negócio por domínio
│   │   ├── authController.js     # Login, registro, troca de senha
│   │   ├── clientController.js   # CRUD de clientes
│   │   ├── vehicleController.js  # CRUD de veículos
│   │   ├── partController.js     # CRUD de peças
│   │   ├── orderController.js    # CRUD de ordens de serviço
│   │   └── financeController.js  # Relatórios financeiros
│   ├── middleware/
│   │   ├── auth.js               # Validação do token JWT
│   │   └── role.js               # Controle de perfil (admin/funcionario)
│   ├── models/                   # Modelos Sequelize (mapeamento banco ↔ objeto)
│   │   ├── index.js              # Carrega e associa todos os modelos
│   │   ├── user.js
│   │   ├── client.js
│   │   ├── vehicle.js
│   │   ├── part.js
│   │   ├── order.js
│   │   ├── orderPart.js          # Tabela de junção ordem ↔ peça
│   │   └── orderStatusHistory.js # Histórico de mudanças de status
│   ├── routes/
│   │   └── index.js              # Definição de todas as rotas da API
│   └── server.js                 # Ponto de entrada, bootstrap, configuração Express
│
├── frontend/                     # Código fonte do frontend
│   └── src/
│       ├── auth/
│       │   ├── AuthContext.tsx   # Context de autenticação (token, usuário)
│       │   └── RequireAuth.tsx   # Guard de rota (redireciona se não autenticado)
│       ├── components/
│       │   └── layout/
│       │       └── AppLayout.tsx # Layout principal com sidebar/menu
│       ├── lib/
│       │   ├── api.ts            # Cliente HTTP (fetch com token automático)
│       │   └── storage.ts        # Persistência do token no localStorage
│       └── pages/
│           ├── LoginPage.tsx
│           ├── LandingPage.tsx
│           ├── DashboardPage.tsx
│           ├── ClientsPage.tsx
│           ├── VehiclesPage.tsx
│           ├── OrdersPage.tsx
│           ├── PartsPage.tsx
│           ├── FinancePage.tsx
│           ├── SettingsPage.tsx
│           └── NotFoundPage.tsx
│
├── scripts/
│   └── demo-flow.js              # Script para popular o banco com dados de demonstração
│
├── .env.example                  # Modelo de variáveis de ambiente
├── .gitignore
├── package.json                  # Dependências e scripts do backend
├── REQUISITOS.md
└── DOCUMENTACAO.md
```

---

## 4. Banco de Dados

### Modelo de Dados (Entidades e Relacionamentos)

```
users
  id, name, email, passwordHash, role (admin|funcionario)

clients
  id, name, phone, document

vehicles
  id, clientId (FK → clients), plate (unique), model, brand, year

parts
  id, name, quantity, minQuantity, price

orders
  id, clientId (FK → clients), vehicleId (FK → vehicles),
  problemDescription, diagnosis,
  laborValue, totalValue,
  status (em_analise|aguardando_peca|em_reparo|finalizado|entregue),
  paid, paymentDate

order_parts                        ← tabela de junção
  id, orderId (FK → orders), partId (FK → parts),
  quantity, unitPrice

order_status_history
  id, orderId (FK → orders), userId (FK → users),
  status, note, createdAt
```

### Relacionamentos

```
Client  1 ──< n  Vehicle
Client  1 ──< n  Order
Vehicle 1 ──< n  Order
Order   n ──< m  Part       (via order_parts)
Order   1 ──< n  OrderStatusHistory
User    1 ──< n  OrderStatusHistory
```

### Estratégia de Sincronização

O Sequelize usa `sync({ alter: true })` na inicialização. Isso significa que:
- As tabelas são criadas automaticamente se não existirem
- Colunas novas são adicionadas sem apagar dados existentes
- **Não é recomendado para produção** — usar migrations nesse caso

---

## 5. API REST — Endpoints

### Autenticação

| Método | Rota | Auth | Perfil | Descrição |
|--------|------|------|--------|-----------|
| POST | `/api/auth/login` | Não | — | Login, retorna JWT |
| POST | `/api/auth/register` | Sim | admin | Cadastra novo usuário |
| PUT | `/api/auth/change-password` | Sim | qualquer | Troca a senha do usuário logado |

### Clientes

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| GET | `/api/clients` | Sim | Lista todos os clientes |
| POST | `/api/clients` | Sim | Cria novo cliente |
| PUT | `/api/clients/:id` | Sim | Atualiza cliente |
| DELETE | `/api/clients/:id` | Sim | Remove cliente |
| GET | `/api/clients/:id/history` | Sim | Histórico de ordens do cliente |

### Veículos

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| GET | `/api/clients/:clientId/vehicles` | Sim | Lista veículos de um cliente |
| POST | `/api/vehicles` | Sim | Cria veículo |
| PUT | `/api/vehicles/:id` | Sim | Atualiza veículo |
| DELETE | `/api/vehicles/:id` | Sim | Remove veículo |
| GET | `/api/vehicles/:id/history` | Sim | Histórico de ordens do veículo |

### Peças

| Método | Rota | Auth | Perfil | Descrição |
|--------|------|------|--------|-----------|
| GET | `/api/parts` | Sim | qualquer | Lista peças |
| POST | `/api/parts` | Sim | admin | Cadastra peça |
| PUT | `/api/parts/:id` | Sim | admin | Atualiza peça |
| DELETE | `/api/parts/:id` | Sim | admin | Remove peça |

### Ordens de Serviço

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| GET | `/api/orders` | Sim | Lista ordens (filtros: status, clientId, vehicleId) |
| GET | `/api/orders/:id` | Sim | Detalhe de uma ordem |
| POST | `/api/orders` | Sim | Cria ordem |
| PUT | `/api/orders/:id` | Sim | Atualiza ordem |
| DELETE | `/api/orders/:id` | Sim | Remove ordem |

### Financeiro

| Método | Rota | Auth | Perfil | Descrição |
|--------|------|------|--------|-----------|
| GET | `/api/finance/summary` | Sim | admin | Total faturado (filtros: from, to) |
| GET | `/api/finance/daily` | Sim | admin | Faturamento diário agrupado |
| GET | `/api/finance/paid` | Sim | qualquer | Ordens filtradas por pagamento |

### Monitoramento

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| GET | `/health` | Não | Status do servidor |

---

## 6. Autenticação e Autorização

### Fluxo de Login

```
1. Cliente envia POST /api/auth/login { email, password }
2. Backend busca usuário pelo email
3. Backend compara senha com bcrypt
4. Se válido, gera JWT com { id, role } e expiração configurável
5. Cliente armazena o token e o envia em todas as requisições:
   Authorization: Bearer <token>
```

### Middleware de Autenticação (`src/middleware/auth.js`)

Valida o token JWT em cada requisição protegida. Popula `req.user` com os dados do usuário.

### Middleware de Perfil (`src/middleware/role.js`)

Verifica se `req.user.role` corresponde ao perfil exigido pela rota. Retorna 403 se não autorizado.

---

## 7. Lógica de Negócio Crítica

### Criação de Ordem (transação atômica)

A criação de uma ordem usa transação de banco para garantir que:
1. A ordem seja criada
2. Cada peça seja descontada do estoque
3. O total seja calculado (mão de obra + soma das peças)
4. O primeiro registro de histórico de status seja inserido

Se qualquer etapa falhar, toda a operação é revertida (`rollback`).

### Cálculo do Total

```
totalValue = laborValue + Σ (quantity × unitPrice) para cada peça da ordem
```

O total é recalculado automaticamente sempre que a ordem é criada ou atualizada.

---

## 8. Variáveis de Ambiente

| Variável | Padrão | Descrição |
|---|---|---|
| `PORT` | `3000` | Porta do servidor Express |
| `NODE_ENV` | `development` | Ambiente de execução |
| `DB_HOST` | `localhost` | Host do PostgreSQL |
| `DB_PORT` | `5432` | Porta do PostgreSQL |
| `DB_NAME` | — | Nome do banco de dados |
| `DB_USER` | — | Usuário do banco |
| `DB_PASSWORD` | — | Senha do banco |
| `JWT_SECRET` | — | Chave secreta para assinar tokens |
| `JWT_EXPIRES_IN` | `1d` | Tempo de expiração do token |
| `CORS_ORIGIN` | `http://localhost:5173` | Origem(ns) permitida(s) |
| `ADMIN_DEFAULT_EMAIL` | `admin@oficina.local` | E-mail do admin inicial |
| `ADMIN_DEFAULT_PASSWORD` | — | Senha do admin inicial |
| `ADMIN_RESET` | `false` | Se `true`, redefine a senha do admin no próximo start |

---

## 9. Como Executar

### Pré-requisitos

- Node.js 18+
- PostgreSQL 14+

### Passo a passo

```bash
# 1. Clone o repositório
git clone https://github.com/seu-usuario/sistema-oficina-mecanica.git
cd sistema-oficina-mecanica

# 2. Configure o banco
# No PostgreSQL, crie o banco:
CREATE DATABASE oficina_db;

# 3. Configure as variáveis de ambiente do backend
cp .env.example .env
# Edite .env com suas credenciais

# 4. Instale as dependências e inicie o backend
npm install
npm run dev

# 5. Configure e inicie o frontend (em outro terminal)
cd frontend
cp .env.example .env
npm install
npm run dev
```

O backend estará em `http://localhost:3000`
O frontend estará em `http://localhost:5173`

---

## 10. Segurança

| Medida | Implementação |
|---|---|
| Hash de senhas | bcrypt com salt rounds 10 |
| Tokens JWT | Expiração configurável, validados a cada requisição |
| Rate Limiting | 20 tentativas de login por 15 minutos por IP |
| Headers HTTP | Helmet configura Content-Security-Policy, X-Frame-Options, etc. |
| CORS | Restrição por lista de origens configuradas |
| Secrets | Nunca commitados — isolados no `.env` (incluído no `.gitignore`) |
