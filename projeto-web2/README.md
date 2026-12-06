# Sistema de Oficina Mecânica

**Disciplina:** Desenvolvimento Web 2, IFCE Campus Maranguape  
**Tema:** Oficina Mecânica  
**Equipe:** Equipe 03  

## 1. Sobre o projeto

Este sistema auxilia no controle diário de uma oficina mecânica, permitindo consultar, filtrar, cadastrar, editar e excluir os veículos atendidos, associando cada carro ao seu respectivo cliente proprietário. Na Parte 3, a aplicação ganhou autenticação de usuários com senhas em hash (`bcrypt`), controle de sessão por cookie (`express-session`), proteção de rotas por papel (`user` e `admin`) e interface adaptada ao perfil de quem está logado.

## 2. Integrantes

| Nome | Responsabilidade principal |
|---|---|
| Carlos Jefferson | Banco de dados SQLite (`db.js`, `seed.js`) e Models (`models/`) |
| Fernando Carvalho | Front-end em modo escuro (`frontend/`) e integração via `fetch` com credenciais |
| Douglas Karan | Controllers, Middlewares, Rotas (`controllers/`, `middlewares/`, `routes/`, `server.js`) e Documentação (`docs/`, `README.md`) |

## 3. Tecnologias

- Node.js e Express
- SQLite, com `better-sqlite3`
- `cors` (com origem exata e `credentials: true`)
- `bcrypt` (hash de senhas com custo 10) e `express-session` (sessões com cookie `HttpOnly`)
- HTML, CSS e JavaScript (front-end em modo escuro, executado no Live Server)

## 4. Como executar

### 4.1 Backend (API REST na porta 3000)

```bash
cd backend
npm install
npm run seed      # popula o banco com clientes, veículos e usuários de teste
npm run dev       # inicia a API em http://localhost:3000
```

*(Caso queira resetar o banco durante os testes, pare o servidor com `Ctrl + C`, apague a pasta `backend/data` e execute `npm run seed` novamente. Em produção, defina a variável de ambiente `SESSION_SECRET`.)*

### 4.2 Front-end (Live Server na porta 5500)

1. Abra a pasta raiz do projeto no VS Code.
2. Clique com o botão direito em `frontend/index.html` e escolha **Open with Live Server**.
3. Acesse a aplicação por `http://localhost:5500/frontend/index.html`.

> A API precisa estar rodando para o front-end carregar os dados.  
> Abra sempre por **`http://localhost:5500`** (e não `127.0.0.1`): para o navegador são origens diferentes, e o CORS com cookies exige a origem exata configurada no servidor.

### 4.3 Usuários de teste

Credenciais criadas automaticamente pelo `npm run seed` (armazenadas no banco exclusivamente como hash `bcrypt`):

| E-mail | Senha | Papel |
|---|---|---|
| `admin@oficina.com` | `admin123` | `admin` |
| `user@oficina.com` | `user123` | `user` |

## 5. Modelo de dados

O banco SQLite (`backend/data/oficina.sqlite`) utiliza `PRAGMA foreign_keys = ON` e possui três tabelas:

### Tabela `clientes` (Tabela de apoio)

| Coluna | Tipo | Observações |
|---|---|---|
| `id` | INTEGER | chave primária, autoincremento |
| `nome` | TEXT | obrigatório, único (`UNIQUE`) |
| `telefone` | TEXT | obrigatório |

### Tabela `veiculos` (Recurso principal)

| Coluna | Tipo | Observações |
|---|---|---|
| `id` | INTEGER | chave primária, autoincremento |
| `placa` | TEXT | obrigatório, único (`COLLATE NOCASE`), 7 caracteres |
| `modelo` | TEXT | obrigatório |
| `ano` | INTEGER | obrigatório, entre 1900 e o ano atual + 1 |
| `km` | INTEGER | obrigatório, maior ou igual a 0 |
| `cor` | TEXT | obrigatório (`Branco`, `Preto`, `Prata`, `Cinza`, `Vermelho`, `Azul`) |
| `revisaoEmDia` | INTEGER | obrigatório (`1` ou `0` no SQLite, convertido para booleano no JSON) |
| `cliente_id` | INTEGER | obrigatório, chave estrangeira para `clientes(id)` |

