# Diagrama das entidades — Oficina Mecânica

Este diagrama representa o modelo de dados completo do Projeto Final no SQLite (`backend/data/oficina.sqlite`), com **5 entidades de domínio** (`CLIENTES`, `VEICULOS`, `ORDENS`, `PECAS` e `PECAS_USADAS`) e a tabela de autenticação **`USUARIOS`**.

```mermaid
erDiagram
    CLIENTES ||--o{ VEICULOS : possui
    VEICULOS ||--o{ ORDENS : recebe
    ORDENS ||--o{ PECAS_USADAS : consome
    PECAS ||--o{ PECAS_USADAS : utilizada_em

    CLIENTES {
        int id PK
        string nome UK
        string telefone
        string email
    }

    VEICULOS {
        int id PK
        string placa UK
        string modelo
        int ano
        int km
        string cor
        boolean revisaoEmDia
        int cliente_id FK
    }

    ORDENS {
        int id PK
        int veiculo_id FK
        string descricao
        string status
        real maoDeObra
        string abertaEm
        string fechadaEm
    }

    PECAS {
        int id PK
        string nome UK
        real preco
        int estoque
    }

    PECAS_USADAS {
        int id PK
        int ordem_id FK
        int peca_id FK
        int quantidade
        real precoUnitario
    }

    USUARIOS {
        int id PK
        string email UK
        string senha_hash
        string papel
    }
```

## Relacionamentos principais

- **`CLIENTES` 1:N `VEICULOS`:** um cliente pode possuir vários veículos, mas cada veículo pertence a um único cliente (`cliente_id`). Excluir um cliente com veículos é bloqueado com `409`.
- **`VEICULOS` 1:N `ORDENS`:** um veículo pode receber várias ordens de serviço ao longo do tempo (`veiculo_id`). A rota `GET /veiculos/:id/ordens` devolve todo o histórico do veículo.
- **`ORDENS` N:N `PECAS` (via `PECAS_USADAS`):** cada ordem pode consumir várias peças com quantidades próprias. Ao lançar uma peça em uma ordem, o servidor executa uma transação atômica que valida e abate o estoque em `PECAS` (`409` se insuficiente) e grava `precoUnitario` no instante do uso.
- **`USUARIOS`:** armazena contas com e-mail único (`COLLATE NOCASE`), senha apenas como hash `bcrypt` (`senha_hash`) e `papel` restrito por `CHECK (papel IN ('user', 'admin'))`.
