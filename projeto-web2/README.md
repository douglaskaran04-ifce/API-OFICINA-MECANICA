# Sistema de Oficina Mecânica

**Disciplina:** Desenvolvimento Web 2, IFCE Campus Maranguape  
**Tema:** Tema 4 — Oficina Mecânica  
**Equipe:** Equipe 03  

## 1. Sobre o projeto

Sistema web completo para gestão de uma oficina mecânica: controla **clientes**, **veículos**, **peças em estoque** e **ordens de serviço** (com registro de peças usadas, abate automático de estoque, cálculo do total no servidor e bloqueio de alterações em ordens já entregues). Conta com autenticação segura (`bcrypt` + `express-session`), controle de acesso por papel (`user` e `admin`), CORS com cookies e front-end em modo escuro organizado em abas.

## 2. Integrantes

| Nome | Responsabilidade principal |
|---|---|
| Carlos Jefferson | Banco de dados SQLite (`db.js`, `seed.js`) e Models (`models/`) |
| Fernando Carvalho | Front-end em modo escuro (`frontend/`) com abas e integração via `fetch` com credenciais |
| Douglas Karan | Controllers, Middlewares, Rotas (`controllers/`, `middlewares/`, `routes/`, `server.js`) e Documentação (`docs/`, `README.md`) |

## 3. Tecnologias

- Node.js e Express (`express.Router` modular por recurso)
- SQLite com `better-sqlite3` (transações atômicas, `WAL` e `foreign_keys = ON`)
- `cors` (origem exata `http://localhost:5500` + `credentials: true`)
- `bcrypt` (hash de senhas com custo 10) e `express-session` (cookie `HttpOnly`, `SameSite=Lax`)
- HTML5, CSS3 (modo escuro) e JavaScript puro (Fetch API com `credentials: 'include'`)

## 4. Como executar

### 4.1 Backend (API REST na porta 3000)

```bash
cd backend
npm install
npm run seed      # popula clientes, veículos, peças, ordens e usuários de teste
npm run dev       # inicia a API em http://localhost:3000
```

*(Para resetar o banco durante os testes, pare o servidor com `Ctrl + C`, apague a pasta `backend/data` e execute `npm run seed` novamente. Em produção, defina a variável de ambiente `SESSION_SECRET`.)*

### 4.2 Front-end (Live Server na porta 5500)

1. Abra a pasta raiz do projeto no VS Code.
2. Clique com o botão direito em `frontend/index.html` e escolha **Open with Live Server**.
3. Acesse a aplicação por **`http://localhost:5500/frontend/index.html`**.

> A API precisa estar rodando para o front-end carregar os dados.  
> Abra sempre por **`http://localhost:5500`** (e não `127.0.0.1`): o CORS com cookies exige a origem exata configurada no servidor.

### 4.3 Usuários de teste

Credenciais criadas automaticamente pelo `npm run seed` (gravadas no banco apenas como hash `bcrypt`):

| E-mail | Senha | Papel | Permissões |
|---|---|---|---|
| `admin@oficina.com` | `admin123` | `admin` | Acesso total (inclui excluir veículos/ordens e gerenciar peças e clientes) |
| `user@oficina.com` | `user123` | `user` | Leitura, cadastro/edição de veículos, abertura/edição de ordens e lançamento de peças |

## 5. Modelo de dados

O banco SQLite (`backend/data/oficina.sqlite`) utiliza `PRAGMA foreign_keys = ON` e possui **5 entidades de domínio** + a tabela **`usuarios`** (veja o diagrama completo em [docs/diagrama.md](docs/diagrama.md)):

### Tabela `clientes`

| Coluna | Tipo | Observações |
|---|---|---|
| `id` | INTEGER | chave primária (`AUTOINCREMENT`) |
| `nome` | TEXT | obrigatório, único (`UNIQUE COLLATE NOCASE`) |
| `telefone` | TEXT | obrigatório |
| `email` | TEXT | opcional (validado com `@` quando informado) |