### Tabela `usuarios`

| Coluna | Tipo | Observações |
|---|---|---|
| `id` | INTEGER | chave primária, autoincremento |
| `email` | TEXT | obrigatório, único sem diferenciar maiúsculas (`UNIQUE COLLATE NOCASE`) |
| `senha_hash` | TEXT | hash gerado com `bcrypt` (custo 10), nunca a senha em texto puro |
| `papel` | TEXT | obrigatório, `DEFAULT 'user'`, `CHECK (papel IN ('user', 'admin'))` |

**Relação:** um cliente (`clientes`) pode possuir vários veículos (`veiculos`), e cada veículo pertence a um único cliente por meio de `cliente_id`.

## 6. Endpoints da API

### Endpoints de recursos (`/veiculos` e `/clientes`)

| Método | Rota | Descrição | Respostas |
|---|---|---|---|
| GET | `/veiculos` | Lista os veículos com `nomeCliente` (aceita filtros) | 200, 400 |
| GET | `/veiculos/:id` | Busca um veículo pelo ID | 200, 400, 404 |
| POST | `/veiculos` | Cadastra um novo veículo | 201, 400, 401, 409 |
| PUT | `/veiculos/:id` | Atualiza um veículo existente | 200, 400, 401, 404, 409 |
| DELETE | `/veiculos/:id` | Exclui um veículo | 204, 400, 401, 403, 404 |
| GET | `/clientes` | Lista todos os clientes ordenados por nome | 200 |
| POST | `/clientes` | Cadastra um novo cliente | 201, 400, 401, 403, 409 |

### Endpoints de autenticação (`/auth`)

| Método | Rota | Descrição | Respostas |
|---|---|---|---|
| POST | `/auth/register` | Cadastra usuário (ignora `papel` do cliente; nasce sempre `user`; retorna sem `senha_hash`) | 201, 400, 409 |
| POST | `/auth/login` | Valida credenciais, cria a sessão e devolve `{ id, email, papel }` | 200, 400, 401 |
| GET | `/auth/me` | Devolve o usuário logado na sessão atual | 200, 401 |
| POST | `/auth/logout` | Encerra a sessão (`destroy` + `clearCookie('connect.sid')`) | 204 |

### Quem pode o quê (matriz de acesso)

| Rota | Quem pode | Se não puder |
|---|---|---|
| `GET /veiculos` e `GET /veiculos/:id` | Qualquer pessoa | — |
| `GET /clientes` | Qualquer pessoa | — |
| `POST /veiculos` e `PUT /veiculos/:id` | Usuário logado (`user` ou `admin`) | `401` |
| `DELETE /veiculos/:id` | Somente `admin` | `401` (sem login) ou `403` (sem permissão) |
| `POST /clientes` | Somente `admin` | `401` (sem login) ou `403` (sem permissão) |
| `POST /auth/register` e `POST /auth/login` | Qualquer pessoa | — |
| `GET /auth/me` | Usuário logado | `401` |
| `POST /auth/logout` | Qualquer pessoa (encerra sessão ativa, se existir) | — |

### Filtros da listagem (`GET /veiculos`)

| Parâmetro | Exemplo | O que faz |
|---|---|---|
| `cor` | `?cor=Prata` | Filtra os veículos pela cor (sem diferenciar maiúsculas/minúsculas) |
| `anoMin` | `?anoMin=2018` | Filtra veículos fabricados a partir do ano informado |
| `cliente` | `?cliente=1` | Filtra veículos pertencentes ao `cliente_id` informado |

Os filtros podem ser combinados: `/veiculos?cor=Prata&cliente=1&anoMin=2015`.

## 7. Estrutura do projeto

