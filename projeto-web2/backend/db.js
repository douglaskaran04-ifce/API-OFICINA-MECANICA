const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'data', 'oficina.sqlite');

// Garante que a pasta data/ exista antes de criar o arquivo SQLite
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL UNIQUE COLLATE NOCASE,
    telefone TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS veiculos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    placa TEXT NOT NULL UNIQUE COLLATE NOCASE,
    modelo TEXT NOT NULL,
    ano INTEGER NOT NULL,
    km INTEGER NOT NULL,
    cor TEXT NOT NULL,
    revisaoEmDia INTEGER NOT NULL,
    cliente_id INTEGER NOT NULL,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
  );

  CREATE TABLE IF NOT EXISTS pecas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL UNIQUE COLLATE NOCASE,
    preco REAL NOT NULL CHECK (preco >= 0),
    estoque INTEGER NOT NULL CHECK (estoque >= 0)
  );

  CREATE TABLE IF NOT EXISTS ordens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    veiculo_id INTEGER NOT NULL,
    descricao TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'aberta'
      CHECK (status IN ('aberta', 'em_andamento', 'concluida', 'entregue')),
    maoDeObra REAL NOT NULL DEFAULT 0 CHECK (maoDeObra >= 0),
    abertaEm TEXT NOT NULL,
    fechadaEm TEXT,
    FOREIGN KEY (veiculo_id) REFERENCES veiculos(id)
  );

  CREATE TABLE IF NOT EXISTS pecas_usadas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ordem_id INTEGER NOT NULL,
    peca_id INTEGER NOT NULL,
    quantidade INTEGER NOT NULL CHECK (quantidade > 0),
    precoUnitario REAL NOT NULL CHECK (precoUnitario >= 0),
    FOREIGN KEY (ordem_id) REFERENCES ordens(id) ON DELETE CASCADE,
    FOREIGN KEY (peca_id) REFERENCES pecas(id)
  );

  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    senha_hash TEXT NOT NULL,
    papel TEXT NOT NULL DEFAULT 'user'
      CHECK (papel IN ('user', 'admin'))
  );
`);

// Migração defensiva caso exista um banco antigo da Parte 2 sem a coluna email em clientes
const colunasClientes = db.prepare('PRAGMA table_info(clientes)').all();
if (!colunasClientes.some((c) => c.name === 'email')) {
  db.exec("ALTER TABLE clientes ADD COLUMN email TEXT NOT NULL DEFAULT ''");
}

// Clientes iniciais (inseridos apenas se ainda não existirem)
const inserirCliente = db.prepare(
  'INSERT OR IGNORE INTO clientes (nome, telefone, email) VALUES (?, ?, ?)'
);

const clientesIniciais = [
  ['Carlos Silva', '(85) 98811-2233', 'carlos.silva@email.com'],
  ['Mariana Souza', '(85) 99922-3344', 'mariana.souza@email.com'],
  ['João Pereira', '(85) 98733-4455', 'joao.pereira@email.com'],
  ['Ana Costa', '(85) 99644-5566', 'ana.costa@email.com'],
  ['Pedro Alves', '(85) 98555-6677', 'pedro.alves@email.com']
];

for (const [nome, telefone, email] of clientesIniciais) {
  inserirCliente.run(nome, telefone, email);
}

module.exports = db;