### Tabela `veiculos`

| Coluna | Tipo | Observações |
|---|---|---|
| `id` | INTEGER | chave primária (`AUTOINCREMENT`) |
| `placa` | TEXT | obrigatório, único (`COLLATE NOCASE`), formato `AAA0000` ou Mercosul `AAA0A00` |
| `modelo` | TEXT | obrigatório |
| `ano` | INTEGER | obrigatório, entre `1900` e `ano atual + 1` |
| `km` | INTEGER | obrigatório, `>= 0` |
| `cor` | TEXT | obrigatório (`Branco`, `Preto`, `Prata`, `Cinza`, `Vermelho`, `Azul`) |
| `revisaoEmDia` | INTEGER | obrigatório (`1` ou `0`, devolvido como booleano no JSON) |
| `cliente_id` | INTEGER | chave estrangeira para `clientes(id)` |

### Tabela `pecas`

| Coluna | Tipo | Observações |
|---|---|---|
| `id` | INTEGER | chave primária (`AUTOINCREMENT`) |
| `nome` | TEXT | obrigatório, único (`UNIQUE COLLATE NOCASE`) |
| `preco` | REAL | obrigatório, `CHECK (preco >= 0)` |
| `estoque` | INTEGER | obrigatório, `CHECK (estoque >= 0)` |

### Tabela `ordens`

| Coluna | Tipo | Observações |
|---|---|---|
| `id` | INTEGER | chave primária (`AUTOINCREMENT`) |
| `veiculo_id` | INTEGER | chave estrangeira para `veiculos(id)` |
| `descricao` | TEXT | obrigatório |
| `status` | TEXT | `aberta` (padrão), `em_andamento`, `concluida` ou `entregue` (`CHECK`) |
| `maoDeObra` | REAL | padrão `0`, `CHECK (maoDeObra >= 0)` |
| `abertaEm` | TEXT | data/hora ISO de abertura |
| `fechadaEm` | TEXT | data/hora ISO preenchida automaticamente ao concluir/entregar |

### Tabela `pecas_usadas`

| Coluna | Tipo | Observações |
|---|---|---|
| `id` | INTEGER | chave primária (`AUTOINCREMENT`) |
| `ordem_id` | INTEGER | chave estrangeira para `ordens(id)` (`ON DELETE CASCADE`) |
| `peca_id` | INTEGER | chave estrangeira para `pecas(id)` |
| `quantidade` | INTEGER | obrigatório, `CHECK (quantidade > 0)` |
| `precoUnitario` | REAL | preço da peça congelado no momento do uso |

### Tabela `usuarios`

| Coluna | Tipo | Observações |
|---|---|---|
| `id` | INTEGER | chave primária (`AUTOINCREMENT`) |
| `email` | TEXT | obrigatório, único sem diferenciar maiúsculas (`UNIQUE COLLATE NOCASE`) |
| `senha_hash` | TEXT | hash gerado com `bcrypt` (custo 10), nunca a senha em texto puro |
| `papel` | TEXT | `user` (padrão) ou `admin` (`CHECK`) |

**Relações:** um cliente possui vários veículos (`1:N`); um veículo possui várias ordens de serviço (`1:N`); uma ordem pode utilizar várias peças e uma peça pode ser usada em várias ordens via `pecas_usadas`.

## 6. Endpoints da API

Consulte os exemplos de JSON detalhados em [docs/api.md](docs/api.md).

### Recursos de domínio (CRUD completo nas 4 entidades)

