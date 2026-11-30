# Endpoints da API

Base URL de desenvolvimento: `http://localhost:3000`

Todas as respostas de erro seguem o padrão JSON:

```json
{ "erro": "mensagem clara do que deu errado" }
```

---

## Endpoints de Clientes (`/clientes`)

Tabela de apoio utilizada para cadastrar proprietários e preencher o campo de seleção (`<select>`) no front-end.

| Método | Caminho | O que faz | Corpo esperado | Status possíveis |
|---|---|---|---|---|
| GET | `/clientes` | Lista todos os clientes ordenados por nome | nenhum | 200 |
| POST | `/clientes` | Cadastra um novo cliente | `nome`, `telefone` | 201, 400, 409 |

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

| Método | Caminho | O que faz | Corpo esperado | Status possíveis |
|---|---|---|---|---|
| GET | `/veiculos` | Lista todos os veículos com o nome do cliente (aceita filtros por query string) | nenhum | 200, 400 |
| GET | `/veiculos/:id` | Busca um veículo específico pelo ID | nenhum | 200, 400, 404 |
| POST | `/veiculos` | Cadastra um novo veículo vinculado a um `cliente_id` existente | `placa`, `modelo`, `ano`, `km`, `cor`, `revisaoEmDia`, `cliente_id` | 201, 400, 409 |
| PUT | `/veiculos/:id` | Atualiza todos os dados de um veículo existente | `placa`, `modelo`, `ano`, `km`, `cor`, `revisaoEmDia`, `cliente_id` | 200, 400, 404, 409 |
| DELETE | `/veiculos/:id` | Remove um veículo do banco de dados | nenhum | 204, 400, 404 |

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

---

## Endpoints planejados (Parte 3)

| Método | Caminho | O que fará | Parte prevista |
|---|---|---|---|
| POST | `/login` | Autentica o usuário no sistema | Parte 3 |