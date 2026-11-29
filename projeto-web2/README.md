# Sistema de Oficina Mecânica

## 1. Sobre o projeto

**Tema:** Oficina Mecânica

Sistema de gestão para oficinas mecânicas destinado a atendentes e mecânicos, permitindo cadastrar, consultar, filtrar, editar e excluir os veículos atendidos. Cada veículo fica associado ao seu respectivo cliente proprietário, garantindo o controle do histórico básico e do status da revisão periódica.

## 2. Integrantes

| Nome | GitHub | Principais responsabilidades |
|---|---|---|
| Carlos Jefferson | @cj70034-art | Banco de dados SQLite (`db.js`, `seed.js`) e Models (`models/`) |
| Fernando Carvalho | @fdecarvalho1 | Front end em modo escuro (`frontend/`) e integração via `fetch` |
| Douglas Karan | @douglaskaran04-ifce | Controllers, Rotas (`controllers/`, `routes/`, `server.js`) e Documentação |

## 3. Tecnologias

- Node.js e Express
- SQLite, com `better-sqlite3`
- `cors`
- HTML, CSS e JavaScript (front end em modo escuro, executado no Live Server)

## 4. Como executar

### 4.1 Backend

```bash
cd backend
npm install
npm run seed      # popula o banco com dados de exemplo
npm run dev       # inicia a API em http://localhost:3000
```

### 4.2 Front end

Abra a pasta do projeto no VS Code, clique com o botão direito em `frontend/index.html` e escolha **Open with Live Server**.

> A API precisa estar rodando para o front end carregar os dados.

## 5. Modelo de dados

### Tabela `clientes`

| Coluna | Tipo | Observações |
|---|---|---|
| id | INTEGER | chave primária, autoincremento |
| nome | TEXT | obrigatório, único |
| telefone | TEXT | obrigatório |

### Tabela `veiculos`

| Coluna | Tipo | Observações |
|---|---|---|
| id | INTEGER | chave primária, autoincremento |
| placa | TEXT | obrigatório, único (`COLLATE NOCASE`), 7 caracteres |
| modelo | TEXT | obrigatório |
| ano | INTEGER | obrigatório, entre 1900 e o ano atual + 1 |
| km | INTEGER | obrigatório, maior ou igual a 0 |
| cor | TEXT | obrigatório (`Branco`, `Preto`, `Prata`, `Cinza`, `Vermelho`, `Azul`) |
| revisaoEmDia | INTEGER | obrigatório (`1` para em dia, `0` para pendente) |
| cliente_id | INTEGER | chave estrangeira para `clientes`(id) |

**Relação:** Um cliente possui vários veículos (`1:N`).

## 6. Endpoints da API

| Método | Rota | Descrição | Respostas |
|---|---|---|---|
| GET | `/veiculos` | Lista os veículos com `INNER JOIN` em `clientes` (aceita filtros) | 200, 400 |
| GET | `/veiculos/:id` | Busca um veículo específico | 200, 400, 404 |
| POST | `/veiculos` | Cadastra um novo veículo | 201, 400, 409 |
| PUT | `/veiculos/:id` | Atualiza todos os dados de um veículo | 200, 400, 404, 409 |
| DELETE | `/veiculos/:id` | Exclui um veículo | 204, 400, 404 |
| GET | `/clientes` | Lista a tabela de apoio de clientes | 200 |
| POST | `/clientes` | Cadastra um novo cliente | 201, 400, 409 |

### Filtros da listagem

| Parâmetro | Exemplo | O que faz |
|---|---|---|
| `cor` | `?cor=Prata` | Filtra os veículos pela cor exata (sem diferenciar maiúsculas e minúsculas) |
| `anoMin` | `?anoMin=2018` | Filtra os veículos fabricados a partir do ano informado |
| `cliente` | `?cliente=2` | Filtra os veículos pertencentes ao `cliente_id` informado |

Os filtros podem ser combinados: `/veiculos?cor=Preto&cliente=2&anoMin=2018`.

## 7. Estrutura do projeto

```text
oficina-parte2/
├── README.md
├── docs/
│   ├── api.md
│   └── diagrama.md
├── backend/
│   ├── data/                  # gerado localmente pelo SQLite (ignorado no Git)
│   ├── models/
│   │   ├── cliente-model.js
│   │   └── veiculo-model.js
│   ├── controllers/
│   │   ├── clientes-controller.js
│   │   └── veiculos-controller.js
│   ├── routes/
│   │   ├── clientes-routes.js
│   │   └── veiculos-routes.js
│   ├── db.js
│   ├── seed.js
│   ├── server.js
│   ├── package.json
│   └── .gitignore
└── frontend/
    ├── index.html
    ├── styles/
    │   └── styles.css
    └── scripts/
        └── app.js
```

## 8. Histórico das partes

- [x] **Parte 1:** API REST com dados em memória e front end mínimo.
- [x] **Parte 2:** persistência com SQLite, camadas (MVC), CORS e front end em modo escuro no Live Server.
- [ ] **Parte 3:** autenticação de usuários (login) e controle de acesso.

## 9. Observações

- Como o SQLite não possui tipo `BOOLEAN` nativo, o campo `revisaoEmDia` é armazenado como `INTEGER` (`0` ou `1`) no banco e convertido para `true`/`false` na camada Model antes de ser enviado pela API.
- Caso seja necessário reiniciar os dados durante os testes, basta parar o servidor, apagar a pasta `backend/data/` e executar `npm run seed` novamente.
- Para a Parte 3, está planejada a inclusão da entidade `usuarios` (mecânicos e atendentes) com autenticação via `/login` e o módulo de `ordens_servico`.
