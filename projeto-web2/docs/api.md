# Endpoints da API

Base URL de desenvolvimento: `http://localhost:3000`  
CORS configurado para origem exata `http://localhost:5500` com `credentials: true`.

Todas as respostas de erro seguem o padrão JSON:

```json
{ "erro": "mensagem clara do que deu errado" }
```

---

## Endpoints de Autenticação (`/auth`)

Controlam cadastro, login, verificação da sessão ativa e logout via cookie `connect.sid` (`HttpOnly`, `SameSite=Lax`).

| Método | Caminho | Acesso | O que faz | Corpo esperado | Status possíveis |
|---|---|---|---|---|---|
| POST | `/auth/register` | Público | Cadastra um novo usuário sempre com papel `user` (ignora `papel` enviado) | `email`, `senha` (mín. 6 caracteres) | 201, 400, 409 |
| POST | `/auth/login` | Público | Autentica o usuário, salva `{ id, email, papel }` na sessão e envia cookie | `email`, `senha` | 200, 400, 401 |
| GET | `/auth/me` | Logado | Retorna os dados do usuário atualmente autenticado | nenhum | 200, 401 |
| POST | `/auth/logout` | Público | Destrói a sessão no servidor e limpa o cookie `connect.sid` | nenhum | 204 |

### Exemplo de resposta de autenticação (`POST /auth/register`, `POST /auth/login`, `GET /auth/me`)

```json
{
  "id": 2,
  "email": "user@oficina.com",
  "papel": "user"
}
```

> O campo `senha_hash` nunca é retornado pela API nem armazenado na sessão.

---

## Endpoints de Clientes (`/clientes`)

Tabela de apoio utilizada para cadastrar proprietários e preencher o campo de seleção (`<select>`) no front-end.

| Método | Caminho | Acesso | O que faz | Corpo esperado | Status possíveis |
|---|---|---|---|---|---|
| GET | `/clientes` | Público | Lista todos os clientes ordenados por nome | nenhum | 200 |
| POST | `/clientes` | Somente `admin` | Cadastra um novo cliente | `nome`, `telefone` | 201, 400, 401, 403, 409 |

### Exemplo de cliente (`GET /clientes`)

```json
{
  "id": 1,
  "nome": "Carlos Silva",
  "telefone": "(85) 98811-2233"
}
```

---

## Endpoints de Veículos (`/veiculos`)

Recurso principal da oficina. As rotas de leitura (`GET`) executam `INNER JOIN` com a tabela `clientes` para devolver o campo `nomeCliente` junto aos dados do veículo.

| Método | Caminho | Acesso | O que faz | Corpo esperado | Status possíveis |
|---|---|---|---|---|---|
| GET | `/veiculos` | Público | Lista todos os veículos com o nome do cliente (aceita filtros por query string) | nenhum | 200, 400 |
| GET | `/veiculos/:id` | Público | Busca um veículo específico pelo ID | nenhum | 200, 400, 404 |
| POST | `/veiculos` | Logado | Cadastra um novo veículo vinculado a um `cliente_id` existente | `placa`, `modelo`, `ano`, `km`, `cor`, `revisaoEmDia`, `cliente_id` | 201, 400, 401, 409 |
| PUT | `/veiculos/:id` | Logado | Atualiza todos os dados de um veículo existente | `placa`, `modelo`, `ano`, `km`, `cor`, `revisaoEmDia`, `cliente_id` | 200, 400, 401, 404, 409 |
| DELETE | `/veiculos/:id` | Somente `admin` | Remove um veículo do banco de dados | nenhum | 204, 400, 401, 403, 404 |

### Filtros combináveis de `GET /veiculos`

Os parâmetros abaixo podem ser enviados individualmente ou combinados na URL (ex.: `GET /veiculos?cor=Prata&cliente=1&anoMin=2015`):

| Parâmetro | Tipo | Exemplo | O que faz |
|---|---|---|---|
| `cor` | texto | `?cor=Prata` | Filtra os veículos pela cor exata (sem diferenciar maiúsculas e minúsculas) |
| `anoMin` | número | `?anoMin=2018` | Filtra os veículos fabricados a partir do ano informado |
| `cliente` | número | `?cliente=2` | Filtra os veículos pertencentes ao `cliente_id` informado |

### Exemplo de veículo (`GET /veiculos/1`)

```json
{
  "id": 1,
  "placa": "ABC1D23",
  "modelo": "Fiat Uno",
  "ano": 2015,
  "km": 85000,
  "cor": "Prata",
  "revisaoEmDia": true,
  "cliente_id": 1,
  "nomeCliente": "Carlos Silva"
}
```

### Exemplo de corpo para criação e edição (`POST` e `PUT`)

```json
{
  "placa": "HJK4L90",
  "modelo": "Honda Fit",
  "ano": 2019,
  "km": 48000,
  "cor": "Cinza",
  "revisaoEmDia": true,
  "cliente_id": 2
}
```