```text
projeto-web2/
├── README.md
├── docs/
│   ├── api.md
│   └── diagrama.md
├── backend/
│   ├── data/                      # Gerado localmente pelo SQLite (ignorado no Git)
│   ├── middlewares/
│   │   └── autenticacao.js        # Middlewares exigirLogin (401) e exigirPapel (403)
│   ├── models/
│   │   ├── cliente-model.js       # Consultas SQL da tabela clientes
│   │   ├── veiculo-model.js       # Consultas SQL da tabela veiculos
│   │   └── usuario-model.js       # Consultas SQL da tabela usuarios
│   ├── controllers/
│   │   ├── clientes-controller.js # Lógica HTTP de clientes
│   │   ├── veiculos-controller.js # Lógica HTTP de veículos
│   │   └── auth-controller.js     # Cadastro, login, /me e logout
│   ├── routes/
│   │   ├── clientes-routes.js     # Rotas /clientes com proteção em POST
│   │   ├── veiculos-routes.js     # Rotas /veiculos com exigirLogin e exigirPapel
│   │   └── auth-routes.js         # Rotas /auth
│   ├── db.js                      # Conexão SQLite, criação das tabelas e clientes iniciais
│   ├── seed.js                    # Popula 10 veículos e 2 usuários de teste (hash bcrypt)
│   ├── server.js                  # Express, CORS com cookies, express-session e routers
│   ├── package.json
│   └── .gitignore                 # Ignora node_modules/, data/ e .env
└── frontend/
    ├── index.html                 # Barra de sessão, login/cadastro, formulário e tabela
    ├── styles/
    │   └── styles.css             # Estilização em modo escuro
    └── scripts/
        └── app.js                 # Chamadas fetch com credentials: 'include' e UI por papel
```

## 8. Testes de acesso realizados

Resultados reais obtidos contra a API rodando em `http://localhost:3000` com envio de cookie de sessão e cabeçalho `Origin: http://localhost:5500`:

| # | Requisição | Usuário | Esperado | Obtido |
|---|---|---|---|---|
| 1 | `GET /veiculos` | sem login | 200 | 200 (lista com 10 veículos) |
| 2 | `POST /veiculos` | sem login | 401 | 401 (`Faça login para continuar.`) |
| 3 | `POST /auth/register` com senha curta (`"123"`) | sem login | 400 | 400 (`A senha deve ter pelo menos 6 caracteres.`) |
| 4 | `POST /auth/register` com e-mail repetido (incl. maiúsculas) | sem login | 409 | 409 (`E-mail já cadastrado.`) |
| 5 | `POST /auth/login` com senha errada (e e-mail inexistente) | sem login | 401 | 401 (`Credenciais inválidas.` — mesma mensagem) |
| 6 | `POST /veiculos` (e `PUT /veiculos/:id`) | `user` | 201 (e 200) | 201 (e 200) |
| 7 | `DELETE /veiculos/:id` | `user` | 403 | 403 (`Acesso negado: permissão insuficiente.`) |
| 8 | `DELETE /veiculos/:id` | `admin` | 204 | 204 |
| 9 | `POST /clientes` | `user` | 403 | 403 (`Acesso negado: permissão insuficiente.`) |
| 10 | `POST /clientes` | `admin` | 201 | 201 |
| 11 | `GET /auth/me` após `POST /auth/logout` | sem login | 401 | 401 |

## 9. Histórico das partes

- [x] **Parte 1:** API REST com dados em memória e front-end mínimo.
- [x] **Parte 2:** persistência com SQLite, camadas (MVC), tabela de apoio (`clientes`), CORS e front-end no Live Server.
- [x] **Parte 3:** autenticação (`bcrypt` e `express-session`), controle de acesso por papel (`401` e `403`) e front-end com cadastro, login, logout e interface por papel.

## 10. Observações

- **Regra da tabela de apoio (`POST /clientes`):** a equipe optou por restringir o cadastro de novos clientes ao papel `admin` (`exigirLogin` seguido de `exigirPapel('admin')`), por se tratar de uma operação de gerenciamento cadastral; a leitura (`GET /clientes`) permanece pública para alimentar os filtros.
- **Armazenamento de sessão:** o `express-session` mantém as sessões na memória do servidor em desenvolvimento (ao reiniciar o `nodemon`, o usuário precisa fazer login novamente). Em produção, recomenda-se um store externo (como Redis) e a definição da variável de ambiente `SESSION_SECRET`.
- **Segurança no servidor:** ocultar botões ou formulários no front-end melhora a experiência de uso, mas a autorização real é garantida pelos middlewares no back-end (`401` e `403`).
- **Documentação complementar:** consulte também [docs/api.md](docs/api.md) e [docs/diagrama.md](docs/diagrama.md).