| Recurso | Rotas disponíveis | Regras de negócio principais |
|---|---|---|
| **Veículos** | `GET /veiculos`, `GET /veiculos/:id`, `GET /veiculos/:id/ordens`, `POST /veiculos`, `PUT /veiculos/:id`, `DELETE /veiculos/:id` | Placa no formato antigo/Mercosul (`400`) e única (`409`); recusa excluir veículo com ordens (`409`). |
| **Ordens de Serviço** | `GET /ordens`, `GET /ordens/:id`, `POST /ordens`, `PUT /ordens/:id`, `PATCH /ordens/:id/status`, `POST /ordens/:id/pecas`, `DELETE /ordens/:id` | Total `maoDeObra + peças` calculado no servidor; usar peça abate estoque (`409` se insuficiente); ordem `entregue` não pode ser alterada nem excluída (`409`); excluir ordem aberta devolve peças ao estoque. |
| **Peças** | `GET /pecas`, `GET /pecas/:id`, `POST /pecas`, `PUT /pecas/:id`, `DELETE /pecas/:id` | Nome único (`409`); recusa excluir peça já usada em ordem (`409`). |
| **Clientes** | `GET /clientes`, `GET /clientes/:id`, `POST /clientes`, `PUT /clientes/:id`, `DELETE /clientes/:id` | Nome único (`409`); recusa excluir cliente que possui veículos (`409`). |

### Endpoints de autenticação (`/auth`)

| Método | Rota | Descrição | Respostas |
|---|---|---|---|
| POST | `/auth/register` | Cadastra usuário (sempre com papel `user`, ignora `papel` do cliente, sem `senha_hash`) | 201, 400, 409 |
| POST | `/auth/login` | Valida credenciais, cria a sessão e devolve `{ id, email, papel }` | 200, 400, 401 |
| GET | `/auth/me` | Devolve o usuário logado na sessão atual | 200, 401 |
| POST | `/auth/logout` | Encerra a sessão (`destroy` + `clearCookie('connect.sid')`) | 204 |

### Quem pode o quê (matriz de acesso)

| Rota | Quem pode | Se não puder |
|---|---|---|
| Todos os `GET` (`/veiculos`, `/veiculos/:id/ordens`, `/ordens`, `/pecas`, `/clientes`) | Qualquer pessoa | — |
| `POST /veiculos`, `PUT /veiculos/:id` | Usuário logado (`user` ou `admin`) | `401` |
| `POST /ordens`, `PUT /ordens/:id`, `PATCH /ordens/:id/status`, `POST /ordens/:id/pecas` | Usuário logado (`user` ou `admin`) | `401` |
| `DELETE /veiculos/:id` e `DELETE /ordens/:id` | Somente `admin` | `401` (sem login) ou `403` (sem permissão) |
| `POST/PUT/DELETE /pecas` e `POST/PUT/DELETE /clientes` | Somente `admin` | `401` (sem login) ou `403` (sem permissão) |
| `GET /auth/me` | Usuário logado | `401` |
| `POST /auth/register`, `POST /auth/login`, `POST /auth/logout` | Qualquer pessoa | — |

### Filtros por query string

| Rota | Parâmetros combináveis | Exemplo |
|---|---|---|
| `GET /veiculos` | `cor`, `anoMin`, `cliente`, `placa` | `/veiculos?cor=Prata&placa=ABC&anoMin=2015` |
| `GET /ordens` | `status`, `placa`, `veiculo_id` | `/ordens?status=aberta&placa=QWE` |
| `GET /pecas` | `busca`, `emEstoque` | `/pecas?busca=oleo&emEstoque=true` |

## 7. Estrutura do projeto

