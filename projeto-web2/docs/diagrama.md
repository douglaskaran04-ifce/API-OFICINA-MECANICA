# Diagrama das entidades

Este diagrama mostra o modelo de dados atualizado na Parte 3: além das tabelas `CLIENTES` e `VEICULOS` (relacionadas por `cliente_id`), o banco SQLite passa a contar com a tabela `USUARIOS` para autenticação com `bcrypt` e controle de acesso por papel (`user` e `admin`).

```mermaid
erDiagram
    CLIENTES ||--o{ VEICULOS : possui

    CLIENTES {
        int id PK
        string nome UK
        string telefone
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

    USUARIOS {
        int id PK
        string email UK
        string senha_hash
        string papel
    }
```

## Como ler

- Cada bloco com `{ }` representa uma tabela no banco de dados SQLite (`backend/data/oficina.sqlite`), com o tipo antes do nome de cada coluna (`int`, `string`, `boolean`).
- A linha `CLIENTES ||--o{ VEICULOS : possui` indica um relacionamento de **um para muitos (1:N)**: um cliente cadastrado pode possuir vários veículos na oficina, mas cada veículo pertence a um único cliente (`cliente_id`).
- A tabela `USUARIOS` armazena o `email` único sem diferenciação de maiúsculas/minúsculas (`COLLATE NOCASE`), a senha exclusivamente como hash `bcrypt` (`senha_hash`) e o `papel` restrito por `CHECK (papel IN ('user', 'admin'))` com padrão `'user'`.

## Entidades do sistema

| Entidade | Papel no banco | Para que serve | Implementação |
|---|---|---|---|
| `veiculos` | Recurso principal | Armazena os carros atendidos na oficina mecânica, vinculados ao seu proprietário | Partes 1, 2 e 3 |
| `clientes` | Tabela de apoio | Guarda os dados dos proprietários dos veículos (`nome` e `telefone`) | Partes 2 e 3 |
| `usuarios` | Autenticação e acesso | Armazena contas de acesso (`email`, `senha_hash` e `papel`: `user` ou `admin`) | Parte 3 |
