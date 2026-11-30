# Diagrama das entidades

Este diagrama mostra a evolução do modelo de dados na Parte 2: o banco SQLite passa a armazenar os dados de forma persistente e a entidade principal (`VEICULOS`) relaciona-se com a tabela de apoio (`CLIENTES`) por meio de chave estrangeira (`cliente_id`).

```mermaid
erDiagram
    CLIENTES ||--o{ VEICULOS : possui
    VEICULOS ||--o{ ORDENS_SERVICO : recebe

    CLIENTES {
        int id
        string nome
        string telefone
    }

    VEICULOS {
        int id
        string placa
        string modelo
        int ano
        int km
        string cor
        boolean revisaoEmDia
        int cliente_id
    }

    ORDENS_SERVICO {
        int id
    }

    USUARIOS {
        int id
    }
```

## Como ler

- Cada bloco com `{ }` representa uma tabela no banco de dados SQLite (`backend/data/oficina.sqlite`), com o tipo antes do nome de cada coluna (`int`, `string`, `boolean`).
- A linha `CLIENTES ||--o{ VEICULOS : possui` indica um relacionamento de **um para muitos (1:N)**: um cliente cadastrado pode possuir vários veículos na oficina, mas cada veículo pertence a um único cliente (`cliente_id`).
- As entidades detalhadas nesta etapa são `CLIENTES` e `VEICULOS`. As demais (`ORDENS_SERVICO` e `USUARIOS`) permanecem mapeadas para evolução na Parte 3.

## Entidades do sistema

| Entidade | Papel no banco | Para que serve | Parte prevista |
|---|---|---|---|
| `veiculos` | Recurso principal | Armazena os carros atendidos na oficina mecânica, vinculados ao seu proprietário | Parte 1 e Parte 2 |
| `clientes` | Tabela de apoio | Guarda os dados dos proprietários dos veículos (`nome` e `telefone`) | Parte 2 |
| `ordens_servico` | Planejada | Registrará os consertos, peças e valores de cada atendimento | Parte 3 |
| `usuarios` | Planejada | Controlará o login e as permissões de acesso (mecânicos e atendentes) | Parte 3 |