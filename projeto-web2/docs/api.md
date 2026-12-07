# Endpoints da API — Oficina Mecânica

Base URL de desenvolvimento: `http://localhost:3000`  
CORS configurado para origem exata `http://localhost:5500` com `credentials: true`.

Todas as respostas de erro seguem o padrão JSON:

```json
{ "erro": "mensagem clara do que deu errado" }
```

---

## 1. Autenticação (`/auth`)

Gerencia cadastro, login, verificação da sessão ativa e logout via cookie `connect.sid` (`HttpOnly`, `SameSite=Lax`, `maxAge` 2h).

| Método | Caminho | Acesso | O que faz | Corpo esperado | Status possíveis |
|---|---|---|---|---|---|
| POST | `/auth/register` | Público | Cadastra usuário (ignora `papel`, nasce sempre `user`, sem `senha_hash`) | `email`, `senha` (mín. 6 chars) | 201, 400, 409 |
| POST | `/auth/login` | Público | Autentica, salva `{ id, email, papel }` na sessão e envia cookie | `email`, `senha` | 200, 400, 401 |
| GET | `/auth/me` | Logado | Devolve o usuário atualmente autenticado | nenhum | 200, 401 |
| POST | `/auth/logout` | Público | Destrói a sessão no servidor e limpa o cookie `connect.sid` | nenhum | 204 |

---

## 2. Clientes (`/clientes`)

CRUD completo de proprietários de veículos.

| Método | Caminho | Acesso | O que faz | Corpo esperado | Status possíveis |
|---|---|---|---|---|---|
| GET | `/clientes` | Público | Lista todos os clientes ordenados por nome | nenhum | 200 |
| GET | `/clientes/:id` | Público | Busca um cliente específico pelo ID | nenhum | 200, 400, 404 |
| POST | `/clientes` | Somente `admin` | Cadastra um novo cliente (`Location` incluído) | `nome`, `telefone`, `email` (opcional) | 201, 400, 401, 403, 409 |
| PUT | `/clientes/:id` | Somente `admin` | Atualiza os dados de um cliente | `nome`, `telefone`, `email` (opcional) | 200, 400, 401, 403, 404, 409 |
| DELETE | `/clientes/:id` | Somente `admin` | Remove cliente sem veículos (`409` se possuir veículos vinculados) | nenhum | 204, 400, 401, 403, 404, 409 |

---

## 3. Veículos (`/veiculos`)

CRUD completo de veículos vinculados a clientes, com consulta do histórico de ordens de serviço.

| Método | Caminho | Acesso | O que faz | Corpo esperado | Status possíveis |
|---|---|---|---|---|---|
| GET | `/veiculos` | Público | Lista veículos com `nomeCliente` (filtros: `?cor=`, `?anoMin=`, `?cliente=`, `?placa=`) | nenhum | 200, 400 |
| GET | `/veiculos/:id` | Público | Busca um veículo pelo ID | nenhum | 200, 400, 404 |
| GET | `/veiculos/:id/ordens` | Público | Lista todas as ordens de serviço do veículo com peças e total | nenhum | 200, 400, 404 |
| POST | `/veiculos` | Logado | Cadastra veículo (valida placa `AAA0000`/`AAA0A00`; `Location` incluído) | `placa`, `modelo`, `ano`, `km`, `cor`, `revisaoEmDia`, `cliente_id` | 201, 400, 401, 409 |
| PUT | `/veiculos/:id` | Logado | Atualiza os dados de um veículo | `placa`, `modelo`, `ano`, `km`, `cor`, `revisaoEmDia`, `cliente_id` | 200, 400, 401, 404, 409 |
| DELETE | `/veiculos/:id` | Somente `admin` | Remove veículo sem ordens (`409` se possuir ordens vinculadas) | nenhum | 204, 400, 401, 403, 404, 409 |

---

## 4. Peças & Estoque (`/pecas`)

CRUD completo do estoque de peças usadas nas ordens de serviço.

| Método | Caminho | Acesso | O que faz | Corpo esperado | Status possíveis |
|---|---|---|---|---|---|
| GET | `/pecas` | Público | Lista peças ordenadas por nome (filtros: `?busca=`, `?emEstoque=true`) | nenhum | 200 |
| GET | `/pecas/:id` | Público | Busca uma peça pelo ID | nenhum | 200, 400, 404 |
| POST | `/pecas` | Somente `admin` | Cadastra nova peça (`Location` incluído) | `nome`, `preco`, `estoque` | 201, 400, 401, 403, 409 |
| PUT | `/pecas/:id` | Somente `admin` | Atualiza nome, preço e estoque da peça | `nome`, `preco`, `estoque` | 200, 400, 401, 403, 404, 409 |
| DELETE | `/pecas/:id` | Somente `admin` | Remove peça não utilizada (`409` se já vinculada a alguma ordem) | nenhum | 204, 400, 401, 403, 404, 409 |

---

## 5. Ordens de Serviço (`/ordens`)

Controla atendimentos, status (`aberta`, `em_andamento`, `concluida`, `entregue`), uso de peças com abate atômico de estoque e cálculo do total (`maoDeObra + totalPecas`) no servidor.

| Método | Caminho | Acesso | O que faz | Corpo esperado | Status possíveis |
|---|---|---|---|---|---|
| GET | `/ordens` | Público | Lista ordens com peças e total calculado (filtros: `?status=`, `?placa=`, `?veiculo_id=`) | nenhum | 200, 400 |
| GET | `/ordens/:id` | Público | Busca uma ordem específica com peças usadas e totais | nenhum | 200, 400, 404 |
| POST | `/ordens` | Logado | Abre nova ordem para veículo existente (`Location` incluído) | `veiculo_id`, `descricao`, `maoDeObra` (opt), `status` (opt) | 201, 400, 401 |
| PUT | `/ordens/:id` | Logado | Atualiza ordem (`409` se status atual já for `entregue`) | `descricao`, `maoDeObra`, `status` | 200, 400, 401, 404, 409 |
| PATCH | `/ordens/:id/status` | Logado | Altera apenas o status da ordem (`409` se já `entregue`) | `status` | 200, 400, 401, 404, 409 |
| POST | `/ordens/:id/pecas` | Logado | Lança peça na ordem, abate estoque atomicamente e recalcula total (`409` se sem estoque ou ordem `entregue`) | `peca_id`, `quantidade` | 201, 400, 401, 404, 409 |
| DELETE | `/ordens/:id` | Somente `admin` | Exclui ordem não entregue e devolve peças ao estoque (`409` se `entregue`) | nenhum | 204, 400, 401, 403, 404, 409 |

### Exemplo de ordem de serviço (`GET /ordens/1`)

```json
{
  "id": 1,
  "veiculo_id": 3,
  "descricao": "Troca de óleo, filtro e inspeção geral dos freios",
  "status": "aberta",
  "maoDeObra": 150,
  "abertaEm": "2026-12-01T09:00:00.000Z",
  "fechadaEm": null,
  "placa": "QWE4R56",
  "modeloVeiculo": "Volkswagen Gol",
  "nomeCliente": "João Pereira",
  "pecasUsadas": [
    {
      "id": 1,
      "peca_id": 1,
      "nomePeca": "Filtro de Óleo",
      "quantidade": 1,
      "precoUnitario": 45,
      "subtotal": 45
    },
    {
      "id": 2,
      "peca_id": 2,
      "nomePeca": "Óleo Motor 5W30 (1L)",
      "quantidade": 4,
      "precoUnitario": 52.5,
      "subtotal": 210
    }
  ],
  "totalPecas": 255,
  "total": 405
}
```
