# Sistema de Oficina Mecânica

**Disciplina:** Desenvolvimento Web 2, IFCE campus Maranguape  
**Tema:** Oficina Mecânica  
**Equipe:** Equipe 01  

## Integrantes

| Nome | Responsabilidade principal |
|---|---|
| Carlos Jefferson | Banco de dados SQLite (`db.js`, `seed.js`) e Models (`models/`) |
| Fernando Carvalho | Front-end em modo escuro (`frontend/`) e integração via `fetch` |
| Douglas Karan | Controllers, Rotas (`controllers/`, `routes/`, `server.js`) e Documentação (`docs/`, `README.md`) |

## Sobre o sistema

Este sistema auxilia no controle diário de uma oficina mecânica, permitindo cadastrar, consultar, filtrar, editar e excluir os veículos atendidos, associando cada carro ao seu respectivo cliente proprietário. Na Parte 2, a aplicação passou a persistir os dados em banco SQLite, adotou a arquitetura em camadas (MVC) e habilitou CORS para comunicação com o front-end servido separadamente.

## Estrutura do projeto

```text
oficina-parte2/
├── README.md
├── docs/
│   ├── api.md
│   └── diagrama.md
├── backend/
│   ├── data/                  # Gerado localmente pelo SQLite (ignorado no Git)
│   ├── models/                # Consultas SQL parametrizadas (cliente-model.js, veiculo-model.js)
│   ├── controllers/           # Validações e respostas HTTP (clientes-controller.js, veiculos-controller.js)
│   ├── routes/                # Definição das rotas com express.Router
│   ├── db.js                  # Conexão better-sqlite3, criação das tabelas e foreign_keys = ON
│   ├── seed.js                # Popula o banco com 5 clientes e 10 veículos iniciais
│   ├── server.js              # Configuração do Express, CORS e registro dos routers
│   ├── package.json
│   └── .gitignore
└── frontend/
    ├── index.html             # Interface de cadastro, edição, filtros e listagem
    ├── styles/
    │   └── styles.css         # Estilização em modo escuro
    └── scripts/
        └── app.js             # Consumo da API REST na porta 3000 via fetch
```

## Modelo de dados (Parte 2)

O banco SQLite (`backend/data/oficina.sqlite`) utiliza `PRAGMA foreign_keys = ON` e possui duas tabelas relacionadas:

### 1. `clientes` (Tabela de apoio)

| Campo | Tipo | Regras |
|---|---|---|
| `id` | inteiro | chave primária (`AUTOINCREMENT`) |
| `nome` | texto | obrigatório, único (`UNIQUE` — retorna `409` se duplicado) |
| `telefone` | texto | obrigatório |

### 2. `veiculos` (Recurso principal)

| Campo | Tipo | Regras |
|---|---|---|
| `id` | inteiro | chave primária (`AUTOINCREMENT`) |
| `placa` | texto | obrigatório, único (`409`), 7 caracteres |
| `modelo` | texto | obrigatório |
| `ano` | inteiro | obrigatório, entre 1900 e o ano atual + 1 |
| `km` | número | obrigatório, maior ou igual a 0 |
| `cor` | texto | obrigatório (`Branco`, `Preto`, `Prata`, `Cinza`, `Vermelho`, `Azul`) |
| `revisaoEmDia` | booleano | obrigatório (`true` ou `false`, armazenado como `1` ou `0` no SQLite) |
| `cliente_id` | inteiro | obrigatório, chave estrangeira (`FOREIGN KEY`) referenciando `clientes(id)` |

## Como instalar e rodar

### 1. Backend (API REST na porta 3000)

No terminal, acesse a pasta `backend/`, instale as dependências, popule o banco de dados e inicie o servidor:

```bash
cd backend
npm install
npm run seed
npm run dev
```

A API ficará disponível em `http://localhost:3000`.

*(Caso queira resetar o banco durante os testes, pare o servidor com `Ctrl + C`, apague a pasta `backend/data` e execute `npm run seed` novamente.)*

### 2. Front-end (Live Server na porta 5500)

1. Abra a pasta raiz do projeto no VS Code.
2. Clique com o botão direito sobre `frontend/index.html` e selecione **Open with Live Server**.
3. Acesse o endereço aberto no navegador (geralmente `http://127.0.0.1:5500/frontend/index.html`).

## Documentação

- [Endpoints da API](docs/api.md)
- [Diagrama das entidades](docs/diagrama.md)

## Andamento do projeto

- [x] Parte 1: API CRUD em memória da entidade principal e página simples
- [x] Parte 2: banco de dados SQLite, arquitetura MVC, tabela de apoio (`clientes`) e CORS
- [ ] Parte 3: login e autorização