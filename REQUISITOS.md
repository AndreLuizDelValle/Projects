# Requisitos do Sistema — Oficina Mecânica

## 1. Visão Geral

Sistema web para gestão de oficinas mecânicas. Permite que funcionários e administradores controlem clientes, veículos, ordens de serviço, estoque de peças e finanças por meio de uma interface centralizada.

---

## 2. Requisitos Funcionais

### RF01 — Autenticação

| ID | Descrição |
|----|-----------|
| RF01.1 | O sistema deve permitir login com e-mail e senha |
| RF01.2 | O sistema deve retornar um token JWT válido após login bem-sucedido |
| RF01.3 | O sistema deve bloquear acesso a rotas protegidas sem token válido |
| RF01.4 | O usuário autenticado deve poder alterar sua própria senha |
| RF01.5 | Apenas administradores podem cadastrar novos usuários |
| RF01.6 | O sistema deve criar um usuário administrador padrão na primeira inicialização |

---

### RF02 — Clientes

| ID | Descrição |
|----|-----------|
| RF02.1 | O sistema deve permitir cadastrar clientes com nome, telefone e CPF/CNPJ |
| RF02.2 | O sistema deve listar todos os clientes cadastrados |
| RF02.3 | O sistema deve permitir editar os dados de um cliente |
| RF02.4 | O sistema deve permitir excluir um cliente |
| RF02.5 | O sistema deve exibir o histórico de ordens de serviço de um cliente |

---

### RF03 — Veículos

| ID | Descrição |
|----|-----------|
| RF03.1 | O sistema deve permitir cadastrar veículos com placa, modelo, marca e ano |
| RF03.2 | Cada veículo deve estar vinculado a um cliente |
| RF03.3 | A placa do veículo deve ser única no sistema |
| RF03.4 | O sistema deve listar veículos por cliente |
| RF03.5 | O sistema deve permitir editar e excluir veículos |
| RF03.6 | O sistema deve exibir o histórico de ordens de um veículo |

---

### RF04 — Ordens de Serviço

| ID | Descrição |
|----|-----------|
| RF04.1 | O sistema deve permitir abrir uma ordem de serviço vinculada a um cliente e veículo |
| RF04.2 | A ordem deve registrar a descrição do problema e o diagnóstico |
| RF04.3 | A ordem deve registrar o valor de mão de obra |
| RF04.4 | A ordem deve suportar associação de peças com quantidade e preço unitário |
| RF04.5 | O valor total da ordem deve ser calculado automaticamente (mão de obra + peças) |
| RF04.6 | A ordem deve ter um status com os seguintes valores possíveis: `em_analise`, `aguardando_peca`, `em_reparo`, `finalizado`, `entregue` |
| RF04.7 | Cada mudança de status deve ser registrada no histórico com data, usuário e nota |
| RF04.8 | A ordem deve registrar se foi paga e a data de pagamento |
| RF04.9 | O sistema deve listar ordens com filtros por status, cliente e veículo |
| RF04.10 | Ao usar uma peça em uma ordem, o estoque deve ser decrementado automaticamente |
| RF04.11 | O sistema deve impedir o uso de peça com estoque insuficiente |

---

### RF05 — Estoque de Peças

| ID | Descrição |
|----|-----------|
| RF05.1 | O sistema deve permitir cadastrar peças com nome, quantidade, quantidade mínima e preço |
| RF05.2 | O sistema deve listar todas as peças disponíveis |
| RF05.3 | O sistema deve permitir editar e excluir peças (somente administrador) |
| RF05.4 | O cadastro de novas peças é restrito a administradores |

---

### RF06 — Financeiro

| ID | Descrição |
|----|-----------|
| RF06.1 | O sistema deve exibir o total faturado (ordens pagas), com filtro por período |
| RF06.2 | O sistema deve exibir o faturamento diário agrupado por data |
| RF06.3 | O sistema deve permitir listar ordens filtradas por status de pagamento |
| RF06.4 | O módulo financeiro é acessível apenas por administradores |

---

### RF07 — Usuários e Permissões

| ID | Descrição |
|----|-----------|
| RF07.1 | O sistema deve suportar dois perfis: `admin` e `funcionario` |
| RF07.2 | Administradores têm acesso total ao sistema |
| RF07.3 | Funcionários podem operar clientes, veículos e ordens, mas não acessam o módulo financeiro nem gerenciam peças e usuários |

---

## 3. Requisitos Não Funcionais

| ID | Categoria | Descrição |
|----|-----------|-----------|
| RNF01 | Segurança | Senhas armazenadas com hash bcrypt (salt rounds: 10) |
| RNF02 | Segurança | Autenticação via JWT com expiração configurável |
| RNF03 | Segurança | Rate limiting no endpoint de login (20 tentativas / 15 minutos) |
| RNF04 | Segurança | Headers de segurança via Helmet |
| RNF05 | Segurança | CORS restrito às origens configuradas |
| RNF06 | Integridade | Criação de ordens usa transações de banco para garantir consistência |
| RNF07 | Desempenho | Payload de requisições limitado a 1 MB |
| RNF08 | Disponibilidade | Endpoint `/health` para monitoramento do servidor |
| RNF09 | Manutenibilidade | Variáveis sensíveis isoladas em arquivo `.env` |
| RNF10 | Usabilidade | Interface web responsiva acessível via navegador |

---

## 4. Regras de Negócio

| ID | Regra |
|----|-------|
| RN01 | A placa do veículo deve ser única no sistema |
| RN02 | Uma ordem só pode ser criada se o cliente e o veículo existirem |
| RN03 | O total da ordem é recalculado automaticamente a cada atualização de mão de obra ou peças |
| RN04 | O estoque de uma peça é reduzido no momento em que ela é adicionada a uma ordem |
| RN05 | Não é permitido usar uma peça em quantidade maior do que o estoque disponível |
| RN06 | Ao excluir uma ordem, os itens de peças e o histórico de status são removidos junto |
| RN07 | O admin padrão pode ter a senha resetada via variável de ambiente `ADMIN_RESET=true` |
| RN08 | O e-mail de usuário deve ser único no sistema |

---

## 5. Casos de Uso Principais

```
Ator: Funcionário
- Fazer login
- Cadastrar / editar / listar clientes
- Cadastrar / editar veículos de clientes
- Abrir ordem de serviço
- Atualizar status de ordem
- Consultar histórico de cliente/veículo

Ator: Administrador (tudo acima, mais:)
- Cadastrar novos usuários
- Gerenciar estoque de peças
- Consultar relatórios financeiros
- Resetar senha de admin
```
