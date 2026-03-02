# Sistema de Gestão de Oficina Mecânica

Sistema completo de gestão para oficinas mecânicas, desenvolvido com **Node.js**, **React** e **PostgreSQL**. Permite controlar clientes, veículos, ordens de serviço, estoque de peças e finanças em um único painel.

## Tecnologias

**Backend**
- Node.js + Express
- Sequelize ORM + PostgreSQL
- JWT para autenticação
- Helmet + express-rate-limit (segurança)
- bcryptjs para hash de senhas

**Frontend**
- React 18 + TypeScript
- Vite
- Context API para autenticação

## Funcionalidades

- Autenticação segura com JWT
- Dashboard com visão geral da oficina
- Gerenciamento de clientes
- Gerenciamento de veículos (vinculados a clientes)
- Ordens de serviço com histórico de status
- Controle de estoque de peças
- Módulo financeiro
- Painel de configurações

## Como rodar localmente

### Pré-requisitos

- Node.js 18+
- PostgreSQL 14+

### Backend

```bash
# Na raiz do projeto
cp .env.example .env
# Edite o .env com suas credenciais do banco

npm install
npm run dev
```

O servidor sobe em `http://localhost:3000`.

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

O frontend sobe em `http://localhost:5173`.

### Banco de dados

Crie o banco antes de iniciar:

```sql
CREATE DATABASE oficina_db;
```

Na primeira execução, o Sequelize cria as tabelas automaticamente via `sync`.

## Estrutura do projeto

```
oficina/
├── src/
│   ├── config/         # Configuração do banco (Sequelize)
│   ├── controllers/    # Lógica de negócio (clientes, veículos, ordens, peças, finanças)
│   ├── middleware/     # Auth JWT, rate limit
│   ├── models/         # Modelos Sequelize
│   ├── routes/         # Rotas da API REST
│   └── server.js       # Ponto de entrada
├── frontend/
│   └── src/
│       ├── auth/       # Contexto de autenticação
│       ├── components/ # Componentes reutilizáveis
│       └── pages/      # Páginas (Dashboard, Clientes, Veículos, Ordens, Peças, Finanças)
├── scripts/            # Scripts utilitários
├── .env.example        # Variáveis de ambiente (modelo)
└── package.json
```

## Variáveis de ambiente

Copie `.env.example` para `.env` e preencha:

| Variável | Descrição |
|---|---|
| `PORT` | Porta do servidor (padrão: 3000) |
| `DB_HOST` | Host do PostgreSQL |
| `DB_NAME` | Nome do banco |
| `DB_USER` | Usuário do banco |
| `DB_PASSWORD` | Senha do banco |
| `JWT_SECRET` | Chave secreta para tokens JWT |
| `ADMIN_DEFAULT_EMAIL` | E-mail do admin inicial |
| `ADMIN_DEFAULT_PASSWORD` | Senha do admin inicial |

## Licença

MIT