```text
projeto-web2/
├── README.md
├── docs/
│   ├── api.md
│   └── diagrama.md
├── backend/
│   ├── data/                       # Banco SQLite gerado localmente (ignorado no Git)
│   ├── middlewares/
│   │   └── autenticacao.js         # exigirLogin (401) e exigirPapel (403)
│   ├── models/
│   │   ├── cliente-model.js
│   │   ├── veiculo-model.js
│   │   ├── peca-model.js
│   │   ├── ordem-model.js          # Transações de estoque e cálculo de totais
│   │   └── usuario-model.js
│   ├── controllers/
│   │   ├── clientes-controller.js
│   │   ├── veiculos-controller.js
│   │   ├── pecas-controller.js
│   │   ├── ordens-controller.js
│   │   └── auth-controller.js
│   ├── routes/
│   │   ├── clientes-routes.js
│   │   ├── veiculos-routes.js
│   │   ├── pecas-routes.js
│   │   ├── ordens-routes.js
│   │   └── auth-routes.js
│   ├── db.js
│   ├── seed.js
│   ├── server.js
│   ├── package.json
│   └── .gitignore                  # Ignora node_modules/, data/ e .env
└── frontend/
    ├── index.html                  # Sessão, login/cadastro e 4 abas (Veículos, Ordens, Peças, Clientes)
    ├── styles/
    │   └── styles.css              # Modo escuro responsivo
    └── scripts/
        └── app.js                  # Fetch com credentials: 'include' e interface por papel
```

## 8. Testes de acesso e regras de negócio realizados

Resultados reais obtidos na bateria automatizada (46 verificações, 0 falhas) contra `http://localhost:3000`:

| # | Requisição | Usuário | Esperado | Obtido |
|---|---|---|---|---|
| 1 | `GET /veiculos` e `GET /ordens?status=aberta&placa=QWE` | sem login | 200 | 200 (total da ordem = R$ 405,00) |
| 2 | `POST /veiculos` (e `POST /ordens`) | sem login | 401 | 401 (`Faça login para continuar.`) |
| 3 | `POST /auth/register` com senha curta (`"123"`) | sem login | 400 | 400 (`A senha deve ter pelo menos 6 caracteres.`) |
| 4 | `POST /auth/register` com e-mail repetido (NOCASE) | sem login | 409 | 409 (`E-mail já cadastrado.`) |
| 5 | `POST /auth/login` com senha errada / e-mail inexistente | sem login | 401 | 401 (`Credenciais inválidas.` — mesma mensagem) |
| 6 | `POST /veiculos` (placa válida) e `POST /ordens` | `user` | 201 | 201 (com `Location`) |
| 7 | `DELETE /veiculos/:id` e `POST /pecas` | `user` | 403 | 403 (`Acesso negado: permissão insuficiente.`) |
| 8 | `DELETE /veiculos/:id` (sem ordens) | `admin` | 204 | 204 |
| 9 | `POST /ordens/:id/pecas` com quantidade acima do estoque | `user` | 409 | 409 (estoque insuficiente, sem alterar saldo) |
| 10 | `PUT /ordens/:id` em ordem com status `entregue` | `user` | 409 | 409 (`Ordem já entregue não pode mais ser alterada.`) |
| 11 | `DELETE /clientes/1` (com veículos) e `DELETE /pecas/1` (usada) | `admin` | 409 | 409 (integridade referencial preservada) |
| 12 | `GET /auth/me` após `POST /auth/logout` | sem login | 401 | 401 |

## 9. Histórico das partes

- [x] **Parte 1:** API REST com dados em memória da entidade principal (`veiculos`) e front-end mínimo.
- [x] **Parte 2:** persistência com SQLite, camadas MVC, relacionamentos (`clientes`, `veiculos`, `pecas`, `ordens`, `pecas_usadas`), filtros combináveis, CORS e front-end completo.
- [x] **Parte 3:** autenticação (`bcrypt` + `express-session`), controle de acesso por papel (`401` e `403`), regras de negócio completas do Tema 4 e front-end em abas com login, cadastro e logout.

## 10. Observações

- **Segurança no servidor:** ocultar botões e formulários no front-end melhora a experiência, mas toda a validação e autorização real ocorre no servidor (`400`, `401`, `403`, `409`).
- **Sessão em memória:** em desenvolvimento, o `express-session` guarda as sessões em memória; ao reiniciar o `nodemon`, basta logar novamente.
- **Documentação complementar:** consulte [docs/api.md](docs/api.md) e [docs/diagrama.md](docs/diagrama.md).
